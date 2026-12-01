import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  filtrarListaLogs,
  gerarHtmlRelatorioPdf,
  montarListaUnificadaLogs,
  type ItemVisualLog,
} from '../../domain/auditoriaLogs';
import { safeJsonParse } from '../../lib/storage';
import { supabase } from '../../lib/supabase';
import { fetchLogsAuditoria, verificarSenhaLogs } from '../../services/logsService';
import type { ApontamentoProducaoRow, LogEditRow } from '../../types/database';

const STORAGE_AUTH_KEY = 'austen_logs_authenticated_user';

interface StoredLogsAuth {
  email?: string;
  timestamp?: number;
}

export function useLogsAuditoria() {
  const [authEmail, setAuthEmail] = useState<string | null>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_AUTH_KEY);
      if (saved) {
        const parsed = safeJsonParse<StoredLogsAuth>(saved, {});
        if (parsed?.email && Date.now() - (parsed.timestamp || 0) < 4 * 60 * 60 * 1000) {
          return parsed.email;
        }
      }
    } catch (err) {
      console.warn('[useLogsAuditoria] Falha ao ler sessão de logs:', err);
    }
    return null;
  });

  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [apontamentos, setApontamentos] = useState<ApontamentoProducaoRow[]>([]);
  const [logEdits, setLogEdits] = useState<LogEditRow[]>([]);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>('');

  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<
    'TODOS' | 'MANUAL_OK' | 'ALTERADO_OU_NAO_MANUAL'
  >('TODOS');
  const [filtroDataPeriodo, setFiltroDataPeriodo] = useState<string>('HOJE');
  const [dataEspecifica, setDataEspecifica] = useState<string>('');
  const [filtroApontadora, setFiltroApontadora] = useState<string>('TODAS');
  const [filtroMaquina, setFiltroMaquina] = useState<string>('TODAS');

  const [selectedItemDetail, setSelectedItemDetail] = useState<ItemVisualLog | null>(null);
  const requestIdRef = useRef(0);

  const handleLoginSubmit = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!passwordInput.trim()) {
        setAuthError('Por favor, informe a senha de acesso.');
        return;
      }

      setIsVerifying(true);
      setAuthError(null);

      try {
        const data = await verificarSenhaLogs(passwordInput.trim());

        if (data.autorizado === true && data.email) {
          const email = String(data.email).toLowerCase();
          setAuthEmail(email);
          sessionStorage.setItem(
            STORAGE_AUTH_KEY,
            JSON.stringify({ email, timestamp: Date.now() })
          );
          setPasswordInput('');
        } else {
          setAuthError(data.erro || 'Senha inválida ou sem permissão para acessar os logs.');
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Falha na verificação de segurança.');
      } finally {
        setIsVerifying(false);
      }
    },
    [passwordInput]
  );

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_AUTH_KEY);
    setAuthEmail(null);
    setPasswordInput('');
    setAuthError(null);
  }, []);

  const fetchData = useCallback(async () => {
    if (!authEmail) return;
    const reqId = ++requestIdRef.current;

    try {
      const result = await fetchLogsAuditoria();
      if (reqId !== requestIdRef.current) return;

      setApontamentos(result.apontamentos);
      setLogEdits(result.logEdits);

      const agora = new Date();
      setLastRefreshedAt(
        agora.toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      console.error('[LogsApontamentoPage] Erro ao carregar dados:', err);
    }
  }, [authEmail]);

  useEffect(() => {
    if (!authEmail) return;

    void Promise.resolve().then(() => fetchData());

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const debouncedFetch = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        void fetchData();
      }, 400);
    };

    const channel = supabase
      .channel('logs_apontamento_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'apontamentos_producao' },
        debouncedFetch
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'log_edit' },
        debouncedFetch
      )
      .subscribe();

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      void supabase.removeChannel(channel);
    };
  }, [authEmail, fetchData]);

  const listaUnificada = useMemo<ItemVisualLog[]>(
    () => montarListaUnificadaLogs(apontamentos, logEdits),
    [apontamentos, logEdits]
  );

  const availableApontadoras = useMemo(() => {
    const s = new Set<string>();
    listaUnificada.forEach((i) => {
      if (
        i.quem_apontou &&
        i.quem_apontou !== 'NÃO IDENTIFICADO' &&
        i.quem_apontou !== 'EXCLUÍDO DO BANCO'
      ) {
        s.add(i.quem_apontou);
      }
    });
    return Array.from(s).sort();
  }, [listaUnificada]);

  const availableMaquinas = useMemo(() => {
    const s = new Set<string>();
    listaUnificada.forEach((i) => {
      if (i.num_maquina && i.num_maquina !== '-') {
        s.add(i.num_maquina);
      }
    });
    return Array.from(s).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [listaUnificada]);

  const listaFiltrada = useMemo(
    () =>
      filtrarListaLogs(listaUnificada, {
        filtroStatus,
        filtroDataPeriodo,
        dataEspecifica,
        filtroApontadora,
        filtroMaquina,
        filtroTexto,
      }),
    [
      listaUnificada,
      filtroStatus,
      filtroDataPeriodo,
      dataEspecifica,
      filtroApontadora,
      filtroMaquina,
      filtroTexto,
    ]
  );

  const totalGeral = listaFiltrada.length;
  const totalManuais = useMemo(
    () => listaFiltrada.filter((i) => i.status_integridade === 'MANUAL_OK').length,
    [listaFiltrada]
  );
  const totalAlterados = useMemo(
    () => listaFiltrada.filter((i) => i.status_integridade === 'ALTERADO_OU_NAO_MANUAL').length,
    [listaFiltrada]
  );
  const pctManual = totalGeral > 0 ? Math.round((totalManuais / totalGeral) * 100) : 100;

  const handleExportPDF = useCallback(() => {
    if (listaFiltrada.length === 0) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }
    const htmlContent = gerarHtmlRelatorioPdf(listaFiltrada, {
      totalGeral,
      totalManuais,
      totalAlterados,
      pctManual,
    });
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  }, [listaFiltrada, totalGeral, totalManuais, totalAlterados, pctManual]);

  return {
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
  };
}
