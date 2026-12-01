export const FERIADOS_NACIONAIS: readonly string[] = [
  '01-01', // Confraternização Universal
  '04-21', // Tiradentes
  '05-01', // Dia do Trabalho
  '09-07', // Independência do Brasil
  '10-12', // Nossa Senhora Aparecida
  '11-02', // Finados
  '11-15', // Proclamação da República
  '12-25', // Natal
];

export function isFeriadoNacional(dataStr: string): boolean {
  const mmdd = dataStr.slice(5, 10);
  return FERIADOS_NACIONAIS.includes(mmdd);
}

/**
 * Regra automática de hora extra:
 * 1. Sábados e domingos: sempre 's'
 * 2. Feriados nacionais comuns: sempre 's'
 * 3. Feriado 20/Nov (compensação recesso fim de ano) e Seg-Sex:
 *    - Até 17:00:00 -> 'n'
 *    - Após 17:00:00 -> 's'
 */
export function calcularHoraExtraAutomatica(dataIso?: string, horario?: string): 's' | 'n' {
  const dataHojeStr = dataIso || new Date().toISOString().split('T')[0];
  const d = new Date(`${dataHojeStr}T12:00:00`);
  const diaSemana = d.getDay();

  if (diaSemana === 0 || diaSemana === 6) {
    return 's';
  }

  const is20Nov = dataHojeStr.slice(5, 10) === '11-20';
  if (!is20Nov && isFeriadoNacional(dataHojeStr)) {
    return 's';
  }

  if (horario) {
    const parts = horario.split(':');
    const hh = parseInt(parts[0] || '0', 10);
    const mm = parseInt(parts[1] || '0', 10);
    const ss = parseInt(parts[2] || '0', 10);
    const totalSegundos = hh * 3600 + mm * 60 + ss;
    const limiteSegundos = 17 * 3600;

    if (totalSegundos > limiteSegundos) {
      return 's';
    }
  }

  return 'n';
}
