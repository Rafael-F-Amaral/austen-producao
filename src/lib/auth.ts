import { supabase } from './supabase';
import { safeJsonParse } from './storage';

export interface UserSession {
  uid: string;
  email: string;
  displayName?: string;
  role: 'admin' | 'colaboradora';
  createdAt: string;
  token?: string;
  sessionStart?: string;
}

export interface UserIdentifierInput {
  id?: string | null;
  uid?: string | null;
  email?: string | null;
  displayName?: string | null;
  name?: string | null;
  apontadora_nome?: string | null;
  apontadora?: string | null;
  observacao?: string | null;
  user_id?: string | null;
  draft_payload?: Record<string, unknown> | null;
}

export function isValidUUID(id: unknown): boolean {
  if (!id || typeof id !== 'string') return false;
  return (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ||
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  );
}

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getSafeUserId(userObj?: string | UserIdentifierInput | null): string | null {
  if (!userObj) return null;
  const rawId = typeof userObj === 'string' ? userObj : userObj.id || userObj.uid;
  if (!rawId || typeof rawId !== 'string') return null;
  if (isValidUUID(rawId)) return rawId;
  return null;
}

const IGNORED_NAME_TOKENS = new Set([
  'apontamento', 'apontamentos', 'apontador', 'apontadora', 'apontadoras',
  'admin', 'administrator', 'administrador', 'supervisor', 'supervisao',
  'supervisora', 'supervisores', 'austen', 'terminal', 'producao',
  'suporte', 'teste', 'colaborador', 'colaboradora', 'user', 'usuario', 'sistema',
  'null', 'undefined', 'manual', 'desconhecida', 'desconhecido', 's/m', 'geral',
]);

export function extrairNomeApontadora(input?: string | UserIdentifierInput | null): string {
  if (!input) return '';

  const cleanPart = (str: string) => {
    if (!str || typeof str !== 'string') return '';
    const clean = str.trim();
    if (!clean) return '';
    return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
  };

  const candidates: string[] = [];

  if (typeof input === 'string') {
    candidates.push(input);
  } else if (typeof input === 'object') {
    if (input.email) candidates.push(String(input.email));
    if (input.displayName) candidates.push(String(input.displayName));
    if (input.name) candidates.push(String(input.name));
    if (input.apontadora_nome) candidates.push(String(input.apontadora_nome));
    if (input.apontadora) candidates.push(String(input.apontadora));
    if (input.observacao) {
      const matchObs = String(input.observacao).match(
        /\[(?:Apontad[ao]\s+por|Apontadora)[:\s]+([^\]]+)\]/i
      );
      if (matchObs && matchObs[1]) {
        candidates.push(matchObs[1]);
      }
    }
  }

  for (const candidate of candidates) {
    if (!candidate) continue;

    let text = candidate;
    if (text.includes('@')) {
      text = text.split('@')[0];
    }

    const tokens = text
      .split(/[^a-zA-ZáàâãéèêíïóôõöúçñÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ]+/)
      .filter(Boolean);

    for (const token of tokens) {
      const lower = token.toLowerCase();
      if (!IGNORED_NAME_TOKENS.has(lower) && lower.length >= 2) {
        return cleanPart(token);
      }
    }
  }

  return '';
}

const localDirectory: Record<string, string> = {
  '5ee90204-e112-4f4a-9760-e6d38de4f039': 'Patrícia',
  'b285eed9-209d-4ca3-b0d2-2214735ecd6d': 'Eduardo',
};

export async function syncApontadorasDirectory(): Promise<Record<string, string>> {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('austen_apontadoras_directory');
      if (saved) {
        Object.assign(localDirectory, safeJsonParse<Record<string, string>>(saved, {}));
      }
    }
    const res = await fetch('/api/auth/apontadoras-directory');
    if (res.ok) {
      const serverDir = (await res.json()) as Record<string, string>;
      Object.assign(localDirectory, serverDir);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('austen_apontadoras_directory', JSON.stringify(localDirectory));
      }
    }
  } catch (err) {
    console.warn('[Austen Auth] Falha ao sincronizar diretório de apontadoras:', err);
  }
  return localDirectory;
}

export async function registrarApontadoraNoDiretorio(
  userId: string,
  email: string,
  nome?: string
): Promise<void> {
  const nomeFinal = nome || extrairNomeApontadora(email);
  if (!nomeFinal) return;
  if (userId) localDirectory[userId] = nomeFinal;
  if (email) localDirectory[email.toLowerCase()] = nomeFinal;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('austen_apontadoras_directory', JSON.stringify(localDirectory));
    }
    await fetch('/api/auth/register-apontadora', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, email, nome: nomeFinal }),
    });
  } catch (err) {
    console.warn('[Austen Auth] Falha ao registrar apontadora no diretório:', err);
  }
}

export function resolveApontadoraNome(
  recordOrId?: string | UserIdentifierInput | null,
  currentUserName?: string
): string {
  if (!recordOrId) return currentUserName || '';

  const nomeDireto = extrairNomeApontadora(recordOrId);
  if (nomeDireto) return nomeDireto;

  if (typeof recordOrId === 'string') {
    if (localDirectory[recordOrId]) return localDirectory[recordOrId];
  }

  if (typeof recordOrId === 'object') {
    if (recordOrId.observacao) {
      const match = String(recordOrId.observacao).match(
        /(?:Apontad[ao]\s+por|Apontadora)[:\s]+([a-zA-ZáàâãéèêíïóôõöúçñÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ]+)/i
      );
      if (match && match[1]) {
        const extraido = extrairNomeApontadora(match[1]);
        if (extraido) return extraido;
      }
    }

    if (recordOrId.draft_payload && typeof recordOrId.draft_payload === 'object') {
      const payloadApt =
        recordOrId.draft_payload.apontadora_nome ?? recordOrId.draft_payload.apontadora;
      const nPayload = extrairNomeApontadora(
        typeof payloadApt === 'string' ? payloadApt : undefined
      );
      if (nPayload) return nPayload;
    }

    if (recordOrId.user_id && localDirectory[recordOrId.user_id]) {
      return localDirectory[recordOrId.user_id];
    }
  }

  if (currentUserName && currentUserName !== 'Apontadora') {
    return currentUserName;
  }

  return '';
}

export function getApontadoraPrimeiroNome(userObj?: string | UserIdentifierInput | null): string {
  const nome = extrairNomeApontadora(userObj);
  if (nome) return nome;
  return 'Apontadora';
}

export function getLocalSessionUser(): UserSession | null {
  if (typeof localStorage === 'undefined') return null;
  const saved = localStorage.getItem('austen_supervisor_session');
  if (!saved) return null;
  try {
    const user = JSON.parse(saved) as UserSession;
    if (user && user.uid && !isValidUUID(user.uid)) {
      user.uid = generateUUID();
      localStorage.setItem('austen_supervisor_session', JSON.stringify(user));
    }
    return user;
  } catch (err) {
    console.error('[Austen Auth] Erro ao decodificar sessão local:', err);
    return null;
  }
}

export function setLocalSessionUser(user: UserSession | null): void {
  if (typeof localStorage === 'undefined') return;
  if (user) {
    localStorage.setItem('austen_supervisor_session', JSON.stringify(user));
    if (user.uid && user.email) {
      void registrarApontadoraNoDiretorio(user.uid, user.email, extrairNomeApontadora(user));
    }
  } else {
    localStorage.removeItem('austen_supervisor_session');
  }
}

export async function loginHibrido(emailRaw: string, _passwordRaw?: string): Promise<UserSession> {
  const email = (emailRaw || 'admin@austen.local').toLowerCase().trim();
  const isUserColaboradora = email.includes('apontamento');
  const role: 'admin' | 'colaboradora' = isUserColaboradora ? 'colaboradora' : 'admin';
  await supabase.auth.signInWithPassword({ email, password: _passwordRaw });

  return {
    uid: generateUUID(),
    email,
    displayName: email.split('@')[0].toUpperCase(),
    role,
    createdAt: new Date().toISOString(),
    sessionStart: new Date().toISOString(),
    token: 'direct-token',
  };
}

export async function criarUsuarioHibrido(emailRaw: string, passwordRaw: string) {
  const email = emailRaw.toLowerCase().trim();
  const { data, error } = await supabase.auth.signUp({ email, password: passwordRaw });
  if (error) {
    throw new Error(error.message || 'Erro ao criar usuário no Supabase.');
  }
  return data;
}

export async function alterarSenhaHibrido(passwordRaw: string) {
  const { data, error } = await supabase.auth.updateUser({ password: passwordRaw });
  if (error) {
    throw new Error(error.message || 'Erro ao alterar a senha no Supabase.');
  }
  return data;
}
