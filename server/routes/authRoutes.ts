import { Router } from 'express';
import { getSupabase } from '../config.ts';
import { apontadorasDirectory } from '../mockStores.ts';
import { extrairNomeServer } from '../utils/extractName.ts';
import { logServerWarn } from '../utils/logger.ts';

export function createAuthRouter(): Router {
  const router = Router();

  router.post('/api/auth/login', async (req, res) => {
    const body = (req.body || {}) as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    }

    const client = getSupabase();
    const nomeExtraido = extrairNomeServer(email);

    if (client) {
      try {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (!error && data?.user) {
          if (data.user.id && nomeExtraido) {
            apontadorasDirectory[data.user.id] = nomeExtraido;
            apontadorasDirectory[email.toLowerCase()] = nomeExtraido;
          }
          return res.json({ user: data.user, apontadora_nome: nomeExtraido });
        }
        return res.status(401).json({ error: error?.message || 'E-mail ou senha inválidos.' });
      } catch (err) {
        logServerWarn('auth', 'Falha ao autenticar via Supabase Auth', err);
        return res.status(502).json({ error: 'Serviço de autenticação indisponível.' });
      }
    }

    // Fallback offline apenas quando Supabase não está configurado no servidor
    if (password.length >= 6) {
      const localId = 'local-' + Math.random().toString(36).substring(2, 11);
      if (nomeExtraido) {
        apontadorasDirectory[localId] = nomeExtraido;
        apontadorasDirectory[email.toLowerCase()] = nomeExtraido;
      }
      return res.json({
        user: {
          id: localId,
          email,
          created_at: new Date().toISOString(),
        },
        apontadora_nome: nomeExtraido,
      });
    }

    return res
      .status(401)
      .json({ error: 'Credenciais inválidas para ambiente sem Supabase.' });
  });

  router.get('/api/auth/apontadoras-directory', (_req, res) => {
    return res.json(apontadorasDirectory);
  });

  router.post('/api/auth/register-apontadora', (req, res) => {
    const body = (req.body || {}) as { userId?: string; email?: string; nome?: string };
    const { userId, email, nome } = body;
    const nomeFinal = nome || extrairNomeServer(String(email || ''));
    if (nomeFinal) {
      if (userId) apontadorasDirectory[userId] = nomeFinal;
      if (email) apontadorasDirectory[String(email).toLowerCase()] = nomeFinal;
    }
    return res.json({ success: true, directory: apontadorasDirectory });
  });

  return router;
}
