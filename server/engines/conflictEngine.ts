import type {
  CivilCommitment,
  CivilStandInSimulation,
  ConflictItem,
  Emergency,
  Hero,
  RouteSimulation,
  SubstituteOption,
  TransportModal,
} from '../../shared/types.ts';

const SUIT_CHANGE_BUFFER_MIN = 15;

export function formatMinutes(min: number): string {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(min)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function detectConflicts(
  emergencies: Emergency[],
  commitments: CivilCommitment[],
): ConflictItem[] {
  const conflicts: ConflictItem[] = [];

  for (const em of emergencies) {
    if (em.status !== 'ATIVA') continue;

    for (const cm of commitments) {
      if (cm.heroId !== em.primaryHeroId) continue;
      if (cm.status === 'CONCLUIDO' || cm.status === 'COBERTO_POR_DUBLE' || cm.status === 'ALIBI_ENVIADO') {
        continue;
      }

      const overlapStart = Math.max(em.startMin, cm.startMin);
      const overlapEnd = Math.min(em.endMin, cm.endMin);
      const overlapMinutes = Math.max(0, overlapEnd - overlapStart);

      const gapBefore = cm.startMin - em.endMin;
      const gapAfter = em.startMin - cm.endMin;
      const effectiveGapMinutes = overlapMinutes > 0 ? -overlapMinutes : Math.max(gapBefore, gapAfter);

      if (overlapMinutes > 0) {
        conflicts.push({
          emergencyId: em.id,
          commitmentId: cm.id,
          heroId: cm.heroId,
          overlapMinutes,
          effectiveGapMinutes,
          severity: 'COLISAO_DIRETA',
          summary: `Colisão direta de ${overlapMinutes} min entre "${em.title}" (${formatMinutes(em.startMin)}) e "${cm.title}" (${formatMinutes(cm.startMin)}).`,
        });
      } else if (effectiveGapMinutes < SUIT_CHANGE_BUFFER_MIN) {
        conflicts.push({
          emergencyId: em.id,
          commitmentId: cm.id,
          heroId: cm.heroId,
          overlapMinutes: 0,
          effectiveGapMinutes,
          severity: 'SEM_TEMPO_TROCA_TRAJE',
          summary: `Apenas ${effectiveGapMinutes} min entre a missão e "${cm.title}" — tempo insuficiente para trocar de traje sem ser flagrado!`,
        });
      }
    }
  }

  return conflicts;
}

const MODAL_LABELS: Record<TransportModal, string> = {
  WEB_SWING: 'Lançador de Teias',
  IRON_SUIT: 'Armadura Mark 85',
  QUINJET: 'Quinjet Tático',
  NYC_SUBWAY: 'Metrô de Nova York',
  LUIS_VAN: 'Van do Luis (Ex-Con)',
  STRANGE_PORTAL: 'Portal do Dr. Estranho',
};

export function simulateRoute(
  hero: Hero,
  emergency: Emergency,
  commitment: CivilCommitment | null,
  modal: TransportModal,
  wongPatience: number,
): RouteSimulation {
  const modalLabel = MODAL_LABELS[modal];

  // Restrição de tornozeleira eletrônica do Scott Lang
  if (hero.ankleMonitor && modal !== 'STRANGE_PORTAL') {
    return {
      modal,
      modalLabel,
      feasible: false,
      blockedReason: 'TORNOZELEIRA ELETRÔNICA ATIVA: sair do raio de 50m dispara o alarme do Agente Jimmy Woo imediatamente!',
      travelMinutes: 99,
      suitChangeMinutes: 10,
      totalMinutesNeeded: 109,
      delayMinutes: 99,
      exposureDelta: 35,
      wongPatienceDelta: 0,
      comedyReport: `${hero.name} deu dois passos na calçada e a tornozeleira começou a apitar tocando o hino do FBI. Precisa de cobertura ou portal sigiloso!`,
    };
  }

  // Modal exclusivo de herói
  if (modal === 'WEB_SWING' && hero.id !== 'peter') {
    return {
      modal,
      modalLabel,
      feasible: false,
      blockedReason: `Apenas o Homem-Aranha sabe operar lançadores de teia sem se enrolar num poste.`,
      travelMinutes: 45,
      suitChangeMinutes: 15,
      totalMinutesNeeded: 60,
      delayMinutes: 45,
      exposureDelta: 20,
      wongPatienceDelta: 0,
      comedyReport: `${hero.name} tentou usar o lançador de teia do Peter e ficou pendurado de cabeça para baixo na frente de uma pizzaria.`,
    };
  }

  if (modal === 'IRON_SUIT' && hero.id !== 'tony') {
    return {
      modal,
      modalLabel,
      feasible: false,
      blockedReason: 'SEXTA-FEIRA bloqueou o acesso biométrico: "Somente o Sr. Stark tem a senha (não, não é 1234)."',
      travelMinutes: 40,
      suitChangeMinutes: 15,
      totalMinutesNeeded: 55,
      delayMinutes: 40,
      exposureDelta: 10,
      wongPatienceDelta: 0,
      comedyReport: `A armadura tocou AC/DC no volume máximo, travou as juntas e mandou um boleto de tentativa de furto para ${hero.name}.`,
    };
  }

  // Portal do Dr. Estranho depende da Paciência do Wong
  if (modal === 'STRANGE_PORTAL' && wongPatience < 25) {
    return {
      modal,
      modalLabel,
      feasible: false,
      blockedReason: `PACIÊNCIA DO WONG ESGOTADA (${wongPatience}%): Wong revogou o uso de portais até devolverem os livros de Kamar-Taj.`,
      travelMinutes: 0,
      suitChangeMinutes: 5,
      totalMinutesNeeded: 5,
      delayMinutes: 60,
      exposureDelta: 5,
      wongPatienceDelta: 0,
      comedyReport: 'O portal abriu por 1 segundo, saiu apenas um bilhete do Wong dizendo "Pega o metrô" e fechou na cara.',
    };
  }

  let travelMinutes = 15;
  let suitChangeMinutes = 10;
  let exposureDelta = 5;
  let wongPatienceDelta = 0;
  let comedyReport = '';

  switch (modal) {
    case 'WEB_SWING': {
      const noSkyscrapers = emergency.neighborhoodType === 'SUBURBIO';
      travelMinutes = noSkyscrapers ? 24 : 10;
      suitChangeMinutes = 8;
      exposureDelta = noSkyscrapers ? 14 : 6;
      comedyReport = noSkyscrapers
        ? 'Sem prédios altos no subúrbio do Queens! Peter teve que correr a pé de tênis escolar pulando cerca de vizinho.'
        : 'Balanço de teia perfeito entre arranha-céus. Só chegou no compromisso com o cabelo parecendo um ninho de pombo.';
      break;
    }
    case 'IRON_SUIT': {
      travelMinutes = 4;
      suitChangeMinutes = 2;
      exposureDelta = 8;
      comedyReport = 'Voo supersônico em 4 minutos. Pousou fazendo barulho de turbina no estacionamento, mas fingiu que era um drone corporativo.';
      break;
    }
    case 'QUINJET': {
      const parkingPenalty = emergency.neighborhoodType === 'MANHATTAN' ? 14 : 6;
      travelMinutes = 9 + parkingPenalty;
      suitChangeMinutes = 10;
      exposureDelta = 15;
      comedyReport =
        emergency.neighborhoodType === 'MANHATTAN'
          ? 'Chegou voando em 9 minutos e perdeu mais 14 procurando vaga para um jato stealth em Manhattan (levou multa da CET).'
          : 'Pouso stealth no telhado vizinho. Discreto, exceto pelo vento que derrubou três varais.';
      break;
    }
    case 'NYC_SUBWAY': {
      const lineDelay = emergency.neighborhoodType === 'METRO' ? 22 : 12;
      travelMinutes = 28 + lineDelay;
      suitChangeMinutes = 12;
      exposureDelta = 12;
      comedyReport =
        'Linha 7 parou entre duas estações com anúncio ininteligível no alto-falante. Um passageiro tirou selfie achando que era cosplay.';
      break;
    }
    case 'LUIS_VAN': {
      travelMinutes = 26 + 14; // +14 min garantidos de história cheia de voltas do Luis!
      suitChangeMinutes = 10;
      exposureDelta = 9;
      comedyReport =
        'A viagem era 26 min, mas o Luis emendou uma história sobre o primo Ernesto, uma galeria de arte e um vinil raro (+14 min). A buzina tocou La Cucaracha na chegada.';
      break;
    }
    case 'STRANGE_PORTAL': {
      travelMinutes = 1;
      suitChangeMinutes = 4;
      exposureDelta = hero.ankleMonitor ? 8 : 3;
      wongPatienceDelta = -25;
      comedyReport = hero.ankleMonitor
        ? 'Portal aberto direto para trás da cortina da sala antes do Agente Woo piscar! Wong suspirou fundo (-25% paciência).'
        : 'Teletransporte instantâneo com cheiro leve de incenso místico. Wong anotou a dívida num caderno (-25% paciência).';
      break;
    }
  }

  const totalMinutesNeeded = travelMinutes + suitChangeMinutes;
  const availableMinutes = commitment ? Math.max(0, commitment.startMin - emergency.startMin + 15) : 45;
  const delayMinutes = Math.max(0, totalMinutesNeeded - availableMinutes);
  const feasible = delayMinutes <= 12;

  if (!feasible) {
    exposureDelta += 12;
    comedyReport += ` Chegou ${delayMinutes} min atrasado e ofegante, levantando suspeitas gerais!`;
  }

  return {
    modal,
    modalLabel,
    feasible,
    blockedReason: null,
    travelMinutes,
    suitChangeMinutes,
    totalMinutesNeeded,
    delayMinutes,
    exposureDelta,
    wongPatienceDelta,
    comedyReport,
  };
}

export function rankHeroSubstitutes(
  emergency: Emergency,
  heroes: Hero[],
  commitments: CivilCommitment[],
): SubstituteOption[] {
  const candidates: SubstituteOption[] = [];

  for (const hero of heroes) {
    if (hero.id === emergency.primaryHeroId) continue;

    const busyCommitment = commitments.find(
      (c) =>
        c.heroId === hero.id &&
        c.status !== 'CONCLUIDO' &&
        c.status !== 'COBERTO_POR_DUBLE' &&
        c.status !== 'ALIBI_ENVIADO' &&
        Math.max(c.startMin, emergency.startMin) < Math.min(c.endMin, emergency.endMin) + SUIT_CHANGE_BUFFER_MIN,
    );

    let score = 55;
    let warning: string | null = null;
    const reasons: string[] = [];

    if (hero.specialty === emergency.threatType) {
      score += 35;
      reasons.push(`Especialista em ameaça ${emergency.threatType}`);
    } else {
      score += 10;
      reasons.push(`Versátil fora da especialidade (${hero.specialty})`);
    }

    if (busyCommitment) {
      score -= 45;
      warning = `Conflito próprio: "${busyCommitment.title}" (${formatMinutes(busyCommitment.startMin)}).`;
    } else {
      score += 10;
      reasons.push('Agenda civil livre neste horário');
    }

    if (hero.ankleMonitor) {
      score -= 50;
      warning = 'Tornozeleira eletrônica ativa — o FBI vai aparecer na cena do crime!';
    }

    if (hero.id === 'thor' && emergency.neighborhoodType === 'METRO') {
      score -= 10;
      warning = warning ?? 'Risco de raio no trilho energizado do metrô.';
    }

    candidates.push({
      heroId: hero.id,
      heroName: hero.name,
      heroAlias: hero.alias,
      avatarEmoji: hero.avatarEmoji,
      available: !busyCommitment && !hero.ankleMonitor,
      compatibilityScore: Math.max(5, Math.min(100, score)),
      warning,
      reason: reasons.join(' • '),
    });
  }

  return candidates.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}

export function simulateCivilStandIn(
  standInHero: Hero,
  commitment: CivilCommitment,
): CivilStandInSimulation {
  const cat = commitment.category;
  const h = standInHero.id;

  // Matriz rica e determinística de dublê civil (herói x categoria)
  if (h === 'natasha') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'IMPECAVEL',
      exposureDelta: 0,
      collateralCostBrl: 0,
      comedyReport: `Natasha assumiu "${commitment.title}" com documento falso impecável, charme diplomático e ainda conseguiu um desconto de 15%. Ninguém suspeitou de nada.`,
    };
  }

  if (h === 'steve' && (cat === 'CONDOMINIO' || cat === 'FAMILIA')) {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'IMPECAVEL',
      exposureDelta: 2,
      collateralCostBrl: 0,
      comedyReport: `Capitão América chegou 15 minutos antes, cumprimentou todos pelo sobrenome, organizou a pauta por ordem alfabética e foi aplaudido de pé.`,
    };
  }

  if (h === 'bruce' && cat === 'PROVA_ESCOLAR') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'IMPECAVEL',
      exposureDelta: 4,
      collateralCostBrl: 0,
      comedyReport: 'Bruce gabaritou a prova de Física em 6 minutos e ainda corrigiu um erro de digitação no enunciado do professor (com 7 doutorados, ficou meio óbvio).',
    };
  }

  if (h === 'bruce' && cat === 'BANCO_BUROCRACIA') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'DESASTRE_LENDARIO',
      exposureDelta: 28,
      collateralCostBrl: 185000,
      comedyReport: 'A senha pulou o número dele e o sistema caiu. O Hulk transformou a agência num espaço "conceito aberto" sem paredes. O gerente aprovou o cartão em 4 segundos.',
    };
  }

  if (h === 'thor' && cat === 'PROVA_ESCOLAR') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'DESASTRE_LENDARIO',
      exposureDelta: 24,
      collateralCostBrl: 12000,
      comedyReport: 'Thor respondeu todas as questões de eletromagnetismo com "É A VONTADE DO MJOLNIR", partiu a carteira ao meio comemorando e tirou nota 2,0 por excesso de mitologia.',
    };
  }

  if (h === 'thor') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'CAOS_CONTROLADO',
      exposureDelta: 16,
      collateralCostBrl: 8500,
      comedyReport: `Thor chegou em "${commitment.title}" gritando "OUTRO!", quebrou uma xícara no chão por educação asgardiana e queimou o roteador Wi-Fi com eletricidade estática.`,
    };
  }

  if (h === 'tony' && (cat === 'CORPORATIVO' || cat === 'BANCO_BUROCRACIA')) {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'IMPECAVEL',
      exposureDelta: 3,
      collateralCostBrl: 0,
      comedyReport: 'Tony comprou o banco inteiro em 90 segundos só para não pegar fila e resolveu a pendência com um estalar de dedos corporativo.',
    };
  }

  if (h === 'tony') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'CAOS_CONTROLADO',
      exposureDelta: 14,
      collateralCostBrl: 4500,
      comedyReport: `Tony mandou um holograma seu para "${commitment.title}", mas o Wi-Fi oscilou e o holograma ficou preso piscando no meio da sala.`,
    };
  }

  if (h === 'strange') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'CAOS_CONTROLADO',
      exposureDelta: 12,
      collateralCostBrl: 1500,
      comedyReport: `Doutor Estranho colocou "${commitment.title}" num breve loop temporal de 30 segundos até todo mundo desistir e aprovar o que precisava. A Capa de Levitação roubou um biscoito.`,
    };
  }

  if (h === 'scott' && cat === 'FBI_JURIDICO') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'CAOS_CONTROLADO',
      exposureDelta: 15,
      collateralCostBrl: 0,
      comedyReport: 'Scott tentou distrair o fiscal com um truque de cartas mal ensaiado. O Agente Woo adorou o truque e pediu aula particular.',
    };
  }

  if (h === 'bruce') {
    return {
      standInHeroId: h,
      standInAlias: standInHero.alias,
      commitmentTitle: commitment.title,
      outcomeLevel: 'DESASTRE_LENDARIO',
      exposureDelta: 22,
      collateralCostBrl: 94000,
      comedyReport: `Alguém espirrou perto do Bruce em "${commitment.title}". Ele manteve a calma por 12 minutos, depois o Hulk assinou a lista de presença atravessando a prancheta.`,
    };
  }

  return {
    standInHeroId: h,
    standInAlias: standInHero.alias,
    commitmentTitle: commitment.title,
    outcomeLevel: 'CAOS_CONTROLADO',
    exposureDelta: 9,
    collateralCostBrl: 0,
    comedyReport: `${standInHero.alias} improvisou um disfarce de boné e óculos escuros em "${commitment.title}". Ninguém teve coragem de perguntar nada.`,
  };
}
