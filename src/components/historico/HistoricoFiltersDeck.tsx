import { ChevronDown } from 'lucide-react';
import { formatarDataBr } from '../../lib/dateUtils';

interface HistoricoFiltersDeckProps {
  hojeIso: string;
  filtroApontadora: string;
  setFiltroApontadora: (val: string) => void;
  filtroData: string;
  setFiltroData: (val: string) => void;
  filtroOperadora: string;
  setFiltroOperadora: (val: string) => void;
  filtroMaquina: string;
  setFiltroMaquina: (val: string) => void;
  totalDateFiltered: number;
  nomesApontadorasDisponiveis: string[];
  contagemPorApontadora: Map<string, number>;
  listaDatas: string[];
  contagemPorData: Map<string, number>;
  operadorasEscaneadas: Array<{ nome: string; count: number }>;
  maquinasEscaneadas: Array<{ numero: string; count: number }>;
  onResetGroups: () => void;
}

export function HistoricoFiltersDeck({
  hojeIso,
  filtroApontadora,
  setFiltroApontadora,
  filtroData,
  setFiltroData,
  filtroOperadora,
  setFiltroOperadora,
  filtroMaquina,
  setFiltroMaquina,
  totalDateFiltered,
  nomesApontadorasDisponiveis,
  contagemPorApontadora,
  listaDatas,
  contagemPorData,
  operadorasEscaneadas,
  maquinasEscaneadas,
  onResetGroups,
}: HistoricoFiltersDeckProps) {
  return (
    <div className="p-4 sm:p-5 bg-[#0A0D14] border border-white/[0.08] rounded-xl flex flex-col gap-3 shadow-xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
            Apontadora
          </span>
          <div className="relative">
            <select
              id="filtro-apontadora-select"
              value={filtroApontadora}
              onChange={(e) => {
                setFiltroApontadora(e.target.value);
                setFiltroOperadora('');
                setFiltroMaquina('');
                onResetGroups();
              }}
              className="w-full appearance-none bg-[#0E131F] border border-white/[0.1] hover:border-white/20 focus:border-[#05DF72] rounded-lg px-3 py-2 pr-8 text-xs font-mono font-semibold text-zinc-200 focus:outline-none transition-colors cursor-pointer"
            >
              <option value="">Todas as Apontadoras ({totalDateFiltered})</option>
              {nomesApontadorasDisponiveis.map((nome) => {
                const count = contagemPorApontadora.get(nome.toLowerCase()) || 0;
                return (
                  <option key={nome} value={nome}>
                    {nome} ({count})
                  </option>
                );
              })}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
            Data do Registro
          </span>
          <div className="relative">
            <select
              id="filtro-data-select"
              value={filtroData}
              onChange={(e) => {
                setFiltroData(e.target.value);
                setFiltroOperadora('');
                setFiltroMaquina('');
                onResetGroups();
              }}
              className="w-full appearance-none bg-[#0E131F] border border-white/[0.1] hover:border-white/20 focus:border-[#05DF72] rounded-lg px-3 py-2 pr-8 text-xs font-mono font-semibold text-zinc-200 focus:outline-none transition-colors cursor-pointer"
            >
              {listaDatas.map((d) => {
                const count = contagemPorData.get(d) || 0;
                const isHoje = d === hojeIso;
                return (
                  <option key={d} value={d}>
                    {formatarDataBr(d)} {isHoje ? '(Hoje)' : ''} {count > 0 ? `(${count})` : ''}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
            Operadora Designada
          </span>
          <div className="relative">
            <select
              id="filtro-operadora-select"
              value={filtroOperadora}
              onChange={(e) => {
                setFiltroOperadora(e.target.value);
                onResetGroups();
              }}
              className="w-full appearance-none bg-[#0E131F] border border-white/[0.1] hover:border-white/20 focus:border-[#05DF72] rounded-lg px-3 py-2 pr-8 text-xs font-mono font-semibold text-zinc-200 focus:outline-none transition-colors cursor-pointer truncate"
            >
              <option value="">Todas as Operadoras ({operadorasEscaneadas.length})</option>
              {operadorasEscaneadas.map((op) => (
                <option key={op.nome} value={op.nome}>
                  {op.nome} ({op.count})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
            Estação / Máquina
          </span>
          <div className="relative">
            <select
              id="filtro-maquina-select"
              value={filtroMaquina}
              onChange={(e) => {
                setFiltroMaquina(e.target.value);
                onResetGroups();
              }}
              className="w-full appearance-none bg-[#0E131F] border border-white/[0.1] hover:border-white/20 focus:border-[#05DF72] rounded-lg px-3 py-2 pr-8 text-xs font-mono font-semibold text-zinc-200 focus:outline-none transition-colors cursor-pointer truncate"
            >
              <option value="">Todas as Máquinas ({maquinasEscaneadas.length})</option>
              {maquinasEscaneadas.map((m) => (
                <option key={m.numero} value={m.numero}>
                  MÁQ: {m.numero} ({m.count})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
