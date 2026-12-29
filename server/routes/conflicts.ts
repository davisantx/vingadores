import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import {
  getBannerEvents,
  getBannerState,
  getCommitments,
  getContacts,
  getEmergencies,
  getHeroById,
  getHeroes,
  pushActivity,
} from '../db/database.ts';
import { EMERGENCY_PRESETS } from '../db/seed.ts';
import { applyBannerAction } from '../engines/bannerEngine.ts';
import {
  detectConflicts,
  formatMinutes,
  rankHeroSubstitutes,
  simulateCivilStandIn,
  simulateRoute,
} from '../engines/conflictEngine.ts';
import { buildDashboardSnapshot } from './dashboard.ts';

const createCommitmentSchema = z
  .object({
    heroId: z.string().min(1),
    title: z.string().min(3, 'Informe um título com pelo menos 3 caracteres').max(120),
    category: z.enum([
      'PROVA_ESCOLAR',
      'FAMILIA',
      'FBI_JURIDICO',
      'CORPORATIVO',
      'BANCO_BUROCRACIA',
      'CONDOMINIO',
    ]),
    location: z.string().min(2).max(120),
    startMin: z.number().int().min(360).max(1380),
    endMin: z.number().int().min(375).max(1435),
    importance: z.enum(['MEDIA', 'ALTA', 'CRITICA']).default('ALTA'),
    contactId: z.string().nullable().optional(),
  })
  .refine((data) => data.endMin > data.startMin, {
    message: 'Horário de término deve ser maior que o horário de início',
  });

const triggerEmergencySchema = z.union([
  z.object({ presetId: z.string().min(1) }),
  z.object({
    custom: z
      .object({
        title: z.string().min(3).max(120),
        description: z.string().min(3).max(300),
        threatType: z.enum(['URBANA', 'TECH', 'MAGICA', 'COSMICA']),
        location: z.string().min(2).max(120),
        neighborhoodType: z.enum(['MANHATTAN', 'SUBURBIO', 'METRO', 'PONTE']),
        startMin: z.number().int().min(360).max(1380),
        endMin: z.number().int().min(375).max(1435),
        severity: z.enum(['MEDIA', 'ALTA', 'OMEGA']),
        primaryHeroId: z.string().min(1),
      })
      .refine((d) => d.endMin > d.startMin, {
        message: 'Horário final da emergência deve ser maior que o inicial',
      }),
  }),
]);

const simulateSchema = z.object({
  emergencyId: z.number().int().positive(),
  commitmentId: z.number().int().positive().nullable().optional(),
  strategy: z.enum(['ROTA_DIRETA', 'TROCA_PLANTAO', 'DUBLE_CIVIL']),
  modal: z
    .enum(['WEB_SWING', 'IRON_SUIT', 'QUINJET', 'NYC_SUBWAY', 'LUIS_VAN', 'STRANGE_PORTAL'])
    .optional(),
  standInHeroId: z.string().optional(),
});

const resolveSchema = z.object({
  emergencyId: z.number().int().positive(),
  commitmentId: z.number().int().positive().nullable().optional(),
  strategy: z.enum(['ROTA_DIRETA', 'TROCA_PLANTAO', 'DUBLE_CIVIL']),
  modal: z
    .enum(['WEB_SWING', 'IRON_SUIT', 'QUINJET', 'NYC_SUBWAY', 'LUIS_VAN', 'STRANGE_PORTAL'])
    .optional(),
  substituteHeroId: z.string().optional(),
  standInHeroId: z.string().optional(),
});

export function createConflictsRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/logistics', (_req, res) => {
    const heroes = getHeroes(db);
    const commitments = getCommitments(db);
    const emergencies = getEmergencies(db);
    const conflicts = detectConflicts(emergencies, commitments);
    const banner = getBannerState(db);

    res.json({
      heroes,
      commitments,
      emergencies,
      conflicts,
      emergencyPresets: EMERGENCY_PRESETS,
      wongPatience: banner.wongPatience,
    });
  });

  router.post('/commitments', (req, res, next) => {
    try {
      const parsed = createCommitmentSchema.parse(req.body);
      const hero = getHeroById(db, parsed.heroId);
      if (!hero) {
        res.status(404).json({ error: 'Vingador não encontrado.' });
        return;
      }

      const contactId =
        parsed.contactId && getContacts(db).some((c) => c.id === parsed.contactId)
          ? parsed.contactId
          : null;

      const info = db
        .prepare(
          `INSERT INTO civil_commitments (hero_id, title, category, location, start_min, end_min, importance, contact_id, status, resolution_note)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'AGENDADO', NULL)`,
        )
        .run(
          parsed.heroId,
          parsed.title,
          parsed.category,
          parsed.location,
          parsed.startMin,
          parsed.endMin,
          parsed.importance,
          contactId,
        );

      pushActivity(
        db,
        'LOGISTICA',
        'INFO',
        `Novo compromisso civil para ${hero.name}: "${parsed.title}" (${formatMinutes(parsed.startMin)}–${formatMinutes(parsed.endMin)}).`,
      );

      res.status(201).json({
        id: Number(info.lastInsertRowid),
        snapshot: buildDashboardSnapshot(db),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/emergencies/trigger', (req, res, next) => {
    try {
      const parsed = triggerEmergencySchema.parse(req.body);
      let payload;

      if ('presetId' in parsed) {
        const preset = EMERGENCY_PRESETS.find((p) => p.id === parsed.presetId);
        if (!preset) {
          res.status(404).json({ error: 'Preset de emergência não encontrado.' });
          return;
        }
        payload = preset;
      } else {
        payload = parsed.custom;
      }

      const hero = getHeroById(db, payload.primaryHeroId);
      if (!hero) {
        res.status(404).json({ error: 'Herói principal não encontrado.' });
        return;
      }

      const now = new Date().toISOString();
      const info = db
        .prepare(
          `INSERT INTO emergencies (title, description, threat_type, location, neighborhood_type, start_min, end_min, severity, status, primary_hero_id, assigned_hero_id, resolution_type, resolution_summary, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ATIVA', ?, NULL, NULL, NULL, ?)`,
        )
        .run(
          payload.title,
          payload.description,
          payload.threatType,
          payload.location,
          payload.neighborhoodType,
          payload.startMin,
          payload.endMin,
          payload.severity,
          payload.primaryHeroId,
          now,
        );

      const newEmergencyId = Number(info.lastInsertRowid);
      const allEmergencies = getEmergencies(db);
      const allCommitments = getCommitments(db);
      const conflicts = detectConflicts(allEmergencies, allCommitments).filter(
        (c) => c.emergencyId === newEmergencyId,
      );

      for (const conflict of conflicts) {
        db.prepare(`UPDATE civil_commitments SET status = 'EM_CONFLITO' WHERE id = ? AND status = 'AGENDADO'`).run(
          conflict.commitmentId,
        );
      }

      // Efeito integrado entre módulos: emergência envolvendo Bruce eleva o BPM automaticamente!
      let triggeredCodeGreen = false;
      if (payload.primaryHeroId === 'bruce') {
        const currentBanner = getBannerState(db);
        const recentEvents = getBannerEvents(db);
        const transition = applyBannerAction(
          currentBanner,
          {
            type: 'STRESSOR',
            label: `Alerta de Emergência: ${payload.title}`,
            bpmDelta: 18,
            baseNote: 'Emergência disparou no celular do Bruce bem no meio da rotina civil (+18 BPM).',
          },
          recentEvents,
        );
        triggeredCodeGreen = transition.triggeredCodeGreen;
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
          `Emergência: ${payload.title}`,
          transition.appliedDelta,
          transition.nextState.bpm,
          transition.note,
          now,
        );
      }

      pushActivity(
        db,
        'LOGISTICA',
        conflicts.length > 0 ? 'CRITICAL' : 'WARN',
        `🚨 EMERGÊNCIA: "${payload.title}" às ${formatMinutes(payload.startMin)} (${hero.alias})${conflicts.length > 0 ? ` — ${conflicts.length} conflito(s) civil(is) detectado(s)!` : '.'}`,
      );

      res.status(201).json({
        emergencyId: newEmergencyId,
        conflictsDetected: conflicts.length,
        triggeredCodeGreen,
        snapshot: buildDashboardSnapshot(db),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/conflicts/simulate', (req, res, next) => {
    try {
      const parsed = simulateSchema.parse(req.body);
      const emergencies = getEmergencies(db);
      const emergency = emergencies.find((e) => e.id === parsed.emergencyId);
      if (!emergency) {
        res.status(404).json({ error: 'Emergência não encontrada.' });
        return;
      }

      const heroes = getHeroes(db);
      const commitments = getCommitments(db);
      const banner = getBannerState(db);
      const hero = heroes.find((h) => h.id === emergency.primaryHeroId);
      if (!hero) {
        res.status(404).json({ error: 'Herói principal não encontrado.' });
        return;
      }

      const commitment = parsed.commitmentId
        ? (commitments.find((c) => c.id === parsed.commitmentId) ?? null)
        : (commitments.find(
            (c) =>
              c.heroId === emergency.primaryHeroId &&
              detectConflicts([emergency], [c]).length > 0,
          ) ?? null);

      if (parsed.strategy === 'ROTA_DIRETA') {
        const modal = parsed.modal ?? hero.signatureModal;
        const route = simulateRoute(hero, emergency, commitment, modal, banner.wongPatience);
        res.json({ strategy: 'ROTA_DIRETA', route });
        return;
      }

      if (parsed.strategy === 'TROCA_PLANTAO') {
        const substitutes = rankHeroSubstitutes(emergency, heroes, commitments);
        res.json({ strategy: 'TROCA_PLANTAO', substitutes });
        return;
      }

      if (!commitment) {
        res.status(400).json({ error: 'Não há compromisso civil colidindo para enviar um dublê.' });
        return;
      }

      const standInHero = heroes.find((h) => h.id === parsed.standInHeroId);
      if (!standInHero) {
        res.status(400).json({ error: 'Selecione um Vingador para atuar como dublê civil.' });
        return;
      }

      const standIn = simulateCivilStandIn(standInHero, commitment);
      res.json({ strategy: 'DUBLE_CIVIL', standIn });
    } catch (err) {
      next(err);
    }
  });

  router.post('/conflicts/resolve', (req, res, next) => {
    try {
      const parsed = resolveSchema.parse(req.body);
      const emergencies = getEmergencies(db);
      const emergency = emergencies.find((e) => e.id === parsed.emergencyId);
      if (!emergency) {
        res.status(404).json({ error: 'Emergência não encontrada.' });
        return;
      }
      if (emergency.status === 'RESOLVIDA') {
        res.status(400).json({ error: 'Esta emergência já foi resolvida.' });
        return;
      }

      const heroes = getHeroes(db);
      const commitments = getCommitments(db);
      const banner = getBannerState(db);
      const primaryHero = heroes.find((h) => h.id === emergency.primaryHeroId);
      if (!primaryHero) {
        res.status(404).json({ error: 'Herói principal não encontrado.' });
        return;
      }

      const commitment = parsed.commitmentId
        ? (commitments.find((c) => c.id === parsed.commitmentId) ?? null)
        : (commitments.find(
            (c) =>
              c.heroId === emergency.primaryHeroId &&
              detectConflicts([emergency], [c]).length > 0,
          ) ?? null);

      let comedyReport = '';
      let summary = '';
      let assignedHeroId = primaryHero.id;

      if (parsed.strategy === 'ROTA_DIRETA') {
        const modal = parsed.modal ?? primaryHero.signatureModal;
        const sim = simulateRoute(primaryHero, emergency, commitment, modal, banner.wongPatience);

        if (sim.blockedReason) {
          res.status(400).json({ error: sim.blockedReason, simulation: sim });
          return;
        }

        const nextExposure = Math.min(100, primaryHero.exposureLevel + sim.exposureDelta);
        const nextWong = Math.max(0, Math.min(100, banner.wongPatience + sim.wongPatienceDelta));

        db.prepare('UPDATE heroes SET exposure_level = ? WHERE id = ?').run(nextExposure, primaryHero.id);
        db.prepare('UPDATE banner_state SET wong_patience = ?, updated_at = ? WHERE id = 1').run(
          nextWong,
          new Date().toISOString(),
        );

        summary = `${primaryHero.alias} usou ${sim.modalLabel} (${sim.totalMinutesNeeded} min${sim.delayMinutes > 0 ? `, atraso de ${sim.delayMinutes} min` : ', no prazo'}).`;
        comedyReport = sim.comedyReport;

        if (commitment) {
          db.prepare(`UPDATE civil_commitments SET status = 'CONCLUIDO', resolution_note = ? WHERE id = ?`).run(
            `${sim.modalLabel}: ${sim.comedyReport}`,
            commitment.id,
          );
        }
      } else if (parsed.strategy === 'TROCA_PLANTAO') {
        const subId = parsed.substituteHeroId;
        const subHero = heroes.find((h) => h.id === subId && h.id !== primaryHero.id);
        if (!subHero) {
          res.status(400).json({ error: 'Escolha um Vingador substituto válido.' });
          return;
        }

        assignedHeroId = subHero.id;
        const extraNote = subHero.ankleMonitor
          ? ' ALERTA: a tornozeleira do Scott disparou na cena do crime (+25% exposição)!'
          : ' Troca executada sem vazamento de identidade.';

        if (subHero.ankleMonitor) {
          db.prepare('UPDATE heroes SET exposure_level = MIN(100, exposure_level + 25) WHERE id = ?').run(subHero.id);
        }

        summary = `Plantão transferido para ${subHero.alias}, liberando ${primaryHero.name} para o compromisso civil.`;
        comedyReport = `${subHero.alias} assumiu "${emergency.title}" no lugar de ${primaryHero.alias}.${extraNote}`;

        if (commitment) {
          db.prepare(`UPDATE civil_commitments SET status = 'CONCLUIDO', resolution_note = ? WHERE id = ?`).run(
            `Compromisso mantido! ${subHero.alias} cobriu a emergência em campo.`,
            commitment.id,
          );
        }
      } else {
        // DUBLE_CIVIL
        if (!commitment) {
          res.status(400).json({ error: 'Nenhum compromisso civil em conflito para enviar dublê.' });
          return;
        }
        const standInHero = heroes.find((h) => h.id === parsed.standInHeroId && h.id !== primaryHero.id);
        if (!standInHero) {
          res.status(400).json({ error: 'Selecione outro Vingador para atuar como dublê civil.' });
          return;
        }

        const sim = simulateCivilStandIn(standInHero, commitment);
        summary = `${primaryHero.alias} combateu a ameaça enquanto ${standInHero.alias} foi de dublê em "${commitment.title}".`;
        comedyReport = sim.comedyReport;

        db.prepare('UPDATE heroes SET exposure_level = MIN(100, exposure_level + ?) WHERE id = ?').run(
          sim.exposureDelta,
          primaryHero.id,
        );

        if (sim.collateralCostBrl > 0) {
          const extraWall = standInHero.id === 'bruce' && sim.outcomeLevel === 'DESASTRE_LENDARIO' ? 1 : 0;
          db.prepare(
            `UPDATE banner_state SET damage_cost_brl = damage_cost_brl + ?, walls_broken = walls_broken + ?, updated_at = ? WHERE id = 1`,
          ).run(sim.collateralCostBrl, extraWall, new Date().toISOString());
        }

        db.prepare(`UPDATE civil_commitments SET status = 'COBERTO_POR_DUBLE', resolution_note = ? WHERE id = ?`).run(
          `Dublê ${standInHero.alias}: ${sim.comedyReport}`,
          commitment.id,
        );
      }

      db.prepare(
        `UPDATE emergencies SET status = 'RESOLVIDA', assigned_hero_id = ?, resolution_type = ?, resolution_summary = ? WHERE id = ?`,
      ).run(assignedHeroId, parsed.strategy, `${summary} ${comedyReport}`, emergency.id);

      pushActivity(db, 'LOGISTICA', 'SUCCESS', `✅ Conflito resolvido (${parsed.strategy}): ${summary}`);

      res.json({
        ok: true,
        summary,
        comedyReport,
        snapshot: buildDashboardSnapshot(db),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
