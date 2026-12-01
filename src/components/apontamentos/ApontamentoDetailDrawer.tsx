import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Layers, PowerOff, X } from 'lucide-react';
import { calcularMetaAlvo, type ApontamentoBlock } from '../../domain/agrupamentoApontamentos';
import {
  getRegistroProductionTime,
  getRegistroProductionTimeMs,
  parseTimeToDateToday,
} from '../../domain/tempoProducao';
import { formatarDataBr } from '../../lib/dateUtils';
import type { SessaoTrabalhoRow } from '../../types/database';

interface ApontamentoDetailDrawerProps {
  selectedBlock: ApontamentoBlock;
  activeSessions: ReadonlyArray<SessaoTrabalhoRow>;
  hojeIso: string;
  todayFormatted: string;
  isLoading: boolean;
  onClose: () => void;
  onOpenEncerrar: (
    maquina: string,
    sessionObj?: SessaoTrabalhoRow | null,
    blockObj?: ApontamentoBlock | null
  ) => void;
}

export function ApontamentoDetailDrawer({
  selectedBlock,
  activeSessions,
  hojeIso,
  todayFormatted,
  isLoading,
  onClose,
  onOpenEncerrar,
}: ApontamentoDetailDrawerProps) {
  const activeSessionForBlock = activeSessions.find((s) => {
    const sMaq = (s.num_maquina || '').split('|')[0].trim().toLowerCase();
    const bMaq = (selectedBlock.num_maquina || '').split('|')[0].trim().toLowerCase();
    const sData = formatarDataBr(s.data || s.created_at);
    if (sMaq !== bMaq || sData !== todayFormatted) return false;
    if (
      s.operacao_nome?.trim().toLowerCase() ===
      selectedBlock.operacao_nome?.trim().toLowerCase()
    ) {
      return true;
    }
    const sColab = (s.operadora_nome || s.operadora || '').trim().toLowerCase();
    const bColab = (selectedBlock.colaboradora || '').trim().toLowerCase();
    return Boolean(sColab && bColab && sColab === bColab);
  });

  const isSessionActive = Boolean(activeSessionForBlock);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!isSessionActive) return;
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [isSessionActive]);

  const modalD17h = new Date(`${hojeIso}T17:00:00`);
  const modalPassou17h = now.getTime() >= modalD17h.getTime();

  let totalBlockMs = selectedBlock.itens.reduce((acc, curr) => {
    const itemInicio = curr.horario_inicio;
    const itemTermino = curr.horario_termino;
    if (!itemInicio || !itemTermino) return acc;
    return acc + getRegistroProductionTimeMs(itemInicio, itemTermino, curr.data);
  }, 0);

  if (isSessionActive && activeSessionForBlock?.horario_inicio) {
    const dInicio = parseTimeToDateToday(
      activeSessionForBlock.horario_inicio,
      selectedBlock.data
    );
    if (dInicio) {
      const effectiveEnd = now.getTime() > modalD17h.getTime() ? modalD17h : now;
      let diffMs = effectiveEnd.getTime() - dInicio.getTime();
      if (diffMs > 0) {
        const dAlmocoInicio = new Date(`${hojeIso}T12:00:00`);
        const dAlmocoFim = new Date(`${hojeIso}T13:20:00`);
        if (dInicio <= dAlmocoInicio && effectiveEnd >= dAlmocoFim) {
          diffMs = Math.max(0, diffMs - 80 * 60 * 1000);
        }
        totalBlockMs += diffMs;
      }
    }
  }

  const totalMinutes = Math.round(totalBlockMs / 60000);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const tempoProducaoStr = hrs > 0 ? `${hrs}h ${mins}m` : `${mins} min`;

  let earliestStart: Date | null = null;
  selectedBlock.itens.forEach((item) => {
    if (item.horario_inicio) {
      const d = parseTimeToDateToday(item.horario_inicio, item.data);
      if (d && (!earliestStart || d < earliestStart)) earliestStart = d;
    }
  });

  const horaAtual = now.getTime() > modalD17h.getTime() ? modalD17h : now;
  const elapsedMs = earliestStart
    ? Math.max(60 * 1000, horaAtual.getTime() - (earliestStart as Date).getTime())
    : 0;
  const elapsedHours = elapsedMs / (3600 * 1000);
  const somaProdConforme =
    selectedBlock.somaProdConforme !== undefined
      ? selectedBlock.somaProdConforme
      : selectedBlock.somaTotal || 0;
  const somaTotalContado =
    selectedBlock.somaTotalContado !== undefined
      ? selectedBlock.somaTotalContado
      : somaProdConforme;
  const rhythm = elapsedHours > 0 ? somaProdConforme / elapsedHours : 0;

  const metaAlvo = calcularMetaAlvo(somaProdConforme);
  const percent = Math.min(100, (somaProdConforme / metaAlvo) * 100);
  const progColor =
    percent >= 100 ? 'bg-emerald-500' : percent >= 50 ? 'bg-amber-500' : 'bg-rose-500';

  const displayItens = selectedBlock.itens.filter(
    (item) => Number(item.producao_conforme || item.quantidade || 0) > 0
  );

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black z-50 pointer-events-auto cursor-pointer"
      />

      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed right-0 top-0 bottom-0 w-full max-w-lg md:max-w-xl bg-zinc-900 border-l border-zinc-800 shadow-2xl z-50 flex flex-col pointer-events-auto"
      >
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-[#05DF72] font-mono text-xs font-bold uppercase tracking-wider bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/40">
                MÁQUINA {selectedBlock.num_maquina || 'N/A'}
              </span>
              <span className="text-zinc-500 font-mono text-xs">{selectedBlock.data}</span>
            </div>
            <h3 className="text-sm font-black text-white font-mono uppercase tracking-widest">
              {selectedBlock.operacao_nome || 'PROCESSO'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin scrollbar-thumb-[#5A189A] scrollbar-track-transparent scrollbar-thumb-rounded-full"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#5A189A transparent',
          }}
        >
          {isSessionActive && (
            <div
              className={`${
                modalPassou17h
                  ? 'bg-amber-950/40 border-amber-500/50'
                  : 'bg-blue-950/40 border-blue-500/50'
              } rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg border`}
            >
              <div className="flex items-start gap-3">
                <span className="relative flex h-3 w-3 mt-1 shrink-0">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
                      modalPassou17h ? 'bg-amber-400' : 'bg-blue-400'
                    } opacity-75`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-3 w-3 ${
                      modalPassou17h ? 'bg-amber-500' : 'bg-blue-500'
                    }`}
                  />
                </span>
                <div>
                  <div
                    className={`text-xs font-mono font-black ${
                      modalPassou17h ? 'text-amber-300' : 'text-blue-300'
                    } uppercase tracking-wider flex items-center gap-1.5`}
                  >
                    <span>
                      {modalPassou17h ? 'Esperando finalização' : 'Sessão em Andamento'}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                    {modalPassou17h
                      ? 'Produção pausada às 17h00. Aguardando finalização manual da máquina.'
                      : 'Esta máquina está constando como em produção no sistema.'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenEncerrar(
                    selectedBlock.num_maquina,
                    activeSessionForBlock,
                    selectedBlock
                  )
                }
                disabled={isLoading}
                className="w-full sm:w-auto px-3.5 py-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-mono text-[11px] font-black uppercase tracking-wider rounded-lg shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <PowerOff size={13} />
                <span>Encerrar Sessão</span>
              </button>
            </div>
          )}

          <div className="space-y-3">
            <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
              Resumo do Bloco
            </h4>

            <div className="space-y-4">
              <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-4 shadow-lg">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between">
                    <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-wider">
                      Prod. Conforme
                    </span>
                    <span className="text-xs text-emerald-400 font-mono font-black mt-1">
                      {somaProdConforme} pçs
                    </span>
                  </div>
                  <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider">
                      Total Contado
                    </span>
                    <span className="text-xs text-zinc-200 font-mono font-bold mt-1">
                      {somaTotalContado} pçs
                    </span>
                  </div>
                  <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between">
                    <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider">
                      Tempo Operação
                    </span>
                    <span className="text-xs text-zinc-100 font-mono font-bold mt-1">
                      {tempoProducaoStr}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between h-[68px]">
                    <span className="text-[8px] text-rose-500 font-bold uppercase tracking-wider">
                      Qualidade
                    </span>
                    <span className="text-[11px] text-zinc-300 font-mono font-bold leading-none mt-1">
                      Refugo:{' '}
                      <span className="text-rose-500 font-black">
                        {selectedBlock.somaRefugo}
                      </span>
                    </span>
                  </div>

                  <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between h-[68px]">
                    <span className="text-[8px] text-emerald-500 font-bold uppercase tracking-wider">
                      Ritmo
                    </span>
                    <span className="text-[11px] text-zinc-300 font-mono font-bold leading-none mt-1">
                      <span className="text-emerald-500 font-black">{rhythm.toFixed(1)}</span>{' '}
                      P/h
                    </span>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-zinc-400">
                    <span>Progresso da Meta</span>
                    <span>
                      {somaProdConforme} / {metaAlvo} ({percent.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full bg-zinc-900 rounded-full h-1.5 border border-zinc-800 overflow-clip">
                    <div
                      className={`${progColor} h-full rounded-full transition-all duration-500`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between text-[10px] font-mono font-bold text-zinc-500 pt-2.5 border-t border-zinc-800">
                  <span className="text-amber-500">
                    Ret. Próprio:{' '}
                    <span className="text-zinc-300">{selectedBlock.somaRetrabalhoProprio} pçs</span>
                  </span>
                  <span className="text-amber-500">
                    Ret. Terceiro:{' '}
                    <span className="text-zinc-300">
                      {selectedBlock.somaRetrabalhoTerceiro} pçs
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
              <Layers size={12} className="text-[#05DF72]" />
              <span>Contagens Individuais ({displayItens.length})</span>
            </div>

            <div className="space-y-3">
              {displayItens.map((item, itemIdx) => {
                const formatTimeStr = (t?: string | null) => (!t ? '-' : t.slice(0, 5));
                const formattedTime = formatTimeStr(item.horario_termino);
                const formattedTimeInicio = formatTimeStr(item.horario_inicio);
                const tempoProducaoReg =
                  item.horario_inicio && item.horario_termino
                    ? getRegistroProductionTime(
                        item.horario_inicio,
                        item.horario_termino,
                        item.data
                      )
                    : '';

                const conforme = item.producao_conforme || item.quantidade || 0;
                const regNumber = displayItens.length - itemIdx;

                return (
                  <div
                    key={item.id || itemIdx}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3 shadow-lg"
                  >
                    <div className="border-b border-zinc-900 pb-3 flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <span className="bg-zinc-900 text-zinc-400 text-xs font-black px-2 py-0.5 rounded border border-zinc-800">
                          #{regNumber}
                        </span>
                        <div className="text-base font-black text-emerald-400">
                          {conforme} Peças Conformes
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-100">
                        <Clock size={12} className="text-[#05DF72]" />
                        <span>
                          {formattedTimeInicio} - {formattedTime}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-zinc-400 font-mono">
                      <div className="flex justify-between border-b border-zinc-900 pb-1">
                        <span className="text-zinc-600 font-bold uppercase text-[10px]">
                          Duração
                        </span>
                        <span className="text-[#05DF72] font-bold">
                          {tempoProducaoReg || '0h 0m'}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-zinc-900 pb-1">
                        <span className="text-zinc-600 font-bold uppercase text-[10px]">
                          Lote/Lado
                        </span>
                        <span className="text-amber-300 font-bold font-mono">
                          {item.lote || 'N/A'}{' '}
                          <span className="text-zinc-400 font-normal">
                            ({item.lado || 'Único'})
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
