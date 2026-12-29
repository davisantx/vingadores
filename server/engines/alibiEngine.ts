import type {
  AlibiContradiction,
  AlibiEvaluation,
  AlibiLog,
  AlibiTemplate,
  BugleEdition,
  Contact,
  Hero,
  ProofType,
} from '../../shared/types.ts';

export interface EvaluateAlibiInput {
  hero: Hero;
  contact: Contact;
  template: AlibiTemplate;
  proofType: ProofType;
  allContacts: Contact[];
  allTemplates: AlibiTemplate[];
  history: AlibiLog[];
}

export function evaluateAlibi(input: EvaluateAlibiInput): AlibiEvaluation {
  const { hero, contact, template, proofType, allContacts, allTemplates, history } = input;
  const contradictions: AlibiContradiction[] = [];

  const heroHistory = history.filter((log) => log.heroId === hero.id);

  // 1. REGRA DE SATURAÇÃO (mesmo herói + mesmo contato + mesmo template)
  const sameTemplateCount = heroHistory.filter(
    (log) => log.contactId === contact.id && log.templateId === template.id,
  ).length;

  if (sameTemplateCount === 1) {
    contradictions.push({
      code: 'SATURACAO',
      severity: 'ALERTA',
      message: `2ª vez usando "${template.title}" com ${contact.name}. ${contact.name} começou a achar essa coincidência bem estranha.`,
      exposurePenalty: 14,
    });
  } else if (sameTemplateCount >= 2) {
    contradictions.push({
      code: 'SATURACAO',
      severity: 'CRITICO',
      message: `CONTRADIÇÃO POR SATURAÇÃO (${sameTemplateCount + 1}ª vez!): ${contact.name} já checou a história de "${template.title}" e descobriu que não existe expediente nesse horário!`,
      exposurePenalty: 36,
    });
  }

  // 2. REGRA DE COLISÃO DE FOFOCA (Grafo de Círculo Social)
  // Se o herói contou recentemente para OUTRO contato do mesmo círculo social que estava em OUTRO local!
  const circleContactIds = new Set(
    allContacts
      .filter((c) => c.socialCircle === contact.socialCircle && c.id !== contact.id)
      .map((c) => c.id),
  );

  const templateMap = new Map(allTemplates.map((t) => [t.id, t]));

  const conflictingCircleLog = heroHistory.find((log) => {
    if (!circleContactIds.has(log.contactId)) return false;
    const prevTemplate = templateMap.get(log.templateId);
    if (!prevTemplate) return false;
    return prevTemplate.claimedLocation !== template.claimedLocation;
  });

  if (conflictingCircleLog) {
    const otherContact = allContacts.find((c) => c.id === conflictingCircleLog.contactId);
    const otherTemplate = templateMap.get(conflictingCircleLog.templateId);
    contradictions.push({
      code: 'COLISAO_FOFOCA',
      severity: 'CRITICO',
      message: `COLISÃO DE FOFOCA (${contact.socialCircle}): Você disse para ${otherContact?.name ?? 'outro contato'} que estava em "${otherTemplate?.claimedLocation ?? 'outro lugar'}", mas está dizendo para ${contact.name} que está em "${template.claimedLocation}". Eles estão no mesmo grupo de WhatsApp!`,
      exposurePenalty: 34,
    });
  }

  // 3. REGRA DE INCOMPATIBILIDADE COM TORNOZELEIRA ELETRÔNICA
  if (hero.ankleMonitor && (template.requiresTravel || template.claimedLocation !== 'Residência Lang (Sala)')) {
    const isFbi = contact.socialCircle === 'FBI_FEDERAL';
    contradictions.push({
      code: 'TORNOZELEIRA',
      severity: isFbi ? 'CRITICO' : 'ALERTA',
      message: isFbi
        ? `IMPOSSÍVEL! O Agente Jimmy Woo está vendo o GPS da tornozeleira eletrônica de ${hero.name} ao vivo — dizer que está em "${template.claimedLocation}" é confissão automática!`
        : `${hero.name} está em prisão domiciliar com tornozeleira: alegar estar em "${template.claimedLocation}" vai levantar perguntas imediatas.`,
      exposurePenalty: isFbi ? 48 : 22,
    });
  }

  // 4. BÔNUS OU PENALIDADE DE COMPROVANTE FORJADO
  let proofBonus = 0;
  if (proofType !== 'NENHUM') {
    const proofUses = heroHistory.filter(
      (log) => log.contactId === contact.id && log.proofType === proofType,
    ).length;

    const baseBonuses: Record<Exclude<ProofType, 'NENHUM'>, number> = {
      ATESTADO_HAPPY: 16,
      FOTO_TRANSITO: 12,
      EMAIL_JARVIS: 20,
    };

    if (proofUses === 0) {
      proofBonus = baseBonuses[proofType];
    } else if (proofUses === 1) {
      proofBonus = Math.round(baseBonuses[proofType] / 2);
      contradictions.push({
        code: 'COMPROVANTE_REPETIDO',
        severity: 'ALERTA',
        message: `Comprovante "${proofType}" reutilizado com ${contact.name}: a foto/assinatura parece suspeitamente igual à anterior.`,
        exposurePenalty: 8,
      });
    } else {
      proofBonus = -10;
      contradictions.push({
        code: 'COMPROVANTE_REPETIDO',
        severity: 'CRITICO',
        message: `FRAUDE NOS METADADOS! ${contact.name} percebeu que você mandou o mesmo arquivo EXIF de "${proofType}" pela ${proofUses + 1}ª vez!`,
        exposurePenalty: 24,
      });
    }
  }

  const totalPenalty = contradictions.reduce((sum, c) => sum + c.exposurePenalty, 0);
  const rawCredibility = template.baseCredibility + proofBonus - totalPenalty;
  const credibilityScore = Math.max(4, Math.min(99, rawCredibility));

  const exposureDelta =
    contradictions.length === 0
      ? Math.max(0, Math.round((80 - credibilityScore) / 6))
      : Math.max(5, totalPenalty - Math.max(0, Math.round(proofBonus / 2)));

  const projectedExposure = Math.min(100, hero.exposureLevel + exposureDelta);
  const willTriggerBugle = projectedExposure >= 100;

  let verdict: AlibiEvaluation['verdict'] = 'APROVADO';
  if (contradictions.some((c) => c.severity === 'CRITICO') || credibilityScore < 45) {
    verdict = 'CONTRADICAO_CRITICA';
  } else if (contradictions.length > 0 || credibilityScore < 72) {
    verdict = 'SUSPEITO';
  }

  let summary = '';
  if (verdict === 'APROVADO') {
    summary = `Álibi sólido (${credibilityScore}% credibilidade). ${contact.name} comprou a história sem fazer perguntas extras.`;
  } else if (verdict === 'SUSPEITO') {
    summary = `${contact.name} respondeu apenas "hm, entendi..." com ponto final. Credibilidade em ${credibilityScore}%.`;
  } else {
    summary = willTriggerBugle
      ? `COLAPSO DE SIGILO! A casa caiu — o Clarim Diário já está imprimindo a Edição Extra expondo ${hero.alias}!`
      : `Furo grave de roteiro (${credibilityScore}% credibilidade)! Risco de exposição sobe +${exposureDelta}% (vai para ${projectedExposure}%).`;
  }

  return {
    credibilityScore,
    exposureDelta,
    projectedExposure,
    willTriggerBugle,
    verdict,
    contradictions,
    summary,
    proofBonus,
  };
}

export function generateBugleEdition(
  hero: Hero,
  contact: Contact,
  template: AlibiTemplate,
  evaluation: AlibiEvaluation,
): Omit<BugleEdition, 'id'> {
  const mainReason = evaluation.contradictions[0];

  let headline = `EXCLUSIVO: "${hero.name.toUpperCase()}" DESMASCARADO COMO ${hero.alias.toUpperCase()}!`;
  let subheadline = `Álibi esfarrapado de "${template.title}" colapsou diante de ${contact.name} com apenas ${evaluation.credibilityScore}% de credibilidade.`;
  let jamesonQuote = `"Eu avisei por anos! Essa ameaça mascarada não consegue nem manter uma mentira simples no grupo de WhatsApp! PARKER, TRAGA FOTOS DISSO AGORA — peraí..."`;

  if (mainReason?.code === 'SATURACAO') {
    headline = `BOMBA NO CLARIM: ${hero.name.toUpperCase()} REPETIU A MESMA DESCULPA E CAIU!`;
    subheadline = `${contact.name} desmascarou o suposto "${template.title}" após checagem simples de telefone.`;
    jamesonQuote = `"Três vezes a mesma desculpa esfarrapada?! Um estagiário que nunca aparece e uma ameaça fantasiada na mesma rua? Coincidência? EU ACHO QUE NÃO!"`;
  } else if (mainReason?.code === 'COLISAO_FOFOCA') {
    headline = `VAZOU NO ZAP: ${hero.name.toUpperCase()} DIZ ESTAR EM DOIS LUGARES AO MESMO TEMPO!`;
    subheadline = `Cruzamento explosivo no círculo ${contact.socialCircle} revela a vida dupla de ${hero.alias}!`;
    jamesonQuote = `"Nem o multiverso explica alguém estar em dois bairros ao mesmo tempo! A sociedade merece saber quem está quebrando nossos semáforos!"`;
  } else if (mainReason?.code === 'TORNOZELEIRA') {
    headline = `ESCÂNDALO FEDERAL: GPS DA TORNOZELEIRA EXPÕE ${hero.alias.toUpperCase()}!`;
    subheadline = `Agente do FBI confirma que "${template.title}" violou o perímetro judicial em pleno horário comercial.`;
    jamesonQuote = `"Encolher não encolhe a culpa! Cadê a responsabilidade fiscal desses super-heróis de bairro?!"`;
  }

  return {
    heroId: hero.id,
    heroName: hero.name,
    heroAlias: hero.alias,
    headline,
    subheadline,
    jamesonQuote,
    exposureAtTrigger: evaluation.projectedExposure,
    createdAt: new Date().toISOString(),
  };
}
