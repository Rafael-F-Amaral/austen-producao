import { CheckCircle2, XCircle } from 'lucide-react';
import { formatarDataHoraBanco, type ItemVisualLog } from '../../domain/auditoriaLogs';

interface LogsTableProps {
  items: ReadonlyArray<ItemVisualLog>;
  onSelectItem: (item: ItemVisualLog) => void;
}

export function LogsTable({ items, onSelectItem }: LogsTableProps) {
  return (
    <main className="flex-1 overflow-auto p-4 max-w-[1920px] mx-auto w-full">
      <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left whitespace-nowrap">
            <thead>
              <tr className="bg-zinc-900 border-b border-zinc-800 text-[10px] font-black uppercase tracking-wider text-zinc-400 select-none">
                <th className="py-2.5 px-3 border-r border-zinc-800/80 text-center w-28">
                  Integridade
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80">Data / Hora Banco</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80">Quem Apontou</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80 text-center w-16">Máq</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80">Operadora</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80 text-center">Lote / Lado</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80">Processo / Operação</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80 text-center">Horário</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80 text-right">Conforme</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80 text-right">Refugo</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80 text-right">Retrabalho</th>
                <th className="py-2.5 px-3 border-r border-zinc-800/80">Modificação no Banco</th>
                <th className="py-2.5 px-3">Observações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-mono text-[11px]">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-12 text-center text-zinc-500 font-sans">
                    Nenhum registro de log encontrado para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => {
                  const isManual = item.status_integridade === 'MANUAL_OK';
                  const isExcluido = item.tipo_registro === 'EXCLUSAO_AUDITADA';
                  const hasEdits = item.edicoes.length > 0;

                  return (
                    <tr
                      key={`${item.tipo_registro}:${item.id}`}
                      onClick={() => onSelectItem(item)}
                      className={`transition-colors cursor-pointer hover:bg-zinc-900/60 ${
                        idx % 2 === 0 ? 'bg-zinc-950' : 'bg-[#0a0a0c]'
                      } ${
                        !isManual
                          ? 'border-l-4 border-l-rose-500'
                          : 'border-l-4 border-l-emerald-500'
                      }`}
                    >
                      <td className="py-2 px-3 border-r border-zinc-850 text-center">
                        {isManual ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/70 text-emerald-300 font-black text-[10px]">
                            <CheckCircle2 size={12} className="text-emerald-400" />
                            <span>MANUAL</span>
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/70 text-rose-300 font-black text-[10px]"
                            title={item.motivo_flag.join('\n')}
                          >
                            <XCircle size={12} className="text-rose-400" />
                            <span>{isExcluido ? 'EXCLUÍDO' : 'ALTERADO'}</span>
                          </span>
                        )}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 text-zinc-300">
                        <div className="font-bold text-white">
                          {formatarDataHoraBanco(item.data_hora_banco)}
                        </div>
                        <div className="text-[10px] text-zinc-500">
                          Produção: {item.data_producao || '--'}
                        </div>
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850">
                        {item.quem_apontou === 'NÃO IDENTIFICADO' ? (
                          <span className="text-rose-400 font-black bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-800">
                            NÃO IDENTIFICADO
                          </span>
                        ) : item.quem_apontou === 'EXCLUÍDO DO BANCO' ? (
                          <span className="text-zinc-400 line-through">EXCLUÍDO</span>
                        ) : (
                          <span className="text-emerald-300 font-bold">{item.quem_apontou}</span>
                        )}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 text-center font-bold text-white">
                        {item.num_maquina}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 font-bold text-zinc-200">
                        {item.operadora_nome}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 text-center text-zinc-300">
                        <span className="font-semibold text-purple-400">{item.lote}</span>
                        {item.lado && item.lado !== '-' && (
                          <span className="text-zinc-500 text-[10px] ml-1">({item.lado})</span>
                        )}
                      </td>

                      <td
                        className="py-2 px-3 border-r border-zinc-850 text-zinc-200 max-w-[260px] truncate"
                        title={item.operacao_nome}
                      >
                        {item.operacao_nome}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 text-center text-zinc-400 text-[10px]">
                        {item.horario_inicio} ➔ {item.horario_termino}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 text-right font-black text-emerald-400">
                        {item.producao_conforme}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 text-right font-bold text-rose-400">
                        {item.refugo > 0 ? item.refugo : '-'}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 text-right font-bold text-amber-400">
                        {item.retrabalho > 0 ? item.retrabalho : '-'}
                      </td>

                      <td className="py-2 px-3 border-r border-zinc-850 max-w-[320px] truncate">
                        {!hasEdits ? (
                          <span className="text-zinc-500 text-[10px]">Intacto (Original)</span>
                        ) : (
                          <div className="space-y-0.5">
                            {item.edicoes.slice(0, 1).map((ed) => {
                              const campos = ed.campos_alterados || [];
                              const primeiro = campos[0];
                              return (
                                <div
                                  key={ed.id}
                                  className="text-[10px] text-amber-300 truncate"
                                  title={`${ed.usuario_login} às ${ed.hora}`}
                                >
                                  <span className="font-bold text-white">
                                    {ed.usuario_nome || ed.usuario_login.split('@')[0]}:
                                  </span>{' '}
                                  {primeiro ? (
                                    <span>
                                      {primeiro.label || primeiro.campo}:{' '}
                                      {String(primeiro.como_era)} ➔{' '}
                                      <strong className="text-amber-200">
                                        {String(primeiro.como_ficou)}
                                      </strong>
                                    </span>
                                  ) : (
                                    <span>{ed.acao}</span>
                                  )}
                                  {campos.length > 1 && (
                                    <span className="text-zinc-400 ml-1">
                                      (+{campos.length - 1})
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </td>

                      <td
                        className="py-2 px-3 text-zinc-400 text-[10px] max-w-[200px] truncate"
                        title={item.observacao}
                      >
                        {item.observacao || '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
