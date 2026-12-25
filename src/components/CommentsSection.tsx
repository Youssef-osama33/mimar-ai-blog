"use client";

import { useState, type FormEvent } from "react";
import { MessageSquare, Send, X } from "lucide-react";
import type { CommentItem } from "@/lib/types";

function formatTimestamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(name: string) {
  return name.trim().charAt(0) || "م";
}

export function CommentsSection({
  slug,
  initialComments,
}: {
  slug: string;
  initialComments: CommentItem[];
}) {
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<CommentItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const topLevel = comments.filter((c) => !c.parentId);
  const repliesByParent = new Map<string, CommentItem[]>();
  for (const c of comments) {
    if (c.parentId) {
      const list = repliesByParent.get(c.parentId) ?? [];
      list.push(c);
      repliesByParent.set(c.parentId, list);
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !body.trim()) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          author: author.trim(),
          body: body.trim(),
          ...(replyTo ? { parentId: replyTo.id } : {}),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "تعذّر إضافة التعليق.");
        return;
      }

      setComments((prev) => [...prev, data.comment]);
      setBody("");
      setReplyTo(null);
    } catch {
      setError("خطأ في الاتصال. حاول مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="comments" className="comments-section" aria-label="النقاش">
      <h2 className="section-heading">
        النقاش{" "}
        <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>
          ({comments.length})
        </span>
      </h2>
      <p className="section-sub">
        شارك ملاحظة منهجية، مصدراً إضافياً، أو نقداً بنّاءً حول الأطروحة.
      </p>

      <form className="comment-form" onSubmit={handleSubmit}>
        {replyTo && (
          <div className="comment-reply-banner">
            <span>الرد على {replyTo.author}</span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              style={{
                border: "none",
                background: "transparent",
                color: "inherit",
                display: "inline-flex",
              }}
              aria-label="إلغاء الرد"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div>
          <label htmlFor="comment-author" className="field-label">
            الاسم
          </label>
          <input
            id="comment-author"
            type="text"
            required
            maxLength={80}
            className="text-input"
            placeholder="اسمك"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="comment-body" className="field-label">
            التعليق
          </label>
          <textarea
            id="comment-body"
            required
            maxLength={2000}
            className="text-area"
            placeholder="اكتب تعليقك أو سؤالك..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>

        {error && <p className="feedback-msg error">{error}</p>}

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            id="comment-submit-btn"
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={submitting}
          >
            <Send size={13} />
            <span>
              {submitting
                ? "جارٍ الإرسال..."
                : replyTo
                  ? "إرسال الرد"
                  : "إضافة تعليق"}
            </span>
          </button>
        </div>
      </form>

      {comments.length === 0 ? (
        <div
          style={{
            padding: "28px 20px",
            textAlign: "center",
            color: "var(--ink-muted)",
            background: "var(--bg-elevated)",
            border: "1px dashed var(--border-strong)",
            borderRadius: "var(--radius-md)",
            fontSize: "0.92rem",
          }}
        >
          <MessageSquare size={20} style={{ margin: "0 auto 8px", opacity: 0.6 }} />
          <div>لا توجد تعليقات بعد. كن أول من يفتح النقاش.</div>
        </div>
      ) : (
        <div className="comment-list">
          {topLevel.map((comment) => {
            const replies = repliesByParent.get(comment.id) ?? [];
            return (
              <article key={comment.id} className="comment-item">
                <div className="comment-header">
                  <span className="author-initial" aria-hidden="true">
                    {initials(comment.author)}
                  </span>
                  <span className="comment-author">{comment.author}</span>
                  <span className="meta-dot">•</span>
                  <span className="comment-date">
                    {formatTimestamp(comment.createdAt)}
                  </span>
                </div>
                <p className="comment-body">{comment.body}</p>
                <button
                  type="button"
                  className="comment-reply-btn"
                  onClick={() => {
                    setReplyTo(comment);
                    document.getElementById("comment-body")?.focus();
                  }}
                >
                  رد
                </button>

                {replies.length > 0 && (
                  <div className="comment-replies">
                    {replies.map((reply) => (
                      <div key={reply.id}>
                        <div className="comment-header">
                          <span className="author-initial" aria-hidden="true">
                            {initials(reply.author)}
                          </span>
                          <span className="comment-author">{reply.author}</span>
                          <span className="meta-dot">•</span>
                          <span className="comment-date">
                            {formatTimestamp(reply.createdAt)}
                          </span>
                        </div>
                        <p className="comment-body">{reply.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
