import { describe, it, expect } from 'vitest';
import {
  montarListaUnificadaLogs,
  filtrarListaLogs,
  formatarDataHoraBanco,
  gerarHtmlRelatorioPdf,
} from '../../src/domain/auditoriaLogs';
import type { ApontamentoProducaoRow, LogEditRow } from '../../src/types/database';

function makeApontamento(overrides: Partial<ApontamentoProducaoRow>): ApontamentoProducaoRow {
  return {
    id: 'ap-default',
    data: '2026-04-10',
    num_maquina: '01',
    operadora_nome: 'Maria',
    operacao_nome: 'CORTE',
    tipo_maquina: 'Prensa',
    lote: 'L1',
    lado: 'Único',
    horario_inicio: '08:00:00',
    horario_termino: '09:00:00',
    producao_conforme: 50,
    retrabalho_proprio: 0,
    retrabalho_terceiro: 0,
    refugo: 0,
    motivo_ocorrencia: null,
    observacao: null,
    user_id: null,
    apontadora_nome: 'Patrícia',
    status: 'validado',
    created_at: '2026-04-10T08:00:00.000Z',
    ...overrides,
  };
}

function makeLogEdit(overrides: Partial<LogEditRow>): LogEditRow {
  return {
    id: 'ed-default',
    data: '2026-04-10',
    hora: '10:00:00',
    usuario_login: 'supervisor',
    usuario_nome: 'Supervisor',
    prova_senha: 'ok',
    como_era: null,
    como_ficou: null,
    campos_alterados: null,
    registro_id: null,
    operadora_nome: null,
    operacao_nome: null,
    num_maquina: null,
    lote: null,
    data_producao: '2026-04-10',
    acao: 'UPDATE',
    created_at: '2026-04-10T10:00:00.000Z',
    ...overrides,
  };
}

describe('auditoriaLogs domain & PDF XSS safety', () => {
  it('merges pointing records with audit log_edit rows and flags orphan deletions & automatic entries', () => {
    const apontamentos: ApontamentoProducaoRow[] = [
      makeApontamento({
        id: 'ap-ok',
        created_at: '2026-04-10T08:00:00.000Z',
        updated_at: '2026-04-10T08:00:01.000Z',
      }),
      makeApontamento({
        id: 'ap-edited',
        num_maquina: '02',
        operadora_nome: 'Paula',
        operacao_nome: 'SOLDA',
        apontadora_nome: 'SYSTEM',
        producao_conforme: 20,
        observacao: 'Fechamento automático',
        created_at: '2026-04-10T09:00:00.000Z',
      }),
    ];

    const logEdits: LogEditRow[] = [
      makeLogEdit({
        id: 'ed-1',
        registro_id: 'ap-edited',
        acao: 'UPDATE',
      }),
      makeLogEdit({
        id: 'ed-del',
        registro_id: 'ap-deleted-id',
        acao: 'EXCLUSAO_APROVAR_PRODUCAO',
        num_maquina: '09',
        operadora_nome: 'Julia',
        operacao_nome: 'DOBRA',
        como_era: {
          num_maquina: '09',
          operadora_nome: 'Julia',
          operacao_nome: 'DOBRA',
          producao_conforme: 30,
        },
        created_at: '2026-04-10T11:00:00.000Z',
      }),
    ];

    const list = montarListaUnificadaLogs(apontamentos, logEdits);
    expect(list).toHaveLength(3);

    const okItem = list.find((item) => item.id === 'ap-ok');
    expect(okItem?.status_integridade).toBe('MANUAL_OK');

    const editedItem = list.find((item) => item.id === 'ap-edited');
    expect(editedItem?.status_integridade).toBe('ALTERADO_OU_NAO_MANUAL');
    expect(editedItem?.motivo_flag.length).toBeGreaterThanOrEqual(2);

    const deletedItem = list.find((item) => item.tipo_registro === 'EXCLUSAO_AUDITADA');
    expect(deletedItem).toBeDefined();
    expect(deletedItem?.num_maquina).toBe('09');

    const onlyManual = filtrarListaLogs(list, {
      filtroStatus: 'MANUAL_OK',
      filtroDataPeriodo: 'TODOS',
      dataEspecifica: '',
      filtroApontadora: 'TODAS',
      filtroMaquina: 'TODAS',
      filtroTexto: '',
    });
    expect(onlyManual).toHaveLength(1);
    expect(onlyManual[0].id).toBe('ap-ok');
  });

  it('formats database timestamps into pt-BR format safely', () => {
    expect(formatarDataHoraBanco('')).toBe('--');
    expect(formatarDataHoraBanco('2026-04-10T12:30:00.000Z')).toMatch(/\d{2}\/\d{2}\/\d{4}/);
  });

  it('escapes HTML and XSS payloads in gerarHtmlRelatorioPdf output', () => {
    const list = montarListaUnificadaLogs(
      [
        makeApontamento({
          id: 'xss-1',
          num_maquina: '<script>alert(1)</script>',
          operadora_nome: '<img src=x onerror=alert(2)>',
          operacao_nome: 'CORTE & "PRENSA"',
          apontadora_nome: "Patricia's <Terminal>",
          lote: '<b>L1</b>',
          lado: 'Único',
          horario_inicio: '08:00',
          horario_termino: '09:00',
          producao_conforme: 10,
          created_at: '2026-04-10T09:00:00.000Z',
        }),
      ],
      []
    );

    const html = gerarHtmlRelatorioPdf(list, {
      totalGeral: 1,
      totalManuais: 1,
      totalAlterados: 0,
      pctManual: 100,
    });

    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x onerror=alert(2)>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&lt;img src=x onerror=alert(2)&gt;');
    expect(html).toContain('CORTE &amp; &quot;PRENSA&quot;');
    expect(html).toContain('Patricia&#39;s &lt;Terminal&gt;');
  });
});
