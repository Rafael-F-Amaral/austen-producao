import { Router } from 'express';
import { getSupabase } from '../config.ts';
import { getSchemaTableCandidates } from '../constants.ts';
import { etiquetasDb, registroCaixasDb, registrosProducaoTesteDb } from '../mockStores.ts';
import { logServerWarn } from '../utils/logger.ts';

export function createHistoricoRouter(): Router {
  const router = Router();

  router.get('/api/historico', async (req, res) => {
    const table = String(req.query.table || 'rh_registro_caixas_detalhado');
    const schema = String(req.query.schema || 'public');
    const client = getSupabase();

    if (client) {
      const candidates = getSchemaTableCandidates(schema, table);
      const hoje = new Date().toISOString().split('T')[0];

      for (const cand of candidates) {
        try {
          const isFlatSelect =
            cand.table === 'supervisor_registros_terminal' ||
            cand.table === 'registros_producao_teste' ||
            cand.table === 'registros_producao_terminal' ||
            cand.table === 'apontamento_registros_producao' ||
            cand.table === 'supervisor_sessoes_ativas' ||
            cand.table === 'sessoes_ativas_terminal' ||
            cand.table === 'apontamento_sessoes_ativas' ||
            cand.table === 'vw_registro_caixas_detalhado' ||
            cand.table === 'rh_registro_caixas_detalhado';

          const selectExpr = isFlatSelect
            ? '*'
            : '*, rh_database_etiquetas(modelo, tamanho, unidade)';

          const { data, error } = await client
            .schema(cand.schema)
            .from(cand.table)
            .select(selectExpr)
            .gte('data_registro', `${hoje} 00:00:00`)
            .order('data_registro', { ascending: false });

          if (!error && Array.isArray(data)) {
            return res.json(data);
          }
        } catch (err) {
          logServerWarn('historico:get', `Falha em ${cand.schema}.${cand.table}`, err);
        }
      }
    }

    if (
      table === 'supervisor_registros_terminal' ||
      table === 'registros_producao_teste' ||
      table === 'registros_producao_terminal' ||
      table === 'apontamento_registros_producao'
    ) {
      return res.json(registrosProducaoTesteDb);
    }
    if (table === 'vw_registro_caixas_detalhado' || table === 'rh_registro_caixas_detalhado') {
      return res.json(registroCaixasDb);
    }
    return res.json(
      registroCaixasDb.map((item) => ({
        ...item,
        rh_database_etiquetas: {
          modelo: item.modelo,
          tamanho: item.tamanho,
          unidade: item.unidade,
        },
      }))
    );
  });

  router.post('/api/historico/insert', async (req, res) => {
    const body = (req.body || {}) as {
      etiqueta_id?: number | string;
      supervisor_email?: string;
      quantidade_caixas?: number;
      total_unidades?: number;
      lote?: string;
      codigo_scaneado?: string;
    };
    const {
      etiqueta_id,
      supervisor_email,
      quantidade_caixas,
      total_unidades,
      lote,
      codigo_scaneado,
    } = body;

    const client = getSupabase();
    if (client) {
      try {
        const { data, error } = await client
          .schema('public')
          .from('rh_registro_caixas')
          .insert([
            {
              etiqueta_id,
              supervisor_email,
              quantidade_caixas,
              total_unidades,
              lote,
              codigo_scaneado,
              data_registro: new Date().toISOString(),
            },
          ]);

        if (!error) {
          return res.json({ success: true, data });
        }
      } catch (err) {
        logServerWarn('historico:insert', 'Falha ao inserir histórico no Supabase', err);
      }
    }

    const etiq = etiquetasDb.find((e) => Number(e.id) === Number(etiqueta_id));
    const newItem = {
      id: 'reg-' + Date.now(),
      etiqueta_id,
      supervisor_email,
      quantidade_caixas,
      total_unidades,
      lote,
      codigo_scaneado,
      data_registro: new Date().toISOString(),
      modelo: etiq ? etiq.modelo : 'VORTEX-M4',
      tamanho: etiq ? etiq.tamanho : '58',
      unidade: etiq ? etiq.unidade : 'UNIDADE',
    };
    registroCaixasDb.unshift(newItem);
    return res.json({ success: true, data: [newItem] });
  });

  return router;
}
