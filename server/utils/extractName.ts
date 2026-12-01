const IGNORED = new Set([
  'apontamento',
  'apontamentos',
  'apontador',
  'apontadora',
  'apontadoras',
  'admin',
  'administrator',
  'administrador',
  'supervisor',
  'supervisao',
  'supervisora',
  'supervisores',
  'austen',
  'terminal',
  'producao',
  'suporte',
  'teste',
  'colaborador',
  'colaboradora',
  'user',
  'usuario',
  'sistema',
  'null',
  'undefined',
  'manual',
  'desconhecida',
  'desconhecido',
  's/m',
]);

export function extrairNomeServer(emailOrText: string): string {
  if (!emailOrText || typeof emailOrText !== 'string') return '';
  let text = emailOrText;
  if (text.includes('@')) text = text.split('@')[0];
  const tokens = text
    .split(/[^a-zA-ZáàâãéèêíïóôõöúçñÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ]+/)
    .filter(Boolean);
  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (!IGNORED.has(lower) && lower.length >= 2) {
      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    }
  }
  return '';
}
