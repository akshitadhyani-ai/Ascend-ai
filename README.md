# ResumeAI — AI-Powered Resume Builder SaaS

A production-ready, full-stack AI resume builder built with Next.js 14, TypeScript, Tailwind CSS, Claude AI, PostgreSQL, and Prisma.

## Architecture

```
Browser (Next.js + React)
    ↓  HTTP fetch to /api/*
Next.js API Routes (server-side)
    ↓  @anthropic-ai/sdk (server-side only)
Claude API (Anthropic)  ← API key NEVER leaves the server
    ↑
PostgreSQL (Prisma ORM)
```

**The Anthropic API key is stored in a server environment variable and is NEVER sent to or exposed in the browser.**

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
ANTHROPIC_API_KEY=sk-ant-api03-YOUR_KEY_HERE
DATABASE_URL=postgresql://postgres:password@localhost:5432/resumeai
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...   # optional
CLERK_SECRET_KEY=sk_test_...                    # optional
```

### 3. Set up the database

```bash
# Create the database
createdb resumeai   # or use your database tool

# Generate Prisma client and push schema
npm run db:generate
npm run db:push
```

### 4. Run in development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

Navigate to `/dashboard` to use the app.

---

## Features

| Feature                  | Status |
|--------------------------|--------|
| AI Resume Generation     | ✅ (with local fallback) |
| ATS Score Analysis       | ✅ (with local fallback) |
| Job Description Matching | ✅ (with local fallback) |
| PDF Export               | ✅ html2pdf.js |
| Resume History           | ✅ localStorage + Zustand |
| Dark/Light Mode          | ✅ next-themes |
| Settings Persistence     | ✅ Zustand persist |
| Multi-experience entries | ✅ dynamic form |
| Multi-project entries    | ✅ dynamic form |
| Authentication (Clerk)   | ✅ configured (optional) |
| Database persistence     | ✅ Prisma + PostgreSQL |

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── resume/route.ts      # POST /api/resume — generate HTML
│   │   ├── ats/route.ts         # POST /api/ats — ATS analysis
│   │   ├── jd-match/route.ts    # POST /api/jd-match — JD comparison
│   │   ├── claude/route.ts      # POST /api/claude — text enhancement
│   │   └── export/route.ts      # POST /api/export — PDF validation
│   ├── dashboard/page.tsx       # Main app shell
│   ├── layout.tsx               # Root layout (themes, toast)
│   ├── page.tsx                 # Landing page
│   └── globals.css
├── components/
│   ├── ats/
│   │   ├── ATSPanel.tsx         # ATS score UI
│   │   └── JDPanel.tsx          # JD match UI
│   ├── layout/
│   │   └── Sidebar.tsx          # Navigation sidebar
│   ├── modals/
│   │   ├── HistoryModal.tsx     # Resume history modal
│   │   └── SettingsModal.tsx    # Settings modal
│   ├── resume/
│   │   ├── BuilderForm.tsx      # All 5 builder form views
│   │   └── PreviewPanel.tsx     # Preview + export
│   └── ui/
│       ├── badge.tsx            # Badge + Progress components
│       ├── button.tsx           # Button variants
│       ├── card.tsx             # Card + CardTitle
│       ├── inputs.tsx           # Input + Textarea + Label
│       ├── loader.tsx           # Loader + LoadingPage
│       └── toast-provider.tsx   # Global toast context
├── hooks/
│   ├── useApi.ts                # All API call hooks
│   └── useToast.ts              # Toast state hook
├── lib/
│   ├── anthropic.ts             # Server-side Claude client
│   ├── fallback.ts              # Local fallback generators
│   ├── prisma.ts                # Prisma singleton
│   └── utils.ts                 # cn(), generateId(), etc.
├── store/
│   └── resumeStore.ts           # Zustand global state
└── types/
    └── index.ts                 # All TypeScript types
prisma/
    schema.prisma                # Database schema
```

---

## API Security

All Claude API calls happen **server-side only**:

- `ANTHROPIC_API_KEY` is in `.env.local` (server-only, never sent to browser)
- `/api/*` routes use `@anthropic-ai/sdk` directly on the server
- The browser only calls your own Next.js API routes
- Every endpoint has a fallback so the app works even without an API key

---

## Deployment

### Vercel (recommended)

```bash
npm install -g vercel
vercel deploy
```

Add environment variables in Vercel dashboard:
- `ANTHROPIC_API_KEY`
- `DATABASE_URL` (use Neon or Supabase for serverless Postgres)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (optional)
- `CLERK_SECRET_KEY` (optional)

### Railway

```bash
# Connect your repo to Railway
# Set env vars in Railway dashboard
# Railway auto-detects Next.js and deploys
```

---

## Enable Authentication (Optional)

1. Create a Clerk account at [clerk.com](https://clerk.com)
2. Add your keys to `.env.local`
3. In `middleware.ts`, uncomment `auth().protect()`
4. Add `<ClerkProvider>` to `src/app/layout.tsx`

---

## Tech Stack

| Layer        | Technology                    |
|--------------|-------------------------------|
| Framework    | Next.js 14 (App Router)       |
| Language     | TypeScript                    |
| Styling      | Tailwind CSS                  |
| State        | Zustand + persist middleware  |
| AI           | @anthropic-ai/sdk (server)    |
| Database     | PostgreSQL + Prisma            |
| Auth         | Clerk (optional)              |
| PDF Export   | html2pdf.js (client-side)     |
| Animation    | Framer Motion                 |
| Theme        | next-themes                   |
