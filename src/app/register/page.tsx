"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { PPP_PRICING_TABLE } from "@/lib/pricing";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [countryCode, setCountryCode] = useState("EG");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          whatsapp,
          countryCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذّر إنشاء الحساب.");
        setLoading(false);
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("خطأ في الاتصال بالخادم.");
      setLoading(false);
    }
  };

  return (
    <section className="auth-page container">
      <div className="auth-card">
        <p className="masthead-eyebrow" style={{ marginBottom: 8 }}>
          انضم إلى معمار AI
        </p>
        <h1 className="auth-title">إنشاء حساب جديد</h1>
        <p className="auth-sub">
          احصل على تسعير مناسب لبلدك وتابع الأطروحات الأسبوعية والنقاشات.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="reg-name" className="field-label">
              الاسم الكامل
            </label>
            <input
              id="reg-name"
              type="text"
              required
              className="text-input"
              placeholder="الاسم"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="field-label">
              البريد الإلكتروني
            </label>
            <input
              id="reg-email"
              type="email"
              required
              dir="ltr"
              className="text-input"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="field-label">
              كلمة المرور (8 أحرف على الأقل)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              dir="ltr"
              className="text-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label htmlFor="reg-country" className="field-label">
                الدولة (لتسعير PPP)
              </label>
              <select
                id="reg-country"
                className="select-input"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
              >
                {PPP_PRICING_TABLE.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.nameAr} ({c.currency})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-whatsapp" className="field-label">
                رقم واتساب (اختياري)
              </label>
              <input
                id="reg-whatsapp"
                type="tel"
                dir="ltr"
                className="text-input"
                placeholder="+20 10..."
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="feedback-msg error">{error}</p>}

          <button
            id="reg-submit-btn"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", height: 42 }}
          >
            <UserPlus size={16} />
            <span>{loading ? "جارٍ الإنشاء..." : "إنشاء الحساب"}</span>
          </button>
        </form>

        <p className="auth-footer">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            سجّل دخولك
          </Link>
        </p>
      </div>
    </section>
  );
}
