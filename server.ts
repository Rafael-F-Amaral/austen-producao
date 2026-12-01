import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { PORT } from './server/config.ts';
import { createAuthRouter } from './server/routes/authRoutes.ts';
import { createEtiquetasRouter } from './server/routes/etiquetasRoutes.ts';
import { createHealthRouter } from './server/routes/healthRoutes.ts';
import { createHistoricoRouter } from './server/routes/historicoRoutes.ts';
import { createSupabaseProxyRouter } from './server/routes/supabaseProxyRoutes.ts';
import { logServerInfo } from './server/utils/logger.ts';

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(createHealthRouter());
app.use(createAuthRouter());
app.use(createSupabaseProxyRouter());
app.use(createEtiquetasRouter());
app.use(createHistoricoRouter());

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { port: 24679 } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    logServerInfo('boot', `Servidor executando em http://localhost:${PORT}`);
  });

  const shutdown = (signal: string) => {
    logServerInfo('shutdown', `Recebido ${signal}, encerrando servidor HTTP...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

void startServer();
