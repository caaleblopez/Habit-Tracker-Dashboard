import { useEffect, useState } from 'react';
import type { CalendarDay } from '@/types';
import { fromDateKey } from '@/utils/dateUtils';

interface DayDetailPanelProps {
  day: CalendarDay;
  note: string | null;
  color: string;
  onToggleComplete: (date: Date) => void;
  onSaveNote: (date: Date, note: string) => Promise<void>;
  onDeleteNote: (date: Date) => Promise<void>;
}

const NOTE_MAX = 280;

/**
 * Inline detail for a single day — replaces a modal per el brief (chosen
 * to keep completion/notes entirely within the calendar flow, no extra
 * screen). Renders directly below the grid when a day is selected.
 */
export function DayDetailPanel({
  day,
  note,
  color,
  onToggleComplete,
  onSaveNote,
  onDeleteNote,
}: DayDetailPanelProps) {
  const [draft, setDraft] = useState(note ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const date = fromDateKey(day.date);

  useEffect(() => setDraft(note ?? ''), [note, day.date]);

  const hasChanges = draft.trim() !== (note ?? '').trim();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (draft.trim()) await onSaveNote(date, draft.trim());
      else if (note) await onDeleteNote(date);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mt-4 animate-fade-in rounded-xl border border-border bg-surface-sunken p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-ink">
          {date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <button
          type="button"
          onClick={() => onToggleComplete(date)}
          disabled={day.isFuture}
          style={day.completed ? { backgroundColor: color } : undefined}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            day.completed ? 'text-white' : 'border border-border text-ink-muted hover:bg-surface'
          }`}
        >
          {day.completed ? 'Completado ✓' : 'Marcar como hecho'}
        </button>
      </div>

      <label htmlFor="day-note" className="mb-1 block text-xs font-medium text-ink-faint">
        Nota
      </label>
      <textarea
        id="day-note"
        value={draft}
        onChange={(event) => setDraft(event.target.value.slice(0, NOTE_MAX))}
        rows={2}
        placeholder="Agrega una nota para este día…"
        className="w-full resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent"
      />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[11px] text-ink-faint">{draft.length}/{NOTE_MAX}</span>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={!hasChanges || isSaving}
          className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isSaving ? 'Guardando…' : 'Guardar nota'}
        </button>
      </div>
    </div>
  );
}