import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  return <PostEditor existingPost={post} />;
}
