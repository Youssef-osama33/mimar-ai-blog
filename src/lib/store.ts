import { getDb, newId } from "./db";
import type { CommentItem } from "./types";

export async function getCommentsBySlug(
  slug: string,
  includeHidden = false
): Promise<CommentItem[]> {
  const db = getDb();
  const rows = (
    includeHidden
      ? db
          .prepare("SELECT * FROM comments WHERE slug = ? ORDER BY createdAt ASC")
          .all(slug)
      : db
          .prepare(
            "SELECT * FROM comments WHERE slug = ? AND status = 'VISIBLE' ORDER BY createdAt ASC"
          )
          .all(slug)
  ) as unknown as {
    id: string;
    slug: string;
    author: string;
    body: string;
    status: string;
    parentId: string | null;
    createdAt: string;
  }[];

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    author: r.author,
    body: r.body,
    status: r.status,
    createdAt: r.createdAt,
    ...(r.parentId ? { parentId: r.parentId } : {}),
  }));
}

export async function addComment(input: {
  slug: string;
  author: string;
  body: string;
  userId?: string;
  parentId?: string;
}): Promise<CommentItem> {
  const db = getDb();
  const post = db
    .prepare("SELECT id FROM posts WHERE slug = ?")
    .get(input.slug) as { id: string } | undefined;
  if (!post) throw new Error("الأطروحة غير موجودة");

  const id = newId();
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO comments (id, postId, slug, author, userId, body, status, parentId, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, 'VISIBLE', ?, ?)`
  ).run(
    id,
    post.id,
    input.slug,
    input.author.trim(),
    input.userId ?? null,
    input.body.trim(),
    input.parentId ?? null,
    createdAt
  );

  return {
    id,
    slug: input.slug,
    author: input.author.trim(),
    body: input.body.trim(),
    status: "VISIBLE",
    createdAt,
    ...(input.parentId ? { parentId: input.parentId } : {}),
  };
}

export async function addSubscriber(
  email: string,
  countryCode?: string
): Promise<{ status: "subscribed" | "exists"; count: number }> {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const existing = db
    .prepare("SELECT id FROM newsletter_subscribers WHERE email = ?")
    .get(normalized);

  if (!existing) {
    db.prepare(
      `INSERT INTO newsletter_subscribers (id, email, countryCode, subscribedAt)
       VALUES (?, ?, ?, ?)`
    ).run(
      newId(),
      normalized,
      countryCode?.toUpperCase() || null,
      new Date().toISOString()
    );
  }

  const row = db
    .prepare("SELECT COUNT(*) AS cnt FROM newsletter_subscribers")
    .get() as { cnt: number };
  return {
    status: existing ? "exists" : "subscribed",
    count: row.cnt,
  };
}

export async function getSubscriberCount(): Promise<number> {
  const db = getDb();
  const row = db
    .prepare("SELECT COUNT(*) AS cnt FROM newsletter_subscribers")
    .get() as { cnt: number };
  return row.cnt;
}
