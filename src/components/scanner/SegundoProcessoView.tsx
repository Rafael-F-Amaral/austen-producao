import { Check, Clock, Folder, Loader2, Search, X, XCircle } from 'lucide-react';
import type { SessaoTrabalhoRow } from '../../types/database';
import type { LadoProducao, OperacaoItem } from '../../types/scanner';

interface SegundoProcessoViewProps {
  activeSession: SessaoTrabalhoRow;
  segundoProcHoraInicio: string;
  segundoProcOperacao: string;
  setSegundoProcOperacao: (val: string) => void;
  segundoProcSearchOperacao: string;
  setSegundoProcSearchOperacao: (val: string) => void;
  showSegundoProcOperacaoDropdown: boolean;
  setShowSegundoProcOperacaoDropdown: (val: boolean) => void;
  filteredSegundoProcOps: OperacaoItem[];
  segundoProcLote: string;
  setSegundoProcLote: (val: string) => void;
  segundoProcLado: LadoProducao;
  setSegundoProcLado: (val: LadoProducao) => void;
  segundoProcConforme: number | '';
  setSegundoProcConforme: (val: number | '') => void;
  showSegundoProcQualidade: boolean;
  setShowSegundoProcQualidade: (val: boolean) => void;
  segundoProcRetProprio: number | '';
  setSegundoProcRetProprio: (val: number | '') => void;
  segundoProcRetTerceiro: number | '';
  setSegundoProcRetTerceiro: (val: number | '') => void;
  segundoProcRefugo: number | '';
  setSegundoProcRefugo: (val: number | '') => void;
  isSavingSegundoProcesso: boolean;
  onFinalizar: () => void;
  onCancelar: () => void;
  onClose: () => void;
}

export function SegundoProcessoView({
  activeSession,
  segundoProcHoraInicio,
  segundoProcOperacao,
  setSegundoProcOperacao,
  segundoProcSearchOperacao,
  setSegundoProcSearchOperacao,
  showSegundoProcOperacaoDropdown,
  setShowSegundoProcOperacaoDropdown,
  filteredSegundoProcOps,
  segundoProcLote,
  setSegundoProcLote,
  segundoProcLado,
  setSegundoProcLado,
  segundoProcConforme,
  setSegundoProcConforme,
  showSegundoProcQualidade,
  setShowSegundoProcQualidade,
  segundoProcRetProprio,
  setSegundoProcRetProprio,
  segundoProcRetTerceiro,
  setSegundoProcRetTerceiro,
  segundoProcRefugo,
  setSegundoProcRefugo,
  isSavingSegundoProcesso,
  onFinalizar,
  onCancelar,
  onClose,
}: SegundoProcessoViewProps) {
  return (
    <div className="space-y-2.5 font-mono text-zinc-200 animate-in fade-in duration-200">
      <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-amber-500/40 space-y-2">
        <div className="flex justify-between items-center border-b border-white/10 pb-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-zinc-400">MÁQ</span>
              <span className="text-xl font-black text-emerald-400 font-mono leading-none">
                {activeSession.num_maquina}
              </span>
            </div>
            <div className="h-3.5 w-px bg-zinc-700 shrink-0" />
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[10px] uppercase font-bold text-zinc-400">OP:</span>
              <span className="text-xs sm:text-sm font-bold text-white uppercase truncate max-w-[150px]">
                {activeSession.operadora_nome}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer shrink-0 ml-1"
            title="Fechar"
          >
            <XCircle size={20} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <div className="bg-zinc-950/70 p-2 rounded-lg border border-zinc-800">
            <span className="text-zinc-500 block text-[9px] uppercase font-bold">
              Tipo / HE (Herdado)
            </span>
            <strong className="text-zinc-200 font-bold text-[11px] block truncate">
              {activeSession.tipo_maquina} ({activeSession.hora_extra === 's' ? 'Sim' : 'Não'})
            </strong>
          </div>
          <div className="bg-zinc-950/70 p-2 rounded-lg border border-amber-800/50">
            <span className="text-amber-400 block text-[9px] uppercase font-bold">
              Início 2º Processo
            </span>
            <div className="text-white font-black flex items-center gap-1 text-[11px]">
              <Clock size={12} className="text-amber-400 shrink-0" />
              <span>{segundoProcHoraInicio}</span>
              <span className="text-[8px] bg-amber-500/20 text-amber-300 px-1 py-0.2 rounded ml-auto uppercase font-bold">
                Fixo
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900/50 p-2.5 rounded-xl border border-white/10 space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-black uppercase tracking-wider text-white flex items-center gap-1.5">
            <Folder size={13} className="text-amber-400" />
            Nome do Processo (Operação) *
          </label>
          {segundoProcOperacao && (
            <span className="text-[10px] font-black text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.2 rounded-full truncate max-w-[150px]">
              ✓ {segundoProcOperacao}
            </span>
          )}
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-500">
            <Search size={14} />
          </div>
          <input
            type="text"
            value={segundoProcSearchOperacao}
            onChange={(e) => {
              setSegundoProcSearchOperacao(e.target.value);
              setShowSegundoProcOperacaoDropdown(true);
            }}
            onFocus={() => setShowSegundoProcOperacaoDropdown(true)}
            placeholder="Buscar operação do 2º processo..."
            className="w-full h-9 bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 text-xs text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-600"
          />
        </div>

        {showSegundoProcOperacaoDropdown && (
          <div className="max-h-36 overflow-y-auto space-y-1 bg-zinc-950 p-1.5 rounded-lg border border-zinc-800 shadow-xl">
            {filteredSegundoProcOps.length > 0 ? (
              filteredSegundoProcOps.map((op, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSegundoProcOperacao(op.operacao_nome);
                    setSegundoProcSearchOperacao('');
                    setShowSegundoProcOperacaoDropdown(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors flex items-center justify-between cursor-pointer ${
                    segundoProcOperacao === op.operacao_nome
                      ? 'bg-amber-600 text-white font-bold'
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  <span className="truncate">{op.operacao_nome}</span>
                  <span className="text-[9px] text-zinc-500 shrink-0 ml-1">
                    {op.tipo_maquina}
                  </span>
                </button>
              ))
            ) : (
              <p className="text-[11px] text-zinc-500 p-2 text-center">
                Nenhuma operação encontrada.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="bg-zinc-900/50 p-2.5 rounded-xl border border-white/10 space-y-1.5">
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-zinc-300 block">
              Lote *
            </label>
            <input
              type="text"
              value={segundoProcLote}
              onChange={(e) => setSegundoProcLote(e.target.value)}
              placeholder="Ex: 12, L-43..."
              className="w-full h-9 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 text-xs font-bold text-white text-center focus:outline-none focus:border-amber-500 uppercase"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-zinc-300 block">
              Lado
            </label>
            <div className="grid grid-cols-3 gap-1 h-9">
              {(['Esquerdo', 'Único', 'Direito'] as const).map((ld) => (
                <button
                  key={ld}
                  type="button"
                  onClick={() => setSegundoProcLado(ld)}
                  className={`text-[9px] font-bold uppercase rounded transition-all flex items-center justify-center cursor-pointer ${
                    segundoProcLado === ld
                      ? 'bg-amber-600 text-white font-black shadow'
                      : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-white'
                  }`}
                >
                  {ld === 'Esquerdo' ? 'Esq' : ld === 'Direito' ? 'Dir' : 'Único'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900/50 p-2.5 rounded-xl border border-white/10 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-black uppercase tracking-wider text-emerald-400">
            Peças Conformes *
          </label>
          <button
            type="button"
            onClick={() => setShowSegundoProcQualidade(!showSegundoProcQualidade)}
            className="text-[10px] text-zinc-400 hover:text-white underline font-medium cursor-pointer"
          >
            {showSegundoProcQualidade ? 'Ocultar Qualidade' : '+ Retrabalho / Refugo'}
          </button>
        </div>

        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={segundoProcConforme}
          onChange={(e) =>
            setSegundoProcConforme(e.target.value === '' ? '' : Number(e.target.value))
          }
          placeholder="Digite a quantidade de peças"
          className="w-full h-11 bg-zinc-950 border border-zinc-700 rounded-lg px-3 text-2xl font-black text-center text-white focus:outline-none focus:border-emerald-500 placeholder:text-xs placeholder:text-zinc-600"
        />

        {showSegundoProcQualidade && (
          <div className="grid grid-cols-3 gap-1.5 pt-1.5 border-t border-zinc-800 text-[11px]">
            <div className="space-y-1">
              <span className="text-zinc-400 block text-[9px] uppercase font-bold">
                Ret. Próprio
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={segundoProcRetProprio}
                onChange={(e) =>
                  setSegundoProcRetProprio(
                    e.target.value === '' ? '' : Number(e.target.value)
                  )
                }
                placeholder="0"
                className="w-full h-8 bg-zinc-950 border border-zinc-800 rounded text-center text-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <span className="text-zinc-400 block text-[9px] uppercase font-bold">
                Ret. Terceiro
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={segundoProcRetTerceiro}
                onChange={(e) =>
                  setSegundoProcRetTerceiro(
                    e.target.value === '' ? '' : Number(e.target.value)
                  )
                }
                placeholder="0"
                className="w-full h-8 bg-zinc-950 border border-zinc-800 rounded text-center text-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <span className="text-rose-400 block text-[9px] uppercase font-bold">Refugo</span>
              <input
                type="text"
                inputMode="numeric"
                value={segundoProcRefugo}
                onChange={(e) =>
                  setSegundoProcRefugo(e.target.value === '' ? '' : Number(e.target.value))
                }
                placeholder="0"
                className="w-full h-8 bg-zinc-950 border border-zinc-800 rounded text-center text-white text-xs"
              />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onFinalizar}
          disabled={isSavingSegundoProcesso || !segundoProcOperacao || !segundoProcLote}
          className="w-full h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          {isSavingSegundoProcesso ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Finalizando e Retomando 1º Processo...</span>
            </>
          ) : (
            <>
              <Check size={16} />
              <span>Finalizar 2º Processo e Retomar 1º</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onCancelar}
          disabled={isSavingSegundoProcesso}
          className="w-full h-8 bg-transparent hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-[11px] font-bold uppercase rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <X size={13} />
          <span>Cancelar 2º Processo (Reverter ao 1º)</span>
        </button>
      </div>
    </div>
  );
}
