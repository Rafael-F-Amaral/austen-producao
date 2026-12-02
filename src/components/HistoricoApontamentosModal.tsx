import { formatarDataLabel } from '../lib/dateUtils';
import { HistoricoAccordionCard } from './historico/HistoricoAccordionCard';
import { HistoricoFiltersDeck } from './historico/HistoricoFiltersDeck';
import { useHistoricoApontamentos } from './historico/useHistoricoApontamentos';

interface Props {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function HistoricoApontamentos({ isOpen }: Props = {}) {
  const {
    hojeIso,
    filtroApontadora,
    setFiltroApontadora,
    filtroOperadora,
    setFiltroOperadora,
    filtroMaquina,
    setFiltroMaquina,
    filtroData,
    setFiltroData,
    listaDatas,
    dateFilteredApontamentos,
    nomesApontadorasDisponiveis,
    contagemPorApontadora,
    contagemPorData,
    operadorasEscaneadas,
    maquinasEscaneadas,
    accordionGroups,
    openGroups,
    openSubGroups,
    toggleAccordion,
    toggleSubGroup,
    resetOpenGroups,
  } = useHistoricoApontamentos();

  const isFiltroAtivo = Boolean(filtroOperadora || filtroMaquina || filtroApontadora);
  const isSubFiltroAtivo = Boolean(filtroOperadora || filtroMaquina);

  const totalProduzido = accordionGroups.reduce((acc, g) => acc + (g.totalPecas || 0), 0);
  const totalRefugo = accordionGroups.reduce((acc, g) => acc + (g.totalRefugo || 0), 0);
  const taxaRefugo = totalProduzido + totalRefugo > 0
    ? ((totalRefugo / (totalProduzido + totalRefugo)) * 100).toFixed(1)
    : '0.0';
  const estacoesNoDia = new Set(accordionGroups.map((g) => g.maquina)).size;

  if (isOpen === false) return null;

  return (
    <div
      className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full relative z-10 font-sans select-none overflow-y-auto"
      id="historico-view"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
        <div>
          <h2 className="font-mono text-lg md:text-xl font-extrabold uppercase tracking-[0.16em] text-white">
            HISTÓRICO DE PRODUÇÃO
          </h2>
          <p className="text-zinc-400 text-xs font-mono uppercase tracking-widest mt-1">
            REGISTROS OPERACIONAIS E CONSOLIDAÇÃO DIÁRIA
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px]">
          <span className="px-2.5 py-1 rounded-md bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/30 uppercase font-bold">
            EM ANDAMENTO
          </span>
          <span className="px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 uppercase font-bold">
            PARADA DE MÁQUINA
          </span>
          <span className="px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-400 border border-zinc-700 uppercase font-bold">
            ENCERRADO
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="rounded-xl border border-white/[0.06] bg-[#0B0E14] px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            Produzido
          </div>
          <div className="text-base sm:text-xl font-mono font-extrabold text-[#22D3EE] mt-0.5">
            {totalProduzido.toLocaleString('pt-BR')} <span className="text-[10px] text-zinc-400 font-normal">pçs</span>
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-[#0B0E14] px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            Refugo
          </div>
          <div className="text-base sm:text-xl font-mono font-extrabold text-amber-400 mt-0.5">
            {taxaRefugo}% <span className="text-[10px] text-zinc-400 font-normal">({totalRefugo})</span>
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-[#0B0E14] px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            Estações
          </div>
          <div className="text-base sm:text-xl font-mono font-extrabold text-white mt-0.5">
            {estacoesNoDia} <span className="text-[10px] text-zinc-400 font-normal">ativas</span>
          </div>
        </div>
      </div>

      <HistoricoFiltersDeck
        hojeIso={hojeIso}
        filtroApontadora={filtroApontadora}
        setFiltroApontadora={setFiltroApontadora}
        filtroData={filtroData}
        setFiltroData={setFiltroData}
        filtroOperadora={filtroOperadora}
        setFiltroOperadora={setFiltroOperadora}
        filtroMaquina={filtroMaquina}
        setFiltroMaquina={setFiltroMaquina}
        totalDateFiltered={dateFilteredApontamentos.length}
        nomesApontadorasDisponiveis={nomesApontadorasDisponiveis}
        contagemPorApontadora={contagemPorApontadora}
        listaDatas={listaDatas}
        contagemPorData={contagemPorData}
        operadorasEscaneadas={operadorasEscaneadas}
        maquinasEscaneadas={maquinasEscaneadas}
        onResetGroups={resetOpenGroups}
      />

      <div className="flex flex-col gap-3">
        {accordionGroups.length === 0 ? (
          <div className="text-center text-zinc-500 text-xs py-16 px-4 font-mono border border-white/[0.06] rounded-xl bg-[#0A0D14]">
            <p className="font-bold text-zinc-300 uppercase tracking-wider">
              {isFiltroAtivo
                ? 'Nenhum registro de produção encontrado para os filtros selecionados.'
                : `Nenhum registro de produção encontrado para ${formatarDataLabel(filtroData)}.`}
            </p>
            {filtroData === hojeIso && !isFiltroAtivo && (
              <p className="text-[11px] text-zinc-500 mt-1.5 uppercase tracking-wide">
                Conforme as estações forem apontadas hoje, os registros serão sincronizados em tempo
                real.
              </p>
            )}
          </div>
        ) : (
          accordionGroups.map((grp, index) => {
            const isExpanded =
              openGroups[grp.key] !== undefined
                ? Boolean(openGroups[grp.key])
                : Boolean(isSubFiltroAtivo);

            return (
              <HistoricoAccordionCard
                key={grp.key}
                group={grp}
                isUltimoApontamento={index === 0}
                isExpanded={isExpanded}
                openSubGroups={openSubGroups}
                onToggleAccordion={toggleAccordion}
                onToggleSubGroup={toggleSubGroup}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
