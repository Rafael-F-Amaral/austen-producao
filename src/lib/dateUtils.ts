/**
 * Utilitários padronizados para tratamento e filtragem de datas locais (Brasil / Fuso Horário Local)
 * REGRA MANDATÓRIA: O DIA SEMPRE VEM PRIMEIRO (DD/MM/AAAA - ex: 05/10/2026).
 */

export interface SessaoLike {
  data?: string | null;
  created_at?: string | null;
  timestamp?: string | null;
}

export const getLocalTodayIso = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getLocalTodayBr = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${d}/${m}/${y}`;
};

export const normalizeDate = (dateVal: unknown): string => {
  if (!dateVal) return '';
  const str = String(dateVal).trim();
  if (!str) return '';

  // Se for apenas horário puro (ex: 15:40:31 ou 17:00), não é uma data válida
  if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(str)) {
    return '';
  }

  // 1. Padrão brasileiro com barras: DD/MM/AAAA ou D/M/AAAA (O DIA VEM PRIMEIRO!)
  const slashMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (slashMatch) {
    const d = slashMatch[1].padStart(2, '0');
    const m = slashMatch[2].padStart(2, '0');
    let y = slashMatch[3];
    if (y.length === 2) y = '20' + y;
    return `${y}-${m}-${d}`;
  }

  // 2. Padrão brasileiro com traços: DD-MM-AAAA ou D-M-AAAA (O DIA VEM PRIMEIRO!)
  const brHyphenMatch = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (brHyphenMatch) {
    const d = brHyphenMatch[1].padStart(2, '0');
    const m = brHyphenMatch[2].padStart(2, '0');
    const y = brHyphenMatch[3];
    return `${y}-${m}-${d}`;
  }

  // 3. Padrão ISO: AAAA-MM-DD
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const y = isoMatch[1];
    const m = isoMatch[2];
    const d = isoMatch[3];
    return `${y}-${m}-${d}`;
  }

  // 4. Tentativa com Date parser garantindo que não inverta dia/mês
  try {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  } catch (err) {
    console.warn('[dateUtils] Erro ao interpretar data:', err);
  }

  return '';
};

export const formatarDataBr = (dateVal: unknown): string => {
  if (!dateVal) return '';
  const clean = normalizeDate(dateVal);
  if (!clean || clean.length !== 10) return String(dateVal);
  const [y, m, d] = clean.split('-');
  return `${d}/${m}/${y}`;
};

export const isHoje = (dateVal: unknown): boolean => {
  const normalized = normalizeDate(dateVal);
  return Boolean(normalized && normalized === getLocalTodayIso());
};

export const getSessaoLocalDateIso = (sessao: SessaoLike | null | undefined): string => {
  if (!sessao) return '';
  if (sessao.data) {
    const d = normalizeDate(sessao.data);
    if (d) return d;
  }
  const rawTs = sessao.created_at || sessao.timestamp;
  if (rawTs) {
    const str = String(rawTs).trim();
    if (str.includes('T')) {
      const dt = new Date(str);
      if (!isNaN(dt.getTime())) {
        const y = dt.getFullYear();
        const m = String(dt.getMonth() + 1).padStart(2, '0');
        const day = String(dt.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      }
    }
    return normalizeDate(str);
  }
  return '';
};

export const isSessaoDeHoje = (sessao: SessaoLike | null | undefined): boolean => {
  const hoje = getLocalTodayIso();
  const sessaoDate = getSessaoLocalDateIso(sessao);
  return Boolean(sessaoDate && sessaoDate === hoje);
};

export const formatarDataLabel = (filterVal: string): string => {
  if (!filterVal || filterVal === 'TODAS') return 'Todas as Datas';
  const hoje = getLocalTodayIso();
  if (filterVal === hoje) return `Hoje (${formatarDataBr(hoje)})`;
  return formatarDataBr(filterVal);
};
