/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Mail, ShieldAlert } from 'lucide-react';
import { loginHibrido, type UserSession } from '../lib/auth';

interface LoginScreenProps {
  onLoginSuccess: (user: UserSession) => void;
  addToast?: (text: string, type: 'success' | 'error' | 'info') => void;
  mode?: string;
  theme?: 'dark' | 'light';
}

export default function LoginScreen({
  onLoginSuccess,
  addToast,
  theme = 'dark',
}: LoginScreenProps) {
  const [email, setEmail] = useState(
    () =>
      localStorage.getItem('saved_email') ||
      localStorage.getItem('austen_saved_email') ||
      'patricia.turno1@austen.demo'
  );
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const loginTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    return () => {
      if (loginTimerRef.current) {
        clearTimeout(loginTimerRef.current);
      }
    };
  }, []);

  // --- RECEPTOR DE SSO / PORTEIRO DO AUSTEN HUB ---
  useEffect(() => {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'REQUEST_AUTH' }, '*');
        window.parent.postMessage('ready', '*');
      }
    } catch (err) {
      console.warn('[LoginScreen] Falha ao notificar janela pai:', err);
    }

    const urlParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.substring(1));

    const ssoEmail =
      urlParams.get('email') ||
      urlParams.get('user') ||
      hashParams.get('email') ||
      hashParams.get('user');
    const isSso =
      urlParams.get('sso') === 'true' ||
      urlParams.get('auto_login') === 'true' ||
      hashParams.get('sso_active') === 'true';

    if (ssoEmail && isSso) {
      void loginHibrido(ssoEmail).then((session) => {
        setEmail(ssoEmail);
        onLoginSuccess(session);
      });
    }

    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      const data = event.data as { type?: string; email?: string; user?: string };
      if (
        data.type === 'AUSTEN_HUB_SSO' ||
        data.type === 'AUTH_SUCCESS' ||
        data.type === 'LOGIN_CREDENTIALS' ||
        data.type === 'SET_SESSION'
      ) {
        const mail = data.email || data.user;
        if (mail) {
          setEmail(mail);
          void loginHibrido(mail).then((session) => {
            onLoginSuccess(session);
          });
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onLoginSuccess]);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanEmail = (email.trim() || 'patricia.turno1@austen.demo').toLowerCase();

    try {
      const loggedUser = await loginHibrido(cleanEmail);

      setSuccess(true);
      if (rememberMe) {
        localStorage.setItem('saved_email', cleanEmail);
        localStorage.setItem('austen_saved_email', cleanEmail);
        localStorage.setItem('austen_remember_email', 'true');
      } else {
        localStorage.removeItem('saved_email');
        localStorage.removeItem('austen_saved_email');
        localStorage.removeItem('austen_remember_email');
      }

      if (addToast) {
        addToast('Acesso autorizado! Entrando no sistema...', 'success');
      }

      if (loginTimerRef.current) clearTimeout(loginTimerRef.current);
      loginTimerRef.current = setTimeout(() => {
        onLoginSuccess(loggedUser);
        setLoading(false);
      }, 300);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha ao autenticar no sistema.';
      setError(msg);
      if (addToast) {
        addToast(msg, 'error');
      }
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md px-4 font-sans">
      <motion.div
        id="login-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`w-full rounded-2xl border p-5 md:p-6 transition-all duration-300 relative overflow-hidden
          ${
            isDark
              ? 'bg-[#0a0a0a] border-neutral-800 text-white shadow-2xl shadow-neutral-950/80 hover:border-[#06B6D4]/40'
              : 'bg-white border-neutral-300/90 text-black shadow-2xl shadow-neutral-300/40 ring-1 ring-[#000000]/5 hover:border-[#06B6D4]/40'
          }`}
      >
        <div id="card-top-accent" className="absolute top-0 left-0 right-0 h-[3px] bg-[#06B6D4]" />

        <div
          className="flex flex-col items-center justify-center text-center relative overflow-hidden mb-6 mt-1 rounded-xl bg-neutral-950/40 py-6 border border-neutral-800/60"
          id="logo-header"
        >
          <div className="flex flex-col items-center justify-center text-center relative z-10 select-none">
            <img
              src="/austen_logo_white.png"
              alt="Austen"
              className="h-10 w-auto object-contain mb-1.5"
            />
            <span
              className="text-xs font-bold tracking-[0.3em] text-[#06B6D4] uppercase font-mono"
              id="login-producao-subtitle"
            >
              Produção
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              id="error-banner"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
              <span className="font-medium text-xs md:text-sm">{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div
              id="success-banner"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center justify-center gap-2"
            >
              <Loader2 className="w-4 h-4 animate-spin shrink-0 text-[#06B6D4]" />
              <span className="font-medium text-xs md:text-sm">
                Acesso autorizado. Entrando no sistema...
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleLogin} className="space-y-4" id="login-form">
          <div className="space-y-1" id="email-field-container">
            <label
              htmlFor="email"
              className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300 font-sans
                ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
            >
              Usuário
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                <Mail className="h-4 w-4" />
              </div>
              <input
                id="email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patricia.turno1@austen.demo"
                disabled={loading || success}
                className={`block w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm transition-all duration-300 focus:outline-none focus:ring-1 font-sans
                  ${
                    isDark
                      ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-[#06B6D4] focus:ring-[#06B6D4]'
                      : 'bg-white border-neutral-300 hover:border-neutral-400 text-black placeholder-neutral-400 focus:border-[#06B6D4] focus:ring-[#06B6D4] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] focus:shadow-none'
                  }`}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <input
              type="checkbox"
              id="remember-me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={loading || success}
              className="accent-[#06B6D4] rounded cursor-pointer w-3.5 h-3.5"
            />
            <label
              htmlFor="remember-me"
              className="text-[10px] sm:text-xs text-zinc-400 font-mono cursor-pointer select-none"
            >
              Lembrar meu usuário
            </label>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading || success}
            className="group w-full relative flex items-center justify-center gap-3 py-3 px-5 rounded-xl font-mono text-xs sm:text-sm font-bold tracking-[0.15em] uppercase text-zinc-100 bg-[#0E121B] border border-zinc-700/80 hover:border-[#06B6D4] hover:text-white hover:bg-gradient-to-r hover:from-[#151924] hover:to-[#0d1b10] hover:shadow-[0_0_25px_rgba(6,182,212,0.25)] active:scale-[0.99] transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2 select-none overflow-hidden"
          >
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-[#06B6D4] rounded-r group-hover:h-full transition-all duration-300" />

            <span className="text-center">Entrar no Sistema</span>

            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#06B6D4] shrink-0" />
            ) : (
              <span className="text-white group-hover:text-[#06B6D4] group-hover:translate-x-1 transition-all duration-300 font-mono text-lg font-bold shrink-0">
                →
              </span>
            )}
          </button>

          <button
            id="demo-quick-login-btn"
            type="button"
            disabled={loading || success}
            onClick={async () => {
              setLoading(true);
              setError(null);
              try {
                const demoEmail = 'patricia.turno1@austen.demo';
                setEmail(demoEmail);
                const loggedUser = await loginHibrido(demoEmail);
                setSuccess(true);
                if (addToast) {
                  addToast('Modo Demo ativado! Entrando...', 'success');
                }
                if (loginTimerRef.current) clearTimeout(loginTimerRef.current);
                loginTimerRef.current = setTimeout(() => {
                  onLoginSuccess(loggedUser);
                  setLoading(false);
                }, 250);
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'Falha ao iniciar Demo.';
                setError(msg);
                setLoading(false);
              }
            }}
            className="w-full py-2.5 px-4 rounded-xl font-mono text-xs font-bold tracking-wider uppercase text-[#06B6D4] bg-[#06B6D4]/10 border border-[#06B6D4]/35 hover:bg-[#06B6D4]/20 hover:border-[#06B6D4] active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50 select-none"
          >
            Acessar Demo (1 clique)
          </button>
        </form>
      </motion.div>
    </div>
  );
}
