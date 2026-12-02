import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { calcularHoraExtraAutomatica } from '../../domain/horaExtra';
import { getLocalTodayIso } from '../../lib/dateUtils';
import { igualSemAcento, matchSemAcento } from '../../lib/stringUtils';
import type {
  AlertType,
  CenarioAWindow,
  ConfirmDialogAction,
  LadoProducao,
  OperacaoItem,
  OperacoesFolderTree,
} from '../../types/scanner';
import CustomTimePick from '../CustomTimePick';
import { OperacaoFolderPicker } from './OperacaoFolderPicker';

interface CenarioAModalProps {
  isOpen: boolean;
  formMaquina: string;
  formTipoMaquina: string;
  activeWindowA: CenarioAWindow;
  setActiveWindowA: (win: CenarioAWindow) => void;
  listaOperadoras: string[];
  operadoraSearchQuery: string;
  setOperadoraSearchQuery: (q: string) => void;
  formOperadora: string;
  setFormOperadora: (val: string) => void;
  formOperacao: string;
  setFormOperacao: (val: string) => void;
  operacaoSearchQuery: string;
  setOperacaoSearchQuery: (q: string) => void;
  folderPath: string[];
  setFolderPath: React.Dispatch<React.SetStateAction<string[]>>;
  folderTree: OperacoesFolderTree;
  rootCategories: string[];
  diversosSubfolders: string[];
  searchedOperations: OperacaoItem[];
  formLote: string;
  setFormLote: (val: string) => void;
  formLado: LadoProducao;
  setFormLado: (val: LadoProducao) => void;
  formHoraInicio: string;
  setFormHoraInicio: (val: string) => void;
  formObservacao: string;
  setFormObservacao: (val: string) => void;
  setFormMateriaPrima: (val: number | '') => void;
  setFormHoraExtra: (val: boolean) => void;
  isSaving: boolean;
  showAlert: (type: AlertType, message: string, title?: string) => void;
  setConfirmDialogAction: (action: ConfirmDialogAction | null) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function CenarioAModal({
  isOpen,
  formMaquina,
  formTipoMaquina,
  activeWindowA,
  setActiveWindowA,
  listaOperadoras,
  operadoraSearchQuery,
  setOperadoraSearchQuery,
  formOperadora,
  setFormOperadora,
  formOperacao,
  setFormOperacao,
  operacaoSearchQuery,
  setOperacaoSearchQuery,
  folderPath,
  setFolderPath,
  folderTree,
  rootCategories,
  diversosSubfolders,
  searchedOperations,
  formLote,
  setFormLote,
  formLado,
  setFormLado,
  formHoraInicio,
  setFormHoraInicio,
  formObservacao,
  setFormObservacao,
  setFormMateriaPrima,
  setFormHoraExtra,
  isSaving,
  showAlert,
  setConfirmDialogAction,
  onClose,
  onSubmit,
}: CenarioAModalProps) {
  const filteredOperadoras = listaOperadoras.filter((op) =>
    matchSemAcento(op, operadoraSearchQuery)
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-2 sm:p-4 backdrop-blur-md overflow-hidden">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="bg-zinc-950 border-2 border-emerald-500/40 rounded-2xl w-full max-w-[96vw] sm:max-w-md p-5 sm:p-5 space-y-4 sm:space-y-5 shadow-2xl mx-auto my-auto max-h-[96vh] sm:max-h-[92vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-white/20 pb-2">
              <div className="flex items-center gap-2">
                <h3 className="font-mono text-[16px] font-black uppercase tracking-wider text-white flex items-center gap-2">
                  Inicializar Terminal
                  <span className="text-xs font-bold font-mono bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 px-2 py-0.5 rounded-lg">
                    MQ {formMaquina} {formTipoMaquina ? `· ${formTipoMaquina}` : ''}
                  </span>
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <XCircle size={22} />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              {activeWindowA !== 'resumo' && (
                <div className="flex items-center justify-center gap-2 py-1">
                  <div
                    className={`w-2 h-2 rounded-full transition-all ${
                      activeWindowA === 'operadora'
                        ? 'bg-emerald-500 scale-125 ring-2 ring-emerald-400/50'
                        : 'bg-emerald-500'
                    }`}
                  />
                  <div
                    className={`w-2 h-2 rounded-full transition-all ${
                      activeWindowA === 'operacao'
                        ? 'bg-emerald-500 scale-125 ring-2 ring-emerald-400/50'
                        : ['lote', 'extras'].includes(activeWindowA)
                          ? 'bg-emerald-500'
                          : 'bg-zinc-800'
                    }`}
                  />
                  <div
                    className={`w-2 h-2 rounded-full transition-all ${
                      activeWindowA === 'lote'
                        ? 'bg-emerald-500 scale-125 ring-2 ring-emerald-400/50'
                        : activeWindowA === 'extras'
                          ? 'bg-emerald-500'
                          : 'bg-zinc-800'
                    }`}
                  />
                  <div
                    className={`w-2 h-2 rounded-full transition-all ${
                      activeWindowA === 'extras'
                        ? 'bg-emerald-500 scale-125 ring-2 ring-emerald-400/50'
                        : 'bg-zinc-800'
                    }`}
                  />
                </div>
              )}

              <AnimatePresence mode="wait">
                {activeWindowA === 'operadora' && (
                  <motion.div
                    key="operadora"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.2 }}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 sm:p-4 flex flex-col gap-3 shadow-xl"
                  >
                    <div className="flex items-center justify-between">
                      <label className="text-[15px] font-mono uppercase tracking-wider text-white font-black flex items-center gap-2">
                        <User size={18} className="text-emerald-400" />
                        Nome da Operadora
                      </label>
                      {formOperadora ? (
                        <span className="text-[12px] font-mono font-black text-emerald-400 bg-emerald-950/90 border border-emerald-500/40 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 truncate max-w-[170px]">
                          <Check size={14} className="shrink-0" />
                          <span className="truncate">{formOperadora}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono font-medium text-zinc-500 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full">
                          Nenhuma selecionada
                        </span>
                      )}
                    </div>

                    <div className="relative">
                      <Search
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                      />
                      <input
                        type="text"
                        placeholder="Filtrar por nome... (opcional)"
                        value={operadoraSearchQuery}
                        onChange={(e) => setOperadoraSearchQuery(e.target.value)}
                        className="w-full h-11 bg-zinc-900 border border-zinc-700 text-white rounded-xl pl-10 pr-9 focus:outline-none focus:border-emerald-500 uppercase font-black font-mono text-[14px] placeholder-zinc-500 shadow-inner"
                      />
                      {operadoraSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setOperadoraSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 rounded-full transition-colors"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 px-1">
                      <span>
                        {`${filteredOperadoras.length} operadora${
                          filteredOperadoras.length === 1 ? '' : 's'
                        }`}
                      </span>
                      <span className="text-zinc-500">Toque para selecionar</span>
                    </div>

                    <div className="flex flex-col gap-1.5 max-h-[250px] overflow-y-auto pr-1">
                      {filteredOperadoras.length === 0 ? (
                        <div className="p-5 text-center text-zinc-400 text-[13px] font-mono bg-zinc-900/50 rounded-xl border border-zinc-800/80">
                          <p className="font-bold text-zinc-300">Nenhuma operadora encontrada</p>
                          <p className="text-[11px] text-zinc-500 mt-1">
                            {operadoraSearchQuery
                              ? `Nenhum registro correspondente a "${operadoraSearchQuery}"`
                              : 'Nenhuma colaboradora cadastrada no banco.'}
                          </p>
                          {operadoraSearchQuery && (
                            <button
                              type="button"
                              onClick={() => setOperadoraSearchQuery('')}
                              className="mt-2.5 text-xs text-emerald-400 hover:text-emerald-300 underline font-mono cursor-pointer"
                            >
                              Limpar filtro
                            </button>
                          )}
                        </div>
                      ) : (
                        filteredOperadoras.map((op) => {
                          const isSelected = igualSemAcento(formOperadora, op);
                          return (
                            <button
                              key={op}
                              type="button"
                              onClick={() => setFormOperadora(op)}
                              className={`w-full p-2.5 rounded-xl border transition-all text-left font-mono flex items-center justify-between group active:scale-[0.98] cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-950/80 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/50'
                                  : 'bg-zinc-900/70 hover:bg-zinc-800/90 border-zinc-800 text-zinc-200 hover:border-zinc-700'
                              }`}
                              style={{ WebkitTapHighlightColor: 'transparent' }}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                <div
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected
                                      ? 'bg-emerald-500 text-black font-black'
                                      : 'bg-zinc-800 group-hover:bg-zinc-700 text-zinc-400'
                                  }`}
                                >
                                  <User size={16} />
                                </div>
                                <span
                                  className={`text-[14px] font-black uppercase truncate ${
                                    isSelected
                                      ? 'text-emerald-300'
                                      : 'text-zinc-200 group-hover:text-white'
                                  }`}
                                >
                                  {op}
                                </span>
                              </div>

                              {isSelected ? (
                                <span className="flex items-center gap-1 text-[11px] font-black text-emerald-400 bg-emerald-900/80 border border-emerald-500/40 px-2 py-0.5 rounded-full shrink-0">
                                  <Check size={13} />
                                  <span>SELECIONADA</span>
                                </span>
                              ) : (
                                <ChevronRight
                                  size={16}
                                  className="text-zinc-600 group-hover:text-zinc-400 shrink-0"
                                />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!formOperadora.trim()}
                      onClick={() => {
                        if (!formOperadora.trim()) {
                          showAlert('warning', 'Por favor, selecione uma operadora da lista.');
                          return;
                        }
                        const matched = listaOperadoras.find((op) =>
                          igualSemAcento(op, formOperadora)
                        );
                        if (matched) setFormOperadora(matched);
                        setActiveWindowA('operacao');
                      }}
                      className={`w-full h-12 mt-1 text-white text-[16px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center select-none shadow-lg ${
                        formOperadora.trim()
                          ? 'bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 active:scale-95 shadow-emerald-900/30 cursor-pointer'
                          : 'bg-zinc-800 text-zinc-500 border border-zinc-700/50 cursor-not-allowed opacity-60'
                      }`}
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      Continuar
                    </button>
                  </motion.div>
                )}

                {activeWindowA === 'operacao' && (
                  <OperacaoFolderPicker
                    formTipoMaquina={formTipoMaquina}
                    formOperacao={formOperacao}
                    operacaoSearchQuery={operacaoSearchQuery}
                    folderPath={folderPath}
                    folderTree={folderTree}
                    rootCategories={rootCategories}
                    diversosSubfolders={diversosSubfolders}
                    searchedOperations={searchedOperations}
                    onSearchChange={setOperacaoSearchQuery}
                    onSelectOperacao={(opNome) => setFormOperacao(opNome)}
                    onSetFolderPath={setFolderPath}
                    onBackToOperadora={() => setActiveWindowA('operadora')}
                    onContinue={() => {
                      if (!formOperacao.trim()) {
                        showAlert('warning', 'Por favor, selecione uma Operação.');
                        return;
                      }
                      setActiveWindowA('lote');
                    }}
                  />
                )}

                {activeWindowA === 'lote' && (
                  <motion.div
                    key="lote"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.2 }}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 sm:p-4 flex flex-col gap-3 shadow-xl"
                  >
                    <div className="space-y-1">
                      <label className="text-[16px] font-mono uppercase tracking-wider text-white font-black block">
                        Lote de Produção *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="Ex: 205"
                        value={formLote}
                        onChange={(e) => setFormLote(e.target.value)}
                        className="w-full h-12 bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 focus:outline-none focus:border-emerald-500 uppercase placeholder-zinc-500 font-black font-mono text-[16px] shadow-inner"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[16px] font-mono uppercase tracking-wider text-white font-black block">
                          Lado de Produção *
                        </label>
                        <span
                          className={`text-xs font-mono font-bold uppercase ${
                            formLado ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {formLado ? `✓ ${formLado}` : 'Selecione uma opção'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Esquerdo', 'Único', 'Direito'] as const).map((lado) => {
                          const isSelected = formLado === lado;
                          return (
                            <button
                              key={lado}
                              type="button"
                              onClick={() => setFormLado(lado)}
                              className={`h-12 rounded-xl font-mono font-black text-sm uppercase transition-all select-none border cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${
                                isSelected
                                  ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/50'
                                  : 'bg-zinc-900 border-zinc-700/80 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                              }`}
                              style={{ WebkitTapHighlightColor: 'transparent' }}
                            >
                              {isSelected && <Check size={16} className="text-white shrink-0" />}
                              <span>{lado}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex gap-2.5 mt-1">
                      <button
                        type="button"
                        onClick={() => setActiveWindowA('operacao')}
                        className="h-12 w-14 bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl flex items-center justify-center active:scale-95 transition-all shadow-[0_0_12px_rgba(245,158,11,0.15)] cursor-pointer"
                        style={{ WebkitTapHighlightColor: 'transparent' }}
                      >
                        <ChevronLeft size={22} className="text-amber-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!formLote.trim()) {
                            showAlert('warning', 'Por favor, preencha o Lote.');
                            return;
                          }
                          if (!formLado) {
                            showAlert(
                              'warning',
                              'Por favor, escolha o Lado de Produção (Esquerdo, Único ou Direito).'
                            );
                            return;
                          }
                          setActiveWindowA('extras');
                        }}
                        className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 text-white text-[16px] font-black uppercase tracking-wider rounded-xl active:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center select-none shadow-lg shadow-emerald-900/30"
                        style={{ WebkitTapHighlightColor: 'transparent' }}
                      >
                        Continuar
                      </button>
                    </div>
                  </motion.div>
                )}

                {activeWindowA === 'extras' && (
                  <motion.div
                    key="extras"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.2 }}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 sm:p-4 flex flex-col gap-3 shadow-xl"
                  >
                    <CustomTimePick
                      value={formHoraInicio || '07:00'}
                      onChange={setFormHoraInicio}
                      label="Horário de Início"
                    />

                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[16px] font-mono uppercase tracking-wider text-white font-black block">
                          Observação (Opcional)
                        </label>
                        <span className="text-[14px] text-zinc-400 font-mono font-bold">
                          {formObservacao.length}/150
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={150}
                        placeholder="Ex: Treinamento / Setup"
                        value={formObservacao}
                        onChange={(e) => setFormObservacao(e.target.value)}
                        className="w-full h-12 bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 focus:outline-none focus:border-emerald-500 placeholder-zinc-500 font-mono text-[16px] font-bold shadow-inner"
                      />
                    </div>

                    <div className="flex gap-2.5 mt-1">
                      <button
                        type="button"
                        onClick={() => setActiveWindowA('lote')}
                        className="h-12 w-14 bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl flex items-center justify-center active:scale-95 transition-all shadow-[0_0_12px_rgba(245,158,11,0.15)] cursor-pointer"
                        style={{ WebkitTapHighlightColor: 'transparent' }}
                      >
                        <ChevronLeft size={22} className="text-amber-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveWindowA('resumo')}
                        className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 text-white text-[16px] font-black uppercase tracking-wider rounded-xl active:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center select-none shadow-lg shadow-emerald-900/30"
                        style={{ WebkitTapHighlightColor: 'transparent' }}
                      >
                        Revisar
                      </button>
                    </div>
                  </motion.div>
                )}

                {activeWindowA === 'resumo' && (
                  <motion.div
                    key="resumo"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-3"
                  >
                    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 sm:p-4 shadow-xl">
                      <div className="flex justify-between items-center mb-2 pb-2 border-b border-zinc-800">
                        <span className="text-[16px] text-zinc-300 font-black uppercase tracking-wider">
                          Resumo da Inicialização
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveWindowA('operadora')}
                          className="text-[#22D3EE] hover:text-emerald-400 text-[14px] font-black uppercase underline"
                        >
                          Editar
                        </button>
                      </div>
                      <div className="space-y-2 text-[16px] font-mono">
                        <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                          <span className="text-zinc-300 font-bold">Início Produção:</span>{' '}
                          <span className="font-black text-emerald-400 text-[16px]">
                            {formHoraInicio || '07:00'}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                          <span className="text-zinc-300 font-bold">Operadora:</span>{' '}
                          <span className="font-black text-white uppercase truncate pl-2 text-[16px]">
                            {formOperadora}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                          <span className="text-zinc-300 font-bold">Operação:</span>{' '}
                          <span className="font-black text-white uppercase truncate pl-2 text-[16px]">
                            {formOperacao}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                          <span className="text-zinc-300 font-bold">Lote / Lado:</span>{' '}
                          <span className="font-black text-white uppercase text-[16px]">
                            {formLote} ({formLado})
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                          <span className="text-zinc-300 font-bold">Hora Extra:</span>
                          <span
                            className={`font-black uppercase text-[16px] ${
                              calcularHoraExtraAutomatica(
                                getLocalTodayIso(),
                                formHoraInicio || '07:00'
                              ) === 's'
                                ? 'text-amber-400'
                                : 'text-emerald-400'
                            }`}
                          >
                            {calcularHoraExtraAutomatica(
                              getLocalTodayIso(),
                              formHoraInicio || '07:00'
                            ) === 's'
                              ? 'SIM (S) · Automático'
                              : 'NÃO (N) · Normal'}
                          </span>
                        </div>
                        <div className="flex justify-between pb-1">
                          <span className="text-zinc-300 font-bold">Observação:</span>{' '}
                          <span className="font-black text-white truncate pl-2 text-[16px]">
                            {formObservacao || '-'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onSubmit}
                      disabled={isSaving}
                      className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 text-white text-[16px] font-black uppercase tracking-widest rounded-xl active:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 select-none disabled:opacity-50"
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Check size={20} />}
                      Confirmar Todos os Campos
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDialogAction({
                          action: 'custom',
                          title: 'Limpar Inicialização?',
                          message:
                            'Tem certeza que deseja cancelar e limpar esta inicialização?',
                          subMessage: 'Todos os campos preenchidos serão resetados.',
                          confirmLabel: 'Sim, Limpar',
                          cancelLabel: 'Não, Manter',
                          btnColor: 'bg-rose-600 hover:bg-rose-500',
                          onConfirm: () => {
                            setFormOperadora('');
                            setFormOperacao('');
                            setFormLote('');
                            setFormLado('Único');
                            setFormMateriaPrima('');
                            setFormHoraExtra(false);
                            setFormObservacao('');
                            setActiveWindowA('operadora');
                          },
                        });
                      }}
                      disabled={isSaving}
                      className="w-full h-12 bg-transparent border border-rose-900/60 text-rose-400 text-[16px] font-black uppercase tracking-widest rounded-xl active:bg-rose-950 active:scale-95 transition-all flex items-center justify-center select-none"
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      Cancelar Sessão
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
