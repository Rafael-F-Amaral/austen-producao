import type { LadoProducao } from '../types/scanner';
import { formatarHora, timeToMinutes } from './tempoProducao';

export function gerarCodigoManualCurto(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function sanitizeInput(text: string, maxLength: number): string {
  if (!text) return '';
  return text.trim().replace(/[<>]/g, '').substring(0, maxLength);
}

export function getSafeErrorMessage(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('violates NOT NULL') || msg.includes('null value in column')) {
    return 'Erro de validação: Campos obrigatórios não foram preenchidos.';
  }
  if (msg.includes('foreign key constraint') || msg.includes('violates foreign key')) {
    return 'Erro de validação: Referência a um registro inexistente no sistema.';
  }
  if (msg.includes('unique constraint') || msg.includes('duplicate key')) {
    return 'Erro de validação: Um registro com estas informações já existe.';
  }
  if (msg.includes('Failed to fetch') || msg.includes('network') || msg.includes('fetch')) {
    return 'Erro de conexão: Não foi possível sincronizar com o banco de dados no momento.';
  }
  return 'Ocorreu um erro interno ao processar a operação. Os dados foram salvos offline se possível.';
}

export interface CenarioAValidationInput {
  operadora: string;
  operacao: string;
  lote: string;
  lado: LadoProducao;
  tipoMaquina: string;
}

export function validarFormularioCenarioA(input: CenarioAValidationInput): string | null {
  if (!input.operadora.trim()) {
    return 'Por favor, informe o Nome da Operadora.';
  }
  if (!input.operacao.trim()) {
    return 'Por favor, informe o Nome da Operação.';
  }
  if (!input.lote.trim()) {
    return 'Por favor, informe o número do Lote.';
  }
  if (!input.lado) {
    return 'Por favor, escolha o Lado de Produção (Esquerdo, Único ou Direito).';
  }
  if (!input.tipoMaquina.trim()) {
    return 'Por favor, informe o Tipo de Máquina.';
  }
  return null;
}

export interface CenarioBValidationInput {
  lote: string;
  lado: LadoProducao;
  prodConforme: number;
  retrabalhoProprio: number;
  retrabalhoTerceiro: number;
  refugo: number;
}

export function validarFormularioCenarioB(input: CenarioBValidationInput): string | null {
  if (!input.lote.trim()) {
    return 'Por favor, informe o Lote de Produção.';
  }
  if (!input.lado) {
    return 'Por favor, selecione o Lado de Produção (Esquerdo, Único ou Direito).';
  }
  if (
    input.prodConforme === 0 &&
    input.retrabalhoProprio === 0 &&
    input.retrabalhoTerceiro === 0 &&
    input.refugo === 0
  ) {
    return 'Por favor, informe a quantidade de Peças Conformes ou Retrabalho.';
  }
  if (
    input.refugo > 0 &&
    input.prodConforme === 0 &&
    input.retrabalhoProprio === 0 &&
    input.retrabalhoTerceiro === 0
  ) {
    return 'Não é permitido apontar apenas refugo. É necessário informar peças conformes ou retrabalho.';
  }
  return null;
}

export interface HorarioInvertidoResult {
  valido: boolean;
  motivo?: 'ANTES_INICIO_SESSAO' | 'ANTES_ULTIMO_APONTAMENTO';
  mensagem?: string;
}

export function validarHorarioTerminoCenarioB(
  horarioInicioSessao: string,
  horarioTerminoSelecionado: string,
  ultimoTerminoBanco: string | null,
  numMaquina: string
): HorarioInvertidoResult {
  const inicioSessaoStr = formatarHora(horarioInicioSessao);
  const inicioMin = timeToMinutes(inicioSessaoStr);
  const terminoMin = timeToMinutes(horarioTerminoSelecionado);

  if (terminoMin <= inicioMin) {
    return {
      valido: false,
      motivo: 'ANTES_INICIO_SESSAO',
      mensagem: `O horário de término (${horarioTerminoSelecionado}) não pode ser anterior ou igual ao início da sessão (${inicioSessaoStr}).\n\nOrientação: Selecione um horário posterior a ${inicioSessaoStr} no relógio para continuar.`,
    };
  }

  if (ultimoTerminoBanco) {
    const ultimoTerminoMin = timeToMinutes(ultimoTerminoBanco);
    if (terminoMin < ultimoTerminoMin) {
      return {
        valido: false,
        motivo: 'ANTES_ULTIMO_APONTAMENTO',
        mensagem: `A Máquina ${numMaquina} já possui apontamentos anteriores registrados até às ${ultimoTerminoBanco} hoje. O término deste apontamento (${horarioTerminoSelecionado}) não pode ser anterior a este horário.\n\nOrientação: Ajuste o relógio para frente a partir de ${ultimoTerminoBanco}.`,
      };
    }
  }

  return { valido: true };
}
