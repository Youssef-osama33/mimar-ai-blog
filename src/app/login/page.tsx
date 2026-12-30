"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "فشل تسجيل الدخول.");
        setLoading(false);
        return;
      }
      router.push(data.user?.role === "ADMIN" ? "/admin" : "/account");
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
          معمار AI
        </p>
        <h1 className="auth-title">تسجيل الدخول</h1>
        <p className="auth-sub">
          ادخل إلى حسابك للوصول إلى اشتراكك، النقاشات، أو لوحة التحرير.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="login-email" className="field-label">
              البريد الإلكتروني
            </label>
            <input
              id="login-email"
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
            <label htmlFor="login-password" className="field-label">
              كلمة المرور
            </label>
            <input
              id="login-password"
              type="password"
              required
              dir="ltr"
              className="text-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="feedback-msg error">{error}</p>}

          <button
            id="login-submit-btn"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", height: 42 }}
          >
            <LogIn size={16} />
            <span>{loading ? "جارٍ الدخول..." : "دخول"}</span>
          </button>
        </form>

        <p className="auth-footer">
          ليس لديك حساب؟{" "}
          <Link href="/register" style={{ color: "var(--accent)", fontWeight: 600 }}>
            أنشئ حساباً جديداً
          </Link>
        </p>
      </div>
    </section>
  );
}
