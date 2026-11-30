import { useEffect } from 'react';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';

export function PanelHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="border-b border-gray-100 px-5 py-4">
      <h2 className="text-sm font-bold tracking-tight text-gray-900">{title}</h2>
      <p className="truncate text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-gray-700">{label}</label>
      {children}
      {error ? (
        <p className="mt-1 text-[11px] font-medium leading-4 text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-[11px] leading-4 text-gray-400">{hint}</p>
      )}
    </div>
  );
}

export const inputClass = (hasError: boolean) =>
  `w-full rounded-lg border bg-gray-50 px-3 text-sm text-gray-900 transition-colors placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
      : 'border-gray-200 focus:border-blue-300 focus:ring-blue-100'
  }`;

export const textareaClass = (hasError: boolean) => `${inputClass(hasError)} resize-none py-2 leading-5`;

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  busyLabel?: string;
  danger?: boolean;
  children?: React.ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  busyLabel,
  danger,
  children,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-md ${
              danger ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-red-200' : 'bg-gradient-to-br from-blue-600 to-indigo-600 shadow-blue-200'
            }`}
          >
            {danger ? (
              <AlertTriangle className="h-5 w-5 text-white" />
            ) : (
              <Trash2 className="h-5 w-5 text-white" />
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <h2 className="mt-4 text-base font-bold tracking-tight text-gray-900">{title}</h2>
        <p className="mt-1.5 text-sm leading-6 text-gray-500">{body}</p>
        {children}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busyLabel !== undefined}
            className="h-9 rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busyLabel !== undefined}
            className={`flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70 ${
              danger
                ? 'bg-gradient-to-r from-red-500 to-red-600'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600'
            }`}
          >
            {busyLabel !== undefined && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {busyLabel ?? confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
