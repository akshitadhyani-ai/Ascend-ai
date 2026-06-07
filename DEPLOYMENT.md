# ResumeAI — Deployment Guide

## Quick Deploy Options

### Option 1: Vercel (Recommended — 5 minutes)

```bash
# 1. Push to GitHub
git init && git add . && git commit -m "initial commit"
gh repo create resumeai --public --push

# 2. Deploy
npx vercel --prod

# 3. Set environment variables in Vercel dashboard:
#    ANTHROPIC_API_KEY, DATABASE_URL, (optional: Clerk, Stripe keys)
```

**Database for Vercel:** Use [Neon](https://neon.tech) (free tier, serverless Postgres)
```
DATABASE_URL=postgresql://user:pass@ep-xyz.us-east-1.aws.neon.tech/resumeai?sslmode=require
```

---

### Option 2: Docker + VPS

```bash
# 1. Copy repo to your server
# 2. Create .env.local from .env.example
cp .env.example .env.local
nano .env.local   # fill in your values

# 3. Build and run
docker-compose up -d --build

# 4. Run migrations
docker-compose exec app npx prisma db push
docker-compose exec app npx prisma db seed  # optional

# 5. Done — app is at http://your-server:3000
```

---

### Option 3: Railway (Full-stack in 1 click)

1. Go to [railway.app](https://railway.app)
2. New Project → Deploy from GitHub repo
3. Add a PostgreSQL plugin → it auto-sets `DATABASE_URL`
4. Add environment variables in Railway dashboard
5. Deploy → Railway auto-detects Next.js

---

### Option 4: Render

```bash
# render.yaml (auto-detected)
services:
  - type: web
    name: resumeai
    env: node
    buildCommand: npm install && npx prisma generate && npm run build
    startCommand: npm start
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: resumeai-db
          property: connectionString
```

---

## Database Setup

### Local PostgreSQL
```bash
# Install PostgreSQL (Ubuntu)
sudo apt install postgresql postgresql-contrib
sudo -u postgres createdb resumeai

# Or with brew (macOS)
brew install postgresql
createdb resumeai
```

### Run migrations
```bash
# Push schema (development)
npm run db:push

# OR create migration files (production)
npm run db:migrate -- --name init

# Generate Prisma client
npm run db:generate

# Seed demo data (optional)
npm run db:seed

# Open Prisma Studio (GUI)
npm run db:studio
```

---

## Enable Authentication (Clerk)

1. Create account at [clerk.com](https://clerk.com) (free)
2. Create new application
3. Copy publishable key + secret key
4. Add to `.env.local`:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
   CLERK_SECRET_KEY=sk_live_...
   ```
5. In `middleware.ts`, enable protection:
   ```typescript
   import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
   const isProtected = createRouteMatcher(['/dashboard(.*)']);
   export default clerkMiddleware((auth, req) => {
     if (isProtected(req)) auth().protect();
   });
   ```
6. In `src/app/layout.tsx`, wrap with `<ClerkProvider>`:
   ```typescript
   import { ClerkProvider } from '@clerk/nextjs';
   // Wrap children with <ClerkProvider>
   ```
7. In sign-in/sign-up pages, replace demo UI with:
   ```typescript
   import { SignIn } from '@clerk/nextjs';
   export default function Page() {
     return <SignIn />;
   }
   ```

---

## Enable Payments (Stripe)

1. Create account at [stripe.com](https://stripe.com)
2. Create a Product → Price (recurring, INR 499/month)
3. Copy the Price ID (starts with `price_`)
4. Add to `.env.local`:
   ```
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_PRO_PRICE_ID=price_...
   ```
5. Set up webhook:
   ```bash
   # Install Stripe CLI
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   # Copy the webhook secret (whsec_...) to STRIPE_WEBHOOK_SECRET
   ```

---

## Production Checklist

### Security
- [ ] `ANTHROPIC_API_KEY` set in server environment (never in browser)
- [ ] `DATABASE_URL` uses SSL in production (`?sslmode=require`)
- [ ] `.env.local` is in `.gitignore`
- [ ] Clerk auth middleware protecting `/dashboard`
- [ ] Stripe webhook signature verified

### Performance
- [ ] `npm run build` succeeds without errors
- [ ] Images optimized (Next.js Image component)
- [ ] Prisma client generated (`npm run db:generate`)
- [ ] Database migrations applied (`npm run db:migrate`)

### Monitoring
- [ ] Check `/api/health` endpoint is accessible
- [ ] Set up error monitoring (Sentry optional)
- [ ] Enable Vercel Analytics (one click in dashboard)

### DNS & SSL
- [ ] Custom domain configured
- [ ] SSL certificate active
- [ ] `NEXT_PUBLIC_APP_URL` updated to production URL

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Claude AI API key |
| `DATABASE_URL` | For persistence | PostgreSQL connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | For auth | Clerk public key |
| `CLERK_SECRET_KEY` | For auth | Clerk secret key |
| `STRIPE_SECRET_KEY` | For payments | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | For payments | Stripe webhook secret |
| `STRIPE_PRO_PRICE_ID` | For payments | Stripe Pro price ID |
| `NEXT_PUBLIC_APP_URL` | Yes | Your app's public URL |

**The app works WITHOUT optional variables** — auth, payments, and database are all gracefully degraded with localStorage fallbacks.
