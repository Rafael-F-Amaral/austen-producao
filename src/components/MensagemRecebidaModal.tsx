import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Clock, MessageSquare, User, X } from 'lucide-react';
import { playNotificationSound } from '../lib/audio';
import {
  extrairNomeApontadora,
  getApontadoraPrimeiroNome,
  type UserSession,
} from '../lib/auth';
import { removerAcentos } from '../lib/stringUtils';
import { supabase } from '../lib/supabase';
import { upsertPresencaOnline } from '../services/mensagensService';

interface MensagemPayload {
  id: string;
  remetente: string;
  destinatario: string;
  mensagem: string;
  created_at: string;
}

interface Props {
  user: UserSession;
}

interface BatteryManagerLike {
  level?: number;
  charging?: boolean;
}

export default function MensagemRecebidaModal({ user }: Props) {
  const [filaMensagens, setFilaMensagens] = useState<MensagemPayload[]>([]);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const reloadTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const apontadoraNome =
    getApontadoraPrimeiroNome(user) !== 'Apontadora'
      ? getApontadoraPrimeiroNome(user)
      : extrairNomeApontadora(user?.email) ||
        user?.displayName ||
        user?.email?.split('@')[0] ||
        'Apontadora';

  const userKey = removerAcentos(user?.email || apontadoraNome || user?.uid);

  useEffect(() => {
    if (!user || !userKey) return;

    const timers = reloadTimersRef.current;

    const registrarPresenca = async (status: 'online' | 'offline' = 'online') => {
      try {
        let bateria: number | undefined;
        let carregando = false;

        if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
          try {
            const navWithBattery = navigator as Navigator & {
              getBattery?: () => Promise<BatteryManagerLike>;
            };
            const batteryManager = await navWithBattery.getBattery?.();
            if (batteryManager && typeof batteryManager.level === 'number') {
              bateria = Math.round(batteryManager.level * 100);
            }
            if (batteryManager && typeof batteryManager.charging === 'boolean') {
              carregando = batteryManager.charging;
            }
          } catch (err) {
            console.warn('[MensagemRecebidaModal] Leitura de bateria indisponível:', err);
          }
        }

        await upsertPresencaOnline({
          user_key: userKey,
          apontadora_nome: apontadoraNome,
          email: user.email || '',
          ultimo_sinal: new Date().toISOString(),
          status,
          ...(bateria !== undefined ? { bateria, carregando } : {}),
        });
      } catch (err) {
        console.warn('[MensagemRecebidaModal] Erro silencioso ao registrar presença:', err);
      }
    };

    void registrarPresenca('online');
    const heartbeat = setInterval(() => {
      void registrarPresenca('online');
    }, 25000);

    const handleBeforeUnload = () => {
      void registrarPresenca('offline');
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    const handleNovaMensagem = (msg: Partial<MensagemPayload> | null | undefined) => {
      if (!msg || !msg.id) return;
      if (seenIdsRef.current.has(msg.id)) return;

      const destNorm = removerAcentos(msg.destinatario);
      const myNameNorm = removerAcentos(apontadoraNome);
      const myEmailNorm = removerAcentos(user.email);

      const isForMe =
        destNorm === 'todas' ||
        destNorm === 'todos' ||
        destNorm === myNameNorm ||
        (Boolean(myEmailNorm) && destNorm === myEmailNorm) ||
        (Boolean(myNameNorm) && destNorm.includes(myNameNorm));

      if (!isForMe) return;

      seenIdsRef.current.add(msg.id);
      playNotificationSound();
      setFilaMensagens((prev) => [
        ...prev,
        {
          id: String(msg.id),
          remetente: String(msg.remetente || 'Supervisão'),
          destinatario: String(msg.destinatario || 'TODAS'),
          mensagem: String(msg.mensagem || ''),
          created_at: msg.created_at || new Date().toISOString(),
        },
      ]);
    };

    const channel = supabase
      .channel('austen_mensagens_live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'mensagens_apontamento' },
        (payload) => {
          if (payload?.new) {
            handleNovaMensagem(payload.new as Partial<MensagemPayload>);
          }
        }
      )
      .on('broadcast', { event: 'nova_mensagem' }, (payload) => {
        if (payload?.payload) {
          handleNovaMensagem(payload.payload as Partial<MensagemPayload>);
        }
      })
      .on('broadcast', { event: 'atualizar_app' }, () => {
        const tentar = () => {
          const el = document.activeElement as HTMLElement | null;
          const digitando =
            el &&
            (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
          if (digitando) {
            const retryTimer = setTimeout(tentar, 3000);
            timers.add(retryTimer);
          } else {
            window.location.reload();
          }
        };
        const initTimer = setTimeout(tentar, 1500);
        timers.add(initTimer);
      })
      .subscribe();

    return () => {
      clearInterval(heartbeat);
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
      window.removeEventListener('beforeunload', handleBeforeUnload);
      void registrarPresenca('offline');
      void supabase.removeChannel(channel);
    };
  }, [user, userKey, apontadoraNome]);

  const mensagemAtual = filaMensagens[0] || null;

  const fecharMensagemAtual = () => {
    setFilaMensagens((prev) => prev.slice(1));
  };

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <AnimatePresence>
      {mensagemAtual && (
        <div className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            key={mensagemAtual.id}
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md bg-zinc-950 border-2 border-[#5ccb5f] rounded-2xl shadow-[0_0_50px_rgba(92,203,95,0.25)] p-6 space-y-5 font-mono relative overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#5ccb5f]/15 border border-[#5ccb5f]/40 flex items-center justify-center text-[#5ccb5f] shrink-0">
                  <MessageSquare size={22} />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#5ccb5f] block">
                    Nova Mensagem Recebida
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <User size={14} className="text-zinc-400" />
                    <span className="text-base font-black text-white uppercase tracking-wide">
                      {mensagemAtual.remetente}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-400 flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-lg">
                  <Clock size={12} />
                  {formatTime(mensagemAtual.created_at)}
                </span>
                <button
                  onClick={fecharMensagemAtual}
                  className="text-zinc-400 hover:text-white p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer"
                  title="Fechar"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 min-h-[90px] flex items-center">
              <p className="text-base sm:text-lg text-zinc-100 font-sans font-semibold leading-relaxed whitespace-pre-wrap break-words w-full">
                {mensagemAtual.mensagem}
              </p>
            </div>

            {filaMensagens.length > 1 && (
              <div className="text-center text-[11px] text-amber-400 font-bold uppercase tracking-wider">
                + {filaMensagens.length - 1}{' '}
                {filaMensagens.length - 1 === 1 ? 'mensagem na fila' : 'mensagens na fila'}
              </div>
            )}

            <button
              type="button"
              onClick={fecharMensagemAtual}
              className="w-full py-3.5 bg-[#5ccb5f] hover:bg-[#48b84b] active:scale-[0.99] text-black font-black uppercase tracking-widest text-sm rounded-xl shadow-lg shadow-[#5ccb5f]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 size={18} />
              OK, Mensagem Lida
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
