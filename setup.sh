#!/usr/bin/env bash
# ResumeAI — One-command local setup
set -e

echo ""
echo "╔══════════════════════════════════════╗"
echo "║       ResumeAI Local Setup           ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Step 1: Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "✓ Created .env.local from .env.example"
  echo ""
  echo "⚠️  IMPORTANT: Open .env.local and add your ANTHROPIC_API_KEY"
  echo "   Get yours at: https://console.anthropic.com"
  echo ""
fi

# Step 2: Install dependencies
echo "→ Installing dependencies..."
npm install --legacy-peer-deps
echo "✓ Dependencies installed"

# Step 3: Generate Prisma client
echo "→ Generating Prisma client..."
npx prisma generate
echo "✓ Prisma client generated"

# Step 4: If DATABASE_URL is set, run migrations
if grep -q "DATABASE_URL=postgresql" .env.local 2>/dev/null; then
  echo "→ Running database migrations..."
  npx prisma db push
  echo "✓ Database schema applied"
  
  echo "→ Seeding database..."
  npm run db:seed || echo "⚠️  Seed skipped (database may be empty)"
else
  echo "⚠️  DATABASE_URL not set — skipping database setup"
  echo "   The app works without a database (uses localStorage)"
fi

echo ""
echo "╔══════════════════════════════════════╗"
echo "║          Setup Complete! 🎉           ║"
echo "╚══════════════════════════════════════╝"
echo ""
echo "Start the development server:"
echo "  npm run dev"
echo ""
echo "Then open: http://localhost:3000"
echo ""
echo "Quick links:"
echo "  App:       http://localhost:3000/dashboard"
echo "  Health:    http://localhost:3000/api/health"
echo "  DB Studio: npm run db:studio"
echo ""
