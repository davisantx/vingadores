import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import type { BugleEdition } from '../../shared/types.ts';
import {
  getAlibiLogs,
  getAlibiTemplates,
  getBugleEditions,
  getContacts,
  getHeroById,
  getHeroes,
  pushActivity,
} from '../db/database.ts';
import { evaluateAlibi, generateBugleEdition } from '../engines/alibiEngine.ts';
import { buildDashboardSnapshot } from './dashboard.ts';

const alibiRequestSchema = z.object({
  heroId: z.string().min(1),
  contactId: z.string().min(1),
  templateId: z.string().min(1),
  proofType: z.enum(['NENHUM', 'ATESTADO_HAPPY', 'FOTO_TRANSITO', 'EMAIL_JARVIS']).default('NENHUM'),
  customNote: z.string().max(240).optional(),
  commitmentId: z.number().int().positive().nullable().optional(),
});

export function createAlibisRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/alibis', (_req, res) => {
    res.json({
      heroes: getHeroes(db),
      contacts: getContacts(db),
      templates: getAlibiTemplates(db),
      logs: getAlibiLogs(db),
      bugleEditions: getBugleEditions(db),
    });
  });

  router.post('/alibis/preview', (req, res, next) => {
    try {
      const parsed = alibiRequestSchema.parse(req.body);
      const hero = getHeroById(db, parsed.heroId);
      const allContacts = getContacts(db);
      const contact = allContacts.find((c) => c.id === parsed.contactId);
      const allTemplates = getAlibiTemplates(db);
      const template = allTemplates.find((t) => t.id === parsed.templateId);

      if (!hero || !contact || !template) {
        res.status(404).json({ error: 'Herói, contato ou template de álibi não encontrado.' });
        return;
      }

      const evaluation = evaluateAlibi({
        hero,
        contact,
        template,
        proofType: parsed.proofType,
        allContacts,
        allTemplates,
        history: getAlibiLogs(db),
      });

      res.json(evaluation);
    } catch (err) {
      next(err);
    }
  });

  router.post('/alibis', (req, res, next) => {
    try {
      const parsed = alibiRequestSchema.parse(req.body);
      const hero = getHeroById(db, parsed.heroId);
      const allContacts = getContacts(db);
      const contact = allContacts.find((c) => c.id === parsed.contactId);
      const allTemplates = getAlibiTemplates(db);
      const template = allTemplates.find((t) => t.id === parsed.templateId);

      if (!hero || !contact || !template) {
        res.status(404).json({ error: 'Herói, contato ou template de álibi não encontrado.' });
        return;
      }

      const history = getAlibiLogs(db);
      const evaluation = evaluateAlibi({
        hero,
        contact,
        template,
        proofType: parsed.proofType,
        allContacts,
        allTemplates,
        history,
      });

      const now = new Date().toISOString();
      const logInfo = db
        .prepare(
          `INSERT INTO alibi_logs (hero_id, contact_id, template_id, proof_type, custom_note, credibility_score, exposure_delta, contradictions_json, verdict, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          hero.id,
          contact.id,
          template.id,
          parsed.proofType,
          parsed.customNote?.trim() || null,
          evaluation.credibilityScore,
          evaluation.exposureDelta,
          JSON.stringify(evaluation.contradictions),
          evaluation.verdict,
          now,
        );

      db.prepare('UPDATE heroes SET exposure_level = ? WHERE id = ?').run(
        evaluation.projectedExposure,
        hero.id,
      );

      if (parsed.commitmentId) {
        db.prepare(`UPDATE civil_commitments SET status = 'ALIBI_ENVIADO', resolution_note = ? WHERE id = ?`).run(
          `Álibi "${template.title}" enviado para ${contact.name} (${evaluation.verdict}).`,
          parsed.commitmentId,
        );
      }

      let bugleEdition: BugleEdition | null = null;
      if (evaluation.willTriggerBugle) {
        const draft = generateBugleEdition(hero, contact, template, evaluation);
        const bugleInfo = db
          .prepare(
            `INSERT INTO bugle_editions (hero_id, hero_name, hero_alias, headline, subheadline, jameson_quote, exposure_at_trigger, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            draft.heroId,
            draft.heroName,
            draft.heroAlias,
            draft.headline,
            draft.subheadline,
            draft.jamesonQuote,
            draft.exposureAtTrigger,
            draft.createdAt,
          );
        bugleEdition = { id: Number(bugleInfo.lastInsertRowid), ...draft };
        pushActivity(db, 'ALIBI', 'CRITICAL', `🗞️ EDIÇÃO EXTRA DO CLARIM DIÁRIO: ${draft.headline}`);
      } else {
        pushActivity(
          db,
          'ALIBI',
          evaluation.verdict === 'CONTRADICAO_CRITICA'
            ? 'CRITICAL'
            : evaluation.verdict === 'SUSPEITO'
              ? 'WARN'
              : 'SUCCESS',
          `Álibi de ${hero.name} para ${contact.name} ("${template.title}") → ${evaluation.verdict} (${evaluation.credibilityScore}% credibilidade).`,
        );
      }

      res.status(201).json({
        logId: Number(logInfo.lastInsertRowid),
        evaluation,
        bugleEdition,
        snapshot: buildDashboardSnapshot(db),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/alibis/clear-exposure/:heroId', (req, res) => {
    const hero = getHeroById(db, req.params.heroId);
    if (!hero) {
      res.status(404).json({ error: 'Vingador não encontrado.' });
      return;
    }

    const nextExposure = Math.max(10, hero.exposureLevel - 45);
    db.prepare('UPDATE heroes SET exposure_level = ? WHERE id = ?').run(nextExposure, hero.id);

    pushActivity(
      db,
      'ALIBI',
      'SUCCESS',
      `🕶️ Operação Limpeza da S.H.I.E.L.D.: exposição de ${hero.name} reduzida de ${hero.exposureLevel}% para ${nextExposure}%.`,
    );

    res.json({
      ok: true,
      heroId: hero.id,
      previousExposure: hero.exposureLevel,
      exposureLevel: nextExposure,
      snapshot: buildDashboardSnapshot(db),
    });
  });

  return router;
}
