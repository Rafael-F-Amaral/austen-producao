import { timeToMinutes } from '../domain/tempoProducao';
import { normalizeDate } from '../lib/dateUtils';
import { sanitizePostgrestFilter } from '../lib/stringUtils';
import { supabase } from '../lib/supabase';
import type { ApontamentoProducaoRow } from '../types/database';

export async function listarApontamentosPorData(
  dateIso: string,
  limit: number = 600
): Promise<ApontamentoProducaoRow[]> {
  const { data, error } = await supabase
    .from('apontamentos_producao')
    .select('*')
    .eq('data', dateIso)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as ApontamentoProducaoRow[]) || [];
}

export async function listarDatasDisponiveis(limit: number = 300): Promise<string[]> {
  const { data, error } = await supabase
    .from('apontamentos_producao')
    .select('data')
    .order('data', { ascending: false })
    .limit(limit);

  if (error) throw error;
  const rows = (data as Array<{ data?: string | null }>) || [];
  return Array.from(new Set(rows.map((r) => normalizeDate(r.data)).filter(Boolean)));
}

export async function buscarApontamentosPorCodigoCurto(
  codigoCurto: string
): Promise<ApontamentoProducaoRow[]> {
  const { data, error } = await supabase
    .from('apontamentos_producao')
    .select('*')
    .eq('codigo_manual_curto', codigoCurto);

  if (error) throw error;
  return (data as ApontamentoProducaoRow[]) || [];
}

export async function inserirApontamento(
  payload: Record<string, unknown> | ReadonlyArray<Record<string, unknown>>
): Promise<void> {
  const rows = Array.isArray(payload) ? [...payload] : [payload];
  const { error } = await supabase.from('apontamentos_producao').insert(rows);
  if (error) throw error;
}

export async function atualizarHorarioTerminoPorId(
  targetId: string,
  horarioTermino: string
): Promise<void> {
  const { error } = await supabase
    .from('apontamentos_producao')
    .update({ horario_termino: horarioTermino })
    .eq('id', targetId);
  if (error) throw error;
}

export async function obterUltimoHorarioApontamentoMaquina(
  numMaquina: string,
  dataIso: string,
  registrosEmMemoria: ReadonlyArray<ApontamentoProducaoRow>
): Promise<string | null> {
  const cleanMaq = String(numMaquina || '').trim().toUpperCase();
  if (!cleanMaq) return null;

  let maxMinutos = -1;
  let maxHorarioStr = '';

  registrosEmMemoria.forEach((r) => {
    const dataReg = (r.data || '').split('T')[0];
    const maqReg = String(r.num_maquina || '').trim().toUpperCase();
    if (dataReg !== dataIso || maqReg !== cleanMaq) return;

    const term = r.horario_termino || '';
    const mins = timeToMinutes(term);
    if (mins > maxMinutos) {
      maxMinutos = mins;
      maxHorarioStr = term.slice(0, 5);
    }
  });

  try {
    const { data: dbRegs } = await supabase
      .from('apontamentos_producao')
      .select('horario_termino')
      .eq('data', dataIso)
      .eq('num_maquina', cleanMaq)
      .order('horario_termino', { ascending: false })
      .limit(10);

    if (dbRegs && dbRegs.length > 0) {
      (dbRegs as Array<{ horario_termino?: string | null }>).forEach((r) => {
        const term = r.horario_termino || '';
        const mins = timeToMinutes(term);
        if (mins > maxMinutos) {
          maxMinutos = mins;
          maxHorarioStr = term.slice(0, 5);
        }
      });
    }
  } catch (err) {
    console.warn('[apontamentosService] Erro ao consultar apontamentos anteriores:', err);
  }

  return maxMinutos >= 0 ? maxHorarioStr : null;
}

export async function buscarUltimoApontamentoPorIdentificador(
  identificador: string
): Promise<{ horario_termino?: string | null; created_at?: string | null } | null> {
  const raw = sanitizePostgrestFilter(String(identificador || '').trim().toUpperCase());
  if (!raw) return null;
  const numLimpo = sanitizePostgrestFilter(raw.replace(/^MQ-?/i, ''));

  const { data, error } = await supabase
    .from('apontamentos_producao')
    .select('id, num_maquina, horario_termino, created_at')
    .or(
      `num_maquina.eq.${raw},num_maquina.eq.${numLimpo},num_maquina.eq.MQ-${numLimpo},codigo_manual_curto.eq.${raw}`
    )
    .order('created_at', { ascending: false })
    .limit(1);

  if (error || !data || data.length === 0) return null;
  return data[0] as { horario_termino?: string | null; created_at?: string | null };
}

export async function buscarPausasRegistradasHojeOperadora(
  dataIso: string,
  operadoraNome: string
): Promise<
  Array<{
    horario_inicio?: string | null;
    horario_termino?: string | null;
    parada_refeicao?: string | null;
  }>
> {
  const { data, error } = await supabase
    .from('apontamentos_producao')
    .select('horario_inicio, horario_termino, parada_refeicao')
    .eq('data', dataIso)
    .ilike('operadora_nome', operadoraNome);

  if (error) {
    console.warn('[apontamentosService] Erro ao consultar pausas da operadora:', error);
    return [];
  }
  return (
    (data as Array<{
      horario_inicio?: string | null;
      horario_termino?: string | null;
      parada_refeicao?: string | null;
    }>) || []
  );
}
