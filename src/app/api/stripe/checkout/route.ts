import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getPriceAmount } from "@/lib/pricing";

const checkoutSchema = z.object({
  tier: z.enum(["STANDARD", "PLUS"]),
  cycle: z.enum(["monthly", "yearly"]).default("monthly"),
  countryCode: z.string().trim().min(2).max(10).default("EG"),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "سجّل الدخول أولاً لإتمام الاشتراك." },
      { status: 401 }
    );
  }

  const json = await req.json();
  const parsed = checkoutSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "طلب اشتراك غير صالح" }, { status: 400 });
  }

  const { tier, cycle, countryCode } = parsed.data;
  const priceInfo = getPriceAmount(countryCode, tier, cycle);
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeKey) {
    return NextResponse.json(
      {
        error: `بوابة Stripe غير مفعّلة في بيئة المعاينة بعد. السعر المعتمد لك (${countryCode}): ${priceInfo.amount} ${priceInfo.currency} / ${cycle === "yearly" ? "سنة" : "شهر"}. أضف STRIPE_SECRET_KEY و Price IDs على الاستضافة المدفوعة لتفعيل الدفع الفعلي.`,
        configured: false,
      },
      { status: 503 }
    );
  }

  const priceIdMap: Record<string, string | undefined> = {
    "STANDARD:monthly": process.env.STRIPE_PRICE_STANDARD_MONTHLY,
    "STANDARD:yearly": process.env.STRIPE_PRICE_STANDARD_YEARLY,
    "PLUS:monthly": process.env.STRIPE_PRICE_PLUS_MONTHLY,
    "PLUS:yearly": process.env.STRIPE_PRICE_PLUS_YEARLY,
  };

  const priceId = priceIdMap[`${tier}:${cycle}`];
  if (!priceId) {
    return NextResponse.json(
      { error: "معرّف سعر Stripe لهذه الباقة غير مضبوط في متغيرات البيئة." },
      { status: 503 }
    );
  }

  try {
    const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const form = new URLSearchParams({
      mode: "subscription",
      customer_email: user.email,
      "line_items[0][price]": priceId,
      "line_items[0][quantity]": "1",
      "metadata[userId]": user.id,
      "metadata[tier]": tier,
      "metadata[cycle]": cycle,
      "metadata[countryCode]": countryCode.toUpperCase(),
      success_url: `${origin}/account?checkout=success`,
      cancel_url: `${origin}/pricing?checkout=canceled`,
    });

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });

    const data = await stripeRes.json();
    if (!stripeRes.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "تعذّر إنشاء جلسة الدفع عبر Stripe." },
        { status: stripeRes.status }
      );
    }

    return NextResponse.json({ url: data.url });
  } catch {
    return NextResponse.json(
      { error: "خطأ في الاتصال ببوابة الدفع." },
      { status: 500 }
    );
  }
}
