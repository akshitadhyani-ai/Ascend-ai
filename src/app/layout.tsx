import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { ToastProvider } from '@/components/ui/toast-provider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title:       'Ascend AI — AI-Powered Career Platform',
  description: 'Build ATS-optimized resumes, ace interviews, and land your dream job with AI.',
  keywords:    ['resume builder', 'ATS', 'AI resume', 'job search', 'career', 'interview prep'],
};

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

/*
 * Root layout.
 * ClerkProvider is only rendered when NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is set,
 * so the app runs in full demo/guest mode without any auth configuration.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const inner = (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <ToastProvider>
            {children}
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );

  if (CLERK_KEY) {
    // Only import Clerk when keys are present — avoids build-time throws
    const { ClerkProvider } = await import('@clerk/nextjs');
    return <ClerkProvider>{inner}</ClerkProvider>;
  }

  return inner;
}
