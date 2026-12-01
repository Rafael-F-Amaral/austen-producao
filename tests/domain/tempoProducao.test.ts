import { describe, expect, it } from 'vitest';
import {
  ajustarHorarioMinutos,
  calcularDuracao,
  formatarHorario24h,
  formatProductionTime,
  getRegistroProductionTime,
  getRegistroProductionTimeMs,
  minutesToTimeString,
  timeToMinutes,
} from '../../src/domain/tempoProducao';

describe('tempoProducao', () => {
  it('converte horários para minutos e vice-versa', () => {
    expect(timeToMinutes('07:30:00')).toBe(450);
    expect(timeToMinutes('2026-11-26T13:15:00')).toBe(795);
    expect(minutesToTimeString(795)).toBe('13:15');
  });

  it('calcula tempo líquido com teto às 17:00:00 e desconto de almoço 12:00-13:20 (80 min)', () => {
    // 07:00 às 18:00 -> limitado a 17:00 (10h) - 80min almoço = 8h40 = 520 min
    const ms = getRegistroProductionTimeMs('07:00:00', '18:00:00', '2026-11-26');
    expect(ms).toBe(520 * 60 * 1000);
    expect(getRegistroProductionTime('07:00:00', '18:00:00', '2026-11-26')).toBe('8h 40m');
  });

  it('desconta sobreposição parcial com o intervalo 12:00-13:20', () => {
    // 11:00 às 12:30 -> 90min brutos - 30min sobreposição = 60min
    const ms = getRegistroProductionTimeMs('11:00:00', '12:30:00', '26/11/2026');
    expect(ms).toBe(60 * 60 * 1000);
  });

  it('retorna 0 quando início é posterior ao término', () => {
    expect(getRegistroProductionTimeMs('15:00:00', '14:00:00', '2026-11-26')).toBe(0);
    expect(getRegistroProductionTime('15:00:00', '14:00:00', '2026-11-26')).toBe('0h 0m');
  });

  it('formata ms em HH:MM:SS', () => {
    expect(formatProductionTime(0)).toBe('00:00:00');
    expect(formatProductionTime(3661 * 1000)).toBe('01:01:01');
  });

  it('formata entrada 24h e ajusta minutos com wrap-around', () => {
    expect(formatarHorario24h('3', '')).toBe('03:');
    expect(formatarHorario24h('29', '2')).toBe('23:');
    expect(formatarHorario24h('1275', '12:7')).toBe('12:59');
    expect(ajustarHorarioMinutos('00:10', -30)).toBe('23:40');
    expect(ajustarHorarioMinutos('23:45', 30)).toBe('00:15');
  });

  it('calcula duração legível entre dois horários', () => {
    expect(calcularDuracao('07:00:00', '07:45:00')).toBe('45 min');
    expect(calcularDuracao('07:00:00', '09:30:00')).toBe('2h 30m');
  });
});
