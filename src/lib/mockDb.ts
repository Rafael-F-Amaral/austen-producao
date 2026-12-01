import type {
  ApontamentoProducaoRow,
  CronogramaPausaRow,
  LogEditRow,
  MaquinaDbRow,
  MensagemApontamentoRow,
  OcorrenciaProducaoRow,
  OperacaoCanonicaRow,
  PresencaApontamentoRow,
  SegundoProcessoPausadoRow,
  SessaoTrabalhoRow,
} from '../types/database';

type GenericRow = Record<string, unknown>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseCompatRow = any;

interface ColaboradorMockRow {
  id: string;
  nome_operacional: string;
  nome: string;
  nome_completo: string;
  cargo: string;
  status: string;
}

interface MockDatabaseState {
  apontamentos_producao: ApontamentoProducaoRow[];
  sessoes_trabalho: SessaoTrabalhoRow[];
  operacoes_canonicas: OperacaoCanonicaRow[];
  colaboradores: ColaboradorMockRow[];
  maquinas: MaquinaDbRow[];
  cronograma_pausas: CronogramaPausaRow[];
  ocorrencias_producao: OcorrenciaProducaoRow[];
  austen_segundo_processo_pausado: SegundoProcessoPausadoRow[];
  log_edit: LogEditRow[];
  presenca_apontamento: PresencaApontamentoRow[];
  mensagens_apontamento: MensagemApontamentoRow[];
  extraTables: Record<string, GenericRow[]>;
}

const STORAGE_KEY = 'austen_apontamento_mock_db_v1';
const AUTH_STORAGE_KEY = 'austen_apontamento_mock_auth_v1';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getLocalIsoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function getTimeMinutesAgo(minsAgo: number): string {
  const d = new Date(Date.now() - minsAgo * 60_000);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function getIsoMinutesAgo(minsAgo: number): string {
  return new Date(Date.now() - minsAgo * 60_000).toISOString();
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createSeedState(): MockDatabaseState {
  const hoje = getLocalIsoDate(0);
  const ontem = getLocalIsoDate(-1);
  const doisDias = getLocalIsoDate(-2);

  return {
    operacoes_canonicas: [
      { nome: 'MONTAGEM BLOCO HIDRÁULICO VORTEX-M4', categoria: 'MÓDULOS HIDRÁULICOS', tipo_maquina: 'CNC', ativo: true },
      { nome: 'TORQUEAMENTO FLANGE VORTEX-M4', categoria: 'MÓDULOS HIDRÁULICOS', tipo_maquina: 'TORQUÍMETRO', ativo: true },
      { nome: 'TESTE ESTANQUEIDADE VORTEX-M4', categoria: 'MÓDULOS HIDRÁULICOS', tipo_maquina: 'TESTE HIDRÁULICO', ativo: true },
      { nome: 'USINAGEM HASTE ATUADOR SOLARIS-H8', categoria: 'ATUADORES LINEARES', tipo_maquina: 'USINAGEM', ativo: true },
      { nome: 'PRENSAGEM MANCAL SOLARIS-H8', categoria: 'ATUADORES LINEARES', tipo_maquina: 'PRENSA SERVO', ativo: true },
      { nome: 'CALIBRAÇÃO VÁLVULA PROPORCIONAL APEX-S2', categoria: 'DIVERSOS', tipo_maquina: 'TESTE HIDRÁULICO', ativo: true },
      { nome: 'SOLDA LASER CARCAÇA PAINEL NIMBUS-P6', categoria: 'DIVERSOS', tipo_maquina: 'SOLDA LASER', ativo: true },
      { nome: 'FIXAÇÃO CONECTOR CONJUNTO SERVO KRONOS-V9', categoria: 'DIVERSOS', tipo_maquina: 'TORQUÍMETRO', ativo: true },
      { nome: 'USINAGEM CORPO MANIFOLD VORTEX-M4', categoria: 'DIVERSOS', tipo_maquina: 'CNC', ativo: true },
      { nome: 'CALIBRAÇÃO SENSOR INDUTIVO SOLARIS-H8', categoria: 'DIVERSOS', tipo_maquina: 'TESTE HIDRÁULICO', ativo: true },
      { nome: 'MONTAGEM CHICOTE BLINDADO APEX-S2', categoria: 'DIVERSOS', tipo_maquina: 'PRENSA SERVO', ativo: true },
      { nome: 'SOLDA TERMINAL SUBCONJUNTO NIMBUS-P6', categoria: 'DIVERSOS', tipo_maquina: 'SOLDA LASER', ativo: true },
      { nome: 'INSPEÇÃO DIMENSIONAL CARCAÇA KRONOS-V9', categoria: 'DIVERSOS', tipo_maquina: 'CNC', ativo: true },
      { nome: 'ENSAIO ELÉTRICO E CONTROLE FINAL', categoria: 'DIVERSOS', tipo_maquina: 'TESTE HIDRÁULICO', ativo: true },
    ],
    colaboradores: [
      { id: 'col-01', nome_operacional: 'RICARDO NOGUEIRA', nome: 'Ricardo Nogueira', nome_completo: 'Ricardo Nogueira Santos', cargo: 'ELETROMECÂNICO SÊNIOR', status: 'ativo' },
      { id: 'col-02', nome_operacional: 'PATRÍCIA VIANA', nome: 'Patrícia Viana', nome_completo: 'Patrícia Viana Lima', cargo: 'OPERADOR CNC', status: 'ativo' },
      { id: 'col-03', nome_operacional: 'EDUARDO TAVARES', nome: 'Eduardo Tavares', nome_completo: 'Eduardo Tavares Costa', cargo: 'TÉCNICO DE MONTAGEM', status: 'ativo' },
      { id: 'col-04', nome_operacional: 'VANESSA LEMOS', nome: 'Vanessa Lemos', nome_completo: 'Vanessa Lemos Alves', cargo: 'OPERADOR CNC', status: 'ativo' },
      { id: 'col-05', nome_operacional: 'FÁBIO MONTEIRO', nome: 'Fábio Monteiro', nome_completo: 'Fábio Monteiro Martins', cargo: 'ESPECIALISTA EM TESTES', status: 'ativo' },
      { id: 'col-06', nome_operacional: 'SIMONE BARRETO', nome: 'Simone Barreto', nome_completo: 'Simone Barreto Dias', cargo: 'TÉCNICO DE MONTAGEM', status: 'ativo' },
      { id: 'col-07', nome_operacional: 'DIEGO VASQUES', nome: 'Diego Vasques', nome_completo: 'Diego Vasques Ribeiro', cargo: 'INSPETOR METROLÓGICO', status: 'ativo' },
      { id: 'col-08', nome_operacional: 'TATIANE MOURA', nome: 'Tatiane Moura', nome_completo: 'Tatiane Moura Teixeira', cargo: 'LÍDER DE CÉLULA', status: 'ativo' },
      { id: 'col-09', nome_operacional: 'RENATO PAIVA', nome: 'Renato Paiva', nome_completo: 'Renato Paiva Barbosa', cargo: 'TÉCNICO DE MONTAGEM', status: 'ativo' },
      { id: 'col-10', nome_operacional: 'LUCIANA FARIAS', nome: 'Luciana Farias', nome_completo: 'Luciana Farias Cunha', cargo: 'ELETROMECÂNICO SÊNIOR', status: 'ativo' },
    ],
    maquinas: [
      { id: 'maq-01', num_maquina: 'MQ-01', numero: '01', tipo_maquina: 'CNC', operadora_nome: 'RICARDO NOGUEIRA', operacao_nome: 'MONTAGEM BLOCO HIDRÁULICO VORTEX-M4', codigo_manual_curto: 'M01', status_operacional: 'ativa' },
      { id: 'maq-02', num_maquina: 'MQ-02', numero: '02', tipo_maquina: 'USINAGEM', operadora_nome: 'PATRÍCIA VIANA', operacao_nome: 'USINAGEM HASTE ATUADOR SOLARIS-H8', codigo_manual_curto: 'M02', status_operacional: 'ativa' },
      { id: 'maq-03', num_maquina: 'MQ-03', numero: '03', tipo_maquina: 'TORQUÍMETRO', operadora_nome: 'EDUARDO TAVARES', operacao_nome: 'TORQUEAMENTO FLANGE VORTEX-M4', codigo_manual_curto: 'M03', status_operacional: 'ativa' },
      { id: 'maq-04', num_maquina: 'MQ-04', numero: '04', tipo_maquina: 'SOLDA LASER', operadora_nome: 'VANESSA LEMOS', operacao_nome: 'SOLDA LASER CARCAÇA PAINEL NIMBUS-P6', codigo_manual_curto: 'M04', status_operacional: 'ativa' },
      { id: 'maq-05', num_maquina: 'MQ-05', numero: '05', tipo_maquina: 'TESTE HIDRÁULICO', operadora_nome: 'FÁBIO MONTEIRO', operacao_nome: 'CALIBRAÇÃO VÁLVULA PROPORCIONAL APEX-S2', codigo_manual_curto: 'M05', status_operacional: 'manutencao' },
      { id: 'maq-06', num_maquina: 'MQ-06', numero: '06', tipo_maquina: 'PRENSA SERVO', operadora_nome: 'SIMONE BARRETO', operacao_nome: 'PRENSAGEM MANCAL SOLARIS-H8', codigo_manual_curto: 'M06', status_operacional: 'ativa' },
      { id: 'maq-07', num_maquina: 'MQ-07', numero: '07', tipo_maquina: 'TESTE HIDRÁULICO', operadora_nome: 'DIEGO VASQUES', operacao_nome: 'CALIBRAÇÃO SENSOR INDUTIVO SOLARIS-H8', codigo_manual_curto: 'M07', status_operacional: 'ativa' },
      { id: 'maq-08', num_maquina: 'MQ-08', numero: '08', tipo_maquina: 'CNC', operadora_nome: 'TATIANE MOURA', operacao_nome: 'USINAGEM CORPO MANIFOLD VORTEX-M4', codigo_manual_curto: 'M08', status_operacional: 'ativa' },
      { id: 'maq-09', num_maquina: 'MQ-09', numero: '09', tipo_maquina: 'PRENSA SERVO', operadora_nome: 'RENATO PAIVA', operacao_nome: 'MONTAGEM CHICOTE BLINDADO APEX-S2', codigo_manual_curto: 'M09', status_operacional: 'disponivel' },
      { id: 'maq-10', num_maquina: 'MQ-10', numero: '10', tipo_maquina: 'SOLDA LASER', operadora_nome: 'LUCIANA FARIAS', operacao_nome: 'SOLDA TERMINAL SUBCONJUNTO NIMBUS-P6', codigo_manual_curto: 'M10', status_operacional: 'disponivel' },
    ],
    cronograma_pausas: [
      { operadora_nome: 'RICARDO NOGUEIRA', cafe_manha_inicio: '09:00', cafe_manha_fim: '09:15', almoco_inicio: '12:00', almoco_fim: '13:00', cafe_tarde_inicio: '15:30', cafe_tarde_fim: '15:45' },
      { operadora_nome: 'PATRÍCIA VIANA', cafe_manha_inicio: '09:15', cafe_manha_fim: '09:30', almoco_inicio: '12:00', almoco_fim: '13:00', cafe_tarde_inicio: '15:45', cafe_tarde_fim: '16:00' },
      { operadora_nome: 'EDUARDO TAVARES', cafe_manha_inicio: '09:00', cafe_manha_fim: '09:15', almoco_inicio: '11:30', almoco_fim: '12:30', cafe_tarde_inicio: '15:30', cafe_tarde_fim: '15:45' },
      { operadora_nome: 'VANESSA LEMOS', cafe_manha_inicio: '09:15', cafe_manha_fim: '09:30', almoco_inicio: '12:30', almoco_fim: '13:30', cafe_tarde_inicio: '15:45', cafe_tarde_fim: '16:00' },
    ],
    sessoes_trabalho: [
      {
        id: 'sess-01',
        data: hoje,
        num_maquina: 'MQ-01',
        codigo_manual_curto: 'M01',
        operadora_nome: 'RICARDO NOGUEIRA',
        operacao_nome: 'MONTAGEM BLOCO HIDRÁULICO VORTEX-M4',
        lote: 'L-401',
        lado: 'ÚNICO',
        tipo_maquina: 'CNC',
        hora_extra: 'NAO',
        horario_inicio: getTimeMinutesAgo(54),
        materia_prima_inicial: 120,
        observacao: 'Sessão em andamento — linha principal',
        apontadora_nome: 'Patrícia',
        created_at: getIsoMinutesAgo(54),
      },
      {
        id: 'sess-02',
        data: hoje,
        num_maquina: 'MQ-02',
        codigo_manual_curto: 'M02',
        operadora_nome: 'PATRÍCIA VIANA',
        operacao_nome: 'USINAGEM HASTE ATUADOR SOLARIS-H8',
        lote: 'L-402',
        lado: 'D',
        tipo_maquina: 'USINAGEM',
        hora_extra: 'NAO',
        horario_inicio: getTimeMinutesAgo(38),
        materia_prima_inicial: 90,
        observacao: 'Lote prioritário expedição',
        apontadora_nome: 'Patrícia',
        created_at: getIsoMinutesAgo(38),
      },
      {
        id: 'sess-03',
        data: hoje,
        num_maquina: 'MQ-04',
        codigo_manual_curto: 'M04',
        operadora_nome: 'VANESSA LEMOS',
        operacao_nome: 'SOLDA LASER CARCAÇA PAINEL NIMBUS-P6',
        lote: 'L-403',
        lado: 'ÚNICO',
        tipo_maquina: 'SOLDA LASER',
        hora_extra: 'NAO',
        horario_inicio: getTimeMinutesAgo(21),
        materia_prima_inicial: 150,
        observacao: 'Acabamento contínuo',
        apontadora_nome: 'Eduardo',
        created_at: getIsoMinutesAgo(21),
      },
    ],
    apontamentos_producao: [
      {
        id: 'ap-101',
        data: hoje,
        num_maquina: 'MQ-01',
        operadora_nome: 'RICARDO NOGUEIRA',
        operacao_nome: 'MONTAGEM BLOCO HIDRÁULICO VORTEX-M4',
        tipo_maquina: 'CNC',
        lote: 'L-400',
        lado: 'ÚNICO',
        codigo_manual_curto: 'M01',
        hora_extra: 'NAO',
        horario_inicio: '07:30',
        horario_termino: '09:00',
        parada_refeicao: 'NAO',
        producao_conforme: 148,
        retrabalho_proprio: 2,
        retrabalho_terceiro: 0,
        refugo: 1,
        materia_prima_inicial: 151,
        motivo_ocorrencia: null,
        observacao: 'Ritmo estável no primeiro bloco',
        user_id: '5ee90204-e112-4f4a-9760-e6d38de4f039',
        apontadora_nome: 'Patrícia',
        status: 'concluido',
        created_at: `${hoje}T09:02:00.000Z`,
      },
      {
        id: 'ap-102',
        data: hoje,
        num_maquina: 'MQ-03',
        operadora_nome: 'EDUARDO TAVARES',
        operacao_nome: 'TORQUEAMENTO FLANGE VORTEX-M4',
        tipo_maquina: 'TORQUÍMETRO',
        lote: 'L-401',
        lado: 'ÚNICO',
        codigo_manual_curto: 'M03',
        hora_extra: 'NAO',
        horario_inicio: '07:30',
        horario_termino: '10:15',
        parada_refeicao: 'CAFÉ MANHÃ (15m)',
        producao_conforme: 210,
        retrabalho_proprio: 4,
        retrabalho_terceiro: 1,
        refugo: 0,
        materia_prima_inicial: 215,
        motivo_ocorrencia: null,
        observacao: 'Desconto de pausa café aplicado automaticamente',
        user_id: '5ee90204-e112-4f4a-9760-e6d38de4f039',
        apontadora_nome: 'Patrícia',
        status: 'concluido',
        created_at: `${hoje}T10:17:00.000Z`,
      },
      {
        id: 'ap-103',
        data: hoje,
        num_maquina: 'MQ-06',
        operadora_nome: 'SIMONE BARRETO',
        operacao_nome: 'PRENSAGEM MANCAL SOLARIS-H8',
        tipo_maquina: 'PRENSA SERVO',
        lote: 'L-402',
        lado: 'ÚNICO',
        codigo_manual_curto: 'M06',
        hora_extra: 'NAO',
        horario_inicio: '08:00',
        horario_termino: '10:30',
        parada_refeicao: 'NAO',
        producao_conforme: 175,
        retrabalho_proprio: 0,
        retrabalho_terceiro: 2,
        refugo: 1,
        materia_prima_inicial: 178,
        motivo_ocorrencia: 'Ajuste de curso do servoatuador',
        observacao: 'Lote entregue à metrologia',
        user_id: 'b285eed9-209d-4ca3-b0d2-2214735ecd6d',
        apontadora_nome: 'Eduardo',
        status: 'concluido',
        created_at: `${hoje}T10:32:00.000Z`,
      },
      {
        id: 'ap-104',
        data: hoje,
        num_maquina: 'MQ-08',
        operadora_nome: 'TATIANE MOURA',
        operacao_nome: 'USINAGEM CORPO MANIFOLD VORTEX-M4',
        tipo_maquina: 'CNC',
        lote: 'L-403',
        lado: 'E',
        codigo_manual_curto: 'M08',
        hora_extra: 'NAO',
        horario_inicio: '07:45',
        horario_termino: '09:50',
        parada_refeicao: 'NAO',
        producao_conforme: 132,
        retrabalho_proprio: 3,
        retrabalho_terceiro: 0,
        refugo: 2,
        materia_prima_inicial: 137,
        motivo_ocorrencia: null,
        observacao: 'Usinagem CNC validada',
        user_id: '5ee90204-e112-4f4a-9760-e6d38de4f039',
        apontadora_nome: 'Patrícia',
        status: 'concluido',
        created_at: `${hoje}T09:52:00.000Z`,
      },
      {
        id: 'ap-105',
        data: hoje,
        num_maquina: 'MQ-05',
        operadora_nome: 'FÁBIO MONTEIRO',
        operacao_nome: 'CALIBRAÇÃO VÁLVULA PROPORCIONAL APEX-S2',
        tipo_maquina: 'TESTE HIDRÁULICO',
        lote: 'L-402',
        lado: 'D',
        codigo_manual_curto: 'M05',
        hora_extra: 'NAO',
        horario_inicio: '07:30',
        horario_termino: '08:40',
        parada_refeicao: 'NAO',
        producao_conforme: 88,
        retrabalho_proprio: 1,
        retrabalho_terceiro: 0,
        refugo: 0,
        materia_prima_inicial: 140,
        motivo_ocorrencia: 'Chamado de manutenção preventiva',
        observacao: 'Encerramento antecipado para aferição do transdutor',
        user_id: 'b285eed9-209d-4ca3-b0d2-2214735ecd6d',
        apontadora_nome: 'Eduardo',
        status: 'concluido',
        created_at: `${hoje}T08:45:00.000Z`,
      },
      {
        id: 'ap-201',
        data: ontem,
        num_maquina: 'MQ-01',
        operadora_nome: 'RICARDO NOGUEIRA',
        operacao_nome: 'MONTAGEM BLOCO HIDRÁULICO VORTEX-M4',
        tipo_maquina: 'CNC',
        lote: 'L-398',
        lado: 'ÚNICO',
        codigo_manual_curto: 'M01',
        hora_extra: 'SIM',
        horario_inicio: '13:00',
        horario_termino: '18:10',
        parada_refeicao: 'CAFÉ TARDE (15m)',
        producao_conforme: 420,
        retrabalho_proprio: 5,
        retrabalho_terceiro: 2,
        refugo: 3,
        materia_prima_inicial: 430,
        motivo_ocorrencia: null,
        observacao: 'Hora extra autorizada para fechamento de pedido',
        user_id: '5ee90204-e112-4f4a-9760-e6d38de4f039',
        apontadora_nome: 'Patrícia',
        status: 'concluido',
        created_at: `${ontem}T18:12:00.000Z`,
      },
      {
        id: 'ap-202',
        data: ontem,
        num_maquina: 'MQ-02',
        operadora_nome: 'PATRÍCIA VIANA',
        operacao_nome: 'USINAGEM HASTE ATUADOR SOLARIS-H8',
        tipo_maquina: 'USINAGEM',
        lote: 'L-399',
        lado: 'E',
        codigo_manual_curto: 'M02',
        hora_extra: 'NAO',
        horario_inicio: '07:30',
        horario_termino: '11:50',
        parada_refeicao: 'NAO',
        producao_conforme: 360,
        retrabalho_proprio: 4,
        retrabalho_terceiro: 0,
        refugo: 1,
        materia_prima_inicial: 365,
        motivo_ocorrencia: null,
        observacao: 'Turno manhã completo',
        user_id: '5ee90204-e112-4f4a-9760-e6d38de4f039',
        apontadora_nome: 'Patrícia',
        status: 'concluido',
        created_at: `${ontem}T11:55:00.000Z`,
      },
      {
        id: 'ap-203',
        data: doisDias,
        num_maquina: 'MQ-07',
        operadora_nome: 'DIEGO VASQUES',
        operacao_nome: 'CALIBRAÇÃO SENSOR INDUTIVO SOLARIS-H8',
        tipo_maquina: 'TESTE HIDRÁULICO',
        lote: 'L-395',
        lado: 'ÚNICO',
        codigo_manual_curto: 'M07',
        hora_extra: 'NAO',
        horario_inicio: '07:30',
        horario_termino: '16:45',
        parada_refeicao: 'ALMOÇO (60m)',
        producao_conforme: 510,
        retrabalho_proprio: 6,
        retrabalho_terceiro: 1,
        refugo: 2,
        materia_prima_inicial: 519,
        motivo_ocorrencia: null,
        observacao: 'Produção integral do lote L-395',
        user_id: 'b285eed9-209d-4ca3-b0d2-2214735ecd6d',
        apontadora_nome: 'Eduardo',
        status: 'concluido',
        created_at: `${doisDias}T16:50:00.000Z`,
      },
    ],
    ocorrencias_producao: [
      {
        id: 'oc-01',
        num_maquina: 'MQ-05',
        operadora_nome: 'FÁBIO MONTEIRO',
        operacao_nome: 'CALIBRAÇÃO VÁLVULA PROPORCIONAL APEX-S2',
        tipo_ocorrencia: 'manutencao',
        descricao: 'Desalinhamento na válvula de alívio da bancada',
        horario_inicio: '08:40',
        data_ocorrencia: hoje,
        status: 'pendente',
        created_at: `${hoje}T08:41:00.000Z`,
      },
      {
        id: 'oc-02',
        num_maquina: 'MQ-05',
        operadora_nome: 'FÁBIO MONTEIRO',
        operacao_nome: 'CALIBRAÇÃO VÁLVULA PROPORCIONAL APEX-S2',
        tipo_ocorrencia: 'finalizacao_antecipada',
        descricao: 'Finalização antecipada por parada técnica',
        horario_inicio: '08:40',
        data_ocorrencia: hoje,
        status: 'registrado',
        created_at: `${hoje}T08:42:00.000Z`,
      },
    ],
    austen_segundo_processo_pausado: [
      {
        id: 'sp-01',
        num_maquina: 'MQ-03',
        operadora_nome: 'EDUARDO TAVARES',
        operacao_nome: 'TORQUEAMENTO FLANGE VORTEX-M4',
        lote: 'L-401',
        lado: 'ÚNICO',
        tipo_maquina: 'TORQUÍMETRO',
        hora_extra: 'NAO',
        horario_inicio_original: '07:30',
        horario_pausa: '09:40',
        materia_prima_inicial: 110,
        codigo_manual_curto: 'M03',
        observacao: 'Pausado para atendimento de lote urgente',
        apontadora_nome: 'Patrícia',
        status: 'pausado',
        created_at: `${hoje}T09:40:00.000Z`,
      },
    ],
    log_edit: [
      {
        id: 'log-01',
        data: hoje,
        hora: '09:18',
        usuario_login: 'patricia.turno1@austen.demo',
        usuario_nome: 'Patrícia',
        prova_senha: 'OK',
        como_era: { producao_conforme: 145, retrabalho_proprio: 5 },
        como_ficou: { producao_conforme: 148, retrabalho_proprio: 2 },
        campos_alterados: [
          { campo: 'producao_conforme', label: 'Produção Conforme', como_era: 145, como_ficou: 148 },
          { campo: 'retrabalho_proprio', label: 'Retrabalho Próprio', como_era: 5, como_ficou: 2 },
        ],
        registro_id: 'ap-101',
        operadora_nome: 'RICARDO NOGUEIRA',
        operacao_nome: 'MONTAGEM BLOCO HIDRÁULICO VORTEX-M4',
        num_maquina: 'MQ-01',
        lote: 'L-400',
        data_producao: hoje,
        acao: 'EDICAO_APONTAMENTO',
        created_at: `${hoje}T09:18:00.000Z`,
      },
      {
        id: 'log-02',
        data: ontem,
        hora: '18:20',
        usuario_login: 'eduardo.montagem@austen.demo',
        usuario_nome: 'Eduardo',
        prova_senha: 'OK',
        como_era: { horario_termino: '18:00', hora_extra: 'NAO' },
        como_ficou: { horario_termino: '18:10', hora_extra: 'SIM' },
        campos_alterados: [
          { campo: 'horario_termino', label: 'Horário Término', como_era: '18:00', como_ficou: '18:10' },
          { campo: 'hora_extra', label: 'Hora Extra', como_era: 'NAO', como_ficou: 'SIM' },
        ],
        registro_id: 'ap-201',
        operadora_nome: 'RICARDO NOGUEIRA',
        operacao_nome: 'MONTAGEM BLOCO HIDRÁULICO VORTEX-M4',
        num_maquina: 'MQ-01',
        lote: 'L-398',
        data_producao: ontem,
        acao: 'EDICAO_APONTAMENTO',
        created_at: `${ontem}T18:20:00.000Z`,
      },
    ],
    presenca_apontamento: [
      {
        user_key: 'patricia.turno1@austen.demo',
        apontadora_nome: 'Patrícia (Turno 1)',
        email: 'patricia.turno1@austen.demo',
        ultimo_sinal: getIsoMinutesAgo(1),
        status: 'online',
        bateria: 92,
        carregando: false,
      },
      {
        user_key: 'eduardo.montagem@austen.demo',
        apontadora_nome: 'Eduardo (Montagem A)',
        email: 'eduardo.montagem@austen.demo',
        ultimo_sinal: getIsoMinutesAgo(2),
        status: 'online',
        bateria: 78,
        carregando: true,
      },
      {
        user_key: 'admin@austen.local',
        apontadora_nome: 'Supervisor Austen',
        email: 'admin@austen.local',
        ultimo_sinal: getIsoMinutesAgo(0),
        status: 'online',
        bateria: 100,
        carregando: true,
      },
    ],
    mensagens_apontamento: [
      {
        id: 'msg-01',
        remetente: 'Supervisor Austen',
        destinatario: 'Patrícia',
        mensagem: 'Priorizar lote L-402 na Usinagem MQ-02 antes das 14h.',
        created_at: getIsoMinutesAgo(25),
      },
      {
        id: 'msg-02',
        remetente: 'Patrícia',
        destinatario: 'Supervisor Austen',
        mensagem: 'Lote L-401 já está em andamento na MQ-01 e MQ-03.',
        created_at: getIsoMinutesAgo(15),
      },
    ],
    extraTables: {},
  };
}

let memoryState: MockDatabaseState | null = null;

function cloneDeep<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

function loadState(): MockDatabaseState {
  if (memoryState) return memoryState;

  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<MockDatabaseState>;
        const seed = createSeedState();
        memoryState = {
          ...seed,
          ...parsed,
          extraTables: parsed.extraTables || {},
        };
        return memoryState;
      }
    } catch {
      memoryState = null;
    }
  }

  memoryState = createSeedState();
  saveState(memoryState);
  return memoryState;
}

function saveState(state: MockDatabaseState): void {
  memoryState = state;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      void 0;
    }
  }
}

function getTableRows(state: MockDatabaseState, table: string): GenericRow[] {
  switch (table) {
    case 'apontamentos_producao':
      return state.apontamentos_producao as unknown as GenericRow[];
    case 'sessoes_trabalho':
      return state.sessoes_trabalho as unknown as GenericRow[];
    case 'operacoes_canonicas':
      return state.operacoes_canonicas as unknown as GenericRow[];
    case 'colaboradores':
      return state.colaboradores as unknown as GenericRow[];
    case 'maquinas':
      return state.maquinas as unknown as GenericRow[];
    case 'cronograma_pausas':
      return state.cronograma_pausas as unknown as GenericRow[];
    case 'ocorrencias_producao':
      return state.ocorrencias_producao as unknown as GenericRow[];
    case 'austen_segundo_processo_pausado':
      return state.austen_segundo_processo_pausado as unknown as GenericRow[];
    case 'log_edit':
      return state.log_edit as unknown as GenericRow[];
    case 'presenca_apontamento':
      return state.presenca_apontamento as unknown as GenericRow[];
    case 'mensagens_apontamento':
      return state.mensagens_apontamento as unknown as GenericRow[];
    default:
      if (!state.extraTables[table]) {
        state.extraTables[table] = [];
      }
      return state.extraTables[table];
  }
}

function setTableRows(state: MockDatabaseState, table: string, rows: GenericRow[]): void {
  switch (table) {
    case 'apontamentos_producao':
      state.apontamentos_producao = rows as unknown as ApontamentoProducaoRow[];
      break;
    case 'sessoes_trabalho':
      state.sessoes_trabalho = rows as unknown as SessaoTrabalhoRow[];
      break;
    case 'operacoes_canonicas':
      state.operacoes_canonicas = rows as unknown as OperacaoCanonicaRow[];
      break;
    case 'colaboradores':
      state.colaboradores = rows as unknown as ColaboradorMockRow[];
      break;
    case 'maquinas':
      state.maquinas = rows as unknown as MaquinaDbRow[];
      break;
    case 'cronograma_pausas':
      state.cronograma_pausas = rows as unknown as CronogramaPausaRow[];
      break;
    case 'ocorrencias_producao':
      state.ocorrencias_producao = rows as unknown as OcorrenciaProducaoRow[];
      break;
    case 'austen_segundo_processo_pausado':
      state.austen_segundo_processo_pausado = rows as unknown as SegundoProcessoPausadoRow[];
      break;
    case 'log_edit':
      state.log_edit = rows as unknown as LogEditRow[];
      break;
    case 'presenca_apontamento':
      state.presenca_apontamento = rows as unknown as PresencaApontamentoRow[];
      break;
    case 'mensagens_apontamento':
      state.mensagens_apontamento = rows as unknown as MensagemApontamentoRow[];
      break;
    default:
      state.extraTables[table] = rows;
      break;
  }
}

export function resetMockDb(): void {
  const seed = createSeedState();
  saveState(seed);
}

// --- Realtime Event Bus ---
export interface RealtimePayload {
  eventType?: string;
  table?: string;
  new: SupabaseCompatRow;
  old: SupabaseCompatRow;
  event?: string;
  payload?: unknown;
}

type PostgresListener = {
  table: string;
  event: string;
  callback: (payload: RealtimePayload) => void;
};

type BroadcastListener = {
  channelName: string;
  event: string;
  callback: (payload: RealtimePayload) => void;
};

const postgresListeners = new Set<PostgresListener>();
const broadcastListeners = new Set<BroadcastListener>();

function emitTableChange(
  table: string,
  eventType: 'INSERT' | 'UPDATE' | 'DELETE',
  newRow: GenericRow,
  oldRow: GenericRow = {}
) {
  postgresListeners.forEach((listener) => {
    if (listener.table === '*' || listener.table === table) {
      if (listener.event === '*' || listener.event.toUpperCase() === eventType) {
        try {
          listener.callback({ eventType, table, new: cloneDeep(newRow), old: cloneDeep(oldRow) });
        } catch {
          void 0;
        }
      }
    }
  });
}

function emitBroadcast(channelName: string, event: string, payload: unknown) {
  broadcastListeners.forEach((listener) => {
    if (listener.channelName === channelName && (listener.event === '*' || listener.event === event)) {
      try {
        listener.callback({ event, payload, new: {}, old: {} });
      } catch {
        void 0;
      }
    }
  });
}

// --- Query Builder ---
type FilterFn = (row: GenericRow) => boolean;

function parseOrExpression(expr: string): FilterFn {
  const parts = expr.split(',').map((p) => p.trim()).filter(Boolean);
  return (row: GenericRow) =>
    parts.some((part) => {
      const match = part.match(/^([^.]+)\.(eq|neq|ilike|like)\.(.+)$/i);
      if (!match) return false;
      const [, col, op, rawVal] = match;
      const val = row[col];
      const valStr = val === null || val === undefined ? '' : String(val);
      if (op.toLowerCase() === 'eq') return valStr === rawVal;
      if (op.toLowerCase() === 'neq') return valStr !== rawVal;
      if (op.toLowerCase() === 'ilike' || op.toLowerCase() === 'like') {
        const needle = rawVal.replace(/%/g, '').toLowerCase();
        return valStr.toLowerCase().includes(needle);
      }
      return false;
    });
}

export interface QueryError {
  message: string;
}

export interface QueryResult<T = SupabaseCompatRow[]> {
  data: T | null;
  error: QueryError | null;
}

class MockQueryBuilder implements PromiseLike<QueryResult<SupabaseCompatRow[]>> {
  private readonly table: string;
  private operation: 'select' | 'insert' | 'update' | 'upsert' | 'delete' = 'select';
  private filters: FilterFn[] = [];
  private orderCol: string | null = null;
  private orderAsc = true;
  private limitCount: number | null = null;
  private mutationPayload: GenericRow[] | GenericRow | null = null;
  private upsertConflictCol = 'id';
  private singleMode: 'none' | 'single' | 'maybeSingle' = 'none';

  constructor(table: string) {
    this.table = table;
  }

  select(_columns = '*'): this {
    if (this.operation !== 'select') {
      return this;
    }
    this.operation = 'select';
    return this;
  }

  insert(rows: object | object[]): this {
    this.operation = 'insert';
    this.mutationPayload = (Array.isArray(rows) ? rows : [rows]) as GenericRow[];
    return this;
  }

  update(patch: object): this {
    this.operation = 'update';
    this.mutationPayload = patch as GenericRow;
    return this;
  }

  upsert(rows: object | object[], options?: { onConflict?: string }): this {
    this.operation = 'upsert';
    this.mutationPayload = (Array.isArray(rows) ? rows : [rows]) as GenericRow[];
    if (options?.onConflict) {
      this.upsertConflictCol = options.onConflict;
    }
    return this;
  }

  delete(): this {
    this.operation = 'delete';
    return this;
  }

  eq(col: string, val: unknown): this {
    this.filters.push((row) => String(row[col] ?? '') === String(val ?? ''));
    return this;
  }

  neq(col: string, val: unknown): this {
    this.filters.push((row) => String(row[col] ?? '') !== String(val ?? ''));
    return this;
  }

  not(col: string, op: string, val: unknown): this {
    const cleanOp = op.toLowerCase();
    if (cleanOp === 'is' && val === null) {
      this.filters.push((row) => row[col] !== null && row[col] !== undefined);
    } else if (cleanOp === 'eq') {
      this.filters.push((row) => String(row[col] ?? '') !== String(val ?? ''));
    } else {
      this.filters.push((row) => String(row[col] ?? '') !== String(val ?? ''));
    }
    return this;
  }

  in(col: string, values: unknown[]): this {
    const set = new Set(values.map((v) => String(v).toLowerCase()));
    this.filters.push((row) => set.has(String(row[col] ?? '').toLowerCase()));
    return this;
  }

  ilike(col: string, pattern: string): this {
    const needle = String(pattern).replace(/%/g, '').toLowerCase();
    this.filters.push((row) => String(row[col] ?? '').toLowerCase().includes(needle));
    return this;
  }

  gte(col: string, val: unknown): this {
    this.filters.push((row) => String(row[col] ?? '') >= String(val ?? ''));
    return this;
  }

  lte(col: string, val: unknown): this {
    this.filters.push((row) => String(row[col] ?? '') <= String(val ?? ''));
    return this;
  }

  or(expr: string): this {
    this.filters.push(parseOrExpression(expr));
    return this;
  }

  order(col: string, opts?: { ascending?: boolean }): this {
    this.orderCol = col;
    this.orderAsc = opts?.ascending !== false;
    return this;
  }

  limit(n: number): this {
    this.limitCount = n;
    return this;
  }

  async single(): Promise<QueryResult<SupabaseCompatRow>> {
    this.singleMode = 'single';
    const res = await this.execute();
    const row = Array.isArray(res.data) ? res.data[0] : res.data;
    if (!row) {
      return { data: null, error: res.error || { message: 'Registro não encontrado.' } };
    }
    return { data: row, error: null };
  }

  async maybeSingle(): Promise<QueryResult<SupabaseCompatRow>> {
    this.singleMode = 'maybeSingle';
    const res = await this.execute();
    const row = Array.isArray(res.data) ? (res.data[0] ?? null) : res.data;
    return { data: row, error: res.error };
  }

  then<TResult1 = QueryResult<SupabaseCompatRow[]>, TResult2 = never>(
    onfulfilled?: ((value: QueryResult<SupabaseCompatRow[]>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  private async execute(): Promise<QueryResult<GenericRow[]>> {
    const state = loadState();
    const tableRows = getTableRows(state, this.table);
    const matches = (row: GenericRow) => this.filters.every((fn) => fn(row));

    if (this.operation === 'select') {
      let result = tableRows.filter(matches).map((r) => cloneDeep(r));
      if (this.orderCol) {
        const col = this.orderCol;
        const asc = this.orderAsc;
        result.sort((a, b) => {
          const va = String(a[col] ?? '');
          const vb = String(b[col] ?? '');
          return asc ? va.localeCompare(vb) : vb.localeCompare(va);
        });
      }
      if (this.limitCount !== null) {
        result = result.slice(0, this.limitCount);
      }
      if (this.singleMode === 'single' && result.length === 0) {
        return { data: [], error: { message: 'Registro não encontrado.' } };
      }
      return { data: result, error: null };
    }

    if (this.operation === 'insert') {
      const incoming = (this.mutationPayload as GenericRow[]) || [];
      const inserted = incoming.map((item) => {
        const row: GenericRow = {
          id: item.id ?? createId(this.table.slice(0, 3)),
          created_at: item.created_at ?? new Date().toISOString(),
          ...cloneDeep(item),
        };
        tableRows.unshift(row);
        emitTableChange(this.table, 'INSERT', row);
        return cloneDeep(row);
      });
      saveState(state);
      return { data: inserted, error: null };
    }

    if (this.operation === 'update') {
      const patch = (this.mutationPayload as GenericRow) || {};
      const updated: GenericRow[] = [];
      for (let i = 0; i < tableRows.length; i++) {
        if (matches(tableRows[i])) {
          const oldRow = cloneDeep(tableRows[i]);
          const nextRow = { ...tableRows[i], ...cloneDeep(patch), updated_at: new Date().toISOString() };
          tableRows[i] = nextRow;
          updated.push(cloneDeep(nextRow));
          emitTableChange(this.table, 'UPDATE', nextRow, oldRow);
        }
      }
      saveState(state);
      return { data: updated, error: null };
    }

    if (this.operation === 'upsert') {
      const incoming = (this.mutationPayload as GenericRow[]) || [];
      const conflictKey = this.upsertConflictCol;
      const resultRows: GenericRow[] = [];
      for (const item of incoming) {
        const idx = tableRows.findIndex(
          (r) => r[conflictKey] !== undefined && String(r[conflictKey]) === String(item[conflictKey])
        );
        if (idx >= 0) {
          const oldRow = cloneDeep(tableRows[idx]);
          tableRows[idx] = { ...tableRows[idx], ...cloneDeep(item) };
          emitTableChange(this.table, 'UPDATE', tableRows[idx], oldRow);
          resultRows.push(cloneDeep(tableRows[idx]));
        } else {
          const row: GenericRow = {
            id: item.id ?? createId(this.table.slice(0, 3)),
            created_at: item.created_at ?? new Date().toISOString(),
            ...cloneDeep(item),
          };
          tableRows.unshift(row);
          emitTableChange(this.table, 'INSERT', row);
          resultRows.push(cloneDeep(row));
        }
      }
      saveState(state);
      return { data: resultRows, error: null };
    }

    if (this.operation === 'delete') {
      const remaining: GenericRow[] = [];
      const deleted: GenericRow[] = [];
      for (const row of tableRows) {
        if (matches(row)) {
          deleted.push(cloneDeep(row));
          emitTableChange(this.table, 'DELETE', {}, row);
        } else {
          remaining.push(row);
        }
      }
      setTableRows(state, this.table, remaining);
      saveState(state);
      return { data: deleted, error: null };
    }

    return { data: [], error: null };
  }
}

// --- Mock Auth ---
interface MockUser {
  id: string;
  uid: string;
  email: string;
  created_at: string;
}

function getStoredAuthUser(): MockUser | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as MockUser) : null;
  } catch {
    return null;
  }
}

function setStoredAuthUser(user: MockUser | null): void {
  if (typeof localStorage === 'undefined') return;
  if (user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

const VALID_DEMO_PASSWORDS = new Set(['austen123', '123456', 'admin', 'demo', 'austen2026']);

export const mockSupabaseClient = {
  from(table: string) {
    return new MockQueryBuilder(table);
  },

  schema(_schemaName: string) {
    return {
      from(table: string) {
        return new MockQueryBuilder(table);
      },
    };
  },

  async rpc(fnName: string, params?: Record<string, unknown>): Promise<{ data: unknown; error: QueryError | null }> {
    const senha = String(params?.p_senha ?? '').trim();
    if (fnName === 'verificar_senha_logs') {
      if (VALID_DEMO_PASSWORDS.has(senha)) {
        return { data: { autorizado: true, email: 'auditoria@austen.local' }, error: null };
      }
      return {
        data: { autorizado: false, erro: 'Senha incorreta. (Demo: use austen123 ou 123456)' },
        error: null,
      };
    }

    if (fnName === 'verificar_senha_segundo_processo') {
      if (VALID_DEMO_PASSWORDS.has(senha)) {
        return { data: { autorizado: true }, error: null };
      }
      return {
        data: { autorizado: false, erro: 'Senha incorreta. (Demo: use austen123 ou 123456)' },
        error: null,
      };
    }

    return { data: null, error: { message: `RPC ${fnName} não implementada no mock.` } };
  },

  channel(channelName: string) {
    const localPgListeners: PostgresListener[] = [];
    const localBcListeners: BroadcastListener[] = [];

    const ch = {
      channelName,
      on(
        type: 'postgres_changes' | 'broadcast' | string,
        filter: { event?: string; table?: string; schema?: string },
        callback: (payload: RealtimePayload) => void
      ) {
        if (type === 'postgres_changes') {
          const entry: PostgresListener = {
            table: filter?.table || '*',
            event: filter?.event || '*',
            callback,
          };
          localPgListeners.push(entry);
          postgresListeners.add(entry);
        } else if (type === 'broadcast') {
          const entry: BroadcastListener = {
            channelName,
            event: filter?.event || '*',
            callback,
          };
          localBcListeners.push(entry);
          broadcastListeners.add(entry);
        }
        return ch;
      },
      subscribe(_cb?: (status: string) => void) {
        if (typeof _cb === 'function') {
          _cb('SUBSCRIBED');
        }
        return ch;
      },
      async send(msg: { type?: string; event?: string; payload?: unknown }) {
        if (msg?.type === 'broadcast' && msg.event) {
          emitBroadcast(channelName, msg.event, msg.payload);
        }
        return 'ok';
      },
      unsubscribe() {
        localPgListeners.forEach((l) => postgresListeners.delete(l));
        localBcListeners.forEach((l) => broadcastListeners.delete(l));
      },
    };
    return ch;
  },

  async removeChannel(channel: { unsubscribe?: () => void } | null | undefined) {
    if (channel && typeof channel.unsubscribe === 'function') {
      channel.unsubscribe();
    }
    return 'ok';
  },

  auth: {
    async getSession(): Promise<{
      data: { session: { user: MockUser; access_token: string } | null };
      error: QueryError | null;
    }> {
      const user = getStoredAuthUser();
      return {
        data: {
          session: user ? { user, access_token: 'mock-jwt-token' } : null,
        },
        error: null,
      };
    },
    async getUser(): Promise<{ data: { user: MockUser | null }; error: QueryError | null }> {
      const user = getStoredAuthUser();
      return { data: { user }, error: null };
    },
    async signInWithPassword({ email }: { email: string; password?: string }): Promise<{
      data: { user: MockUser; session: { user: MockUser; access_token: string } };
      error: QueryError | null;
    }> {
      const cleanEmail = (email || 'admin@austen.local').trim().toLowerCase();
      const user: MockUser = {
        id: createId('usr'),
        uid: createId('usr'),
        email: cleanEmail,
        created_at: new Date().toISOString(),
      };
      setStoredAuthUser(user);
      return { data: { user, session: { user, access_token: 'mock-jwt-token' } }, error: null };
    },
    async signUp({ email }: { email: string; password?: string }): Promise<{
      data: { user: MockUser; session: null };
      error: QueryError | null;
    }> {
      const cleanEmail = (email || 'operadora@austen.local').trim().toLowerCase();
      const user: MockUser = {
        id: createId('usr'),
        uid: createId('usr'),
        email: cleanEmail,
        created_at: new Date().toISOString(),
      };
      return { data: { user, session: null }, error: null };
    },
    async updateUser({ password: _password }: { password?: string }): Promise<{
      data: { user: MockUser };
      error: QueryError | null;
    }> {
      const user = getStoredAuthUser() || {
        id: createId('usr'),
        uid: createId('usr'),
        email: 'admin@austen.local',
        created_at: new Date().toISOString(),
      };
      return { data: { user }, error: null };
    },
    async signOut(): Promise<{ error: QueryError | null }> {
      setStoredAuthUser(null);
      return { error: null };
    },
  },
};
