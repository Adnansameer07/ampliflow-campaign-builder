import { useState } from 'react';
import { Rocket, X, Loader2 } from 'lucide-react';

interface LaunchDialogProps {
  open: boolean;
  stepCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LaunchDialog({ open, stepCount, onCancel, onConfirm }: LaunchDialogProps) {
  const [launching, setLaunching] = useState(false);

  if (!open) return null;

  const confirm = () => {
    setLaunching(true);
    window.setTimeout(() => {
      setLaunching(false);
      onConfirm();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Launch campaign"
    >
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-md shadow-blue-200">
            <Rocket className="h-5 w-5 text-white" />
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
        <h2 className="mt-4 text-base font-bold tracking-tight text-gray-900">Launch campaign?</h2>
        <p className="mt-1.5 text-sm leading-6 text-gray-500">
          Your {stepCount}-step workflow will start running in <strong className="font-semibold text-gray-700">simulation mode</strong>.
          No real invitations or messages will be sent — this is a demo environment.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={launching}
            className="h-9 rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={launching}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70"
          >
            {launching ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Launching…
              </>
            ) : (
              <>
                <Rocket className="h-3.5 w-3.5" /> Launch
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
