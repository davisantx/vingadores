import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { getSteveNotebook, pushActivity } from '../db/database.ts';
import { translateTo1943 } from '../engines/steveEngine.ts';
import { buildDashboardSnapshot } from './dashboard.ts';

const createNotebookItemSchema = z.object({
  title: z.string().min(2, 'Informe o título da referência (mín. 2 caracteres)').max(120),
  category: z.enum(['CULTURA', 'TECNOLOGIA', 'SOBREVIVENCIA']).default('CULTURA'),
});

const translateSchema = z.object({
  text: z.string().min(2, 'Digite uma frase para traduzir para 1943').max(350),
});

const PENDING_COMMENTS: Record<'CULTURA' | 'TECNOLOGIA' | 'SOBREVIVENCIA', string> = {
  CULTURA: 'Anotado no caderninho! O Sam prometeu explicar isso no domingo.',
  TECNOLOGIA: 'Espero que não precise de senha com símbolo, número e letra maiúscula.',
  SOBREVIVENCIA: 'Regra vital do século XXI registrada pelo Capitão.',
};

const COMPLETED_COMMENTS: Record<'CULTURA' | 'TECNOLOGIA' | 'SOBREVIVENCIA', string> = {
  CULTURA: 'Entendi a referência! Já posso comentar no almoço da Torre.',
  TECNOLOGIA: 'Consegui usar sem quebrar o celular do Tony dessa vez!',
  SOBREVIVENCIA: 'Dominado com disciplina militar. 1943 aprova!',
};

export function createSteveRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/steve/notebook', (_req, res) => {
    const items = getSteveNotebook(db);
    const done = items.filter((i) => i.completed).length;
    const completionPercent = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
    res.json({ items, completionPercent });
  });

  router.post('/steve/notebook', (req, res, next) => {
    try {
      const parsed = createNotebookItemSchema.parse(req.body);
      const now = new Date().toISOString();
      const comment = PENDING_COMMENTS[parsed.category];
      const info = db
        .prepare(
          `INSERT INTO steve_notebook (title, category, completed, steve_comment, created_at)
           VALUES (?, ?, 0, ?, ?)`,
        )
        .run(parsed.title.trim(), parsed.category, comment, now);

      pushActivity(db, 'STEVE', 'INFO', `📓 Steve anotou no caderninho: "${parsed.title.trim()}".`);

      res.status(201).json({
        id: Number(info.lastInsertRowid),
        snapshot: buildDashboardSnapshot(db),
      });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/steve/notebook/:id/toggle', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }

    const items = getSteveNotebook(db);
    const existing = items.find((i) => i.id === id);
    if (!existing) {
      res.status(404).json({ error: 'Item do caderninho não encontrado.' });
      return;
    }

    const nextCompleted = !existing.completed;
    const nextComment = nextCompleted
      ? COMPLETED_COMMENTS[existing.category]
      : PENDING_COMMENTS[existing.category];

    db.prepare('UPDATE steve_notebook SET completed = ?, steve_comment = ? WHERE id = ?').run(
      nextCompleted ? 1 : 0,
      nextComment,
      id,
    );

    pushActivity(
      db,
      'STEVE',
      nextCompleted ? 'SUCCESS' : 'INFO',
      nextCompleted
        ? `🛡️ Steve concluiu "${existing.title}" — "Eu entendi a referência!"`
        : `📓 Steve reabriu "${existing.title}" no caderninho.`,
    );

    res.json({
      ok: true,
      completed: nextCompleted,
      snapshot: buildDashboardSnapshot(db),
    });
  });

  router.post('/steve/translate', (req, res, next) => {
    try {
      const parsed = translateSchema.parse(req.body);
      const result = translateTo1943(parsed.text);

      pushActivity(
        db,
        'STEVE',
        result.watchYourLanguage ? 'WARN' : 'INFO',
        result.watchYourLanguage
          ? '🛡️ Steve acionou o protocolo "OLHA A LÍNGUA!" no tradutor 1943.'
          : `🛡️ Tradutor 1943 processou ${result.matches.length} expressão(ões) modernas (Confusão: ${result.confusionScore}%).`,
      );

      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
