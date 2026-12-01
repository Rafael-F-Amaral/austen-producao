import { describe, it, expect } from 'vitest';
import {
  ALLOWED_PROXY_TABLES,
  LOCKDOWN_SENSITIVE_TABLES,
  getSchemaTableCandidates,
} from '../../server/constants';

describe('server proxy allowlist, lockdown & schema candidate resolution', () => {
  it('enforces proxy table allowlist and AGENTS.md Lockdown sensitive tables', () => {
    expect(ALLOWED_PROXY_TABLES.has('apontamentos_producao')).toBe(true);
    expect(ALLOWED_PROXY_TABLES.has('sessoes_trabalho')).toBe(true);
    expect(ALLOWED_PROXY_TABLES.has('users_secrets')).toBe(false);

    expect(LOCKDOWN_SENSITIVE_TABLES.has('apontamentos_producao')).toBe(true);
    expect(LOCKDOWN_SENSITIVE_TABLES.has('austen_segundo_processo_pausado')).toBe(true);
  });

  it('builds fallback schema/table candidates preserving primary candidate first', () => {
    const candidates = getSchemaTableCandidates('supervisao', 'sessoes_ativas_terminal');
    expect(candidates[0]).toEqual({ schema: 'public', table: 'sessoes_ativas_terminal' });
    expect(candidates).toContainEqual({ schema: 'public', table: 'supervisor_sessoes_ativas' });
    expect(candidates).toContainEqual({ schema: 'supervisao', table: 'sessoes_ativas_terminal' });

    const etiquetasCandidates = getSchemaTableCandidates('rh', 'rh_database_etiquetas');
    expect(etiquetasCandidates).toContainEqual({ schema: 'public', table: 'rh_database_etiquetas' });
    expect(etiquetasCandidates).toContainEqual({ schema: 'public', table: 'database_etiquetas' });
    expect(etiquetasCandidates).toContainEqual({ schema: 'rh', table: 'rh_database_etiquetas' });
  });
});
