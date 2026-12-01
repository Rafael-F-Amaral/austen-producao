import { Router } from 'express';
import { getSupabase } from '../config.ts';
import {
  ALLOWED_PROXY_TABLES,
  getSchemaTableCandidates,
  LOCKDOWN_SENSITIVE_TABLES,
} from '../constants.ts';
import {
  apontamentosDb,
  etiquetasDb,
  registroCaixasDb,
  registrosProducaoTesteDb,
  sessoesAtivasDb,
  statusTempoRealMaquinas,
} from '../mockStores.ts';
import { logServerWarn } from '../utils/logger.ts';

interface SelectFilter {
  op: string;
  field: string;
  val: unknown;
}

function isAllowedTable(table: unknown): table is string {
  return typeof table === 'string' && ALLOWED_PROXY_TABLES.has(table.trim());
}

function isValidScalarEq(eqField: unknown, eqVal: unknown): eqField is string {
  if (typeof eqField !== 'string' || !eqField.trim()) return false;
  if (eqVal === null || eqVal === undefined || Array.isArray(eqVal)) return false;
  return typeof eqVal === 'string' || typeof eqVal === 'number' || typeof eqVal === 'boolean';
}

export function createSupabaseProxyRouter(): Router {
  const router = Router();

  router.post('/api/supabase/update', async (req, res) => {
    const body = (req.body || {}) as {
      schema?: string;
      table?: unknown;
      updateObj?: unknown;
      eqField?: unknown;
      eqVal?: unknown;
    };
    const schema = typeof body.schema === 'string' ? body.schema : 'public';
    const { table, updateObj, eqField, eqVal } = body;

    if (!isAllowedTable(table)) {
      return res.status(400).json({ error: 'Tabela não permitida no proxy.' });
    }
    if (!updateObj || typeof updateObj !== 'object' || Array.isArray(updateObj)) {
      return res.status(400).json({ error: 'Payload updateObj inválido.' });
    }
    if (!isValidScalarEq(eqField, eqVal)) {
      return res.status(400).json({ error: 'Filtro eqField/eqVal inválido ou em lote.' });
    }
    if (LOCKDOWN_SENSITIVE_TABLES.has(table.trim()) && eqField.trim() !== 'id') {
      return res.status(403).json({
        error: 'Database Update Lockdown: atualizações nesta tabela exigem eqField="id" único.',
      });
    }

    const client = getSupabase();
    if (client) {
      const candidates = getSchemaTableCandidates(schema, table);
      for (const cand of candidates) {
        try {
          const { data, error } = await client
            .schema(cand.schema)
            .from(cand.table)
            .update(updateObj as Record<string, unknown>)
            .eq(eqField, eqVal);

          if (!error) {
            return res.json({ success: true, data });
          }
        } catch (err) {
          logServerWarn('proxy:update', `Falha em ${cand.schema}.${cand.table}`, err);
        }
      }
    }

    if (table === 'database_etiquetas' || table === 'rh_database_etiquetas') {
      const item = etiquetasDb.find(
        (e) => String(e[eqField as keyof typeof e]) === String(eqVal)
      );
      if (item) {
        Object.assign(item, updateObj);
      }
      return res.json({ success: true, data: item });
    }
    if (table === 'status_tempo_real_maquinas') {
      const item = statusTempoRealMaquinas.find(
        (m) => String(m[eqField as keyof typeof m]) === String(eqVal)
      );
      if (item) {
        Object.assign(item, updateObj);
      }
      return res.json({ success: true, data: item });
    }
    return res.json({ success: true });
  });

  router.post('/api/supabase/insert', async (req, res) => {
    const body = (req.body || {}) as {
      schema?: string;
      table?: unknown;
      insertArr?: unknown;
    };
    const schema = typeof body.schema === 'string' ? body.schema : 'public';
    const { table, insertArr } = body;

    if (!isAllowedTable(table)) {
      return res.status(400).json({ error: 'Tabela não permitida no proxy.' });
    }
    if (!Array.isArray(insertArr) || insertArr.length === 0) {
      return res.status(400).json({ error: 'insertArr deve ser um array não vazio.' });
    }

    const client = getSupabase();
    if (client) {
      const candidates = getSchemaTableCandidates(schema, table);
      for (const cand of candidates) {
        try {
          const { data, error } = await client
            .schema(cand.schema)
            .from(cand.table)
            .insert(insertArr as Record<string, unknown>[]);

          if (!error) {
            return res.json({ success: true, data });
          }
        } catch (err) {
          logServerWarn('proxy:insert', `Falha em ${cand.schema}.${cand.table}`, err);
        }
      }
    }

    const added: Array<Record<string, unknown>> = [];
    insertArr.forEach((rawItem) => {
      const item = (rawItem || {}) as Record<string, unknown>;
      const newItem: Record<string, unknown> = {
        id: 'local-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        ...item,
      };
      added.push(newItem);
      if (table === 'registro_caixas' || table === 'rh_registro_caixas') {
        const etiq = etiquetasDb.find((e) => Number(e.id) === Number(item.etiqueta_id));
        registroCaixasDb.push({
          ...newItem,
          modelo: etiq ? etiq.modelo : 'VORTEX-M4',
          tamanho: etiq ? etiq.tamanho : '58',
          unidade: etiq ? etiq.unidade : 'UNIDADE',
        });
      } else if (table === 'apontamentos') {
        apontamentosDb.push(newItem);
      } else if (
        table === 'supervisor_sessoes_ativas' ||
        table === 'sessoes_ativas_terminal' ||
        table === 'apontamento_sessoes_ativas'
      ) {
        sessoesAtivasDb.push(newItem);
      } else if (
        table === 'supervisor_registros_terminal' ||
        table === 'registros_producao_teste' ||
        table === 'registros_producao_terminal' ||
        table === 'apontamento_registros_producao'
      ) {
        registrosProducaoTesteDb.unshift(newItem);
      }
    });
    return res.json({ success: true, data: added });
  });

  router.post('/api/supabase/select', async (req, res) => {
    const body = (req.body || {}) as {
      schema?: string;
      table?: unknown;
      selectFields?: string;
      filters?: SelectFilter[];
    };
    const schema = typeof body.schema === 'string' ? body.schema : 'public';
    const selectFields = typeof body.selectFields === 'string' ? body.selectFields : '*';
    const filters = Array.isArray(body.filters) ? body.filters : [];
    const { table } = body;

    if (!isAllowedTable(table)) {
      return res.status(400).json({ error: 'Tabela não permitida no proxy.' });
    }

    const client = getSupabase();
    if (client) {
      const candidates = getSchemaTableCandidates(schema, table);
      for (const cand of candidates) {
        try {
          let query = client.schema(cand.schema).from(cand.table).select(selectFields);
          for (const f of filters) {
            if (f.op === 'eq' && typeof f.field === 'string') {
              query = query.eq(f.field, f.val);
            }
          }
          const { data, error } = await query;
          if (!error && Array.isArray(data)) {
            return res.json(data);
          }
        } catch (err) {
          logServerWarn('proxy:select', `Falha em ${cand.schema}.${cand.table}`, err);
        }
      }
    }

    const applyMockFilters = (items: Array<Record<string, unknown>>) => {
      let result = [...items];
      for (const f of filters) {
        if (f.op === 'eq') {
          result = result.filter(
            (item) => String(item[f.field]).toUpperCase() === String(f.val).toUpperCase()
          );
        }
      }
      return result;
    };

    if (
      table === 'supervisor_sessoes_ativas' ||
      table === 'sessoes_ativas_terminal' ||
      table === 'apontamento_sessoes_ativas'
    ) {
      return res.json(applyMockFilters(sessoesAtivasDb));
    }
    if (
      table === 'supervisor_registros_terminal' ||
      table === 'registros_producao_teste' ||
      table === 'registros_producao_terminal' ||
      table === 'apontamento_registros_producao'
    ) {
      return res.json(applyMockFilters(registrosProducaoTesteDb));
    }
    if (table === 'maquinas_config' || table === 'apontamento_maquinas_config') {
      const maquinasConfigMock = [
        { num_maquina: 'MQ-01', tipo_maquina: 'CNC' },
        { num_maquina: 'MQ-02', tipo_maquina: 'PRENSA SERVO' },
        { num_maquina: 'MQ-03', tipo_maquina: 'TORQUÍMETRO' },
        { num_maquina: 'MQ-04', tipo_maquina: 'SOLDA LASER' },
        { num_maquina: '40', tipo_maquina: 'TESTE HIDRÁULICO' },
      ];
      return res.json(applyMockFilters(maquinasConfigMock));
    }
    if (table === 'database_etiquetas' || table === 'rh_database_etiquetas') {
      return res.json(applyMockFilters(etiquetasDb as unknown as Array<Record<string, unknown>>));
    }
    return res.json([]);
  });

  router.post('/api/supabase/delete', async (req, res) => {
    const body = (req.body || {}) as {
      schema?: string;
      table?: unknown;
      eqField?: unknown;
      eqVal?: unknown;
    };
    const schema = typeof body.schema === 'string' ? body.schema : 'public';
    const { table, eqField, eqVal } = body;

    if (!isAllowedTable(table)) {
      return res.status(400).json({ error: 'Tabela não permitida no proxy.' });
    }
    if (!isValidScalarEq(eqField, eqVal)) {
      return res.status(400).json({ error: 'Filtro eqField/eqVal inválido ou em lote.' });
    }
    if (LOCKDOWN_SENSITIVE_TABLES.has(table.trim()) && eqField.trim() !== 'id') {
      return res.status(403).json({
        error: 'Database Update Lockdown: exclusões nesta tabela exigem eqField="id" único.',
      });
    }

    const client = getSupabase();
    if (client) {
      const candidates = getSchemaTableCandidates(schema, table);
      for (const cand of candidates) {
        try {
          const { data, error } = await client
            .schema(cand.schema)
            .from(cand.table)
            .delete()
            .eq(eqField, eqVal);

          if (!error) {
            return res.json({ success: true, data });
          }
        } catch (err) {
          logServerWarn('proxy:delete', `Falha em ${cand.schema}.${cand.table}`, err);
        }
      }
    }

    if (
      table === 'supervisor_sessoes_ativas' ||
      table === 'sessoes_ativas_terminal' ||
      table === 'apontamento_sessoes_ativas'
    ) {
      const initialLen = sessoesAtivasDb.length;
      for (let i = sessoesAtivasDb.length - 1; i >= 0; i--) {
        if (String(sessoesAtivasDb[i][eqField]).toUpperCase() === String(eqVal).toUpperCase()) {
          sessoesAtivasDb.splice(i, 1);
        }
      }
      return res.json({ success: true, count: initialLen - sessoesAtivasDb.length });
    }
    if (
      table === 'supervisor_registros_terminal' ||
      table === 'registros_producao_teste' ||
      table === 'registros_producao_terminal' ||
      table === 'apontamento_registros_producao'
    ) {
      const initialLen = registrosProducaoTesteDb.length;
      for (let i = registrosProducaoTesteDb.length - 1; i >= 0; i--) {
        if (
          String(registrosProducaoTesteDb[i][eqField]).toUpperCase() ===
          String(eqVal).toUpperCase()
        ) {
          registrosProducaoTesteDb.splice(i, 1);
        }
      }
      return res.json({ success: true, count: initialLen - registrosProducaoTesteDb.length });
    }
    return res.json({ success: true, count: 0 });
  });

  return router;
}
