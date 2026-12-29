import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.ts';
import { openDatabase } from '../db/database.ts';
import { seedDatabase } from '../db/seed.ts';

describe('VIDA DUPLA OS — Integração REST API + SQLite', () => {
  let db: DatabaseSync;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = openDatabase(':memory:');
    seedDatabase(db, true);
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it('retorna dashboard inicial populado com 8 Vingadores e 1 conflito ativo do Peter', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.body.heroes).toHaveLength(8);
    expect(res.body.conflicts.length).toBeGreaterThanOrEqual(1);
    expect(res.body.banner.bpm).toBe(118);
  });

  it('dispara emergência preset do Bruce, eleva BPM automaticamente e resolve conflito por troca de plantão', async () => {
    const triggerRes = await request(app)
      .post('/api/emergencies/trigger')
      .send({ presetId: 'chitauri_5th' });
    expect(triggerRes.status).toBe(201);
    expect(triggerRes.body.snapshot.banner.bpm).toBe(136);
    expect(triggerRes.body.conflictsDetected).toBeGreaterThanOrEqual(1);

    const resolveRes = await request(app).post('/api/conflicts/resolve').send({
      emergencyId: triggerRes.body.emergencyId,
      strategy: 'TROCA_PLANTAO',
      substituteHeroId: 'thor',
    });
    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.ok).toBe(true);

    const dash = await request(app).get('/api/dashboard');
    const resolved = dash.body.emergencies.find(
      (e: { id: number }) => e.id === triggerRes.body.emergencyId,
    );
    expect(resolved.status).toBe('RESOLVIDA');
    expect(resolved.assignedHeroId).toBe('thor');
  });

  it('rejeita requisição inválida com HTTP 400 (validação Zod)', async () => {
    const res = await request(app).post('/api/commitments').send({
      heroId: 'peter',
      title: 'A',
      category: 'FAMILIA',
      location: 'Queens',
      startMin: 900,
      endMin: 800,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  it('emite álibis contraditórios até disparar Edição Extra do Clarim Diário e permite limpeza S.H.I.E.L.D.', async () => {
    // 1º envio contraditório: 3ª repetição com Tia May (+36% -> 42 + 36 = 78%)
    const first = await request(app).post('/api/alibis').send({
      heroId: 'peter',
      contactId: 'tia_may',
      templateId: 'estagio_stark',
      proofType: 'NENHUM',
    });
    expect(first.status).toBe(201);
    expect(first.body.evaluation.verdict).toBe('CONTRADICAO_CRITICA');

    // 2º envio contraditório: Fofoca no Zap com MJ -> passa de 100% e imprime Clarim Diário!
    const second = await request(app).post('/api/alibis').send({
      heroId: 'peter',
      contactId: 'mj',
      templateId: 'dentista_emergencia',
      proofType: 'NENHUM',
    });
    expect(second.status).toBe(201);
    expect(second.body.bugleEdition).not.toBeNull();
    expect(second.body.bugleEdition.headline).toContain('PETER PARKER');

    const cleanup = await request(app).post('/api/alibis/clear-exposure/peter');
    expect(cleanup.status).toBe(200);
    expect(cleanup.body.exposureLevel).toBe(55);
  });

  it('dispara Protocolo Código Verde no monitor do Bruce e recupera com protocolo calmante', async () => {
    // 118 -> +32 (150) -> +32 (182) -> +28 (210 = Código Verde!)
    await request(app).post('/api/banner/stressor').send({ presetId: 'stressor_hold_music' });
    await request(app).post('/api/banner/stressor').send({ presetId: 'stressor_hold_music' });
    const green = await request(app).post('/api/banner/stressor').send({ presetId: 'stressor_tony_msg' });

    expect(green.status).toBe(200);
    expect(green.body.result.triggeredCodeGreen).toBe(true);
    expect(green.body.snapshot.banner.isCodeGreen).toBe(true);
    expect(green.body.snapshot.banner.wallsBroken).toBe(1);

    // Descompressão variada até voltar abaixo de 150 BPM
    await request(app).post('/api/banner/calm').send({ presetId: 'calm_natasha' });
    const recovered = await request(app).post('/api/banner/calm').send({ presetId: 'calm_tea' });
    expect(recovered.status).toBe(200);
    expect(recovered.body.snapshot.banner.isCodeGreen).toBe(false);
    expect(recovered.body.snapshot.banner.bpm).toBeLessThan(150);
  });

  it('traduz expressões 2026->1943, gerencia Caderninho do Steve e reseta demo completamente', async () => {
    const tr = await request(app)
      .post('/api/steve/translate')
      .send({ text: 'Tivemos daily sobre deploy e PIX' });
    expect(tr.status).toBe(200);
    expect(tr.body.matches.length).toBeGreaterThanOrEqual(3);

    const add = await request(app)
      .post('/api/steve/notebook')
      .send({ title: 'Entender TikTok', category: 'CULTURA' });
    expect(add.status).toBe(201);

    const toggle = await request(app).patch(`/api/steve/notebook/${add.body.id}/toggle`);
    expect(toggle.status).toBe(200);
    expect(toggle.body.completed).toBe(true);

    // Reset restaura o banco limpo
    const reset = await request(app).post('/api/reset');
    expect(reset.status).toBe(200);
    expect(reset.body.snapshot.banner.bpm).toBe(118);
    expect(reset.body.snapshot.banner.wallsBroken).toBe(0);
    expect(reset.body.snapshot.bugleEditions).toHaveLength(0);
  });
});
