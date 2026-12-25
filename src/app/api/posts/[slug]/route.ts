import { NextResponse } from "next/server";
import { z } from "zod";
import { deletePost, getPostBySlug, savePost } from "@/lib/posts";

const updatePostSchema = z.object({
  title: z.string().trim().min(2).max(180),
  excerpt: z.string().trim().min(4).max(400),
  category: z.string().trim().min(1).max(80).default("البنية التحتية الرقمية"),
  author: z.string().trim().max(80).default("يوسف أسامة"),
  tags: z.array(z.string().trim().min(1).max(60)).max(15).default([]),
  coverImage: z.string().trim().max(240).optional(),
  featured: z.boolean().optional(),
  status: z.enum(["published", "outline", "draft"]).optional(),
  series: z.string().trim().max(120).optional(),
  seriesOrder: z.number().int().min(1).max(99).optional(),
  sourcesCount: z.number().int().min(0).max(500).optional(),
  date: z.string().trim().optional(),
  content: z.string().min(1).max(300_000),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const post = getPostBySlug(slug);
  if (!post) {
    return NextResponse.json({ error: "الأطروحة غير موجودة" }, { status: 404 });
  }
  return NextResponse.json({ post });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const existing = getPostBySlug(slug);
    if (!existing) {
      return NextResponse.json({ error: "الأطروحة غير موجودة" }, { status: 404 });
    }

    const json = await req.json();
    const parsed = updatePostSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "بيانات الأطروحة غير صالحة" },
        { status: 400 }
      );
    }

    const post = savePost(
      { ...parsed.data, slug, date: parsed.data.date || existing.date },
      true
    );
    return NextResponse.json({ post });
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذّر تحديث الأطروحة";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const removed = deletePost(slug);
    if (!removed) {
      return NextResponse.json({ error: "الأطروحة غير موجودة" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذّر حذف الأطروحة";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
