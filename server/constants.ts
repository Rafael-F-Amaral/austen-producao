export const ALLOWED_PROXY_TABLES = new Set([
  'apontamentos_producao',
  'sessoes_trabalho',
  'austen_segundo_processo_pausado',
  'operacoes_canonicas',
  'maquinas',
  'colaboradores',
  'log_edit',
  'ocorrencias_producao',
  'cronograma_pausas',
  'presenca_apontamento',
  'mensagens_apontamento',
  'rh_database_etiquetas',
  'database_etiquetas',
  'rh_registro_caixas',
  'registro_caixas',
  'rh_registro_caixas_detalhado',
  'vw_registro_caixas_detalhado',
  'supervisor_sessoes_ativas',
  'sessoes_ativas_terminal',
  'apontamento_sessoes_ativas',
  'supervisor_registros_terminal',
  'registros_producao_terminal',
  'registros_producao_teste',
  'apontamento_registros_producao',
  'supervisor_ocorrencias_terminal',
  'ocorrencias_terminal',
  'apontamento_ocorrencias',
  'processos_disponiveis',
  'apontamento_processos_disponiveis',
  'supervisor_configuracoes',
  'apontamento_maquinas_config',
  'maquinas_config',
  'supervisor_maquinas_base',
  'maquinas_operadoras_base',
  'analise_supervisao_cronograma_pausas',
  'vw_cronograma_pausas',
  'status_tempo_real_maquinas',
  'apontamentos',
]);

export const LOCKDOWN_SENSITIVE_TABLES = new Set([
  'apontamentos_producao',
  'supervisor_registros_terminal',
  'supervisor_registros_aprovados',
  'austen_segundo_processo_pausado',
]);

export interface SchemaTableCandidate {
  schema: string;
  table: string;
}

export function getSchemaTableCandidates(
  requestedSchema: string,
  requestedTable: string
): SchemaTableCandidate[] {
  const reqS = (requestedSchema || 'public').toLowerCase();
  const reqT = (requestedTable || '').toLowerCase();

  const candidates: SchemaTableCandidate[] = [{ schema: 'public', table: requestedTable }];

  if (
    reqT === 'sessoes_ativas_terminal' ||
    reqT === 'apontamento_sessoes_ativas' ||
    reqT === 'supervisor_sessoes_ativas'
  ) {
    candidates.push({ schema: 'public', table: 'supervisor_sessoes_ativas' });
    candidates.push({ schema: 'public', table: 'sessoes_ativas_terminal' });
  } else if (
    reqT === 'registros_producao_terminal' ||
    reqT === 'apontamento_registros_producao' ||
    reqT === 'registros_producao_teste' ||
    reqT === 'supervisor_registros_terminal'
  ) {
    candidates.push({ schema: 'public', table: 'supervisor_registros_terminal' });
    candidates.push({ schema: 'public', table: 'registros_producao_terminal' });
  } else if (
    reqT === 'ocorrencias_terminal' ||
    reqT === 'apontamento_ocorrencias' ||
    reqT === 'supervisor_ocorrencias_terminal'
  ) {
    candidates.push({ schema: 'public', table: 'supervisor_ocorrencias_terminal' });
    candidates.push({ schema: 'public', table: 'ocorrencias_terminal' });
  } else if (reqT === 'processos_disponiveis' || reqT === 'apontamento_processos_disponiveis') {
    candidates.push({ schema: 'public', table: 'apontamento_processos_disponiveis' });
    candidates.push({ schema: 'public', table: 'processos_disponiveis' });
  } else if (
    reqT === 'maquinas_config' ||
    reqT === 'apontamento_maquinas_config' ||
    reqT === 'supervisor_configuracoes'
  ) {
    candidates.push({ schema: 'public', table: 'supervisor_configuracoes' });
    candidates.push({ schema: 'public', table: 'apontamento_maquinas_config' });
    candidates.push({ schema: 'public', table: 'maquinas_config' });
  } else if (reqT === 'supervisor_maquinas_base' || reqT === 'maquinas_operadoras_base') {
    candidates.push({ schema: 'public', table: 'supervisor_maquinas_base' });
    candidates.push({ schema: 'public', table: 'maquinas_operadoras_base' });
  } else if (reqT === 'database_etiquetas' || reqT === 'rh_database_etiquetas') {
    candidates.push({ schema: 'public', table: 'rh_database_etiquetas' });
    candidates.push({ schema: 'public', table: 'database_etiquetas' });
  } else if (reqT === 'registro_caixas' || reqT === 'rh_registro_caixas') {
    candidates.push({ schema: 'public', table: 'rh_registro_caixas' });
    candidates.push({ schema: 'public', table: 'registro_caixas' });
  } else if (reqT === 'vw_registro_caixas_detalhado' || reqT === 'rh_registro_caixas_detalhado') {
    candidates.push({ schema: 'public', table: 'rh_registro_caixas_detalhado' });
    candidates.push({ schema: 'public', table: 'vw_registro_caixas_detalhado' });
  } else if (
    reqT === 'vw_cronograma_pausas' ||
    reqT === 'analise_supervisao_cronograma_pausas'
  ) {
    candidates.push({ schema: 'public', table: 'analise_supervisao_cronograma_pausas' });
    candidates.push({ schema: 'public', table: 'vw_cronograma_pausas' });
  }

  const uniqueCandidates: SchemaTableCandidate[] = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    const key = `${c.schema}:${c.table}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueCandidates.push(c);
    }
  }

  const fallback1 = `${reqS}:${requestedTable}`;
  if (!seen.has(fallback1)) {
    seen.add(fallback1);
    uniqueCandidates.push({ schema: reqS, table: requestedTable });
  }
  const fallback2 = `public:${requestedTable}`;
  if (!seen.has(fallback2)) {
    seen.add(fallback2);
    uniqueCandidates.push({ schema: 'public', table: requestedTable });
  }

  return uniqueCandidates;
}
