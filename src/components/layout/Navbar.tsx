import { LayoutDashboard, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useCurrentDate } from '@/hooks/useCurrentDate';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/useToast';
import { logout } from '@/services/auth.service';
import { formatLongDate } from '@/utils/dateUtils';

export function Navbar() {
  const { profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const currentDate = useCurrentDate();

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Sesión cerrada correctamente.', 'success');
      void navigate('/login', { replace: true });
    } catch {
      showToast('No se pudo cerrar sesión. Inténtalo de nuevo.', 'error');
    }
  };

  const initials = (profile?.displayName ?? profile?.email ?? '?').slice(0, 1).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/80 px-6 backdrop-blur">
      <div className="flex items-center gap-2">
        <LayoutDashboard size={20} className="text-accent" aria-hidden="true" />
        <span className="text-sm font-semibold tracking-tight text-ink">Habit Tracker</span>
      </div>

      <div className="flex items-center gap-4">
        <span className="hidden text-sm text-ink-muted md:inline">
          {formatLongDate(currentDate)}
        </span>

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg border border-border p-2 text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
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
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}