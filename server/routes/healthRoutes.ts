import { Router } from 'express';

export function createHealthRouter(): Router {
  const router = Router();

  router.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'austen-apontamento',
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
