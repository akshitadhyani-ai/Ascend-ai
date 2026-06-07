#!/usr/bin/env bash
# ResumeAI — Production readiness checker
echo ""
echo "═══════════════════════════════════════════"
echo "  ResumeAI Production Readiness Check"
echo "═══════════════════════════════════════════"
echo ""

PASS=0
FAIL=0
WARN=0

check() {
  local label="$1"
  local condition="$2"
  local severity="${3:-fail}"
  
  if eval "$condition" 2>/dev/null; then
    echo "  ✓ $label"
    ((PASS++))
  else
    if [ "$severity" = "warn" ]; then
      echo "  ⚠ $label (optional)"
      ((WARN++))
    else
      echo "  ✗ $label"
      ((FAIL++))
    fi
  fi
}

echo "▸ Environment variables"
check "ANTHROPIC_API_KEY set"              "[ -n '$ANTHROPIC_API_KEY' ]"
check "DATABASE_URL set"                   "[ -n '$DATABASE_URL' ]" warn
check "NEXT_PUBLIC_APP_URL set"           "[ -n '$NEXT_PUBLIC_APP_URL' ]"
check "CLERK_SECRET_KEY set"              "[ -n '$CLERK_SECRET_KEY' ]" warn
check "STRIPE_SECRET_KEY set"             "[ -n '$STRIPE_SECRET_KEY' ]" warn
check ".env.local not committed"          "grep -q '.env.local' .gitignore"

echo ""
echo "▸ Files"
check "package.json exists"              "[ -f package.json ]"
check "next.config.js exists"            "[ -f next.config.js ]"
check "tailwind.config.ts exists"        "[ -f tailwind.config.ts ]"
check "prisma/schema.prisma exists"      "[ -f prisma/schema.prisma ]"
check "Dockerfile exists"                "[ -f Dockerfile ]"
check "vercel.json exists"               "[ -f vercel.json ]"
check ".github/workflows/ci.yml exists"  "[ -f .github/workflows/ci.yml ]"
check "DEPLOYMENT.md exists"             "[ -f DEPLOYMENT.md ]"

echo ""
echo "▸ Source"
check "src/app/layout.tsx"               "[ -f src/app/layout.tsx ]"
check "src/app/page.tsx"                 "[ -f src/app/page.tsx ]"
check "src/app/dashboard/page.tsx"       "[ -f src/app/dashboard/page.tsx ]"
check "src/lib/anthropic.ts"             "[ -f src/lib/anthropic.ts ]"
check "src/lib/fallback.ts"              "[ -f src/lib/fallback.ts ]"
check "src/store/resumeStore.ts"         "[ -f src/store/resumeStore.ts ]"
check "src/app/api/resume/route.ts"      "[ -f src/app/api/resume/route.ts ]"
check "src/app/api/ats/route.ts"         "[ -f src/app/api/ats/route.ts ]"
check "src/app/api/jd-match/route.ts"    "[ -f src/app/api/jd-match/route.ts ]"
check "src/app/api/upload/route.ts"      "[ -f src/app/api/upload/route.ts ]"
check "src/app/api/stripe/route.ts"      "[ -f src/app/api/stripe/route.ts ]" warn
check "public/robots.txt"                "[ -f public/robots.txt ]"

echo ""
echo "═══════════════════════════════════════════"
echo "  Results: ✓ $PASS passed · ⚠ $WARN optional · ✗ $FAIL failed"
echo "═══════════════════════════════════════════"
echo ""
if [ $FAIL -gt 0 ]; then
  echo "  Fix $FAIL required issues before deploying."
  exit 1
else
  echo "  Ready to deploy! ✨"
fi
