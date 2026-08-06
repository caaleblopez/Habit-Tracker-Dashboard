import type { ToastMessage } from '@/types';

interface ToastProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES: Record<ToastMessage['variant'], string> = {
  success: 'border-l-4 border-l-streak-4',
  error: 'border-l-4 border-l-danger',
  info: 'border-l-4 border-l-accent',
};

export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-surface-raised px-4 py-3 shadow-popover animate-toast-in ${VARIANT_STYLES[toast.variant]}`}
      role="alert"
    >
      <p className="flex-1 text-sm text-ink">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="text-ink-faint transition-colors hover:text-ink"
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}
