import { Modal } from '@/components/ui/Modal';

interface DeleteHabitModalProps {
  isOpen: boolean;
  habitName: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteHabitModal({
  isOpen,
  habitName,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteHabitModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Eliminar hábito">
      <p className="text-sm text-ink-muted">
        ¿Seguro que quieres eliminar <strong className="text-ink">"{habitName}"</strong>? Esta
        acción no se puede deshacer.
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-sunken"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isDeleting}
          className="rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isDeleting ? 'Eliminando…' : 'Eliminar'}
        </button>
      </div>
    </Modal>
  );
}