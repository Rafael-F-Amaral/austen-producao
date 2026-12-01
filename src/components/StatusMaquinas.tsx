import { MachineCard } from './statusMaquinas/MachineCard';
import { useStatusMaquinas } from './statusMaquinas/useStatusMaquinas';

export default function StatusMaquinas() {
  const {
    loading,
    cronogramaPausas,
    currentTime,
    sortedMachines,
    paginatedMachines,
    telemetryCounts,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    totalPages,
  } = useStatusMaquinas();

  if (loading) {
    return (
      <div
        className="flex-1 flex items-center justify-center p-8 min-h-[400px]"
        id="status-maquinas-loading"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#5ccb5f] border-t-transparent rounded-full animate-spin" />
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 font-bold">
            Carregando Telemetria...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 md:space-y-7 overflow-y-auto"
      id="status-maquinas-view"
    >
      {/* HEADER DE TELEMETRIA DO PARQUE FABRIL */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div>
          <h2 className="font-mono text-lg md:text-xl font-extrabold uppercase tracking-[0.16em] text-white">
            CONTROLE DE MÁQUINAS
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#05DF72]/10 border border-[#05DF72]/30 text-[#05DF72] text-xs font-mono font-bold">
            <span>{telemetryCounts.prod} EM PRODUÇÃO</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
            <span>{telemetryCounts.pau} PAUSADAS</span>
          </div>
          {telemetryCounts.man > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono font-bold">
              <span>{telemetryCounts.man} MANUTENÇÃO</span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-zinc-400 text-xs font-mono font-bold">
            <span>{telemetryCounts.off} DESLIGADAS</span>
          </div>
        </div>
      </div>

      {/* GRADE DE ESTAÇÕES / MÁQUINAS COMPACTA */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3">
        {paginatedMachines.map((m) => (
          <MachineCard
            key={m.id}
            machine={m}
            currentTime={currentTime}
            cronogramaPausas={cronogramaPausas}
          />
        ))}
      </div>

      {sortedMachines.length === 0 && (
        <div className="py-16 text-center text-zinc-500 font-sans uppercase tracking-widest text-xs border border-zinc-800 rounded-2xl bg-zinc-950/40">
          Nenhuma máquina cadastrada no sistema
        </div>
      )}

      {/* PAGINATION CONTROLS */}
      {sortedMachines.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-950/60 border border-white/20 rounded-xl p-4 font-mono text-[11px] text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="uppercase text-zinc-500 font-bold tracking-wider">Mostrando</span>
            <span className="text-zinc-200 font-black">
              {Math.min(sortedMachines.length, (currentPage - 1) * itemsPerPage + 1)}
            </span>
            <span className="text-zinc-600">-</span>
            <span className="text-zinc-200 font-black">
              {Math.min(sortedMachines.length, currentPage * itemsPerPage)}
            </span>
            <span className="uppercase text-zinc-500 font-bold tracking-wider">de</span>
            <span className="text-zinc-200 font-black">{sortedMachines.length}</span>
            <span className="uppercase text-zinc-500 font-bold tracking-wider">máquinas</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded border border-white/20 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-zinc-900 text-zinc-300 font-bold transition-all uppercase cursor-pointer"
            >
              Anterior
            </button>
            <div className="px-3 py-1.5 rounded border border-white/20 bg-zinc-950 text-zinc-300 font-black">
              {currentPage} / {totalPages}
            </div>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded border border-white/20 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-zinc-900 text-zinc-300 font-bold transition-all uppercase cursor-pointer"
            >
              Próximo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
