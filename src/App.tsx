/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import DashboardSupervisor from './DashboardSupervisor';
import LoginScreen from './components/LoginScreen';
import LogsApontamentoPage from './components/LogsApontamentoPage';
import MensagemRecebidaModal from './components/MensagemRecebidaModal';
import MensagensSecretas from './components/MensagensSecretas';
import { getLocalSessionUser, setLocalSessionUser, type UserSession } from './lib/auth';
import { supabase } from './lib/supabase';

interface Toast {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

export default function App() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const [isMensagensRoute, setIsMensagensRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/mensagens';
  });
  const [isLogsRoute, setIsLogsRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/logs';
  });

  const addToast = useCallback((text: string, type: 'success' | 'error' | 'info') => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, text, type }]);

    const timer = setTimeout(() => {
      toastTimersRef.current.delete(timer);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
    toastTimersRef.current.add(timer);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    const checkRoute = () => {
      const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
      setIsMensagensRoute(path === '/mensagens');
      setIsLogsRoute(path === '/logs');
    };
    window.addEventListener('popstate', checkRoute);
    return () => window.removeEventListener('popstate', checkRoute);
  }, []);

  const handleLoginSuccess = useCallback((userObj: UserSession) => {
    const sessionStart = userObj.sessionStart || new Date().toISOString();
    localStorage.setItem('austen_session_start_time', sessionStart);
    const userWithStart: UserSession = {
      ...userObj,
      sessionStart,
    };
    setUser(userWithStart);
    setLocalSessionUser(userWithStart);
  }, []);

  const handleLogout = useCallback(
    async (showToast = true) => {
      setUser(null);
      setLocalSessionUser(null);
      localStorage.removeItem('austen_session_start_time');
      try {
        if (supabase?.auth && typeof supabase.auth.signOut === 'function') {
          await supabase.auth.signOut();
        }
      } catch (err) {
        console.warn('[Austen Auth] Erro ao deslogar do Supabase:', err);
      }
      if (showToast) {
        addToast('Sessão encerrada com sucesso.', 'info');
      }
    },
    [addToast]
  );

  // Sincronização automática em segundo plano para restaurar a sessão ativa sem flickeio
  useEffect(() => {
    const checkActiveSession = async () => {
      try {
        const localUser = getLocalSessionUser();
        if (localUser) {
          let sessionStart = localStorage.getItem('austen_session_start_time');
          if (!sessionStart) {
            sessionStart = localUser.sessionStart || new Date().toISOString();
            localStorage.setItem('austen_session_start_time', sessionStart);
          }
          setUser({
            ...localUser,
            sessionStart,
          });
          return;
        }

        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error || !session) {
          void handleLogout(false);
        } else {
          const sessionUser = session.user as {
            id?: string;
            uid?: string;
            email?: string;
            created_at?: string;
          } | null;
          if (sessionUser && (sessionUser.email || sessionUser.uid)) {
            const email = (sessionUser.email || 'operator@austen.local').toLowerCase();
            const calculatedRole: UserSession['role'] = email.includes('apontamento')
              ? 'colaboradora'
              : 'admin';

            let sessionStart = localStorage.getItem('austen_session_start_time');
            if (!sessionStart) {
              sessionStart = new Date().toISOString();
              localStorage.setItem('austen_session_start_time', sessionStart);
            }

            const restoredUser: UserSession = {
              uid: sessionUser.id || sessionUser.uid || 'local-user',
              email,
              role: calculatedRole,
              createdAt: sessionUser.created_at || new Date().toISOString(),
              sessionStart,
            };

            setUser(restoredUser);
            setLocalSessionUser(restoredUser);
          } else {
            void handleLogout(false);
          }
        }
      } catch (err) {
        console.warn('[Austen Auth] Erro ao restaurar sessão:', err);
        void handleLogout(false);
      }
    };
    void checkActiveSession();
  }, [handleLogout]);

  // Monitoramento de Ociosidade (Idle Timeout) para deslogar automaticamente após 1 hora de inatividade
  useEffect(() => {
    if (!user) return;

    const IDLE_TIMEOUT = 60 * 60 * 1000;
    let timeoutId: ReturnType<typeof setTimeout>;
    let lastActivity = Date.now();

    const scheduleTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        void handleLogout(false);
        addToast('Sessão encerrada automaticamente por inatividade.', 'info');
      }, IDLE_TIMEOUT);
    };

    const resetTimer = () => {
      const now = Date.now();
      if (now - lastActivity < 1000) return;
      lastActivity = now;
      scheduleTimer();
    };

    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'] as const;

    scheduleTimer();

    activityEvents.forEach((event) => {
      window.addEventListener(event, resetTimer, { passive: true });
    });

    return () => {
      clearTimeout(timeoutId);
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [user, handleLogout, addToast]);

  const handleBackToRootFromMensagens = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsMensagensRoute(false);
  }, []);

  const handleBackToRootFromLogs = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsLogsRoute(false);
  }, []);

  if (isMensagensRoute) {
    return (
      <>
        {user && <MensagemRecebidaModal user={user} />}
        <MensagensSecretas onBack={handleBackToRootFromMensagens} />
      </>
    );
  }

  if (isLogsRoute) {
    return <LogsApontamentoPage onBack={handleBackToRootFromLogs} />;
  }

  return (
    <div className="min-h-screen bg-[#000000] text-zinc-100 flex flex-col font-sans relative overflow-x-hidden selection:bg-[#5ccb5f]/30">
      {user && <MensagemRecebidaModal user={user} />}

      <AnimatePresence mode="wait">
        {!user ? (
          <motion.div
            key="logged-out-layout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="min-h-screen flex flex-col w-full relative overflow-y-auto"
          >
            <main
              id="app-main-content"
              className="flex-1 w-full flex items-center justify-center py-6 md:py-8 relative z-10"
            >
              <div className="w-full flex justify-center">
                <LoginScreen
                  onLoginSuccess={handleLoginSuccess}
                  addToast={addToast}
                  mode="supabase"
                  theme="dark"
                />
              </div>
            </main>
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full min-h-screen md:h-screen"
          >
            <DashboardSupervisor
              userEmail={user.email}
              onLogout={handleLogout}
              addToast={addToast}
              mode="supabase"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stacked Floating Toasts Banner Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            const isSuccess = toast.type === 'success';
            const isError = toast.type === 'error';
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                className="w-full pointer-events-auto bg-zinc-950/95 border border-white/60 rounded-lg p-4 shadow-2xl flex items-start gap-3 backdrop-blur-md"
              >
                {isSuccess ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : isError ? (
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                )}

                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 block font-bold">
                    {isSuccess ? 'Sucesso' : isError ? 'Erro' : 'Notificação'}
                  </span>
                  <p className="text-xs text-zinc-200 mt-1 font-sans leading-relaxed">{toast.text}</p>
                </div>

                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
