import { describe, expect, it } from 'vitest';
import type {
  AlibiLog,
  AlibiTemplate,
  BannerState,
  CivilCommitment,
  Contact,
  Emergency,
  Hero,
} from '../../shared/types.ts';
import { evaluateAlibi, generateBugleEdition } from '../engines/alibiEngine.ts';
import { applyBannerAction, evaluateCustomStressor } from '../engines/bannerEngine.ts';
import {
  detectConflicts,
  rankHeroSubstitutes,
  simulateCivilStandIn,
  simulateRoute,
} from '../engines/conflictEngine.ts';
import { translateTo1943 } from '../engines/steveEngine.ts';

const peter: Hero = {
  id: 'peter',
  name: 'Peter Parker',
  alias: 'Homem-Aranha',
  role: 'Estudante',
  avatarEmoji: '🕷️',
  colorHex: '#EF4444',
  exposureLevel: 42,
  ankleMonitor: false,
  signatureModal: 'WEB_SWING',
  specialty: 'URBANA',
  motto: 'Teste',
};

const scott: Hero = {
  id: 'scott',
  name: 'Scott Lang',
  alias: 'Homem-Formiga',
  role: 'Condicional',
  avatarEmoji: '🐜',
  colorHex: '#F97316',
  exposureLevel: 35,
  ankleMonitor: true,
  signatureModal: 'LUIS_VAN',
  specialty: 'TECH',
  motto: 'Teste',
};

const thor: Hero = {
  id: 'thor',
  name: 'Thor Odinson',
  alias: 'Deus do Trovão',
  role: 'Asgardiano',
  avatarEmoji: '⚡',
  colorHex: '#38BDF8',
  exposureLevel: 22,
  ankleMonitor: false,
  signatureModal: 'QUINJET',
  specialty: 'COSMICA',
  motto: 'Teste',
};

const bruce: Hero = {
  id: 'bruce',
  name: 'Bruce Banner',
  alias: 'Hulk',
  role: 'Cientista',
  avatarEmoji: '💚',
  colorHex: '#22C55E',
  exposureLevel: 18,
  ankleMonitor: false,
  signatureModal: 'NYC_SUBWAY',
  specialty: 'COSMICA',
  motto: 'Teste',
};

const natasha: Hero = {
  id: 'natasha',
  name: 'Natasha Romanoff',
  alias: 'Viúva Negra',
  role: 'Espiã',
  avatarEmoji: '🕶️',
  colorHex: '#A855F7',
  exposureLevel: 8,
  ankleMonitor: false,
  signatureModal: 'QUINJET',
  specialty: 'URBANA',
  motto: 'Teste',
};

describe('conflictEngine', () => {
  const emergency: Emergency = {
    id: 1,
    title: 'Assalto do Abutre',
    description: 'Teste',
    threatType: 'URBANA',
    location: 'Queens',
    neighborhoodType: 'SUBURBIO',
    startMin: 890,
    endMin: 940,
    severity: 'ALTA',
    status: 'ATIVA',
    primaryHeroId: 'peter',
    assignedHeroId: null,
    resolutionType: null,
    resolutionSummary: null,
    createdAt: new Date().toISOString(),
  };

  const exam: CivilCommitment = {
    id: 1,
    heroId: 'peter',
    title: 'Prova de Física',
    category: 'PROVA_ESCOLAR',
    location: 'Midtown High',
    startMin: 900,
    endMin: 960,
    importance: 'CRITICA',
    contactId: 'mj',
    status: 'AGENDADO',
    resolutionNote: null,
  };

  it('detecta colisão direta e janela insuficiente para troca de traje', () => {
    const direct = detectConflicts([emergency], [exam]);
    expect(direct).toHaveLength(1);
    expect(direct[0]?.severity).toBe('COLISAO_DIRETA');
    expect(direct[0]?.overlapMinutes).toBe(40);

    const tightCommitment: CivilCommitment = { ...exam, id: 2, startMin: 950, endMin: 1000 };
    const tight = detectConflicts([emergency], [tightCommitment]);
    expect(tight).toHaveLength(1);
    expect(tight[0]?.severity).toBe('SEM_TEMPO_TROCA_TRAJE');
  });

  it('bloqueia tornozeleira eletrônica do Scott fora do portal e bloqueia portal sem paciência do Wong', () => {
    const blockedAnkle = simulateRoute(scott, { ...emergency, primaryHeroId: 'scott' }, null, 'LUIS_VAN', 75);
    expect(blockedAnkle.feasible).toBe(false);
    expect(blockedAnkle.blockedReason).toContain('TORNOZELEIRA');

    const blockedPortal = simulateRoute(peter, emergency, exam, 'STRANGE_PORTAL', 10);
    expect(blockedPortal.feasible).toBe(false);
    expect(blockedPortal.blockedReason).toContain('WONG');

    const okPortal = simulateRoute(peter, emergency, exam, 'STRANGE_PORTAL', 75);
    expect(okPortal.feasible).toBe(true);
    expect(okPortal.wongPatienceDelta).toBe(-25);
  });

  it('aplica penalidade de história longa na Van do Luis', () => {
    const luisSim = simulateRoute(peter, emergency, exam, 'LUIS_VAN', 75);
    expect(luisSim.travelMinutes).toBe(40);
    expect(luisSim.comedyReport).toContain('Luis');
  });

  it('ranqueia substitutos priorizando herói livre especialista', () => {
    const ranked = rankHeroSubstitutes(emergency, [peter, scott, thor, natasha], [exam]);
    expect(ranked[0]?.heroId).toBe('natasha');
    expect(ranked[0]?.available).toBe(true);
    const scottRank = ranked.find((r) => r.heroId === 'scott');
    expect(scottRank?.available).toBe(false);
  });

  it('simula dublê civil com resultados temáticos (Thor na prova, Hulk no banco, Natasha impecável)', () => {
    const thorExam = simulateCivilStandIn(thor, exam);
    expect(thorExam.outcomeLevel).toBe('DESASTRE_LENDARIO');

    const hulkBank = simulateCivilStandIn(bruce, { ...exam, category: 'BANCO_BUROCRACIA' });
    expect(hulkBank.outcomeLevel).toBe('DESASTRE_LENDARIO');
    expect(hulkBank.collateralCostBrl).toBeGreaterThan(100000);

    const natashaFbi = simulateCivilStandIn(natasha, { ...exam, category: 'FBI_JURIDICO' });
    expect(natashaFbi.outcomeLevel).toBe('IMPECAVEL');
    expect(natashaFbi.exposureDelta).toBe(0);
  });
});

describe('alibiEngine', () => {
  const tiaMay: Contact = {
    id: 'tia_may',
    name: 'Tia May',
    relation: 'Tia',
    heroId: 'peter',
    socialCircle: 'QUEENS_WHATSAPP',
    suspicionThreshold: 60,
    avatarEmoji: '👩‍🦳',
  };
  const mj: Contact = {
    id: 'mj',
    name: 'MJ',
    relation: 'Namorada',
    heroId: 'peter',
    socialCircle: 'QUEENS_WHATSAPP',
    suspicionThreshold: 45,
    avatarEmoji: '📚',
  };
  const woo: Contact = {
    id: 'agente_woo',
    name: 'Agente Woo',
    relation: 'FBI',
    heroId: 'scott',
    socialCircle: 'FBI_FEDERAL',
    suspicionThreshold: 40,
    avatarEmoji: '🕵️',
  };

  const estagio: AlibiTemplate = {
    id: 'estagio_stark',
    title: 'Estágio Stark',
    category: 'ESTAGIO',
    claimedLocation: 'Torre Stark',
    baseCredibility: 75,
    flavorText: 'Café quântico',
    requiresTravel: false,
  };
  const dentista: AlibiTemplate = {
    id: 'dentista',
    title: 'Dentista Queens',
    category: 'SAUDE',
    claimedLocation: 'Clínica Queens',
    baseCredibility: 80,
    flavorText: 'Cárie súbita',
    requiresTravel: false,
  };
  const paris: AlibiTemplate = {
    id: 'paris',
    title: 'Congresso em Paris',
    category: 'TRABALHO',
    claimedLocation: 'Paris',
    baseCredibility: 65,
    flavorText: 'Viagem',
    requiresTravel: true,
  };

  const baseHistory: AlibiLog[] = [
    {
      id: 1,
      heroId: 'peter',
      contactId: 'tia_may',
      templateId: 'estagio_stark',
      proofType: 'NENHUM',
      customNote: null,
      credibilityScore: 75,
      exposureDelta: 0,
      contradictions: [],
      verdict: 'APROVADO',
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      heroId: 'peter',
      contactId: 'tia_may',
      templateId: 'estagio_stark',
      proofType: 'NENHUM',
      customNote: null,
      credibilityScore: 60,
      exposureDelta: 14,
      contradictions: [],
      verdict: 'SUSPEITO',
      createdAt: new Date().toISOString(),
    },
  ];

  it('detecta saturação crítica na 3ª repetição do mesmo álibi', () => {
    const evalRes = evaluateAlibi({
      hero: { ...peter, exposureLevel: 70 },
      contact: tiaMay,
      template: estagio,
      proofType: 'NENHUM',
      allContacts: [tiaMay, mj, woo],
      allTemplates: [estagio, dentista, paris],
      history: baseHistory,
    });

    expect(evalRes.verdict).toBe('CONTRADICAO_CRITICA');
    expect(evalRes.contradictions.some((c) => c.code === 'SATURACAO')).toBe(true);
    expect(evalRes.willTriggerBugle).toBe(true);

    const edition = generateBugleEdition(peter, tiaMay, estagio, evalRes);
    expect(edition.headline).toContain('PETER PARKER');
  });

  it('detecta colisão de fofoca entre contatos do mesmo círculo social (WhatsApp)', () => {
    const evalRes = evaluateAlibi({
      hero: peter,
      contact: mj,
      template: dentista,
      proofType: 'NENHUM',
      allContacts: [tiaMay, mj, woo],
      allTemplates: [estagio, dentista, paris],
      history: baseHistory,
    });

    expect(evalRes.contradictions.some((c) => c.code === 'COLISAO_FOFOCA')).toBe(true);
    expect(evalRes.verdict).toBe('CONTRADICAO_CRITICA');
  });

  it('detecta contradição de tornozeleira eletrônica para Scott Lang com Agente Woo', () => {
    const evalRes = evaluateAlibi({
      hero: scott,
      contact: woo,
      template: paris,
      proofType: 'NENHUM',
      allContacts: [tiaMay, mj, woo],
      allTemplates: [estagio, dentista, paris],
      history: [],
    });

    expect(evalRes.contradictions.some((c) => c.code === 'TORNOZELEIRA')).toBe(true);
    expect(evalRes.exposureDelta).toBeGreaterThanOrEqual(40);
  });
});

describe('bannerEngine', () => {
  const initial: BannerState = {
    bpm: 180,
    status: 'CRITICO',
    isCodeGreen: false,
    wallsBroken: 0,
    damageCostBrl: 0,
    wongPatience: 75,
    updatedAt: new Date().toISOString(),
  };

  it('avalia gatilho customizado com peso por palavras-chave e exclamações', () => {
    const evalCustom = evaluateCustomStressor('DEPLOY EM PRODUÇÃO NA SEXTA!!!');
    expect(evalCustom.bpmDelta).toBeGreaterThanOrEqual(40);
  });

  it('ativa Código Verde ao cruzar 200 BPM e recupera abaixo de 150 BPM', () => {
    const green = applyBannerAction(
      initial,
      { type: 'STRESSOR', label: 'Trânsito', bpmDelta: 28, baseNote: 'Parado' },
      [],
    );
    expect(green.triggeredCodeGreen).toBe(true);
    expect(green.nextState.isCodeGreen).toBe(true);
    expect(green.nextState.wallsBroken).toBe(1);
    expect(green.nextState.damageCostBrl).toBeGreaterThan(0);

    const calm1 = applyBannerAction(
      green.nextState,
      { type: 'CALM', label: 'Natasha', bpmDelta: -65, baseNote: 'Sol se pondo' },
      [],
    );
    expect(calm1.recoveredFromCodeGreen).toBe(true);
    expect(calm1.nextState.isCodeGreen).toBe(false);
    expect(calm1.nextState.bpm).toBeLessThan(150);
  });

  it('aplica retorno decrescente quando o mesmo calmante é repetido em sequência', () => {
    const repeat = applyBannerAction(
      initial,
      { type: 'CALM', label: 'Chá', bpmDelta: -30, baseNote: 'Chá' },
      [
        {
          id: 1,
          type: 'CALM',
          label: 'Chá',
          bpmDelta: -30,
          resultingBpm: 150,
          note: '',
          createdAt: new Date().toISOString(),
        },
      ],
    );
    expect(Math.abs(repeat.appliedDelta)).toBeLessThan(30);
  });
});

describe('steveEngine', () => {
  it('traduz termos modernos e ativa alerta "Olha a língua!" quando há palavrão leve', () => {
    const res = translateTo1943('Caramba, fizemos deploy na sexta com bug e levei ghosting no PIX!');
    expect(res.watchYourLanguage).toBe(true);
    expect(res.matches.length).toBeGreaterThanOrEqual(3);
    expect(res.translated).toContain('107ª Infantaria');
    expect(res.confusionScore).toBeGreaterThan(60);
  });
});
