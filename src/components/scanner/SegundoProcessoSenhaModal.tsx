import { AnimatePresence, motion } from 'motion/react';
import { Check, Eye, EyeOff, Loader2, X } from 'lucide-react';

interface SegundoProcessoSenhaModalProps {
  isOpen: boolean;
  senhaInput: string;
  showSenha: boolean;
  senhaError: string | null;
  isVerificando: boolean;
  onSenhaChange: (val: string) => void;
  onToggleShowSenha: () => void;
  onConfirm: () => void;
  onClose: () => void;
}

export function SegundoProcessoSenhaModal({
  isOpen,
  senhaInput,
  showSenha,
  senhaError,
  isVerificando,
  onSenhaChange,
  onToggleShowSenha,
  onConfirm,
  onClose,
}: SegundoProcessoSenhaModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/90 z-[110] flex items-center justify-center p-3 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            className="bg-zinc-950 border border-amber-500/50 rounded-2xl w-full max-w-sm p-4 space-y-3.5 shadow-2xl font-mono text-zinc-200"
          >
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                Abrir 2º Processo
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="text-zinc-500 hover:text-white p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-amber-950/25 border border-amber-500/30 rounded-xl p-3 text-center">
              <p className="text-amber-200 font-bold text-xs sm:text-sm">
                Você iniciará um segundo processo, tem certeza?
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-zinc-300 block text-center">
                Digite sua senha para continuar <span className="text-amber-400/80 font-normal normal-case">(Demo: austen123)</span>
              </label>
              <div className="relative">
                <input
                  type={showSenha ? 'text' : 'password'}
                  value={senhaInput}
                  onChange={(e) => onSenhaChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onConfirm();
                  }}
                  autoFocus
                  placeholder="Digite sua senha..."
                  className="w-full h-11 bg-zinc-900 border border-zinc-700 rounded-lg px-3 pr-10 text-sm font-mono text-white text-center focus:outline-none focus:border-amber-500 placeholder:text-zinc-600"
                />
                <button
                  type="button"
                  onClick={onToggleShowSenha}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {senhaError && (
                <p className="text-xs text-rose-400 font-bold bg-rose-950/40 p-2 rounded border border-rose-800/50 text-center">
                  {senhaError}
                </p>
              )}
            </div>

            <div className="flex gap-2 pt-1 border-t border-zinc-800/80">
              <button
                type="button"
                onClick={onClose}
                disabled={isVerificando}
                className="flex-1 h-10 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-bold uppercase rounded-lg transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isVerificando || !senhaInput.trim()}
                className="flex-1 h-10 bg-amber-600 hover:bg-amber-500 text-white text-xs font-black uppercase rounded-lg shadow-lg shadow-amber-950 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isVerificando ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Validando...</span>
                  </>
                ) : (
                  <>
                    <Check size={14} />
                    <span>Autorizar e Abrir</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
