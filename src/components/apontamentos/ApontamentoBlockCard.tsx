import React from 'react';
import {
  calcularEarliestStart,
  sessionMatchesBlock,
  type ApontamentoBlock,
} from '../../domain/agrupamentoApontamentos';
import { resolveApontadoraNome } from '../../lib/auth';
import { formatarDataBr } from '../../lib/dateUtils';
import type { OcorrenciaProducaoRow, SessaoTrabalhoRow } from '../../types/database';
import { LiveElapsedTimer } from './LiveElapsedTimer';

interface ApontamentoBlockCardProps {
  block: ApontamentoBlock;
  isExpanded: boolean;
  activeSessions: ReadonlyArray<SessaoTrabalhoRow>;
  ocorrencias: ReadonlyArray<OcorrenciaProducaoRow>;
  hojeIso: string;
  todayFormatted: string;
  currentUserName: string;
  onToggle: (key: string) => void;
}

export const ApontamentoBlockCard = React.memo(function ApontamentoBlockCard({
  block,
  isExpanded,
  activeSessions,
  ocorrencias,
  hojeIso,
  todayFormatted,
  currentUserName,
  onToggle,
}: ApontamentoBlockCardProps) {
  const activeSessionForBlock = activeSessions.find((s) =>
    sessionMatchesBlock(s, block, todayFormatted)
  );
  const isSessionActive = Boolean(activeSessionForBlock);

  const blockFinalizacoes = ocorrencias.filter((o) => {
    const sMaq = (o.num_maquina || '').split('|')[0].trim().toLowerCase();
    const bMaq = (block.num_maquina || '').split('|')[0].trim().toLowerCase();
    if (sMaq !== bMaq) return false;
    if (o.operacao_nome?.trim().toLowerCase() !== block.operacao_nome?.trim().toLowerCase()) {
      return false;
    }
    const oData = o.data_ocorrencia || o.created_at || o.timestamp || o.horario_inicio;
    return formatarDataBr(oData) === todayFormatted;
  });

  const earliestStart = calcularEarliestStart(
    block.itens,
    activeSessionForBlock,
    block.data
  );

  const d17h = new Date(`${hojeIso}T17:00:00`);
  const isPassouDas17h = isSessionActive && Date.now() >= d17h.getTime();

  const uniqueObsSet = new Set<string>();
  block.itens.forEach((item) => {
    if (item.motivo_ocorrencia !== 'Finalização Antecipada') {
      const obsStr = item.observacao || '';
      obsStr.split('|').forEach((o: string) => {
        const trimmed = o.trim();
        if (trimmed && trimmed !== 'EMPTY' && trimmed !== 'NULL') {
          uniqueObsSet.add(trimmed);
        }
      });
    }
  });
  const somaObservacoes = uniqueObsSet.size;
  const hasObs = somaObservacoes > 0;
  const hasFinalizacaoAntecipada =
    block.itens.some((i) => i.motivo_ocorrencia === 'Finalização Antecipada') ||
    blockFinalizacoes.length > 0;

  const lotesSet = new Set<string>();
  if (activeSessionForBlock?.lote?.trim()) {
    lotesSet.add(activeSessionForBlock.lote.trim().toUpperCase());
  }
  block.itens.forEach((it) => {
    if (it.lote && String(it.lote).trim() && String(it.lote).trim() !== 'N/A') {
      lotesSet.add(String(it.lote).trim().toUpperCase());
    }
  });
  if (block.lote && String(block.lote).trim() && String(block.lote).trim() !== 'N/A') {
    lotesSet.add(String(block.lote).trim().toUpperCase());
  }
  const lotesList = Array.from(lotesSet);
  const loteDisplay = lotesList.length > 0 ? lotesList.join(', ') : block.lote || 'S/L';

  const ladosSet = new Set<string>();
  if (activeSessionForBlock?.lado?.trim()) {
    ladosSet.add(activeSessionForBlock.lado.trim());
  }
  block.itens.forEach((it) => {
    if (it.lado && String(it.lado).trim() && String(it.lado).trim() !== 'N/A') {
      ladosSet.add(String(it.lado).trim());
    }
  });
  if (block.lado && String(block.lado).trim() && String(block.lado).trim() !== 'N/A') {
    ladosSet.add(String(block.lado).trim());
  }
  const ladosList = Array.from(ladosSet);
  const ladoDisplay = ladosList.length > 0 ? ladosList.join(' / ') : '';

  const somaProdConforme =
    block.somaProdConforme !== undefined ? block.somaProdConforme : block.somaTotal || 0;
  const somaTotalContado =
    block.somaTotalContado !== undefined ? block.somaTotalContado : somaProdConforme;
  const refugoCount = block.somaRefugo || 0;

  const aptNome =
    resolveApontadoraNome(block) ||
    block.apontadora ||
    (currentUserName !== 'Apontadora' ? currentUserName : '');

  return (
    <div
      className={`rounded-xl border relative mb-4 transition-all duration-200 overflow-clip transform-gpu backface-hidden ${
        isExpanded
          ? 'bg-[#0E131F] border-[#22D3EE]/50 shadow-[0_6px_30px_rgba(34,211,238,0.12)]'
          : 'bg-[#0A0D15] border-white/[0.08] hover:border-white/20'
      }`}
    >
      <button
        onClick={() => onToggle(block.key)}
        className="w-full text-left p-4 md:p-5 flex flex-col md:flex-row gap-4 focus:outline-none cursor-pointer transition-colors"
      >
        <aside className="w-full md:w-36 bg-[#06080E] border border-white/[0.06] rounded-xl p-3 md:p-4 flex flex-row md:flex-col justify-between shrink-0 gap-2">
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-400 uppercase font-mono tracking-widest font-bold">
              Posto
            </span>
            <span className="text-2xl md:text-3xl font-black font-mono text-[#22D3EE] leading-tight">
              MÁQ{' '}
              {String(block.num_maquina || '').replace(/^(MQ[-_]0*|MÁQ:\s*0*|0*)/i, '') || '--'}
            </span>
          </div>

          <div className="flex flex-col text-right md:text-left">
            <span
              className={`text-[10px] font-mono font-bold uppercase tracking-wider py-0.5 px-2 rounded border inline-block ${
                isSessionActive
                  ? isPassouDas17h
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/40'
                  : 'bg-zinc-800/60 text-zinc-400 border-zinc-700/50'
              }`}
            >
              {isSessionActive
                ? isPassouDas17h
                  ? 'ESP. FINALIZAÇÃO'
                  : 'EM ANDAMENTO'
                : 'ENCERRADO'}
            </span>
            {hasObs && (
              <span className="text-amber-400 text-[9px] font-mono font-bold mt-1">
                +{somaObservacoes} OBS
              </span>
            )}
          </div>

          <div className="hidden md:flex flex-col gap-1 pt-2 border-t border-white/[0.06] text-[10px] font-mono text-zinc-400">
            <div>
              INÍCIO:{' '}
              <span className="text-zinc-300 font-bold">
                {earliestStart
                  ? earliestStart.toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '--:--'}
              </span>
            </div>
            <div>
              DATA: <span className="text-zinc-300 font-bold">{block.data}</span>
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col gap-3 min-w-0">
          <header className="flex flex-col gap-2">
            <h1
              className="text-base sm:text-lg md:text-xl font-bold text-white tracking-wide break-words whitespace-normal leading-snug"
              title={block.operacao_nome}
            >
              {block.operacao_nome}
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 bg-white/[0.03] border border-white/[0.08] px-2.5 py-1 rounded-md">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  Operadora:
                </span>
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wide">
                  {block.colaboradora}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-md">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                  Lote:
                </span>
                <span className="text-xs font-mono font-bold text-amber-300">{loteDisplay}</span>
                {ladoDisplay && (
                  <span className="text-[10px] font-mono font-bold text-amber-400/80 uppercase bg-amber-950/80 px-1 rounded">
                    {ladoDisplay}
                  </span>
                )}
              </div>

              <span className="text-[11px] font-mono text-zinc-400 bg-white/[0.02] border border-white/[0.06] px-2 py-1 rounded-md">
                {block.processo}
              </span>

              {aptNome && (
                <span className="text-[10px] font-mono text-[#22D3EE] bg-[#22D3EE]/10 px-2 py-1 rounded-md border border-[#22D3EE]/30">
                  Apontado por: {aptNome}
                </span>
              )}
            </div>

            {hasFinalizacaoAntecipada && (
              <span className="text-rose-400 text-[10px] font-mono font-bold uppercase tracking-wider">
                ⚠ FINALIZAÇÃO ANTECIPADA DETECTADA
              </span>
            )}
          </header>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="bg-[#06080E] border border-white/[0.06] rounded-lg p-2.5 flex flex-col justify-center">
              <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
                Tempo
              </span>
              <span className="text-sm md:text-base font-bold font-mono text-white tabular-nums">
                <LiveElapsedTimer
                  isSessionActive={isSessionActive}
                  earliestStart={earliestStart}
                  baseMs={block.tempoTotalMs || 0}
                  hojeIso={hojeIso}
                />
              </span>
            </div>

            <div className="bg-[#06080E] border border-[#22D3EE]/30 rounded-lg p-2.5 flex flex-col justify-center">
              <span className="text-[9px] font-mono font-bold text-[#22D3EE] uppercase tracking-wider">
                Prod. Confere
              </span>
              <span className="text-sm md:text-base font-extrabold font-mono text-[#22D3EE] tabular-nums">
                {somaProdConforme} <span className="text-[10px] font-sans text-zinc-400">PCS</span>
              </span>
            </div>

            <div className="bg-[#06080E] border border-cyan-500/30 rounded-lg p-2.5 flex flex-col justify-center">
              <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-wider">
                Total Apontado
              </span>
              <span className="text-sm md:text-base font-extrabold font-mono text-cyan-300 tabular-nums">
                {somaTotalContado} <span className="text-[10px] font-sans text-zinc-400">PCS</span>
              </span>
            </div>

            <div className="bg-[#06080E] border border-rose-500/30 rounded-lg p-2.5 flex flex-col justify-center">
              <span className="text-[9px] font-mono font-bold text-rose-400 uppercase tracking-wider">
                Refugo
              </span>
              <span className="text-sm md:text-base font-extrabold font-mono text-rose-300 tabular-nums">
                {refugoCount} <span className="text-[10px] font-sans text-zinc-400">PCS</span>
              </span>
            </div>
          </div>
        </main>
      </button>
    </div>
  );
});
