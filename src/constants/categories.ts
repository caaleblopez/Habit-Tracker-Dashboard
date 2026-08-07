import {
  Heart, Dumbbell, Droplet, Pill,
  BookOpen, Laptop, PenLine,
  PersonStanding, Bike, Trophy,
  type LucideIcon,
} from 'lucide-react';
import type { Category } from '@/types';

/** Every icon a habit can use, keyed by a stable id stored in `habit.iconId`. */
export const ICON_MAP: Record<string, LucideIcon> = {
  heart: Heart,
  dumbbell: Dumbbell,
  droplet: Droplet,
  pill: Pill,
  book: BookOpen,
  laptop: Laptop,
  pen: PenLine,
  running: PersonStanding,
  bike: Bike,
  gym: Trophy,
};

export const CATEGORIES: Category[] = [
  { id: 'health', name: 'Salud', icon: Heart, iconIds: ['heart', 'dumbbell', 'droplet', 'pill'] },
  { id: 'study', name: 'Estudio', icon: BookOpen, iconIds: ['book', 'laptop', 'pen'] },
  { id: 'exercise', name: 'Ejercicio', icon: Dumbbell, iconIds: ['running', 'bike', 'gym'] },
];

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getIconById(id: string): LucideIcon {
  return ICON_MAP[id] ?? Heart;
}