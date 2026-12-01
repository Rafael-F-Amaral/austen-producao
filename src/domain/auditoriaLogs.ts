import { escapeHtml } from '../lib/stringUtils';
import type { ApontamentoProducaoRow, LogEditRow } from '../types/database';

export interface ItemVisualLog {
  id: string;
  registro_id: string;
  tipo_registro: 'APONTAMENTO' | 'EXCLUSAO_AUDITADA';
  data_producao: string;
  data_hora_banco: string;
  quem_apontou: string;
  origem_apontamento: string;
  num_maquina: string;
  operadora_nome: string;
  lote: string;
  lado: string;
  operacao_nome: string;
  horario_inicio: string;
  horario_termino: string;
  producao_conforme: number;
  retrabalho: number;
  refugo: number;
  observacao: string;
  status_integridade: 'MANUAL_OK' | 'ALTERADO_OU_NAO_MANUAL';
  motivo_flag: string[];
  edicoes: LogEditRow[];
  raw_apontamento?: ApontamentoProducaoRow;
}

export interface LogsFiltrosInput {
  filtroStatus: 'TODOS' | 'MANUAL_OK' | 'ALTERADO_OU_NAO_MANUAL';
  filtroDataPeriodo: string;
  dataEspecifica: string;
  filtroApontadora: string;
  filtroMaquina: string;
  filtroTexto: string;
  hojeIso?: string;
  ontemIso?: string;
  nowMs?: number;
}

export function montarListaUnificadaLogs(
  apontamentos: ReadonlyArray<ApontamentoProducaoRow>,
  logEdits: ReadonlyArray<LogEditRow>
): ItemVisualLog[] {
  const editsByRegistroId = new Map<string, LogEditRow[]>();
  logEdits.forEach((edit) => {
    if (edit.registro_id) {
      const list = editsByRegistroId.get(edit.registro_id) || [];
      list.push(edit);
      editsByRegistroId.set(edit.registro_id, list);
    }
  });

  const list: ItemVisualLog[] = [];
  const seenIds = new Set<string>();

  apontamentos.forEach((ap) => {
    seenIds.add(ap.id);
    const edits = editsByRegistroId.get(ap.id) || [];
    const flags: string[] = [];

    if (edits.length > 0) {
      flags.push(`Modificado em auditoria (${edits.length} edição/ações registradas)`);
    }

    if (ap.updated_at && ap.created_at) {
      const diffMs = Math.abs(
        new Date(ap.updated_at).getTime() - new Date(ap.created_at).getTime()
      );
      if (diffMs > 3000 && edits.length === 0) {
        flags.push('Timestamp de atualização (updated_at) divergente da criação original');
      }
    }

    const apontadora = (ap.apontadora_nome || '').trim();
    if (
      !apontadora ||
      apontadora.toUpperCase() === 'SYSTEM' ||
      apontadora.toUpperCase() === 'FALLBACK'
    ) {
      flags.push('Sem nome de apontadora identificado no terminal');
    }

    const obs = (ap.observacao || '').toLowerCase();
    if (
      obs.includes('simulado') ||
      obs.includes('fallback') ||
      obs.includes('automático') ||
      obs.includes('automatico') ||
      obs.includes('esquecida') ||
      obs.includes('recriação') ||
      obs.includes('recriacao') ||
      obs.includes('bug')
    ) {
      flags.push(`Observação contém indicador de automação/fallback: "${ap.observacao}"`);
    }

    const statusIntegridade = flags.length === 0 ? 'MANUAL_OK' : 'ALTERADO_OU_NAO_MANUAL';

    list.push({
      id: ap.id,
      registro_id: ap.id,
      tipo_registro: 'APONTAMENTO',
      data_producao: ap.data || '',
      data_hora_banco: ap.created_at || '',
      quem_apontou: apontadora || 'NÃO IDENTIFICADO',
      origem_apontamento: ap.origem || 'terminal',
      num_maquina: ap.num_maquina || '-',
      operadora_nome: ap.operadora_nome || '-',
      lote: ap.lote || '-',
      lado: ap.lado || '-',
      operacao_nome: ap.operacao_nome || '-',
      horario_inicio: ap.horario_inicio ? ap.horario_inicio.slice(0, 5) : '--:--',
      horario_termino: ap.horario_termino ? ap.horario_termino.slice(0, 5) : '--:--',
      producao_conforme: ap.producao_conforme || 0,
      retrabalho: (ap.retrabalho_proprio || 0) + (ap.retrabalho_terceiro || 0),
      refugo: ap.refugo || 0,
      observacao: ap.observacao || '',
      status_integridade: statusIntegridade,
      motivo_flag: flags,
      edicoes: edits,
      raw_apontamento: ap,
    });
  });

  logEdits.forEach((edit) => {
    if (
      edit.acao === 'EXCLUSAO_APROVAR_PRODUCAO' &&
      (!edit.registro_id || !seenIds.has(edit.registro_id))
    ) {
      const comoEra = (edit.como_era || {}) as Record<string, unknown>;
      list.push({
        id: edit.id,
        registro_id: edit.registro_id || edit.id,
        tipo_registro: 'EXCLUSAO_AUDITADA',
        data_producao: edit.data_producao || edit.data || '',
        data_hora_banco: edit.created_at || '',
        quem_apontou: 'EXCLUÍDO DO BANCO',
        origem_apontamento: 'auditoria',
        num_maquina: String(edit.num_maquina || comoEra.num_maquina || '-'),
        operadora_nome: String(edit.operadora_nome || comoEra.operadora_nome || '-'),
        lote: String(edit.lote || comoEra.lote || '-'),
        lado: String(comoEra.lado || '-'),
        operacao_nome: String(edit.operacao_nome || comoEra.operacao_nome || '-'),
        horario_inicio: comoEra.horario_inicio
          ? String(comoEra.horario_inicio).slice(0, 5)
          : '--:--',
        horario_termino: comoEra.horario_termino
          ? String(comoEra.horario_termino).slice(0, 5)
          : '--:--',
        producao_conforme: Number(comoEra.producao_conforme || 0),
        retrabalho:
          Number(comoEra.retrabalho_proprio || 0) + Number(comoEra.retrabalho_terceiro || 0),
        refugo: Number(comoEra.refugo || 0),
        observacao: `[REGISTRO EXCLUÍDO DO BANCO por ${edit.usuario_login || 'Supervisor'} em ${edit.data} às ${edit.hora}]`,
        status_integridade: 'ALTERADO_OU_NAO_MANUAL',
        motivo_flag: [
          `Registro excluído do banco de dados por supervisor (${edit.usuario_login})`,
        ],
        edicoes: [edit],
      });
    }
  });

  return list.sort((a, b) => {
    const tA = new Date(a.data_hora_banco).getTime() || 0;
    const tB = new Date(b.data_hora_banco).getTime() || 0;
    return tB - tA;
  });
}

export function filtrarListaLogs(
  listaUnificada: ReadonlyArray<ItemVisualLog>,
  filtros: LogsFiltrosInput
): ItemVisualLog[] {
  const nowMs = filtros.nowMs ?? Date.now();
  const hojeIso = filtros.hojeIso ?? new Date(nowMs).toISOString().slice(0, 10);
  const ontemIso =
    filtros.ontemIso ?? new Date(nowMs - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return listaUnificada.filter((item) => {
    if (
      filtros.filtroStatus !== 'TODOS' &&
      item.status_integridade !== filtros.filtroStatus
    ) {
      return false;
    }

    if (filtros.filtroDataPeriodo === 'HOJE') {
      if (item.data_producao !== hojeIso && !item.data_hora_banco.startsWith(hojeIso)) {
        return false;
      }
    } else if (filtros.filtroDataPeriodo === 'ONTEM') {
      if (item.data_producao !== ontemIso && !item.data_hora_banco.startsWith(ontemIso)) {
        return false;
      }
    } else if (filtros.filtroDataPeriodo === '7_DIAS') {
      const dItem = new Date(item.data_producao || item.data_hora_banco).getTime();
      const dLimite = nowMs - 7 * 24 * 60 * 60 * 1000;
      if (dItem < dLimite) return false;
    } else if (filtros.filtroDataPeriodo === 'ESPECIFICA' && filtros.dataEspecifica) {
      if (
        item.data_producao !== filtros.dataEspecifica &&
        !item.data_hora_banco.startsWith(filtros.dataEspecifica)
      ) {
        return false;
      }
    }

    if (filtros.filtroApontadora !== 'TODAS' && item.quem_apontou !== filtros.filtroApontadora) {
      return false;
    }

    if (filtros.filtroMaquina !== 'TODAS' && item.num_maquina !== filtros.filtroMaquina) {
      return false;
    }

    if (filtros.filtroTexto.trim()) {
      const q = filtros.filtroTexto.toLowerCase().trim();
      const haystack = [
        item.operadora_nome,
        item.num_maquina,
        item.lote,
        item.operacao_nome,
        item.quem_apontou,
        item.observacao,
        item.registro_id,
        item.motivo_flag.join(' '),
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function formatarDataHoraBanco(raw: string): string {
  if (!raw) return '--';
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return raw;
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch (err) {
    console.warn('[auditoriaLogs] Erro ao formatar data/hora do banco:', err);
    return raw;
  }
}

export function gerarHtmlRelatorioPdf(
  listaFiltrada: ReadonlyArray<ItemVisualLog>,
  resumo: {
    totalGeral: number;
    totalManuais: number;
    totalAlterados: number;
    pctManual: number;
  }
): string {
  const rowsHtml = listaFiltrada
    .map(
      (i) => `
      <tr>
        <td class="${i.status_integridade === 'MANUAL_OK' ? 'badge-ok' : 'badge-alt'}">
          ${i.status_integridade === 'MANUAL_OK' ? 'MANUAL' : 'ALTERADO'}
        </td>
        <td>${escapeHtml(formatarDataHoraBanco(i.data_hora_banco))}</td>
        <td>${escapeHtml(i.quem_apontou || '—')}</td>
        <td class="text-center">${escapeHtml(i.num_maquina || '—')}</td>
        <td><strong>${escapeHtml(i.operadora_nome || '—')}</strong></td>
        <td class="text-center">${escapeHtml(i.lote || '—')} (${escapeHtml(i.lado || 'Único')})</td>
        <td>${escapeHtml(i.operacao_nome || '—')}</td>
        <td class="text-center">${
          i.horario_inicio && i.horario_termino
            ? `${escapeHtml(i.horario_inicio)} ➔ ${escapeHtml(i.horario_termino)}`
            : '—'
        }</td>
        <td class="text-right" style="font-weight: bold; color: #15803d;">${Number(i.producao_conforme) || 0}</td>
        <td class="text-right" style="font-weight: bold; ${i.refugo > 0 ? 'color: #b91c1c;' : 'color: #888;'}">${i.refugo > 0 ? Number(i.refugo) : '-'}</td>
      </tr>
    `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>AUSTEN_Logs_Apontamento_${new Date().toISOString().slice(0, 10)}</title>
        <meta charset="utf-8" />
        <style>
          @page {
            size: A4 landscape;
            margin: 8mm;
          }
          body {
            font-family: Arial, sans-serif;
            color: #111;
            background: #fff;
            margin: 0;
            padding: 10px;
            font-size: 9px;
          }
          .header {
            border-bottom: 2px solid #000;
            padding-bottom: 6px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .header h1 {
            margin: 0;
            font-size: 16px;
            text-transform: uppercase;
            font-weight: 900;
            letter-spacing: 0.5px;
          }
          .header p {
            margin: 2px 0 0 0;
            font-size: 10px;
            color: #555;
            font-weight: 600;
          }
          .header .meta {
            text-align: right;
            font-size: 9px;
            color: #444;
          }
          .kpis {
            display: flex;
            gap: 8px;
            margin-bottom: 10px;
          }
          .kpi-card {
            border: 1px solid #ccc;
            border-radius: 4px;
            padding: 4px 8px;
            background: #f8f9fa;
            flex: 1;
            text-align: center;
          }
          .kpi-label {
            font-size: 8px;
            text-transform: uppercase;
            color: #666;
            font-weight: bold;
          }
          .kpi-val {
            font-size: 14px;
            font-weight: 900;
            color: #111;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-family: monospace;
            font-size: 8.5px;
          }
          th {
            background: #e9ecef;
            border: 1px solid #ced4da;
            padding: 4px 5px;
            text-align: left;
            text-transform: uppercase;
            font-weight: bold;
            font-size: 8px;
          }
          td {
            border: 1px solid #dee2e6;
            padding: 3px 5px;
            word-break: break-word;
          }
          tr:nth-child(even) td {
            background: #fdfdfe;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .badge-ok {
            font-weight: bold;
            color: #15803d;
          }
          .badge-alt {
            font-weight: bold;
            color: #b91c1c;
          }
          .footer {
            margin-top: 10px;
            border-top: 1px solid #ccc;
            padding-top: 4px;
            font-size: 8px;
            color: #666;
            display: flex;
            justify-content: space-between;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>AUSTEN INDÚSTRIA & TECNOLOGIA</h1>
            <p>Relatório Oficial de Logs de Apontamento • Sistema Austen</p>
          </div>
          <div class="meta">
            <div>Emissão: <strong>${escapeHtml(new Date().toLocaleString('pt-BR'))}</strong></div>
            <div>Total de Registros: <strong>${listaFiltrada.length}</strong></div>
          </div>
        </div>

        <div class="kpis">
          <div class="kpi-card">
            <div class="kpi-label">Total de Entradas</div>
            <div class="kpi-val">${resumo.totalGeral}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Manuais Diretos</div>
            <div class="kpi-val" style="color: #15803d;">${resumo.totalManuais} (${resumo.pctManual}%)</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Alterados / Bugs</div>
            <div class="kpi-val" style="color: #b91c1c;">${resumo.totalAlterados}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 70px;">Status</th>
              <th style="width: 110px;">Data/Hora Banco</th>
              <th>Quem Apontou</th>
              <th class="text-center" style="width: 40px;">Máq</th>
              <th>Operadora</th>
              <th class="text-center" style="width: 60px;">Lote</th>
              <th>Processo / Operação</th>
              <th class="text-center" style="width: 80px;">Horário</th>
              <th class="text-right" style="width: 45px;">Conf.</th>
              <th class="text-right" style="width: 45px;">Refugo</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          <span>Austen Produção • Módulo de Auditoria</span>
          <span>Documento emitido para exportação em PDF • AUSTEN</span>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `;
}
