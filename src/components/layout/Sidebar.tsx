import { useState, type FormEvent } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useHabitDashboard } from '@/hooks/useHabitDashboard';
import { useToast } from '@/hooks/useToast';

const EMOJI_CHOICES = ['📚', '🏃', '💧', '🧘', '✍️', '🎯', '🥗', '😴'];

export function Sidebar() {
  const { habits, activeHabit, selectHabit, addHabit } = useHabitDashboard();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateHabit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await addHabit({ name: name.trim(), emoji, color: '#4F46E5' });
      showToast(`"${name.trim()}" created.`, 'success');
      setName('');
      setIsModalOpen(false);
    } catch {
      showToast('Could not create the habit. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-4 lg:block">
      <div className="mb-3 flex items-center justify-between px-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
          Your habits
        </h2>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-md p-1 text-ink-faint transition-colors hover:bg-surface-sunken hover:text-accent"
          aria-label="Add a new habit"
          title="Add a new habit"
        >
          ＋
        </button>
      </div>

      <nav className="flex flex-col gap-1">
        {habits.length === 0 && (
          <p className="px-2 py-3 text-sm text-ink-faint">No habits yet. Create your first one.</p>
        )}
        {habits.map((habit) => (
          <button
            key={habit.id}
            type="button"
            onClick={() => selectHabit(habit.id)}
            className={`flex items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors ${
              activeHabit?.id === habit.id
                ? 'bg-accent-soft font-medium text-accent'
                : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
            }`}
          >
            <span aria-hidden="true">{habit.emoji}</span>
            <span className="truncate">{habit.name}</span>
          </button>
        ))}
      </nav>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New habit">
        <form onSubmit={(event) => void handleCreateHabit(event)} className="flex flex-col gap-4">
          <div>
            <label htmlFor="habit-name" className="mb-1 block text-sm font-medium text-ink">
              Name
            </label>
            <input
              id="habit-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Read 20 minutes"
              maxLength={60}
              required
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent"
            />
          </div>

          <div>
            <span className="mb-1 block text-sm font-medium text-ink">Icon</span>
            <div className="flex flex-wrap gap-2">
              {EMOJI_CHOICES.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => setEmoji(choice)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border text-lg transition-colors ${
                    emoji === choice
                      ? 'border-accent bg-accent-soft'
                      : 'border-border hover:bg-surface-sunken'
                  }`}
                  aria-pressed={emoji === choice}
                  aria-label={`Use ${choice} icon`}
                >
                  {choice}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !name.trim()}
            className="mt-1 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Creating…' : 'Create habit'}
          </button>
        </form>
      </Modal>
    </aside>
  );
}
