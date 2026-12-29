import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import { createAlibisRouter } from './routes/alibis.ts';
import { createBannerRouter } from './routes/banner.ts';
import { createConflictsRouter } from './routes/conflicts.ts';
import { createDashboardRouter } from './routes/dashboard.ts';
import { createSteveRouter } from './routes/steve.ts';

export function createApp(db: DatabaseSync, staticDir?: string) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'vida-dupla-os', timestamp: new Date().toISOString() });
  });

  app.use('/api', createDashboardRouter(db));
  app.use('/api', createConflictsRouter(db));
  app.use('/api', createAlibisRouter(db));
  app.use('/api', createBannerRouter(db));
  app.use('/api', createSteveRouter(db));

  // API 404 handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint da API não encontrado.' });
  });

  // Entrega o frontend compilado quando existir dist/client
  if (staticDir && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir));
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        const indexPath = path.join(staticDir, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
          return;
        }
      }
      next();
    });
  }

  // Middleware global de erros
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      const firstIssue = err.issues[0];
      res.status(400).json({
        error: firstIssue?.message ?? 'Dados inválidos na requisição.',
        details: err.issues,
      });
      return;
    }

    const message = err instanceof Error ? err.message : 'Erro interno inesperado no servidor.';
    console.error('[VIDA DUPLA OS ERROR]', err);
    res.status(500).json({ error: message });
  });

  return app;
}
