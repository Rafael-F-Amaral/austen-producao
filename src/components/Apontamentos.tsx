import { AnimatePresence } from 'motion/react';
import { Filter, Loader2, X } from 'lucide-react';
import { ApontamentoBlockCard } from './apontamentos/ApontamentoBlockCard';
import { ApontamentoDetailDrawer } from './apontamentos/ApontamentoDetailDrawer';
import { EncerrarSessaoModal } from './apontamentos/EncerrarSessaoModal';
import { SearchableSelect } from './apontamentos/SearchableSelect';
import { useApontamentosDia } from './apontamentos/useApontamentosDia';

export default function Apontamentos() {
  const {
    hojeIso,
    todayFormatted,
    currentUserName,
    filterMachine,
    setFilterMachine,
    filterOperator,
    setFilterOperator,
    operadoraOptions,
    maquinaOptions,
    isLoading,
    page,
    setPage,
    PAGE_SIZE,
    groupedBlocks,
    filteredBlocks,
    activeSessions,
    ocorrencias,
    selectedBlockKey,
    setSelectedBlockKey,
    selectedBlock,
    toggleGroup,
    modalEncerrarOpen,
    setModalEncerrarOpen,
    encerrarMaquina,
    encerrarHorarioTermino,
    setEncerrarHorarioTermino,
    handleOpenModalEncerrar,
    handleConfirmarEncerrarSessao,
  } = useApontamentosDia();

  return (
    <div
      className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 md:space-y-7 overflow-y-auto"
      id="apontamentos-view"
    >
      {/* HEADER DE COMANDO AUTORAL */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
        <div>
          <h2 className="font-mono text-lg md:text-xl font-extrabold uppercase tracking-[0.16em] text-white">
            REGISTRO DE APONTAMENTOS
          </h2>
          <p className="text-zinc-400 text-[11px] font-mono uppercase tracking-widest mt-0.5">
            FLUXO OPERACIONAL
          </p>
        </div>
      </div>

      {/* PAINEL DE CONTROLE DE FILTROS */}
      <div className="bg-[#0A0D14] border border-white/[0.08] rounded-xl p-4 sm:p-5 space-y-3 shadow-xl">
        {(filterOperator || filterMachine) && (
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => {
                setFilterOperator('');
                setFilterMachine('');
                setPage(0);
              }}
              className="px-2.5 py-1 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 hover:text-white rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 border border-white/10 transition-all cursor-pointer"
            >
              <X size={11} />
              <span>Limpar Filtros</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <SearchableSelect
            label="Filtrar por Operadora"
            value={filterOperator}
            onChange={(val: string) => {
              setFilterOperator(val);
              setPage(0);
            }}
            options={operadoraOptions}
            placeholder="Todas as operadoras..."
          />

          <SearchableSelect
            label="Filtrar por Máquina"
            value={filterMachine}
            onChange={(val: string) => {
              setFilterMachine(val);
              setPage(0);
            }}
            options={maquinaOptions}
            placeholder="Todas as máquinas..."
          />
        </div>
      </div>

      {/* AUDIT LOG LIST */}
      <div className="border border-white/[0.08] rounded-xl bg-[#090C12]/80 backdrop-blur-md p-4 sm:p-5 flex flex-col space-y-4">
        <div className="flex items-center justify-between mb-1 pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-widest font-extrabold text-white">
              HISTÓRICO DO DIA — {todayFormatted}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500 gap-3 font-mono text-xs">
            <Loader2 className="animate-spin text-[#22D3EE]" size={24} />
            <span>CARREGANDO HISTÓRICO...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBlocks
              .slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
              .map((block) => (
                <ApontamentoBlockCard
                  key={block.key}
                  block={block}
                  isExpanded={selectedBlockKey === block.key}
                  activeSessions={activeSessions}
                  ocorrencias={ocorrencias}
                  hojeIso={hojeIso}
                  todayFormatted={todayFormatted}
                  currentUserName={currentUserName}
                  onToggle={toggleGroup}
                />
              ))}

            {filteredBlocks.length === 0 && (
              <div className="text-center py-14 px-4 font-mono text-xs uppercase tracking-widest border-2 border-dashed border-zinc-800 rounded-xl space-y-3 bg-zinc-950/40">
                <div className="w-12 h-12 mx-auto rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
                  <Filter size={20} />
                </div>
                <div className="text-zinc-400 font-bold">
                  {groupedBlocks.length === 0
                    ? `Nenhum apontamento registrado para o turno de hoje (${todayFormatted}).`
                    : 'Nenhum apontamento encontrado para os filtros selecionados.'}
                </div>
                {(filterOperator || filterMachine) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterOperator('');
                      setFilterMachine('');
                      setPage(0);
                    }}
                    className="px-4 py-2 bg-[#22D3EE]/15 hover:bg-[#22D3EE]/25 text-[#22D3EE] border border-[#22D3EE]/40 rounded-xl font-bold text-xs uppercase transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <X size={13} />
                    <span>Limpar Filtros e Mostrar Todos</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {filteredBlocks.length > PAGE_SIZE && (
          <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-zinc-900/80 gap-3 font-mono text-xs text-zinc-400">
            <div>
              Mostrando <span className="text-white font-bold">{page * PAGE_SIZE + 1}</span> a{' '}
              <span className="text-white font-bold">
                {Math.min((page + 1) * PAGE_SIZE, filteredBlocks.length)}
              </span>{' '}
              de <span className="text-white font-bold">{filteredBlocks.length}</span>{' '}
              {filteredBlocks.length === 1 ? 'processo' : 'processos'}
            </div>
            <div className="flex gap-2">
              <button
                disabled={page === 0 || isLoading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-zinc-800 hover:text-white rounded transition-colors uppercase text-[10px] font-bold cursor-pointer"
              >
                Anterior
              </button>
              <button
                disabled={(page + 1) * PAGE_SIZE >= filteredBlocks.length || isLoading}
                onClick={() => setPage((p) => p + 1)}
                className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-zinc-800 hover:text-white rounded transition-colors uppercase text-[10px] font-bold cursor-pointer"
              >
                Próximo
              </button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedBlock && (
          <ApontamentoDetailDrawer
            selectedBlock={selectedBlock}
            activeSessions={activeSessions}
            hojeIso={hojeIso}
            todayFormatted={todayFormatted}
            isLoading={isLoading}
            onClose={() => setSelectedBlockKey(null)}
            onOpenEncerrar={handleOpenModalEncerrar}
          />
        )}
      </AnimatePresence>

      <EncerrarSessaoModal
        isOpen={modalEncerrarOpen}
        maquina={encerrarMaquina}
        horarioTermino={encerrarHorarioTermino}
        isLoading={isLoading}
        onHorarioChange={setEncerrarHorarioTermino}
        onClose={() => setModalEncerrarOpen(false)}
        onConfirm={handleConfirmarEncerrarSessao}
      />
    </div>
  );
}
