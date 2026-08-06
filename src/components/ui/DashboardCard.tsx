import type { ReactNode } from 'react';

interface DashboardCardProps {
  label: string;
  value: string;
  helperText?: string;
  icon?: ReactNode;
}

/**
 * The dashboard's stat primitive. Numbers render in the monospace face
 * (see tailwind.config.ts) — a deliberate choice, not an accident: fixed
 * character widths keep digits from jittering as they update, and the
 * monospace texture signals "this is measured data" the way it does in
 * Linear's and Vercel's own dashboards.
 */
export function DashboardCard({ label, value, helperText, icon }: DashboardCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5 shadow-card transition-shadow hover:shadow-popover">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink-muted">{label}</span>
        {icon && <span className="text-ink-faint">{icon}</span>}
      </div>
      <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-ink">{value}</p>
      {helperText && <p className="mt-1 text-xs text-ink-faint">{helperText}</p>}
    </div>
  );
}
