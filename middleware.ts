import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware — currently in PASSTHROUGH mode (auth not enforced).
 *
 * To enable Clerk authentication and protect /dashboard:
 *  1. Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY to .env.local
 *  2. Replace this file with:
 *
 *     import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
 *     const isProtected = createRouteMatcher(['/dashboard(.*)']);
 *     export default clerkMiddleware((auth, req) => {
 *       if (isProtected(req)) auth().protect();
 *     });
 *     export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)', '/'] };
 */
export function middleware(_req: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp)).*)',
  ],
};
