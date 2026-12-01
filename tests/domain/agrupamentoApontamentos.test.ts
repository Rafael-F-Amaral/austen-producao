import { describe, it, expect } from 'vitest';
import {
  obterDataGrupo,
  sessionMatchesBlock,
  agruparApontamentosDoDia,
  filtrarBlocosApontamentos,
  extrairOpcoesOperadoras,
  extrairOpcoesMaquinas,
  calcularMetaAlvo,
  calcularEarliestStart,
} from '../../src/domain/agrupamentoApontamentos';
import type { ApontamentoProducaoRow, SessaoTrabalhoRow } from '../../src/types/database';

function makeApontamento(overrides: Partial<ApontamentoProducaoRow>): ApontamentoProducaoRow {
  return {
    id: 'ap-default',
    data: '2026-04-10',
    num_maquina: '01',
    operadora_nome: 'Operadora',
    operacao_nome: 'OPERACAO',
    tipo_maquina: 'Prensa',
    lote: 'L1',
    lado: 'Único',
    horario_inicio: '08:00:00',
    horario_termino: '09:00:00',
    producao_conforme: 0,
    retrabalho_proprio: 0,
    retrabalho_terceiro: 0,
    refugo: 0,
    motivo_ocorrencia: null,
    observacao: null,
    user_id: null,
    apontadora_nome: null,
    status: 'validado',
    created_at: '2026-04-10T09:00:00.000Z',
    ...overrides,
  };
}

function makeSessao(overrides: Partial<SessaoTrabalhoRow>): SessaoTrabalhoRow {
  return {
    id: 'sess-default',
    data: '2026-04-10',
    num_maquina: '01',
    operadora_nome: 'Operadora',
    operacao_nome: 'OPERACAO',
    lote: 'L1',
    lado: 'Único',
    tipo_maquina: 'Prensa',
    horario_inicio: '08:00:00',
    ...overrides,
  };
}

describe('agrupamentoApontamentos domain', () => {
  it('formats record date safely and handles missing dates', () => {
    expect(
      obterDataGrupo({
        data: '',
        data_producao: '2026-04-10',
        horario_termino: null,
        created_at: '',
      })
    ).toBe('10/04/2026');
    expect(
      obterDataGrupo({
        data: '',
        data_producao: null,
        horario_termino: null,
        created_at: '',
      })
    ).toBe('Sem Data');
  });

  it('groups production records and attaches matching active sessions only for today', () => {
    const registros: ApontamentoProducaoRow[] = [
      makeApontamento({
        id: 'ap-1',
        data: '2026-04-10',
        data_producao: '2026-04-10',
        num_maquina: '10',
        operacao_nome: 'PRENSA',
        operadora_nome: 'MARIA',
        producao_conforme: 100,
        retrabalho_proprio: 5,
        retrabalho_terceiro: 2,
        refugo: 3,
      }),
      makeApontamento({
        id: 'ap-2',
        data: '2026-04-10',
        data_producao: '2026-04-10',
        num_maquina: '10',
        operacao_nome: 'PRENSA',
        operadora_nome: 'Maria',
        producao_conforme: 50,
        horario_inicio: '09:00:00',
        horario_termino: '10:00:00',
      }),
    ];

    const activeSessions: SessaoTrabalhoRow[] = [
      makeSessao({
        id: 'sess-1',
        data: '2026-04-10',
        num_maquina: '10',
        operadora_nome: 'Maria',
        operacao_nome: 'PRENSA',
        horario_inicio: '10:00:00',
      }),
    ];

    const blocks = agruparApontamentosDoDia(registros, activeSessions, '10/04/2026', 'u1', 'Patrícia');
    expect(blocks).toHaveLength(1);
    expect(blocks[0].somaTotalContado).toBe(150);
    expect(blocks[0].somaProdConforme).toBe(142);
    expect(blocks[0].somaRefugo).toBe(3);
    expect(blocks[0].somaRetrabalho).toBe(7);

    expect(sessionMatchesBlock(activeSessions[0], blocks[0], '10/04/2026')).toBe(true);
    expect(sessionMatchesBlock(activeSessions[0], blocks[0], '11/04/2026')).toBe(false);
  });

  it('creates synthetic active block when an active session has no finished records yet', () => {
    const activeSessions: SessaoTrabalhoRow[] = [
      makeSessao({
        id: 'sess-only',
        data: '2026-04-10',
        num_maquina: '22',
        operadora_nome: 'Julia',
        operacao_nome: 'ACABAMENTO',
        horario_inicio: '07:30:00',
        lote: 'L9',
        lado: 'Direito',
        user_id: 'u-paula',
      }),
    ];

    const blocks = agruparApontamentosDoDia([], activeSessions, '10/04/2026', 'u-paula', 'Paula');
    expect(blocks).toHaveLength(1);
    expect(blocks[0].num_maquina).toBe('22');
    expect(blocks[0].colaboradora).toBe('Julia');
    expect(blocks[0].itens).toHaveLength(0);
    expect(blocks[0].apontadora).toBe('Paula');
  });

  it('filters blocks by operator (accent-insensitive) and machine, and computes meta/options', () => {
    const registros: ApontamentoProducaoRow[] = [
      makeApontamento({
        id: '1',
        data: '2026-04-10',
        num_maquina: '05',
        operadora_nome: 'Inês',
        operacao_nome: 'CORTE',
        producao_conforme: 80,
      }),
      makeApontamento({
        id: '2',
        data: '2026-04-10',
        num_maquina: '12',
        operadora_nome: 'Carla',
        operacao_nome: 'FURACAO',
        producao_conforme: 40,
      }),
    ];
    const blocks = agruparApontamentosDoDia(registros, [], '10/04/2026', null, '');

    expect(filtrarBlocosApontamentos(blocks, 'Ines', '')).toHaveLength(1);
    expect(filtrarBlocosApontamentos(blocks, '', '12')).toHaveLength(1);
    expect(extrairOpcoesOperadoras(registros, [], blocks)).toEqual(['CARLA', 'INÊS']);
    expect(extrairOpcoesMaquinas(registros, [], blocks)).toEqual(['MÁQUINA 05', 'MÁQUINA 12']);
    expect(calcularMetaAlvo(80)).toBe(1000);
    expect(calcularMetaAlvo(1000)).toBe(1200);
    expect(calcularMetaAlvo(1200)).toBe(1500);

    const earliest = calcularEarliestStart(
      [makeApontamento({ id: '1', horario_inicio: '08:15:00' })],
      undefined,
      '10/04/2026'
    );
    expect(earliest).not.toBeNull();
    expect(earliest?.getHours()).toBe(8);
    expect(earliest?.getMinutes()).toBe(15);
  });
});
