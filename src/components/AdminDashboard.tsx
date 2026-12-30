"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";

export interface AdminPostRow {
  slug: string;
  title: string;
  category: string;
  status: string;
  tierRequired: string;
  wordCount: number;
  date: string;
}

export interface AdminCommentRow {
  id: string;
  slug: string;
  author: string;
  body: string;
  status: string;
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  whatsapp: string | null;
  countryCode: string;
  tier: string;
}

export interface AdminSubscriberRow {
  id: string;
  email: string;
  countryCode: string | null;
  subscribedAt: string;
}

export function AdminDashboard({
  posts,
  comments,
  users,
  subscribers,
}: {
  posts: AdminPostRow[];
  comments: AdminCommentRow[];
  users: AdminUserRow[];
  subscribers: AdminSubscriberRow[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"posts" | "comments" | "users" | "newsletter">("posts");
  const [busyId, setBusyId] = useState<string | null>(null);

  const deletePost = async (slug: string) => {
    if (!window.confirm("تأكيد حذف هذه الأطروحة نهائياً؟")) return;
    setBusyId(slug);
    await fetch(`/api/posts/${encodeURIComponent(slug)}`, { method: "DELETE" });
    setBusyId(null);
    router.refresh();
  };

  const toggleCommentStatus = async (c: AdminCommentRow) => {
    setBusyId(c.id);
    const next = c.status === "VISIBLE" ? "HIDDEN" : "VISIBLE";
    await fetch(`/api/admin/comments/${encodeURIComponent(c.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusyId(null);
    router.refresh();
  };

  const deleteComment = async (id: string) => {
    if (!window.confirm("حذف هذا التعليق؟")) return;
    setBusyId(id);
    await fetch(`/api/admin/comments/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setBusyId(null);
    router.refresh();
  };

  const updateUser = async (id: string, patch: { role?: string; tier?: string }) => {
    setBusyId(id);
    await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    setBusyId(null);
    router.refresh();
  };

  return (
    <div className="admin-shell">
      <div className="admin-tabs" role="tablist">
        <button
          type="button"
          className={`cat-tab ${tab === "posts" ? "active" : ""}`}
          onClick={() => setTab("posts")}
        >
          الأطروحات ({posts.length})
        </button>
        <button
          type="button"
          className={`cat-tab ${tab === "comments" ? "active" : ""}`}
          onClick={() => setTab("comments")}
        >
          التعليقات ({comments.length})
        </button>
        <button
          type="button"
          className={`cat-tab ${tab === "users" ? "active" : ""}`}
          onClick={() => setTab("users")}
        >
          المستخدمون ({users.length})
        </button>
        <button
          type="button"
          className={`cat-tab ${tab === "newsletter" ? "active" : ""}`}
          onClick={() => setTab("newsletter")}
        >
          النشرة البريدية ({subscribers.length})
        </button>
      </div>

      <div className="admin-panel">
        {tab === "posts" && (
          <div className="table-scroll" style={{ margin: 0, border: "none" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>العنوان</th>
                  <th>القسم</th>
                  <th>الحالة</th>
                  <th>الباقة</th>
                  <th>الكلمات</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.slug}>
                    <td>
                      <Link href={`/posts/${p.slug}`} style={{ fontWeight: 600 }}>
                        {p.title}
                      </Link>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      <span className={`status-badge ${p.status}`}>
                        {p.status === "published"
                          ? "منشورة"
                          : p.status === "outline"
                            ? "هيكلي"
                            : "مسودة"}
                      </span>
                    </td>
                    <td>{p.tierRequired}</td>
                    <td>{p.wordCount.toLocaleString("en-US")}</td>
                    <td>
                      <div style={{ display: "inline-flex", gap: 6 }}>
                        <Link
                          href={`/edit/${encodeURIComponent(p.slug)}`}
                          className="btn btn-secondary btn-sm"
                          title="تعديل"
                        >
                          <Pencil size={13} />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={busyId === p.slug}
                          onClick={() => deletePost(p.slug)}
                          title="حذف"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "comments" && (
          <div className="table-scroll" style={{ margin: 0, border: "none" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الكاتب</th>
                  <th>التعليق</th>
                  <th>الأطروحة</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {comments.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                      لا توجد تعليقات حالياً.
                    </td>
                  </tr>
                ) : (
                  comments.map((c) => (
                    <tr key={c.id}>
                      <td>{c.author}</td>
                      <td style={{ maxWidth: 340 }}>{c.body}</td>
                      <td>
                        <Link href={`/posts/${c.slug}`}>{c.slug}</Link>
                      </td>
                      <td>
                        <span className={`status-badge ${c.status === "VISIBLE" ? "published" : "draft"}`}>
                          {c.status === "VISIBLE" ? "ظاهر" : "مخفي"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "inline-flex", gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={busyId === c.id}
                            onClick={() => toggleCommentStatus(c)}
                            title={c.status === "VISIBLE" ? "إخفاء" : "إظهار"}
                          >
                            {c.status === "VISIBLE" ? <EyeOff size={13} /> : <Eye size={13} />}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={busyId === c.id}
                            onClick={() => deleteComment(c.id)}
                            title="حذف"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "users" && (
          <div className="table-scroll" style={{ margin: 0, border: "none" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>البريد</th>
                  <th>واتساب</th>
                  <th>الدولة</th>
                  <th>الدور</th>
                  <th>الباقة</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td className="font-mono" style={{ fontSize: "0.82rem" }}>{u.email}</td>
                    <td className="font-mono" style={{ fontSize: "0.82rem" }}>{u.whatsapp || "—"}</td>
                    <td>{u.countryCode}</td>
                    <td>
                      <select
                        className="select-input"
                        style={{ padding: "5px 8px", fontSize: "0.82rem" }}
                        value={u.role}
                        disabled={busyId === u.id}
                        onChange={(e) => updateUser(u.id, { role: e.target.value })}
                      >
                        <option value="READER">READER</option>
                        <option value="AUTHOR">AUTHOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td>
                      <select
                        className="select-input"
                        style={{ padding: "5px 8px", fontSize: "0.82rem" }}
                        value={u.tier}
                        disabled={busyId === u.id}
                        onChange={(e) => updateUser(u.id, { tier: e.target.value })}
                      >
                        <option value="FREE">FREE</option>
                        <option value="STANDARD">STANDARD</option>
                        <option value="PLUS">PLUS</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "newsletter" && (
          <div style={{ padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                إجمالي المشتركين: <strong>{subscribers.length}</strong>
              </span>
              <a
                href="/api/admin/subscribers/export"
                className="btn btn-secondary btn-sm"
              >
                <Download size={14} />
                <span>تصدير CSV</span>
              </a>
            </div>
            <div className="table-scroll" style={{ margin: 0 }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>البريد الإلكتروني</th>
                    <th>الدولة</th>
                    <th>تاريخ الاشتراك</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                        لا يوجد مشتركون بعد.
                      </td>
                    </tr>
                  ) : (
                    subscribers.map((s) => (
                      <tr key={s.id}>
                        <td className="font-mono" style={{ fontSize: "0.84rem" }}>{s.email}</td>
                        <td>{s.countryCode || "—"}</td>
                        <td>{new Date(s.subscribedAt).toLocaleDateString("ar-EG")}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
