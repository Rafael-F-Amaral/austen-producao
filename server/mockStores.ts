export interface EtiquetaMock {
  id: number;
  codigo_unico: string;
  codigo_d: string;
  codigo_e: string;
  modelo: string;
  tamanho: string;
  unidade: string;
  lote: string;
  quantidade_padrao: number;
}

export const etiquetasDb: EtiquetaMock[] = [
  {
    id: 1,
    codigo_unico: '02100160',
    codigo_d: '02100160-D',
    codigo_e: '02100160-E',
    modelo: 'VORTEX-M4',
    tamanho: '58',
    unidade: 'UNIDADE',
    lote: 'L-101',
    quantidade_padrao: 20,
  },
  {
    id: 2,
    codigo_unico: '02100161',
    codigo_d: '02100161-D',
    codigo_e: '02100161-E',
    modelo: 'VORTEX-M4',
    tamanho: '60',
    unidade: 'UNIDADE',
    lote: 'L-102',
    quantidade_padrao: 30,
  },
  {
    id: 3,
    codigo_unico: '02100162',
    codigo_d: '02100162-D',
    codigo_e: '02100162-E',
    modelo: 'SOLARIS-H8',
    tamanho: '54',
    unidade: 'UNIDADE',
    lote: 'L-103',
    quantidade_padrao: 15,
  },
  {
    id: 4,
    codigo_unico: '02100163',
    codigo_d: '02100163-D',
    codigo_e: '02100163-E',
    modelo: 'SOLARIS-H8',
    tamanho: '56',
    unidade: 'UNIDADE',
    lote: 'L-104',
    quantidade_padrao: 25,
  },
];

export const maquinasBase = [
  {
    id: 'mq-01',
    num_maquina: 'MQ-01',
    operadora_nome: 'RICARDO NOGUEIRA',
    processo: 'USINAGEM CNC',
    operadora_padrao: 'RICARDO NOGUEIRA',
  },
  {
    id: 'mq-02',
    num_maquina: 'MQ-02',
    operadora_nome: 'PATRÍCIA VIANA',
    processo: 'PRENSAGEM',
    operadora_padrao: 'PATRÍCIA VIANA',
  },
  {
    id: 'mq-03',
    num_maquina: 'MQ-03',
    operadora_nome: 'EDUARDO TAVARES',
    processo: 'METROLOGIA',
    operadora_padrao: 'EDUARDO TAVARES',
  },
  {
    id: 'mq-04',
    num_maquina: 'MQ-04',
    operadora_nome: 'VANESSA LEMOS',
    processo: 'SOLDA LASER',
    operadora_padrao: 'VANESSA LEMOS',
  },
  {
    id: 'mq-05',
    num_maquina: 'MQ-05',
    operadora_nome: 'FÁBIO MONTEIRO',
    processo: 'TESTE HIDRÁULICO',
    operadora_padrao: 'FÁBIO MONTEIRO',
  },
  {
    id: 'mq-06',
    num_maquina: 'MQ-06',
    operadora_nome: 'SIMONE BARRETO',
    processo: 'DIVERSOS',
    operadora_padrao: 'SIMONE BARRETO',
  },
  {
    id: 'mq-07',
    num_maquina: 'MQ-07',
    operadora_nome: 'DIEGO VASQUES',
    processo: 'METROLOGIA',
    operadora_padrao: 'DIEGO VASQUES',
  },
  {
    id: 'mq-08',
    num_maquina: 'MQ-08',
    operadora_nome: 'TATIANE MOURA',
    processo: 'USINAGEM CNC',
    operadora_padrao: 'TATIANE MOURA',
  },
];

export const statusTempoRealMaquinas = [
  { num_maquina: 'MQ-01', status: 'PRODUZINDO', pecas_produzidas: 145, oee: 96.2, eficiencia: 96.2 },
  { num_maquina: 'MQ-02', status: 'PRODUZINDO', pecas_produzidas: 180, oee: 92.4, eficiencia: 92.4 },
  { num_maquina: 'MQ-03', status: 'PAUSADA', pecas_produzidas: 98, oee: 88.1, eficiencia: 88.1 },
  { num_maquina: 'MQ-04', status: 'PRODUZINDO', pecas_produzidas: 132, oee: 95.0, eficiencia: 95.0 },
  { num_maquina: 'MQ-05', status: 'MANUTENCAO', pecas_produzidas: 45, oee: 65.2, eficiencia: 65.2 },
  { num_maquina: 'MQ-06', status: 'PRODUZINDO', pecas_produzidas: 112, oee: 91.8, eficiencia: 91.8 },
  { num_maquina: 'MQ-07', status: 'OFFLINE', pecas_produzidas: 0, oee: 0.0, eficiencia: 0.0 },
  { num_maquina: 'MQ-08', status: 'PRODUZINDO', pecas_produzidas: 154, oee: 98.1, eficiencia: 98.1 },
];

export const registroCaixasDb: Array<Record<string, unknown>> = [];
export const apontamentosDb: Array<Record<string, unknown>> = [];
export const sessoesAtivasDb: Array<Record<string, unknown>> = [];
export const registrosProducaoTesteDb: Array<Record<string, unknown>> = [];

export const apontadorasDirectory: Record<string, string> = {
  '5ee90204-e112-4f4a-9760-e6d38de4f039': 'Patrícia',
  'b285eed9-209d-4ca3-b0d2-2214735ecd6d': 'Eduardo',
};
