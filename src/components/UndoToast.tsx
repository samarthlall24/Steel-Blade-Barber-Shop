import React from 'react';
import { RotateCcw, X } from 'lucide-react';

export interface ToastNotice {
  id: number;
  message: string;
  canUndo: boolean;
}

interface UndoToastProps {
  toast: ToastNotice | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({ toast, onUndo, onDismiss }: UndoToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-[440px]"
    >
      <div
        key={toast.id}
        className="toast-enter relative overflow-hidden rounded-sm bg-[#181A1E] border border-[#C89B54]/60 shadow-[0_18px_40px_rgba(0,0,0,0.65)] px-4 py-3.5 flex items-center justify-between gap-3"
      >
        <p className="text-sm text-[#F3F1EC] truncate">{toast.message}</p>

        <div className="flex items-center gap-2 shrink-0">
          {toast.canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="spring-press brass-surface inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="spring-press inline-flex items-center justify-center w-7 h-7 rounded-sm text-[#938F87] hover:text-[#F3F1EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Animated progress sweep */}
        <span
          aria-hidden="true"
          className="toast-progress-bar absolute bottom-0 left-0 right-0 h-[2px] bg-[#C89B54]"
        />
      </div>
    </div>
  );
}
