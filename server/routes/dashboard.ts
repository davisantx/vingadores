import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import type { DashboardSnapshot, DayScore } from '../../shared/types.ts';
import {
  getActivityFeed,
  getAlibiLogs,
  getAlibiTemplates,
  getBannerEvents,
  getBannerState,
  getBugleEditions,
  getCommitments,
  getContacts,
  getEmergencies,
  getHeroes,
  getSteveNotebook,
} from '../db/database.ts';
import { BANNER_PRESETS, EMERGENCY_PRESETS, seedDatabase } from '../db/seed.ts';
import { detectConflicts } from '../engines/conflictEngine.ts';

export function buildDashboardSnapshot(db: DatabaseSync): DashboardSnapshot {
  const heroes = getHeroes(db);
  const rawCommitments = getCommitments(db);
  const emergencies = getEmergencies(db);
  const conflicts = detectConflicts(emergencies, rawCommitments);
  const conflictCommitmentIds = new Set(conflicts.map((c) => c.commitmentId));

  const commitments = rawCommitments.map((cm) => {
    if (conflictCommitmentIds.has(cm.id) && cm.status === 'AGENDADO') {
      return { ...cm, status: 'EM_CONFLITO' as const };
    }
    return cm;
  });

  const contacts = getContacts(db);
  const alibiTemplates = getAlibiTemplates(db);
  const alibiLogs = getAlibiLogs(db);
  const bugleEditions = getBugleEditions(db);
  const banner = getBannerState(db);
  const bannerEvents = getBannerEvents(db);
  const steveNotebook = getSteveNotebook(db);
  const activityFeed = getActivityFeed(db, 30);

  const resolvedEmergencies = emergencies.filter((e) => e.status === 'RESOLVIDA').length;
  const totalEmergencies = emergencies.length;
  const avgExposure =
    heroes.length > 0 ? heroes.reduce((sum, h) => sum + h.exposureLevel, 0) / heroes.length : 0;
  const averageSecrecy = Math.max(0, Math.min(100, Math.round(100 - avgExposure)));

  let scorePoints = 100;
  scorePoints -= conflicts.length * 14;
  scorePoints -= bugleEditions.length * 22;
  scorePoints -= banner.wallsBroken * 15;
  if (banner.isCodeGreen) scorePoints -= 20;
  scorePoints -= Math.round(avgExposure * 0.35);

  let overallGrade: DayScore['overallGrade'] = 'S+';
  if (scorePoints < 35) overallGrade = 'CAOS TOTAL';
  else if (scorePoints < 55) overallGrade = 'C';
  else if (scorePoints < 72) overallGrade = 'B';
  else if (scorePoints < 88) overallGrade = 'A';

  const dayScore: DayScore = {
    resolvedEmergencies,
    totalEmergencies,
    activeConflicts: conflicts.length,
    averageSecrecy,
    wallsBroken: banner.wallsBroken,
    collateralDamageBrl: banner.damageCostBrl,
    bugleEditionsCount: bugleEditions.length,
    overallGrade,
  };

  return {
    heroes,
    commitments,
    emergencies,
    conflicts,
    emergencyPresets: EMERGENCY_PRESETS,
    contacts,
    alibiTemplates,
    alibiLogs,
    bugleEditions,
    banner,
    bannerEvents,
    bannerPresets: BANNER_PRESETS,
    steveNotebook,
    activityFeed,
    dayScore,
  };
}

export function createDashboardRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/dashboard', (_req, res) => {
    res.json(buildDashboardSnapshot(db));
  });

  router.post('/reset', (_req, res) => {
    seedDatabase(db, true);
    res.json({
      ok: true,
      message: 'Cenário de demonstração restaurado para o estado inicial limpo!',
      snapshot: buildDashboardSnapshot(db),
    });
  });

  return router;
}
