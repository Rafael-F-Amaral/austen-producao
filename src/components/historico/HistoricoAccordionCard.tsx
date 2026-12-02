import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatTimeOnly, type AccordionGroup } from '../../domain/agrupamentoHistorico';
import { extrairNomeApontadora, resolveApontadoraNome } from '../../lib/auth';

interface HistoricoAccordionCardProps {
  group: AccordionGroup;
  isUltimoApontamento: boolean;
  isExpanded: boolean;
  openSubGroups: Record<string, boolean>;
  onToggleAccordion: (key: string) => void;
  onToggleSubGroup: (subKey: string) => void;
}

export const HistoricoAccordionCard = React.memo(function HistoricoAccordionCard({
  group: grp,
  isUltimoApontamento,
  isExpanded,
  openSubGroups,
  onToggleAccordion,
  onToggleSubGroup,
}: HistoricoAccordionCardProps) {
  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => onToggleAccordion(grp.key)}
        className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left cursor-pointer ${
          isUltimoApontamento
            ? 'border-[#22D3EE]/40 bg-[#07130F] shadow-[0_4px_24px_rgba(34,211,238,0.08)]'
            : isExpanded
              ? 'bg-[#0E131F] border-white/[0.12] shadow-sm'
              : 'bg-[#0A0D15] border-white/[0.06] hover:bg-[#0E131F] hover:border-white/10'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className={`text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 rounded border shrink-0 ${
              grp.hasActive
                ? 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/40'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            {grp.hasActive ? 'ATIVO' : 'ENCERRADO'}
          </span>

          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-white uppercase tracking-wide break-words whitespace-normal font-mono">
                {grp.operadora}
              </span>
              <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded bg-black/60 text-[#22D3EE] border border-[#22D3EE]/30 shrink-0">
                MÁQ {grp.maquina}
              </span>
              {isUltimoApontamento && (
                <span className="bg-[#22D3EE] text-black text-[9px] font-mono font-extrabold uppercase tracking-wider px-2 py-0.5 rounded shadow-[0_0_8px_rgba(34,211,238,0.4)] shrink-0">
                  Último Registro
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 mt-1 flex-wrap">
              <span className="text-zinc-500 uppercase">Registrado por:</span>
              <span className="text-white font-bold">{grp.apontadoraNome || '--'}</span>
              {(grp.totalRetrabalhoProprio > 0 ||
                grp.totalRetrabalhoTerceiro > 0 ||
                grp.totalRefugo > 0) && (
                <div className="flex items-center gap-1.5 flex-wrap ml-1.5">
                  {grp.totalRetrabalhoProprio > 0 && (
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-950/60 text-amber-400 border border-amber-800/50">
                      Ret. Próprio: {grp.totalRetrabalhoProprio}
                    </span>
                  )}
                  {grp.totalRetrabalhoTerceiro > 0 && (
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-orange-950/60 text-orange-400 border border-orange-800/50">
                      Ret. Terc: {grp.totalRetrabalhoTerceiro}
                    </span>
                  )}
                  {grp.totalRefugo > 0 && (
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-rose-950/60 text-rose-400 border border-rose-800/50">
                      Refugo: {grp.totalRefugo}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 ml-2">
          <div className="flex flex-col items-end">
            <span className="text-[11px] font-mono font-bold text-zinc-300 bg-black/50 border border-white/[0.08] px-2.5 py-0.5 rounded-md whitespace-nowrap">
              {grp.totalRegistros} {grp.totalRegistros === 1 ? 'REGISTRO' : 'REGISTROS'}
            </span>
            <span className="text-[9px] text-zinc-500 font-mono mt-0.5 uppercase tracking-wide">
              {grp.processos.length} {grp.processos.length === 1 ? 'processo' : 'processos'}
            </span>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-[#22D3EE] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="mt-2 flex flex-col gap-2.5 pl-2">
          {grp.processos.map((proc) => {
            const subKey = `${grp.key}__${proc.processo}`;
            const isSubExpanded =
              openSubGroups[subKey] !== undefined ? openSubGroups[subKey] : true;

            return (
              <div key={subKey} className="flex flex-col shadow-sm">
                <button
                  type="button"
                  onClick={() => onToggleSubGroup(subKey)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer border ${
                    isSubExpanded
                      ? 'bg-[#0E131F] border-white/[0.12] rounded-t-lg border-b-0'
                      : 'bg-[#0A0D15] border-white/[0.08] rounded-lg hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.2 rounded border shrink-0 ${
                        proc.hasActive
                          ? 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/30'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}
                    >
                      {proc.hasActive ? 'ATIVO' : 'FIM'}
                    </span>

                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                      <span className="text-xs font-bold font-mono text-zinc-100 uppercase tracking-wide truncate">
                        {proc.processo}
                      </span>
                      {proc.tipo_maquina && (
                        <span className="text-[9px] font-mono text-zinc-400 bg-black/40 px-1.5 py-0.2 rounded border border-white/[0.06] shrink-0">
                          {proc.tipo_maquina}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span className="text-xs font-mono font-extrabold text-[#22D3EE] bg-[#22D3EE]/10 border border-[#22D3EE]/30 px-2 py-0.5 rounded whitespace-nowrap">
                      QTD: {proc.totalPecas} PCS
                    </span>
                    {isSubExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[#22D3EE] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                  </div>
                </button>

                {isSubExpanded && (
                  <div className="overflow-x-auto border border-white/[0.1] rounded-b-lg bg-[#06080E] shadow-inner">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-[#090C14] text-zinc-400 font-mono text-[9px] uppercase tracking-wider border-b border-white/[0.08] select-none">
                        <tr>
                          <th className="py-2 px-2.5 border-r border-white/[0.06] whitespace-nowrap">
                            HORÁRIO
                          </th>
                          <th className="py-2 px-2 text-center border-r border-white/[0.06] whitespace-nowrap">
                            MÁQ
                          </th>
                          <th className="py-2 px-2.5 border-r border-white/[0.06] whitespace-nowrap">
                            LOTE / SÉRIE
                          </th>
                          <th className="py-2 px-2.5 text-right border-r border-white/[0.06] whitespace-nowrap">
                            CONFORME
                          </th>
                          <th className="py-2 px-2 text-center border-r border-white/[0.06] whitespace-nowrap">
                            RETR.
                          </th>
                          <th className="py-2 px-2 text-center border-r border-white/[0.06] whitespace-nowrap">
                            REF.
                          </th>
                          <th className="py-2 px-2.5 whitespace-nowrap">RESPONSÁVEL</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-white/[0.04] font-mono text-xs">
                        {proc.itens.map((apt) => {
                          const nomeApt =
                            resolveApontadoraNome(apt) || extrairNomeApontadora(apt.apontadora);
                          const isAtiva = apt.status === 'ativa';
                          const conf = Number(
                            apt.producao_conforme !== undefined
                              ? apt.producao_conforme
                              : apt.quantidade || 0
                          );
                          const ref = Number(apt.refugo || 0);
                          const rePr = Number(apt.retrabalho_proprio || 0);
                          const reTe = Number(apt.retrabalho_terceiro || 0);
                          const totRetr = rePr + reTe;
                          const loteApt = apt.lote || apt.lote_numero;
                          const ladoApt = apt.lado;
                          const horaDisplay = isAtiva
                            ? apt.hora_inicio
                              ? apt.hora_inicio.slice(0, 5)
                              : formatTimeOnly(apt.timestamp)
                            : apt.hora_inicio && apt.hora_fim
                              ? `${apt.hora_inicio.slice(0, 5)} às ${apt.hora_fim.slice(0, 5)}`
                              : formatTimeOnly(apt.timestamp);

                          return (
                            <tr
                              key={apt.id}
                              className={`transition-colors ${
                                isAtiva
                                  ? 'bg-[#07130F] border-l-2 border-[#22D3EE]'
                                  : 'odd:bg-[#06080E] even:bg-[#0A0D15]/50 hover:bg-white/[0.03]'
                              }`}
                            >
                              <td className="py-2 px-2.5 text-zinc-300 whitespace-nowrap border-r border-white/[0.04] text-[11px] tabular-nums">
                                {horaDisplay}
                              </td>

                              <td className="py-2 px-2 text-center font-bold text-white whitespace-nowrap border-r border-white/[0.04]">
                                {apt.maquina}
                              </td>

                              <td className="py-2 px-2.5 text-amber-300 whitespace-nowrap border-r border-white/[0.04] text-[11px]">
                                {loteApt && loteApt !== '-' ? (
                                  <span>
                                    {loteApt}{' '}
                                    {ladoApt && ladoApt !== '-'
                                      ? `(${ladoApt === 'D' ? 'Série 1' : ladoApt === 'E' ? 'Série 2' : ladoApt === 'ÚNICO' ? 'Padrão' : ladoApt})`
                                      : ''}
                                  </span>
                                ) : (
                                  <span className="text-zinc-600">-</span>
                                )}
                              </td>

                              <td className="py-2 px-2.5 text-right font-extrabold whitespace-nowrap border-r border-white/[0.04] tabular-nums">
                                {isAtiva ? (
                                  <span className="text-[#22D3EE] italic text-[11px] animate-pulse">
                                    Em andamento
                                  </span>
                                ) : (
                                  <span className="text-[#22D3EE]">
                                    {conf}{' '}
                                    <span className="text-[10px] text-zinc-400 font-normal">
                                      pcs
                                    </span>
                                  </span>
                                )}
                              </td>

                              <td className="py-2 px-2 text-center whitespace-nowrap border-r border-white/[0.04] tabular-nums">
                                {totRetr > 0 ? (
                                  <span
                                    className="text-amber-400 font-bold"
                                    title={`Próprio: ${rePr} | Terceiro: ${reTe}`}
                                  >
                                    {totRetr}
                                  </span>
                                ) : (
                                  <span className="text-zinc-600">-</span>
                                )}
                              </td>

                              <td className="py-2 px-2 text-center whitespace-nowrap border-r border-white/[0.04] tabular-nums">
                                {ref > 0 ? (
                                  <span className="text-rose-400 font-bold">{ref}</span>
                                ) : (
                                  <span className="text-zinc-600">-</span>
                                )}
                              </td>

                              <td className="py-2 px-2.5 text-zinc-300 whitespace-nowrap text-[11px]">
                                {nomeApt || '--'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>

                      <tfoot className="bg-[#090C14] border-t-2 border-white/[0.1] text-zinc-200 font-mono text-xs font-bold">
                        <tr>
                          <td
                            colSpan={3}
                            className="py-2 px-2.5 text-right uppercase text-[9px] text-zinc-400 tracking-wider border-r border-white/[0.06]"
                          >
                            Total do Processo:
                          </td>
                          <td className="py-2 px-2.5 text-right text-[#22D3EE] border-r border-white/[0.06] whitespace-nowrap tabular-nums">
                            {proc.totalPecas}{' '}
                            <span className="text-[10px] text-zinc-400 font-normal">pcs</span>
                          </td>
                          <td className="py-2 px-2 text-center text-amber-400 border-r border-white/[0.06] whitespace-nowrap tabular-nums">
                            {proc.totalRetrabalhoProprio + proc.totalRetrabalhoTerceiro > 0
                              ? proc.totalRetrabalhoProprio + proc.totalRetrabalhoTerceiro
                              : '-'}
                          </td>
                          <td className="py-2 px-2 text-center text-rose-400 border-r border-white/[0.06] whitespace-nowrap tabular-nums">
                            {proc.totalRefugo > 0 ? proc.totalRefugo : '-'}
                          </td>
                          <td className="py-2 px-2.5 text-zinc-400 text-[10px] whitespace-nowrap">
                            {proc.totalRegistros}{' '}
                            {proc.totalRegistros === 1 ? 'registro' : 'registros'}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
