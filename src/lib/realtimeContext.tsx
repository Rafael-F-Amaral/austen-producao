import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  extrairNomeApontadora,
  getApontadoraPrimeiroNome,
  getLocalSessionUser,
  getSafeUserId,
  resolveApontadoraNome,
  syncApontadorasDirectory,
} from './auth';
import {
  getLocalTodayIso,
  getSessaoLocalDateIso,
  isSessaoDeHoje,
} from './dateUtils';
import { safeJsonParse } from './storage';
import { isSupabaseConfigured, supabase } from './supabase';
import type {
  ApontamentoProducaoRow,
  MaquinaDbRow,
  SessaoTrabalhoRow,
} from '../types/database';
import type {
  Apontamento,
  Maquina,
  ShiftState,
  StatusOperacional,
} from '../types/supervisao';

const getSortableTime = (ts: string, isAtiva?: boolean): number => {
  if (!ts) return 0;

  let timeValue = 0;
  const parsed = new Date(ts).getTime();
  if (!isNaN(parsed)) {
    timeValue = parsed;
  } else if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(ts)) {
    const today = new Date();
    const [h, m, s] = ts.split(':');
    today.setHours(Number(h), Number(m), Number(s || 0), 0);
    timeValue = today.getTime();
  }

  if (isNaN(timeValue)) return 0;
  return isAtiva ? timeValue + 60000 : timeValue;
};

type ToastType = 'success' | 'error' | 'info';

interface RealtimeContextType {
  machines: Maquina[];
  apontamentos: Apontamento[];
  simulateScan: (
    apontadora: string,
    machineNo: string,
    operadora: string,
    processo: string,
    qtd: number,
    status?: 'validado' | 'rejeitado' | 'analise'
  ) => void;
  updateMachineStatus: (machineId: string, status: StatusOperacional) => void;
  addToast: (text: string, type: ToastType) => void;
  refreshApontamentos: (targetDate?: string) => Promise<void>;
}

interface ShiftClockContextType {
  shiftState: ShiftState;
  simulatedTime: number;
  clockSpeed: number;
  isDemoMode: boolean;
  setClockSpeed: (speed: number) => void;
  setSimulatedTime: (time: number) => void;
  setIsDemoMode: (val: boolean) => void;
  toggleManualPause: () => void;
  resetShift: () => void;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);
const ShiftClockContext = createContext<ShiftClockContextType | undefined>(undefined);

const SEED_MACHINES: Maquina[] = [
  { id: 'mq-01', numero: 'MQ-01', operadora: 'RICARDO NOGUEIRA', processo: 'USINAGEM CNC', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 96.2, pecas_produzidas: 0 },
  { id: 'mq-02', numero: 'MQ-02', operadora: 'PATRÍCIA VIANA', processo: 'PRENSAGEM', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 92.4, pecas_produzidas: 0 },
  { id: 'mq-03', numero: 'MQ-03', operadora: 'EDUARDO TAVARES', processo: 'METROLOGIA', status: 'pausada', ultima_atualizacao: new Date().toISOString(), eficiencia: 88.1, pecas_produzidas: 0 },
  { id: 'mq-04', numero: 'MQ-04', operadora: 'VANESSA LEMOS', processo: 'SOLDA LASER', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 95.0, pecas_produzidas: 0 },
  { id: 'mq-05', numero: 'MQ-05', operadora: 'FÁBIO MONTEIRO', processo: 'TESTE HIDRÁULICO', status: 'manutencao', ultima_atualizacao: new Date().toISOString(), eficiencia: 65.2, pecas_produzidas: 0 },
  { id: 'mq-06', numero: 'MQ-06', operadora: 'SIMONE BARRETO', processo: 'DIVERSOS', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 91.8, pecas_produzidas: 0 },
  { id: 'mq-07', numero: 'MQ-07', operadora: 'DIEGO VASQUES', processo: 'METROLOGIA', status: 'offline', ultima_atualizacao: new Date().toISOString(), eficiencia: 0.0, pecas_produzidas: 0 },
  { id: 'mq-08', numero: 'MQ-08', operadora: 'TATIANE MOURA', processo: 'USINAGEM CNC', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 98.1, pecas_produzidas: 0 },
];

const SHIFT_MAX_SECONDS = Math.round(8.27 * 3600);
const MORNING_COFFEE_START = 9.5 * 3600;
const MORNING_COFFEE_END = 9.666 * 3600;
const LUNCH_START = 12 * 3600;
const LUNCH_END = 13 * 3600;
const AFTERNOON_COFFEE_START = 15.5 * 3600;
const AFTERNOON_COFFEE_END = 15.666 * 3600;

export const RealtimeProvider: React.FC<{
  children: React.ReactNode;
  addToast: (text: string, type: ToastType) => void;
}> = ({ children, addToast }) => {
  const [machines, setMachines] = useState<Maquina[]>(() => {
    const saved = localStorage.getItem('austen_supervisao_machines');
    return safeJsonParse<Maquina[]>(saved, SEED_MACHINES);
  });

  const [apontamentos, setApontamentos] = useState<Apontamento[]>([]);

  const [simulatedTime, setSimulatedTime] = useState<number>(() => {
    const saved = localStorage.getItem('austen_simulated_time');
    const parsed = saved ? Number(saved) : NaN;
    return !isNaN(parsed) && saved !== null ? parsed : 7 * 3600;
  });

  const [clockSpeed, setClockSpeed] = useState<number>(1);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [manualPause, setManualPause] = useState<boolean>(false);

  const [shiftState, setShiftState] = useState<ShiftState>(() => {
    const saved = localStorage.getItem('austen_shift_state');
    return safeJsonParse<ShiftState>(saved, {
      totalSeconds: SHIFT_MAX_SECONDS,
      remainingSeconds: SHIFT_MAX_SECONDS,
      isPaused: false,
      pauseReason: null,
    });
  });

  const simulatedTimeRef = useRef(simulatedTime);
  const clockSpeedRef = useRef(clockSpeed);
  const manualPauseRef = useRef(manualPause);
  const addToastRef = useRef(addToast);
  const machinesRef = useRef(machines);
  useEffect(() => {
    simulatedTimeRef.current = simulatedTime;
    clockSpeedRef.current = clockSpeed;
    manualPauseRef.current = manualPause;
    addToastRef.current = addToast;
    machinesRef.current = machines;
  });

  useEffect(() => {
    localStorage.setItem('austen_supervisao_machines', JSON.stringify(machines));
  }, [machines]);

  useEffect(() => {
    localStorage.setItem('austen_simulated_time', String(simulatedTime));
  }, [simulatedTime]);

  useEffect(() => {
    const timer = setInterval(() => {
      let nextSimTime = simulatedTimeRef.current + clockSpeedRef.current;
      if (nextSimTime >= 24 * 3600) {
        nextSimTime = 0;
      }
      simulatedTimeRef.current = nextSimTime;
      setSimulatedTime(nextSimTime);

      let autoPauseReason: ShiftState['pauseReason'] = null;
      let isAutoPaused = false;

      if (nextSimTime >= MORNING_COFFEE_START && nextSimTime < MORNING_COFFEE_END) {
        autoPauseReason = 'cafe_manha';
        isAutoPaused = true;
      } else if (nextSimTime >= LUNCH_START && nextSimTime < LUNCH_END) {
        autoPauseReason = 'almoco';
        isAutoPaused = true;
      } else if (nextSimTime >= AFTERNOON_COFFEE_START && nextSimTime < AFTERNOON_COFFEE_END) {
        autoPauseReason = 'cafe_tarde';
        isAutoPaused = true;
      }

      const isManual = manualPauseRef.current;
      const currentPaused = isAutoPaused || isManual;
      const currentReason = isAutoPaused ? autoPauseReason : isManual ? 'manual' : null;
      const speed = clockSpeedRef.current;

      setShiftState((prev) => {
        let nextRemaining = prev.remainingSeconds;
        if (!currentPaused && prev.remainingSeconds > 0) {
          nextRemaining = Math.max(0, prev.remainingSeconds - speed);
        }

        const state: ShiftState = {
          totalSeconds: SHIFT_MAX_SECONDS,
          remainingSeconds: nextRemaining,
          isPaused: currentPaused,
          pauseReason: currentReason,
        };
        localStorage.setItem('austen_shift_state', JSON.stringify(state));
        return state;
      });

      if (isAutoPaused) {
        setMachines((prev) =>
          prev.map((m) =>
            m.status === 'produzindo'
              ? { ...m, status: 'pausada', ultima_atualizacao: new Date().toISOString() }
              : m
          )
        );
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const selectedDateRef = useRef<string>(getLocalTodayIso());

  const fetchInitialAps = useCallback(async (targetDate?: string) => {
    try {
      const userObj = getLocalSessionUser();
      const userId = getSafeUserId(userObj);
      const hoje = getLocalTodayIso();
      if (targetDate) {
        selectedDateRef.current = targetDate;
      }
      const dateToFetch = targetDate || selectedDateRef.current || hoje;

      const [resRegistros, resSessoes] = await Promise.all([
        supabase
          .from('apontamentos_producao')
          .select('*')
          .eq('data', dateToFetch)
          .order('created_at', { ascending: false })
          .limit(600),
        supabase
          .from('sessoes_trabalho')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

      if (resRegistros.error) throw resRegistros.error;
      if (resSessoes.error) throw resSessoes.error;

      const registrosData = (resRegistros.data as ApontamentoProducaoRow[]) || [];
      const sessoesData = (resSessoes.data as SessaoTrabalhoRow[]) || [];

      const allAps: Apontamento[] = [];
      const currentUserName = getApontadoraPrimeiroNome(userObj);
      const dynamicDir: Record<string, string> = {};

      registrosData.forEach((r) => {
        if (r.user_id && r.apontadora_nome) {
          const name = extrairNomeApontadora(r.apontadora_nome);
          if (name && name !== 'Apontadora') {
            dynamicDir[r.user_id] = name;
          }
        }
      });

      sessoesData.forEach((r) => {
        if (r.user_id && r.apontadora_nome) {
          const name = extrairNomeApontadora(r.apontadora_nome);
          if (name && name !== 'Apontadora') {
            dynamicDir[r.user_id] = name;
          }
        }
      });

      const resolveWithDynamicDir = (raw: {
        apontadora_nome?: string | null;
        user_id?: string | null;
        observacao?: string | null;
        apontadora?: string | null;
        draft_payload?: Record<string, unknown> | null;
      }) => {
        let name = raw.apontadora_nome ? extrairNomeApontadora(raw.apontadora_nome) : '';
        if (!name || name === 'Apontadora') {
          if (raw.user_id && dynamicDir[raw.user_id]) {
            name = dynamicDir[raw.user_id];
          }
        }
        if (!name || name === 'Apontadora') {
          name = resolveApontadoraNome(
            raw,
            raw.user_id === userId ? currentUserName : undefined
          );
        }
        return name || 'Apontadora';
      };

      registrosData.forEach((raw) => {
        const cleanApt = resolveWithDynamicDir(raw);
        const conf = Number(
          raw.producao_conforme !== undefined && raw.producao_conforme !== null
            ? raw.producao_conforme
            : raw.quantidade !== undefined && raw.quantidade !== null
              ? raw.quantidade
              : 0
        );
        const ref = Number(raw.refugo || 0);
        const rePr = Number(raw.retrabalho_proprio || 0);
        const reTe = Number(raw.retrabalho_terceiro || 0);
        const tot = conf + ref + rePr + reTe;

        allAps.push({
          id: raw.id ? String(raw.id) : String(Date.now() + Math.random()),
          timestamp:
            raw.created_at ||
            (raw.data && raw.horario_termino ? `${raw.data}T${raw.horario_termino}` : raw.horario_termino) ||
            raw.timestamp ||
            new Date().toISOString(),
          data: raw.data || (raw.created_at ? raw.created_at.split('T')[0] : ''),
          apontadora: cleanApt || '',
          maquina: raw.num_maquina || raw.maquina || 'S/M',
          operadora: raw.operadora_nome || raw.operadora || 'Desconhecida',
          processo: raw.operacao_nome || raw.processo || 'PROCESSO',
          quantidade: conf,
          producao_conforme: conf,
          total_apontado: tot,
          refugo: ref,
          retrabalho_proprio: rePr,
          retrabalho_terceiro: reTe,
          hora_inicio: raw.horario_inicio || '',
          hora_fim: raw.horario_termino || '',
          lote: raw.lote || '',
          tipo_maquina: raw.tipo_maquina || '',
          codigo_manual_curto: raw.codigo_manual_curto || '',
          status: raw.status || 'validado',
        });
      });

      const sessoesAtivasDeHoje =
        dateToFetch === hoje ? sessoesData.filter((raw) => isSessaoDeHoje(raw)) : [];

      sessoesAtivasDeHoje.forEach((raw) => {
        const cleanApt = resolveWithDynamicDir(raw);
        allAps.push({
          id: 'sessao-' + (raw.id ? String(raw.id) : String(Date.now() + Math.random())),
          timestamp:
            raw.created_at ||
            (raw.data && raw.horario_inicio ? `${raw.data}T${raw.horario_inicio}` : raw.horario_inicio) ||
            raw.timestamp ||
            new Date().toISOString(),
          data: getSessaoLocalDateIso(raw) || hoje,
          apontadora: cleanApt || '',
          maquina: raw.num_maquina || raw.maquina || 'S/M',
          operadora: raw.operadora_nome || raw.operadora || 'Desconhecida',
          processo: raw.operacao_nome || raw.processo || 'PROCESSO',
          quantidade: 0,
          producao_conforme: 0,
          total_apontado: 0,
          refugo: 0,
          retrabalho_proprio: 0,
          retrabalho_terceiro: 0,
          hora_inicio: raw.horario_inicio || '',
          hora_fim: '',
          lote: raw.lote || '',
          tipo_maquina: raw.tipo_maquina || '',
          codigo_manual_curto: raw.codigo_manual_curto || '',
          status: 'ativa',
        });
      });

      allAps.sort(
        (a, b) =>
          getSortableTime(b.timestamp, b.status === 'ativa') -
          getSortableTime(a.timestamp, a.status === 'ativa')
      );

      setApontamentos(allAps);

      setMachines((prev) =>
        prev.map((m) => {
          const sum = allAps
            .filter(
              (ap) =>
                ap.maquina.toLowerCase().trim() === m.numero.toLowerCase().trim() &&
                ap.status === 'validado'
            )
            .reduce((acc, curr) => acc + curr.quantidade, 0);
          return {
            ...m,
            pecas_produzidas: sum,
            ultima_atualizacao: new Date().toISOString(),
          };
        })
      );
    } catch (err) {
      console.warn('Failed to load initial apontamentos:', err);
    }
  }, []);

  useEffect(() => {
    void syncApontadorasDirectory().then(() => fetchInitialAps());
  }, [fetchInitialAps]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const debouncedFetch = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        void fetchInitialAps();
      }, 300);
    };

    const apontamentosChannel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sessoes_trabalho' },
        debouncedFetch
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'apontamentos_producao' },
        debouncedFetch
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'maquinas' },
        (payload) => {
          const raw = (payload.new || {}) as MaquinaDbRow;
          const rawNum = String(raw.num_maquina || raw.numero || '');
          const nextStatus = (raw.status_operacional ||
            raw.ultimo_status ||
            raw.status) as StatusOperacional | undefined;

          setMachines((prev) =>
            prev.map((m) => {
              if (m.numero.toLowerCase() === rawNum.toLowerCase()) {
                return {
                  ...m,
                  status: nextStatus || m.status,
                  ultima_atualizacao: new Date().toISOString(),
                };
              }
              return m;
            })
          );
          addToastRef.current(
            `Status da Máquina ${rawNum} atualizado via Supabase.`,
            'info'
          );
        }
      )
      .subscribe();

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      void supabase.removeChannel(apontamentosChannel);
    };
  }, [fetchInitialAps]);

  const simulateScan = useCallback(
    (
      apontadora: string,
      machineNo: string,
      operadora: string,
      processo: string,
      qtd: number,
      status: 'validado' | 'rejeitado' | 'analise' = 'validado'
    ) => {
      const newAp: Apontamento = {
        id: `ap-sim-${Math.random().toString().substring(2, 11)}`,
        timestamp: new Date().toISOString(),
        apontadora,
        maquina: machineNo,
        operadora,
        processo,
        quantidade: qtd,
        status,
      };

      setApontamentos((prev) => [newAp, ...prev]);

      setMachines((prev) =>
        prev.map((m) => {
          if (m.numero.toLowerCase().trim() === machineNo.toLowerCase().trim()) {
            const addedPieces = status === 'validado' ? qtd : 0;
            const computedEficiencia = Math.round((88 + Math.random() * 11) * 10) / 10;

            return {
              ...m,
              pecas_produzidas: m.pecas_produzidas + addedPieces,
              status: 'produzindo',
              eficiencia: computedEficiencia,
              ultima_atualizacao: new Date().toISOString(),
            };
          }
          return m;
        })
      );

      const saveToSupabase = async () => {
        try {
          const userObj = getLocalSessionUser();
          const userId = getSafeUserId(userObj);
          const nowTime = new Date().toTimeString().split(' ')[0];

          const { error } = await supabase.from('apontamentos_producao').insert([
            {
              data: new Date().toISOString().split('T')[0],
              operadora_nome: operadora,
              hora_extra: 'n',
              operacao_nome: processo,
              tipo_maquina: 'REALTIME',
              lote: 'L-REALTIME',
              num_maquina: machineNo,
              lado: 'Único',
              horario_inicio: nowTime,
              horario_termino: nowTime,
              producao_conforme: Number(qtd),
              retrabalho_proprio: 0,
              retrabalho_terceiro: 0,
              motivo_ocorrencia: 'Produção Realtime',
              status: 'pendente',
              user_id: userId,
            },
          ]);
          if (error) throw error;
        } catch (err) {
          console.warn('[RealtimeContext] Erro ao salvar scan simulado:', err);
        }
      };
      void saveToSupabase();
    },
    []
  );

  const updateMachineStatus = useCallback(
    (machineId: string, status: StatusOperacional) => {
      setMachines((prev) =>
        prev.map((m) =>
          m.id === machineId
            ? { ...m, status, ultima_atualizacao: new Date().toISOString() }
            : m
        )
      );

      const targetMac = machinesRef.current.find((m) => m.id === machineId);
      if (targetMac) {
        addToastRef.current(
          `Máquina ${targetMac.numero} agora está em estado [${status.toUpperCase()}].`,
          'info'
        );
      }
    },
    []
  );

  const toggleManualPause = useCallback(() => {
    setManualPause((prev) => {
      const next = !prev;
      addToastRef.current(
        next ? 'Turno pausado manualmente pelo supervisor.' : 'Turno retomado pelo supervisor.',
        'info'
      );
      return next;
    });
  }, []);

  const resetShift = useCallback(() => {
    setShiftState({
      totalSeconds: SHIFT_MAX_SECONDS,
      remainingSeconds: SHIFT_MAX_SECONDS,
      isPaused: false,
      pauseReason: null,
    });
    setSimulatedTime(7 * 3600);
    setManualPause(false);

    setMachines((prev) =>
      prev.map((m) => ({
        ...m,
        pecas_produzidas: m.numero === 'MQ-07' ? 0 : Math.floor(Math.random() * 50) + 40,
        status:
          m.numero === 'MQ-07'
            ? 'offline'
            : m.numero === 'MQ-05'
              ? 'manutencao'
              : 'produzindo',
        eficiencia:
          m.numero === 'MQ-07' ? 0 : Math.round((85 + Math.random() * 14) * 10) / 10,
        ultima_atualizacao: new Date().toISOString(),
      }))
    );

    addToastRef.current(
      'Turno de Trabalho Reiniciado! Contagem de peças e relógio limpos.',
      'success'
    );
  }, []);

  const stableAddToast = useCallback(
    (text: string, type: ToastType) => {
      addToastRef.current(text, type);
    },
    []
  );

  const realtimeValue = useMemo<RealtimeContextType>(
    () => ({
      machines,
      apontamentos,
      simulateScan,
      updateMachineStatus,
      addToast: stableAddToast,
      refreshApontamentos: fetchInitialAps,
    }),
    [machines, apontamentos, simulateScan, updateMachineStatus, stableAddToast, fetchInitialAps]
  );

  const shiftClockValue = useMemo<ShiftClockContextType>(
    () => ({
      shiftState,
      simulatedTime,
      clockSpeed,
      isDemoMode,
      setClockSpeed,
      setSimulatedTime,
      setIsDemoMode,
      toggleManualPause,
      resetShift,
    }),
    [shiftState, simulatedTime, clockSpeed, isDemoMode, toggleManualPause, resetShift]
  );

  return (
    <RealtimeContext.Provider value={realtimeValue}>
      <ShiftClockContext.Provider value={shiftClockValue}>
        {children}
      </ShiftClockContext.Provider>
    </RealtimeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useRealtime = (): RealtimeContextType => {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return context;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useShiftClock = (): ShiftClockContextType => {
  const context = useContext(ShiftClockContext);
  if (!context) {
    throw new Error('useShiftClock must be used within a RealtimeProvider');
  }
  return context;
};
