"use client";

import { useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";

export function NewsletterCard({ subscriberCount }: { subscriberCount?: number }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "أدخل بريداً إلكترونياً صحيحاً.");
        return;
      }

      setStatus("success");
      setMessage(
        data.status === "exists"
          ? "أنت مشترك بالفعل — شكراً لمتابعتك!"
          : "تم تسجيلك بنجاح في نشرة معمار AI."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("حدث خطأ أثناء التسجيل. حاول مجدداً.");
    }
  };

  return (
    <section id="newsletter" className="newsletter-section container">
      <div className="newsletter-card">
        <div>
          <p className="newsletter-eyebrow">النشرة الأسبوعية</p>
          <h2 className="newsletter-title">أطروحة واحدة عميقة كل أسبوع.</h2>
          <p className="newsletter-desc">
            تصلك أحدث الأطروحات في الذكاء الاصطناعي، الأمن السيبراني، الحوسبة
            الكمية، الطاقة، والبنية التحتية الرقمية مباشرة إلى بريدك.
            {typeof subscriberCount === "number" && subscriberCount > 0
              ? ` (${subscriberCount} مشترك)`
              : ""}
          </p>
        </div>

        <div>
          <form className="newsletter-form" onSubmit={handleSubmit}>
            <label htmlFor="newsletter-email" className="sr-only">
              البريد الإلكتروني
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              className="newsletter-input"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              id="newsletter-submit-btn"
              type="submit"
              className="btn btn-primary newsletter-submit"
              disabled={status === "loading"}
            >
              {status === "loading" ? "جارٍ التسجيل..." : "اشترك"}
            </button>
          </form>

          {message && (
            <p className={`feedback-msg ${status === "error" ? "error" : "success"}`}>
              {status === "success" && (
                <MailCheck
                  size={14}
                  style={{ verticalAlign: "-2px", marginInlineEnd: 6 }}
                />
              )}
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
