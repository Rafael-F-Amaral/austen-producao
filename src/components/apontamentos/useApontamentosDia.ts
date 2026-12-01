import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  agruparApontamentosDoDia,
  extrairOpcoesMaquinas,
  extrairOpcoesOperadoras,
  filtrarBlocosApontamentos,
  type ApontamentoBlock,
} from '../../domain/agrupamentoApontamentos';
import {
  getApontadoraPrimeiroNome,
  getLocalSessionUser,
  getSafeUserId,
  resolveApontadoraNome,
} from '../../lib/auth';
import { formatarDataBr, getLocalTodayIso, normalizeDate } from '../../lib/dateUtils';
import { useRealtime } from '../../lib/realtimeContext';
import { supabase } from '../../lib/supabase';
import { useBackButton } from '../../lib/useBackButton';
import { useBodyScrollLock } from '../../lib/useBodyScrollLock';
import {
  atualizarHorarioTerminoPorId,
  listarApontamentosPorData,
} from '../../services/apontamentosService';
import { fetchOcorrenciasFinalizacaoAntecipada } from '../../services/catalogosService';
import {
  encerrarSessaoPorMaquina,
  listarSessoesAtivasHoje,
} from '../../services/sessoesService';
import type {
  ApontamentoProducaoRow,
  OcorrenciaProducaoRow,
  SessaoTrabalhoRow,
} from '../../types/database';

export function useApontamentosDia() {
  const { addToast } = useRealtime();

  const userObj = useMemo(() => getLocalSessionUser(), []);
  const userId = useMemo(() => getSafeUserId(userObj), [userObj]);
  const currentUserName = useMemo(() => getApontadoraPrimeiroNome(userObj), [userObj]);

  const hojeIso = useMemo(() => getLocalTodayIso(), []);
  const todayFormatted = useMemo(() => formatarDataBr(hojeIso), [hojeIso]);

  const [filterMachine, setFilterMachine] = useState('');
  const [filterOperator, setFilterOperator] = useState('');
  const [registros, setRegistros] = useState<ApontamentoProducaoRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;

  const [selectedBlockKey, setSelectedBlockKey] = useState<string | null>(null);
  const [activeSessions, setActiveSessions] = useState<SessaoTrabalhoRow[]>([]);
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaProducaoRow[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [modalEncerrarOpen, setModalEncerrarOpen] = useState(false);
  const [encerrarMaquina, setEncerrarMaquina] = useState('');
  const [encerrarSessionObj, setEncerrarSessionObj] = useState<SessaoTrabalhoRow | null>(null);
  const [encerrarBlockObj, setEncerrarBlockObj] = useState<ApontamentoBlock | null>(null);
  const [encerrarHorarioTermino, setEncerrarHorarioTermino] = useState('17:00');

  const requestIdRef = useRef(0);
  const addToastRef = useRef(addToast);
  useEffect(() => {
    addToastRef.current = addToast;
  }, [addToast]);

  useBackButton(Boolean(selectedBlockKey), () => setSelectedBlockKey(null), 'drawerDetalhes');
  useBackButton(modalEncerrarOpen, () => setModalEncerrarOpen(false), 'modalEncerrar');
  useBodyScrollLock(Boolean(selectedBlockKey));

  useEffect(() => {
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const handleRefresh = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        setRefreshTrigger((prev) => prev + 1);
      }, 300);
    };

    window.addEventListener('refresh-apontamentos', handleRefresh);

    const registrosChannel = supabase
      .channel('apontamentos_registros_channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'apontamentos_producao' },
        handleRefresh
      )
      .subscribe();

    const sessoesChannel = supabase
      .channel('apontamentos_sessoes_channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sessoes_trabalho' },
        handleRefresh
      )
      .subscribe();

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      window.removeEventListener('refresh-apontamentos', handleRefresh);
      void supabase.removeChannel(registrosChannel);
      void supabase.removeChannel(sessoesChannel);
    };
  }, []);

  const fetchHistSupabase = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setIsLoading(true);
    try {
      const currentSessionUser = getLocalSessionUser();
      const currentUid = getSafeUserId(currentSessionUser);

      if (!currentSessionUser) {
        if (reqId === requestIdRef.current) {
          setRegistros([]);
        }
        return;
      }

      const [dataRes, activeSessRes, ocorrenciasRes] = await Promise.allSettled([
        listarApontamentosPorData(hojeIso, 1000),
        listarSessoesAtivasHoje(),
        fetchOcorrenciasFinalizacaoAntecipada(),
      ]);

      if (reqId !== requestIdRef.current) return;

      const rawRegistros = dataRes.status === 'fulfilled' ? dataRes.value : [];
      if (activeSessRes.status === 'fulfilled') {
        setActiveSessions(activeSessRes.value);
      } else {
        console.warn('Error fetching active sessions:', activeSessRes.reason);
      }

      if (ocorrenciasRes.status === 'fulfilled') {
        setOcorrencias(ocorrenciasRes.value);
      } else {
        console.warn('Error fetching ocorrencias:', ocorrenciasRes.reason);
      }

      const aptFirstName = getApontadoraPrimeiroNome(currentSessionUser);
      const processed = rawRegistros
        .map((item) => {
          const nomeApontadora = resolveApontadoraNome(
            item,
            item.user_id === currentUid ? aptFirstName : undefined
          );
          return {
            ...item,
            apontadora_nome: nomeApontadora || '',
          };
        })
        .filter((item) => {
          const itemDate = normalizeDate(item.data || item.created_at || item.timestamp);
          return itemDate === hojeIso;
        })
        .sort((a, b) => {
          const dateA = new Date(a.horario_termino || a.created_at || a.timestamp || 0).getTime();
          const dateB = new Date(b.horario_termino || b.created_at || b.timestamp || 0).getTime();
          return dateB - dateA;
        });

      setRegistros(processed);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      console.error('[Apontamentos] Erro ao carregar histórico:', err);
      addToastRef.current(
        `Erro ao carregar histórico: ${err instanceof Error ? err.message : String(err)}`,
        'error'
      );
    } finally {
      if (reqId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [hojeIso]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchHistSupabase());
  }, [page, refreshTrigger, fetchHistSupabase]);

  const handleOpenModalEncerrar = useCallback(
    (maquina: string, sessionObj?: SessaoTrabalhoRow | null, blockObj?: ApontamentoBlock | null) => {
      setEncerrarMaquina(maquina);
      setEncerrarSessionObj(sessionObj || null);
      setEncerrarBlockObj(blockObj || null);

      const agora = new Date();
      const hh = String(agora.getHours()).padStart(2, '0');
      const mm = String(agora.getMinutes()).padStart(2, '0');
      setEncerrarHorarioTermino(`${hh}:${mm}`);
      setModalEncerrarOpen(true);
    },
    []
  );

  const handleConfirmarEncerrarSessao = useCallback(async () => {
    if (!encerrarMaquina) return;
    try {
      setIsLoading(true);
      const maquina = encerrarMaquina;
      const sessionObj = encerrarSessionObj;
      const blockObj = encerrarBlockObj;
      let finalHorarioTermino = (encerrarHorarioTermino || '').trim();

      if (!finalHorarioTermino) {
        const d = new Date();
        finalHorarioTermino = `${String(d.getHours()).padStart(2, '0')}:${String(
          d.getMinutes()
        ).padStart(2, '0')}:00`;
      } else if (finalHorarioTermino.split(':').length === 2) {
        finalHorarioTermino = `${finalHorarioTermino}:00`;
      }

      const horaIniSessao =
        sessionObj?.horario_inicio || blockObj?.itens?.[0]?.horario_inicio || '07:00:00';

      const itemCorrespondente = blockObj?.itens?.find(
        (i) => i.horario_inicio === horaIniSessao
      );

      if (itemCorrespondente?.id) {
        await atualizarHorarioTerminoPorId(itemCorrespondente.id, finalHorarioTermino);
      } else if (blockObj?.itens && blockObj.itens.length > 0) {
        const sortedItens = [...blockObj.itens].sort(
          (a, b) => (Number(b.id) || 0) - (Number(a.id) || 0)
        );
        const lastItem = sortedItens[0];
        if (lastItem?.id) {
          await atualizarHorarioTerminoPorId(lastItem.id, finalHorarioTermino);
        }
      }

      await encerrarSessaoPorMaquina(maquina, sessionObj?.id);

      setActiveSessions((prev) =>
        prev.filter((s) => {
          const sMaq = (s.num_maquina || '').split('|')[0].trim().toLowerCase();
          const targetMaq = maquina.split('|')[0].trim().toLowerCase();
          return sMaq !== targetMaq;
        })
      );

      setModalEncerrarOpen(false);
      const horarioExibicao = finalHorarioTermino.slice(0, 5);
      addToastRef.current(
        `Sessão da máquina ${maquina} finalizada às ${horarioExibicao} com sucesso!`,
        'success'
      );
      window.dispatchEvent(new CustomEvent('refresh-apontamentos'));
      await fetchHistSupabase();
    } catch (err) {
      console.error('[Apontamentos] Erro ao finalizar sessão ativa:', err);
      addToastRef.current(
        `Erro ao finalizar sessão: ${err instanceof Error ? err.message : String(err)}`,
        'error'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    encerrarMaquina,
    encerrarSessionObj,
    encerrarBlockObj,
    encerrarHorarioTermino,
    fetchHistSupabase,
  ]);

  const groupedBlocks = useMemo(
    () =>
      agruparApontamentosDoDia(
        registros,
        activeSessions,
        todayFormatted,
        userId,
        currentUserName
      ),
    [registros, activeSessions, todayFormatted, userId, currentUserName]
  );

  const operadoraOptions = useMemo(
    () => extrairOpcoesOperadoras(registros, activeSessions, groupedBlocks),
    [registros, activeSessions, groupedBlocks]
  );

  const maquinaOptions = useMemo(
    () => extrairOpcoesMaquinas(registros, activeSessions, groupedBlocks),
    [registros, activeSessions, groupedBlocks]
  );

  const filteredBlocks = useMemo(
    () => filtrarBlocosApontamentos(groupedBlocks, filterOperator, filterMachine),
    [groupedBlocks, filterOperator, filterMachine]
  );

  const handleSetFilterMachine = useCallback((value: string) => {
    setFilterMachine(value);
    setPage(0);
  }, []);

  const handleSetFilterOperator = useCallback((value: string) => {
    setFilterOperator(value);
    setPage(0);
  }, []);

  const toggleGroup = useCallback((key: string) => {
    setSelectedBlockKey((prev) => (prev === key ? null : key));
  }, []);

  const selectedBlock = useMemo(
    () =>
      selectedBlockKey
        ? groupedBlocks.find((b) => b.key === selectedBlockKey) || null
        : null,
    [groupedBlocks, selectedBlockKey]
  );

  return {
    hojeIso,
    todayFormatted,
    currentUserName,
    filterMachine,
    setFilterMachine: handleSetFilterMachine,
    filterOperator,
    setFilterOperator: handleSetFilterOperator,
    operadoraOptions,
    maquinaOptions,
    isLoading,
    page,
    setPage,
    PAGE_SIZE,
    groupedBlocks,
    filteredBlocks,
    activeSessions,
    ocorrencias,
    selectedBlockKey,
    setSelectedBlockKey,
    selectedBlock,
    toggleGroup,
    modalEncerrarOpen,
    setModalEncerrarOpen,
    encerrarMaquina,
    encerrarHorarioTermino,
    setEncerrarHorarioTermino,
    handleOpenModalEncerrar,
    handleConfirmarEncerrarSessao,
  };
}
