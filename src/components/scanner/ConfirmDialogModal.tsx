import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import type { ConfirmDialogAction } from '../../types/scanner';

interface ConfirmDialogModalProps {
  confirmDialogAction: ConfirmDialogAction | null;
  isBusy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialogModal({
  confirmDialogAction,
  isBusy,
  onCancel,
  onConfirm,
}: ConfirmDialogModalProps) {
  return (
    <AnimatePresence>
      {confirmDialogAction && (
        <div className="fixed inset-0 bg-black/85 z-[130] flex items-center justify-center p-4 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 15 }}
            className={`bg-zinc-950 border-2 ${
              confirmDialogAction.btnColor?.includes('rose') ||
              confirmDialogAction.btnColor?.includes('red')
                ? 'border-rose-500/70'
                : 'border-amber-500/70'
            } rounded-2xl w-full max-w-md p-5 sm:p-6 shadow-2xl space-y-4 text-center font-mono`}
          >
            <div
              className={`w-14 h-14 mx-auto rounded-full ${
                confirmDialogAction.btnColor?.includes('rose') ||
                confirmDialogAction.btnColor?.includes('red')
                  ? 'bg-rose-500/10 border-2 border-rose-500/40 text-rose-400'
                  : 'bg-amber-500/10 border-2 border-amber-500/40 text-amber-400'
              } flex items-center justify-center`}
            >
              <AlertTriangle size={30} />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider">
                {confirmDialogAction.title}
              </h3>
              <p className="text-sm sm:text-base text-zinc-100 font-bold leading-snug">
                {confirmDialogAction.message}
              </p>
              {confirmDialogAction.subMessage && (
                <p className="text-xs text-zinc-400 font-medium leading-relaxed bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800">
                  {confirmDialogAction.subMessage}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="h-11 sm:h-12 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white font-bold text-xs uppercase rounded-xl border border-zinc-700 transition-all cursor-pointer"
              >
                {confirmDialogAction.cancelLabel || 'Voltar / Não'}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isBusy}
                className={`h-11 sm:h-12 ${confirmDialogAction.btnColor} text-white font-black text-xs uppercase rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer`}
              >
                {isBusy ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                <span>{confirmDialogAction.confirmLabel}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
