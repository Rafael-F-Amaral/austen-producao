import { calcularMetricasProducao } from '../lib/calculoProducao';
import { isSessaoDeHoje } from '../lib/dateUtils';
import type {
  ApontamentoProducaoRow,
  CronogramaPausaRow,
  MaquinaDbRow,
  SessaoTrabalhoRow,
} from '../types/database';
import type { Maquina } from '../types/supervisao';

export type MachineEffectiveStatus =
  | 'produzindo'
  | 'pausada'
  | 'esperando_finalizacao'
  | 'manutencao'
  | 'offline';

export interface TelemetryCounts {
  prod: number;
  pau: number;
  man: number;
  off: number;
}

export function getNumericValue(val: unknown): number {
  if (typeof val === 'number') return val;
  if (!val) return 999;
  const match = String(val).match(/\d+/);
  return match ? parseInt(match[0], 10) : 999;
}

function isWithinInterval(cTimeString: string, start?: string | null, end?: string | null): boolean {
  if (!start || !end) return false;
  return cTimeString >= start && cTimeString <= end;
}

export function getMachineCurrentStatus(
  machine: Pick<Maquina, 'status' | 'operadora'>,
  currentTime: Date,
  cronogramaPausas: ReadonlyArray<CronogramaPausaRow>
): { status: MachineEffectiveStatus; label: string } {
  const overrideStatus: MachineEffectiveStatus = machine.status;

  if (overrideStatus === 'produzindo' || overrideStatus === 'pausada') {
    const cTimeString = `${String(currentTime.getHours()).padStart(2, '0')}:${String(
      currentTime.getMinutes()
    ).padStart(2, '0')}:${String(currentTime.getSeconds()).padStart(2, '0')}`;

    if (cTimeString >= '17:00:00') {
      return { status: 'esperando_finalizacao', label: 'FINALIZAÇÃO' };
    }

    const opPausas = cronogramaPausas.find(
      (p) =>
        p.operadora_nome &&
        machine.operadora &&
        p.operadora_nome.trim().toUpperCase() === machine.operadora.trim().toUpperCase()
    );

    if (opPausas) {
      if (
        isWithinInterval(cTimeString, opPausas.cafe_manha_inicio, opPausas.cafe_manha_fim) ||
        isWithinInterval(cTimeString, opPausas.cafe_tarde_inicio, opPausas.cafe_tarde_fim)
      ) {
        return { status: 'pausada', label: 'PAUSA P/ CAFÉ' };
      }
      if (isWithinInterval(cTimeString, opPausas.almoco_inicio, opPausas.almoco_fim)) {
        return { status: 'pausada', label: 'PAUSA P/ ALMOÇO' };
      }
    }
  }

  if (overrideStatus === 'produzindo') return { status: 'produzindo', label: 'PRODUZINDO' };
  if (overrideStatus === 'pausada') return { status: 'pausada', label: 'PAUSADA' };
  if (overrideStatus === 'manutencao') return { status: 'manutencao', label: 'MANUTENÇÃO' };
  return { status: 'offline', label: 'DESLIGADA' };
}

export function ordenarMaquinasPorStatusENumero(
  machines: ReadonlyArray<Maquina>,
  currentTime: Date,
  cronogramaPausas: ReadonlyArray<CronogramaPausaRow>
): Maquina[] {
  const getStatusPriority = (status: MachineEffectiveStatus): number => {
    if (status === 'produzindo') return 3;
    if (status === 'pausada' || status === 'esperando_finalizacao') return 2;
    if (status === 'manutencao') return 1;
    return 0;
  };

  return [...machines].sort((a, b) => {
    const priorityA = getStatusPriority(
      getMachineCurrentStatus(a, currentTime, cronogramaPausas).status
    );
    const priorityB = getStatusPriority(
      getMachineCurrentStatus(b, currentTime, cronogramaPausas).status
    );
    if (priorityA !== priorityB) {
      return priorityB - priorityA;
    }
    return getNumericValue(a.numero) - getNumericValue(b.numero);
  });
}

export function calcularTelemetryCounts(
  machines: ReadonlyArray<Maquina>,
  currentTime: Date,
  cronogramaPausas: ReadonlyArray<CronogramaPausaRow>
): TelemetryCounts {
  let prod = 0;
  let pau = 0;
  let man = 0;
  let off = 0;

  machines.forEach((m) => {
    const { status } = getMachineCurrentStatus(m, currentTime, cronogramaPausas);
    if (status === 'produzindo') prod++;
    else if (status === 'pausada' || status === 'esperando_finalizacao') pau++;
    else if (status === 'manutencao') man++;
    else off++;
  });

  return { prod, pau, man, off };
}

export function montarMaquinasComSessoes(
  baseData: ReadonlyArray<MaquinaDbRow>,
  sessoesData: ReadonlyArray<SessaoTrabalhoRow>,
  registrosData: ReadonlyArray<ApontamentoProducaoRow>
): Maquina[] {
  const sessoesMap = new Map<string, SessaoTrabalhoRow>();
  sessoesData.forEach((row) => {
    if (!isSessaoDeHoje(row)) return;
    const num = String(row.num_maquina || '').trim().toUpperCase();
    if (num) {
      sessoesMap.set(num, row);
    }
  });

  const machineRecordsMap = new Map<string, ApontamentoProducaoRow[]>();
  registrosData.forEach((row) => {
    const num = String(row.num_maquina || '').trim().toUpperCase();
    if (num) {
      const list = machineRecordsMap.get(num) || [];
      list.push(row);
      machineRecordsMap.set(num, list);
    }
  });

  const parsedRows: Maquina[] = baseData.map((baseRow) => {
    const numero = String(baseRow.num_maquina ?? '').trim().toUpperCase();
    const activeSessao = sessoesMap.get(numero);
    const status = activeSessao ? 'produzindo' : 'offline';
    const mRecords = machineRecordsMap.get(numero) || [];
    const mMetrics = calcularMetricasProducao(mRecords, 1200);

    return {
      id: numero,
      numero,
      operadora: activeSessao
        ? String(activeSessao.operadora_nome || '').toUpperCase().trim()
        : '',
      processo: activeSessao
        ? String(activeSessao.operacao_nome || '').toUpperCase().trim()
        : 'CADÊNCIA',
      status,
      ultima_atualizacao: activeSessao?.created_at || new Date().toISOString(),
      eficiencia: mMetrics.produtividade,
      pecas_produzidas: mMetrics.prodConforme,
      prod_conforme: mMetrics.prodConforme,
      total_contado: mMetrics.totalContado,
      refugo: mMetrics.refugo,
      retrabalho_proprio: mMetrics.retrabalhoProprio,
      retrabalho_terceiro: mMetrics.retrabalhoTerceiro,
    };
  });

  return parsedRows.sort((a, b) => getNumericValue(a.numero) - getNumericValue(b.numero));
}
