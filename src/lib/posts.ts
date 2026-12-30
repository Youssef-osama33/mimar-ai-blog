import { getDb, newId } from "./db";
import type { Post, PostMeta, TocItem } from "./types";

export function slugify(input: string): string {
  const ascii = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (ascii.length >= 2) return ascii;
  return `thesis-${Date.now().toString(36)}`;
}

export function isSafeSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug) && slug.length > 0 && slug.length <= 120;
}

export function calculateReadingTime(markdown: string): {
  readingTime: string;
  wordCount: number;
} {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " equation ")
    .replace(/\$[^$]+\$/g, " x ")
    .replace(/[#>*_`|~[\]()-]/g, " ")
    .trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.round(words / 190));
  return {
    readingTime: `${minutes} د قراءة`,
    wordCount: words,
  };
}

function makeHeadingId(rawText: string): string {
  return rawText
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split("\n");
  const toc: TocItem[] = [];
  let inCodeBlock = false;
  const slugCounts = new Map<string, number>();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = /^(#{2,3})\s+(.+)$/.exec(line);
    if (!match) continue;

    const level = match[1].length;
    const rawText = match[2]
      .replace(/`([^`]+)`/g, "$1")
      .replace(/[*_~]/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .trim();

    let id = makeHeadingId(rawText) || "section";
    const count = slugCounts.get(id) ?? 0;
    slugCounts.set(id, count + 1);
    if (count > 0) id = `${id}-${count}`;

    toc.push({ id, text: rawText, level });
  }

  return toc;
}

function parseTags(tagsJson: string): string[] {
  try {
    const parsed = JSON.parse(tagsJson);
    return Array.isArray(parsed) ? parsed.map((t) => String(t)) : [];
  } catch {
    return [];
  }
}

interface PostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  category: string;
  tagsJson: string;
  authorName: string;
  coverImage: string | null;
  featured: number;
  status: string;
  tierRequired: string;
  series: string | null;
  seriesOrder: number | null;
  sourcesCount: number | null;
  readingTime: string;
  wordCount: number;
}

function toPostMeta(row: PostRow): PostMeta {
  const status =
    row.status === "outline" || row.status === "draft"
      ? row.status
      : "published";
  const tierRequired =
    row.tierRequired === "PLUS" || row.tierRequired === "STANDARD"
      ? row.tierRequired
      : "FREE";

  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    date: row.date,
    category: row.category,
    tags: parseTags(row.tagsJson),
    author: row.authorName,
    coverImage: row.coverImage ?? undefined,
    featured: Boolean(row.featured),
    status,
    tierRequired,
    series: row.series ?? undefined,
    seriesOrder: row.seriesOrder ?? undefined,
    sourcesCount: row.sourcesCount ?? undefined,
    readingTime: row.readingTime,
    wordCount: row.wordCount,
  };
}

function toPost(row: PostRow): Post {
  return {
    ...toPostMeta(row),
    content: row.content,
    toc: extractToc(row.content),
  };
}

export async function getAllPosts(options?: {
  includeDrafts?: boolean;
}): Promise<PostMeta[]> {
  const db = getDb();
  const rows = (
    options?.includeDrafts
      ? db
          .prepare("SELECT * FROM posts ORDER BY date DESC, createdAt DESC")
          .all()
      : db
          .prepare(
            "SELECT * FROM posts WHERE status IN ('published', 'outline') ORDER BY date DESC, createdAt DESC"
          )
          .all()
  ) as unknown as PostRow[];
  return rows.map(toPostMeta);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!isSafeSlug(slug)) return null;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM posts WHERE slug = ?")
    .get(slug) as unknown as PostRow | undefined;
  return row ? toPost(row) : null;
}

export async function getRelatedPosts(
  current: PostMeta,
  limit = 2
): Promise<PostMeta[]> {
  const all = (await getAllPosts()).filter((p) => p.slug !== current.slug);
  return all
    .map((post) => {
      let score = 0;
      if (post.category === current.category) score += 3;
      if (current.series && post.series === current.series) score += 4;
      const currentTags = new Set(current.tags.map((x) => x.toLowerCase()));
      score += post.tags.filter((t) => currentTags.has(t.toLowerCase())).length * 2;
      return { post, score };
    })
    .sort((a, b) => b.score - a.score || (a.post.date < b.post.date ? 1 : -1))
    .slice(0, limit)
    .map((x) => x.post);
}

export interface SavePostInput {
  slug?: string;
  title: string;
  excerpt: string;
  date?: string;
  category: string;
  tags: string[];
  author: string;
  authorId?: string;
  coverImage?: string;
  featured?: boolean;
  status?: "published" | "outline" | "draft";
  tierRequired?: "FREE" | "STANDARD" | "PLUS";
  series?: string;
  seriesOrder?: number;
  sourcesCount?: number;
  content: string;
}

export async function savePost(
  input: SavePostInput,
  overwrite = false
): Promise<Post> {
  const db = getDb();
  const baseSlug = slugify(input.slug || input.title);
  if (!baseSlug || !isSafeSlug(baseSlug)) {
    throw new Error("تعذّر توليد رابط صالح من العنوان.");
  }

  let finalSlug = baseSlug;
  if (!overwrite) {
    let counter = 2;
    while (db.prepare("SELECT id FROM posts WHERE slug = ?").get(finalSlug)) {
      finalSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }
  }

  const now = new Date().toISOString();
  const { readingTime, wordCount } = calculateReadingTime(input.content);
  const tagsJson = JSON.stringify(input.tags.map((t) => t.trim()).filter(Boolean));
  const date = input.date?.trim() || now.slice(0, 10);
  const category = input.category.trim() || "البنية التحتية الرقمية";
  const authorName = input.author.trim() || "يوسف أسامة";
  const coverImage = input.coverImage?.trim() || null;
  const featured = input.featured ? 1 : 0;
  const status = input.status || "draft";
  const tierRequired = input.tierRequired || "FREE";
  const series = input.series?.trim() || null;
  const seriesOrder =
    typeof input.seriesOrder === "number" && !Number.isNaN(input.seriesOrder)
      ? input.seriesOrder
      : null;
  const sourcesCount =
    typeof input.sourcesCount === "number" && !Number.isNaN(input.sourcesCount)
      ? input.sourcesCount
      : null;

  if (overwrite) {
    const existing = db
      .prepare("SELECT * FROM posts WHERE slug = ?")
      .get(finalSlug) as unknown as PostRow | undefined;
    if (!existing) throw new Error("الأطروحة غير موجودة");

    // Snapshot previous version in post_revisions
    db.prepare(
      `INSERT INTO post_revisions (id, postId, title, excerpt, content, status, wordCount, editorId, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      existing.id,
      existing.title,
      existing.excerpt,
      existing.content,
      existing.status,
      existing.wordCount,
      input.authorId ?? null,
      now
    );

    db.prepare(
      `UPDATE posts SET
        title = ?, excerpt = ?, content = ?, date = ?, category = ?, tagsJson = ?,
        authorName = ?, coverImage = ?, featured = ?, status = ?, tierRequired = ?,
        series = ?, seriesOrder = ?, sourcesCount = ?, readingTime = ?, wordCount = ?,
        updatedAt = ?
       WHERE slug = ?`
    ).run(
      input.title.trim(),
      input.excerpt.trim(),
      input.content.trim(),
      date,
      category,
      tagsJson,
      authorName,
      coverImage,
      featured,
      status,
      tierRequired,
      series,
      seriesOrder,
      sourcesCount,
      readingTime,
      wordCount,
      now,
      finalSlug
    );
  } else {
    db.prepare(
      `INSERT INTO posts (
        id, slug, title, excerpt, content, date, category, tagsJson,
        authorName, authorId, coverImage, featured, status, tierRequired,
        series, seriesOrder, sourcesCount, readingTime, wordCount, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      finalSlug,
      input.title.trim(),
      input.excerpt.trim(),
      input.content.trim(),
      date,
      category,
      tagsJson,
      authorName,
      input.authorId ?? null,
      coverImage,
      featured,
      status,
      tierRequired,
      series,
      seriesOrder,
      sourcesCount,
      readingTime,
      wordCount,
      now,
      now
    );
  }

  const saved = db
    .prepare("SELECT * FROM posts WHERE slug = ?")
    .get(finalSlug) as unknown as PostRow;
  return toPost(saved);
}

export async function deletePost(slug: string): Promise<boolean> {
  if (!isSafeSlug(slug)) return false;
  const db = getDb();
  const res = db.prepare("DELETE FROM posts WHERE slug = ?").run(slug);
  return res.changes > 0;
}

export async function getAllTags(): Promise<{ tag: string; count: number }[]> {
  const posts = await getAllPosts();
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "ar"));
}
