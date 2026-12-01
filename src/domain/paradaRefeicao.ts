import type { CronogramaPausaRow } from '../types/database';
import type { PausasConcedidasHoje } from '../types/scanner';

function parseTimeToMinutes(timeStr: string | null | undefined): number {
  if (!timeStr) return 0;
  const parts = timeStr.split(':');
  const h = parseInt(parts[0] || '0', 10);
  const m = parseInt(parts[1] || '0', 10);
  return h * 60 + m;
}

export function calcularParadaRefeicao(
  inicioStr: string,
  terminoStr: string,
  opPausas?: CronogramaPausaRow | null,
  pausasJaConcedidasHoje?: PausasConcedidasHoje
): string {
  if (!inicioStr || !terminoStr) return '00:00:00';
  try {
    const start = parseTimeToMinutes(inicioStr);
    const end = parseTimeToMinutes(terminoStr);

    if (end <= start) return '00:00:00';

    const cafeManhaStart = parseTimeToMinutes(opPausas?.cafe_manha_inicio || '09:00:00');
    const cafeManhaEnd = parseTimeToMinutes(opPausas?.cafe_manha_fim || '09:10:00');

    const almocoStart = parseTimeToMinutes(opPausas?.almoco_inicio || '12:00:00');
    const almocoEnd = parseTimeToMinutes(opPausas?.almoco_fim || '13:00:00');

    const cafeTardeStart = parseTimeToMinutes(opPausas?.cafe_tarde_inicio || '15:00:00');
    const cafeTardeEnd = parseTimeToMinutes(opPausas?.cafe_tarde_fim || '15:10:00');

    let totalPauseMinutes = 0;

    const coversMorningCoffee =
      (start <= cafeManhaStart + 5 && end >= cafeManhaStart) ||
      (start >= cafeManhaStart && start <= cafeManhaEnd + 45);
    if (coversMorningCoffee && !pausasJaConcedidasHoje?.cafeManha) {
      totalPauseMinutes += 10;
    }

    const coversLunch =
      (start <= almocoStart + 30 && end >= almocoStart + 20) ||
      (start >= almocoStart && start <= almocoEnd + 45);
    if (coversLunch && !pausasJaConcedidasHoje?.almoco) {
      const almocoDur = Math.max(60, almocoEnd - almocoStart);
      totalPauseMinutes += almocoDur;
    }

    const coversAfternoonCoffee =
      start >= 13 * 60 &&
      ((start <= cafeTardeStart + 5 && end >= cafeTardeStart) ||
        (start >= cafeTardeStart && start <= cafeTardeEnd + 45));
    if (coversAfternoonCoffee && !pausasJaConcedidasHoje?.cafeTarde) {
      totalPauseMinutes += 10;
    }

    if (start <= 8 * 60 && end >= 16 * 60 + 30) {
      totalPauseMinutes = 80;
    }

    const h = Math.floor(totalPauseMinutes / 60);
    const m = totalPauseMinutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
  } catch (err) {
    console.error('[paradaRefeicao] Erro ao calcular parada refeição:', err);
    return '00:00:00';
  }
}

export interface RegistroPausaAnterior {
  horario_inicio?: string | null;
  horario_termino?: string | null;
  parada_refeicao?: string | null;
}

export function detectarPausasJaConcedidas(
  registrosHoje: ReadonlyArray<RegistroPausaAnterior>,
  opPausas?: CronogramaPausaRow | null
): PausasConcedidasHoje {
  const resultado: PausasConcedidasHoje = {
    cafeManha: false,
    almoco: false,
    cafeTarde: false,
  };

  if (!registrosHoje || registrosHoje.length === 0) return resultado;

  const cafeMIni = parseTimeToMinutes(opPausas?.cafe_manha_inicio || '09:00:00');
  const almocoIni = parseTimeToMinutes(opPausas?.almoco_inicio || '12:00:00');
  const cafeTIni = parseTimeToMinutes(opPausas?.cafe_tarde_inicio || '15:00:00');

  registrosHoje.forEach((r) => {
    const pMin = parseTimeToMinutes(r.parada_refeicao);
    if (pMin > 0) {
      const rStart = parseTimeToMinutes(r.horario_inicio);
      const rEnd = parseTimeToMinutes(r.horario_termino);
      if (rStart <= cafeMIni + 5 && rEnd >= cafeMIni) resultado.cafeManha = true;
      if (rStart <= almocoIni + 30 && rEnd >= almocoIni + 20) resultado.almoco = true;
      if (rStart >= 13 * 60 && rStart <= cafeTIni + 5 && rEnd >= cafeTIni) resultado.cafeTarde = true;
    }
  });

  return resultado;
}
