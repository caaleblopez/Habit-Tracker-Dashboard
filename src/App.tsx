import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth';
import { AuthProvider } from '@/contexts/AuthContext';
import { HabitProvider } from '@/contexts/HabitContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { DashboardPage, LoginPage, NotFoundPage, RegisterPage } from '@/pages';

/**
 * Provider order matters: Theme and Toast have no dependencies and sit
 * outermost. Auth must wrap everything that reads `useAuth`. HabitProvider
 * is scoped to the dashboard route only (not login/register) since habit
 * data is meaningless without a signed-in user — this also means its
 * Firestore listeners are only ever created once a user is authenticated.
 */
export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <HabitProvider>
                      <DashboardPage />
                    </HabitProvider>
                  </ProtectedRoute>
                }
              />
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
