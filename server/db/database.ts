import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  ActivityFeedItem,
  AlibiContradiction,
  AlibiLog,
  AlibiTemplate,
  BannerEvent,
  BannerState,
  BugleEdition,
  CivilCommitment,
  Contact,
  Emergency,
  Hero,
  SteveNotebookItem,
} from '../../shared/types.ts';

export function openDatabase(dbPath: string): DatabaseSync {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  initSchema(db);
  return db;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS heroes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      alias TEXT NOT NULL,
      role TEXT NOT NULL,
      avatar_emoji TEXT NOT NULL,
      color_hex TEXT NOT NULL,
      exposure_level INTEGER NOT NULL DEFAULT 10,
      ankle_monitor INTEGER NOT NULL DEFAULT 0,
      signature_modal TEXT NOT NULL,
      specialty TEXT NOT NULL,
      motto TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      relation TEXT NOT NULL,
      hero_id TEXT NOT NULL REFERENCES heroes(id),
      social_circle TEXT NOT NULL,
      suspicion_threshold INTEGER NOT NULL DEFAULT 60,
      avatar_emoji TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS civil_commitments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hero_id TEXT NOT NULL REFERENCES heroes(id),
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      start_min INTEGER NOT NULL,
      end_min INTEGER NOT NULL,
      importance TEXT NOT NULL DEFAULT 'ALTA',
      contact_id TEXT REFERENCES contacts(id),
      status TEXT NOT NULL DEFAULT 'AGENDADO',
      resolution_note TEXT
    );

    CREATE TABLE IF NOT EXISTS emergencies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      threat_type TEXT NOT NULL,
      location TEXT NOT NULL,
      neighborhood_type TEXT NOT NULL,
      start_min INTEGER NOT NULL,
      end_min INTEGER NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ATIVA',
      primary_hero_id TEXT NOT NULL REFERENCES heroes(id),
      assigned_hero_id TEXT REFERENCES heroes(id),
      resolution_type TEXT,
      resolution_summary TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS alibi_templates (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      claimed_location TEXT NOT NULL,
      base_credibility INTEGER NOT NULL,
      flavor_text TEXT NOT NULL,
      requires_travel INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS alibi_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hero_id TEXT NOT NULL REFERENCES heroes(id),
      contact_id TEXT NOT NULL REFERENCES contacts(id),
      template_id TEXT NOT NULL REFERENCES alibi_templates(id),
      proof_type TEXT NOT NULL,
      custom_note TEXT,
      credibility_score INTEGER NOT NULL,
      exposure_delta INTEGER NOT NULL,
      contradictions_json TEXT NOT NULL,
      verdict TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bugle_editions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hero_id TEXT NOT NULL REFERENCES heroes(id),
      hero_name TEXT NOT NULL,
      hero_alias TEXT NOT NULL,
      headline TEXT NOT NULL,
      subheadline TEXT NOT NULL,
      jameson_quote TEXT NOT NULL,
      exposure_at_trigger INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS banner_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      bpm INTEGER NOT NULL DEFAULT 118,
      is_code_green INTEGER NOT NULL DEFAULT 0,
      walls_broken INTEGER NOT NULL DEFAULT 0,
      damage_cost_brl INTEGER NOT NULL DEFAULT 0,
      wong_patience INTEGER NOT NULL DEFAULT 75,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS banner_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      label TEXT NOT NULL,
      bpm_delta INTEGER NOT NULL,
      resulting_bpm INTEGER NOT NULL,
      note TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS steve_notebook (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      steve_comment TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_feed (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module TEXT NOT NULL,
      severity TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

export function getHeroes(db: DatabaseSync): Hero[] {
  const rows = db.prepare('SELECT * FROM heroes ORDER BY id ASC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    alias: String(r.alias),
    role: String(r.role),
    avatarEmoji: String(r.avatar_emoji),
    colorHex: String(r.color_hex),
    exposureLevel: Number(r.exposure_level),
    ankleMonitor: Boolean(r.ankle_monitor),
    signatureModal: String(r.signature_modal) as Hero['signatureModal'],
    specialty: String(r.specialty) as Hero['specialty'],
    motto: String(r.motto),
  }));
}

export function getHeroById(db: DatabaseSync, id: string): Hero | undefined {
  return getHeroes(db).find((h) => h.id === id);
}

export function getContacts(db: DatabaseSync): Contact[] {
  const rows = db.prepare('SELECT * FROM contacts ORDER BY hero_id, name').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    relation: String(r.relation),
    heroId: String(r.hero_id),
    socialCircle: String(r.social_circle),
    suspicionThreshold: Number(r.suspicion_threshold),
    avatarEmoji: String(r.avatar_emoji),
  }));
}

export function getCommitments(db: DatabaseSync): CivilCommitment[] {
  const rows = db
    .prepare('SELECT * FROM civil_commitments ORDER BY start_min ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    heroId: String(r.hero_id),
    title: String(r.title),
    category: String(r.category) as CivilCommitment['category'],
    location: String(r.location),
    startMin: Number(r.start_min),
    endMin: Number(r.end_min),
    importance: String(r.importance) as CivilCommitment['importance'],
    contactId: r.contact_id ? String(r.contact_id) : null,
    status: String(r.status) as CivilCommitment['status'],
    resolutionNote: r.resolution_note ? String(r.resolution_note) : null,
  }));
}

export function getEmergencies(db: DatabaseSync): Emergency[] {
  const rows = db
    .prepare('SELECT * FROM emergencies ORDER BY CASE status WHEN \'ATIVA\' THEN 0 ELSE 1 END, start_min ASC, id DESC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description),
    threatType: String(r.threat_type) as Emergency['threatType'],
    location: String(r.location),
    neighborhoodType: String(r.neighborhood_type) as Emergency['neighborhoodType'],
    startMin: Number(r.start_min),
    endMin: Number(r.end_min),
    severity: String(r.severity) as Emergency['severity'],
    status: String(r.status) as Emergency['status'],
    primaryHeroId: String(r.primary_hero_id),
    assignedHeroId: r.assigned_hero_id ? String(r.assigned_hero_id) : null,
    resolutionType: r.resolution_type ? (String(r.resolution_type) as Emergency['resolutionType']) : null,
    resolutionSummary: r.resolution_summary ? String(r.resolution_summary) : null,
    createdAt: String(r.created_at),
  }));
}

export function getAlibiTemplates(db: DatabaseSync): AlibiTemplate[] {
  const rows = db.prepare('SELECT * FROM alibi_templates ORDER BY category, title').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    category: String(r.category) as AlibiTemplate['category'],
    claimedLocation: String(r.claimed_location),
    baseCredibility: Number(r.base_credibility),
    flavorText: String(r.flavor_text),
    requiresTravel: Boolean(r.requires_travel),
  }));
}

export function getAlibiLogs(db: DatabaseSync): AlibiLog[] {
  const rows = db.prepare('SELECT * FROM alibi_logs ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    heroId: String(r.hero_id),
    contactId: String(r.contact_id),
    templateId: String(r.template_id),
    proofType: String(r.proof_type) as AlibiLog['proofType'],
    customNote: r.custom_note ? String(r.custom_note) : null,
    credibilityScore: Number(r.credibility_score),
    exposureDelta: Number(r.exposure_delta),
    contradictions: JSON.parse(String(r.contradictions_json)) as AlibiContradiction[],
    verdict: String(r.verdict) as AlibiLog['verdict'],
    createdAt: String(r.created_at),
  }));
}

export function getBugleEditions(db: DatabaseSync): BugleEdition[] {
  const rows = db.prepare('SELECT * FROM bugle_editions ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    heroId: String(r.hero_id),
    heroName: String(r.hero_name),
    heroAlias: String(r.hero_alias),
    headline: String(r.headline),
    subheadline: String(r.subheadline),
    jamesonQuote: String(r.jameson_quote),
    exposureAtTrigger: Number(r.exposure_at_trigger),
    createdAt: String(r.created_at),
  }));
}

export function computeBannerStatus(bpm: number, isCodeGreen: boolean): BannerState['status'] {
  if (isCodeGreen || bpm >= 200) return 'CODIGO_VERDE';
  if (bpm >= 170) return 'CRITICO';
  if (bpm >= 135) return 'TENSAO';
  return 'ESTAVEL';
}

export function getBannerState(db: DatabaseSync): BannerState {
  const r = db.prepare('SELECT * FROM banner_state WHERE id = 1').get() as Record<string, unknown> | undefined;
  if (!r) {
    return {
      bpm: 118,
      status: 'ESTAVEL',
      isCodeGreen: false,
      wallsBroken: 0,
      damageCostBrl: 0,
      wongPatience: 75,
      updatedAt: new Date().toISOString(),
    };
  }
  const bpm = Number(r.bpm);
  const isCodeGreen = Boolean(r.is_code_green);
  return {
    bpm,
    status: computeBannerStatus(bpm, isCodeGreen),
    isCodeGreen,
    wallsBroken: Number(r.walls_broken),
    damageCostBrl: Number(r.damage_cost_brl),
    wongPatience: Number(r.wong_patience),
    updatedAt: String(r.updated_at),
  };
}

export function getBannerEvents(db: DatabaseSync): BannerEvent[] {
  const rows = db.prepare('SELECT * FROM banner_events ORDER BY id DESC LIMIT 25').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    type: String(r.type) as BannerEvent['type'],
    label: String(r.label),
    bpmDelta: Number(r.bpm_delta),
    resultingBpm: Number(r.resulting_bpm),
    note: String(r.note),
    createdAt: String(r.created_at),
  }));
}

export function getSteveNotebook(db: DatabaseSync): SteveNotebookItem[] {
  const rows = db.prepare('SELECT * FROM steve_notebook ORDER BY completed ASC, id ASC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    category: String(r.category) as SteveNotebookItem['category'],
    completed: Boolean(r.completed),
    steveComment: String(r.steve_comment),
    createdAt: String(r.created_at),
  }));
}

export function getActivityFeed(db: DatabaseSync, limit = 30): ActivityFeedItem[] {
  const rows = db
    .prepare('SELECT * FROM activity_feed ORDER BY id DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    module: String(r.module) as ActivityFeedItem['module'],
    severity: String(r.severity) as ActivityFeedItem['severity'],
    message: String(r.message),
    createdAt: String(r.created_at),
  }));
}

export function pushActivity(
  db: DatabaseSync,
  module: ActivityFeedItem['module'],
  severity: ActivityFeedItem['severity'],
  message: string,
): void {
  db.prepare('INSERT INTO activity_feed (module, severity, message, created_at) VALUES (?, ?, ?, ?)').run(
    module,
    severity,
    message,
    new Date().toISOString(),
  );
}
