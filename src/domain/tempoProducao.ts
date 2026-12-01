export function parseToDate(timeStr: string): Date {
  if (!timeStr) return new Date();
  if (timeStr.includes('T') || timeStr.includes('-')) {
    return new Date(timeStr);
  }
  const today = new Date().toISOString().split('T')[0];
  return new Date(`${today}T${timeStr}`);
}

export function formatarHora(isoStr: string): string {
  if (!isoStr) return '-';
  if (!isoStr.includes('T') && !isoStr.includes('-') && isoStr.includes(':')) {
    return isoStr.slice(0, 5);
  }
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) {
      if (isoStr.includes(':')) return isoStr.slice(0, 5);
      return '-';
    }
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch (err) {
    console.warn('[tempoProducao] Erro ao formatar hora:', err);
    if (isoStr.includes(':')) return isoStr.slice(0, 5);
    return '-';
  }
}

export function formatToTimeString(val: string): string {
  if (!val) return '';
  if (val.includes('T') || val.includes('-')) {
    try {
      return new Date(val).toTimeString().split(' ')[0];
    } catch (err) {
      console.warn('[tempoProducao] Erro ao converter timestamp para HH:MM:SS:', err);
      return val;
    }
  }
  return val;
}

export function calcularDuracao(inicio: string, fim: string): string {
  if (!inicio || !fim) return '';
  try {
    const dateInicio = parseToDate(inicio);
    const dateFim = parseToDate(fim);
    const diffMs = dateFim.getTime() - dateInicio.getTime();
    const diffMin = Math.round(diffMs / 60000);
    if (diffMin < 0) return '0 min';
    if (diffMin < 60) return `${diffMin} min`;
    const hrs = Math.floor(diffMin / 60);
    const mins = diffMin % 60;
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  } catch (err) {
    console.warn('[tempoProducao] Erro ao calcular duração:', err);
    return '';
  }
}

export function timeToMinutes(val: string): number {
  if (!val) return 0;
  let str = val;
  if (str.includes('T')) {
    str = str.split('T')[1].split('.')[0];
  }
  const parts = str.split(':');
  const h = parseInt(parts[0] || '0', 10);
  const m = parseInt(parts[1] || '0', 10);
  return h * 60 + m;
}

export function minutesToTimeString(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseTimeToDateToday(timeStr: string, regData?: string | null): Date | null {
  if (!timeStr) return null;
  let baseDateStr = regData || new Date().toISOString().split('T')[0];
  if (baseDateStr.includes('/')) {
    const parts = baseDateStr.split('/');
    if (parts.length === 3) {
      baseDateStr = `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
  }

  let timeOnly = timeStr;
  if (timeOnly.includes('T')) {
    timeOnly = timeOnly.split('T')[1].split('.')[0].replace('Z', '');
  }
  const partsTime = timeOnly.split(':');
  if (partsTime.length >= 2) {
    const hh = partsTime[0].padStart(2, '0');
    const mm = partsTime[1].padStart(2, '0');
    const ss = partsTime[2] ? partsTime[2].padStart(2, '0') : '00';
    return new Date(`${baseDateStr}T${hh}:${mm}:${ss}`);
  }
  return new Date(`${baseDateStr}T${timeStr}`);
}

export function formatProductionTime(ms: number): string {
  if (!ms || ms <= 0) return '00:00:00';
  const totalSecs = Math.floor(ms / 1000);
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  return [
    h.toString().padStart(2, '0'),
    m.toString().padStart(2, '0'),
    s.toString().padStart(2, '0'),
  ].join(':');
}

export function getRegistroProductionTimeMs(
  inicio: string,
  termino: string,
  regData?: string | null
): number {
  if (!inicio || !termino) return 0;
  try {
    const dInicio = parseTimeToDateToday(inicio, regData);
    let dTermino = parseTimeToDateToday(termino, regData);
    if (!dInicio || !dTermino) return 0;

    let baseDateStr = regData || new Date().toISOString().split('T')[0];
    if (baseDateStr.includes('/')) {
      const parts = baseDateStr.split('/');
      if (parts.length === 3) {
        baseDateStr = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    const d17h = new Date(`${baseDateStr}T17:00:00`);
    if (dTermino > d17h) {
      dTermino = d17h;
    }

    let diffMs = dTermino.getTime() - dInicio.getTime();
    if (diffMs < 0) return 0;

    const dAlmocoInicio = new Date(`${baseDateStr}T12:00:00`);
    const dAlmocoFim = new Date(`${baseDateStr}T13:20:00`);

    if (dInicio <= dAlmocoInicio && dTermino >= dAlmocoFim) {
      diffMs -= 80 * 60 * 1000;
    } else if (dInicio < dAlmocoFim && dTermino > dAlmocoInicio) {
      const overlapStart = Math.max(dInicio.getTime(), dAlmocoInicio.getTime());
      const overlapEnd = Math.min(dTermino.getTime(), dAlmocoFim.getTime());
      if (overlapEnd > overlapStart) {
        diffMs -= overlapEnd - overlapStart;
      }
    }
    return Math.max(0, diffMs);
  } catch (err) {
    console.warn('[tempoProducao] Erro ao calcular tempo de produção:', err);
    return 0;
  }
}

export function getRegistroProductionTime(
  inicio: string,
  termino: string,
  regData?: string | null
): string {
  if (!inicio || !termino) return '';
  const diffMs = getRegistroProductionTimeMs(inicio, termino, regData);
  if (diffMs <= 0) return '0h 0m';
  const diffMin = Math.round(diffMs / 60000);
  const hrs = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return `${hrs}h ${mins}m`;
}

export function formatarHorario24h(valor: string, valorAnterior: string = ''): string {
  const numeros = valor.replace(/\D/g, '').slice(0, 4);
  if (!numeros) return '';

  if (valorAnterior.endsWith(':') && valor.length === valorAnterior.length - 1) {
    return numeros.slice(0, 1);
  }

  if (numeros.length === 1) {
    const primeiroDigito = parseInt(numeros[0], 10);
    if (primeiroDigito > 2) return `0${primeiroDigito}:`;
    return numeros;
  }

  if (numeros.length === 2) {
    let numH = parseInt(numeros.slice(0, 2), 10);
    if (numH > 23) numH = 23;
    const h = String(numH).padStart(2, '0');
    if (valor.length >= valorAnterior.length) return `${h}:`;
    return h;
  }

  let numH = parseInt(numeros.slice(0, 2), 10);
  if (numH > 23) numH = 23;
  const h = String(numH).padStart(2, '0');

  const parteMin = numeros.slice(2, 4);
  let m = '';
  if (parteMin.length === 1) {
    m = parteMin;
  } else {
    let numM = parseInt(parteMin, 10);
    if (numM > 59) numM = 59;
    m = String(numM).padStart(2, '0');
  }

  return `${h}:${m}`;
}

export function ajustarHorarioMinutos(horarioAtual: string, delta: number): string {
  const [hStr, mStr] = (horarioAtual || '17:00').split(':');
  let h = parseInt(hStr || '17', 10);
  let m = parseInt(mStr || '00', 10);
  if (isNaN(h)) h = 17;
  if (isNaN(m)) m = 0;

  let totalMin = h * 60 + m + delta;
  if (totalMin < 0) totalMin = 24 * 60 + (totalMin % (24 * 60));
  totalMin = totalMin % (24 * 60);

  const novoH = Math.floor(totalMin / 60)
    .toString()
    .padStart(2, '0');
  const novoM = (totalMin % 60).toString().padStart(2, '0');
  return `${novoH}:${novoM}`;
}
