import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, newId } from "@/lib/db";
import { createSession, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp, hashPassword } from "@/lib/security";

const registerSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير جداً").max(80),
  email: z.string().trim().email("البريد الإلكتروني غير صالح").max(180),
  password: z
    .string()
    .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    .max(128),
  whatsapp: z
    .string()
    .trim()
    .max(24)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  countryCode: z.string().trim().min(2).max(10).default("EG"),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 8, 60_000 * 10);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `محاولات كثيرة. حاول بعد ${rl.retryAfterSec} ثانية.` },
      { status: 429 }
    );
  }

  try {
    const json = await req.json();
    const parsed = registerSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "بيانات التسجيل غير صالحة" },
        { status: 400 }
      );
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      return NextResponse.json(
        { error: "هذا البريد الإلكتروني مسجّل بالفعل." },
        { status: 409 }
      );
    }

    const userId = newId();
    const countryCode = parsed.data.countryCode.toUpperCase();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO users (id, email, name, passwordHash, role, whatsapp, countryCode, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, 'READER', ?, ?, ?, ?)`
    ).run(
      userId,
      email,
      parsed.data.name,
      hashPassword(parsed.data.password),
      parsed.data.whatsapp ?? null,
      countryCode,
      now,
      now
    );

    db.prepare(
      `INSERT INTO subscriptions (id, userId, tier, status, countryCode, billingCycle, createdAt, updatedAt)
       VALUES (?, ?, 'FREE', 'ACTIVE', ?, 'monthly', ?, ?)`
    ).run(newId(), userId, countryCode, now, now);

    const { token, expiresAt } = await createSession(userId);
    await setSessionCookie(token, expiresAt);

    return NextResponse.json(
      {
        user: {
          id: userId,
          email,
          name: parsed.data.name,
          role: "READER",
          countryCode,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "تعذّر إنشاء الحساب حالياً." },
      { status: 500 }
    );
  }
}
