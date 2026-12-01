import { Router } from 'express';
import { getSupabase } from '../config.ts';
import { getSchemaTableCandidates } from '../constants.ts';
import {
  etiquetasDb,
  maquinasBase,
  statusTempoRealMaquinas,
} from '../mockStores.ts';
import { logServerWarn } from '../utils/logger.ts';

export function createEtiquetasRouter(): Router {
  const router = Router();

  router.get('/api/etiquetas', async (req, res) => {
    const schema = String(req.query.schema || 'rh_austen');
    const table = String(req.query.table || 'database_etiquetas');
    const client = getSupabase();

    if (client) {
      const candidates = getSchemaTableCandidates(schema, table);
      for (const cand of candidates) {
        try {
          const { data, error } = await client
            .schema(cand.schema)
            .from(cand.table)
            .select('*')
            .limit(50000);

          if (!error && Array.isArray(data)) {
            return res.json(data);
          }
        } catch (err) {
          logServerWarn('etiquetas:get', `Falha em ${cand.schema}.${cand.table}`, err);
        }
      }
    }

    if (table === 'database_etiquetas' || table === 'rh_database_etiquetas') {
      return res.json(etiquetasDb);
    }
    if (table === 'supervisor_maquinas_base' || table === 'maquinas_operadoras_base') {
      return res.json(maquinasBase);
    }
    if (table === 'status_tempo_real_maquinas') {
      return res.json(statusTempoRealMaquinas);
    }
    return res.json([]);
  });

  router.post('/api/etiquetas/update', async (req, res) => {
    const body = (req.body || {}) as {
      id?: number | string;
      lote?: string;
      quantidade_padrao?: number;
    };
    const { id, lote, quantidade_padrao } = body;
    if (id === undefined || id === null) {
      return res.status(400).json({ error: 'Campo id é obrigatório.' });
    }

    const client = getSupabase();
    if (client) {
      try {
        const { data, error } = await client
          .schema('public')
          .from('rh_database_etiquetas')
          .update({ lote, quantidade_padrao })
          .eq('id', id);

        if (!error) {
          return res.json({ success: true, data });
        }
      } catch (err) {
        logServerWarn('etiquetas:update', 'Falha ao atualizar etiqueta no Supabase', err);
      }
    }

    const item = etiquetasDb.find((e) => Number(e.id) === Number(id));
    if (item) {
      if (typeof lote === 'string') item.lote = lote;
      if (typeof quantidade_padrao === 'number') item.quantidade_padrao = quantidade_padrao;
    }
    return res.json({ success: true, data: item });
  });

  return router;
}
