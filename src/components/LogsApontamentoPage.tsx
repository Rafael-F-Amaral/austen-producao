import { ArrowLeft, CheckCircle2, Lock, UserCheck, XCircle } from 'lucide-react';
import { LogsAuthGate } from './logs/LogsAuthGate';
import { LogsDetailModal } from './logs/LogsDetailModal';
import { LogsFiltersBar } from './logs/LogsFiltersBar';
import { LogsTable } from './logs/LogsTable';
import { useLogsAuditoria } from './logs/useLogsAuditoria';

interface Props {
  onBack?: () => void;
}

export default function LogsApontamentoPage({ onBack }: Props) {
  const {
    authEmail,
    passwordInput,
    setPasswordInput,
    showPassword,
    setShowPassword,
    isVerifying,
    authError,
    handleLoginSubmit,
    handleLogout,
    lastRefreshedAt,
    filtroTexto,
    setFiltroTexto,
    filtroStatus,
    setFiltroStatus,
    filtroDataPeriodo,
    setFiltroDataPeriodo,
    dataEspecifica,
    setDataEspecifica,
    filtroApontadora,
    setFiltroApontadora,
    filtroMaquina,
    setFiltroMaquina,
    availableApontadoras,
    availableMaquinas,
    listaFiltrada,
    totalGeral,
    totalManuais,
    totalAlterados,
    pctManual,
    handleExportPDF,
    selectedItemDetail,
    setSelectedItemDetail,
  } = useLogsAuditoria();

  if (!authEmail) {
    return (
      <LogsAuthGate
        passwordInput={passwordInput}
        onPasswordChange={setPasswordInput}
        showPassword={showPassword}
        onToggleShowPassword={() => setShowPassword((prev) => !prev)}
        isVerifying={isVerifying}
        authError={authError}
        onSubmit={handleLoginSubmit}
        onBack={onBack}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#070709] text-zinc-100 flex flex-col font-mono text-xs">
      <header className="bg-zinc-950/95 border-b border-zinc-800/80 px-4 py-3 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-[1920px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-black uppercase tracking-wider text-white">
              Logs de Entrada no Banco • Austen Produção
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
              <UserCheck size={11} />
              {authEmail}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportPDF}
              disabled={listaFiltrada.length === 0}
              className="px-3 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-600/70 text-red-200 hover:text-white flex items-center transition-colors cursor-pointer disabled:opacity-50 text-xs font-bold"
              title="Exportar dados filtrados para PDF"
            >
              <span>Exportar PDF</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-rose-950 border border-zinc-800 hover:border-rose-500/60 text-zinc-400 hover:text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Bloquear tela e sair da sessão de logs"
            >
              <Lock size={13} />
              <span>Bloquear</span>
            </button>

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft size={13} />
                <span>Voltar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <section className="border-b border-zinc-800/80 bg-zinc-950/50 px-4 py-3">
        <div className="max-w-[1920px] mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 flex flex-col justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Total de Entradas
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-white">{totalGeral}</span>
              <span className="text-[10px] text-zinc-500 font-sans">registros</span>
            </div>
          </div>

          <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-3 flex flex-col justify-between">
            <span className="text-[10px] text-emerald-400 uppercase font-black tracking-wider flex items-center gap-1">
              <CheckCircle2 size={13} className="text-emerald-400" />
              Manuais Diretos (✓)
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-emerald-400">{totalManuais}</span>
              <span className="text-[10px] text-emerald-500/80 font-bold">
                {pctManual}% do total
              </span>
            </div>
          </div>

          <div className="bg-rose-950/30 border border-rose-500/40 rounded-xl p-3 flex flex-col justify-between">
            <span className="text-[10px] text-rose-400 uppercase font-black tracking-wider flex items-center gap-1">
              <XCircle size={13} className="text-rose-400" />
              Alterados / Bugs / Fallback (✗)
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-rose-400">{totalAlterados}</span>
              <span className="text-[10px] text-rose-500/80 font-bold">
                {totalGeral > 0 ? 100 - pctManual : 0}% sob alerta
              </span>
            </div>
          </div>

          <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 flex flex-col justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Sincronização Ativa
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-zinc-200">
                {lastRefreshedAt ? `Última às ${lastRefreshedAt}` : 'Conectado'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <LogsFiltersBar
        filtroTexto={filtroTexto}
        onFiltroTextoChange={setFiltroTexto}
        filtroStatus={filtroStatus}
        onFiltroStatusChange={setFiltroStatus}
        filtroDataPeriodo={filtroDataPeriodo}
        onFiltroDataPeriodoChange={setFiltroDataPeriodo}
        dataEspecifica={dataEspecifica}
        onDataEspecificaChange={setDataEspecifica}
        filtroApontadora={filtroApontadora}
        onFiltroApontadoraChange={setFiltroApontadora}
        filtroMaquina={filtroMaquina}
        onFiltroMaquinaChange={setFiltroMaquina}
        availableApontadoras={availableApontadoras}
        availableMaquinas={availableMaquinas}
      />

      <LogsTable items={listaFiltrada} onSelectItem={setSelectedItemDetail} />

      <LogsDetailModal
        item={selectedItemDetail}
        onClose={() => setSelectedItemDetail(null)}
      />
    </div>
  );
}
