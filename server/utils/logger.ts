export function logServerWarn(scope: string, message: string, err?: unknown): void {
  const details = err instanceof Error ? err.message : err ? String(err) : '';
  console.warn(`[Austen Server:${scope}] ${message}${details ? ` (${details})` : ''}`);
}

export function logServerInfo(scope: string, message: string): void {
  console.log(`[Austen Server:${scope}] ${message}`);
}
