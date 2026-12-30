"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogIn, PenLine, User } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderUser {
  name: string;
  role: "ADMIN" | "AUTHOR" | "READER";
  tier: "FREE" | "STANDARD" | "PLUS";
}

export function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<HeaderUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  const isStaff = user?.role === "ADMIN" || user?.role === "AUTHOR";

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
            الأقسام
          </Link>
          <Link
            href="/pricing"
            className={`nav-link ${pathname === "/pricing" ? "active" : ""}`}
          >
            الاشتراكات
          </Link>
          <Link
            href="/about"
            className={`nav-link ${pathname === "/about" ? "active" : ""}`}
          >
            المعايير
          </Link>
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`nav-link ${pathname === "/admin" ? "active" : ""}`}
              style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <LayoutDashboard size={14} />
              <span>لوحة التحكم</span>
            </Link>
          )}
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          {isStaff && (
            <Link
              href="/write"
              id="header-write-btn"
              className="btn btn-secondary btn-sm"
            >
              <PenLine size={14} />
              <span>كتابة</span>
            </Link>
          )}
          {user ? (
            <Link
              href="/account"
              id="header-account-btn"
              className="btn btn-primary btn-sm"
            >
              <User size={14} />
              <span>حسابي</span>
            </Link>
          ) : (
            <Link
              href="/login"
              id="header-login-btn"
              className="btn btn-primary btn-sm"
            >
              <LogIn size={14} />
              <span>دخول</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
