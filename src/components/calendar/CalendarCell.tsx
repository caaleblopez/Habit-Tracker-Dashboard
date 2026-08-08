import { memo } from 'react';
import type { CalendarDay } from '@/types';
import { intensityColor } from '@/utils/colorUtils';
import { fromDateKey } from '@/utils/dateUtils';

interface CalendarCellProps {
  day: CalendarDay;
  color: string;
  onToggle: (date: Date) => void;
  onSelect?: (date: Date) => void;
  isSelected?: boolean;
}

function formatCellDate(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * A single day cell. Color now comes from the habit itself (see
 * utils/colorUtils) instead of a fixed `bg-streak-N` class — this is why
 * the background is an inline style rather than a Tailwind class: it's
 * computed per-habit, per-render, so it can't be a static utility class.
 */
function CalendarCellComponent({ day, color, onToggle, onSelect, isSelected }: CalendarCellProps) {
  const isDisabled = day.isFuture;
  const label = `${day.completed ? 'Completado' : 'Sin completar'} — ${formatCellDate(day.date)}`;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => {
        if (onSelect) onSelect(fromDateKey(day.date));
        else onToggle(fromDateKey(day.date));
      }}
      title={label}
      aria-label={label}
      aria-pressed={day.completed}
      style={{ backgroundColor: intensityColor(color, day.intensity) }}
      className={`group relative flex h-7 w-7 items-center justify-center rounded-md transition-transform duration-150 ${
        isDisabled
          ? 'cursor-not-allowed opacity-40'
          : 'cursor-pointer hover:scale-110'
      } ${day.isToday ? 'ring-2 ring-offset-2 ring-offset-surface-raised' : ''} ${
        isSelected ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface-raised' : ''
      }`}
    >
      {day.inCurrentMonth && (
        <span className="text-[10px] font-medium text-ink/70 mix-blend-luminosity">
          {fromDateKey(day.date).getDate()}
        </span>
      )}
    </button>
  );
}

export const CalendarCell = memo(CalendarCellComponent);