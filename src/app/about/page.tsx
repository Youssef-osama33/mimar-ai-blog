import type { Metadata } from "next";
import Link from "next/link";
import { PenLine } from "lucide-react";
import { THESIS_STANDARDS } from "@/lib/types";

export const metadata: Metadata = {
  title: "معايير المنصة",
  description:
    "المنهجية التحريرية ومعايير الأطروحة في منصة معمار AI للتحليلات الاستراتيجية العربية.",
};

export default function AboutPage() {
  return (
    <div className="about-page container">
      <div className="about-grid">
        <div className="prose">
          <p className="masthead-eyebrow" style={{ fontFamily: "var(--font-sans)" }}>
            المنهجية التحريرية — معمار AI
          </p>
          <h1
            style={{
              fontSize: "clamp(1.9rem, 3.8vw, 2.65rem)",
              fontWeight: 700,
              margin: "0 0 22px",
              lineHeight: 1.32,
            }}
          >
            عاوز أكتب أطروحة، مش أخبار.
          </h1>
          <p>
            <strong>معمار AI</strong> منصة عربية مستقلة للتحليل الاستراتيجي
            العميق في ستة مجالات مترابطة: الذكاء الاصطناعي والجغرافيا السياسية،
            الأمن السيبراني، الحوسبة الكمية، الطاقة، البنية التحتية الرقمية،
            والرياضيات التطبيقية.
          </p>
          <p>
            كل أطروحة تُكتب بالكامل بيد الكاتب، وتُحفظ كملف{" "}
            <code>.md</code> واضح داخل <code>content/posts/</code> مع دعم كامل
            لـ <strong>Markdown</strong> وجداول البيانات ومعادلات{" "}
            <strong>KaTeX</strong>.
          </p>

          <h2>معايير الأطروحة العشرة</h2>
          <ol>
            {THESIS_STANDARDS.map((item) => (
              <li key={item.id}>{item.label}</li>
            ))}
          </ol>

          <div style={{ marginTop: 28, fontFamily: "var(--font-sans)" }}>
            <Link href="/write" className="btn btn-primary">
              <PenLine size={15} />
              <span>افتح محرر الأطروحات</span>
            </Link>
          </div>
        </div>

        <aside className="about-card">
          <h3>اختصارات Markdown و LaTeX</h3>
          <ul className="shortcut-list">
            <li>
              <strong>معادلة داخل السطر:</strong> <code>$E = \hbar\omega$</code>
            </li>
            <li>
              <strong>معادلة مستقلة:</strong> <code>$$ ... $$</code> على أسطر
              منفصلة
            </li>
            <li>
              <strong>كتلة كود:</strong> ثلاث علامات <code>```python</code>
            </li>
            <li>
              <strong>ملاحظة أو تعريف:</strong> ابدأ السطر بـ <code>&gt;</code>
            </li>
            <li>
              <strong>جدول مقارنة:</strong> جداول Markdown القياسية (GFM)
            </li>
            <li>
              <strong>مكان الملفات:</strong>{" "}
              <code>content/posts/&lt;slug&gt;.md</code>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
