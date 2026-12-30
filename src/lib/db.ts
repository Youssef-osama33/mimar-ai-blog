import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import matter from "gray-matter";
import { hashPassword } from "./security";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "mimar.db");

const globalForDb = globalThis as unknown as {
  mimarDb?: DatabaseSync;
  mimarDbInitialized?: boolean;
};

function calcReadingTime(markdown: string): { readingTime: string; wordCount: number } {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " equation ")
    .replace(/\$[^$]+\$/g, " x ")
    .replace(/[#>*_`|~[\]()-]/g, " ")
    .trim();
  const wordCount = plain ? plain.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.round(wordCount / 190));
  return { readingTime: `${minutes} د قراءة`, wordCount };
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'READER',
      whatsapp TEXT,
      countryCode TEXT NOT NULL DEFAULT 'EG',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      tokenHash TEXT NOT NULL UNIQUE,
      userId TEXT NOT NULL,
      expiresAt TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_userId ON sessions(userId);
    CREATE INDEX IF NOT EXISTS idx_sessions_expiresAt ON sessions(expiresAt);

    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      date TEXT NOT NULL,
      category TEXT NOT NULL,
      tagsJson TEXT NOT NULL DEFAULT '[]',
      authorName TEXT NOT NULL DEFAULT 'يوسف أسامة',
      authorId TEXT,
      coverImage TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft',
      tierRequired TEXT NOT NULL DEFAULT 'FREE',
      series TEXT,
      seriesOrder INTEGER,
      sourcesCount INTEGER,
      readingTime TEXT NOT NULL DEFAULT '1 د قراءة',
      wordCount INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
    CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);

    CREATE TABLE IF NOT EXISTS post_revisions (
      id TEXT PRIMARY KEY,
      postId TEXT NOT NULL,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      status TEXT NOT NULL,
      wordCount INTEGER NOT NULL,
      editorId TEXT,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_revisions_postId ON post_revisions(postId);

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      postId TEXT NOT NULL,
      slug TEXT NOT NULL,
      author TEXT NOT NULL,
      userId TEXT,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'VISIBLE',
      parentId TEXT,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_comments_slug ON comments(slug);
    CREATE INDEX IF NOT EXISTS idx_comments_status ON comments(status);

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      countryCode TEXT,
      subscribedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL UNIQUE,
      tier TEXT NOT NULL DEFAULT 'FREE',
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      countryCode TEXT NOT NULL DEFAULT 'EG',
      billingCycle TEXT NOT NULL DEFAULT 'monthly',
      stripeCustomerId TEXT UNIQUE,
      stripeSubscriptionId TEXT UNIQUE,
      currentPeriodEnd TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

function seedIfNeeded(db: DatabaseSync) {
  const now = new Date().toISOString();
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@mimar-ai.local").toLowerCase();
  const adminName = process.env.ADMIN_NAME || "يوسف أسامة";
  const adminPassword = process.env.ADMIN_PASSWORD || "MimarAdmin2026!";

  let adminRow = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(adminEmail) as { id: string } | undefined;

  if (!adminRow) {
    const adminId = crypto.randomUUID();
    db.prepare(
      `INSERT INTO users (id, email, name, passwordHash, role, countryCode, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, 'ADMIN', 'EG', ?, ?)`
    ).run(adminId, adminEmail, adminName, hashPassword(adminPassword), now, now);

    db.prepare(
      `INSERT OR IGNORE INTO subscriptions (id, userId, tier, status, countryCode, billingCycle, createdAt, updatedAt)
       VALUES (?, ?, 'PLUS', 'ACTIVE', 'EG', 'yearly', ?, ?)`
    ).run(crypto.randomUUID(), adminId, now, now);

    adminRow = { id: adminId };
  }

  // Seed initial planning outlines from content/posts/*.md if posts table is empty
  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM posts").get() as { cnt: number };
  if (countRow.cnt === 0) {
    const postsDir = path.join(process.cwd(), "content", "posts");
    if (fs.existsSync(postsDir)) {
      const files = fs
        .readdirSync(postsDir)
        .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

      const insertPost = db.prepare(`
        INSERT OR IGNORE INTO posts (
          id, slug, title, excerpt, content, date, category, tagsJson,
          authorName, authorId, coverImage, featured, status, tierRequired,
          series, seriesOrder, sourcesCount, readingTime, wordCount, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const file of files) {
        const slug = file.replace(/\.(md|mdx)$/, "");
        const raw = fs.readFileSync(path.join(postsDir, file), "utf-8");
        const { data, content } = matter(raw);
        const { readingTime, wordCount } = calcReadingTime(content);
        const tags = Array.isArray(data.tags)
          ? data.tags.map((t) => String(t).trim()).filter(Boolean)
          : [];
        const date =
          data.date instanceof Date
            ? data.date.toISOString().slice(0, 10)
            : typeof data.date === "string"
              ? data.date
              : now.slice(0, 10);
        const status =
          data.status === "outline" || data.status === "draft"
            ? data.status
            : "published";
        const tierRequired =
          data.tierRequired === "PLUS" || data.tierRequired === "STANDARD"
            ? data.tierRequired
            : "FREE";

        insertPost.run(
          crypto.randomUUID(),
          slug,
          typeof data.title === "string" ? data.title : slug,
          typeof data.excerpt === "string" ? data.excerpt : "",
          content.trim(),
          date,
          typeof data.category === "string" ? data.category : "البنية التحتية الرقمية",
          JSON.stringify(tags),
          typeof data.author === "string" ? data.author : adminName,
          adminRow.id,
          typeof data.coverImage === "string" ? data.coverImage : null,
          data.featured ? 1 : 0,
          status,
          tierRequired,
          typeof data.series === "string" ? data.series : null,
          typeof data.seriesOrder === "number" ? data.seriesOrder : null,
          typeof data.sourcesCount === "number" ? data.sourcesCount : null,
          readingTime,
          wordCount,
          now,
          now
        );
      }
    }
  }
}

export function getDb(): DatabaseSync {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!globalForDb.mimarDb) {
    globalForDb.mimarDb = new DatabaseSync(DB_PATH);
  }

  if (!globalForDb.mimarDbInitialized) {
    initSchema(globalForDb.mimarDb);
    seedIfNeeded(globalForDb.mimarDb);
    globalForDb.mimarDbInitialized = true;
  }

  return globalForDb.mimarDb;
}

export function newId(): string {
  return crypto.randomUUID();
}
