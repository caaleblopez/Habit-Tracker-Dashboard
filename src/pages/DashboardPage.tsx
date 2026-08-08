import { useCallback, useState } from 'react';
import { Plus, Sprout } from 'lucide-react';
import { CategoryFilterBar, HabitCalendarCard, StatsPanel } from '@/components/dashboard';
import { HabitForm } from '@/components/habits';
import { Navbar } from '@/components/layout';
import { LoadingSpinner, Modal } from '@/components/ui';
import { useAggregatedStats } from '@/hooks/useAggregatedStats';
import { useHabitDashboard } from '@/hooks/useHabitDashboard';
import { useToast } from '@/hooks/useToast';
import type { HabitStats, NewHabit } from '@/types';

export function DashboardPage() {
  const {
    habits,
    filteredHabits,
    categoryFilter,
    setCategoryFilter,
    addHabit,
    toggleDay,
    setDayNote,
    deleteDayNote,
    isLoading,
  } = useHabitDashboard();
  const { showToast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [statsByHabit, setStatsByHabit] = useState<Record<string, HabitStats>>({});

  const aggregatedStats = useAggregatedStats(statsByHabit);

  // Stable reference — passed to every card's useEffect dependency array,
  // so it must not change identity on every DashboardPage render or it
  // would re-trigger each card's effect in a loop.
  const handleStatsChange = useCallback((habitId: string, stats: HabitStats) => {
    setStatsByHabit((current) => ({ ...current, [habitId]: stats }));
  }, []);

  const handleCreateHabit = async (input: NewHabit) => {
    try {
      await addHabit(input);
      showToast(`"${input.name}" creado.`, 'success');
      setIsFormOpen(false);
    } catch {
      showToast('No se pudo crear el hábito. Inténtalo de nuevo.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      <main className="px-6 py-8 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center justify-between gap-3">
            <CategoryFilterBar activeCategoryId={categoryFilter} onChange={setCategoryFilter} />
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-accent-hover"
              aria-label="Agregar nuevo hábito"
              title="Agregar nuevo hábito"
            >
              <Plus size={18} />
            </button>
          </div>

          {habits.length > 0 && (
            <div className="mb-8">
              <StatsPanel stats={aggregatedStats} />
            </div>
          )}

          {isLoading && habits.length === 0 && (
            <div className="flex justify-center py-16">
              <LoadingSpinner label="Cargando tus hábitos" />
            </div>
          )}

          {!isLoading && habits.length === 0 && <EmptyState />}

          {habits.length > 0 && filteredHabits.length === 0 && (
            <p className="py-16 text-center text-sm text-ink-faint">
              Ningún hábito coincide con este filtro.
            </p>
          )}

          {filteredHabits.map((habit) => (
            <HabitCalendarCard
              key={habit.id}
              habit={habit}
              onToggleDay={toggleDay}
              onSaveNote={setDayNote}
              onDeleteNote={deleteDayNote}
              onStatsChange={handleStatsChange}
            />
          ))}
        </div>
      </main>

      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title="Nuevo hábito">
        <HabitForm onSubmit={handleCreateHabit} onDone={() => setIsFormOpen(false)} />
      </Modal>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-24 text-center">
      <Sprout size={32} className="mb-3 text-ink-faint" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-ink">Crea tu primer hábito</h2>
      <p className="mt-1 max-w-xs text-sm text-ink-muted">
        Usa el botón <strong>＋</strong> para empezar a seguir algo con lo que quieras ser
        constante.
      </p>
    </div>
  );
}