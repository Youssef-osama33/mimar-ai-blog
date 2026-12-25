"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bold,
  CheckSquare,
  Code,
  Columns2,
  Eye,
  FileText,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  PenLine,
  Quote,
  Save,
  Sigma,
  Table,
} from "lucide-react";
import {
  CATEGORIES,
  COVER_PRESETS,
  THESIS_STANDARDS,
  type Post,
} from "@/lib/types";
import { MarkdownRenderer } from "./MarkdownRenderer";

// Empty structural template ONLY — strictly no pre-written thesis prose.
const EMPTY_THESIS_TEMPLATE = `## 1. المدخل والسؤال المركزي

> [ملاحظة تخطيطية — اكتب بنفسك: مدخل يربط الواقعة الحالية بالسؤال الاستراتيجي الأساسي]

## 2. السردية السائدة وتعريف المصطلحات

- **المصطلح الأول:** [التعريف عند أول ظهور — المصدر]
- **المصطلح الثاني:** [التعريف عند أول ظهور — المصدر]

### الوصف (الحقائق والأرقام)
- [ضع هنا الحقائق الموثّقة فقط مع رابط المصدر لكل رقم]

### التحليل (قراءتك الخاصة)
- [ضع هنا تفسيرك أنت بعيداً عن الوصف]

## 3. موضع الخلل في الفرضية السائدة

| المعيار | السردية السائدة | ما تُظهره البيانات | المصدر |
| :--- | :--- | :--- | :--- |
| [معيار 1] | [بيانات] | [بيانات] | [رابط/تقرير] |
| [معيار 2] | [بيانات] | [بيانات] | [رابط/تقرير] |

## 4. المتغير الحاسم / الكلفة الخفية

- [خطوات السرد والأدلة — 3 إلى 5 مصادر]

## 5. أقوى نسخة من الرأي المخالف (Steelman)

### حجة الطرف المخالف كما يعرضها هو
- [اعرضها بأقصى قدر من الإنصاف والقوة]

### ردك التحليلي
- [لماذا ترى أن فرضيتك أرجح رغم قوة الحجة السابقة؟]

## 6. ماذا يعني هذا للعالم العربي؟

- [التداعيات العملية على الدول/الأسواق/البنية التحتية العربية]

## 7. الخاتمة والنتائج العملية

- [خلاصة موجزة + خطوات أو مؤشرات متابعة ملموسة]

## قائمة المصادر

1. [اسم المصدر] — [عنوان التقرير/الورقة] — [السنة] — [الرابط]
`;

const DRAFT_KEY = "mimar-thesis-draft-v1";

export function PostEditor({ existingPost }: { existingPost?: Post }) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isEditing = Boolean(existingPost);

  const [title, setTitle] = useState(existingPost?.title ?? "");
  const [excerpt, setExcerpt] = useState(existingPost?.excerpt ?? "");
  const [category, setCategory] = useState(
    existingPost?.category ?? CATEGORIES[4].name
  );
  const [author, setAuthor] = useState(existingPost?.author ?? "يوسف أسامة");
  const [tagsInput, setTagsInput] = useState(
    existingPost?.tags.join("، ") ?? ""
  );
  const [coverImage, setCoverImage] = useState(
    existingPost?.coverImage ?? COVER_PRESETS[0].path
  );
  const [status, setStatus] = useState<"published" | "outline" | "draft">(
    existingPost?.status ?? "draft"
  );
  const [series, setSeries] = useState(existingPost?.series ?? "");
  const [seriesOrder, setSeriesOrder] = useState<string>(
    existingPost?.seriesOrder ? String(existingPost.seriesOrder) : ""
  );
  const [sourcesCount, setSourcesCount] = useState<string>(
    existingPost?.sourcesCount ? String(existingPost.sourcesCount) : ""
  );
  const [featured, setFeatured] = useState(existingPost?.featured ?? false);
  const [content, setContent] = useState(existingPost?.content ?? "");

  const [checkedStandards, setCheckedStandards] = useState<Record<string, boolean>>({});
  const [mode, setMode] = useState<"split" | "write" | "preview">("split");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draftSavedAt, setDraftSavedAt] = useState("");

  useEffect(() => {
    if (isEditing) return;
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (parsed.title) setTitle(parsed.title);
      if (parsed.excerpt) setExcerpt(parsed.excerpt);
      if (parsed.category) setCategory(parsed.category);
      if (parsed.author) setAuthor(parsed.author);
      if (parsed.tagsInput) setTagsInput(parsed.tagsInput);
      if (parsed.coverImage) setCoverImage(parsed.coverImage);
      if (parsed.status) setStatus(parsed.status);
      if (parsed.series) setSeries(parsed.series);
      if (parsed.seriesOrder) setSeriesOrder(parsed.seriesOrder);
      if (parsed.sourcesCount) setSourcesCount(parsed.sourcesCount);
      if (typeof parsed.featured === "boolean") setFeatured(parsed.featured);
      if (parsed.content) setContent(parsed.content);
    } catch {
      // Ignore corrupt draft
    }
  }, [isEditing]);

  useEffect(() => {
    if (isEditing) return;
    const handle = setTimeout(() => {
      try {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            title,
            excerpt,
            category,
            author,
            tagsInput,
            coverImage,
            status,
            series,
            seriesOrder,
            sourcesCount,
            featured,
            content,
          })
        );
        setDraftSavedAt(
          new Date().toLocaleTimeString("ar-EG", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      } catch {
        // Ignore storage errors
      }
    }, 600);
    return () => clearTimeout(handle);
  }, [
    isEditing,
    title,
    excerpt,
    category,
    author,
    tagsInput,
    coverImage,
    status,
    series,
    seriesOrder,
    sourcesCount,
    featured,
    content,
  ]);

  const insertSnippet = (before: string, after = "", fallback = "") => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || fallback;
    const next =
      content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const targetWords = 4500;
  const wordPct = Math.min(100, Math.round((wordCount / targetWords) * 100));

  const toggleStandard = (id: string) => {
    setCheckedStandards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedStandardsCount = THESIS_STANDARDS.filter((s) =>
    s.id === "word-count" ? wordCount >= targetWords : Boolean(checkedStandards[s.id])
  ).length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("أضف عنواناً للأطروحة قبل الحفظ.");
      return;
    }
    if (!excerpt.trim()) {
      setError("أضف ملخصاً قصيراً يظهر في البطاقة الرئيسية.");
      return;
    }
    if (!content.trim()) {
      setError("محتوى الأطروحة فارغ.");
      return;
    }

    setSaving(true);
    const tags = tagsInput
      .split(/[،,]/)
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const endpoint = isEditing
        ? `/api/posts/${encodeURIComponent(existingPost!.slug)}`
        : "/api/posts";
      const res = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          excerpt: excerpt.trim(),
          category,
          author: author.trim() || "يوسف أسامة",
          tags,
          coverImage,
          status,
          series: series.trim() || undefined,
          seriesOrder: seriesOrder ? Number(seriesOrder) : undefined,
          sourcesCount: sourcesCount ? Number(sourcesCount) : undefined,
          featured,
          date: existingPost?.date,
          content,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "تعذّر حفظ الأطروحة.");
        setSaving(false);
        return;
      }

      if (!isEditing) {
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          // Ignore
        }
      }

      router.push(`/posts/${data.post.slug}`);
      router.refresh();
    } catch {
      setError("خطأ في الاتصال أثناء الحفظ. حاول مجدداً.");
      setSaving(false);
    }
  };

  return (
    <form className="editor-page container" onSubmit={handleSubmit}>
      <div className="editor-topbar">
        <div>
          <Link
            href={isEditing ? `/posts/${existingPost!.slug}` : "/"}
            className="article-back"
            style={{ marginBottom: 8 }}
          >
            <ArrowRight size={15} />
            <span>{isEditing ? "العودة للأطروحة" : "العودة للأرشيف"}</span>
          </Link>
          <h1 className="editor-heading">
            {isEditing ? "تعديل الأطروحة" : "محرر الأطروحات — معمار AI"}
          </h1>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {!isEditing && draftSavedAt && (
            <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
              حُفظت المسودة {draftSavedAt}
            </span>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              if (!content.trim() || window.confirm("هل تريد استبدال النص الحالي بقالب الهيكل الفارغ؟")) {
                setContent(EMPTY_THESIS_TEMPLATE);
              }
            }}
          >
            <FileText size={14} />
            <span>إدراج قالب هيكل فارغ</span>
          </button>
          <button
            id="publish-post-btn"
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            <Save size={15} />
            <span>
              {saving
                ? "جارٍ الحفظ..."
                : isEditing
                  ? "حفظ التعديلات"
                  : status === "published"
                    ? "نشر الأطروحة"
                    : "حفظ المسودة"}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: 18,
            borderRadius: "var(--radius-sm)",
            background: "var(--danger-soft)",
            color: "var(--danger)",
            fontSize: "0.9rem",
          }}
        >
          {error}
        </div>
      )}

      {/* Thesis Standards Checklist */}
      <section className="checklist-panel" aria-label="قائمة معايير الأطروحة">
        <div className="checklist-header">
          <h2 className="checklist-title">
            <CheckSquare size={16} color="var(--accent)" />
            <span>
              قائمة معايير الأطروحة قبل النشر ({completedStandardsCount}/
              {THESIS_STANDARDS.length})
            </span>
          </h2>
          <div className="word-progress-wrap">
            <span>
              {wordCount.toLocaleString("en-US")} / {targetWords.toLocaleString("en-US")} كلمة ({wordPct}%)
            </span>
            <div className="word-progress-track" aria-hidden="true">
              <div
                className="word-progress-fill"
                style={{ width: `${wordPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="checklist-grid">
          {THESIS_STANDARDS.map((item) => {
            const isAutoWord = item.id === "word-count";
            const checked = isAutoWord
              ? wordCount >= targetWords
              : Boolean(checkedStandards[item.id]);
            return (
              <label
                key={item.id}
                className={`checklist-item ${checked ? "done" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isAutoWord}
                  onChange={() => toggleStandard(item.id)}
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </section>

      <div className="editor-meta-card">
        <div>
          <label htmlFor="editor-title" className="field-label">
            عنوان الأطروحة
          </label>
          <input
            id="editor-title"
            type="text"
            required
            className="text-input"
            placeholder="مثال: الكابلات البحرية كنقطة اختناق جيوسياسية في العالم العربي"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="editor-category" className="field-label">
            القسم
          </label>
          <select
            id="editor-category"
            className="select-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="editor-author" className="field-label">
            الكاتب
          </label>
          <input
            id="editor-author"
            type="text"
            className="text-input"
            placeholder="يوسف أسامة"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
        </div>

        <div className="editor-meta-wide">
          <div>
            <label htmlFor="editor-excerpt" className="field-label">
              ملخص الأطروحة (يظهر في البطاقة الرئيسية)
            </label>
            <input
              id="editor-excerpt"
              type="text"
              required
              className="text-input"
              placeholder="جملة أو جملتان تلخّصان السؤال المركزي وزاوية التحليل..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="editor-tags" className="field-label">
              الوسوم (مفصولة بفاصلة)
            </label>
            <input
              id="editor-tags"
              type="text"
              className="text-input"
              placeholder="كابلات بحرية، البحر الأحمر، السيادة الرقمية"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="editor-status" className="field-label">
              حالة الأطروحة
            </label>
            <select
              id="editor-status"
              className="select-input"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "published" | "outline" | "draft")
              }
            >
              <option value="draft">مسودة عمل</option>
              <option value="outline">قالب هيكلي</option>
              <option value="published">منشورة</option>
            </select>
          </div>
        </div>

        <div className="editor-meta-series">
          <div>
            <label htmlFor="editor-series" className="field-label">
              اسم السلسلة (اختياري)
            </label>
            <input
              id="editor-series"
              type="text"
              className="text-input"
              placeholder="مثال: البنية التحتية الرقمية"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="editor-series-order" className="field-label">
              الترتيب
            </label>
            <input
              id="editor-series-order"
              type="number"
              min={1}
              max={99}
              className="text-input"
              placeholder="1"
              value={seriesOrder}
              onChange={(e) => setSeriesOrder(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="editor-sources-count" className="field-label">
              عدد المصادر
            </label>
            <input
              id="editor-sources-count"
              type="number"
              min={0}
              max={500}
              className="text-input"
              placeholder="20"
              value={sourcesCount}
              onChange={(e) => setSourcesCount(e.target.value)}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <span>تمييز في الرئيسية</span>
          </label>
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <span className="field-label">صورة الغلاف</span>
          <div className="cover-picker">
            {COVER_PRESETS.map((preset) => (
              <button
                key={preset.path}
                type="button"
                className={`cover-option ${
                  coverImage === preset.path ? "selected" : ""
                }`}
                onClick={() => setCoverImage(preset.path)}
                title={preset.label}
                aria-label={`اختيار غلاف ${preset.label}`}
              >
                <img src={preset.path} alt={preset.label} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="editor-workbench">
        <div className="editor-toolbar">
          <div className="toolbar-group" aria-label="أدوات التنسيق">
            <button
              type="button"
              className="tool-btn"
              title="عنوان فرعي"
              onClick={() => insertSnippet("\n## ", "\n", "عنوان القسم")}
            >
              <Heading2 size={14} />
            </button>
            <button
              type="button"
              className="tool-btn"
              title="خط عريض"
              onClick={() => insertSnippet("**", "**", "نص بارز")}
            >
              <Bold size={14} />
            </button>
            <button
              type="button"
              className="tool-btn"
              title="خط مائل"
              onClick={() => insertSnippet("*", "*", "تأكيد")}
            >
              <Italic size={14} />
            </button>
            <button
              type="button"
              className="tool-btn"
              title="اقتباس / ملاحظة"
              onClick={() => insertSnippet("\n> ", "\n", "ملاحظة أو تعريف")}
            >
              <Quote size={14} />
            </button>
            <button
              type="button"
              className="tool-btn"
              title="قائمة"
              onClick={() => insertSnippet("\n- ", "", "عنصر")}
            >
              <List size={14} />
            </button>
            <button
              type="button"
              className="tool-btn"
              title="رابط مصدر"
              onClick={() => insertSnippet("[", "](https://)", "اسم المصدر")}
            >
              <LinkIcon size={14} />
            </button>
            <button
              type="button"
              className="tool-btn"
              title="كتلة كود"
              onClick={() =>
                insertSnippet("\n```python\n", "\n```\n", "# example")
              }
            >
              <Code size={14} />
            </button>
            <button
              type="button"
              className="tool-btn"
              title="معادلة رياضية LaTeX"
              onClick={() =>
                insertSnippet("\n$$\n", "\n$$\n", "E = \\hbar \\omega")
              }
            >
              <Sigma size={14} />
              <span>معادلة</span>
            </button>
            <button
              type="button"
              className="tool-btn"
              title="جدول مقارنة"
              onClick={() =>
                insertSnippet(
                  "\n| البند | البيانات | المصدر |\n| :--- | :--- | :--- |\n| ",
                  " | ... | ... |\n",
                  "المعيار"
                )
              }
            >
              <Table size={14} />
            </button>
          </div>

          <div className="toolbar-group" role="group" aria-label="وضع العرض">
            <button
              type="button"
              className={`tool-btn ${mode === "write" ? "active" : ""}`}
              onClick={() => setMode("write")}
            >
              <PenLine size={13} />
              <span>كتابة</span>
            </button>
            <button
              type="button"
              className={`tool-btn ${mode === "split" ? "active" : ""}`}
              onClick={() => setMode("split")}
            >
              <Columns2 size={13} />
              <span>منقسم</span>
            </button>
            <button
              type="button"
              className={`tool-btn ${mode === "preview" ? "active" : ""}`}
              onClick={() => setMode("preview")}
            >
              <Eye size={13} />
              <span>معاينة</span>
            </button>
          </div>
        </div>

        <div className={`editor-split mode-${mode}`}>
          {mode !== "preview" && (
            <div className="editor-pane editor-pane-write">
              <div className="pane-caption">
                <span>Markdown + LaTeX</span>
                <span>{wordCount.toLocaleString("en-US")} كلمة</span>
              </div>
              <textarea
                ref={textareaRef}
                id="editor-content"
                className="markdown-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="اكتب أطروحتك هنا بصيغة Markdown، أو اضغط «إدراج قالب هيكل فارغ» بالأعلى..."
                spellCheck
              />
            </div>
          )}

          {mode !== "write" && (
            <div className="editor-pane">
              <div className="pane-caption">
                <span>معاينة حيّة</span>
                <span>KaTeX + Highlight.js</span>
              </div>
              <div className="preview-pane-inner">
                <MarkdownRenderer
                  content={content || "*ابدأ الكتابة أو أدرج قالب الهيكل الفارغ للمعاينة...*"}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
