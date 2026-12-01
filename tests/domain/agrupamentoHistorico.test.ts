import { describe, it, expect } from 'vitest';
import {
  normalizeHistoricoApontamento,
  getSortableTimeMs,
  formatTimeOnly,
  agruparHistoricoAccordion,
  contarPorApontadora,
  contarPorData,
  extrairOperadorasEscaneadas,
  extrairMaquinasEscaneadas,
  filtrarHistoricoApontamentos,
} from '../../src/domain/agrupamentoHistorico';

describe('agrupamentoHistorico domain', () => {
  it('normalizes legacy and canonical pointing rows', () => {
    const normalized = normalizeHistoricoApontamento({
      id: 'row-1',
      colaboradora: 'Vanessa',
      num_maquina: '07',
      operacao_nome: 'DOBRA',
      quantidade: 45,
      data: '10/04/2026',
      horario_inicio: '08:00:00',
      horario_termino: '09:00:00',
      apontadora_nome: 'Bruna',
    });

    expect(normalized.operadora).toBe('Vanessa');
    expect(normalized.maquina).toBe('07');
    expect(normalized.processo).toBe('DOBRA');
    expect(normalized.producao_conforme).toBe(45);
    expect(normalized.data).toBe('2026-04-10');
    expect(normalized.status).toBe('validado');
  });

  it('formats time strings and sorts active sessions ahead of validated records', () => {
    expect(formatTimeOnly('2026-04-10T14:35:00')).toBe('14:35');
    expect(formatTimeOnly('08:15:20')).toBe('08:15');
    expect(formatTimeOnly('')).toBe('--:--');

    const active = normalizeHistoricoApontamento({
      id: 'a',
      data: '2026-04-10',
      timestamp: '09:00:00',
      status: 'ativa',
    });
    const done = normalizeHistoricoApontamento({
      id: 'b',
      data: '2026-04-10',
      timestamp: '09:00:00',
      status: 'validado',
    });

    expect(getSortableTimeMs(active, '2026-04-10', '2026-04-10')).toBeGreaterThan(
      getSortableTimeMs(done, '2026-04-10', '2026-04-10')
    );
  });

  it('builds O(N) counters, accordion groups, and multi-criteria filters', () => {
    const items = [
      normalizeHistoricoApontamento({
        id: '1',
        operadora_nome: 'Maria',
        num_maquina: '02',
        operacao_nome: 'SOLDA',
        producao_conforme: 60,
        refugo: 2,
        retrabalho_proprio: 1,
        retrabalho_terceiro: 0,
        apontadora_nome: 'Patrícia',
        data: '2026-04-10',
        horario_termino: '10:00:00',
      }),
      normalizeHistoricoApontamento({
        id: '2',
        operadora_nome: 'Maria',
        num_maquina: '02',
        operacao_nome: 'SOLDA',
        producao_conforme: 40,
        refugo: 0,
        retrabalho_proprio: 0,
        retrabalho_terceiro: 3,
        apontadora_nome: 'Patrícia',
        data: '2026-04-10',
        horario_termino: '11:00:00',
      }),
      normalizeHistoricoApontamento({
        id: '3',
        operadora_nome: 'Paula',
        num_maquina: '11',
        operacao_nome: 'PRENSA',
        producao_conforme: 20,
        apontadora_nome: 'Carla',
        data: '2026-04-09',
        horario_termino: '09:00:00',
      }),
    ];

    const byApontadora = contarPorApontadora(items);
    expect(byApontadora.get('patrícia')).toBe(2);
    expect(byApontadora.get('carla')).toBe(1);

    const byDate = contarPorData(items);
    expect(byDate.get('2026-04-10')).toBe(2);
    expect(byDate.get('2026-04-09')).toBe(1);

    expect(extrairOperadorasEscaneadas(items)).toEqual([
      { nome: 'Maria', count: 2 },
      { nome: 'Paula', count: 1 },
    ]);
    expect(extrairMaquinasEscaneadas(items)).toEqual([
      { numero: '02', count: 2 },
      { numero: '11', count: 1 },
    ]);

    const filtered = filtrarHistoricoApontamentos(items, 'MARIA', '02');
    expect(filtered).toHaveLength(2);

    const groups = agruparHistoricoAccordion(filtered, '2026-04-10', '2026-04-10');
    expect(groups).toHaveLength(1);
    expect(groups[0].totalPecas).toBe(100);
    expect(groups[0].totalRefugo).toBe(2);
    expect(groups[0].totalRetrabalhoProprio).toBe(1);
    expect(groups[0].totalRetrabalhoTerceiro).toBe(3);
    expect(groups[0].totalTotal).toBe(106);
    expect(groups[0].processos).toHaveLength(1);
  });
});
