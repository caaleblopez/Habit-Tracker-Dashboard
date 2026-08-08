import { useEffect, useState } from 'react';
import { Flame, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { MonthCalendar } from '@/components/calendar';
import { DeleteHabitModal, HabitForm } from '@/components/habits';
import { Modal } from '@/components/ui';
import { getIconById } from '@/constants/categories';
import { useHabitCalendar } from '@/hooks/useHabitCalendar';
import { useHabitDashboard } from '@/hooks/useHabitDashboard';
import { useToast } from '@/hooks/useToast';
import type { Habit, HabitStats, NewHabit } from '@/types';
import { toDateKey } from '@/utils/dateUtils';
import { formatDayCount } from '@/utils/formatters';

interface HabitCalendarCardProps {
  habit: Habit;
  onToggleDay: (habitId: string, date: Date, currentlyCompleted: boolean) => Promise<void>;
  onSaveNote: (habitId: string, date: Date, note: string) => Promise<void>;
  onDeleteNote: (habitId: string, date: Date) => Promise<void>;
  onStatsChange: (habitId: string, stats: HabitStats) => void;
}

export function HabitCalendarCard({
  habit,
  onToggleDay,
  onSaveNote,
  onDeleteNote,
  onStatsChange,
}: HabitCalendarCardProps) {
  const { calendarDays, notesByDate, visibleMonthLabel, goToPreviousMonth, goToNextMonth, stats, isLoading } =
    useHabitCalendar(habit);
  const { updateHabit, deleteHabit } = useHabitDashboard();
  const { showToast } = useToast();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const Icon = getIconById(habit.iconId);

  // Reports this card's own stats up to <DashboardPage />, which sums
  // them into the single aggregated panel shown above the whole feed.
  // No Firestore call here — `stats` already comes from this card's one
  // subscription in useHabitCalendar.
  useEffect(() => {
    onStatsChange(habit.id, stats);
  }, [habit.id, stats, onStatsChange]);

  const handleToggle = (date: Date) => {
    const key = toDateKey(date);
    const currentlyCompleted = calendarDays.find((day) => day.date === key)?.completed ?? false;
    void onToggleDay(habit.id, date, currentlyCompleted).catch(() =>
      showToast('No se pudo actualizar ese día.', 'error'),
    );
  };

  const handleSaveNote = async (date: Date, note: string) => {
    try {
      await onSaveNote(habit.id, date, note);
      showToast('Nota guardada.', 'success');
    } catch {
      showToast('No se pudo guardar la nota.', 'error');
    }
  };

  const handleDeleteNote = async (date: Date) => {
    try {
      await onDeleteNote(habit.id, date);
      showToast('Nota eliminada.', 'success');
    } catch {
      showToast('No se pudo eliminar la nota.', 'error');
    }
  };

  const handleEditSubmit = async (input: NewHabit) => {
    try {
      await updateHabit(habit.id, input);
      showToast(`"${input.name}" actualizado.`, 'success');
    } catch {
      showToast('No se pudo actualizar el hábito.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteHabit(habit.id);
      showToast(`"${habit.name}" eliminado.`, 'success');
      setIsDeleteOpen(false);
    } catch {
      showToast('No se pudo eliminar el hábito.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const initialValues: NewHabit = {
    name: habit.name,
    categoryId: habit.categoryId,
    iconId: habit.iconId,
    color: habit.color,
    description: habit.description,
  };

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center gap-3">
        <span
          className="flex h-10 w-10 items-center justify-center rounded-full"
          style={{ backgroundColor: `${habit.color}22` }}
        >
          <Icon size={18} style={{ color: habit.color }} aria-hidden="true" />
        </span>
        <div className="flex-1">
          <h3 className="text-base font-semibold text-ink">{habit.name}</h3>
          <p className="flex items-center gap-1 text-xs text-ink-faint">
            <Flame size={12} aria-hidden="true" />
            Racha: {formatDayCount(stats.currentStreak)}
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsMenuOpen((current) => !current)}
            className="rounded-md p-1.5 text-ink-faint transition-colors hover:bg-surface-sunken hover:text-ink"
            aria-label="Opciones del hábito"
            aria-expanded={isMenuOpen}
          >
            <MoreVertical size={18} />
          </button>

          {isMenuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-1 w-40 animate-scale-in rounded-lg border border-border bg-surface-raised py-1 shadow-popover">
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsEditOpen(true);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-surface-sunken"
                >
                  <Pencil size={14} aria-hidden="true" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsDeleteOpen(true);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-danger hover:bg-danger-soft"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Eliminar
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <MonthCalendar
        days={calendarDays}
        monthLabel={visibleMonthLabel}
        color={habit.color}
        onPrevMonth={goToPreviousMonth}
        onNextMonth={goToNextMonth}
        onToggle={handleToggle}
        onSaveNote={handleSaveNote}
        onDeleteNote={handleDeleteNote}
        notesByDate={notesByDate}
        isLoading={isLoading}
      />

      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Editar hábito">
        <HabitForm
          initialValues={initialValues}
          onSubmit={handleEditSubmit}
          onDone={() => setIsEditOpen(false)}
        />
      </Modal>

      <DeleteHabitModal
        isOpen={isDeleteOpen}
        habitName={habit.name}
        isDeleting={isDeleting}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </section>
  );
}