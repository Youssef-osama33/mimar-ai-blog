# Mimar AI — Arabic Strategic Analysis & Long-Form Thesis Platform

> **Long-form, source-backed strategic theses — not daily news.**

**Mimar AI** (`معمار AI`) is a full-stack Arabic **RTL** publishing platform built with **Next.js (App Router + TypeScript)** for writing, structuring, and reading deeply researched analytical theses across technology, geopolitics, energy, and applied mathematics.

---

## Current Release

- **Version:** `v1.0.0`
- **Repository:** `Youssef-osama33/mimar-ai-blog`

---

## Six Core Sections

1. **AI & Geopolitics** (`الذكاء الاصطناعي والجغرافيا السياسية`)
2. **Cybersecurity** (`الأمن السيبراني`)
3. **Quantum Computing** (`الحوسبة الكمية`)
4. **Energy** (`الطاقة`)
5. **Digital Infrastructure** (`البنية التحتية الرقمية`)
6. **Applied Mathematics** (`الرياضيات التطبيقية`)

---

## Key Features

- **Arabic RTL Long-Form Reading Experience:** Styled with `Noto Naskh Arabic` for extended prose and `IBM Plex Sans Arabic` for UI elements, persisted light/dark mode, a reading progress bar, and a sticky scroll-spy Table of Contents.
- **In-Browser Thesis Editor (`/write` & `/edit/[slug]`):**
  - Split-pane Markdown editor with live rendered preview.
  - **Interactive 10-point Thesis Standards Checklist** built into the editor.
  - Automatic **word count progress tracker** targeting **4,500+ words**.
  - **Insert Empty Structural Template** button for headings, fact vs. analysis separation, comparison tables, Steelman section, and source list.
  - Local browser draft autosave.
- **Technical & Mathematical Support:** GitHub-Flavored Markdown tables (`remark-gfm`), inline and block **LaTeX** math (`KaTeX`, kept properly LTR inside RTL pages), and syntax-highlighted code blocks (`highlight.js`) with one-click copy.
- **Discovery & Engagement:** Category filtering across all six pillars, clickable tags, instant search, nested comments/replies, and a weekly newsletter signup.
- **Portable File-Based Content:** Every thesis is stored as a plain `.md` file with YAML frontmatter under `content/posts/`.

---

## Thesis Quality Standards

1. Target length: **4,500+ words**
2. **3–5 verified sources** per section and sub-section
3. Every statistic or number cited directly to its source
4. Reference **comparison tables, data breakdowns, or timelines**
5. Cohesive narrative flow connecting all sections
6. Clear definitions for technical terms on first appearance
7. Explicit separation of **description (facts/data)** and **analysis (author's view)**
8. **Steelman** of the strongest opposing argument before responding
9. Conclusion with concrete, actionable takeaways
10. Final pre-publication review for citation depth and analytical completeness

---

## Project Structure

```text
├── content/posts/          # Thesis & planning outline Markdown files (.md)
├── data/                   # Comments & newsletter subscribers (.json)
├── public/images/          # Cover illustrations
└── src/
    ├── app/
    │   ├── api/            # REST endpoints: posts, comments, newsletter
    │   ├── about/          # Editorial standards & Markdown/LaTeX cheat sheet
    │   ├── edit/[slug]/    # Edit an existing thesis or outline
    │   ├── posts/[slug]/   # Thesis reading view
    │   ├── write/          # Split-pane thesis editor
    │   ├── globals.css     # RTL design system (Light / Dark themes)
    │   ├── layout.tsx      # Root layout & Arabic/mono Google Fonts
    │   └── page.tsx        # Homepage with 6 pillars & searchable archive
    ├── components/         # Interactive UI components
    └── lib/                # Markdown CRUD, JSON storage, and shared types
```

---

## Getting Started

### 1. Run Locally

**Prerequisites:** Node.js 20+ and npm.

```bash
git clone https://github.com/Youssef-osama33/mimar-ai-blog.git
cd mimar-ai-blog
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Production Build

```bash
npm run build
npm start
```

### 3. Deploy Online (Vercel)

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New → Project** and import `Youssef-osama33/mimar-ai-blog`.
3. Keep the default Next.js build settings and click **Deploy**.

---

## Production Notes

- **Persistence:** Content, comments, and newsletter signups are currently stored on the local filesystem (`content/posts/*.md` and `data/*.json`). On serverless platforms like Vercel, editing/publishing from `/write`, comments, and newsletter writes will not persist across deployments — connect a database (e.g., PostgreSQL with Prisma) before opening public writes.
- **Security:** Add authentication before exposing `/write`, `/edit`, and delete actions publicly.
