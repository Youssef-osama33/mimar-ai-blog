"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PenLine } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="معمار AI الرئيسية">
          <span className="brand-mark" aria-hidden="true">
            م
          </span>
          <span>معمار</span>
          <span className="brand-sub">AI</span>
        </Link>

        <nav className="header-nav" aria-label="التنقل الرئيسي">
          <Link
            href="/"
            className={`nav-link ${pathname === "/" ? "active" : ""}`}
          >
            الأطروحات
          </Link>
          <Link href="/#pillars" className="nav-link">
            الأقسام الستة
          </Link>
          <Link href="/#archive" className="nav-link">
            الأرشيف
          </Link>
          <Link
            href="/about"
            className={`nav-link ${pathname === "/about" ? "active" : ""}`}
          >
            معايير المنصة
          </Link>
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          <Link href="/write" id="header-write-btn" className="btn btn-primary btn-sm">
            <PenLine size={14} />
            <span>أطروحة جديدة</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
