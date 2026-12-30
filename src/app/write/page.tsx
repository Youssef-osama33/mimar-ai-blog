import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { PostEditor } from "@/components/PostEditor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "محرر الأطروحات",
  description: "اكتب ونظّم أطروحتك التحليلية بصيغة Markdown و LaTeX مع قائمة معايير النشر.",
};

export default async function WritePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isStaff(user)) {
    return (
      <section className="auth-page container">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1 className="auth-title">صلاحية مقيدة</h1>
          <p className="auth-sub">محرر الأطروحات مخصص للكتّاب وإدارة معمار AI.</p>
          <Link href="/" className="btn btn-primary">
            العودة للأطروحات
          </Link>
        </div>
      </section>
    );
  }

  return <PostEditor />;
}
