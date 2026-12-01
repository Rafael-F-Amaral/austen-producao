export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn('[Austen Storage] Falha ao decodificar JSON:', err);
    return fallback;
  }
}

export function safeGetStorage<T>(
  storage: Pick<Storage, 'getItem'>,
  key: string,
  fallback: T
): T {
  try {
    return safeJsonParse<T>(storage.getItem(key), fallback);
  } catch (err) {
    console.warn(`[Austen Storage] Erro ao ler chave "${key}":`, err);
    return fallback;
  }
}

export function safeSetStorage(
  storage: Pick<Storage, 'setItem'>,
  key: string,
  value: unknown
): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[Austen Storage] Erro ao gravar chave "${key}":`, err);
  }
}
