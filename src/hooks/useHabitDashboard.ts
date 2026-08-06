import { useContext } from 'react';
import { HabitContext } from '@/contexts/HabitContext';

export function useHabitDashboard() {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error('useHabitDashboard must be used within a <HabitProvider>.');
  }
  return context;
}
