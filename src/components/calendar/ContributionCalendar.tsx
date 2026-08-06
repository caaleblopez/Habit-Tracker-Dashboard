import { useMemo } from 'react';
import { CalendarCell } from './CalendarCell';
import type { CalendarDay } from '@/types';
import { fromDateKey, shortMonthLabel } from '@/utils/dateUtils';

interface ContributionCalendarProps {
  days: CalendarDay[];
  onToggle: (date: Date) => void;
  isLoading?: boolean;
}

interface Week {
  days: CalendarDay[];
  monthLabel: string | null;
}

const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

// Tailwind's content scanner needs static, literal class names — a
// template-string class like `bg-streak-${level}` would be invisible to
// it and silently dropped from the production build. See CalendarCell
// for the same pattern.
const LEGEND_SWATCH_CLASSES = [
  'bg-streak-0',
  'bg-streak-1',
  'bg-streak-2',
  'bg-streak-3',
  'bg-streak-4',
  'bg-streak-5',
];

/**
 * Groups the flat day list into 7-day columns (weeks) and figures out
 * where a month label should sit above each column — a new label appears
 * the first time a week contains the 1st-7th of a month, mirroring how
 * GitHub's own contribution graph avoids repeating a label every column.
 */
function groupIntoWeeks(days: CalendarDay[]): Week[] {
  const weeks: Week[] = [];
  let lastLabeledMonth = -1;

  for (let i = 0; i < days.length; i += 7) {
    const weekDays = days.slice(i, i + 7);
    const firstOfMonthDay = weekDays.find((day) => fromDateKey(day.date).getDate() <= 7);
    let monthLabel: string | null = null;

    if (firstOfMonthDay) {
      const monthIndex = fromDateKey(firstOfMonthDay.date).getMonth();
      if (monthIndex !== lastLabeledMonth) {
        monthLabel = shortMonthLabel(monthIndex);
        lastLabeledMonth = monthIndex;
      }
    }

    weeks.push({ days: weekDays, monthLabel });
  }

  return weeks;
}

/**
 * Reusable "Don't break the chain" heatmap. Purely presentational and
 * data-driven — it has no idea what a "habit" or "Firestore" is, which
 * is what makes it reusable: the dashboard feeds it `CalendarDay[]`
 * produced by algorithms/calendarIntensity.ts, but any future screen
 * (e.g. a per-habit history page) could feed it different data.
 */
export function ContributionCalendar({ days, onToggle, isLoading }: ContributionCalendarProps) {
  const weeks = useMemo(() => groupIntoWeeks(days), [days]);

  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-ink-muted">Consistency history</h3>
        {isLoading && <span className="text-xs text-ink-faint">Syncing…</span>}
      </div>

      <div className="scrollbar-thin overflow-x-auto pb-2">
        <div className="flex gap-[3px]">
          <div className="mr-1 flex flex-col justify-between gap-[3px] pt-4">
            {WEEKDAY_LABELS.map((label, index) => (
              <span key={index} className="h-3 text-[10px] leading-3 text-ink-faint">
                {label}
              </span>
            ))}
          </div>

          <div className="flex gap-[3px]">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-[3px]">
                <span className="block h-4 text-[10px] leading-4 text-ink-faint">
                  {week.monthLabel ?? ''}
                </span>
                {week.days.map((day) => (
                  <CalendarCell key={day.date} day={day} onToggle={onToggle} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-1.5 text-[11px] text-ink-faint">
        <span>Less</span>
        {LEGEND_SWATCH_CLASSES.map((swatchClass, level) => (
          <span key={level} className={`h-3 w-3 rounded-[3px] ${swatchClass}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
