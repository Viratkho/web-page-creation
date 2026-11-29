import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="w-full max-w-md rounded-xl border p-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--app-surface)',
          borderColor: 'var(--app-border)',
          color: 'var(--app-text)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                borderColor: 'var(--app-border)',
                backgroundColor: danger ? 'rgba(239, 68, 68, 0.12)' : 'var(--app-accent-soft)',
                color: danger ? 'var(--app-danger)' : 'var(--app-accent)',
              }}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <h3 id="confirm-dialog-title" className="text-sm font-semibold">
                {title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--app-text-muted)' }}>
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md p-1 transition-colors hover:opacity-80"
            style={{ color: 'var(--app-text-muted)' }}
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: 'var(--app-border)',
              backgroundColor: 'var(--app-surface-elevated)',
              color: 'var(--app-text)',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{
              backgroundColor: danger ? 'var(--app-danger)' : 'var(--app-accent)',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
