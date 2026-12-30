import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isStaff } from "@/lib/auth";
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
  tierRequired: z.enum(["FREE", "STANDARD", "PLUS"]).optional(),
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
  const post = await getPostBySlug(slug);
  if (!post) {
    return NextResponse.json({ error: "الأطروحة غير موجودة" }, { status: 404 });
  }
  if (post.status === "draft") {
    const user = await getCurrentUser();
    if (!isStaff(user)) {
      return NextResponse.json({ error: "الأطروحة غير متاحة" }, { status: 404 });
    }
  }
  return NextResponse.json({ post });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "يجب تسجيل الدخول أولاً لتعديل الأطروحة." },
      { status: 401 }
    );
  }
  if (!isStaff(user)) {
    return NextResponse.json(
      { error: "صلاحية التعديل مقتصرة على الكتّاب والإدارة." },
      { status: 403 }
    );
  }

  try {
    const { slug } = await context.params;
    const existing = await getPostBySlug(slug);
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

    const post = await savePost(
      {
        ...parsed.data,
        slug,
        authorId: user.id,
        date: parsed.data.date || existing.date,
      },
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
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول أولاً." }, { status: 401 });
  }
  if (!isStaff(user)) {
    return NextResponse.json(
      { error: "صلاحية الحذف مقتصرة على الإدارة والكتّاب." },
      { status: 403 }
    );
  }

  try {
    const { slug } = await context.params;
    const removed = await deletePost(slug);
    if (!removed) {
      return NextResponse.json({ error: "الأطروحة غير موجودة" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذّر حذف الأطروحة";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
