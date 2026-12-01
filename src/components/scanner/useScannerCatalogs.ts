import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildOperacoesFolderTree,
  filterSegundoProcessoOps,
  getDiversosSubfolders,
  getRootCategories,
  searchOperacoes,
} from '../../domain/operacoesTree';
import { fetchOperadoresAtivos } from '../../lib/colaboradores';
import { supabase } from '../../lib/supabase';
import { fetchOperacoesCanonicasAtivas } from '../../services/catalogosService';
import type { OperacaoItem } from '../../types/scanner';

export function useScannerCatalogs(
  operacaoSearchQuery: string,
  segundoProcSearchOperacao: string,
  activeSessionTipoMaquina?: string | null
) {
  const [listaOperacoesObj, setListaOperacoesObj] = useState<OperacaoItem[]>([]);
  const [listaOperadoras, setListaOperadoras] = useState<string[]>([]);

  const carregarOperadoras = useCallback(async () => {
    try {
      const distinctOpe = await fetchOperadoresAtivos();
      setListaOperadoras(distinctOpe);
    } catch (err) {
      console.error('Erro ao carregar operadoras ativas:', err);
    }
  }, []);

  useEffect(() => {
    async function carregarAuxiliares() {
      try {
        const opsList = await fetchOperacoesCanonicasAtivas();
        setListaOperacoesObj(opsList);
        await carregarOperadoras();
      } catch (err) {
        console.error('Erro ao carregar dados auxiliares:', err);
      }
    }
    void carregarAuxiliares();

    const colabChannel = supabase
      .channel(`colaboradores_scanner_${Math.random().toString(36).slice(2, 8)}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'colaboradores' },
        () => {
          void carregarOperadoras();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(colabChannel);
    };
  }, [carregarOperadoras]);

  const folderTree = useMemo(
    () => buildOperacoesFolderTree(listaOperacoesObj),
    [listaOperacoesObj]
  );

  const rootCategories = useMemo(() => getRootCategories(folderTree), [folderTree]);

  const diversosSubfolders = useMemo(() => getDiversosSubfolders(folderTree), [folderTree]);

  const searchedOperations = useMemo(
    () => searchOperacoes(listaOperacoesObj, operacaoSearchQuery),
    [listaOperacoesObj, operacaoSearchQuery]
  );

  const filteredSegundoProcOps = useMemo(
    () =>
      filterSegundoProcessoOps(
        listaOperacoesObj,
        activeSessionTipoMaquina,
        segundoProcSearchOperacao
      ),
    [listaOperacoesObj, activeSessionTipoMaquina, segundoProcSearchOperacao]
  );

  return {
    listaOperadoras,
    carregarOperadoras,
    folderTree,
    rootCategories,
    diversosSubfolders,
    searchedOperations,
    filteredSegundoProcOps,
  };
}
