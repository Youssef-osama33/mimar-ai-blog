import { NextResponse } from "next/server";
import { z } from "zod";
import { getPostBySlug } from "@/lib/posts";
import { addComment, getCommentsBySlug } from "@/lib/store";

const commentSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  author: z.string().trim().min(1, "Name is required").max(80),
  body: z.string().trim().min(2, "Comment is too short").max(2000),
  parentId: z.string().trim().max(80).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") || "";
  if (!slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }
  const comments = getCommentsBySlug(slug);
  return NextResponse.json({ comments });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = commentSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment" },
        { status: 400 }
      );
    }

    if (!getPostBySlug(parsed.data.slug)) {
      return NextResponse.json({ error: "Essay not found" }, { status: 404 });
    }

    const comment = addComment(parsed.data);
    return NextResponse.json({ comment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to save comment" },
      { status: 500 }
    );
  }
}
