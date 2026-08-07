import { useMemo, useState, type FormEvent } from 'react';
import { CATEGORIES, getIconById } from '@/constants/categories';
import { HABIT_COLORS, DEFAULT_HABIT_COLOR } from '@/constants/colors';
import type { NewHabit } from '@/types';

interface HabitFormProps {
  initialValues?: NewHabit; // presence = edit mode
  onSubmit: (input: NewHabit) => Promise<void>;
  onDone: () => void;
}

const DESCRIPTION_MAX = 140;

/**
 * Single form for both creating and editing a habit. Edit mode is driven
 * entirely by `initialValues` — same fields, same validation, same
 * submit shape (NewHabit) — so the parent decides whether that payload
 * goes to createHabit or updateHabit, and this component never needs to
 * know which.
 */
export function HabitForm({ initialValues, onSubmit, onDone }: HabitFormProps) {
  const isEditMode = Boolean(initialValues);

  const [name, setName] = useState(initialValues?.name ?? '');
  const [categoryId, setCategoryId] = useState(initialValues?.categoryId ?? CATEGORIES[0].id);
  const [iconId, setIconId] = useState(initialValues?.iconId ?? CATEGORIES[0].iconIds[0]);
  const [color, setColor] = useState(initialValues?.color ?? DEFAULT_HABIT_COLOR);
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeCategory = useMemo(
    () => CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0],
    [categoryId],
  );

  const handleCategoryChange = (nextCategoryId: string) => {
    setCategoryId(nextCategoryId);
    const nextCategory = CATEGORIES.find((c) => c.id === nextCategoryId);
    // Only reset the icon if the current one doesn't belong to the new
    // category — this keeps an already-valid icon selected when editing
    // instead of always jumping to the category's first icon.
    if (!nextCategory?.iconIds.includes(iconId)) {
      setIconId(nextCategory?.iconIds[0] ?? '');
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !iconId) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        categoryId,
        iconId,
        color,
        description: description.trim(),
      });
      onDone();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-5">
      <div>
        <label htmlFor="habit-name" className="mb-1 block text-sm font-medium text-ink">
          Nombre del hábito
        </label>
        <input
          id="habit-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ej. Leer 20 minutos"
          maxLength={60}
          required
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent"
        />
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-ink">Categoría</span>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const CategoryIcon = category.icon;
            const isActive = category.id === categoryId;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryChange(category.id)}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                  isActive
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border text-ink-muted hover:bg-surface-sunken'
                }`}
                aria-pressed={isActive}
              >
                <CategoryIcon size={16} aria-hidden="true" />
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-ink">Icono</span>
        <div className="flex flex-wrap gap-2">
          {activeCategory.iconIds.map((id) => {
            const Icon = getIconById(id);
            const isActive = id === iconId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setIconId(id)}
                className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                  isActive
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border text-ink-muted hover:bg-surface-sunken'
                }`}
                aria-pressed={isActive}
                aria-label={`Usar icono ${id}`}
              >
                <Icon size={18} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-ink">Color</span>
        <div className="flex flex-wrap gap-2">
          {HABIT_COLORS.map((swatch) => (
            <button
              key={swatch.id}
              type="button"
              onClick={() => setColor(swatch.hex)}
              className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-surface-raised transition-all ${
                color === swatch.hex ? 'ring-2 ring-ink' : 'hover:scale-105'
              }`}
              style={{ backgroundColor: swatch.hex }}
              aria-pressed={color === swatch.hex}
              aria-label={`Color ${swatch.label}`}
            />
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="habit-description" className="mb-1 block text-sm font-medium text-ink">
          Descripción <span className="text-ink-faint">(opcional)</span>
        </label>
        <textarea
          id="habit-description"
          value={description}
          onChange={(event) => setDescription(event.target.value.slice(0, DESCRIPTION_MAX))}
          rows={2}
          placeholder="Ej. Antes de dormir, 20 minutos sin pantallas"
          className="w-full resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent"
        />
        <span className="mt-1 block text-right text-xs text-ink-faint">
          {description.length}/{DESCRIPTION_MAX}
        </span>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !name.trim()}
        className="mt-1 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? 'Guardando…' : isEditMode ? 'Guardar cambios' : 'Crear hábito'}
      </button>
    </form>
  );
}