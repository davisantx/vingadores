import type { BannerEvent, BannerState } from '../../shared/types.ts';
import { computeBannerStatus } from '../db/database.ts';

export const CODE_GREEN_THRESHOLD = 200;
export const RECOVERY_THRESHOLD = 150;
export const MIN_BPM = 58;
export const MAX_BPM = 260;

const KEYWORD_WEIGHTS: Array<{ pattern: RegExp; weight: number; reason: string }> = [
  { pattern: /deploy|produ[cç][aã]o|sexta/i, weight: 32, reason: 'Deploy em produção na sexta é gatilho gama nível Ômega' },
  { pattern: /tony|stark|reator/i, weight: 28, reason: 'Imprevisto causado pelo Tony Stark' },
  { pattern: /tr[aâ]nsito|engarrafamento|ponte|buzina/i, weight: 24, reason: 'Estresse rodoviário agudo' },
  { pattern: /reuni[aã]o|alinhamento|rh|planilha|slide/i, weight: 25, reason: 'Burocracia corporativa detectada' },
  { pattern: /fila|banco|detran|boleto|imposto/i, weight: 29, reason: 'Tortura administrativa civil' },
  { pattern: /captcha|senha|wi-?fi|impressora|internet/i, weight: 22, reason: 'Falha tecnológica cotidiana' },
  { pattern: /caf[eé]|marmita|thor|lou[cç]a/i, weight: 21, reason: 'Incidente doméstico na Torre' },
  { pattern: /urgente|agora|pra ontem|bug/i, weight: 27, reason: 'Urgência artificial de última hora' },
];

export function evaluateCustomStressor(rawText: string): { bpmDelta: number; note: string } {
  const text = rawText.trim();
  let bpmDelta = 18;
  const matchedReasons: string[] = [];

  for (const rule of KEYWORD_WEIGHTS) {
    if (rule.pattern.test(text)) {
      bpmDelta = Math.max(bpmDelta, rule.weight);
      matchedReasons.push(rule.reason);
    }
  }

  // Exclamações e CAPS LOCK aumentam o nível de irritação
  const exclamations = (text.match(/!/g) ?? []).length;
  if (exclamations > 0) {
    bpmDelta += Math.min(12, exclamations * 4);
  }

  const letters = text.replace(/[^A-Za-zÀ-ÿ]/g, '');
  const upperLetters = text.replace(/[^A-ZÀ-Ý]/g, '');
  if (letters.length >= 6 && upperLetters.length / letters.length > 0.65) {
    bpmDelta += 10;
    matchedReasons.push('Texto em CAIXA ALTA (gritaria)');
  }

  bpmDelta = Math.min(55, bpmDelta);
  const note =
    matchedReasons.length > 0
      ? `${matchedReasons.slice(0, 2).join(' + ')} (+${bpmDelta} BPM).`
      : `Micro-estresse cotidiano registrado no córtex gama (+${bpmDelta} BPM).`;

  return { bpmDelta, note };
}

export interface BannerTransitionResult {
  nextState: BannerState;
  appliedDelta: number;
  triggeredCodeGreen: boolean;
  recoveredFromCodeGreen: boolean;
  damageAddedBrl: number;
  note: string;
}

const DAMAGE_ITEMS = [
  { item: 'Parede de drywall da copa + cafeteira', cost: 42500 },
  { item: 'Porta blindada do elevador Stark (arrancada no susto)', cost: 78000 },
  { item: 'Mesa de reuniões de vidro temperado + projetor 4K', cost: 54000 },
  { item: 'Três divisórias do RH + impressora que travou o papel', cost: 63500 },
];

export function applyBannerAction(
  current: BannerState,
  action: { type: 'STRESSOR' | 'CALM'; label: string; bpmDelta: number; baseNote: string },
  recentEvents: BannerEvent[],
): BannerTransitionResult {
  let effectiveDelta = action.bpmDelta;
  let note = action.baseNote;

  // Retorno decrescente determinístico se repetir o mesmo calmante nas últimas 2 ações
  if (action.type === 'CALM') {
    const recentSame = recentEvents
      .slice(0, 2)
      .filter((ev) => ev.type === 'CALM' && ev.label === action.label).length;

    if (recentSame === 1) {
      effectiveDelta = Math.round(action.bpmDelta * 0.65);
      note = `${action.baseNote} (Eficácia reduzida para 65% por repetição recente — varie o protocolo!)`;
    } else if (recentSame >= 2) {
      effectiveDelta = Math.round(action.bpmDelta * 0.35);
      note = `${action.baseNote} (Bruce já decorou a técnica — eficácia em 35%!)`;
    }
  }

  const nextBpm = Math.max(MIN_BPM, Math.min(MAX_BPM, current.bpm + effectiveDelta));

  let isCodeGreen = current.isCodeGreen;
  let wallsBroken = current.wallsBroken;
  let damageCostBrl = current.damageCostBrl;
  let triggeredCodeGreen = false;
  let recoveredFromCodeGreen = false;
  let damageAddedBrl = 0;

  if (!current.isCodeGreen && nextBpm >= CODE_GREEN_THRESHOLD) {
    isCodeGreen = true;
    triggeredCodeGreen = true;
    wallsBroken += 1;
    const damage = DAMAGE_ITEMS[(wallsBroken - 1) % DAMAGE_ITEMS.length] ?? DAMAGE_ITEMS[0]!;
    damageAddedBrl = damage.cost;
    damageCostBrl += damage.cost;
    note = `🚨 PROTOCOLO CÓDIGO VERDE ATIVADO (${nextBpm} BPM)! Hulk destruiu: ${damage.item} (+R$ ${damage.cost.toLocaleString('pt-BR')}).`;
  } else if (current.isCodeGreen && action.type === 'STRESSOR' && nextBpm >= 225) {
    // Ainda mais estresse durante o Código Verde quebra mais coisa!
    wallsBroken += 1;
    const damage = DAMAGE_ITEMS[(wallsBroken - 1) % DAMAGE_ITEMS.length] ?? DAMAGE_ITEMS[0]!;
    damageAddedBrl = damage.cost;
    damageCostBrl += damage.cost;
    note = `💥 HULK AINDA MAIS FURIOSO (${nextBpm} BPM)! Novo prejuízo: ${damage.item} (+R$ ${damage.cost.toLocaleString('pt-BR')}).`;
  } else if (current.isCodeGreen && nextBpm < RECOVERY_THRESHOLD) {
    isCodeGreen = false;
    recoveredFromCodeGreen = true;
    note = `✅ O sol se pôs! Bruce retornou ao controle (${nextBpm} BPM). Favor providenciar uma calça roxa elástica reserva.`;
  }

  const nextState: BannerState = {
    bpm: nextBpm,
    status: computeBannerStatus(nextBpm, isCodeGreen),
    isCodeGreen,
    wallsBroken,
    damageCostBrl,
    wongPatience: current.wongPatience,
    updatedAt: new Date().toISOString(),
  };

  return {
    nextState,
    appliedDelta: effectiveDelta,
    triggeredCodeGreen,
    recoveredFromCodeGreen,
    damageAddedBrl,
    note,
  };
}
