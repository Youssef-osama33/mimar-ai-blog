import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Post, PostMeta, TocItem } from "./types";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

function ensurePostsDir() {
  if (!fs.existsSync(POSTS_DIR)) {
    fs.mkdirSync(POSTS_DIR, { recursive: true });
  }
}

export function slugify(input: string): string {
  const ascii = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (ascii.length >= 2) return ascii;
  // Fallback for Arabic-only titles so slugs stay filesystem/URL safe
  return `thesis-${Date.now().toString(36)}`;
}

function isSafeSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug) && slug.length > 0 && slug.length <= 120;
}

function resolvePostPath(slug: string): string {
  if (!isSafeSlug(slug)) {
    throw new Error("Invalid post slug");
  }
  const fullPath = path.join(POSTS_DIR, `${slug}.md`);
  if (!fullPath.startsWith(POSTS_DIR + path.sep)) {
    throw new Error("Invalid post path");
  }
  return fullPath;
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
  // Arabic long-form analytical reading speed (~190 wpm)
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

function parsePostFile(slug: string, raw: string): Post {
  const { data, content } = matter(raw);
  const { readingTime, wordCount } = calculateReadingTime(content);

  const tags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof data.tags === "string"
      ? data.tags
          .split(/[،,]/)
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  const statusRaw = typeof data.status === "string" ? data.status : "published";
  const status =
    statusRaw === "outline" || statusRaw === "draft" ? statusRaw : "published";

  return {
    slug,
    title: typeof data.title === "string" ? data.title : slug,
    excerpt:
      typeof data.excerpt === "string"
        ? data.excerpt
        : content.slice(0, 160).replace(/[#*`$\n]/g, " ").trim() + "…",
    date:
      data.date instanceof Date
        ? data.date.toISOString().slice(0, 10)
        : typeof data.date === "string"
          ? data.date
          : new Date().toISOString().slice(0, 10),
    category:
      typeof data.category === "string"
        ? data.category
        : "البنية التحتية الرقمية",
    tags,
    author: typeof data.author === "string" ? data.author : "يوسف أسامة",
    coverImage:
      typeof data.coverImage === "string" && data.coverImage.trim()
        ? data.coverImage.trim()
        : undefined,
    featured: Boolean(data.featured),
    status,
    series: typeof data.series === "string" ? data.series : undefined,
    seriesOrder:
      typeof data.seriesOrder === "number" ? data.seriesOrder : undefined,
    sourcesCount:
      typeof data.sourcesCount === "number" ? data.sourcesCount : undefined,
    readingTime,
    wordCount,
    content: content.trim(),
    toc: extractToc(content),
  };
}

export function getAllPosts(): PostMeta[] {
  ensurePostsDir();
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  const posts = files.map((file) => {
    const slug = file.replace(/\.(md|mdx)$/, "");
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf-8");
    const post = parsePostFile(slug, raw);
    const { content: _c, toc: _t, ...meta } = post;
    void _c;
    void _t;
    return meta;
  });

  return posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getPostBySlug(slug: string): Post | null {
  ensurePostsDir();
  try {
    const filePath = resolvePostPath(slug);
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf-8");
    return parsePostFile(slug, raw);
  } catch {
    return null;
  }
}

export function getRelatedPosts(current: PostMeta, limit = 3): PostMeta[] {
  const all = getAllPosts().filter((p) => p.slug !== current.slug);
  return all
    .map((post) => {
      let score = 0;
      if (post.category === current.category) score += 3;
      if (current.series && post.series === current.series) score += 4;
      const sharedTags = post.tags.filter((t) =>
        current.tags.map((x) => x.toLowerCase()).includes(t.toLowerCase())
      );
      score += sharedTags.length * 2;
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
  coverImage?: string;
  featured?: boolean;
  status?: "published" | "outline" | "draft";
  series?: string;
  seriesOrder?: number;
  sourcesCount?: number;
  content: string;
}

export function savePost(input: SavePostInput, overwrite = false): Post {
  ensurePostsDir();
  const baseSlug = slugify(input.slug || input.title);
  if (!baseSlug || !isSafeSlug(baseSlug)) {
    throw new Error("تعذّر توليد رابط صالح من العنوان.");
  }

  let finalSlug = baseSlug;
  if (!overwrite) {
    let counter = 2;
    while (fs.existsSync(resolvePostPath(finalSlug))) {
      finalSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }
  }

  const filePath = resolvePostPath(finalSlug);
  const frontmatter: Record<string, unknown> = {
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    date: input.date?.trim() || new Date().toISOString().slice(0, 10),
    category: input.category.trim() || "البنية التحتية الرقمية",
    tags: input.tags.map((t) => t.trim()).filter(Boolean),
    author: input.author.trim() || "يوسف أسامة",
    featured: Boolean(input.featured),
    status: input.status || "published",
  };

  if (input.coverImage && input.coverImage.trim()) {
    frontmatter.coverImage = input.coverImage.trim();
  }
  if (input.series && input.series.trim()) {
    frontmatter.series = input.series.trim();
  }
  if (typeof input.seriesOrder === "number" && !Number.isNaN(input.seriesOrder)) {
    frontmatter.seriesOrder = input.seriesOrder;
  }
  if (typeof input.sourcesCount === "number" && !Number.isNaN(input.sourcesCount)) {
    frontmatter.sourcesCount = input.sourcesCount;
  }

  const markdown = matter.stringify(`\n${input.content.trim()}\n`, frontmatter);
  fs.writeFileSync(filePath, markdown, "utf-8");

  return parsePostFile(finalSlug, markdown);
}

export function deletePost(slug: string): boolean {
  ensurePostsDir();
  const filePath = resolvePostPath(slug);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
}

export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "ar"));
}
