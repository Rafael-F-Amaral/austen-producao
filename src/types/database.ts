export interface ApontamentoProducaoRow {
  id: string;
  data: string;
  data_producao?: string | null;
  num_maquina: string | null;
  maquina?: string | null;
  operadora_nome: string;
  operadora?: string | null;
  colaboradora?: string | null;
  operacao_nome: string;
  processo?: string | null;
  tipo_maquina: string | null;
  lote: string | null;
  lote_numero?: string | null;
  lado: string | null;
  codigo_manual_curto?: string | null;
  hora_extra?: string | null;
  horario_inicio: string | null;
  horario_termino: string | null;
  parada_refeicao?: string | null;
  producao_conforme: number;
  quantidade?: number | null;
  retrabalho_proprio: number;
  retrabalho_terceiro: number;
  refugo: number;
  materia_prima_inicial?: number | null;
  motivo_ocorrencia: string | null;
  observacao: string | null;
  user_id: string | null;
  apontadora_nome: string | null;
  apontadora?: string | null;
  status: string;
  status_auditoria?: string | null;
  origem?: string | null;
  draft_payload?: Record<string, unknown> | null;
  created_at: string;
  updated_at?: string;
  timestamp?: string;
  offline?: boolean;
}

export interface SessaoTrabalhoRow {
  id?: string;
  data?: string | null;
  num_maquina: string;
  maquina?: string | null;
  codigo_manual_curto?: string | null;
  operadora_nome: string;
  operadora?: string | null;
  operacao_nome: string;
  processo?: string | null;
  lote: string;
  lado: string;
  tipo_maquina: string;
  hora_extra?: string | null;
  horario_inicio: string;
  materia_prima_inicial?: number | null;
  observacao?: string | null;
  user_id?: string | null;
  apontadora_nome?: string | null;
  created_at?: string;
  timestamp?: string;
  offline?: boolean;
}

export interface SegundoProcessoPausadoRow {
  id?: string;
  num_maquina: string;
  operadora_nome: string;
  operacao_nome: string;
  lote: string;
  lado: string;
  tipo_maquina: string;
  hora_extra: string;
  horario_inicio_original: string;
  horario_pausa: string;
  materia_prima_inicial: number;
  codigo_manual_curto?: string | null;
  observacao?: string | null;
  apontadora_nome?: string | null;
  status: 'pausado' | 'retomado' | 'cancelado' | string;
  created_at?: string;
}

export interface CampoAlteradoLog {
  campo: string;
  label?: string;
  como_era: unknown;
  como_ficou: unknown;
}

export interface LogEditRow {
  id: string;
  data: string;
  hora: string;
  usuario_login: string;
  usuario_nome: string | null;
  prova_senha: string;
  como_era: Record<string, unknown> | null;
  como_ficou: Record<string, unknown> | null;
  campos_alterados: CampoAlteradoLog[] | null;
  registro_id: string | null;
  operadora_nome: string | null;
  operacao_nome: string | null;
  num_maquina: string | null;
  lote: string | null;
  data_producao: string | null;
  acao: string | null;
  created_at: string;
}

export interface OperacaoCanonicaRow {
  nome: string | null;
  categoria: string | null;
  tipo_maquina?: string | null;
  ativo?: boolean;
}

export interface MaquinaDbRow {
  id?: string;
  num_maquina: string | null;
  numero?: string | null;
  tipo_maquina?: string | null;
  operadora_nome?: string | null;
  operadora?: string | null;
  operacao_nome?: string | null;
  codigo_manual_curto?: string | null;
  codigo_curto?: string | null;
  status_operacional?: string | null;
  ultimo_status?: string | null;
  status?: string | null;
}

export interface CronogramaPausaRow {
  operadora_nome?: string | null;
  cafe_manha_inicio?: string | null;
  cafe_manha_fim?: string | null;
  almoco_inicio?: string | null;
  almoco_fim?: string | null;
  cafe_tarde_inicio?: string | null;
  cafe_tarde_fim?: string | null;
}

export interface OcorrenciaProducaoRow {
  id?: string;
  num_maquina?: string | null;
  operadora_nome?: string | null;
  operacao_nome?: string | null;
  tipo_ocorrencia?: string | null;
  descricao?: string | null;
  horario_inicio?: string | null;
  data_ocorrencia?: string | null;
  created_at?: string | null;
  timestamp?: string | null;
  status?: string | null;
  user_id?: string | null;
}

export interface PresencaApontamentoRow {
  user_key: string;
  apontadora_nome: string;
  email: string;
  ultimo_sinal: string;
  status: string;
  bateria?: number;
  carregando?: boolean;
}

export interface MensagemApontamentoRow {
  id: string;
  remetente: string;
  destinatario: string;
  mensagem: string;
  created_at: string;
}
