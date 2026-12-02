import React from 'react';
import { getMachineCurrentStatus } from '../../domain/statusMaquinas';
import type { CronogramaPausaRow } from '../../types/database';
import type { Maquina } from '../../types/supervisao';

interface MachineCardProps {
  machine: Maquina;
  currentTime: Date;
  cronogramaPausas: ReadonlyArray<CronogramaPausaRow>;
}

export const MachineCard = React.memo(function MachineCard({
  machine: m,
  currentTime,
  cronogramaPausas,
}: MachineCardProps) {
  const { status: overrideStatus, label: statusLabel } = getMachineCurrentStatus(
    m,
    currentTime,
    cronogramaPausas
  );

  const isWaitingFin = overrideStatus === 'esperando_finalizacao';
  const isProducing = overrideStatus === 'produzindo';
  const isPaused = overrideStatus === 'pausada';
  const isMaintenance = overrideStatus === 'manutencao';
  const isOffline = overrideStatus === 'offline';

  let borderClass = 'border-white/[0.08] bg-[#0A0D15] hover:border-white/20';
  let statusBadgeClass = 'bg-zinc-800/80 border-zinc-700 text-zinc-400';

  if (isProducing) {
    borderClass =
      'border-[#22D3EE]/40 bg-[#07130F] hover:border-[#22D3EE]/70 shadow-[0_4px_16px_rgba(34,211,238,0.06)]';
    statusBadgeClass = 'bg-[#22D3EE]/15 border-[#22D3EE]/40 text-[#22D3EE]';
  } else if (isWaitingFin) {
    borderClass =
      'border-amber-500/40 bg-[#141007] hover:border-amber-400/70 shadow-[0_4px_16px_rgba(245,158,11,0.06)]';
    statusBadgeClass = 'bg-amber-950/80 border-amber-600/60 text-amber-300';
  } else if (isPaused) {
    borderClass =
      'border-amber-500/40 bg-[#141007] hover:border-amber-400/70 shadow-[0_4px_16px_rgba(245,158,11,0.06)]';
    statusBadgeClass = 'bg-amber-950/80 border-amber-600/60 text-amber-300';
  } else if (isMaintenance) {
    borderClass =
      'border-rose-500/40 bg-[#16080B] hover:border-rose-400/70 shadow-[0_4px_16px_rgba(244,63,94,0.06)]';
    statusBadgeClass = 'bg-rose-950/80 border-rose-600/60 text-rose-300';
  }

  return (
    <div
      className={`relative rounded-xl border p-2.5 sm:p-3 flex flex-col justify-between transition-all duration-200 ${borderClass}`}
    >
      <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-white/[0.06]">
        <div>
          <span className="text-[8px] font-mono uppercase tracking-widest font-bold text-zinc-400 block leading-tight">
            ESTAÇÃO
          </span>
          <span className="text-sm sm:text-base font-black font-mono text-white tracking-wide leading-none">
            MÁQ {m.numero}
          </span>
        </div>

        <div
          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider border shrink-0 ${statusBadgeClass}`}
        >
          <span className="truncate max-w-[90px]">{statusLabel}</span>
        </div>
      </div>

      <div className="py-2 space-y-1.5 flex-1">
        <div className="bg-black/40 rounded-md p-1.5 border border-white/[0.04]">
          <span className="text-[8px] font-mono uppercase tracking-wider font-bold text-cyan-400 block mb-0.5">
            OPERADORA
          </span>
          <p className="text-[11px] font-bold text-white uppercase truncate font-mono">
            {isOffline && !m.operadora ? 'NÃO DESIGNADA' : m.operadora || 'NÃO DESIGNADA'}
          </p>
        </div>

        <div className="bg-black/40 rounded-md p-1.5 border border-white/[0.04]">
          <span className="text-[8px] font-mono uppercase tracking-wider font-bold text-zinc-400 block mb-0.5">
            PROCESSO
          </span>
          <p
            className="text-[10px] font-semibold text-zinc-300 uppercase truncate font-mono"
            title={m.processo}
          >
            {isOffline && m.processo === 'CADÊNCIA' ? '-' : m.processo}
          </p>
        </div>
      </div>

      <div className="pt-1.5 border-t border-white/[0.04] flex items-center justify-between text-[8px] font-mono text-zinc-500">
        <span className="font-bold">{isOffline ? 'OFFLINE' : 'ONLINE'}</span>
      </div>
    </div>
  );
});
