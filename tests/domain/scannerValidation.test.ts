import { describe, it, expect } from 'vitest';
import {
  gerarCodigoManualCurto,
  sanitizeInput,
  getSafeErrorMessage,
  validarFormularioCenarioA,
  validarFormularioCenarioB,
  validarHorarioTerminoCenarioB,
} from '../../src/domain/scannerValidation';

describe('scannerValidation domain', () => {
  it('generates 6-char uppercase alphanumeric short codes and sanitizes text inputs', () => {
    const code = gerarCodigoManualCurto();
    expect(code).toMatch(/^[A-Z0-9]{6}$/);

    expect(sanitizeInput('  <script>Teste</script>  ', 15)).toBe('scriptTeste/scr');
    expect(sanitizeInput('', 10)).toBe('');
  });

  it('maps database/network errors to user-safe messages', () => {
    expect(getSafeErrorMessage(new Error('violates NOT NULL constraint'))).toContain('Campos obrigatórios');
    expect(getSafeErrorMessage(new Error('violates foreign key constraint'))).toContain('inexistente');
    expect(getSafeErrorMessage(new Error('duplicate key value'))).toContain('já existe');
    expect(getSafeErrorMessage(new Error('Failed to fetch'))).toContain('Erro de conexão');
    expect(getSafeErrorMessage('unknown error')).toContain('erro interno');
  });

  it('validates Scenario A form fields in exact business order', () => {
    expect(
      validarFormularioCenarioA({
        operadora: '',
        operacao: 'SOLDA',
        lote: 'L1',
        lado: 'Único',
        tipoMaquina: 'Prensa',
      })
    ).toContain('Nome da Operadora');

    expect(
      validarFormularioCenarioA({
        operadora: 'Maria',
        operacao: 'SOLDA',
        lote: 'L1',
        lado: '',
        tipoMaquina: 'Prensa',
      })
    ).toContain('Lado de Produção');

    expect(
      validarFormularioCenarioA({
        operadora: 'Maria',
        operacao: 'SOLDA',
        lote: 'L1',
        lado: 'Único',
        tipoMaquina: 'Prensa',
      })
    ).toBeNull();
  });

  it('validates Scenario B quantities and rejects refugo-only entries', () => {
    expect(
      validarFormularioCenarioB({
        lote: 'L1',
        lado: 'Direito',
        prodConforme: 0,
        retrabalhoProprio: 0,
        retrabalhoTerceiro: 0,
        refugo: 0,
      })
    ).toContain('Peças Conformes ou Retrabalho');

    expect(
      validarFormularioCenarioB({
        lote: 'L1',
        lado: 'Direito',
        prodConforme: 0,
        retrabalhoProprio: 0,
        retrabalhoTerceiro: 0,
        refugo: 5,
      })
    ).toContain('apenas refugo');

    expect(
      validarFormularioCenarioB({
        lote: 'L1',
        lado: 'Direito',
        prodConforme: 20,
        retrabalhoProprio: 0,
        retrabalhoTerceiro: 0,
        refugo: 2,
      })
    ).toBeNull();
  });

  it('blocks inverted Scenario B end times relative to session start or last DB pointing', () => {
    const beforeStart = validarHorarioTerminoCenarioB('08:30:00', '08:30', null, '05');
    expect(beforeStart.valido).toBe(false);
    expect(beforeStart.motivo).toBe('ANTES_INICIO_SESSAO');

    const beforeLastDb = validarHorarioTerminoCenarioB('08:00:00', '09:15', '09:30', '05');
    expect(beforeLastDb.valido).toBe(false);
    expect(beforeLastDb.motivo).toBe('ANTES_ULTIMO_APONTAMENTO');

    const valid = validarHorarioTerminoCenarioB('08:00:00', '10:00', '09:30', '05');
    expect(valid).toEqual({ valido: true });
  });
});
