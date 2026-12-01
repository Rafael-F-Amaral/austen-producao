import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  calcularTelemetryCounts,
  montarMaquinasComSessoes,
  ordenarMaquinasPorStatusENumero,
} from '../../domain/statusMaquinas';
import { getLocalTodayIso } from '../../lib/dateUtils';
import { supabase } from '../../lib/supabase';
import { listarApontamentosPorData } from '../../services/apontamentosService';
import { fetchCronogramaPausas, fetchMaquinasBase } from '../../services/catalogosService';
import { listarSessoesAtivasHoje } from '../../services/sessoesService';
import type { CronogramaPausaRow } from '../../types/database';
import type { Maquina } from '../../types/supervisao';

export function useStatusMaquinas() {
  const [machines, setMachines] = useState<Maquina[]>([]);
  const [cronogramaPausas, setCronogramaPausas] = useState<CronogramaPausaRow[]>([]);
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const requestIdRef = useRef(0);

  const fetchData = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    try {
      const hojeStr = getLocalTodayIso();
      const [baseData, sessoesData, registrosData] = await Promise.all([
        fetchMaquinasBase(),
        listarSessoesAtivasHoje(),
        listarApontamentosPorData(hojeStr),
      ]);

      if (reqId !== requestIdRef.current) return;
      const sorted = montarMaquinasComSessoes(baseData, sessoesData, registrosData);
      setMachines(sorted);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      console.warn(
        '[StatusMaquinas] Erro ao carregar Supabase:',
        err instanceof Error ? err.message : err
      );
      setMachines([]);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const fetchPausas = useCallback(async () => {
    try {
      const pausasData = await fetchCronogramaPausas();
      setCronogramaPausas(pausasData);
    } catch (err) {
      console.warn(
        '[StatusMaquinas] Erro ao carregar pausas:',
        err instanceof Error ? err.message : err
      );
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      void fetchData();
      void fetchPausas();
    });

    const timeInterval = setInterval(() => setCurrentTime(new Date()), 1000);

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const debouncedFetchData = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        void fetchData();
      }, 300);
    };

    const statusChannel = supabase
      .channel('sessoes_ativas_channel_status')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sessoes_trabalho' },
        debouncedFetchData
      )
      .subscribe();

    const caixasChannel = supabase
      .channel('registros_producao_channel_status')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'apontamentos_producao' },
        debouncedFetchData
      )
      .subscribe();

    const maquinasBaseChannel = supabase
      .channel('maquinas_base_channel_status')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'maquinas' },
        debouncedFetchData
      )
      .subscribe();

    window.addEventListener('refresh-apontamentos', debouncedFetchData);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      void supabase.removeChannel(statusChannel);
      void supabase.removeChannel(caixasChannel);
      void supabase.removeChannel(maquinasBaseChannel);
      window.removeEventListener('refresh-apontamentos', debouncedFetchData);
      clearInterval(timeInterval);
    };
  }, [fetchData, fetchPausas]);

  const sortedMachines = useMemo(
    () => ordenarMaquinasPorStatusENumero(machines, currentTime, cronogramaPausas),
    [machines, currentTime, cronogramaPausas]
  );

  const itemsPerPage = 12;
  const totalPages = Math.ceil(sortedMachines.length / itemsPerPage) || 1;
  const paginatedMachines = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedMachines.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedMachines, currentPage]);

  const telemetryCounts = useMemo(
    () => calcularTelemetryCounts(machines, currentTime, cronogramaPausas),
    [machines, currentTime, cronogramaPausas]
  );

  return {
    loading,
    cronogramaPausas,
    currentTime,
    sortedMachines,
    paginatedMachines,
    telemetryCounts,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    totalPages,
  };
}
