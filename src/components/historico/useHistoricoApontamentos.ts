import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  agruparHistoricoAccordion,
  contarPorApontadora,
  contarPorData,
  extrairMaquinasEscaneadas,
  extrairOperadorasEscaneadas,
  filtrarHistoricoApontamentos,
  normalizeHistoricoApontamento,
  type RawHistoricoInput,
} from '../../domain/agrupamentoHistorico';
import {
  extrairNomeApontadora,
  getApontadoraPrimeiroNome,
  getLocalSessionUser,
  resolveApontadoraNome,
} from '../../lib/auth';
import { getLocalTodayIso, normalizeDate } from '../../lib/dateUtils';
import { useRealtime } from '../../lib/realtimeContext';
import { igualSemAcento } from '../../lib/stringUtils';
import {
  listarApontamentosPorData,
  listarDatasDisponiveis,
} from '../../services/apontamentosService';
import type { Apontamento } from '../../types/supervisao';

export function useHistoricoApontamentos() {
  const currentUser = useMemo(() => getLocalSessionUser(), []);
  const currentUserName = useMemo(() => {
    const nome = getApontadoraPrimeiroNome(currentUser);
    return nome && nome !== 'Apontadora' ? nome : '';
  }, [currentUser]);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [openSubGroups, setOpenSubGroups] = useState<Record<string, boolean>>({});
  const [filtroApontadora, setFiltroApontadora] = useState<string>('');
  const [filtroOperadora, setFiltroOperadora] = useState<string>('');
  const [filtroMaquina, setFiltroMaquina] = useState<string>('');

  const hojeIso = useMemo(() => getLocalTodayIso(), []);
  const [filtroData, setFiltroData] = useState<string>(() => getLocalTodayIso());
  const [dbDatasDisponiveis, setDbDatasDisponiveis] = useState<string[]>([]);
  const [localApontamentos, setLocalApontamentos] = useState<Apontamento[]>([]);

  const requestIdRef = useRef(0);
  const { apontamentos, refreshApontamentos } = useRealtime();

  const carregarApontamentosDoBanco = useCallback(async (dataFiltro: string) => {
    const reqId = ++requestIdRef.current;
    try {
      const data = await listarApontamentosPorData(dataFiltro, 1000);
      if (reqId !== requestIdRef.current) return;
      setLocalApontamentos(
        data.map((row) =>
          normalizeHistoricoApontamento(row as unknown as RawHistoricoInput)
        )
      );
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      console.error('[Historico] Erro ao carregar dados do Supabase:', err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listarDatasDisponiveis(300)
      .then((dates) => {
        if (active) setDbDatasDisponiveis(dates);
      })
      .catch((err) => {
        console.warn('[Historico] Erro ao listar datas disponíveis:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!filtroData) return;
    void Promise.resolve().then(() => {
      void refreshApontamentos(filtroData);
      void carregarApontamentosDoBanco(filtroData);
    });
  }, [filtroData, refreshApontamentos, carregarApontamentosDoBanco]);

  const combinedApontamentos = useMemo(() => {
    const map = new Map<string, Apontamento>();
    localApontamentos.forEach((item) => {
      const norm = normalizeHistoricoApontamento(item as RawHistoricoInput);
      const idKey = String(
        norm.id ||
          `${norm.maquina}-${norm.data}-${norm.horario_inicio || norm.timestamp}-${norm.processo}`
      );
      map.set(idKey, norm);
    });
    apontamentos.forEach((item) => {
      const norm = normalizeHistoricoApontamento(item as RawHistoricoInput);
      if (norm.data === filtroData) {
        const idKey = String(
          norm.id ||
            `${norm.maquina}-${norm.data}-${norm.horario_inicio || norm.timestamp}-${norm.processo}`
        );
        map.set(idKey, { ...map.get(idKey), ...norm });
      }
    });
    return Array.from(map.values());
  }, [localApontamentos, apontamentos, filtroData]);

  const datasDisponiveis = useMemo(() => {
    const setDatas = new Set<string>(dbDatasDisponiveis);
    combinedApontamentos.forEach((apt) => {
      const d = normalizeDate(apt.data || apt.timestamp);
      if (d) setDatas.add(d);
    });
    return Array.from(setDatas).sort().reverse();
  }, [combinedApontamentos, dbDatasDisponiveis]);

  const listaDatas = useMemo(() => {
    const set = new Set<string>();
    set.add(hojeIso);
    datasDisponiveis.forEach((d) => set.add(d));
    return Array.from(set).sort().reverse();
  }, [datasDisponiveis, hojeIso]);

  const dateFilteredApontamentos = useMemo(
    () =>
      combinedApontamentos.filter(
        (apt) => normalizeDate(apt.data || apt.timestamp) === filtroData
      ),
    [combinedApontamentos, filtroData]
  );

  const nomesApontadorasDisponiveis = useMemo(() => {
    const setNomes = new Set<string>();
    if (currentUserName) setNomes.add(currentUserName);
    dateFilteredApontamentos.forEach((apt) => {
      const nome = resolveApontadoraNome(apt) || extrairNomeApontadora(apt.apontadora);
      if (
        nome &&
        nome !== 'Apontadora' &&
        nome !== 'Apontamento' &&
        nome.toLowerCase() !== 'geral'
      ) {
        setNomes.add(nome);
      }
    });
    return Array.from(setNomes).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [dateFilteredApontamentos, currentUserName]);

  const contagemPorApontadora = useMemo(
    () => contarPorApontadora(dateFilteredApontamentos),
    [dateFilteredApontamentos]
  );

  const contagemPorData = useMemo(
    () => contarPorData(combinedApontamentos),
    [combinedApontamentos]
  );

  const apontadoraFilteredApontamentos = useMemo(() => {
    if (!filtroApontadora) return dateFilteredApontamentos;
    return dateFilteredApontamentos.filter((apt) => {
      const nome = resolveApontadoraNome(apt) || extrairNomeApontadora(apt.apontadora);
      return igualSemAcento(nome, filtroApontadora);
    });
  }, [dateFilteredApontamentos, filtroApontadora]);

  const operadorasEscaneadas = useMemo(
    () => extrairOperadorasEscaneadas(apontadoraFilteredApontamentos),
    [apontadoraFilteredApontamentos]
  );

  const maquinasEscaneadas = useMemo(
    () => extrairMaquinasEscaneadas(apontadoraFilteredApontamentos),
    [apontadoraFilteredApontamentos]
  );

  const filteredApontamentos = useMemo(
    () =>
      filtrarHistoricoApontamentos(
        apontadoraFilteredApontamentos,
        filtroOperadora,
        filtroMaquina
      ),
    [apontadoraFilteredApontamentos, filtroOperadora, filtroMaquina]
  );

  const accordionGroups = useMemo(
    () => agruparHistoricoAccordion(filteredApontamentos, filtroData, hojeIso),
    [filteredApontamentos, filtroData, hojeIso]
  );

  const toggleAccordion = useCallback((key: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const toggleSubGroup = useCallback((subKey: string) => {
    setOpenSubGroups((prev) => ({
      ...prev,
      [subKey]: prev[subKey] !== undefined ? !prev[subKey] : false,
    }));
  }, []);

  const resetOpenGroups = useCallback(() => setOpenGroups({}), []);

  return {
    hojeIso,
    filtroApontadora,
    setFiltroApontadora,
    filtroOperadora,
    setFiltroOperadora,
    filtroMaquina,
    setFiltroMaquina,
    filtroData,
    setFiltroData,
    listaDatas,
    dateFilteredApontamentos,
    nomesApontadorasDisponiveis,
    contagemPorApontadora,
    contagemPorData,
    operadorasEscaneadas,
    maquinasEscaneadas,
    accordionGroups,
    openGroups,
    openSubGroups,
    toggleAccordion,
    toggleSubGroup,
    resetOpenGroups,
  };
}
