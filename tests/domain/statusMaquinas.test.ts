import { describe, it, expect } from 'vitest';
import {
  getNumericValue,
  getMachineCurrentStatus,
  ordenarMaquinasPorStatusENumero,
  calcularTelemetryCounts,
  montarMaquinasComSessoes,
} from '../../src/domain/statusMaquinas';
import { getLocalTodayIso } from '../../src/lib/dateUtils';
import type {
  ApontamentoProducaoRow,
  CronogramaPausaRow,
  MaquinaDbRow,
  SessaoTrabalhoRow,
} from '../../src/types/database';
import type { Maquina } from '../../src/types/supervisao';

function makeMaquina(overrides: Partial<Maquina>): Maquina {
  return {
    id: '1',
    numero: '01',
    operadora: '-',
    processo: 'Livre',
    status: 'offline',
    ultima_atualizacao: '2026-04-10T10:00:00.000Z',
    eficiencia: 0,
    pecas_produzidas: 0,
    ...overrides,
  };
}

describe('statusMaquinas domain', () => {
  const pausas: CronogramaPausaRow[] = [
    {
      operadora_nome: 'MARIA',
      cafe_manha_inicio: '09:00:00',
      cafe_manha_fim: '09:15:00',
      almoco_inicio: '11:30:00',
      almoco_fim: '12:30:00',
      cafe_tarde_inicio: '15:00:00',
      cafe_tarde_fim: '15:15:00',
    },
  ];

  it('extracts numeric values and overrides machine status for breaks and 17:00 shift end', () => {
    expect(getNumericValue('M-12')).toBe(12);
    expect(getNumericValue('SEM NUMERO')).toBe(999);

    expect(
      getMachineCurrentStatus(
        { status: 'produzindo', operadora: 'Maria' },
        new Date('2026-04-10T09:05:00'),
        pausas
      )
    ).toEqual({ status: 'pausada', label: 'PAUSA P/ CAFÉ' });

    expect(
      getMachineCurrentStatus(
        { status: 'produzindo', operadora: 'Maria' },
        new Date('2026-04-10T12:00:00'),
        pausas
      )
    ).toEqual({ status: 'pausada', label: 'PAUSA P/ ALMOÇO' });

    expect(
      getMachineCurrentStatus(
        { status: 'produzindo', operadora: 'Maria' },
        new Date('2026-04-10T17:00:00'),
        pausas
      )
    ).toEqual({ status: 'esperando_finalizacao', label: 'FINALIZAÇÃO' });
  });

  it('sorts machines by operational priority then machine number and computes telemetry counts', () => {
    const machines: Maquina[] = [
      makeMaquina({ id: '1', numero: '10', status: 'offline' }),
      makeMaquina({ id: '2', numero: '05', status: 'produzindo', operadora: 'Patrícia', pecas_produzidas: 50 }),
      makeMaquina({ id: '3', numero: '02', status: 'produzindo', operadora: 'Eduardo', pecas_produzidas: 30 }),
      makeMaquina({ id: '4', numero: '03', status: 'manutencao' }),
    ];

    const time = new Date('2026-04-10T10:00:00');
    const sorted = ordenarMaquinasPorStatusENumero(machines, time, pausas);
    expect(sorted.map((m) => m.numero)).toEqual(['02', '05', '03', '10']);

    expect(calcularTelemetryCounts(machines, time, pausas)).toEqual({
      prod: 2,
      pau: 0,
      man: 1,
      off: 1,
    });
  });

  it('merges machine base catalog with today active sessions and production totals', () => {
    const today = getLocalTodayIso();
    const baseData: MaquinaDbRow[] = [
      { id: 'm1', num_maquina: '01', tipo_maquina: 'Prensa', status: 'offline' },
      { id: 'm2', num_maquina: '02', tipo_maquina: 'Torno', status: 'offline' },
    ];
    const sessoesData: SessaoTrabalhoRow[] = [
      {
        id: 's1',
        num_maquina: '01',
        operadora_nome: 'Carla',
        operacao_nome: 'PRENSA A',
        lote: 'LOTE-1',
        lado: 'Único',
        tipo_maquina: 'Prensa',
        horario_inicio: '08:00:00',
        data: today,
      },
    ];
    const registrosData: ApontamentoProducaoRow[] = [
      {
        id: 'r1',
        data: today,
        num_maquina: '01',
        operadora_nome: 'Carla',
        operacao_nome: 'PRENSA A',
        tipo_maquina: 'Prensa',
        lote: 'LOTE-1',
        lado: 'Único',
        horario_inicio: '08:00:00',
        horario_termino: '09:00:00',
        producao_conforme: 120,
        retrabalho_proprio: 5,
        retrabalho_terceiro: 0,
        refugo: 5,
        motivo_ocorrencia: null,
        observacao: null,
        user_id: null,
        apontadora_nome: 'Patrícia',
        status: 'validado',
        created_at: `${today}T09:00:00.000Z`,
      },
    ];

    const merged = montarMaquinasComSessoes(baseData, sessoesData, registrosData);
    expect(merged).toHaveLength(2);
    expect(merged[0].status).toBe('produzindo');
    expect(merged[0].operadora).toBe('CARLA');
    expect(merged[0].pecas_produzidas).toBe(110); // 120 - 5 - 5
    expect(merged[1].status).toBe('offline');
  });
});
