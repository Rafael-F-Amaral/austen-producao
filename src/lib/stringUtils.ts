/**
 * Utilitários para normalização, busca de strings e sanitização segura.
 */

export function removerAcentos(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchSemAcento(
  texto: string | null | undefined,
  termoBusca: string | null | undefined
): boolean {
  if (!termoBusca || !termoBusca.trim()) return true;
  if (!texto) return false;
  return removerAcentos(texto).includes(removerAcentos(termoBusca));
}

export function igualSemAcento(
  strA: string | null | undefined,
  strB: string | null | undefined
): boolean {
  if (!strA && !strB) return true;
  if (!strA || !strB) return false;
  return removerAcentos(strA) === removerAcentos(strB);
}

/**
 * Escapa caracteres especiais HTML para prevenir XSS em exportações (ex: document.write PDF).
 */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sanitiza valores interpolados em filtros `.or(...)` do PostgREST para impedir filter-injection.
 */
export function sanitizePostgrestFilter(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[,().*"'\\]/g, '')
    .trim();
}
