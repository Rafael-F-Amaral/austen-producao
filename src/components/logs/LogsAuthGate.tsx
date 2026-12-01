import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  RefreshCw,
  Unlock,
} from 'lucide-react';

interface LogsAuthGateProps {
  passwordInput: string;
  onPasswordChange: (val: string) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  isVerifying: boolean;
  authError: string | null;
  onSubmit: (e?: React.FormEvent) => void;
  onBack?: () => void;
}

export function LogsAuthGate({
  passwordInput,
  onPasswordChange,
  showPassword,
  onToggleShowPassword,
  isVerifying,
  authError,
  onSubmit,
  onBack,
}: LogsAuthGateProps) {
  return (
    <div className="min-h-screen w-full bg-[#050505] text-zinc-100 flex items-center justify-center p-4 font-mono select-none relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(500px,100vw)] h-[min(500px,100vw)] bg-emerald-950/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl p-7 shadow-2xl space-y-6 relative z-10">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.2)]">
            <Lock size={32} />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-wider text-white">
              Logs de Entrada no Banco
            </h1>
            <p className="text-xs text-zinc-400 mt-1 font-sans">
              Área restrita de auditoria confidencial do sistema Austen
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 block">
              Senha de Acesso Autorizado <span className="text-emerald-400/80 font-normal normal-case">(Demo: austen123)</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Digite sua senha de login..."
                value={passwordInput}
                onChange={(e) => onPasswordChange(e.target.value)}
                autoFocus
                className="w-full h-12 bg-zinc-900 border border-zinc-700 rounded-xl px-4 pr-11 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-sans"
              />
              <button
                type="button"
                onClick={onToggleShowPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-rose-300 text-xs flex items-center gap-2 font-sans">
              <AlertTriangle size={16} className="shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-50 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isVerifying ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Verificando Credenciais...</span>
              </>
            ) : (
              <>
                <Unlock size={16} />
                <span>Acessar Tabela de Logs</span>
              </>
            )}
          </button>
        </form>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-full py-2 text-xs text-zinc-500 hover:text-zinc-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Voltar ao Sistema de Apontamento</span>
          </button>
        )}
      </div>
    </div>
  );
}
