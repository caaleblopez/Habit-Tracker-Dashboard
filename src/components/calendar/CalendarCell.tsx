import { memo } from 'react';
import type { CalendarDay } from '@/types';
import { fromDateKey } from '@/utils/dateUtils';

interface CalendarCellProps {
  day: CalendarDay;
  onToggle: (date: Date) => void;
}

const INTENSITY_CLASSES: Record<number, string> = {
  0: 'bg-streak-0',
  1: 'bg-streak-1',
  2: 'bg-streak-2',
  3: 'bg-streak-3',
  4: 'bg-streak-4',
  5: 'bg-streak-5',
};

function formatCellDate(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * A single day in the contribution calendar. Memoized because a trailing
 * 53-week grid renders ~371 of these — without memoization, every toggle
 * would re-render the entire grid instead of just the affected column.
 */
function CalendarCellComponent({ day, onToggle }: CalendarCellProps) {
  const isDisabled = day.isFuture;
  const label = `${day.completed ? 'Completed' : 'Not completed'} — ${formatCellDate(day.date)}`;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => onToggle(fromDateKey(day.date))}
      title={label}
      aria-label={label}
      aria-pressed={day.completed}
      className={`group relative h-3 w-3 rounded-[3px] transition-transform duration-150 ${INTENSITY_CLASSES[day.intensity]} ${
        isDisabled
          ? 'cursor-not-allowed opacity-40'
          : 'cursor-pointer hover:scale-125 hover:ring-2 hover:ring-accent/50'
      } ${day.isToday ? 'ring-1 ring-accent' : ''}`}
    />
  );
}

export const CalendarCell = memo(CalendarCellComponent);
