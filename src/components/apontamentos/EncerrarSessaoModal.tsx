import { AnimatePresence, motion } from 'motion/react';
import { Clock, Loader2, PowerOff, X, Zap } from 'lucide-react';
import { ajustarHorarioMinutos, formatarHorario24h } from '../../domain/tempoProducao';

interface EncerrarSessaoModalProps {
  isOpen: boolean;
  maquina: string;
  horarioTermino: string;
  isLoading: boolean;
  onHorarioChange: (val: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function EncerrarSessaoModal({
  isOpen,
  maquina,
  horarioTermino,
  isLoading,
  onHorarioChange,
  onClose,
  onConfirm,
}: EncerrarSessaoModalProps) {
  const definirHorarioAgora = () => {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    onHorarioChange(`${hh}:${mm}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-md bg-[#0f1319] border border-zinc-700 rounded-2xl shadow-2xl p-6 z-10 space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  <PowerOff size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
                    Finalizar Sessão
                  </h3>
                  <span className="text-xs text-zinc-400 font-mono">Máquina {maquina}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 bg-zinc-950/80 p-4 rounded-xl border border-zinc-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock size={14} className="text-amber-400" />
                  Horário de Término Efetivo:
                </label>
                <span className="text-[10px] font-mono font-bold text-amber-400 uppercase bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/40">
                  Padrão 24h (HH:MM)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={5}
                    value={horarioTermino}
                    onChange={(e) => {
                      const formatado = formatarHorario24h(e.target.value, horarioTermino);
                      onHorarioChange(formatado);
                    }}
                    placeholder="HH:MM"
                    className="w-full bg-zinc-950 border-2 border-zinc-700 focus:border-amber-500 rounded-xl px-4 py-2.5 text-3xl font-mono font-black text-amber-300 tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all text-center placeholder-zinc-700"
                  />
                </div>

                <button
                  type="button"
                  onClick={definirHorarioAgora}
                  className="h-13 px-3.5 bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/30 text-amber-400 font-mono font-black text-xs uppercase rounded-xl border border-amber-500/40 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer shrink-0"
                >
                  <Zap size={14} className="text-amber-400 fill-amber-400" />
                  <span>Agora</span>
                </button>
              </div>

              <div className="space-y-2 pt-1">
                <div className="grid grid-cols-4 gap-1.5 font-mono text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => onHorarioChange(ajustarHorarioMinutos(horarioTermino, -60))}
                    className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800"
                  >
                    -1h
                  </button>
                  <button
                    type="button"
                    onClick={() => onHorarioChange(ajustarHorarioMinutos(horarioTermino, -5))}
                    className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800"
                  >
                    -5m
                  </button>
                  <button
                    type="button"
                    onClick={() => onHorarioChange(ajustarHorarioMinutos(horarioTermino, 5))}
                    className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800"
                  >
                    +5m
                  </button>
                  <button
                    type="button"
                    onClick={() => onHorarioChange(ajustarHorarioMinutos(horarioTermino, 60))}
                    className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800"
                  >
                    +1h
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
                  {['07:00', '12:00', '17:00', '18:00'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onHorarioChange(preset)}
                      className={`py-1.5 px-2 rounded-lg font-bold border transition-all cursor-pointer ${
                        horarioTermino === preset
                          ? 'bg-amber-500 text-black border-amber-400 shadow-md font-black'
                          : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className="flex-1 py-2.5 px-4 bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-black uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <PowerOff size={14} />
                )}
                <span>Confirmar</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
