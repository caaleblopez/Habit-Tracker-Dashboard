import { ContributionCalendar } from '@/components/calendar';
import { StatsPanel } from '@/components/dashboard';
import { Navbar, Sidebar } from '@/components/layout';
import { LoadingSpinner } from '@/components/ui';
import { useHabitDashboard } from '@/hooks/useHabitDashboard';
import { useToast } from '@/hooks/useToast';
import { monthLabel } from '@/utils/dateUtils';

export function DashboardPage() {
  const { habits, activeHabit, calendarDays, stats, toggleDay, isLoading } = useHabitDashboard();
  const { showToast } = useToast();

  const handleToggle = (date: Date) => {
    void toggleDay(date).catch(() => {
      showToast('Could not update that day. Please try again.', 'error');
    });
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <div className="flex">
        <Sidebar />

        <main className="flex-1 px-6 py-8 lg:px-10">
          <div className="mx-auto max-w-5xl">
            {habits.length === 0 && !isLoading ? (
              <EmptyState />
            ) : (
              <>
                <header className="mb-6 flex items-center justify-between">
                  <div>
                    <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-ink">
                      <span aria-hidden="true">{activeHabit?.emoji}</span>
                      {activeHabit?.name ?? 'Loading…'}
                    </h1>
                    <p className="mt-1 text-sm text-ink-muted">{monthLabel(new Date())}</p>
                  </div>
                  {isLoading && <LoadingSpinner size="sm" label="Syncing your data" />}
                </header>

                <div className="mb-6">
                  <StatsPanel stats={stats} />
                </div>

                <ContributionCalendar
                  days={calendarDays}
                  onToggle={handleToggle}
                  isLoading={isLoading}
                />
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-24 text-center">
      <span className="mb-3 text-3xl" aria-hidden="true">
        🌱
      </span>
      <h2 className="text-lg font-semibold text-ink">Create your first habit</h2>
      <p className="mt-1 max-w-xs text-sm text-ink-muted">
        Use the <strong>＋</strong> button in the sidebar to start tracking something you want to
        stay consistent with.
      </p>
    </div>
  );
}
