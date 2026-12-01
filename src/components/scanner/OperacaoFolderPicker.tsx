import React from 'react';
import { motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Folder,
  FolderOpen,
  Search,
  X,
} from 'lucide-react';
import { getOpFolderPath } from '../../domain/operacoesTree';
import type { OperacaoItem, OperacoesFolderTree } from '../../types/scanner';

interface OperacaoFolderPickerProps {
  formTipoMaquina: string;
  formOperacao: string;
  operacaoSearchQuery: string;
  folderPath: string[];
  folderTree: OperacoesFolderTree;
  rootCategories: string[];
  diversosSubfolders: string[];
  searchedOperations: OperacaoItem[];
  onSearchChange: (val: string) => void;
  onSelectOperacao: (opNome: string) => void;
  onSetFolderPath: React.Dispatch<React.SetStateAction<string[]>>;
  onBackToOperadora: () => void;
  onContinue: () => void;
}

export function OperacaoFolderPicker({
  formTipoMaquina,
  formOperacao,
  operacaoSearchQuery,
  folderPath,
  folderTree,
  rootCategories,
  diversosSubfolders,
  searchedOperations,
  onSearchChange,
  onSelectOperacao,
  onSetFolderPath,
  onBackToOperadora,
  onContinue,
}: OperacaoFolderPickerProps) {
  return (
    <motion.div
      key="operacao"
      initial={{ opacity: 0, x: 15 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -15 }}
      transition={{ duration: 0.2 }}
      className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 sm:p-4 flex flex-col gap-3 shadow-xl"
    >
      <div className="flex items-center justify-between">
        <label className="text-[15px] font-mono uppercase tracking-wider text-white font-black flex items-center gap-2">
          <Folder size={18} className="text-emerald-400" />
          Seleção da Operação
        </label>
        {formTipoMaquina && (
          <span className="text-[11px] font-mono font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 rounded-full uppercase">
            Máq: <strong className="text-emerald-400">{formTipoMaquina}</strong>
          </span>
        )}
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
          <Search size={18} />
        </div>
        <input
          type="text"
          value={operacaoSearchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Pesquisar operação por nome..."
          className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-zinc-500 font-mono text-[14px] focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors shadow-inner"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        {operacaoSearchQuery.trim() && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Limpar pesquisa"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {formOperacao && (
        <div className="bg-emerald-950/80 border border-emerald-500/40 rounded-xl p-2.5 flex items-center justify-between font-mono animate-fadeIn">
          <div className="flex items-center gap-2 min-w-0 pr-2">
            <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-zinc-400 uppercase tracking-widest block font-bold">
                Operação Selecionada:
              </span>
              <span className="text-white font-black text-[14px] uppercase truncate block leading-tight">
                {formOperacao}
              </span>
            </div>
          </div>
          <span className="text-[11px] font-black bg-emerald-500 text-black px-2 py-0.5 rounded-full shrink-0 uppercase tracking-wider">
            OK
          </span>
        </div>
      )}

      {operacaoSearchQuery.trim() ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1 text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
            <span>
              Resultados: <strong className="text-emerald-400">{searchedOperations.length}</strong>
            </span>
            {searchedOperations.length > 0 && (
              <span className="text-zinc-500">Toque para selecionar</span>
            )}
          </div>

          <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
            {searchedOperations.length === 0 ? (
              <div className="p-6 text-center text-zinc-400 text-[14px] font-mono flex flex-col items-center gap-2 bg-zinc-900/40 border border-zinc-800/80 rounded-xl">
                <span>Nenhuma operação encontrada para &quot;{operacaoSearchQuery}&quot;.</span>
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-xs text-emerald-400 underline font-bold uppercase cursor-pointer hover:text-emerald-300 pt-1"
                >
                  Limpar pesquisa e ver pastas
                </button>
              </div>
            ) : (
              searchedOperations.map((op) => {
                const isSelected =
                  formOperacao.trim().toUpperCase() === op.operacao_nome.trim().toUpperCase();
                const folderPathStr = getOpFolderPath(op);

                return (
                  <button
                    key={op.operacao_nome}
                    type="button"
                    onClick={() => onSelectOperacao(op.operacao_nome)}
                    className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all select-none text-left active:scale-[0.98] ${
                      isSelected
                        ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-900/40'
                        : 'bg-zinc-900/90 hover:bg-zinc-800 border-zinc-800 text-zinc-100 hover:border-zinc-700'
                    }`}
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    <div className="min-w-0 pr-3">
                      <div
                        className={`font-mono text-[14px] font-black uppercase leading-snug ${
                          isSelected ? 'text-white' : 'text-zinc-200'
                        }`}
                      >
                        {op.operacao_nome}
                      </div>
                      <div
                        className={`text-[11px] font-mono font-semibold mt-1 flex items-center gap-1 ${
                          isSelected ? 'text-emerald-100' : 'text-zinc-400'
                        }`}
                      >
                        <Folder size={12} className="shrink-0" />
                        <span className="truncate">{folderPathStr}</span>
                      </div>
                    </div>

                    <div
                      className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-white text-emerald-700 shadow'
                          : 'bg-zinc-800 text-zinc-600 border border-zinc-700'
                      }`}
                    >
                      {isSelected ? (
                        <Check size={18} strokeWidth={3} />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-zinc-600" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="bg-zinc-900 border border-zinc-800/90 rounded-xl px-3 py-2 flex items-center font-mono text-[13px] shadow-inner">
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none py-0.5 w-full">
              <button
                type="button"
                onClick={() => onSetFolderPath([])}
                className={`flex items-center gap-1 font-bold uppercase transition-colors px-1 py-0.5 rounded cursor-pointer ${
                  folderPath.length === 0
                    ? 'text-emerald-400 font-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Folder size={15} />
                <span>Pastas</span>
              </button>

              {folderPath.map((crumb, idx) => {
                const isLast = idx === folderPath.length - 1;
                return (
                  <React.Fragment key={crumb}>
                    <ChevronRight size={13} className="text-zinc-600 shrink-0" />
                    <button
                      type="button"
                      onClick={() => onSetFolderPath(folderPath.slice(0, idx + 1))}
                      className={`flex items-center gap-1 uppercase transition-colors px-1 py-0.5 rounded cursor-pointer ${
                        isLast
                          ? 'text-emerald-300 font-black'
                          : 'text-zinc-400 hover:text-white font-bold'
                      }`}
                    >
                      {isLast ? (
                        <FolderOpen size={15} className="text-emerald-400 shrink-0" />
                      ) : (
                        <Folder size={14} className="text-zinc-500 shrink-0" />
                      )}
                      <span className="truncate max-w-[150px]">{crumb}</span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {folderPath.length === 0 && (
            <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto pr-1">
              {rootCategories.length === 0 ? (
                <div className="p-6 text-center text-zinc-400 text-[14px] font-mono">
                  Nenhuma categoria encontrada para esta máquina ({formTipoMaquina || 'Padrão'}).
                </div>
              ) : (
                rootCategories.map((cat) => {
                  const isGroup = folderTree[cat]?.isFolderGroup;
                  let count = 0;
                  let subText = '';
                  let hasSelectedOp = false;

                  if (isGroup) {
                    const subMap = folderTree[cat]?.subfolders || {};
                    const subCount = Object.keys(subMap).length;
                    count = Object.values(subMap).reduce((acc, curr) => acc + curr.length, 0);
                    subText = `${subCount} categorias / ${count} operações`;
                    hasSelectedOp =
                      Boolean(formOperacao) &&
                      Object.values(subMap).some((ops) =>
                        ops.some((o) => o.operacao_nome.toUpperCase() === formOperacao.toUpperCase())
                      );
                  } else {
                    const ops = folderTree[cat]?.operations || [];
                    count = ops.length;
                    subText = `${count} ${count === 1 ? 'operação' : 'operações'}`;
                    hasSelectedOp =
                      Boolean(formOperacao) &&
                      ops.some((o) => o.operacao_nome.toUpperCase() === formOperacao.toUpperCase());
                  }

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSetFolderPath([cat])}
                      className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all active:scale-[0.98] select-none text-left ${
                        hasSelectedOp
                          ? 'bg-emerald-950/50 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                          : 'bg-zinc-900/90 hover:bg-zinc-800/90 border-zinc-800 hover:border-zinc-700'
                      }`}
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2">
                        <div
                          className={`p-2.5 rounded-xl shrink-0 ${
                            hasSelectedOp
                              ? 'bg-emerald-500 text-black shadow-md'
                              : 'bg-zinc-800 text-emerald-400 border border-zinc-700'
                          }`}
                        >
                          <Folder size={20} />
                        </div>
                        <div className="truncate">
                          <div
                            className={`font-mono font-black text-[15px] uppercase tracking-wide truncate ${
                              hasSelectedOp ? 'text-white' : 'text-zinc-200'
                            }`}
                          >
                            {cat}
                          </div>
                          <div className="text-[12px] text-zinc-400 font-mono font-medium">
                            {subText}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-zinc-500 shrink-0">
                        {hasSelectedOp && (
                          <span className="text-[11px] font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-500/40 px-2 py-0.5 rounded-full mr-1">
                            Escolhida
                          </span>
                        )}
                        <ChevronRight size={18} className="text-zinc-400" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {folderPath.length === 1 && folderPath[0] === 'DIVERSOS' && (
            <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto pr-1">
              {diversosSubfolders.length === 0 ? (
                <div className="p-6 text-center text-zinc-400 text-[14px] font-mono">
                  Nenhuma subpasta encontrada nesta máquina.
                </div>
              ) : (
                diversosSubfolders.map((subCat) => {
                  const ops = folderTree.DIVERSOS?.subfolders?.[subCat] || [];
                  const hasSelectedOp =
                    Boolean(formOperacao) &&
                    ops.some((o) => o.operacao_nome.toUpperCase() === formOperacao.toUpperCase());

                  return (
                    <button
                      key={subCat}
                      type="button"
                      onClick={() => onSetFolderPath(['DIVERSOS', subCat])}
                      className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all active:scale-[0.98] select-none text-left ${
                        hasSelectedOp
                          ? 'bg-emerald-950/50 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                          : 'bg-zinc-900/90 hover:bg-zinc-800/90 border-zinc-800 hover:border-zinc-700'
                      }`}
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2">
                        <div
                          className={`p-2 rounded-xl shrink-0 ${
                            hasSelectedOp
                              ? 'bg-emerald-500 text-black shadow-md'
                              : 'bg-zinc-800 text-emerald-400 border border-zinc-700'
                          }`}
                        >
                          <FolderOpen size={18} />
                        </div>
                        <div className="truncate">
                          <div
                            className={`font-mono font-black text-[14px] uppercase tracking-wide truncate ${
                              hasSelectedOp ? 'text-white' : 'text-zinc-200'
                            }`}
                          >
                            {subCat}
                          </div>
                          <div className="text-[12px] text-zinc-400 font-mono font-medium">
                            {ops.length} {ops.length === 1 ? 'operação' : 'operações'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-zinc-500 shrink-0">
                        {hasSelectedOp && (
                          <span className="text-[11px] font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-500/40 px-2 py-0.5 rounded-full mr-1">
                            Escolhida
                          </span>
                        )}
                        <ChevronRight size={18} className="text-zinc-400" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {((folderPath.length === 1 && folderPath[0] !== 'DIVERSOS') ||
            (folderPath.length === 2 && folderPath[0] === 'DIVERSOS')) && (
            <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto pr-1">
              {(() => {
                const currentOps =
                  folderPath.length === 1
                    ? folderTree[folderPath[0]]?.operations || []
                    : folderTree.DIVERSOS?.subfolders?.[folderPath[1]] || [];

                if (currentOps.length === 0) {
                  return (
                    <div className="p-6 text-center text-zinc-400 text-[14px] font-mono">
                      Nenhuma operação compatível para este posto.
                    </div>
                  );
                }

                return currentOps.map((op) => {
                  const isSelected =
                    formOperacao.trim().toUpperCase() === op.operacao_nome.trim().toUpperCase();

                  return (
                    <button
                      key={op.operacao_nome}
                      type="button"
                      onClick={() => onSelectOperacao(op.operacao_nome)}
                      className={`w-full p-3.5 rounded-xl border flex items-center justify-between transition-all select-none text-left active:scale-[0.98] ${
                        isSelected
                          ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-900/40'
                          : 'bg-zinc-900/90 hover:bg-zinc-800 border-zinc-800 text-zinc-100 hover:border-zinc-700'
                      }`}
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      <div className="min-w-0 pr-3">
                        <div
                          className={`font-mono text-[14px] font-black uppercase leading-snug ${
                            isSelected ? 'text-white' : 'text-zinc-200'
                          }`}
                        >
                          {op.operacao_nome}
                        </div>
                      </div>

                      <div
                        className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-white text-emerald-700 shadow'
                            : 'bg-zinc-800 text-zinc-600 border border-zinc-700'
                        }`}
                      >
                        {isSelected ? (
                          <Check size={18} strokeWidth={3} />
                        ) : (
                          <div className="h-2 w-2 rounded-full bg-zinc-600" />
                        )}
                      </div>
                    </button>
                  );
                });
              })()}
            </div>
          )}
        </>
      )}

      <div className="flex gap-2.5 mt-1 pt-1 border-t border-zinc-900">
        <button
          type="button"
          onClick={() => {
            if (operacaoSearchQuery.trim()) {
              onSearchChange('');
            } else if (folderPath.length > 0) {
              onSetFolderPath((prev) => prev.slice(0, -1));
            } else {
              onBackToOperadora();
            }
          }}
          className="h-12 px-4 bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all font-mono font-bold text-[14px] shadow-[0_0_12px_rgba(245,158,11,0.15)] cursor-pointer"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <ChevronLeft size={20} className="text-amber-400" />
          <span>
            {operacaoSearchQuery.trim()
              ? 'Pastas'
              : folderPath.length > 0
                ? folderPath.length === 2
                  ? 'Subpastas'
                  : 'Pastas'
                : 'Voltar'}
          </span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          disabled={!formOperacao.trim()}
          className={`flex-1 h-12 text-[15px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center select-none shadow-lg font-mono ${
            formOperacao.trim()
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white active:bg-emerald-700 active:scale-95 shadow-emerald-900/30'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50'
          }`}
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          Continuar
        </button>
      </div>
    </motion.div>
  );
}
