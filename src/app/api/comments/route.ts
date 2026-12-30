import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getPostBySlug } from "@/lib/posts";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { addComment, getCommentsBySlug } from "@/lib/store";

const commentSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  author: z.string().trim().min(1, "الاسم مطلوب").max(80),
  body: z.string().trim().min(2, "التعليق قصير جداً").max(2000),
  parentId: z.string().trim().max(80).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") || "";
  if (!slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }
  const comments = await getCommentsBySlug(slug);
  return NextResponse.json({ comments });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`comment:${ip}`, 10, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `تم إرسال تعليقات كثيرة. حاول بعد ${rl.retryAfterSec} ثانية.` },
      { status: 429 }
    );
  }

  try {
    const json = await req.json();
    const parsed = commentSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "تعليق غير صالح" },
        { status: 400 }
      );
    }

    if (!(await getPostBySlug(parsed.data.slug))) {
      return NextResponse.json({ error: "الأطروحة غير موجودة" }, { status: 404 });
    }

    const user = await getCurrentUser();
    const comment = await addComment({
      ...parsed.data,
      author: user ? user.name : parsed.data.author,
      userId: user?.id,
    });
    return NextResponse.json({ comment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "تعذّر حفظ التعليق حالياً." },
      { status: 500 }
    );
  }
}
