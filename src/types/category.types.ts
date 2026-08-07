import type { LucideIcon } from 'lucide-react';

/**
 * Categories are a static, code-defined catalog (not Firestore documents):
 * they're small in number, ship with the app, and don't need per-user
 * customization yet. See constants/categories.ts for the actual catalog —
 * this file only defines the shape.
 */
export interface Category {
  id: string;
  name: string;
  /** Icon representing the category itself (shown in filters, dropdowns). */
  icon: LucideIcon;
  /** Icon ids allowed for habits under this category — keys into ICON_MAP. */
  iconIds: string[];
}