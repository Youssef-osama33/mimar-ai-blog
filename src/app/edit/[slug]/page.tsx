import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { getPostBySlug } from "@/lib/posts";
import { PostEditor } from "@/components/PostEditor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تعديل الأطروحة",
};

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isStaff(user)) {
    return (
      <section className="auth-page container">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1 className="auth-title">صلاحية مقيدة</h1>
          <p className="auth-sub">التعديل مخصص للكتّاب وإدارة معمار AI.</p>
          <Link href="/" className="btn btn-primary">
            العودة للأطروحات
          </Link>
        </div>
      </section>
    );
  }

  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return <PostEditor existingPost={post} />;
}
