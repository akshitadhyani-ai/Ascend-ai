import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="font-heading text-7xl font-extrabold text-muted-foreground/20 mb-4">404</div>
        <h1 className="font-heading text-2xl font-bold mb-2">Page not found</h1>
        <p className="text-muted-foreground mb-8">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-brand text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-brand-dark transition-colors"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
