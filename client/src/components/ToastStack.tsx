import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  tone: 'info' | 'success' | 'warn' | 'error';
  title: string;
  body?: string;
}

interface Props {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export function ToastStack({ toasts, onDismiss }: Props) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((toast) => {
        const accent =
          toast.tone === 'error'
            ? 'border-l-red-500'
            : toast.tone === 'warn'
              ? 'border-l-amber-400'
              : toast.tone === 'success'
                ? 'border-l-emerald-400'
                : 'border-l-sky-400';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-lg border border-zinc-800 border-l-2 ${accent} bg-[#141418]/95 px-3.5 py-3 shadow-2xl backdrop-blur-md flex items-start gap-2.5`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            ) : toast.tone === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            ) : toast.tone === 'warn' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            ) : (
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-400" />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-zinc-100">{toast.title}</div>
              {toast.body && (
                <div className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{toast.body}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="p-0.5 text-zinc-500 hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
