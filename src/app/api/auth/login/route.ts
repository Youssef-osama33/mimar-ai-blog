import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { createSession, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp, verifyPassword } from "@/lib/security";

const loginSchema = z.object({
  email: z.string().trim().email("البريد الإلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 10, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `محاولات كثيرة. حاول بعد ${rl.retryAfterSec} ثانية.` },
      { status: 429 }
    );
  }

  try {
    const json = await req.json();
    const parsed = loginSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "بيانات الدخول غير صالحة" },
        { status: 400 }
      );
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const user = db
      .prepare("SELECT id, email, name, passwordHash, role, countryCode FROM users WHERE email = ?")
      .get(email) as
      | {
          id: string;
          email: string;
          name: string;
          passwordHash: string;
          role: string;
          countryCode: string;
        }
      | undefined;

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." },
        { status: 401 }
      );
    }

    const { token, expiresAt } = await createSession(user.id);
    await setSessionCookie(token, expiresAt);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        countryCode: user.countryCode,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "تعذّر تسجيل الدخول حالياً." },
      { status: 500 }
    );
  }
}
