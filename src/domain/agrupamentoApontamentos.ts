import { resolveApontadoraNome } from '../lib/auth';
import { formatarDataBr } from '../lib/dateUtils';
import { matchSemAcento } from '../lib/stringUtils';
import type { ApontamentoProducaoRow, SessaoTrabalhoRow } from '../types/database';
import { getRegistroProductionTimeMs, parseTimeToDateToday } from './tempoProducao';

export interface ApontamentoBlock {
  key: string;
  data: string;
  num_maquina: string;
  codigo_manual_curto: string;
  operacao_nome: string;
  colaboradora: string;
  apontadora: string;
  processo: string;
  lote: string;
  lado: string;
  somaTotalContado: number;
  somaProdConforme: number;
  somaTotal: number;
  somaRefugo: number;
  somaRetrabalho: number;
  somaRetrabalhoProprio: number;
  somaRetrabalhoTerceiro: number;
  somaMateriaPrima: number;
  materia_prima_inicial: number;
  tempoTotalMs: number;
  itens: ApontamentoProducaoRow[];
}

export function obterDataGrupo(reg: Pick<ApontamentoProducaoRow, 'data' | 'data_producao' | 'horario_termino' | 'created_at' | 'timestamp'>): string {
  const dataField = reg.data || reg.data_producao;
  if (dataField) return formatarDataBr(dataField) || 'Sem Data';
  const dataStr = reg.horario_termino || reg.created_at || reg.timestamp;
  if (!dataStr) return 'Sem Data';
  return formatarDataBr(dataStr) || 'Sem Data';
}

export function sessionMatchesBlock(
  sess: SessaoTrabalhoRow,
  block: Pick<ApontamentoBlock, 'num_maquina' | 'data' | 'colaboradora' | 'operacao_nome'>,
  todayFormatted: string
): boolean {
  const sMaq = (sess.num_maquina || '').split('|')[0].trim().toLowerCase();
  const bMaq = (block.num_maquina || '').split('|')[0].trim().toLowerCase();
  const sData = formatarDataBr(sess.data || sess.created_at);
  if (sMaq !== bMaq || sData !== todayFormatted || block.data !== todayFormatted) return false;
  const sColab = (sess.operadora_nome || sess.operadora || '').trim().toLowerCase();
  const bColab = (block.colaboradora || '').trim().toLowerCase();
  const sOp = (sess.operacao_nome || sess.processo || '').trim().toLowerCase();
  const bOp = (block.operacao_nome || '').trim().toLowerCase();
  return sColab === bColab && sOp === bOp;
}

export function agruparApontamentosDoDia(
  registros: ReadonlyArray<ApontamentoProducaoRow>,
  activeSessions: ReadonlyArray<SessaoTrabalhoRow>,
  todayFormatted: string,
  userId: string | null,
  currentUserName: string
): ApontamentoBlock[] {
  const groups: Record<string, ApontamentoBlock> = {};

  registros.forEach((reg) => {
    const dateStr = obterDataGrupo(reg);
    const maquina = String(reg.num_maquina || reg.maquina || 'S/M').trim();
    const operacao = String(reg.operacao_nome || reg.processo || 'S/O').trim();
    const colabNome = String(reg.operadora_nome || reg.operadora || 'Desconhecida').trim();
    const key = `${dateStr}_${maquina}_${colabNome.toUpperCase()}_${operacao.toUpperCase()}`;

    const pecasBrutas = Number(reg.producao_conforme || reg.quantidade || 0);
    const rePr = Number(reg.retrabalho_proprio || 0);
    const reTe = Number(reg.retrabalho_terceiro || 0);
    const refugo = Number(reg.refugo || 0);

    const itemTotalContado = pecasBrutas;
    const itemProdConforme = Math.max(0, pecasBrutas - rePr - refugo);

    if (!groups[key]) {
      groups[key] = {
        key,
        data: dateStr,
        num_maquina: maquina,
        codigo_manual_curto: reg.codigo_manual_curto || '',
        operacao_nome: operacao,
        colaboradora: colabNome || 'Desconhecida',
        apontadora:
          resolveApontadoraNome(reg) ||
          (reg.user_id && reg.user_id === userId ? currentUserName : '') ||
          '',
        processo: reg.tipo_maquina || reg.processo || 'Processo',
        lote: reg.lote || '',
        lado: reg.lado || '',
        somaTotalContado: 0,
        somaProdConforme: 0,
        somaTotal: 0,
        somaRefugo: 0,
        somaRetrabalho: 0,
        somaRetrabalhoProprio: 0,
        somaRetrabalhoTerceiro: 0,
        somaMateriaPrima: 0,
        materia_prima_inicial: Number(reg.materia_prima_inicial) || 0,
        tempoTotalMs: 0,
        itens: [],
      };
    } else {
      if (reg.lote && !groups[key].lote) groups[key].lote = reg.lote;
      if (reg.lado && !groups[key].lado) groups[key].lado = reg.lado;
    }

    const isMateriaPrima = reg.motivo_ocorrencia === 'MATERIA_PRIMA';
    if (isMateriaPrima) {
      groups[key].somaMateriaPrima += pecasBrutas;
    } else {
      groups[key].somaTotalContado += itemTotalContado;
      groups[key].somaProdConforme += itemProdConforme;
      groups[key].somaTotal += itemProdConforme;
      groups[key].somaRefugo += refugo;
      groups[key].somaRetrabalho += rePr + reTe;
      groups[key].somaRetrabalhoProprio += rePr;
      groups[key].somaRetrabalhoTerceiro += reTe;
      if (reg.horario_inicio && (reg.horario_termino || reg.created_at || reg.timestamp)) {
        const term = reg.horario_termino || reg.created_at || reg.timestamp || '';
        groups[key].tempoTotalMs += getRegistroProductionTimeMs(reg.horario_inicio, term, reg.data);
      }
    }
    groups[key].itens.push(reg);
  });

  activeSessions.forEach((sess) => {
    const sDateStr = formatarDataBr(sess.data || sess.created_at) || todayFormatted;
    const sMaq = String(sess.num_maquina || sess.maquina || 'S/M').trim();
    const sOperacao = String(sess.operacao_nome || sess.processo || 'S/O').trim();
    const sColab = String(sess.operadora_nome || sess.operadora || 'Desconhecida').trim();
    const key = `${sDateStr}_${sMaq}_${sColab.toUpperCase()}_${sOperacao.toUpperCase()}`;

    if (!groups[key]) {
      groups[key] = {
        key,
        data: sDateStr,
        num_maquina: sMaq,
        codigo_manual_curto: sess.codigo_manual_curto || '',
        operacao_nome: sOperacao,
        colaboradora: sColab || 'Desconhecida',
        apontadora:
          resolveApontadoraNome(sess) ||
          (sess.user_id && sess.user_id === userId ? currentUserName : '') ||
          '',
        processo: sess.tipo_maquina || sess.processo || 'Processo',
        lote: sess.lote || '',
        lado: sess.lado || '',
        somaTotalContado: 0,
        somaProdConforme: 0,
        somaTotal: 0,
        somaRefugo: 0,
        somaRetrabalho: 0,
        somaRetrabalhoProprio: 0,
        somaRetrabalhoTerceiro: 0,
        somaMateriaPrima: 0,
        materia_prima_inicial: Number(sess.materia_prima_inicial) || 0,
        tempoTotalMs: 0,
        itens: [],
      };
    } else {
      groups[key].codigo_manual_curto =
        sess.codigo_manual_curto || groups[key].codigo_manual_curto;
      if (sess.lote) groups[key].lote = sess.lote;
      if (sess.lado) groups[key].lado = sess.lado;
    }
  });

  return Object.values(groups).sort((a, b) => {
    const isSessionActiveA = activeSessions.some((s) =>
      sessionMatchesBlock(s, a, todayFormatted)
    );
    const isSessionActiveB = activeSessions.some((s) =>
      sessionMatchesBlock(s, b, todayFormatted)
    );

    if (isSessionActiveA && !isSessionActiveB) return -1;
    if (!isSessionActiveA && isSessionActiveB) return 1;

    return (a.num_maquina || '').localeCompare(b.num_maquina || '');
  });
}

export function filtrarBlocosApontamentos(
  groupedBlocks: ReadonlyArray<ApontamentoBlock>,
  filterOperator: string,
  filterMachine: string
): ApontamentoBlock[] {
  return groupedBlocks.filter((block) => {
    if (filterOperator.trim()) {
      const termOp = filterOperator.trim();
      const matchesColab = matchSemAcento(block.colaboradora, termOp);
      const matchesInItens = block.itens.some((it) =>
        matchSemAcento(it.operadora_nome || it.operadora || it.colaboradora || '', termOp)
      );
      if (!matchesColab && !matchesInItens) return false;
    }

    if (filterMachine.trim()) {
      const termMaq = filterMachine.trim();
      const termMaqDigits = termMaq.replace(/\D+/g, '');

      const bMaqDigits = String(block.num_maquina || '').replace(/\D+/g, '');
      const matchesDigits = Boolean(
        termMaqDigits && bMaqDigits && parseInt(bMaqDigits, 10) === parseInt(termMaqDigits, 10)
      );
      const matchesText = matchSemAcento(block.num_maquina, termMaq);
      const matchesInItens = block.itens.some((it) => {
        const itDigits = String(it.num_maquina || it.maquina || '').replace(/\D+/g, '');
        const itMatchDigits = Boolean(
          termMaqDigits && itDigits && parseInt(itDigits, 10) === parseInt(termMaqDigits, 10)
        );
        return itMatchDigits || matchSemAcento(it.num_maquina || it.maquina || '', termMaq);
      });

      if (!matchesDigits && !matchesText && !matchesInItens) return false;
    }

    return true;
  });
}

export function extrairOpcoesOperadoras(
  registros: ReadonlyArray<ApontamentoProducaoRow>,
  activeSessions: ReadonlyArray<SessaoTrabalhoRow>,
  groupedBlocks: ReadonlyArray<ApontamentoBlock>
): string[] {
  const set = new Set<string>();
  registros.forEach((r) => {
    const n = (r.operadora_nome || r.operadora || r.colaboradora || '').trim();
    if (n && n !== 'Desconhecida') set.add(n);
  });
  activeSessions.forEach((s) => {
    const n = (s.operadora_nome || s.operadora || '').trim();
    if (n && n !== 'Desconhecida') set.add(n);
  });
  groupedBlocks.forEach((b) => {
    const n = (b.colaboradora || '').trim();
    if (n && n !== 'Desconhecida') set.add(n);
    b.itens.forEach((it) => {
      const itN = (it.operadora_nome || it.operadora || it.colaboradora || '').trim();
      if (itN && itN !== 'Desconhecida') set.add(itN);
    });
  });
  return Array.from(set)
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .map((op) => op.toUpperCase());
}

export function extrairOpcoesMaquinas(
  registros: ReadonlyArray<ApontamentoProducaoRow>,
  activeSessions: ReadonlyArray<SessaoTrabalhoRow>,
  groupedBlocks: ReadonlyArray<ApontamentoBlock>
): string[] {
  const set = new Set<string>();
  registros.forEach((r) => {
    const m = (r.num_maquina || r.maquina || '').trim();
    if (m && m !== 'S/M') set.add(m);
  });
  activeSessions.forEach((s) => {
    const m = (s.num_maquina || s.maquina || '').trim();
    if (m && m !== 'S/M') set.add(m);
  });
  groupedBlocks.forEach((b) => {
    const m = (b.num_maquina || '').trim();
    if (m && m !== 'S/M') set.add(m);
    b.itens.forEach((it) => {
      const itM = (it.num_maquina || it.maquina || '').trim();
      if (itM && itM !== 'S/M') set.add(itM);
    });
  });
  return Array.from(set)
    .sort((a, b) => {
      const numA = parseInt(String(a).replace(/\D+/g, ''), 10) || 0;
      const numB = parseInt(String(b).replace(/\D+/g, ''), 10) || 0;
      if (numA && numB && numA !== numB) return numA - numB;
      return String(a).localeCompare(String(b), 'pt-BR');
    })
    .map((m) => {
      const cleanM = String(m).trim().toUpperCase();
      return cleanM.startsWith('MÁQ') ? cleanM : `MÁQUINA ${cleanM}`;
    });
}

export function calcularMetaAlvo(somaProdConforme: number): number {
  if (somaProdConforme >= 1200) return 1500;
  if (somaProdConforme >= 1000) return 1200;
  return 1000;
}

export function calcularEarliestStart(
  itens: ReadonlyArray<ApontamentoProducaoRow>,
  activeSession?: SessaoTrabalhoRow | null,
  blockData?: string
): Date | null {
  let earliestStart: Date | null = null;
  for (const item of itens) {
    if (item.horario_inicio) {
      const d = parseTimeToDateToday(item.horario_inicio, item.data);
      if (d && (!earliestStart || d < earliestStart)) earliestStart = d;
    }
  }
  if (activeSession?.horario_inicio) {
    const d = parseTimeToDateToday(activeSession.horario_inicio, blockData);
    if (d && (!earliestStart || d < earliestStart)) {
      earliestStart = d;
    }
  }
  return earliestStart;
}
