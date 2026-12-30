"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Link2, Pencil, Trash2 } from "lucide-react";

export function PostActions({
  slug,
  canManage = false,
}: {
  slug: string;
  canManage?: boolean;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        setDeleting(false);
        setConfirming(false);
      }
    } catch {
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <div className="article-actions">
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={handleCopyLink}
        title="نسخ رابط الأطروحة"
      >
        {copied ? <Check size={14} /> : <Link2 size={14} />}
        <span>{copied ? "تم النسخ" : "مشاركة"}</span>
      </button>

      {canManage && (
        <>
          <Link
            href={`/edit/${encodeURIComponent(slug)}`}
            className="btn btn-secondary btn-sm"
          >
            <Pencil size={13} />
            <span>تعديل</span>
          </Link>

          {!confirming ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setConfirming(true)}
              aria-label="حذف الأطروحة"
            >
              <Trash2 size={14} />
            </button>
          ) : (
            <div style={{ display: "inline-flex", gap: 6 }}>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "جارٍ الحذف..." : "تأكيد الحذف"}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirming(false)}
              >
                إلغاء
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
