import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, PenLine, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getPricingForCountry } from "@/lib/pricing";
import { LogoutButton } from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const country = getPricingForCountry(user.countryCode);
  const roleLabel =
    user.role === "ADMIN"
      ? "مدير المنصة"
      : user.role === "AUTHOR"
        ? "كاتب"
        : "قارئ";
  const tierLabel =
    user.tier === "PLUS" ? "بلس (Plus)" : user.tier === "STANDARD" ? "أساسي (Standard)" : "مجاني (Free)";

  return (
    <section className="account-page container">
      <div className="account-header">
        <div>
          <p className="masthead-eyebrow" style={{ marginBottom: 6 }}>
            الحساب والاشتراك
          </p>
          <h1 className="editor-heading">مرحباً، {user.name}</h1>
        </div>
        <LogoutButton />
      </div>

      <div className="account-grid">
        <div className="about-card">
          <h3>بيانات الحساب</h3>
          <dl className="detail-list">
            <div>
              <dt>البريد الإلكتروني</dt>
              <dd className="font-mono" style={{ fontSize: "0.86rem" }}>{user.email}</dd>
            </div>
            <div>
              <dt>الدور</dt>
              <dd>
                <span className="status-badge published">
                  <ShieldCheck size={12} style={{ marginInlineEnd: 4 }} />
                  {roleLabel}
                </span>
              </dd>
            </div>
            <div>
              <dt>الدولة</dt>
              <dd>{country.nameAr} ({country.currency})</dd>
            </div>
            <div>
              <dt>رقم واتساب</dt>
              <dd className="font-mono" style={{ fontSize: "0.86rem" }}>
                {user.whatsapp || "غير مضاف"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="about-card">
          <h3>الاشتراك الحالي</h3>
          <p style={{ fontSize: "1.35rem", fontWeight: 700, margin: "4px 0 8px" }}>
            {tierLabel}
          </p>
          <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", margin: "0 0 20px" }}>
            الحالة: <strong>{user.subscriptionStatus === "ACTIVE" ? "نشط" : user.subscriptionStatus}</strong>
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/pricing" className="btn btn-primary btn-sm">
              ترقية أو تغيير الباقة
            </Link>
            {(user.role === "ADMIN" || user.role === "AUTHOR") && (
              <Link href="/write" className="btn btn-secondary btn-sm">
                <PenLine size={14} />
                <span>محرر الأطروحات</span>
              </Link>
            )}
            {user.role === "ADMIN" && (
              <Link href="/admin" className="btn btn-secondary btn-sm">
                <LayoutDashboard size={14} />
                <span>لوحة التحكم</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
