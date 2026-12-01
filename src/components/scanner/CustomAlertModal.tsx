import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import type { CustomAlertState } from '../../types/scanner';

interface CustomAlertModalProps {
  customAlert: CustomAlertState | null;
  onClose: () => void;
}

export function CustomAlertModal({ customAlert, onClose }: CustomAlertModalProps) {
  return (
    <AnimatePresence>
      {customAlert && customAlert.show && (
        <div className="fixed inset-0 bg-black/75 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className={`bg-zinc-950 border rounded-xl w-full max-w-sm p-6 space-y-4 shadow-2xl text-center ${
              customAlert.type === 'info'
                ? 'border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.25)]'
                : 'border-zinc-800'
            }`}
          >
            <div className="flex flex-col items-center justify-center gap-3">
              {customAlert.type === 'info' && (
                <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/30 rounded-full flex items-center justify-center text-blue-400">
                  <CheckCircle2 size={28} />
                </div>
              )}
              {customAlert.type === 'success' && (
                <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-400">
                  <CheckCircle2 size={28} />
                </div>
              )}
              {customAlert.type === 'warning' && (
                <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-full flex items-center justify-center text-amber-400">
                  <AlertCircle size={28} />
                </div>
              )}
              {customAlert.type === 'error' && (
                <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/30 rounded-full flex items-center justify-center text-rose-400">
                  <XCircle size={28} />
                </div>
              )}

              <h4
                className={`font-mono text-lg uppercase tracking-widest font-black ${
                  customAlert.type === 'info'
                    ? 'text-blue-400'
                    : customAlert.type === 'success'
                      ? 'text-emerald-400'
                      : customAlert.type === 'warning'
                        ? 'text-amber-400'
                        : 'text-rose-400'
                }`}
              >
                {customAlert.title ||
                  (customAlert.type === 'info'
                    ? 'PROCESSO FINALIZADO'
                    : customAlert.type === 'success'
                      ? 'SUCESSO REALIZADO'
                      : customAlert.type === 'warning'
                        ? 'AVISO / ATENÇÃO'
                        : 'FALHA REJEITADA')}
              </h4>

              <p
                className={`font-mono text-lg leading-relaxed uppercase ${
                  customAlert.type === 'info' ? 'text-blue-300 font-bold' : 'text-zinc-300'
                }`}
              >
                {customAlert.message}
              </p>
            </div>

            <button
              onClick={onClose}
              className={`w-full py-2.5 border rounded text-lg font-mono font-bold uppercase tracking-widest transition-colors cursor-pointer ${
                customAlert.type === 'info'
                  ? 'bg-blue-600 hover:bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-600/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-300 hover:text-white'
              }`}
            >
              Ok, Entendido
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
