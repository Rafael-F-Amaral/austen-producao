import { supabase } from '../lib/supabase';
import type { SegundoProcessoPausadoRow } from '../types/database';

export interface VerificacaoSenhaResponse {
  autorizado?: boolean;
  erro?: string;
}

export async function verificarSenhaSegundoProcesso(
  emailApontadora: string,
  senha: string
): Promise<VerificacaoSenhaResponse> {
  const { data, error } = await supabase.rpc('verificar_senha_segundo_processo', {
    p_email_apontadora: emailApontadora,
    p_senha: senha,
  });

  if (error) {
    throw new Error(error.message || 'Erro de comunicação ao verificar senha.');
  }
  return (data as VerificacaoSenhaResponse) || {};
}

export async function buscarSegundoProcessoPausado(
  numMaquina: string
): Promise<SegundoProcessoPausadoRow | null> {
  const { data, error } = await supabase
    .from('austen_segundo_processo_pausado')
    .select('*')
    .eq('num_maquina', numMaquina)
    .eq('status', 'pausado')
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) {
    console.warn('[segundoProcessoService] Erro ao consultar pausa:', error);
    return null;
  }
  const rows = (data as SegundoProcessoPausadoRow[]) || [];
  return rows[0] || null;
}

export async function inserirSegundoProcessoPausado(
  payload: Omit<SegundoProcessoPausadoRow, 'id' | 'created_at'>
): Promise<SegundoProcessoPausadoRow | null> {
  const { data, error } = await supabase
    .from('austen_segundo_processo_pausado')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('[segundoProcessoService] Erro ao registrar pausa:', error);
    return null;
  }
  return (data as SegundoProcessoPausadoRow) || null;
}

export async function atualizarStatusSegundoProcessoPorId(
  targetId: string,
  status: 'retomado' | 'cancelado'
): Promise<void> {
  const { error } = await supabase
    .from('austen_segundo_processo_pausado')
    .update({ status })
    .eq('id', targetId);
  if (error) throw error;
}
