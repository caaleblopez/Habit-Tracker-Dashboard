export interface HabitColor {
  id: string;
  label: string;
  hex: string;
}

export const HABIT_COLORS: HabitColor[] = [
  { id: 'indigo', label: 'Indigo', hex: '#4F46E5' },
  { id: 'sky', label: 'Sky', hex: '#0284C7' },
  { id: 'emerald', label: 'Emerald', hex: '#059669' },
  { id: 'amber', label: 'Amber', hex: '#D97706' },
  { id: 'rose', label: 'Rose', hex: '#E11D48' },
  { id: 'violet', label: 'Violet', hex: '#7C3AED' },
  { id: 'pink', label: 'Pink', hex: '#DB2777' },
  { id: 'teal', label: 'Teal', hex: '#0D9488' },
];

export const DEFAULT_HABIT_COLOR = HABIT_COLORS[0].hex;