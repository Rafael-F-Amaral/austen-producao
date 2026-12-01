import { supabase } from '../lib/supabase';
import type { ApontamentoProducaoRow, LogEditRow } from '../types/database';

export interface VerificarSenhaLogsResult {
  autorizado?: boolean;
  email?: string;
  erro?: string;
}

export async function verificarSenhaLogs(senha: string): Promise<VerificarSenhaLogsResult> {
  const { data, error } = await supabase.rpc('verificar_senha_logs', {
    p_senha: senha,
  });

  if (error) {
    throw new Error(error.message || 'Erro ao comunicar com o servidor de validação.');
  }
  return (data as VerificarSenhaLogsResult) || {};
}

export async function fetchLogsAuditoria(): Promise<{
  apontamentos: ApontamentoProducaoRow[];
  logEdits: LogEditRow[];
}> {
  const [apRes, editRes] = await Promise.all([
    supabase
      .from('apontamentos_producao')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(2000),
    supabase
      .from('log_edit')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000),
  ]);

  if (apRes.error) throw apRes.error;
  if (editRes.error) throw editRes.error;

  return {
    apontamentos: (apRes.data as ApontamentoProducaoRow[]) || [],
    logEdits: (editRes.data as LogEditRow[]) || [],
  };
}
