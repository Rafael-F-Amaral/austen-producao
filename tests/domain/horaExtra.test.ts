import { describe, expect, it } from 'vitest';
import { calcularHoraExtraAutomatica, isFeriadoNacional } from '../../src/domain/horaExtra';

describe('horaExtra', () => {
  it('identifica feriados nacionais padrão', () => {
    expect(isFeriadoNacional('2026-01-01')).toBe(true);
    expect(isFeriadoNacional('2026-12-25')).toBe(true);
    expect(isFeriadoNacional('2026-06-15')).toBe(false);
  });

  it('retorna "s" para sábados e domingos independentemente do horário', () => {
    expect(calcularHoraExtraAutomatica('2026-11-21', '08:00:00')).toBe('s'); // sábado
    expect(calcularHoraExtraAutomatica('2026-11-22', '10:00:00')).toBe('s'); // domingo
  });

  it('retorna "s" para feriados nacionais comuns (ex: 25/12, 01/05)', () => {
    expect(calcularHoraExtraAutomatica('2026-12-25', '09:00:00')).toBe('s');
    expect(calcularHoraExtraAutomatica('2026-05-01', '14:00:00')).toBe('s');
  });

  it('trata 20/11 como dia útil compensatório (n até 17:00, s após 17:00)', () => {
    expect(calcularHoraExtraAutomatica('2026-11-20', '07:00:00')).toBe('n');
    expect(calcularHoraExtraAutomatica('2026-11-20', '17:00:00')).toBe('n');
    expect(calcularHoraExtraAutomatica('2026-11-20', '17:00:01')).toBe('s');
  });

  it('aplica corte de 17:00:00 em dias úteis normais (Seg-Sex)', () => {
    expect(calcularHoraExtraAutomatica('2026-11-24', '16:59:59')).toBe('n');
    expect(calcularHoraExtraAutomatica('2026-11-24', '17:00:00')).toBe('n');
    expect(calcularHoraExtraAutomatica('2026-11-24', '17:05:00')).toBe('s');
  });
});
