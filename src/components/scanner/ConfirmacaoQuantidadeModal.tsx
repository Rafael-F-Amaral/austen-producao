import { AnimatePresence, motion } from 'motion/react';
import { Edit3, Loader2, RefreshCw, Save, ShieldAlert, X, XCircle } from 'lucide-react';
import { calcularHoraExtraAutomatica } from '../../domain/horaExtra';
import type { SessaoTrabalhoRow } from '../../types/database';
import type { ConfirmDialogAction, LadoProducao } from '../../types/scanner';

interface ConfirmacaoQuantidadeModalProps {
  isOpen: boolean;
  activeSession: SessaoTrabalhoRow | null;
  prodConforme: number | '';
  retrabalhoProprio: number | '';
  retrabalhoTerceiro: number | '';
  refugo: number | '';
  cenarioBLote: string;
  cenarioBLado: LadoProducao;
  cenarioBHorarioTermino: string;
  cenarioBObservacao: string;
  isSaving: boolean;
  onClose: () => void;
  onAjustarQuantidades: () => void;
  onSelectAction: (action: ConfirmDialogAction) => void;
}

export function ConfirmacaoQuantidadeModal({
  isOpen,
  activeSession,
  prodConforme,
  retrabalhoProprio,
  retrabalhoTerceiro,
  refugo,
  cenarioBLote,
  cenarioBLado,
  cenarioBHorarioTermino,
  cenarioBObservacao,
  isSaving,
  onClose,
  onAjustarQuantidades,
  onSelectAction,
}: ConfirmacaoQuantidadeModalProps) {
  const isHoraExtra =
    activeSession?.hora_extra === 's' ||
    calcularHoraExtraAutomatica(
      new Date().toISOString().split('T')[0],
      cenarioBHorarioTermino || new Date().toTimeString().slice(0, 5)
    ) === 's';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/85 z-[100] flex items-start sm:items-center justify-center p-2.5 pt-3 sm:p-4 backdrop-blur-md overflow-hidden">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-xl p-3.5 sm:p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[96vh] my-auto"
          >
            <div className="flex justify-between items-center mb-3.5 pb-2.5 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <ShieldAlert size={20} />
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-white font-mono uppercase tracking-wider">
                  Confirmação de quantidade
                </h3>
              </div>
              <button
                onClick={onClose}
                className="text-zinc-400 hover:text-white p-1.5 sm:p-2 rounded-lg bg-zinc-900 border border-zinc-800"
                title="Fechar / Voltar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 mb-3.5 font-mono">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                <div className="bg-emerald-950/30 border-2 border-emerald-500/50 rounded-xl p-2.5 sm:p-3 text-center">
                  <span className="text-emerald-400 text-[11px] sm:text-xs font-black uppercase tracking-wider block mb-0.5">
                    Conforme
                  </span>
                  <span className="text-xl sm:text-2xl md:text-3xl font-black font-mono text-emerald-300">
                    {prodConforme || '0'}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-emerald-500 font-bold block mt-0.5">
                    peças
                  </span>
                </div>

                <div className="bg-amber-950/30 border-2 border-amber-500/50 rounded-xl p-2.5 sm:p-3 text-center">
                  <span className="text-amber-400 text-[11px] sm:text-xs font-black uppercase tracking-wider block mb-0.5">
                    Ret. Próprio
                  </span>
                  <span className="text-xl sm:text-2xl md:text-3xl font-black font-mono text-amber-300">
                    {retrabalhoProprio || '0'}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-amber-500 font-bold block mt-0.5">
                    unidades
                  </span>
                </div>

                <div className="bg-amber-950/30 border-2 border-amber-500/50 rounded-xl p-2.5 sm:p-3 text-center">
                  <span className="text-amber-400 text-[11px] sm:text-xs font-black uppercase tracking-wider block mb-0.5">
                    Ret. Terceiros
                  </span>
                  <span className="text-xl sm:text-2xl md:text-3xl font-black font-mono text-amber-300">
                    {retrabalhoTerceiro || '0'}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-amber-500 font-bold block mt-0.5">
                    unidades
                  </span>
                </div>

                <div className="bg-rose-950/30 border-2 border-rose-500/50 rounded-xl p-2.5 sm:p-3 text-center">
                  <span className="text-rose-400 text-[11px] sm:text-xs font-black uppercase tracking-wider block mb-0.5">
                    Refugo
                  </span>
                  <span className="text-xl sm:text-2xl md:text-3xl font-black font-mono text-rose-300">
                    {refugo || '0'}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-rose-500 font-bold block mt-0.5">
                    unidades
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                <div className="bg-zinc-900/40 p-2 sm:p-2.5 rounded-lg border border-zinc-800 text-xs flex flex-col justify-center">
                  <span className="text-zinc-500 font-bold uppercase text-[9px] sm:text-[10px]">
                    Lote / Lado:
                  </span>
                  <span className="text-emerald-400 font-black text-xs sm:text-sm uppercase truncate">
                    {cenarioBLote?.trim() || activeSession?.lote || '-'} ({cenarioBLado || '-'})
                  </span>
                </div>
                <div className="bg-zinc-900/40 p-2 sm:p-2.5 rounded-lg border border-zinc-800 text-xs flex flex-col justify-center">
                  <span className="text-zinc-500 font-bold uppercase text-[9px] sm:text-[10px]">
                    Término:
                  </span>
                  <span className="text-emerald-400 font-black text-xs sm:text-sm truncate">
                    {cenarioBHorarioTermino || 'AGORA'}
                  </span>
                </div>
                <div className="bg-zinc-900/40 p-2 sm:p-2.5 rounded-lg border border-zinc-800 text-xs flex flex-col justify-center">
                  <span className="text-zinc-500 font-bold uppercase text-[9px] sm:text-[10px]">
                    Hora Extra:
                  </span>
                  <span
                    className={`font-black text-xs sm:text-sm uppercase truncate ${
                      isHoraExtra ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {isHoraExtra ? 'SIM (S)' : 'NÃO (N)'}
                  </span>
                </div>
              </div>

              {cenarioBObservacao && (
                <div className="bg-zinc-900/40 p-2 sm:p-2.5 rounded-lg border border-zinc-800 text-xs">
                  <span className="text-zinc-500 font-bold uppercase block text-[9px] mb-0.5">
                    Observação:
                  </span>
                  <span className="text-zinc-300 italic text-xs">{cenarioBObservacao}</span>
                </div>
              )}
            </div>

            <div className="space-y-2 sm:space-y-3 font-mono">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() =>
                    onSelectAction({
                      action: 'salvar',
                      title: 'Tem certeza?',
                      message: `Deseja salvar a produção na máquina ${activeSession?.num_maquina}?`,
                      subMessage: `Serão gravadas ${
                        prodConforme || 0
                      } peças conformes. O ciclo atual será concluído e a máquina continuará aberta para o próximo ciclo de produção.`,
                      confirmLabel: 'Sim, Salvar Produção',
                      btnColor: 'bg-emerald-600 hover:bg-emerald-500',
                    })
                  }
                  disabled={isSaving}
                  className="h-11 sm:h-12 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-xs sm:text-sm font-black uppercase rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                  Salvar Produção
                </button>

                <button
                  onClick={() =>
                    onSelectAction({
                      action: 'mudar_processo',
                      title: 'Tem certeza?',
                      message: `Deseja salvar e MUDAR DE PROCESSO na máquina ${activeSession?.num_maquina}?`,
                      subMessage: `O apontamento atual de ${
                        prodConforme || 0
                      } peças será salvo e o sistema abrirá o formulário para selecionar a nova operação.`,
                      confirmLabel: 'Sim, Mudar Processo',
                      btnColor: 'bg-blue-600 hover:bg-blue-500',
                    })
                  }
                  disabled={isSaving}
                  className="h-11 sm:h-12 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs sm:text-sm font-black uppercase rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw size={16} />
                  Mudar Processo
                </button>

                <button
                  onClick={() =>
                    onSelectAction({
                      action: 'encerrar_maquina',
                      title: 'Tem certeza?',
                      message: `Deseja salvar o apontamento e ENCERRAR A MÁQUINA ${activeSession?.num_maquina}?`,
                      subMessage: `O apontamento de ${
                        prodConforme || 0
                      } peças será finalizado e a sessão da máquina será encerrada no sistema (máquina liberada).`,
                      confirmLabel: 'Sim, Encerrar Máquina',
                      btnColor: 'bg-rose-600 hover:bg-rose-500',
                    })
                  }
                  disabled={isSaving}
                  className="h-11 sm:h-12 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white text-xs sm:text-sm font-black uppercase rounded-xl shadow-lg shadow-rose-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <XCircle size={16} />
                  Encerrar Máquina
                </button>
              </div>

              <button
                type="button"
                onClick={onAjustarQuantidades}
                className="w-full h-11 sm:h-12 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-white text-xs sm:text-sm font-black uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Edit3 size={16} />
                Corrigir / Ajustar Quantidades
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
