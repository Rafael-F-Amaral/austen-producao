import { supabase } from './supabase';

export const ALLOWED_OPERADOR_CARGOS = [
  'TÉCNICO DE MONTAGEM',
  'OPERADOR CNC',
  'INSPETOR METROLÓGICO',
  'LÍDER DE CÉLULA',
  'ELETROMECÂNICO SÊNIOR',
  'ESPECIALISTA EM TESTES',
  'AUXILIAR DE LOGÍSTICA',
] as const;

interface ColaboradorRow {
  nome_operacional?: string | null;
  nome?: string | null;
  nome_completo?: string | null;
  cargo?: string | null;
}

export async function fetchOperadoresAtivos(): Promise<string[]> {
  const { data, error } = await supabase
    .from('colaboradores')
    .select('nome_operacional, nome, nome_completo, cargo')
    .in('status', ['ativo', 'ativa']);

  if (error) throw error;
  if (!data) return [];

  const names = (data as ColaboradorRow[])
    .filter((row) =>
      ALLOWED_OPERADOR_CARGOS.includes(
        String(row.cargo || '')
          .trim()
          .toUpperCase() as (typeof ALLOWED_OPERADOR_CARGOS)[number]
      )
    )
    .map((row) =>
      String(row.nome_operacional || row.nome || row.nome_completo || '')
        .trim()
        .toUpperCase()
    )
    .filter(Boolean);

  return Array.from(new Set(names)).sort();
}
