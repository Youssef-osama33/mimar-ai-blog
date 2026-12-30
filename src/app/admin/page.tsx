import Link from "next/link";
import { redirect } from "next/navigation";
import { PenLine } from "lucide-react";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isAdmin(user)) {
    return (
      <section className="auth-page container">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1 className="auth-title">غير مصرح</h1>
          <p className="auth-sub">لوحة التحكم مخصصة لإدارة المنصة فقط.</p>
          <Link href="/" className="btn btn-primary">
            العودة للرئيسية
          </Link>
        </div>
      </section>
    );
  }

  const db = getDb();
  const posts = db
    .prepare(
      "SELECT slug, title, category, status, tierRequired, wordCount, date FROM posts ORDER BY updatedAt DESC"
    )
    .all() as {
    slug: string;
    title: string;
    category: string;
    status: string;
    tierRequired: string;
    wordCount: number;
    date: string;
  }[];

  const comments = db
    .prepare(
      "SELECT id, slug, author, body, status, createdAt FROM comments ORDER BY createdAt DESC"
    )
    .all() as {
    id: string;
    slug: string;
    author: string;
    body: string;
    status: string;
    createdAt: string;
  }[];

  const users = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.whatsapp, u.countryCode,
              COALESCE(s.tier, 'FREE') AS tier
       FROM users u
       LEFT JOIN subscriptions s ON s.userId = u.id
       ORDER BY u.createdAt DESC`
    )
    .all() as {
    id: string;
    name: string;
    email: string;
    role: string;
    whatsapp: string | null;
    countryCode: string;
    tier: string;
  }[];

  const subscribers = db
    .prepare(
      "SELECT id, email, countryCode, subscribedAt FROM newsletter_subscribers ORDER BY subscribedAt DESC"
    )
    .all() as {
    id: string;
    email: string;
    countryCode: string | null;
    subscribedAt: string;
  }[];

  const publishedCount = posts.filter((p) => p.status === "published").length;

  return (
    <section className="admin-page container">
      <div className="editor-topbar">
        <div>
          <p className="masthead-eyebrow" style={{ marginBottom: 6 }}>
            إدارة منصة معمار AI
          </p>
          <h1 className="editor-heading">لوحة التحكم</h1>
        </div>
        <Link href="/write" className="btn btn-primary btn-sm">
          <PenLine size={14} />
          <span>أطروحة جديدة</span>
        </Link>
      </div>

      <div className="admin-stats">
        <div className="about-card">
          <span className="stat-label">إجمالي الأطروحات</span>
          <div className="stat-value" style={{ marginTop: 4 }}>{posts.length}</div>
          <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
            منها {publishedCount} منشورة
          </span>
        </div>
        <div className="about-card">
          <span className="stat-label">المستخدمون</span>
          <div className="stat-value" style={{ marginTop: 4 }}>{users.length}</div>
        </div>
        <div className="about-card">
          <span className="stat-label">التعليقات</span>
          <div className="stat-value" style={{ marginTop: 4 }}>{comments.length}</div>
        </div>
        <div className="about-card">
          <span className="stat-label">مشتركو النشرة</span>
          <div className="stat-value" style={{ marginTop: 4 }}>{subscribers.length}</div>
        </div>
      </div>

      <AdminDashboard
        posts={posts}
        comments={comments}
        users={users}
        subscribers={subscribers}
      />
    </section>
  );
}
