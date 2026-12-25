"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, X } from "lucide-react";
import { CATEGORIES, getCategoryMeta, type PostMeta } from "@/lib/types";

function formatDate(iso: string) {
  const parsed = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string) {
  return name.trim().charAt(0) || "م";
}

function statusLabel(status?: PostMeta["status"]) {
  if (status === "outline") return "قالب هيكلي";
  if (status === "draft") return "مسودة";
  return "منشورة";
}

export function PostExplorer({
  posts,
  tags,
  initialCategory = "الكل",
  initialTag = "",
}: {
  posts: PostMeta[];
  tags: { tag: string; count: number }[];
  initialCategory?: string;
  initialTag?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || "الكل"
  );
  const [selectedTag, setSelectedTag] = useState(initialTag);
  const [query, setQuery] = useState("");

  const availableCategories = useMemo(() => {
    const names = CATEGORIES.map((c) => c.name as string);
    for (const post of posts) {
      if (!names.includes(post.category)) names.push(post.category);
    }
    return ["الكل", ...names];
  }, [posts]);

  const featuredPost = useMemo(() => {
    return posts.find((p) => p.featured) ?? posts[0] ?? null;
  }, [posts]);

  const hasFilters =
    selectedCategory !== "الكل" || selectedTag !== "" || query.trim() !== "";

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "الكل" && post.category !== selectedCategory) {
        return false;
      }
      if (
        selectedTag &&
        !post.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          post.title,
          post.excerpt,
          post.category,
          post.author,
          post.series ?? "",
          ...post.tags,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [posts, selectedCategory, selectedTag, query]);

  const gridPosts = useMemo(() => {
    if (hasFilters || !featuredPost) return filteredPosts;
    return filteredPosts.filter((p) => p.slug !== featuredPost.slug);
  }, [filteredPosts, featuredPost, hasFilters]);

  const resetFilters = () => {
    setSelectedCategory("الكل");
    setSelectedTag("");
    setQuery("");
  };

  return (
    <>
      {featuredPost && !hasFilters && (
        <section
          className="featured-section container"
          aria-label="الأطروحة المميزة"
        >
          <Link href={`/posts/${featuredPost.slug}`} className="featured-card">
            <div className="cover-frame">
              <img
                src={featuredPost.coverImage || "/images/systems-cover.jpg"}
                alt={featuredPost.title}
              />
            </div>

            <div className="featured-body">
              <div className="kicker-row">
                <span
                  className="category-label"
                  style={
                    {
                      "--cat-color": getCategoryMeta(featuredPost.category).color,
                    } as React.CSSProperties
                  }
                >
                  {featuredPost.category}
                </span>
                {featuredPost.status && featuredPost.status !== "published" && (
                  <span className={`status-badge ${featuredPost.status}`}>
                    {statusLabel(featuredPost.status)}
                  </span>
                )}
                {featuredPost.series && (
                  <span className="series-chip">
                    {featuredPost.series}
                    {featuredPost.seriesOrder
                      ? ` · جزء ${featuredPost.seriesOrder}`
                      : ""}
                  </span>
                )}
              </div>

              <h2 className="featured-title">{featuredPost.title}</h2>
              <p className="featured-excerpt">{featuredPost.excerpt}</p>

              <div className="author-row">
                <span className="author-initial" aria-hidden="true">
                  {getInitials(featuredPost.author)}
                </span>
                <span>{featuredPost.author}</span>
                <span className="meta-dot">•</span>
                <span className="meta-text">
                  {formatDate(featuredPost.date)}
                </span>
                <span className="read-more-inline">
                  {featuredPost.status === "outline"
                    ? "افتح الهيكل"
                    : "اقرأ الأطروحة"}{" "}
                  <ArrowLeft size={15} />
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}

      <section id="archive" className="explorer-section container">
        <div className="filter-toolbar">
          <div className="category-tabs" role="tablist" aria-label="تصفية حسب القسم">
            {availableCategories.map((category) => {
              const meta =
                category === "الكل" ? null : getCategoryMeta(category);
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  className={`cat-tab ${
                    selectedCategory === category ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {meta ? meta.shortName : category}
                </button>
              );
            })}
          </div>

          <div className="search-box">
            <Search size={15} className="search-icon" aria-hidden="true" />
            <input
              id="post-search-input"
              type="search"
              className="search-input"
              placeholder="ابحث في الأطروحات والوسوم..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="ابحث في الأطروحات"
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setQuery("")}
                aria-label="مسح البحث"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {tags.length > 0 && (
          <div className="tag-strip" aria-label="تصفية حسب الوسم">
            <span className="tag-strip-label">الوسوم:</span>
            {tags.slice(0, 12).map(({ tag, count }) => {
              const active = selectedTag.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  className={`tag-chip ${active ? "active" : ""}`}
                  onClick={() => setSelectedTag(active ? "" : tag)}
                >
                  {tag} <span style={{ opacity: 0.6 }}>({count})</span>
                </button>
              );
            })}
            {hasFilters && (
              <button
                type="button"
                className="tag-chip"
                onClick={resetFilters}
                style={{ borderStyle: "dashed", color: "var(--warm)" }}
              >
                إعادة ضبط التصفية
              </button>
            )}
          </div>
        )}

        {gridPosts.length === 0 ? (
          <div className="empty-state">
            <h3>لا توجد أطروحات مطابقة</h3>
            <p>جرّب مسح البحث أو اختيار قسم آخر، أو ابدأ أطروحة جديدة.</p>
            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              {hasFilters && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetFilters}
                >
                  عرض الكل
                </button>
              )}
              <Link href="/write" className="btn btn-primary">
                ابدأ أطروحة جديدة
              </Link>
            </div>
          </div>
        ) : (
          <div className="post-grid">
            {gridPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/posts/${post.slug}`}
                className="post-card"
              >
                <div className="post-card-media">
                  <div className="cover-frame">
                    <img
                      src={post.coverImage || "/images/quantum-cover.jpg"}
                      alt={post.title}
                    />
                  </div>
                </div>

                <div className="post-card-body">
                  <div className="kicker-row">
                    <span
                      className="category-label"
                      style={
                        {
                          "--cat-color": getCategoryMeta(post.category).color,
                        } as React.CSSProperties
                      }
                    >
                      {getCategoryMeta(post.category).shortName}
                    </span>
                    {post.status && post.status !== "published" && (
                      <span className={`status-badge ${post.status}`}>
                        {statusLabel(post.status)}
                      </span>
                    )}
                    <span className="meta-dot">•</span>
                    <span className="meta-text">{post.readingTime}</span>
                  </div>

                  <h3 className="post-card-title">{post.title}</h3>
                  <p className="post-card-excerpt">{post.excerpt}</p>

                  {post.tags.length > 0 && (
                    <div className="card-tags">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="mini-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="post-card-footer">
                    <span>{post.author}</span>
                    <span>{formatDate(post.date)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
