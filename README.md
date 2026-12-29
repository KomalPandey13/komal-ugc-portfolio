# KOMAL — Pure UGC Creator & Visual Storyteller Portfolio

Full-stack editorial portfolio and private `/admin` CMS built with **React + Vite + Tailwind CSS + Framer Motion + React Router + Supabase + Vercel**.

## Features

- **7 Public Editorial Routes**:
  - `/` — Home (Hero banner, Masthead, Profile Strip, About Bio, Pure UGC Callout, 3-Step How It Works, Dual-Look Hover Reveal, 4-Card Feature Map)
  - `/hair` — Hair Showcase ("Silky, Glossy & Long")
  - `/face` — Face, Eyes & Expressions ("Acting & Beauty")
  - `/hands` — Hands, Nails & Neckline ("Macro & Jewelry")
  - `/fashion` — Silhouette, Fashion & Footwear (includes interactive 3-angle streetwear switcher)
  - `/wins` — PR, Gifted Collabs & Brand Wins (filterable + inviting "First Wave Collabs Open" state)
  - `/work` — Work With Me (3 collaboration lanes, FAQ accordion, Supabase-backed Inquiry Form, instant WhatsApp & email buttons)
- **Private `/admin` CMS** (protected by Supabase Auth):
  - Media Library with drag-and-drop **client-side canvas resize & WebP compression** (max 1600px, quality ~0.82), slot editor, focal `object-position` selector, publish/draft toggle, sorting, replace & delete (cleans up Storage)
  - Video modal manager supporting **Unlisted YouTube Shorts**, **Google Drive `/view` → `/preview`**, and **direct MP4 uploads**
  - PR & Brand Wins Manager
  - Site Copy & FAQs Editor
  - Inquiries Inbox with status tracking, private notes, and one-click Reply on WhatsApp / Email
  - Cold Pitch Email Helper (auto-inserts your live domain) + one-click JSON Backup export
- **Graceful Local Fallback Mode**: Works beautifully even before `.env` Supabase credentials are connected using `src/data/seed.js` (shows a subtle setup banner **only** inside `/admin`, never on public pages).

## 1. Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Visit `http://localhost:5173`. Without `.env` credentials configured, the site runs in local preview/seed mode.

## 2. Supabase Backend Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
   - This creates `site_settings`, `media_items`, `pr_wins`, `faqs`, `inquiries`, indexes, triggers, strict RLS policies, the `portfolio-media` public storage bucket, and initial seed rows.
   - If you use a different admin email, replace `komalpandey23139936@gmail.com` inside `supabase/schema.sql` before running.
3. Verify **Storage → Buckets** shows a public bucket named `portfolio-media`. If your project restricted SQL bucket creation, create it manually (`portfolio-media`, Public: ON).
4. Create your Admin user in **Authentication → Users → Add user → Create new user**:
   - Email: `komalpandey23139936@gmail.com` (must match `is_portfolio_admin()` in SQL)
   - Password: choose a strong password
   - Toggle **Auto Confirm User** ON.
5. Copy your **Project URL** and **anon public key** from **Settings → API** into `.env`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
VITE_ADMIN_EMAIL=komalpandey23139936@gmail.com
```

> **Security:** Never expose your Supabase `service_role` key in `.env` or frontend code.

## 3. Vercel Deployment

1. Push this folder to a GitHub repository.
2. Import the repository in [vercel.com](https://vercel.com) (Framework Preset: **Vite**).
3. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_EMAIL`
4. Deploy. The included `vercel.json` handles SPA rewrites so direct reloads on `/hair`, `/fashion`, `/work`, and `/admin` work cleanly.
5. Access your private CMS at `https://your-domain.com/admin` (or via the subtle `Admin` link in the footer).
