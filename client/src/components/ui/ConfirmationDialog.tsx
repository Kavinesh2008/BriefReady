import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';

export interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'danger';
  isConfirming?: boolean;
}

export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  isConfirming = false,
}: ConfirmationDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose} disabled={isConfirming}>
            {cancelLabel}
          </SecondaryButton>
          {variant === 'danger' ? (
            <SecondaryButton
              size="sm"
              variant="danger"
              isLoading={isConfirming}
              onClick={onConfirm}
            >
              {confirmLabel}
            </SecondaryButton>
          ) : (
            <PrimaryButton size="sm" isLoading={isConfirming} onClick={onConfirm}>
              {confirmLabel}
            </PrimaryButton>
          )}
        </>
      }
    >
      <div className="flex items-start gap-3">
        {variant === 'danger' && (
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-missing-100 text-missing-600">
            <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
        )}
        <p className="text-sm leading-relaxed text-text-secondary">{description}</p>
      </div>
    </Modal>
  );
}
