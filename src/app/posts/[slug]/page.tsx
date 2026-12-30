import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Pencil } from "lucide-react";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { getPostBySlug, getRelatedPosts } from "@/lib/posts";
import { getCommentsBySlug } from "@/lib/store";
import { getCategoryMeta } from "@/lib/types";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { TableOfContents } from "@/components/TableOfContents";
import { ReadingProgress } from "@/components/ReadingProgress";
import { CommentsSection } from "@/components/CommentsSection";
import { PostActions } from "@/components/PostActions";

export const dynamic = "force-dynamic";

function formatDate(iso: string) {
  const parsed = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "الأطروحة غير موجودة" };
  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, user] = await Promise.all([
    getPostBySlug(slug),
    getCurrentUser(),
  ]);
  if (!post) notFound();

  const staff = isStaff(user);
  if (post.status === "draft" && !staff) notFound();

  const [comments, related] = await Promise.all([
    getCommentsBySlug(slug),
    getRelatedPosts(post, 2),
  ]);
  const catMeta = getCategoryMeta(post.category);

  return (
    <>
      <ReadingProgress />

      <article className="article-shell container">
        <div style={{ maxWidth: 840, margin: "0 auto" }}>
          <Link href="/" className="article-back">
            <ArrowRight size={15} />
            <span>جميع الأطروحات</span>
          </Link>
        </div>

        <header className="article-header">
          <div className="kicker-row">
            <Link
              href={`/?category=${encodeURIComponent(post.category)}#archive`}
              className="category-label"
              style={{ "--cat-color": catMeta.color } as React.CSSProperties}
            >
              {post.category}
            </Link>
            {post.status && post.status !== "published" && (
              <span className={`status-badge ${post.status}`}>
                {post.status === "outline" ? "قالب هيكلي للتخطيط" : "مسودة عمل"}
              </span>
            )}
            {post.series && (
              <span className="series-chip">
                {post.series}
                {post.seriesOrder ? ` · جزء ${post.seriesOrder}` : ""}
              </span>
            )}
            <span className="meta-dot">•</span>
            <span className="meta-text">{post.readingTime}</span>
            <span className="meta-dot">•</span>
            <span className="meta-text">
              {post.wordCount.toLocaleString("en-US")} كلمة
            </span>
          </div>

          <h1 className="article-title">{post.title}</h1>
          <p className="article-excerpt">{post.excerpt}</p>

          {post.status === "outline" && (
            <div className="outline-notice">
              <span>
                هذه الصفحة تحتوي على <strong>الهيكل التخطيطي فقط</strong> —
                الأطروحة نفسها يكتبها الكاتب بنفسه بالكامل.
              </span>
              {staff && (
                <Link
                  href={`/edit/${encodeURIComponent(post.slug)}`}
                  className="btn btn-primary btn-sm"
                >
                  <Pencil size={13} />
                  <span>ابدأ الكتابة في المحرر</span>
                </Link>
              )}
            </div>
          )}

          <div className="article-meta-bar">
            <div className="article-byline">
              <span
                className="author-initial"
                style={{ width: 38, height: 38, fontSize: "0.95rem" }}
                aria-hidden="true"
              >
                {post.author.trim().charAt(0) || "م"}
              </span>
              <div>
                <strong>{post.author}</strong>
                <span>آخر تحديث {formatDate(post.date)}</span>
              </div>
            </div>

            <PostActions slug={post.slug} canManage={staff} />
          </div>
        </header>

        {post.coverImage && (
          <div className="article-cover">
            <div className="cover-frame">
              <img src={post.coverImage} alt={post.title} />
            </div>
          </div>
        )}

        <div className={`article-layout ${post.toc.length === 0 ? "no-toc" : ""}`}>
          <div>
            <MarkdownRenderer content={post.content} />

            {post.tags.length > 0 && (
              <div className="article-tags-footer">
                <span className="tag-strip-label">الوسوم:</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/?tag=${encodeURIComponent(tag)}#archive`}
                    className="tag-chip"
                    style={{ display: "inline-flex", alignItems: "center" }}
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {post.toc.length > 0 && <TableOfContents items={post.toc} />}
        </div>

        <CommentsSection slug={post.slug} initialComments={comments} />

        {related.length > 0 && (
          <section className="related-section" aria-label="أطروحات ذات صلة">
            <h2 className="section-heading">ذات صلة</h2>
            <div className="related-grid">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/posts/${item.slug}`}
                  className="post-card"
                >
                  <div className="post-card-media">
                    <div className="cover-frame">
                      <img
                        src={item.coverImage || "/images/systems-cover.jpg"}
                        alt={item.title}
                      />
                    </div>
                  </div>
                  <div className="post-card-body">
                    <div className="kicker-row">
                      <span className="category-label">
                        {getCategoryMeta(item.category).shortName}
                      </span>
                      <span className="meta-dot">•</span>
                      <span className="meta-text">{item.readingTime}</span>
                    </div>
                    <h3 className="post-card-title">{item.title}</h3>
                    <p className="post-card-excerpt">{item.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
