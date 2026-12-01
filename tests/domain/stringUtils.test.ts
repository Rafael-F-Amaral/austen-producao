import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  igualSemAcento,
  matchSemAcento,
  removerAcentos,
  sanitizePostgrestFilter,
} from '../../src/lib/stringUtils';

describe('stringUtils', () => {
  it('remove acentos e normaliza para minúsculas', () => {
    expect(removerAcentos('FÁBIO')).toBe('fabio');
    expect(removerAcentos('CALIBRAÇÃO')).toBe('calibracao');
    expect(removerAcentos(null)).toBe('');
  });

  it('faz match e igualdade sem considerar acentos ou caixa', () => {
    expect(matchSemAcento('USINAGEM HIDRÁULICA', 'hidraulica')).toBe(true);
    expect(matchSemAcento('USINAGEM HIDRÁULICA', '')).toBe(true);
    expect(matchSemAcento('USINAGEM HIDRÁULICA', 'manifold')).toBe(false);
    expect(igualSemAcento('FÁBIO', 'fabio')).toBe(true);
    expect(igualSemAcento('A', 'B')).toBe(false);
  });

  it('escapa HTML para prevenção contra XSS', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
    expect(escapeHtml("O'Reilly & Co")).toBe('O&#39;Reilly &amp; Co');
  });

  it('sanitiza filtros PostgREST removendo metacaracteres de injeção', () => {
    expect(sanitizePostgrestFilter('MQ-01,id.neq.0)')).toBe('MQ-01idneq0');
    expect(sanitizePostgrestFilter('  ABC123  ')).toBe('ABC123');
  });
});
