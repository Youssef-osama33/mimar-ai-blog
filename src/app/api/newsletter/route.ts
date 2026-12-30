import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { addSubscriber, getSubscriberCount } from "@/lib/store";

const newsletterSchema = z.object({
  email: z.string().trim().email("أدخل بريداً إلكترونياً صحيحاً.").max(180),
  countryCode: z.string().trim().max(10).optional(),
});

export async function GET() {
  return NextResponse.json({ count: await getSubscriberCount() });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`newsletter:${ip}`, 8, 60_000 * 10);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `محاولات كثيرة. حاول بعد ${rl.retryAfterSec} ثانية.` },
      { status: 429 }
    );
  }

  try {
    const json = await req.json();
    const parsed = newsletterSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "بريد إلكتروني غير صالح" },
        { status: 400 }
      );
    }

    const result = await addSubscriber(parsed.data.email, parsed.data.countryCode);
    return NextResponse.json(result, {
      status: result.status === "subscribed" ? 201 : 200,
    });
  } catch {
    return NextResponse.json(
      { error: "تعذّر التسجيل حالياً." },
      { status: 500 }
    );
  }
}
