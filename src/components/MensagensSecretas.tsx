import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Send,
  User,
  Users,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { enviarMensagemApontamento, fetchPresencaOnline } from '../services/mensagensService';
import type { PresencaApontamentoRow } from '../types/database';

interface Props {
  onBack?: () => void;
  defaultSenderName?: string;
}

export default function MensagensSecretas({ onBack, defaultSenderName = '' }: Props) {
  const [remetente, setRemetente] = useState(defaultSenderName);
  const [destinatario, setDestinatario] = useState<string>('TODAS');
  const [mensagem, setMensagem] = useState('');
  const [logadas, setLogadas] = useState<PresencaApontamentoRow[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const carregarLogadas = useCallback(async () => {
    try {
      const data = await fetchPresencaOnline();
      const agora = Date.now();
      const ativas = data.filter((row) => {
        const diffMs = agora - new Date(row.ultimo_sinal).getTime();
        return row.status === 'online' && diffMs <= 3 * 60 * 1000;
      });

      const map = new Map<string, PresencaApontamentoRow>();
      ativas.forEach((r) => {
        const key = (r.apontadora_nome || r.user_key || '').trim().toUpperCase();
        if (key && !map.has(key)) {
          map.set(key, r);
        }
      });

      setLogadas(Array.from(map.values()));
    } catch (err) {
      console.warn('Erro ao carregar apontadoras logadas:', err);
    }
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    void Promise.resolve().then(() => carregarLogadas());
    const interval = setInterval(() => {
      void carregarLogadas();
    }, 10000);

    const channel = supabase
      .channel('presenca_apontamento_watch')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'presenca_apontamento' },
        () => {
          void carregarLogadas();
        }
      )
      .subscribe();

    return () => {
      clearInterval(interval);
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
      void supabase.removeChannel(channel);
    };
  }, [carregarLogadas]);

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remetente.trim()) {
      setFeedback({ tipo: 'erro', texto: 'Informe o nome de quem está enviando.' });
      return;
    }
    if (!mensagem.trim()) {
      setFeedback({ tipo: 'erro', texto: 'Digite a mensagem antes de enviar.' });
      return;
    }

    setEnviando(true);
    setFeedback(null);

    try {
      const novaMsg = {
        remetente: remetente.trim(),
        destinatario: destinatario || 'TODAS',
        mensagem: mensagem.trim(),
      };

      const data = await enviarMensagemApontamento(novaMsg);

      try {
        const bc = supabase.channel('austen_mensagens_live');
        bc.subscribe((status: string) => {
          if (status === 'SUBSCRIBED') {
            void bc.send({
              type: 'broadcast',
              event: 'nova_mensagem',
              payload:
                data || {
                  ...novaMsg,
                  id: crypto.randomUUID(),
                  created_at: new Date().toISOString(),
                },
            });
            const cleanupTimer = setTimeout(() => {
              timersRef.current.delete(cleanupTimer);
              void supabase.removeChannel(bc);
            }, 1500);
            timersRef.current.add(cleanupTimer);
          }
        });
      } catch (bcErr) {
        console.warn('[MensagensSecretas] Falha no broadcast adicional:', bcErr);
      }

      setMensagem('');
      setFeedback({
        tipo: 'ok',
        texto:
          destinatario === 'TODAS'
            ? 'Mensagem enviada para todas as apontadoras logadas!'
            : `Mensagem enviada para ${destinatario}!`,
      });
      const fbTimer = setTimeout(() => {
        timersRef.current.delete(fbTimer);
        setFeedback(null);
      }, 4000);
      timersRef.current.add(fbTimer);
    } catch (err) {
      setFeedback({
        tipo: 'erro',
        texto: err instanceof Error ? err.message : 'Erro ao enviar mensagem.',
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#09090b] text-zinc-100 flex items-center justify-center p-4 font-mono">
      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <MessageSquare size={20} />
            </div>
            <div>
              <h1 className="text-base font-black uppercase tracking-wider text-white">
                Mensagens • Apontamento
              </h1>
              <p className="text-[11px] text-zinc-400">
                Envio direto na tela das apontadoras logadas
              </p>
            </div>
          </div>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={14} />
              Voltar
            </button>
          )}
        </div>

        <form onSubmit={handleEnviar} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
              Seu Nome (Remetente)
            </label>
            <input
              type="text"
              placeholder="Ex: Supervisor / Diretoria..."
              value={remetente}
              onChange={(e) => setRemetente(e.target.value)}
              className="w-full h-11 bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Para quem enviar ({logadas.length}{' '}
                {logadas.length === 1 ? 'logada agora' : 'logadas agora'})
              </label>
              <button
                type="button"
                onClick={() => void carregarLogadas()}
                className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer py-1.5 px-2.5 rounded-lg hover:bg-zinc-800/60"
                title="Atualizar lista de apontadoras online"
              >
                <RefreshCw size={12} />
                Atualizar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDestinatario('TODAS')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  destinatario === 'TODAS'
                    ? 'bg-emerald-950/70 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                    : 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <Users
                  size={16}
                  className={destinatario === 'TODAS' ? 'text-emerald-400' : 'text-zinc-400'}
                />
                <div className="min-w-0">
                  <div className="text-xs font-black uppercase truncate">Todas as Logadas</div>
                  <div className="text-[10px] text-zinc-400">Envia para todos os terminais</div>
                </div>
              </button>

              {logadas.map((ap) => {
                const isSelected =
                  destinatario.toUpperCase() === ap.apontadora_nome.toUpperCase();
                return (
                  <button
                    key={ap.user_key}
                    type="button"
                    onClick={() => setDestinatario(ap.apontadora_nome)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/70 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <User
                        size={16}
                        className={isSelected ? 'text-emerald-400' : 'text-zinc-400'}
                      />
                      <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -top-0.5 -right-0.5 ring-2 ring-zinc-950" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black uppercase truncate">
                        {ap.apontadora_nome}
                      </div>
                      <div className="text-[10px] text-emerald-400 truncate">Online agora</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {logadas.length === 0 && (
              <p className="text-[11px] text-zinc-500 bg-zinc-900/50 border border-zinc-800/80 rounded-lg px-3 py-2">
                Nenhuma apontadora com sinal ativo nos últimos minutos. Você ainda pode enviar para{' '}
                <strong>Todas as Logadas</strong>.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
              Mensagem
            </label>
            <textarea
              rows={4}
              placeholder="Digite a mensagem que aparecerá no meio da tela..."
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-sans resize-none"
            />
          </div>

          {feedback && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                feedback.tipo === 'ok'
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
              }`}
            >
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{feedback.texto}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-50 text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send size={16} />
            {enviando ? 'Enviando...' : 'Enviar Mensagem'}
          </button>
        </form>
      </div>
    </div>
  );
}
