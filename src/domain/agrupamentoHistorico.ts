import { extrairNomeApontadora, resolveApontadoraNome } from '../lib/auth';
import { getLocalTodayIso, normalizeDate } from '../lib/dateUtils';
import { igualSemAcento } from '../lib/stringUtils';
import type { Apontamento } from '../types/supervisao';

export interface ProcessoSubGroup {
  processo: string;
  tipo_maquina?: string;
  totalPecas: number;
  totalRefugo: number;
  totalRetrabalhoProprio: number;
  totalRetrabalhoTerceiro: number;
  totalRegistros: number;
  hasActive: boolean;
  latestTimestampMs: number;
  itens: Apontamento[];
}

export interface AccordionGroup {
  key: string;
  operadora: string;
  maquina: string;
  apontadoraNome: string;
  totalPecas: number;
  totalRefugo: number;
  totalRetrabalhoProprio: number;
  totalRetrabalhoTerceiro: number;
  totalTotal: number;
  totalRegistros: number;
  hasActive: boolean;
  latestTimestampMs: number;
  itens: Apontamento[];
  processos: ProcessoSubGroup[];
}

export type RawHistoricoInput = Partial<Apontamento> & {
  id: string;
  colaboradora?: string;
};

export function normalizeHistoricoApontamento(item: RawHistoricoInput): Apontamento {
  const conf = Number(
    item.producao_conforme !== undefined ? item.producao_conforme : item.quantidade || 0
  );
  return {
    ...item,
    id: String(item.id),
    operadora: item.operadora || item.operadora_nome || item.colaboradora || 'Desconhecida',
    maquina: item.maquina || item.num_maquina || 'S/M',
    processo: item.processo || item.operacao_nome || 'PROCESSO NÃO DEFINIDO',
    quantidade: conf,
    producao_conforme: conf,
    refugo: Number(item.refugo || 0),
    retrabalho_proprio: Number(item.retrabalho_proprio || 0),
    retrabalho_terceiro: Number(item.retrabalho_terceiro || 0),
    data: normalizeDate(item.data || item.created_at || item.timestamp) || getLocalTodayIso(),
    timestamp:
      item.timestamp || item.horario_termino || item.horario_inicio || item.created_at || '',
    horario_inicio: item.horario_inicio || '',
    horario_termino: item.horario_termino || '',
    apontadora: item.apontadora || item.apontadora_nome || '',
    apontadora_nome: item.apontadora_nome || item.apontadora || '',
    status: item.status || 'validado',
  };
}

export function getSortableTimeMs(
  apt: Apontamento,
  filtroData: string,
  hojeIso: string
): number {
  const rawTs = apt.timestamp || apt.created_at || '';
  if (rawTs && rawTs.includes('T')) {
    const parsed = new Date(rawTs).getTime();
    if (!isNaN(parsed)) {
      return apt.status === 'ativa' ? parsed + 100000 : parsed;
    }
  }

  const horaStr = apt.timestamp || apt.horario_termino || apt.horario_inicio || '';
  const dateStr = apt.data || apt.created_at?.split('T')[0] || filtroData || hojeIso;

  if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(horaStr)) {
    const [h, m, s] = horaStr.split(':');
    const d = new Date(
      `${dateStr}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s || '00').padStart(2, '0')}`
    );
    const t = d.getTime();
    if (!isNaN(t)) {
      return apt.status === 'ativa' ? t + 100000 : t;
    }
  }

  const numId = Number(apt.id);
  if (!isNaN(numId) && numId > 0) return numId;

  return 0;
}

export function formatTimeOnly(timestamp: string): string {
  if (!timestamp) return '--:--';
  try {
    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(timestamp)) {
      return timestamp.substring(0, 5);
    }
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    const timeMatch = timestamp.match(/\b\d{1,2}:\d{2}\b/);
    if (timeMatch) return timeMatch[0];
    return timestamp;
  } catch (err) {
    console.warn('[agrupamentoHistorico] Erro ao formatar horário:', err);
    return timestamp;
  }
}

export function agruparHistoricoAccordion(
  filteredApontamentos: ReadonlyArray<Apontamento>,
  filtroData: string,
  hojeIso: string
): AccordionGroup[] {
  const map = new Map<string, AccordionGroup>();

  filteredApontamentos.forEach((apt) => {
    const op = (apt.operadora || '').trim() || 'Desconhecida';
    const maq = (apt.maquina || '').trim() || 'S/M';
    const key = `${op}_${maq}`;
    const nomeApt =
      resolveApontadoraNome(apt) || extrairNomeApontadora(apt.apontadora) || 'Apontadora';
    const aptTimeMs = getSortableTimeMs(apt, filtroData, hojeIso);

    if (!map.has(key)) {
      map.set(key, {
        key,
        operadora: op,
        maquina: maq,
        apontadoraNome: nomeApt,
        totalPecas: 0,
        totalRefugo: 0,
        totalRetrabalhoProprio: 0,
        totalRetrabalhoTerceiro: 0,
        totalTotal: 0,
        totalRegistros: 0,
        hasActive: false,
        latestTimestampMs: aptTimeMs,
        itens: [],
        processos: [],
      });
    }

    const grp = map.get(key)!;
    const conf = Number(
      apt.producao_conforme !== undefined ? apt.producao_conforme : apt.quantidade || 0
    );
    const ref = Number(apt.refugo || 0);
    const rePr = Number(apt.retrabalho_proprio || 0);
    const reTe = Number(apt.retrabalho_terceiro || 0);

    if (apt.status !== 'ativa') {
      grp.totalPecas += conf;
      grp.totalRefugo += ref;
      grp.totalRetrabalhoProprio += rePr;
      grp.totalRetrabalhoTerceiro += reTe;
      grp.totalTotal += conf + ref + rePr + reTe;
    }

    grp.totalRegistros += 1;
    if (aptTimeMs > grp.latestTimestampMs) {
      grp.latestTimestampMs = aptTimeMs;
    }
    if (apt.status === 'ativa') {
      grp.hasActive = true;
      if (nomeApt && nomeApt !== 'Apontadora') {
        grp.apontadoraNome = nomeApt;
      }
    }
    grp.itens.push(apt);
  });

  const groups = Array.from(map.values());

  groups.forEach((grp) => {
    grp.itens.sort(
      (a, b) => getSortableTimeMs(b, filtroData, hojeIso) - getSortableTimeMs(a, filtroData, hojeIso)
    );

    const procMap = new Map<string, ProcessoSubGroup>();

    grp.itens.forEach((apt) => {
      const procNome = (apt.processo || '').trim() || 'PROCESSO NÃO DEFINIDO';
      const aptTimeMs = getSortableTimeMs(apt, filtroData, hojeIso);
      const conf = Number(
        apt.producao_conforme !== undefined ? apt.producao_conforme : apt.quantidade || 0
      );
      const ref = Number(apt.refugo || 0);
      const rePr = Number(apt.retrabalho_proprio || 0);
      const reTe = Number(apt.retrabalho_terceiro || 0);

      if (!procMap.has(procNome)) {
        procMap.set(procNome, {
          processo: procNome,
          tipo_maquina: apt.tipo_maquina || '',
          totalPecas: 0,
          totalRefugo: 0,
          totalRetrabalhoProprio: 0,
          totalRetrabalhoTerceiro: 0,
          totalRegistros: 0,
          hasActive: false,
          latestTimestampMs: aptTimeMs,
          itens: [],
        });
      }

      const sub = procMap.get(procNome)!;
      if (apt.status !== 'ativa') {
        sub.totalPecas += conf;
        sub.totalRefugo += ref;
        sub.totalRetrabalhoProprio += rePr;
        sub.totalRetrabalhoTerceiro += reTe;
      }

      sub.totalRegistros += 1;
      if (aptTimeMs > sub.latestTimestampMs) {
        sub.latestTimestampMs = aptTimeMs;
      }
      if (apt.status === 'ativa') {
        sub.hasActive = true;
      }
      if (!sub.tipo_maquina && apt.tipo_maquina) {
        sub.tipo_maquina = apt.tipo_maquina;
      }

      sub.itens.push(apt);
    });

    const listaProcessos = Array.from(procMap.values());
    listaProcessos.sort((a, b) => {
      if (a.hasActive && !b.hasActive) return -1;
      if (!a.hasActive && b.hasActive) return 1;
      return b.latestTimestampMs - a.latestTimestampMs;
    });

    grp.processos = listaProcessos;
  });

  groups.sort((a, b) => b.latestTimestampMs - a.latestTimestampMs);

  return groups;
}

export function contarPorApontadora(
  apontamentos: ReadonlyArray<Apontamento>
): Map<string, number> {
  const counts = new Map<string, number>();
  apontamentos.forEach((apt) => {
    const n = (resolveApontadoraNome(apt) || extrairNomeApontadora(apt.apontadora) || '').toLowerCase();
    if (n) {
      counts.set(n, (counts.get(n) || 0) + 1);
    }
  });
  return counts;
}

export function contarPorData(apontamentos: ReadonlyArray<Apontamento>): Map<string, number> {
  const counts = new Map<string, number>();
  apontamentos.forEach((apt) => {
    const d = normalizeDate(apt.data || apt.timestamp);
    if (d) {
      counts.set(d, (counts.get(d) || 0) + 1);
    }
  });
  return counts;
}

export function extrairOperadorasEscaneadas(
  apontamentos: ReadonlyArray<Apontamento>
): Array<{ nome: string; count: number }> {
  const map = new Map<string, number>();
  apontamentos.forEach((apt) => {
    const op = (apt.operadora || '').trim();
    if (op && op !== 'Desconhecida') {
      map.set(op, (map.get(op) || 0) + 1);
    }
  });
  return Array.from(map.entries())
    .map(([nome, count]) => ({ nome, count }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export function extrairMaquinasEscaneadas(
  apontamentos: ReadonlyArray<Apontamento>
): Array<{ numero: string; count: number }> {
  const map = new Map<string, number>();
  apontamentos.forEach((apt) => {
    const maq = (apt.maquina || '').trim();
    if (maq && maq !== 'S/M') {
      map.set(maq, (map.get(maq) || 0) + 1);
    }
  });
  return Array.from(map.entries())
    .map(([numero, count]) => ({ numero, count }))
    .sort((a, b) => {
      const numA = parseInt(a.numero.replace(/\D/g, ''), 10) || 0;
      const numB = parseInt(b.numero.replace(/\D/g, ''), 10) || 0;
      return numA - numB || a.numero.localeCompare(b.numero, 'pt-BR');
    });
}

export function filtrarHistoricoApontamentos(
  apontadoraFilteredApontamentos: ReadonlyArray<Apontamento>,
  filtroOperadora: string,
  filtroMaquina: string
): Apontamento[] {
  return apontadoraFilteredApontamentos.filter((apt) => {
    if (filtroOperadora && !igualSemAcento(apt.operadora, filtroOperadora)) {
      return false;
    }
    if (filtroMaquina) {
      const maq = (apt.maquina || '').trim().toLowerCase();
      const fMaq = filtroMaquina.trim().toLowerCase();
      const numMaq = maq.replace(/\D/g, '');
      const numFiltro = fMaq.replace(/\D/g, '');
      const match = numMaq && numFiltro ? numMaq === numFiltro : maq === fMaq;
      if (!match) return false;
    }
    return true;
  });
}
