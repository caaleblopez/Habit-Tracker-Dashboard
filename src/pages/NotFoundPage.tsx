import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-surface px-4 text-center">
      <p className="font-mono text-sm text-ink-faint">404</p>
      <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
      <p className="max-w-xs text-sm text-ink-muted">
        The page you&apos;re looking for doesn&apos;t exist or was moved.
      </p>
      <Link
        to="/"
        className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
