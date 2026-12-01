import { supabase } from '../lib/supabase';
import type { MensagemApontamentoRow, PresencaApontamentoRow } from '../types/database';

export async function fetchPresencaOnline(): Promise<PresencaApontamentoRow[]> {
  const { data, error } = await supabase
    .from('presenca_apontamento')
    .select('*')
    .order('ultimo_sinal', { ascending: false });

  if (error) throw error;
  return (data as PresencaApontamentoRow[]) || [];
}

export async function upsertPresencaOnline(payload: PresencaApontamentoRow): Promise<void> {
  const { error } = await supabase
    .from('presenca_apontamento')
    .upsert([payload], { onConflict: 'user_key' });
  if (error) {
    console.warn('[mensagensService] Erro ao atualizar presença:', error);
  }
}

export async function enviarMensagemApontamento(novaMsg: {
  remetente: string;
  destinatario: string;
  mensagem: string;
}): Promise<MensagemApontamentoRow> {
  const { data, error } = await supabase
    .from('mensagens_apontamento')
    .insert([novaMsg])
    .select()
    .single();

  if (error) throw error;
  return data as MensagemApontamentoRow;
}
