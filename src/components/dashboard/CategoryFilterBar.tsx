import type { ReactNode } from 'react';
import { CATEGORIES } from '@/constants/categories';

interface CategoryFilterBarProps {
  activeCategoryId: string | null;
  onChange: (categoryId: string | null) => void;
}

export function CategoryFilterBar({ activeCategoryId, onChange }: CategoryFilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <FilterChip label="Todos" isActive={activeCategoryId === null} onClick={() => onChange(null)} />
      {CATEGORIES.map((category) => {
        const Icon = category.icon;
        return (
          <FilterChip
            key={category.id}
            label={category.name}
            icon={<Icon size={14} aria-hidden="true" />}
            isActive={activeCategoryId === category.id}
            onClick={() => onChange(category.id)}
          />
        );
      })}
    </div>
  );
}

function FilterChip({
  label,
  icon,
  isActive,
  onClick,
}: {
  label: string;
  icon?: ReactNode;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
        isActive
          ? 'border-accent bg-accent-soft text-accent'
          : 'border-border text-ink-muted hover:bg-surface-sunken'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}