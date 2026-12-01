import { describe, it, expect } from 'vitest';
import {
  isValidUUID,
  generateUUID,
  getSafeUserId,
  extrairNomeApontadora,
  resolveApontadoraNome,
  getApontadoraPrimeiroNome,
  loginHibrido,
} from '../../src/lib/auth';

describe('auth helpers', () => {
  it('validates and generates UUIDs', () => {
    const generated = generateUUID();
    expect(isValidUUID(generated)).toBe(true);
    expect(isValidUUID('123e4567-e89b-12d3-a456-426614174000')).toBe(true);
    expect(isValidUUID('not-a-uuid')).toBe(false);
    expect(isValidUUID(null)).toBe(false);
    expect(isValidUUID(123)).toBe(false);
  });

  it('extracts safe user UUID or returns null for invalid IDs', () => {
    const validId = '550e8400-e29b-41d4-a716-446655440000';
    expect(getSafeUserId(validId)).toBe(validId);
    expect(getSafeUserId({ id: validId })).toBe(validId);
    expect(getSafeUserId({ uid: validId })).toBe(validId);
    expect(getSafeUserId({ id: 'invalid-id' })).toBeNull();
    expect(getSafeUserId(null)).toBeNull();
  });

  it('extracts apontadora name from email, displayName, and observation tag while ignoring boilerplate tokens', () => {
    expect(extrairNomeApontadora('apontamento.maria@austen.com')).toBe('Maria');
    expect(extrairNomeApontadora({ displayName: 'JULIA SILVA' })).toBe('Julia');
    expect(extrairNomeApontadora({ observacao: 'OK [Apontada por: Carla]' })).toBe('Carla');
    expect(extrairNomeApontadora('terminal.admin@austen.com')).toBe('');
    expect(extrairNomeApontadora(null)).toBe('');
  });

  it('resolves apontadora name with fallback to currentUserName', () => {
    expect(resolveApontadoraNome({ apontadora_nome: 'patricia' }, 'Fallback')).toBe('Patricia');
    expect(resolveApontadoraNome({}, 'Supervisora')).toBe('Supervisora');
    expect(getApontadoraPrimeiroNome({ email: 'apontamento.luciana@austen.demo' })).toBe('Luciana');
  });

  it('performs hybrid login role classification accurately', async () => {
    const colab = await loginHibrido('apontamento.joana@austen.com', '123456');
    expect(colab.role).toBe('colaboradora');
    expect(colab.displayName).toBe('APONTAMENTO.JOANA');
    expect(isValidUUID(colab.uid)).toBe(true);

    const admin = await loginHibrido('rafael.supervisor@austen.com', '123456');
    expect(admin.role).toBe('admin');
    expect(admin.displayName).toBe('RAFAEL.SUPERVISOR');
  });
});
