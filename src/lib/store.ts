import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { CommentItem } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const COMMENTS_FILE = path.join(DATA_DIR, "comments.json");
const NEWSLETTER_FILE = path.join(DATA_DIR, "newsletter.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonArray<T>(filePath: string): T[] {
  ensureDataDir();
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(filePath: string, data: T[]) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
}

export function getCommentsBySlug(slug: string): CommentItem[] {
  const all = readJsonArray<CommentItem>(COMMENTS_FILE);
  return all
    .filter((c) => c.slug === slug)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
}

export function addComment(input: {
  slug: string;
  author: string;
  body: string;
  parentId?: string;
}): CommentItem {
  const all = readJsonArray<CommentItem>(COMMENTS_FILE);
  const item: CommentItem = {
    id: crypto.randomUUID(),
    slug: input.slug,
    author: input.author.trim(),
    body: input.body.trim(),
    createdAt: new Date().toISOString(),
    ...(input.parentId ? { parentId: input.parentId } : {}),
  };
  all.push(item);
  writeJsonArray(COMMENTS_FILE, all);
  return item;
}

export interface Subscriber {
  email: string;
  subscribedAt: string;
}

export function addSubscriber(email: string): {
  status: "subscribed" | "exists";
  count: number;
} {
  const normalized = email.trim().toLowerCase();
  const list = readJsonArray<Subscriber>(NEWSLETTER_FILE);
  if (list.some((s) => s.email === normalized)) {
    return { status: "exists", count: list.length };
  }
  list.push({ email: normalized, subscribedAt: new Date().toISOString() });
  writeJsonArray(NEWSLETTER_FILE, list);
  return { status: "subscribed", count: list.length };
}

export function getSubscriberCount(): number {
  return readJsonArray<Subscriber>(NEWSLETTER_FILE).length;
}
