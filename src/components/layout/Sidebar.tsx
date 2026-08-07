import { useState } from 'react';
import { HabitForm } from '@/components/habits';
import { Modal } from '@/components/ui/Modal';
import { getIconById } from '@/constants/categories';
import { useHabitDashboard } from '@/hooks/useHabitDashboard';
import { useToast } from '@/hooks/useToast';
import type { NewHabit } from '@/types';

export function Sidebar() {
  const { habits, activeHabit, selectHabit, addHabit } = useHabitDashboard();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreateHabit = async (input: NewHabit) => {
    try {
      await addHabit(input);
      showToast(`"${input.name}" creado.`, 'success');
    } catch {
      showToast('No se pudo crear el hábito. Inténtalo de nuevo.', 'error');
    }
  };

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-4 lg:block">
      <div className="mb-3 flex items-center justify-between px-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
          Tus hábitos
        </h2>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-md p-1 text-ink-faint transition-colors hover:bg-surface-sunken hover:text-accent"
          aria-label="Agregar nuevo hábito"
          title="Agregar nuevo hábito"
        >
          ＋
        </button>
      </div>

      <nav className="flex flex-col gap-1">
        {habits.length === 0 && (
          <p className="px-2 py-3 text-sm text-ink-faint">Sin hábitos aún. Crea el primero.</p>
        )}
        {habits.map((habit) => {
          const Icon = getIconById(habit.iconId);
          const isActive = activeHabit?.id === habit.id;
          return (
            <button
              key={habit.id}
              type="button"
              onClick={() => selectHabit(habit.id)}
              className={`flex items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors ${
                isActive
                  ? 'bg-accent-soft font-medium text-accent'
                  : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
              }`}
            >
              <Icon size={16} aria-hidden="true" style={{ color: isActive ? undefined : habit.color }} />
              <span className="truncate">{habit.name}</span>
            </button>
          );
        })}
      </nav>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo hábito">
        <HabitForm onSubmit={handleCreateHabit} onDone={() => setIsModalOpen(false)} />
      </Modal>
    </aside>
  );
}