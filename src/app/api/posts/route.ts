import { NextResponse } from "next/server";
import { z } from "zod";
import { getAllPosts, savePost } from "@/lib/posts";

const createPostSchema = z.object({
  title: z.string().trim().min(2, "العنوان قصير جداً").max(180),
  excerpt: z.string().trim().min(4, "الملخص قصير جداً").max(400),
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
  content: z.string().min(1, "محتوى الأطروحة مطلوب").max(300_000),
});

export async function GET() {
  const posts = getAllPosts();
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = createPostSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "بيانات الأطروحة غير صالحة" },
        { status: 400 }
      );
    }

    const post = savePost(parsed.data, false);
    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذّر حفظ الأطروحة";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
