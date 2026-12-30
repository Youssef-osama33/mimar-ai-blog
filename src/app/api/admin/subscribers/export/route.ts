import { NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }

  const db = getDb();
  const list = db
    .prepare(
      "SELECT email, countryCode, subscribedAt FROM newsletter_subscribers ORDER BY subscribedAt DESC"
    )
    .all() as { email: string; countryCode: string | null; subscribedAt: string }[];

  const csvRows = [
    "email,country_code,subscribed_at",
    ...list.map(
      (s) =>
        `"${s.email.replace(/"/g, '""')}","${s.countryCode || ""}","${s.subscribedAt}"`
    ),
  ];

  return new NextResponse(csvRows.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mimar-subscribers.csv"',
    },
  });
}
