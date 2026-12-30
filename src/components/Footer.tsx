import Link from "next/link";
import { CATEGORIES } from "@/lib/types";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link
              href="/"
              className="brand"
              style={{ marginBottom: 12, display: "inline-flex" }}
            >
              <span className="brand-mark" aria-hidden="true">
                م
              </span>
              <span>معمار</span>
              <span className="brand-sub">AI</span>
            </Link>
            <p
              style={{
                margin: 0,
                maxWidth: "40ch",
                fontSize: "0.9rem",
                color: "var(--ink-secondary)",
                lineHeight: 1.75,
              }}
            >
              منصة عربية للأطروحات التحليلية والاستراتيجية المعمّقة — نصنع أطروحات
              موثّقة بالمصادر والجداول، لا أخباراً سريعة.
            </p>
          </div>

          <div className="footer-col">
            <h4>الأقسام الستة</h4>
            <ul className="footer-links">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link href={`/?category=${encodeURIComponent(category.name)}#archive`}>
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>المنصة</h4>
            <ul className="footer-links">
              <li>
                <Link href="/pricing">الاشتراكات والباقات</Link>
              </li>
              <li>
                <Link href="/login">تسجيل الدخول</Link>
              </li>
              <li>
                <Link href="/about">معايير الكتابة والتوثيق</Link>
              </li>
              <li>
                <Link href="/#newsletter">النشرة البريدية</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 معمار AI. جميع الحقوق محفوظة ليوسف أسامة.</span>
          <span className="font-mono" style={{ fontSize: "0.78rem" }}>
            content/posts/*.md
          </span>
        </div>
      </div>
    </footer>
  );
}
