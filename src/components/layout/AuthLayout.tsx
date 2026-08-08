import { LayoutDashboard } from 'lucide-react';
import type { ReactNode } from 'react';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Shared chrome for the login and register screens: centered card,
 * consistent branding mark, generous whitespace. Extracted so the two
 * screens only differ in their form — never in layout — keeping them
 * from drifting apart (DRY).
 */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-sunken px-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-white shadow-card">
            <LayoutDashboard size={22} aria-hidden="true" />
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface-raised p-6 shadow-card">
          {children}
        </div>
      </div>
    </div>
  );
}