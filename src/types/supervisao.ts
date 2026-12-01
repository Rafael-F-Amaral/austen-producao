export type StatusOperacional = 'produzindo' | 'pausada' | 'manutencao' | 'offline';

export interface Maquina {
  id: string;
  numero: string; // e.g. "MQ-01"
  operadora: string;
  processo: string;
  status: StatusOperacional;
  ultima_atualizacao: string; // ISO string
  eficiencia: number; // e.g. 94.5 (calculada sobre Prod. Conforme)
  pecas_produzidas: number; // Mantido para compatibilidade, equivale a Prod. Conforme
  prod_conforme?: number; // Prod. Conforme = Total Contado - Refugo - Retrabalho Próprio
  total_contado?: number; // Total Contado = Todas as peças sem subtrações
  refugo?: number; // Contador de Refugo
  retrabalho_proprio?: number; // Retrabalho Próprio
  retrabalho_terceiro?: number; // Retrabalho de Terceiros
}

export interface Apontamento {
  id: string;
  timestamp: string; // ISO string or locale datetime
  data?: string; // YYYY-MM-DD
  apontadora: string; // e.g. "PATRÍCIA VIANA (AP-01)"
  maquina: string; // MQ-01
  operadora: string; // RICARDO NOGUEIRA
  processo: string; // CNC, Prensa, Torquímetro, Solda, Teste, DIVERSOS
  quantidade: number;
  status: 'validado' | 'rejeitado' | 'analise' | 'ativa' | string;
  producao_conforme?: number;
  total_apontado?: number;
  refugo?: number;
  retrabalho_proprio?: number;
  retrabalho_terceiro?: number;
  hora_inicio?: string;
  hora_fim?: string;
  horario_inicio?: string;
  horario_termino?: string;
  lote?: string;
  lote_numero?: string;
  lado?: string;
  tipo_maquina?: string;
  codigo_manual_curto?: string;
  apontadora_nome?: string;
  motivo_ocorrencia?: string;
  observacao?: string;
  user_id?: string | null;
  created_at?: string;
  num_maquina?: string;
  operadora_nome?: string;
  operacao_nome?: string;
  colaboradora?: string;
  draft_payload?: Record<string, unknown> | null;
}

export interface ShiftState {
  totalSeconds: number;
  remainingSeconds: number;
  isPaused: boolean;
  pauseReason: 'cafe_manha' | 'almoco' | 'cafe_tarde' | 'manual' | null;
}
