import { isSessaoDeHoje } from '../lib/dateUtils';
import { sanitizePostgrestFilter } from '../lib/stringUtils';
import { supabase } from '../lib/supabase';
import type { SessaoTrabalhoRow } from '../types/database';

export async function limparSessoesAntigas(
  sessoes: ReadonlyArray<SessaoTrabalhoRow>
): Promise<SessaoTrabalhoRow[]> {
  const sessoesAntigas = sessoes.filter((s) => !isSessaoDeHoje(s));
  for (const oldSess of sessoesAntigas) {
    if (oldSess.id) {
      const { error } = await supabase
        .from('sessoes_trabalho')
        .delete()
        .eq('id', oldSess.id);
      if (error) {
        console.warn('[sessoesService] Erro ao limpar sessão antiga:', error);
      }
    }
  }
  return sessoes.filter((s) => isSessaoDeHoje(s));
}

export async function listarSessoesAtivasHoje(): Promise<SessaoTrabalhoRow[]> {
  const { data, error } = await supabase
    .from('sessoes_trabalho')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;
  return ((data as SessaoTrabalhoRow[]) || []).filter((s) => isSessaoDeHoje(s));
}

export async function buscarSessoesPorCodigoCurto(
  codigoCurto: string
): Promise<SessaoTrabalhoRow | null> {
  const { data, error } = await supabase
    .from('sessoes_trabalho')
    .select('*')
    .eq('codigo_manual_curto', codigoCurto);

  if (error) throw error;
  const rows = (data as SessaoTrabalhoRow[]) || [];
  if (rows.length === 0) return null;

  const hojeRows = await limparSessoesAntigas(rows);
  return hojeRows[0] || null;
}

export async function buscarSessoesPorMaquina(
  codigo: string,
  cleanCodigo: string
): Promise<SessaoTrabalhoRow | null> {
  const safeCodigo = sanitizePostgrestFilter(codigo);
  const safeClean = sanitizePostgrestFilter(cleanCodigo);
  const { data, error } = await supabase
    .from('sessoes_trabalho')
    .select('*')
    .or(
      `num_maquina.eq.${safeCodigo},num_maquina.eq.${safeClean},num_maquina.eq.MQ-${safeClean}`
    );

  if (error) throw error;
  const rows = (data as SessaoTrabalhoRow[]) || [];
  if (rows.length === 0) return null;

  const hojeRows = await limparSessoesAntigas(rows);
  return hojeRows[0] || null;
}

export async function buscarSessaoAtivaPorOperadora(
  operadoraNome: string
): Promise<SessaoTrabalhoRow | null> {
  const { data, error } = await supabase
    .from('sessoes_trabalho')
    .select('*')
    .ilike('operadora_nome', operadoraNome);

  if (error) {
    console.error('[sessoesService] Erro ao verificar operadora ativa:', error);
    return null;
  }

  const rows = (data as SessaoTrabalhoRow[]) || [];
  if (rows.length === 0) return null;

  const hojeRows = await limparSessoesAntigas(rows);
  return (
    hojeRows.find(
      (s) =>
        String(s.operadora_nome || '').trim().toUpperCase() === operadoraNome.trim().toUpperCase()
    ) || null
  );
}

export async function criarSessaoTrabalho(
  novaSessao: Omit<SessaoTrabalhoRow, 'id' | 'created_at'>
): Promise<void> {
  const { error } = await supabase.from('sessoes_trabalho').insert([novaSessao]);
  if (error) throw error;
}

export async function inserirSessoesEmLote(
  sessoes: ReadonlyArray<Omit<SessaoTrabalhoRow, 'id' | 'created_at'>>
): Promise<void> {
  const { error } = await supabase.from('sessoes_trabalho').insert([...sessoes]);
  if (error) throw error;
}

export async function atualizarSessaoPorId(
  targetId: string,
  payload: Partial<SessaoTrabalhoRow>
): Promise<void> {
  const { error } = await supabase
    .from('sessoes_trabalho')
    .update(payload)
    .eq('id', targetId);
  if (error) throw error;
}

export async function deletarSessaoPorId(targetId: string): Promise<void> {
  const { error } = await supabase
    .from('sessoes_trabalho')
    .delete()
    .eq('id', targetId);
  if (error) throw error;
}

export async function encerrarSessaoPorMaquina(
  numMaquina: string,
  sessionId?: string | null
): Promise<void> {
  const trimmed = String(numMaquina || '').trim();
  if (trimmed) {
    const { error: errMain } = await supabase
      .from('sessoes_trabalho')
      .delete()
      .eq('num_maquina', trimmed);
    if (errMain) throw errMain;

    const cleanMaq = trimmed.replace(/^(MQ[-_]0*|MÁQ:\s*0*|0*)/i, '').trim();
    const cleanPrefix = trimmed.replace(/^MQ-?/i, '');
    if (cleanPrefix && cleanPrefix !== trimmed) {
      await supabase.from('sessoes_trabalho').delete().eq('num_maquina', cleanPrefix);
    } else if (cleanMaq && cleanMaq !== trimmed) {
      await supabase.from('sessoes_trabalho').delete().eq('num_maquina', cleanMaq);
    }
  }

  if (sessionId) {
    await supabase.from('sessoes_trabalho').delete().eq('id', sessionId);
  }
}

export async function atualizarSessaoDaMaquinaPorId(
  numMaquina: string,
  payload: { operadora_nome: string; operacao_nome: string }
): Promise<void> {
  const { data: existing, error: findError } = await supabase
    .from('sessoes_trabalho')
    .select('id')
    .eq('num_maquina', numMaquina);

  if (findError) throw findError;

  const rows = (existing as Array<{ id: string }>) || [];
  for (const row of rows) {
    if (row.id) {
      const { error } = await supabase
        .from('sessoes_trabalho')
        .update(payload)
        .eq('id', row.id);
      if (error) throw error;
    }
  }
}
