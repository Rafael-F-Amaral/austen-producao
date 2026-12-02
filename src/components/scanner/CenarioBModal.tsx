import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ChevronLeft,
  Clock,
  FileText,
  Layers,
  Loader2,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { formatarHora } from '../../domain/tempoProducao';
import type { SessaoTrabalhoRow } from '../../types/database';
import type { CenarioBWindow, LadoProducao, OperacaoItem } from '../../types/scanner';
import CustomTimePick from '../CustomTimePick';
import { SegundoProcessoView } from './SegundoProcessoView';

interface CenarioBModalProps {
  activeSession: SessaoTrabalhoRow | null;
  isSegundoProcessoAtivo: boolean;
  processoAbaAtiva: 'primeiro' | 'segundo';
  setProcessoAbaAtiva: (tab: 'primeiro' | 'segundo') => void;
  onAbrirSegundoProcesso: () => void;
  segundoProcProps: {
    segundoProcHoraInicio: string;
    segundoProcOperacao: string;
    setSegundoProcOperacao: (val: string) => void;
    segundoProcSearchOperacao: string;
    setSegundoProcSearchOperacao: (val: string) => void;
    showSegundoProcOperacaoDropdown: boolean;
    setShowSegundoProcOperacaoDropdown: (val: boolean) => void;
    filteredSegundoProcOps: OperacaoItem[];
    segundoProcLote: string;
    setSegundoProcLote: (val: string) => void;
    segundoProcLado: LadoProducao;
    setSegundoProcLado: (val: LadoProducao) => void;
    segundoProcConforme: number | '';
    setSegundoProcConforme: (val: number | '') => void;
    showSegundoProcQualidade: boolean;
    setShowSegundoProcQualidade: (val: boolean) => void;
    segundoProcRetProprio: number | '';
    setSegundoProcRetProprio: (val: number | '') => void;
    segundoProcRetTerceiro: number | '';
    setSegundoProcRetTerceiro: (val: number | '') => void;
    segundoProcRefugo: number | '';
    setSegundoProcRefugo: (val: number | '') => void;
    isSavingSegundoProcesso: boolean;
    onFinalizar: () => void;
    onCancelar: () => void;
  };
  showQualidadeForm: boolean;
  setShowQualidadeForm: (val: boolean) => void;
  showManutencaoForm: boolean;
  setShowManutencaoForm: (val: boolean) => void;
  manutencaoDesc: string;
  setManutencaoDesc: (val: string) => void;
  qualidadeRefugo: number;
  setQualidadeRefugo: (val: number) => void;
  prodConforme: number | '';
  setProdConforme: (val: number | '') => void;
  retrabalhoProprio: number | '';
  setRetrabalhoProprio: (val: number | '') => void;
  retrabalhoTerceiro: number | '';
  setRetrabalhoTerceiro: (val: number | '') => void;
  refugo: number | '';
  setRefugo: (val: number | '') => void;
  cenarioBLote: string;
  setCenarioBLote: (val: string) => void;
  cenarioBLado: LadoProducao;
  setCenarioBLado: (val: LadoProducao) => void;
  cenarioBHorarioTermino: string;
  setCenarioBHorarioTermino: (val: string) => void;
  cenarioBObservacao: string;
  setCenarioBObservacao: (val: string) => void;
  showObservacaoInput: boolean;
  setShowObservacaoInput: (val: boolean) => void;
  activeWindow: CenarioBWindow;
  setActiveWindow: (win: CenarioBWindow) => void;
  isSaving: boolean;
  onSalvarQualidade: () => void;
  onConfirmarManutencao: () => void;
  onRevisarESalvar: () => void;
  onClose: () => void;
}

export function CenarioBModal({
  activeSession,
  isSegundoProcessoAtivo,
  processoAbaAtiva,
  setProcessoAbaAtiva,
  onAbrirSegundoProcesso,
  segundoProcProps,
  showQualidadeForm,
  setShowQualidadeForm,
  showManutencaoForm,
  setShowManutencaoForm,
  manutencaoDesc,
  setManutencaoDesc,
  qualidadeRefugo,
  setQualidadeRefugo,
  prodConforme,
  setProdConforme,
  retrabalhoProprio,
  setRetrabalhoProprio,
  retrabalhoTerceiro,
  setRetrabalhoTerceiro,
  refugo,
  setRefugo,
  cenarioBLote,
  setCenarioBLote,
  cenarioBLado,
  setCenarioBLado,
  cenarioBHorarioTermino,
  setCenarioBHorarioTermino,
  cenarioBObservacao,
  setCenarioBObservacao,
  showObservacaoInput,
  setShowObservacaoInput,
  activeWindow,
  setActiveWindow,
  isSaving,
  onSalvarQualidade,
  onConfirmarManutencao,
  onRevisarESalvar,
  onClose,
}: CenarioBModalProps) {
  return (
    <AnimatePresence>
      {activeSession && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-start sm:items-center justify-center p-2 pt-2.5 sm:p-4 backdrop-blur-sm overflow-hidden">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="bg-zinc-950 border border-white/25 rounded-2xl w-full max-w-md p-2.5 sm:p-4 space-y-2 sm:space-y-2.5 shadow-2xl mx-auto my-auto max-h-[98vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => {
                if (isSegundoProcessoAtivo) {
                  setProcessoAbaAtiva(processoAbaAtiva === 'segundo' ? 'primeiro' : 'segundo');
                } else {
                  onAbrirSegundoProcesso();
                }
              }}
              className={`w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-mono font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 select-none cursor-pointer shadow-lg active:scale-[0.98] ${
                isSegundoProcessoAtivo
                  ? processoAbaAtiva === 'segundo'
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950 border border-amber-400'
                    : 'bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border border-amber-600/50'
                  : 'bg-zinc-900/90 hover:bg-zinc-800 text-amber-400 hover:text-amber-300 border-2 border-amber-500/60 hover:border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
              }`}
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <span>
                {isSegundoProcessoAtivo
                  ? processoAbaAtiva === 'segundo'
                    ? '2º PROCESSO ATIVO (CLIQUE P/ VER 1º PROC)'
                    : '2º PROCESSO EM ANDAMENTO (CLIQUE P/ ABRIR)'
                  : 'SEGUNDO PROCESSO'}
              </span>
            </button>

            {processoAbaAtiva === 'segundo' ? (
              <SegundoProcessoView
                activeSession={activeSession}
                {...segundoProcProps}
                onClose={onClose}
              />
            ) : (
              <>
                {isSegundoProcessoAtivo && (
                  <div className="bg-amber-950/40 border border-amber-500/50 rounded-xl p-2.5 flex items-center justify-between text-xs font-mono text-amber-200">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={15} className="text-amber-400 shrink-0" />
                      <span className="text-[11px]">
                        1º Processo <strong>PAUSADO</strong> temporariamente.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProcessoAbaAtiva('segundo')}
                      className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-white font-black uppercase text-[10px] rounded transition-all cursor-pointer"
                    >
                      Ver 2º Processo
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 bg-zinc-900/50 p-2.5 rounded-xl border border-white/15 font-mono text-zinc-300">
                  <div className="flex justify-between items-center border-b border-white/10 pb-1.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                          MÁQ
                        </span>
                        <span className="text-xl font-black text-emerald-400 font-mono leading-none">
                          {activeSession.num_maquina}
                        </span>
                      </div>
                      <div className="h-3.5 w-px bg-zinc-700 shrink-0" />
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                          OP:
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white uppercase truncate max-w-[150px] sm:max-w-[200px]">
                          {activeSession.operadora_nome}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={onClose}
                      className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer shrink-0 ml-1"
                      title="Fechar"
                    >
                      <XCircle size={20} />
                    </button>
                  </div>

                  <div className="bg-zinc-950/70 px-2 py-1 rounded-lg border border-zinc-800/80 flex items-center gap-1.5 min-w-0">
                    <span className="text-[9px] text-zinc-500 uppercase font-black tracking-wider shrink-0">
                      Op:
                    </span>
                    <p className="text-xs font-black text-white tracking-wide truncate">
                      {activeSession.operacao_nome}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    <div className="bg-zinc-950/40 p-1.5 rounded-lg border border-zinc-800/60">
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">
                        Lote / Lado
                      </span>
                      <strong className="text-zinc-200 font-bold text-[11px] block truncate">
                        {cenarioBLote?.trim() || activeSession.lote} (
                        {cenarioBLado || activeSession.lado})
                      </strong>
                    </div>
                    <div className="bg-zinc-950/40 p-1.5 rounded-lg border border-zinc-800/60">
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">
                        Tipo / HE
                      </span>
                      <strong className="text-zinc-200 font-bold text-[11px] block truncate">
                        {activeSession.tipo_maquina} (
                        {activeSession.hora_extra === 's' ? 'Sim' : 'Não'})
                      </strong>
                    </div>
                    <div className="bg-zinc-950/40 p-1.5 rounded-lg border border-zinc-800/60">
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">
                        Início
                      </span>
                      <div className="text-zinc-200 font-bold flex items-center gap-1 text-[11px]">
                        <Clock size={11} className="text-[#22D3EE] shrink-0" />
                        <span>{formatarHora(activeSession.horario_inicio)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {showQualidadeForm ? (
                  <div className="space-y-4 font-mono text-lg">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-zinc-400 font-bold block">Retrabalho Próprio</label>
                        <input
                          type="number"
                          min="0"
                          value={retrabalhoProprio}
                          onChange={(e) => setRetrabalhoProprio(Number(e.target.value))}
                          className="w-full h-12 md:h-10 bg-zinc-900 border border-zinc-800 text-white rounded px-3 focus:outline-none focus:border-[#22D3EE] text-center"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-zinc-400 font-bold block">
                          Retrabalho Terceiro
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={retrabalhoTerceiro}
                          onChange={(e) => setRetrabalhoTerceiro(Number(e.target.value))}
                          className="w-full h-12 md:h-10 bg-zinc-900 border border-zinc-800 text-white rounded px-3 focus:outline-none focus:border-[#22D3EE] text-center"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-rose-400 font-bold block">Peças Refugadas</label>
                        <input
                          type="number"
                          min="0"
                          value={qualidadeRefugo}
                          onChange={(e) => setQualidadeRefugo(Number(e.target.value))}
                          className="w-full h-12 md:h-10 bg-zinc-900 border border-zinc-800 text-white rounded px-3 focus:outline-none focus:border-[#22D3EE] text-center"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-zinc-900">
                      <button
                        onClick={() => setShowQualidadeForm(false)}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white font-bold h-12 md:h-10 px-4 rounded text-lg font-mono uppercase tracking-widest transition-colors flex justify-center items-center gap-2 cursor-pointer w-full sm:w-auto"
                      >
                        Voltar
                      </button>
                      <button
                        onClick={onSalvarQualidade}
                        disabled={
                          isSaving ||
                          (retrabalhoProprio === 0 &&
                            retrabalhoTerceiro === 0 &&
                            qualidadeRefugo === 0)
                        }
                        className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-black h-12 md:h-10 px-3 rounded text-lg font-mono uppercase tracking-widest shadow-lg shadow-amber-600/15 transition-all flex justify-center items-center gap-2 disabled:opacity-50 cursor-pointer"
                      >
                        {isSaving ? (
                          <Loader2 className="animate-spin" size={14} />
                        ) : (
                          <AlertCircle size={14} />
                        )}
                        Salvar Ajuste de Qualidade
                      </button>
                    </div>
                  </div>
                ) : showManutencaoForm ? (
                  <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-5 md:p-6 mb-4 shadow-inner shadow-rose-500/5">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center shrink-0 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.15)]">
                          <AlertCircle className="text-rose-500 w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-mono text-xl md:text-2xl font-black text-rose-500 uppercase tracking-widest mb-1">
                            Chamado de Manutenção
                          </h3>
                          <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                            A solicitação de manutenção não interrompe imediatamente o apontamento
                            atual, mas alerta a equipe técnica.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 space-y-4">
                      <div className="bg-zinc-900/50 p-5 rounded-xl border border-zinc-800/80 space-y-3">
                        <div className="flex justify-between items-end">
                          <label className="text-zinc-300 font-mono text-sm font-bold uppercase tracking-wider block">
                            Descreva o Problema{' '}
                            <span className="text-zinc-600 font-normal lowercase">(Opcional)</span>
                          </label>
                          <span className="text-xs text-zinc-500 font-mono bg-zinc-950 px-2 py-1 rounded">
                            {manutencaoDesc.length}/150
                          </span>
                        </div>
                        <textarea
                          maxLength={150}
                          rows={4}
                          placeholder="Ex: Barulho estranho no motor, falha intermitente, vazamento..."
                          value={manutencaoDesc}
                          onChange={(e) => setManutencaoDesc(e.target.value)}
                          className="w-full bg-zinc-950/80 border border-zinc-800 text-zinc-100 rounded-lg p-4 font-mono focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500/50 placeholder-zinc-700 resize-none transition-all shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-3 pt-6 mt-4 border-t border-zinc-800">
                      <button
                        onClick={() => {
                          setShowManutencaoForm(false);
                          setManutencaoDesc('');
                        }}
                        className="order-2 md:order-1 h-14 px-6 bg-zinc-900 md:hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-lg font-mono font-bold uppercase rounded-lg cursor-pointer flex justify-center items-center gap-2 transition-all w-full md:w-auto shrink-0"
                      >
                        <X size={20} className="text-zinc-500" />
                        CANCELAR
                      </button>
                      <button
                        onClick={onConfirmarManutencao}
                        disabled={isSaving}
                        className="order-1 md:order-2 h-14 w-full bg-rose-600 hover:bg-rose-700 text-white text-lg font-mono font-black uppercase tracking-wider rounded-lg shadow-[0_0_20px_rgba(225,29,72,0.2)] cursor-pointer flex items-center justify-center gap-3 disabled:opacity-50 disabled:shadow-none transition-all"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="animate-spin" size={20} />
                            PROCESSANDO...
                          </>
                        ) : (
                          <>
                            <AlertCircle size={20} />
                            ENVIAR CHAMADO
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 font-mono text-lg">
                    <div className="space-y-2 font-mono">
                      {activeWindow !== 'final' && (
                        <div className="flex items-center justify-center gap-2 mb-1.5">
                          <div
                            className={`w-2.5 h-2.5 rounded-full transition-all ${
                              activeWindow === 'conforme'
                                ? 'bg-emerald-500 scale-125'
                                : 'bg-emerald-500'
                            }`}
                          />
                          <div
                            className={`w-2.5 h-2.5 rounded-full transition-all ${
                              activeWindow === 'retProprio'
                                ? 'bg-amber-500 scale-125'
                                : activeWindow === 'retTerceiro' || activeWindow === 'refugo'
                                  ? 'bg-amber-500'
                                  : 'bg-zinc-800'
                            }`}
                          />
                          <div
                            className={`w-2.5 h-2.5 rounded-full transition-all ${
                              activeWindow === 'retTerceiro'
                                ? 'bg-amber-500 scale-125'
                                : activeWindow === 'refugo'
                                  ? 'bg-amber-500'
                                  : 'bg-zinc-800'
                            }`}
                          />
                          <div
                            className={`w-2.5 h-2.5 rounded-full transition-all ${
                              activeWindow === 'refugo'
                                ? 'bg-rose-500 scale-125'
                                : 'bg-zinc-800'
                            }`}
                          />
                        </div>
                      )}

                      <AnimatePresence mode="wait">
                        {activeWindow === 'conforme' && (
                          <motion.div
                            key="conforme"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -15 }}
                            transition={{ duration: 0.2 }}
                            className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 sm:p-4 flex flex-col gap-3 shadow-xl"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-black text-emerald-400 uppercase tracking-wider">
                                Conforme *
                              </span>
                            </div>

                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={prodConforme}
                              onChange={(e) =>
                                setProdConforme(
                                  e.target.value === '' ? '' : Number(e.target.value)
                                )
                              }
                              placeholder="Digite a quantidade de peças conformes"
                              className="w-full h-12 bg-zinc-900 border border-zinc-700 rounded-lg px-4 text-2xl font-black font-mono text-white text-center focus:outline-none focus:border-emerald-500 placeholder:text-xs placeholder:text-zinc-500"
                            />

                            <button
                              type="button"
                              onClick={() => setActiveWindow('retProprio')}
                              className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider rounded-lg active:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center select-none text-sm"
                              style={{ WebkitTapHighlightColor: 'transparent' }}
                            >
                              Confirmar Conforme
                            </button>
                          </motion.div>
                        )}

                        {activeWindow === 'retProprio' && (
                          <motion.div
                            key="retProprio"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -15 }}
                            transition={{ duration: 0.2 }}
                            className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 sm:p-4 flex flex-col gap-3 shadow-xl"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-black text-amber-400 uppercase tracking-wider">
                                Ret. Próprio
                              </span>
                            </div>

                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={retrabalhoProprio}
                              onChange={(e) =>
                                setRetrabalhoProprio(
                                  e.target.value === '' ? '' : Number(e.target.value)
                                )
                              }
                              placeholder="Digite a quantidade de retrabalho próprio"
                              className="w-full h-12 bg-zinc-900 border border-zinc-700 rounded-lg px-4 text-2xl font-black font-mono text-white text-center focus:outline-none focus:border-amber-500 placeholder:text-xs placeholder:text-zinc-500"
                            />

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveWindow('conforme')}
                                className="h-11 w-14 bg-zinc-900 text-zinc-400 rounded-lg flex items-center justify-center active:scale-95 transition-all"
                              >
                                <ChevronLeft size={22} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveWindow('retTerceiro')}
                                className="flex-1 h-11 bg-amber-600 hover:bg-amber-500 text-white font-black uppercase tracking-wider rounded-lg active:bg-amber-700 active:scale-95 transition-all flex items-center justify-center select-none text-sm"
                                style={{ WebkitTapHighlightColor: 'transparent' }}
                              >
                                Confirmar R. Próprio
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {activeWindow === 'retTerceiro' && (
                          <motion.div
                            key="retTerceiro"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -15 }}
                            transition={{ duration: 0.2 }}
                            className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 sm:p-4 flex flex-col gap-3 shadow-xl"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-black text-amber-400 uppercase tracking-wider">
                                Ret. Terceiros
                              </span>
                            </div>

                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={retrabalhoTerceiro}
                              onChange={(e) =>
                                setRetrabalhoTerceiro(
                                  e.target.value === '' ? '' : Number(e.target.value)
                                )
                              }
                              placeholder="Digite a quantidade de retrabalho terceiro"
                              className="w-full h-12 bg-zinc-900 border border-zinc-700 rounded-lg px-4 text-2xl font-black font-mono text-white text-center focus:outline-none focus:border-amber-500 placeholder:text-xs placeholder:text-zinc-500"
                            />

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveWindow('retProprio')}
                                className="h-11 w-14 bg-zinc-900 text-zinc-400 rounded-lg flex items-center justify-center active:scale-95 transition-all"
                              >
                                <ChevronLeft size={22} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveWindow('refugo')}
                                className="flex-1 h-11 bg-amber-600 hover:bg-amber-500 text-white font-black uppercase tracking-wider rounded-lg active:bg-amber-700 active:scale-95 transition-all flex items-center justify-center select-none text-sm"
                                style={{ WebkitTapHighlightColor: 'transparent' }}
                              >
                                Confirmar R. Terc.
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {activeWindow === 'refugo' && (
                          <motion.div
                            key="refugo"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -15 }}
                            transition={{ duration: 0.2 }}
                            className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 sm:p-4 flex flex-col gap-3 shadow-xl"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-black text-rose-400 uppercase tracking-wider">
                                Refugo
                              </span>
                            </div>

                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={refugo}
                              onChange={(e) =>
                                setRefugo(e.target.value === '' ? '' : Number(e.target.value))
                              }
                              placeholder="Digite a quantidade de peças refugadas"
                              className="w-full h-12 bg-zinc-900 border border-zinc-700 rounded-lg px-4 text-2xl font-black font-mono text-white text-center focus:outline-none focus:border-rose-500 placeholder:text-xs placeholder:text-zinc-500"
                            />

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveWindow('retTerceiro')}
                                className="h-11 w-14 bg-zinc-900 text-zinc-400 rounded-lg flex items-center justify-center active:scale-95 transition-all"
                              >
                                <ChevronLeft size={22} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveWindow('final')}
                                className="flex-1 h-11 bg-rose-600 hover:bg-rose-500 text-white font-black uppercase tracking-wider rounded-lg active:bg-rose-700 active:scale-95 transition-all flex items-center justify-center select-none text-sm"
                                style={{ WebkitTapHighlightColor: 'transparent' }}
                              >
                                Confirmar Refugo
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {activeWindow === 'final' && (
                          <motion.div
                            key="final"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -15 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col gap-2"
                          >
                            <div className="flex flex-col gap-1.5 bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800/80 shadow-md">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] text-zinc-400 uppercase font-black tracking-wider flex items-center gap-1.5">
                                  <Layers size={13} className="text-emerald-400" />
                                  Lote de Produção: *
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold uppercase ${
                                    cenarioBLote?.trim() ? 'text-emerald-400' : 'text-amber-400'
                                  }`}
                                >
                                  {cenarioBLote?.trim()
                                    ? `✓ ${cenarioBLote.trim()}`
                                    : 'Obrigatório'}
                                </span>
                              </div>
                              <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                placeholder="Ex: 205"
                                value={cenarioBLote}
                                onChange={(e) => setCenarioBLote(e.target.value.toUpperCase())}
                                className="w-full h-9 sm:h-10 bg-zinc-900 border border-zinc-700/80 text-white rounded-lg px-3 focus:outline-none focus:border-emerald-500 uppercase placeholder-zinc-500 font-black font-mono text-xs sm:text-sm shadow-inner"
                              />
                            </div>

                            <div className="flex flex-col gap-1.5 bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800/80 shadow-md">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] text-zinc-400 uppercase font-black tracking-wider">
                                  Lado de Produção: *
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold uppercase ${
                                    cenarioBLado ? 'text-emerald-400' : 'text-amber-400'
                                  }`}
                                >
                                  {cenarioBLado ? `✓ ${cenarioBLado}` : 'Obrigatório'}
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-1.5">
                                {(['Esquerdo', 'Único', 'Direito'] as const).map((lado) => {
                                  const isSelected = cenarioBLado === lado;
                                  return (
                                    <button
                                      key={lado}
                                      type="button"
                                      onClick={() => setCenarioBLado(lado)}
                                      className={`h-9 sm:h-10 rounded-lg font-mono font-black text-xs uppercase transition-all select-none border cursor-pointer active:scale-95 flex items-center justify-center gap-1 ${
                                        isSelected
                                          ? 'bg-emerald-600 border-emerald-400 text-white shadow-md shadow-emerald-600/30 ring-1 ring-emerald-400/50'
                                          : 'bg-zinc-900 border-zinc-700/80 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                                      }`}
                                      style={{ WebkitTapHighlightColor: 'transparent' }}
                                    >
                                      {isSelected && (
                                        <Check size={14} className="text-white shrink-0" />
                                      )}
                                      <span>{lado}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-xl p-2 sm:p-2.5 shadow-md space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-mono font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                                  <Clock size={12} className="text-emerald-400" />
                                  Horário da Contagem
                                </span>
                                <span className="text-[10px] font-mono font-black text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                                  das {formatarHora(activeSession?.horario_inicio)} às{' '}
                                  {cenarioBHorarioTermino || '--:--'}
                                </span>
                              </div>

                              <CustomTimePick
                                value={
                                  cenarioBHorarioTermino || new Date().toTimeString().slice(0, 5)
                                }
                                onChange={setCenarioBHorarioTermino}
                                compact={true}
                              />
                            </div>

                            {showObservacaoInput ? (
                              <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-xl p-2 shadow-md flex flex-col gap-1 animate-in fade-in duration-150">
                                <div className="flex items-center justify-between text-[11px] font-mono">
                                  <label className="text-zinc-300 uppercase font-black tracking-wider flex items-center gap-1.5">
                                    <FileText size={12} className="text-emerald-400" />
                                    Observação / Justificativa
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => setShowObservacaoInput(false)}
                                    className="text-zinc-400 hover:text-white text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-colors cursor-pointer"
                                  >
                                    Recolher ▲
                                  </button>
                                </div>
                                <textarea
                                  maxLength={150}
                                  rows={2}
                                  placeholder="Ex: Treinamento, espera de lote ou justificativa de parada..."
                                  value={cenarioBObservacao}
                                  onChange={(e) => setCenarioBObservacao(e.target.value)}
                                  className="w-full h-11 bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none font-mono placeholder-zinc-600"
                                />
                              </div>
                            ) : cenarioBObservacao ? (
                              <div className="bg-zinc-900/80 border border-emerald-500/40 rounded-xl px-2.5 py-1.5 flex items-center justify-between shadow-sm">
                                <div className="flex items-center gap-1.5 overflow-hidden">
                                  <FileText size={13} className="text-emerald-400 shrink-0" />
                                  <span className="text-[11px] font-mono text-zinc-300 truncate">
                                    Obs:{' '}
                                    <span className="text-emerald-300 font-bold">
                                      {cenarioBObservacao}
                                    </span>
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setShowObservacaoInput(true)}
                                  className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 font-bold ml-2 underline shrink-0 cursor-pointer"
                                >
                                  Editar
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setShowObservacaoInput(true)}
                                className="w-full h-8 sm:h-9 bg-zinc-900/70 hover:bg-zinc-850 active:bg-zinc-800 border border-dashed border-zinc-700/80 hover:border-emerald-500/80 rounded-lg px-2.5 flex items-center justify-between transition-all group select-none cursor-pointer shadow-sm"
                              >
                                <div className="flex items-center gap-2 font-mono">
                                  <FileText
                                    size={12}
                                    className="text-zinc-400 group-hover:text-emerald-400"
                                  />
                                  <span className="text-[11px] font-bold text-zinc-400 group-hover:text-white uppercase tracking-wider">
                                    Observação / Justificativa
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">
                                  + Opcional
                                </span>
                              </button>
                            )}

                            <div className="flex gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={() => setActiveWindow('refugo')}
                                className="h-10 sm:h-11 w-11 sm:w-12 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl flex items-center justify-center active:scale-95 transition-all border border-zinc-800 shrink-0 select-none cursor-pointer"
                                title="Voltar para Refugo"
                              >
                                <ChevronLeft size={20} />
                              </button>
                              <button
                                type="button"
                                disabled={!cenarioBLado || !cenarioBLote?.trim()}
                                onClick={onRevisarESalvar}
                                className={`flex-1 h-10 sm:h-11 font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all select-none ${
                                  cenarioBLado && cenarioBLote?.trim()
                                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/20 active:scale-98 cursor-pointer'
                                    : 'bg-zinc-800/80 border border-zinc-700/80 text-zinc-500 cursor-not-allowed opacity-70'
                                }`}
                              >
                                <ShieldAlert size={18} />
                                Revisar e Salvar Produção
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
