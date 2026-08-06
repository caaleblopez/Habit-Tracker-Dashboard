/** Aggregated numbers shown by <StatsPanel /> and the dashboard cards. */
export interface HabitStats {
  currentStreak: number;
  longestStreak: number;
  totalCompletedDays: number;
  monthlyCompletionRate: number; // 0-100, rounded to 1 decimal
  monthlyCompletedDays: number;
  monthlyTotalDays: number;
}
