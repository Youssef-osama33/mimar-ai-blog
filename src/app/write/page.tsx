import type { Metadata } from "next";
import { PostEditor } from "@/components/PostEditor";

export const metadata: Metadata = {
  title: "محرر الأطروحات",
  description: "اكتب ونظّم أطروحتك التحليلية بصيغة Markdown و LaTeX مع قائمة معايير النشر.",
};

export default function WritePage() {
  return <PostEditor />;
}
