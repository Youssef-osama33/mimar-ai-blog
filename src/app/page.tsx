import Link from "next/link";
import { getAllPosts, getAllTags } from "@/lib/posts";
import { getSubscriberCount } from "@/lib/store";
import { CATEGORIES } from "@/lib/types";
import { PostExplorer } from "@/components/PostExplorer";
import { NewsletterCard } from "@/components/NewsletterCard";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; tag?: string }>;
}) {
  const params = await searchParams;
  const [posts, tags, subscriberCount] = await Promise.all([
    getAllPosts(),
    getAllTags(),
    getSubscriberCount(),
  ]);

  const publishedCount = posts.filter((p) => p.status === "published").length;
  const outlinesCount = posts.filter((p) => p.status !== "published").length;

  return (
    <>
      <section className="masthead">
        <div className="container">
          <div className="masthead-grid">
            <div>
              <p className="masthead-eyebrow">منصة معمار AI</p>
              <h1 className="masthead-title">
                أطروحات استراتيجية في التقنية والجغرافيا السياسية.
              </h1>
              <p className="masthead-sub">
                تحليلات عربية مطوّلة وموثّقة بالمصادر والجداول — نكتب أطروحة
                تفسّر البنية العميقة للعالم، لا أخباراً يومية عابرة.
              </p>
            </div>

            <div className="masthead-stats" aria-label="إحصائيات المنصة">
              <div className="stat-item">
                <span className="stat-value">6</span>
                <span className="stat-label">أقسام رئيسية</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{publishedCount}</span>
                <span className="stat-label">أطروحات منشورة</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{outlinesCount}</span>
                <span className="stat-label">قوالب وهياكل</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="pillars"
        className="pillars-section container"
        aria-label="الأقسام الستة"
      >
        <div className="pillars-grid">
          {CATEGORIES.map((cat) => {
            const count = posts.filter((p) => p.category === cat.name).length;
            return (
              <Link
                key={cat.id}
                href={`/?category=${encodeURIComponent(cat.name)}#archive`}
                className="pillar-card"
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    className="pillar-dot"
                    style={{ background: cat.color }}
                    aria-hidden="true"
                  />
                  <span className="pillar-name">{cat.name}</span>
                </div>
                <span className="pillar-count">{count}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <PostExplorer
        posts={posts}
        tags={tags}
        initialCategory={params.category || "الكل"}
        initialTag={params.tag || ""}
      />

      <NewsletterCard subscriberCount={subscriberCount} />
    </>
  );
}
