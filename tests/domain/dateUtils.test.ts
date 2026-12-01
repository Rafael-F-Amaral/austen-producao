import { describe, expect, it } from 'vitest';
import {
  formatarDataBr,
  formatarDataLabel,
  getLocalTodayIso,
  getSessaoLocalDateIso,
  isHoje,
  isSessaoDeHoje,
  normalizeDate,
} from '../../src/lib/dateUtils';

describe('dateUtils', () => {
  it('normaliza datas BR (DD/MM/AAAA e DD-MM-AAAA), ISO e rejeita horários puros', () => {
    expect(normalizeDate('05/10/2026')).toBe('2026-10-05');
    expect(normalizeDate('5/1/26')).toBe('2026-01-05');
    expect(normalizeDate('05-10-2026')).toBe('2026-10-05');
    expect(normalizeDate('2026-10-05T14:30:00Z')).toBe('2026-10-05');
    expect(normalizeDate('15:40:31')).toBe('');
  });

  it('formata estritamente para DD/MM/AAAA', () => {
    expect(formatarDataBr('2026-10-05')).toBe('05/10/2026');
    expect(formatarDataBr('05/10/2026')).toBe('05/10/2026');
  });

  it('valida isHoje e isSessaoDeHoje para o dia local corrente', () => {
    const hoje = getLocalTodayIso();
    expect(isHoje(hoje)).toBe(true);
    expect(isHoje('2020-01-01')).toBe(false);
    expect(isSessaoDeHoje({ data: hoje })).toBe(true);
    expect(isSessaoDeHoje({ data: '2020-01-01' })).toBe(false);
    expect(getSessaoLocalDateIso({ data: '05/10/2026' })).toBe('2026-10-05');
  });

  it('formata label de filtro de data corretamente', () => {
    const hoje = getLocalTodayIso();
    expect(formatarDataLabel('TODAS')).toBe('Todas as Datas');
    expect(formatarDataLabel(hoje)).toBe(`Hoje (${formatarDataBr(hoje)})`);
    expect(formatarDataLabel('2026-10-05')).toBe('05/10/2026');
  });
});
