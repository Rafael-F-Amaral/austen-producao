import { describe, expect, it } from 'vitest';
import {
  calcularParadaRefeicao,
  detectarPausasJaConcedidas,
} from '../../src/domain/paradaRefeicao';

describe('paradaRefeicao', () => {
  it('retorna 00:00:00 quando horários são inválidos ou invertidos', () => {
    expect(calcularParadaRefeicao('', '12:00:00')).toBe('00:00:00');
    expect(calcularParadaRefeicao('14:00:00', '12:00:00')).toBe('00:00:00');
  });

  it('concede 10 min de café da manhã, 60 min de almoço e 10 min de café da tarde separadamente', () => {
    expect(calcularParadaRefeicao('07:00:00', '10:00:00')).toBe('00:10:00');
    expect(calcularParadaRefeicao('10:00:00', '14:00:00')).toBe('01:00:00');
    expect(calcularParadaRefeicao('14:00:00', '16:00:00')).toBe('00:10:00');
    expect(calcularParadaRefeicao('13:30:00', '16:00:00')).toBe('01:10:00');
  });

  it('aplica override de 80 min para jornada integral (<= 08:00 até >= 16:30)', () => {
    expect(calcularParadaRefeicao('07:00:00', '17:00:00')).toBe('01:20:00');
    expect(calcularParadaRefeicao('08:00:00', '16:30:00')).toBe('01:20:00');
  });

  it('não duplica pausas já concedidas no dia', () => {
    expect(
      calcularParadaRefeicao('07:00:00', '14:00:00', null, {
        cafeManha: true,
        almoco: false,
      })
    ).toBe('01:00:00');

    expect(
      calcularParadaRefeicao('07:00:00', '14:00:00', null, {
        cafeManha: true,
        almoco: true,
      })
    ).toBe('00:00:00');
  });

  it('respeita cronograma personalizado de pausas da operadora', () => {
    const opPausas = {
      cafe_manha_inicio: '08:30:00',
      cafe_manha_fim: '08:40:00',
      almoco_inicio: '11:30:00',
      almoco_fim: '12:45:00',
      cafe_tarde_inicio: '15:30:00',
      cafe_tarde_fim: '15:40:00',
    };
    expect(calcularParadaRefeicao('11:00:00', '13:30:00', opPausas)).toBe('01:15:00');
  });

  it('detecta pausas já concedidas a partir dos registros anteriores do dia', () => {
    const flags = detectarPausasJaConcedidas([
      { horario_inicio: '07:00:00', horario_termino: '10:00:00', parada_refeicao: '00:10:00' },
      { horario_inicio: '10:00:00', horario_termino: '14:00:00', parada_refeicao: '01:00:00' },
    ]);
    expect(flags.cafeManha).toBe(true);
    expect(flags.almoco).toBe(true);
    expect(flags.cafeTarde).toBe(false);
  });
});
