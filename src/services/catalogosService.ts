import { supabase } from '../lib/supabase';
import type {
  CronogramaPausaRow,
  MaquinaDbRow,
  OcorrenciaProducaoRow,
  OperacaoCanonicaRow,
} from '../types/database';
import type { OperacaoItem } from '../types/scanner';

export async function fetchOperacoesCanonicasAtivas(): Promise<OperacaoItem[]> {
  const { data, error } = await supabase
    .from('operacoes_canonicas')
    .select('nome, categoria, tipo_maquina')
    .eq('ativo', true);

  if (error) throw error;
  return ((data as OperacaoCanonicaRow[]) || []).map((item) => ({
    operacao_nome: (item.nome || '').trim(),
    categoria_nome: (item.categoria || 'DIVERSOS').trim(),
    tipo_maquina: (item.tipo_maquina || 'CNC').trim().toUpperCase(),
  }));
}

export async function fetchMaquinasBase(): Promise<MaquinaDbRow[]> {
  const { data, error } = await supabase.from('maquinas').select('*');
  if (error) throw error;
  return (data as MaquinaDbRow[]) || [];
}

export async function fetchTipoMaquinaPorNumero(numMaquina: string): Promise<string> {
  const { data, error } = await supabase
    .from('maquinas')
    .select('tipo_maquina')
    .eq('num_maquina', numMaquina)
    .maybeSingle();

  if (error) return '';
  return (data as { tipo_maquina?: string | null } | null)?.tipo_maquina || '';
}

export async function fetchCronogramaPausas(): Promise<CronogramaPausaRow[]> {
  const { data, error } = await supabase.from('cronograma_pausas').select('*');
  if (error) throw error;
  return (data as CronogramaPausaRow[]) || [];
}

export async function fetchOcorrenciasFinalizacaoAntecipada(): Promise<OcorrenciaProducaoRow[]> {
  const { data, error } = await supabase
    .from('ocorrencias_producao')
    .select('*')
    .eq('tipo_ocorrencia', 'finalizacao_antecipada');

  if (error) throw error;
  return (data as OcorrenciaProducaoRow[]) || [];
}

export async function registrarChamadoManutencao(payload: {
  num_maquina?: string | null;
  operadora_nome?: string | null;
  operacao_nome?: string | null;
  descricao: string;
  horario_inicio: string;
  user_id: string | null;
}): Promise<void> {
  const { error } = await supabase.from('ocorrencias_producao').insert([
    {
      num_maquina: payload.num_maquina,
      operadora_nome: payload.operadora_nome,
      operacao_nome: payload.operacao_nome,
      tipo_ocorrencia: 'manutencao',
      descricao: payload.descricao,
      horario_inicio: payload.horario_inicio,
      status: 'pendente',
      user_id: payload.user_id,
    },
  ]);

  if (error) throw error;
}
