import { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { CalendarCell } from './CalendarCell';
import { DayDetailPanel } from './DayDetailPanel';
import type { CalendarDay } from '@/types';
import { fromDateKey } from '@/utils/dateUtils';

interface MonthCalendarProps {
  days: CalendarDay[];
  monthLabel: string;
  color: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToggle: (date: Date) => void;
  onSaveNote: (date: Date, note: string) => Promise<void>;
  onDeleteNote: (date: Date) => Promise<void>;
  notesByDate: Record<string, string | null>;
  isLoading?: boolean;
}

const WEEKDAY_LABELS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export function MonthCalendar({
  days,
  monthLabel,
  color,
  onPrevMonth,
  onNextMonth,
  onToggle,
  onSaveNote,
  onDeleteNote,
  notesByDate,
  isLoading,
}: MonthCalendarProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const leadingOffset = days.length > 0 ? fromDateKey(days[0].date).getDay() : 0;
  const selectedDay = days.find((day) => day.date === selectedDate) ?? null;

  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsExpanded((current) => !current)}
          className="flex items-center gap-1.5 text-base font-semibold text-ink"
          aria-expanded={isExpanded}
        >
          {monthLabel}
          <ChevronDown
            size={16}
            className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          />
        </button>
        <div className="flex items-center gap-1">
          {isLoading && <span className="mr-2 text-xs text-ink-faint">Sincronizando…</span>}
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Mes anterior"
            className="rounded-md p-1.5 text-ink-faint transition-colors hover:bg-surface-sunken hover:text-ink"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Mes siguiente"
            className="rounded-md p-1.5 text-ink-faint transition-colors hover:bg-surface-sunken hover:text-ink"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="animate-fade-in">
          <div className="mb-2 grid grid-cols-7 gap-1.5">
            {WEEKDAY_LABELS.map((label, index) => (
              <span key={index} className="text-center text-[11px] font-medium text-ink-faint">
                {label}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: leadingOffset }).map((_, index) => (
              <span key={`offset-${index}`} />
            ))}
            {days.map((day) => (
              <CalendarCell
                key={day.date}
                day={day}
                color={color}
                onToggle={onToggle}
                onSelect={() =>
                  setSelectedDate((current) => (current === day.date ? null : day.date))
                }
                isSelected={selectedDay?.date === day.date}
              />
            ))}
          </div>

          {selectedDay && (
            <DayDetailPanel
              day={selectedDay}
              note={notesByDate[selectedDay.date] ?? null}
              color={color}
              onToggleComplete={onToggle}
              onSaveNote={onSaveNote}
              onDeleteNote={onDeleteNote}
            />
          )}
        </div>
      )}
    </div>
  );
}
