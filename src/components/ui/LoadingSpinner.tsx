interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const SIZE_CLASSES: Record<NonNullable<LoadingSpinnerProps['size']>, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-9 w-9 border-[3px]',
};

export function LoadingSpinner({ size = 'md', label = 'Loading' }: LoadingSpinnerProps) {
  return (
    <div className="inline-flex items-center gap-2" role="status" aria-live="polite">
      <span
        className={`${SIZE_CLASSES[size]} animate-spin rounded-full border-border-subtle border-t-accent`}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
