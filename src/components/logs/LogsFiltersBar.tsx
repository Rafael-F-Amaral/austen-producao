import { Search } from 'lucide-react';

interface LogsFiltersBarProps {
  filtroTexto: string;
  onFiltroTextoChange: (val: string) => void;
  filtroStatus: 'TODOS' | 'MANUAL_OK' | 'ALTERADO_OU_NAO_MANUAL';
  onFiltroStatusChange: (val: 'TODOS' | 'MANUAL_OK' | 'ALTERADO_OU_NAO_MANUAL') => void;
  filtroDataPeriodo: string;
  onFiltroDataPeriodoChange: (val: string) => void;
  dataEspecifica: string;
  onDataEspecificaChange: (val: string) => void;
  filtroApontadora: string;
  onFiltroApontadoraChange: (val: string) => void;
  filtroMaquina: string;
  onFiltroMaquinaChange: (val: string) => void;
  availableApontadoras: string[];
  availableMaquinas: string[];
}

export function LogsFiltersBar({
  filtroTexto,
  onFiltroTextoChange,
  filtroStatus,
  onFiltroStatusChange,
  filtroDataPeriodo,
  onFiltroDataPeriodoChange,
  dataEspecifica,
  onDataEspecificaChange,
  filtroApontadora,
  onFiltroApontadoraChange,
  filtroMaquina,
  onFiltroMaquinaChange,
  availableApontadoras,
  availableMaquinas,
}: LogsFiltersBarProps) {
  return (
    <section className="border-b border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
      <div className="max-w-[1920px] mx-auto space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div className="space-y-1 lg:col-span-2">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
              Buscar Qualquer Informação
            </label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Operadora, máquina, lote, processo, apontadora..."
                value={filtroTexto}
                onChange={(e) => onFiltroTextoChange(e.target.value)}
                className="w-full h-8 bg-zinc-950 border border-zinc-700 rounded-lg pl-8 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
              Status Integridade
            </label>
            <select
              value={filtroStatus}
              onChange={(e) =>
                onFiltroStatusChange(
                  e.target.value as 'TODOS' | 'MANUAL_OK' | 'ALTERADO_OU_NAO_MANUAL'
                )
              }
              className="w-full h-8 bg-zinc-950 border border-zinc-700 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="TODOS">Todos os Status</option>
              <option value="MANUAL_OK">✓ Somente Manuais (Verde)</option>
              <option value="ALTERADO_OU_NAO_MANUAL">
                ✗ Somente Alterados / Bugs (Vermelho)
              </option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
              Período de Entrada
            </label>
            <select
              value={filtroDataPeriodo}
              onChange={(e) => onFiltroDataPeriodoChange(e.target.value)}
              className="w-full h-8 bg-zinc-950 border border-zinc-700 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="HOJE">Hoje</option>
              <option value="ONTEM">Ontem</option>
              <option value="7_DIAS">Últimos 7 Dias</option>
              <option value="TODOS">Todos os Registros</option>
              <option value="ESPECIFICA">Data Específica...</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
              Quem Apontou
            </label>
            <select
              value={filtroApontadora}
              onChange={(e) => onFiltroApontadoraChange(e.target.value)}
              className="w-full h-8 bg-zinc-950 border border-zinc-700 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="TODAS">Todas ({availableApontadoras.length})</option>
              {availableApontadoras.map((ap) => (
                <option key={ap} value={ap}>
                  {ap}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
              Máquina
            </label>
            <select
              value={filtroMaquina}
              onChange={(e) => onFiltroMaquinaChange(e.target.value)}
              className="w-full h-8 bg-zinc-950 border border-zinc-700 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="TODAS">Todas ({availableMaquinas.length})</option>
              {availableMaquinas.map((m) => (
                <option key={m} value={m}>
                  Máq {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtroDataPeriodo === 'ESPECIFICA' && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[11px] text-zinc-400">Escolha o dia:</span>
            <input
              type="date"
              value={dataEspecifica}
              onChange={(e) => onDataEspecificaChange(e.target.value)}
              className="h-8 bg-zinc-950 border border-zinc-700 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}
      </div>
    </section>
  );
}
