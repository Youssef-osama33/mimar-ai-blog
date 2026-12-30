import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getDb, newId } from "@/lib/db";

const patchUserSchema = z.object({
  role: z.enum(["ADMIN", "AUTHOR", "READER"]).optional(),
  tier: z.enum(["FREE", "STANDARD", "PLUS"]).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentUser();
  if (!isAdmin(admin)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }

  const { id } = await context.params;
  const json = await req.json();
  const parsed = patchUserSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const db = getDb();
  const now = new Date().toISOString();

  if (parsed.data.role) {
    db.prepare("UPDATE users SET role = ?, updatedAt = ? WHERE id = ?").run(
      parsed.data.role,
      now,
      id
    );
  }

  if (parsed.data.tier) {
    const existing = db
      .prepare("SELECT id FROM subscriptions WHERE userId = ?")
      .get(id);
    if (existing) {
      db.prepare(
        "UPDATE subscriptions SET tier = ?, status = 'ACTIVE', updatedAt = ? WHERE userId = ?"
      ).run(parsed.data.tier, now, id);
    } else {
      db.prepare(
        `INSERT INTO subscriptions (id, userId, tier, status, countryCode, billingCycle, createdAt, updatedAt)
         VALUES (?, ?, ?, 'ACTIVE', 'EG', 'monthly', ?, ?)`
      ).run(newId(), id, parsed.data.tier, now, now);
    }
  }

  return NextResponse.json({ ok: true });
}
