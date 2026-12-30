import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

const patchSchema = z.object({
  status: z.enum(["VISIBLE", "HIDDEN"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!isAdmin(user)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { id } = await context.params;
  const json = await req.json();
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "حالة غير صالحة" }, { status: 400 });
  }

  const db = getDb();
  const res = db
    .prepare("UPDATE comments SET status = ? WHERE id = ?")
    .run(parsed.data.status, id);
  if (res.changes === 0) {
    return NextResponse.json({ error: "التعليق غير موجود" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, status: parsed.data.status });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!isAdmin(user)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM comments WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
