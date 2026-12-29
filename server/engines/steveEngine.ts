import type { TranslationMatch, TranslationResult } from '../../shared/types.ts';

interface DictionaryRule {
  pattern: RegExp;
  modernLabel: string;
  vintage: string;
  confusionBoost: number;
}

const DICTIONARY_1943: DictionaryRule[] = [
  {
    pattern: /deploy\s+(em\s+produ[cç][aã]o\s+)?na\s+sexta/gi,
    modernLabel: 'deploy na sexta',
    vintage: 'avançar a 107ª Infantaria sem munição na véspera do armistício',
    confusionBoost: 24,
  },
  {
    pattern: /\bdeploy\b/gi,
    modernLabel: 'deploy',
    vintage: 'desembarque de tropas na linha de frente',
    confusionBoost: 18,
  },
  {
    pattern: /\bprodu[cç][aã]o\b/gi,
    modernLabel: 'produção',
    vintage: 'campo de batalha real',
    confusionBoost: 10,
  },
  {
    pattern: /\bghosting\b/gi,
    modernLabel: 'ghosting',
    vintage: 'deserção silenciosa sem sequer enviar um telegrama',
    confusionBoost: 22,
  },
  {
    pattern: /reuni[aã]o\s+de\s+alinhamento/gi,
    modernLabel: 'reunião de alinhamento',
    vintage: 'conselho de guerra onde ninguém trouxe o mapa',
    confusionBoost: 16,
  },
  {
    pattern: /\bdaily\b/gi,
    modernLabel: 'daily',
    vintage: 'revista matinal do pelotão em pé',
    confusionBoost: 15,
  },
  {
    pattern: /\bsprint\b/gi,
    modernLabel: 'sprint',
    vintage: 'marcha forçada de duas semanas',
    confusionBoost: 14,
  },
  {
    pattern: /\bdeadline\b/gi,
    modernLabel: 'deadline',
    vintage: 'hora H do desembarque',
    confusionBoost: 12,
  },
  {
    pattern: /\bburnout\b/gi,
    modernLabel: 'burnout',
    vintage: 'fadiga severa de trincheira',
    confusionBoost: 14,
  },
  {
    pattern: /\bpix\b/gi,
    modernLabel: 'PIX',
    vintage: 'ordem telegráfica instantânea de moedas do Tesouro',
    confusionBoost: 20,
  },
  {
    pattern: /\bqr\s*code\b/gi,
    modernLabel: 'QR Code',
    vintage: 'código cifrado da Enigma em formato de tabuleiro de xadrez',
    confusionBoost: 22,
  },
  {
    pattern: /\bcaptcha\b/gi,
    modernLabel: 'CAPTCHA',
    vintage: 'interrogatório de papelão que ofende profundamente o Visão',
    confusionBoost: 25,
  },
  {
    pattern: /\bhome\s*office\b/gi,
    modernLabel: 'home office',
    vintage: 'serviço de inteligência conduzido da sala de estar',
    confusionBoost: 14,
  },
  {
    pattern: /\bwhatsapp\b|\bzap\b/gi,
    modernLabel: 'WhatsApp',
    vintage: 'telégrafo de bolso que fofoca em grupo',
    confusionBoost: 18,
  },
  {
    pattern: /\bstories\b|\breels\b|\btiktok\b/gi,
    modernLabel: 'stories/reels',
    vintage: 'cinejornal curtíssimo que desaparece antes do almoço',
    confusionBoost: 24,
  },
  {
    pattern: /\bcrush\b/gi,
    modernLabel: 'crush',
    vintage: 'pretendente por quem se guarda uma foto no relicário',
    confusionBoost: 16,
  },
  {
    pattern: /\bstreaming\b|\bnetflix\b/gi,
    modernLabel: 'streaming',
    vintage: 'cinema entregue pelo ar sem precisar comprar ingresso',
    confusionBoost: 15,
  },
  {
    pattern: /\bwi-?fi\b/gi,
    modernLabel: 'Wi-Fi',
    vintage: 'ondas invisíveis de rádio que nunca funcionam no porão',
    confusionBoost: 18,
  },
  {
    pattern: /\bbug\b|\bbugs\b/gi,
    modernLabel: 'bug',
    vintage: 'sabotagem da HIDRA nas engrenagens da máquina',
    confusionBoost: 16,
  },
  {
    pattern: /\bIA\b|intelig[eê]ncia\s+artificial/gi,
    modernLabel: 'IA',
    vintage: 'cérebro mecânico (espero que mais educado que o Ultron)',
    confusionBoost: 20,
  },
  {
    pattern: /\bhackathon\b/gi,
    modernLabel: 'hackathon',
    vintage: 'operação relâmpago de engenharia de 1 hora com café forte',
    confusionBoost: 22,
  },
  {
    pattern: /\bmeme\b|\bmemes\b/gi,
    modernLabel: 'meme',
    vintage: 'charge de jornal passada de mão em mão na velocidade da luz',
    confusionBoost: 18,
  },
  {
    pattern: /\bfeed\b/gi,
    modernLabel: 'feed',
    vintage: 'mural infinito de boletins do quartel',
    confusionBoost: 15,
  },
  {
    pattern: /\bdeliverable\b|\bcall\b/gi,
    modernLabel: 'call/deliverable',
    vintage: 'comunicação por rádio de campanha com entrega obrigatória',
    confusionBoost: 16,
  },
  {
    pattern: /\buber\b/gi,
    modernLabel: 'Uber',
    vintage: 'táxi convocado por um rádio de vidro no bolso',
    confusionBoost: 14,
  },
  {
    pattern: /\bcringe\b/gi,
    modernLabel: 'cringe',
    vintage: 'situação profundamente embaraçosa diante do regimento',
    confusionBoost: 24,
  },
  {
    pattern: /\bspoiler\b/gi,
    modernLabel: 'spoiler',
    vintage: 'traição ao revelar o desfecho do cinejornal',
    confusionBoost: 16,
  },
  {
    pattern: /\bnuvem\b|\bcloud\b/gi,
    modernLabel: 'nuvem/cloud',
    vintage: 'arquivo secreto guardado no computador de outro sujeito',
    confusionBoost: 20,
  },
  {
    pattern: /\bpdf\b/gi,
    modernLabel: 'PDF',
    vintage: 'documento datilografado que ninguém consegue editar',
    confusionBoost: 12,
  },
  {
    pattern: /\bstartup\b/gi,
    modernLabel: 'startup',
    vintage: 'oficina de garagem movida a café e otimismo',
    confusionBoost: 16,
  },
];

const PROFANITY_REGEX = /\b(droga|merda|porra|caramba|cacete|inferno|diabo|maldito|peste|shit|damn|hell|fuck)\b/i;

export function translateTo1943(inputText: string): TranslationResult {
  const original = inputText.trim();
  let translated = original;
  const matches: TranslationMatch[] = [];
  let confusionScore = 18;

  for (const rule of DICTIONARY_1943) {
    if (rule.pattern.test(translated)) {
      rule.pattern.lastIndex = 0;
      translated = translated.replace(rule.pattern, `"${rule.vintage}"`);
      matches.push({ modern: rule.modernLabel, vintage1943: rule.vintage });
      confusionScore += rule.confusionBoost;
    }
  }

  const watchYourLanguage = PROFANITY_REGEX.test(original);
  confusionScore = Math.min(100, confusionScore + (matches.length === 0 ? 15 : 0));

  let steveReaction = '';
  if (watchYourLanguage) {
    steveReaction = '🛡️ "OLHA A LÍNGUA, SOLDADO! Ninguém fala assim na frente da Peggy nem do meu escudo!"';
  } else if (matches.length >= 3) {
    steveReaction = '📓 "Vou precisar de duas páginas extras no meu caderninho. O século XXI fala em código!"';
  } else if (matches.length > 0) {
    steveReaction = '🫡 "Agora sim! Eu entendi a referência — quer dizer, mais ou menos."';
  } else {
    steveReaction = '🇺🇸 "Essa frase até que faz sentido em 1943, soldado! Mantenha a postura firme."';
    translated = `Em linguagem de 1943: "${original}" — (aprovado pelo comando do Brooklyn sem necessidade de intérprete!)`;
  }

  return {
    original,
    translated,
    matches,
    confusionScore,
    watchYourLanguage,
    steveReaction,
  };
}
