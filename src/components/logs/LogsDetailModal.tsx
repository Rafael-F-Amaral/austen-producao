import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatarDataHoraBanco, type ItemVisualLog } from '../../domain/auditoriaLogs';

interface LogsDetailModalProps {
  item: ItemVisualLog | null;
  onClose: () => void;
}

export function LogsDetailModal({ item, onClose }: LogsDetailModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            {item.status_integridade === 'MANUAL_OK' ? (
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <CheckCircle2 size={18} />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <AlertOctagon size={18} />
              </div>
            )}
            <div>
              <h3 className="text-sm font-black uppercase text-white">
                Detalhes do Registro de Apontamento
              </h3>
              <p className="text-[10px] text-zinc-500 font-mono">ID: {item.registro_id}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            Fechar
          </button>
        </div>

        {item.status_integridade !== 'MANUAL_OK' && (
          <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/50 space-y-1.5 font-sans">
            <span className="text-xs font-black uppercase text-rose-300 flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-rose-400" />
              Registro Alterado ou Fora do Padrão Manual Direto
            </span>
            <ul className="list-disc list-inside text-xs text-rose-200/90 space-y-0.5">
              {item.motivo_flag.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-sans text-xs">
          <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold">
              Quem Apontou
            </span>
            <span className="text-white font-bold text-sm">{item.quem_apontou}</span>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold">Operadora</span>
            <span className="text-white font-bold text-sm">{item.operadora_nome}</span>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold">Máquina</span>
            <span className="text-white font-bold text-sm">Máq {item.num_maquina}</span>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold">
              Lote / Lado
            </span>
            <span className="text-purple-400 font-bold">
              {item.lote} ({item.lado})
            </span>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 col-span-2">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold">
              Processo / Operação
            </span>
            <span className="text-white font-bold">{item.operacao_nome}</span>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold">Horário</span>
            <span className="text-white font-mono">
              {item.horario_inicio} ➔ {item.horario_termino}
            </span>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold">Conforme</span>
            <span className="text-emerald-400 font-black text-sm">
              {item.producao_conforme} pçs
            </span>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold">
              Data / Hora Banco
            </span>
            <span className="text-zinc-300 font-mono text-[11px]">
              {formatarDataHoraBanco(item.data_hora_banco)}
            </span>
          </div>
        </div>

        {item.edicoes.length > 0 && (
          <div className="space-y-2 border-t border-zinc-800 pt-3">
            <h4 className="text-xs font-black uppercase text-amber-400">
              Histórico de Modificações por Supervisores ({item.edicoes.length})
            </h4>
            <div className="space-y-2">
              {item.edicoes.map((ed) => (
                <div
                  key={ed.id}
                  className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs space-y-1.5 font-sans"
                >
                  <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                    <span>
                      <strong className="text-white">{ed.usuario_login}</strong> em {ed.data} às{' '}
                      {ed.hora}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] font-mono">
                      {ed.acao}
                    </span>
                  </div>
                  {ed.campos_alterados && ed.campos_alterados.length > 0 && (
                    <div className="space-y-1 mt-2">
                      {ed.campos_alterados.map((c, idx) => (
                        <div
                          key={idx}
                          className="bg-zinc-950 p-2 rounded border border-zinc-850 flex items-center justify-between gap-2 font-mono text-[11px]"
                        >
                          <span className="text-zinc-400">{c.label || c.campo}:</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-rose-400 line-through">
                              {String(c.como_era)}
                            </span>
                            <span className="text-zinc-500">➔</span>
                            <span className="text-emerald-400 font-bold">
                              {String(c.como_ficou)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {item.observacao && (
          <div className="border-t border-zinc-800 pt-3">
            <span className="text-[10px] text-zinc-500 uppercase block font-bold mb-1">
              Observações
            </span>
            <p className="text-xs text-zinc-300 font-sans bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
              {item.observacao}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
