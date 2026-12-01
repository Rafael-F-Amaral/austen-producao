import { useCallback, useRef } from 'react';
import { safeGetStorage, safeSetStorage } from '../../lib/storage';
import { buscarUltimoApontamentoPorIdentificador } from '../../services/apontamentosService';
import type { ContagemRecenteInfo } from '../../types/scanner';

interface ContagemTimestampPayload {
  timestamp: number;
  horarioTermino: string;
}

const STORAGE_KEY = 'austen_ultimas_contagens';

export function useContagemRecente() {
  const ultimasContagensMemoria = useRef<Record<string, ContagemTimestampPayload>>({});

  const registrarFimDeContagem = useCallback(
    (numMaquina: string, horarioTermino: string, codigoCurto?: string) => {
      try {
        const rawMaq = String(numMaquina || '').trim().toUpperCase();
        const numLimpo = rawMaq.replace(/^MQ-?/i, '');
        const rawCurto = String(codigoCurto || '').trim().toUpperCase();
        const agora = Date.now();
        const horaTerm = (horarioTermino || '').slice(0, 5);
        const payload: ContagemTimestampPayload = { timestamp: agora, horarioTermino: horaTerm };

        if (rawMaq) {
          ultimasContagensMemoria.current[rawMaq] = payload;
          ultimasContagensMemoria.current[numLimpo] = payload;
          ultimasContagensMemoria.current[`MQ-${numLimpo}`] = payload;
        }
        if (rawCurto) {
          ultimasContagensMemoria.current[rawCurto] = payload;
        }

        for (const storage of [localStorage, sessionStorage]) {
          const mapa = safeGetStorage<Record<string, ContagemTimestampPayload>>(
            storage,
            STORAGE_KEY,
            {}
          );
          if (rawMaq) {
            mapa[rawMaq] = payload;
            mapa[numLimpo] = payload;
            mapa[`MQ-${numLimpo}`] = payload;
          }
          if (rawCurto) {
            mapa[rawCurto] = payload;
          }
          safeSetStorage(storage, STORAGE_KEY, mapa);
        }
      } catch (err) {
        console.warn('Erro ao salvar timestamp de contagem:', err);
      }
    },
    []
  );

  const verificarContagemRecente = useCallback(
    async (identificador: string): Promise<ContagemRecenteInfo> => {
      const raw = String(identificador || '').trim().toUpperCase();
      if (!raw) return { recente: false, segundos: 0 };
      const numLimpo = raw.replace(/^MQ-?/i, '');

      const memItem =
        ultimasContagensMemoria.current[raw] ||
        ultimasContagensMemoria.current[numLimpo] ||
        ultimasContagensMemoria.current[`MQ-${numLimpo}`];
      if (memItem && memItem.timestamp) {
        const diffMs = Date.now() - Number(memItem.timestamp);
        if (diffMs < 120000 && diffMs >= 0) {
          return {
            recente: true,
            segundos: Math.max(1, Math.round(diffMs / 1000)),
            horarioTermino: memItem.horarioTermino,
          };
        }
      }

      for (const storage of [localStorage, sessionStorage]) {
        const mapa = safeGetStorage<Record<string, ContagemTimestampPayload>>(
          storage,
          STORAGE_KEY,
          {}
        );
        const item = mapa[raw] || mapa[numLimpo] || mapa[`MQ-${numLimpo}`];
        if (item && item.timestamp) {
          const diffMs = Date.now() - Number(item.timestamp);
          if (diffMs < 120000 && diffMs >= 0) {
            return {
              recente: true,
              segundos: Math.max(1, Math.round(diffMs / 1000)),
              horarioTermino: item.horarioTermino,
            };
          }
        }
      }

      try {
        const ultimo = await buscarUltimoApontamentoPorIdentificador(raw);
        if (ultimo?.created_at) {
          const diffMs = Date.now() - new Date(ultimo.created_at).getTime();
          if (Math.abs(diffMs) < 120000) {
            return {
              recente: true,
              segundos: Math.max(1, Math.round(Math.abs(diffMs) / 1000)),
              horarioTermino: (ultimo.horario_termino || '').slice(0, 5),
            };
          }
        }
      } catch (errDb) {
        console.warn('Erro ao consultar apontamentos recentes no Supabase:', errDb);
      }

      return { recente: false, segundos: 0 };
    },
    []
  );

  return {
    registrarFimDeContagem,
    verificarContagemRecente,
  };
}
