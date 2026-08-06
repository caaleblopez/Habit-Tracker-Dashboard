import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/useToast';
import { logout } from '@/services/auth.service';

export function Navbar() {
  const { profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Signed out successfully.', 'success');
      void navigate('/login', { replace: true });
    } catch {
      showToast('Could not sign out. Please try again.', 'error');
    }
  };

  const initials = (profile?.displayName ?? profile?.email ?? '?').slice(0, 1).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/80 px-6 backdrop-blur">
      <div className="flex items-center gap-2">
        <span className="text-lg" aria-hidden="true">
          📊
        </span>
        <span className="text-sm font-semibold tracking-tight text-ink">Habit Tracker</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg border border-border p-2 text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
            {initials}
          </span>
          <span className="hidden text-sm text-ink-muted sm:inline">
            {profile?.displayName ?? profile?.email}
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
