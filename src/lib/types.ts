export const CATEGORIES = [
  {
    id: "ai-geopolitics",
    name: "الذكاء الاصطناعي والجغرافيا السياسية",
    shortName: "الذكاء الاصطناعي",
    color: "#0e6b6b",
  },
  {
    id: "cybersecurity",
    name: "الأمن السيبراني",
    shortName: "الأمن السيبراني",
    color: "#2c5364",
  },
  {
    id: "quantum",
    name: "الحوسبة الكمية",
    shortName: "الحوسبة الكمية",
    color: "#3f5f6f",
  },
  {
    id: "energy",
    name: "الطاقة",
    shortName: "الطاقة",
    color: "#a85a32",
  },
  {
    id: "digital-infra",
    name: "البنية التحتية الرقمية",
    shortName: "البنية التحتية الرقمية",
    color: "#4d6b53",
  },
  {
    id: "applied-math",
    name: "الرياضيات التطبيقية",
    shortName: "الرياضيات التطبيقية",
    color: "#6b5a34",
  },
] as const;

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export function getCategoryMeta(name: string) {
  return (
    CATEGORIES.find((c) => c.name === name || c.shortName === name || c.id === name) ?? {
      id: "general",
      name,
      shortName: name,
      color: "#0e6b6b",
    }
  );
}

export interface PostMeta {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  tags: string[];
  author: string;
  coverImage?: string;
  featured?: boolean;
  status?: "published" | "outline" | "draft";
  tierRequired?: "FREE" | "STANDARD" | "PLUS";
  series?: string;
  seriesOrder?: number;
  sourcesCount?: number;
  readingTime: string;
  wordCount: number;
}

export interface Post extends PostMeta {
  content: string;
  toc: TocItem[];
}

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface CommentItem {
  id: string;
  slug: string;
  author: string;
  body: string;
  status?: string;
  createdAt: string;
  parentId?: string;
}

export const COVER_PRESETS = [
  { label: "البنية التحتية والأنظمة", path: "/images/systems-cover.jpg" },
  { label: "الطاقة والشبكات", path: "/images/quantum-cover.jpg" },
  { label: "الذكاء الاصطناعي والتدفقات", path: "/images/ai-cover.jpg" },
  { label: "الرياضيات والطوبولوجيا", path: "/images/math-cover.jpg" },
] as const;

export const THESIS_STANDARDS = [
  { id: "word-count", label: "الطول المستهدف: 4,500 كلمة أو أكثر" },
  { id: "sources-per-section", label: "3 إلى 5 مصادر موثّقة لكل قسم بتفريعاته" },
  { id: "numbers-cited", label: "كل رقم أو إحصائية موثّق بمصدره المباشر" },
  { id: "data-tables", label: "تضمين جداول مقارنة أو بيانات أو خطوط زمنية" },
  { id: "narrative-flow", label: "تدفق منطقي مترابط بين الأقسام كسرد واحد" },
  { id: "define-terms", label: "تعريف المصطلحات التقنية عند أول ظهور" },
  { id: "fact-vs-analysis", label: "فصل واضح بين الوصف (حقائق) والتحليل (رأيك)" },
  { id: "steelman", label: "عرض أقوى نسخة من الرأي المخالف (Steelman) قبل الرد" },
  { id: "takeaways", label: "خاتمة بنتائج عملية وتوصيات ملموسة" },
  { id: "final-review", label: "مراجعة نهائية لعمق الاستشهاد واكتمال التحليل" },
] as const;
