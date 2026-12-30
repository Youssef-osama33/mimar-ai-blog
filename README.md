# Mimar AI — Arabic Strategic Analysis & Long-Form Thesis Platform

> **Long-form, source-backed strategic theses — not daily news.**

**Mimar AI** (`معمار AI`) is a full-stack Arabic **RTL** publishing platform built with **Next.js (App Router + TypeScript)** for writing, structuring, and reading deeply researched analytical theses across technology, geopolitics, energy, and applied mathematics.

---

## Current Release

- **Version:** `v1.1.0` (Phase 1 — Foundation, Auth, Admin & PPP Subscriptions)
- **Repository:** `Youssef-osama33/mimar-ai-blog`

---

## What's New in Phase 1 (`v1.1.0`)

- **Real Database Layer (Zero Extra Dependencies):** Built-in Node.js 22 `node:sqlite` (`data/mimar.db`, WAL mode + foreign keys) storing `users`, `sessions`, `posts`, `post_revisions`, `comments`, `newsletter_subscribers`, and `subscriptions` with automatic schema initialization and seeding. A PostgreSQL-ready `prisma/schema.prisma` blueprint is also included for future scaling.
- **Authentication & Roles (`ADMIN` / `AUTHOR` / `READER`):**
  - Salted `scrypt` password hashing + timing-safe verification.
  - Database-backed sessions with `HttpOnly`, `SameSite=Lax` cookies.
  - `/login`, `/register` (with **WhatsApp number** and **country PPP selector**), and `/account` pages.
  - Strict route & API protection on `/write`, `/edit/[slug]`, `/admin`, and `POST/PUT/DELETE /api/posts`.
- **Admin Panel (`/admin`):** Manage theses, moderate/hide/delete comments, adjust user roles & subscription tiers, and export newsletter subscribers to **CSV**.
- **3-Tier Subscriptions with PPP Pricing (`/pricing`):** Server-side single-source-of-truth PPP pricing table covering Egypt, MENA, GCC, and Global USD (Free / Standard / Plus, monthly & yearly), wired to **Stripe Hosted Checkout** and an HMAC-SHA256 verified **Stripe Webhook** (`/api/stripe/webhook`).
- **Security Hardening:** Sliding-window rate limiting on auth, comments, and newsletter APIs, strict Zod validation, and HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

---

## Six Core Sections

1. **AI & Geopolitics** (`الذكاء الاصطناعي والجغرافيا السياسية`)
2. **Cybersecurity** (`الأمن السيبراني`)
3. **Quantum Computing** (`الحوسبة الكمية`)
4. **Energy** (`الطاقة`)
5. **Digital Infrastructure** (`البنية التحتية الرقمية`)
6. **Applied Mathematics** (`الرياضيات التطبيقية`)

---

## Project Structure

```text
├── content/posts/          # Initial planning outlines (.md) seeded into SQLite
├── data/                   # Runtime SQLite database (mimar.db — gitignored)
├── prisma/schema.prisma    # Optional PostgreSQL migration blueprint
├── public/images/          # Cover illustrations
├── .env.example            # Environment variable template
└── src/
    ├── app/
    │   ├── account/        # User profile, role & subscription status
    │   ├── admin/          # Protected Admin Dashboard
    │   ├── api/            # auth / admin / posts / comments / newsletter / stripe
    │   ├── about/          # Editorial standards & Markdown/LaTeX cheat sheet
    │   ├── edit/[slug]/    # Protected thesis editor
    │   ├── login/          # Sign in page
    │   ├── posts/[slug]/   # Thesis reading view
    │   ├── pricing/        # 3-tier PPP subscription page
    │   ├── register/       # Sign up page (country + optional WhatsApp)
    │   └── write/          # Protected split-pane thesis editor
    ├── components/         # Header, PricingClient, AdminDashboard, PostEditor, etc.
    └── lib/                # db.ts (node:sqlite), auth.ts, security.ts, pricing.ts
```

---

## Getting Started

**Prerequisites:** Node.js 22+ and npm.

```bash
git clone https://github.com/Youssef-osama33/mimar-ai-blog.git
cd mimar-ai-blog
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Default local Admin (seeded automatically on first run — **change in production via `.env`**):
  - `ADMIN_EMAIL` (default: `admin@mimar-ai.local`)
  - `ADMIN_PASSWORD` (default: `MimarAdmin2026!`)

### Production Build (VPS)

```bash
npm run build
npm start
```

Configure `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and the four `STRIPE_PRICE_*` variables in `.env` on your paid host to enable live Stripe Checkout payments.
