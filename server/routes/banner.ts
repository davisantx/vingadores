import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { getBannerEvents, getBannerState, pushActivity } from '../db/database.ts';
import { BANNER_PRESETS } from '../db/seed.ts';
import { applyBannerAction, evaluateCustomStressor } from '../engines/bannerEngine.ts';
import { buildDashboardSnapshot } from './dashboard.ts';

const stressorSchema = z.union([
  z.object({ presetId: z.string().min(1) }),
  z.object({ customText: z.string().min(3, 'Descreva o imprevisto (mín. 3 caracteres)').max(140) }),
]);

const calmSchema = z.object({
  presetId: z.string().min(1),
});

export function createBannerRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/banner', (_req, res) => {
    res.json({
      state: getBannerState(db),
      events: getBannerEvents(db),
      presets: BANNER_PRESETS,
    });
  });

  router.post('/banner/stressor', (req, res, next) => {
    try {
      const parsed = stressorSchema.parse(req.body);
      const current = getBannerState(db);
      const recentEvents = getBannerEvents(db);

      let label: string;
      let bpmDelta: number;
      let baseNote: string;

      if ('presetId' in parsed) {
        const preset = BANNER_PRESETS.find((p) => p.id === parsed.presetId && p.category === 'STRESSOR');
        if (!preset) {
          res.status(404).json({ error: 'Gatilho de estresse não encontrado.' });
          return;
        }
        label = preset.label;
        bpmDelta = preset.bpmDelta;
        baseNote = preset.description;
      } else {
        label = parsed.customText.trim();
        const evaluated = evaluateCustomStressor(label);
        bpmDelta = evaluated.bpmDelta;
        baseNote = evaluated.note;
      }

      const transition = applyBannerAction(
        current,
        { type: 'STRESSOR', label, bpmDelta, baseNote },
        recentEvents,
      );

      db.prepare(
        `UPDATE banner_state SET bpm = ?, is_code_green = ?, walls_broken = ?, damage_cost_brl = ?, updated_at = ? WHERE id = 1`,
      ).run(
        transition.nextState.bpm,
        transition.nextState.isCodeGreen ? 1 : 0,
        transition.nextState.wallsBroken,
        transition.nextState.damageCostBrl,
        transition.nextState.updatedAt,
      );

      db.prepare(
        `INSERT INTO banner_events (type, label, bpm_delta, resulting_bpm, note, created_at) VALUES ('STRESSOR', ?, ?, ?, ?, ?)`,
      ).run(
        label,
        transition.appliedDelta,
        transition.nextState.bpm,
        transition.note,
        transition.nextState.updatedAt,
      );

      pushActivity(
        db,
        'BANNER',
        transition.nextState.isCodeGreen ? 'CRITICAL' : 'WARN',
        transition.triggeredCodeGreen
          ? transition.note
          : `💚 Bruce Banner +${transition.appliedDelta} BPM (${transition.nextState.bpm} BPM): ${label}`,
      );

      res.json({
        result: transition,
        snapshot: buildDashboardSnapshot(db),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/banner/calm', (req, res, next) => {
    try {
      const parsed = calmSchema.parse(req.body);
      const preset = BANNER_PRESETS.find((p) => p.id === parsed.presetId && p.category === 'CALM');
      if (!preset) {
        res.status(404).json({ error: 'Protocolo de descompressão não encontrado.' });
        return;
      }

      const current = getBannerState(db);
      const recentEvents = getBannerEvents(db);
      const transition = applyBannerAction(
        current,
        {
          type: 'CALM',
          label: preset.label,
          bpmDelta: preset.bpmDelta,
          baseNote: preset.description,
        },
        recentEvents,
      );

      db.prepare(
        `UPDATE banner_state SET bpm = ?, is_code_green = ?, walls_broken = ?, damage_cost_brl = ?, updated_at = ? WHERE id = 1`,
      ).run(
        transition.nextState.bpm,
        transition.nextState.isCodeGreen ? 1 : 0,
        transition.nextState.wallsBroken,
        transition.nextState.damageCostBrl,
        transition.nextState.updatedAt,
      );

      db.prepare(
        `INSERT INTO banner_events (type, label, bpm_delta, resulting_bpm, note, created_at) VALUES ('CALM', ?, ?, ?, ?, ?)`,
      ).run(
        preset.label,
        transition.appliedDelta,
        transition.nextState.bpm,
        transition.note,
        transition.nextState.updatedAt,
      );

      pushActivity(
        db,
        'BANNER',
        transition.recoveredFromCodeGreen ? 'SUCCESS' : 'INFO',
        transition.recoveredFromCodeGreen
          ? transition.note
          : `🧘 Descompressão no Bruce (${transition.appliedDelta} BPM → ${transition.nextState.bpm} BPM): ${preset.label}`,
      );

      res.json({
        result: transition,
        snapshot: buildDashboardSnapshot(db),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
