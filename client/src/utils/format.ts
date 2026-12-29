export function formatMinutes(min: number): string {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(min)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function timeStringToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr ?? 12);
  const m = Number(mStr ?? 0);
  return h * 60 + m;
}

export function formatCurrencyBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatClockTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/**
 * Remove emojis soltos no início de mensagens vindas do backend para manter
 * a tipografia limpa e consistente com a iconografia vetorial da interface.
 */
export function stripLeadingEmoji(text: string): string {
  return text.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '').trim();
}

export const CATEGORY_LABELS: Record<string, string> = {
  PROVA_ESCOLAR: 'Prova Escolar',
  FAMILIA: 'Família',
  FBI_JURIDICO: 'FBI / Jurídico',
  CORPORATIVO: 'Corporativo',
  BANCO_BUROCRACIA: 'Banco / Fila',
  CONDOMINIO: 'Condomínio',
};

export const PROOF_LABELS: Record<string, { label: string; desc: string }> = {
  NENHUM: { label: 'Sem comprovante', desc: 'Apenas argumentação verbal (+0%)' },
  ATESTADO_HAPPY: { label: 'Atestado do Happy Hogan', desc: '+16% credibilidade no 1º uso' },
  FOTO_TRANSITO: { label: 'Foto antiga no trânsito', desc: '+12% credibilidade no 1º uso' },
  EMAIL_JARVIS: { label: 'E-mail automático do JARVIS', desc: '+20% credibilidade no 1º uso' },
};

export const MODAL_META: Record<string, { label: string; shortDesc: string }> = {
  WEB_SWING: { label: 'Lançador de Teias', shortDesc: 'Exclusivo Peter · penalidade em subúrbio' },
  IRON_SUIT: { label: 'Armadura Mark 85', shortDesc: 'Exclusivo Tony · 4 min supersônico' },
  STRANGE_PORTAL: { label: 'Portal Kamar-Taj', shortDesc: '1 min · consome 25% paciência do Wong' },
  QUINJET: { label: 'Quinjet Tático', shortDesc: 'Rápido · estacionamento caro em Manhattan' },
  LUIS_VAN: { label: 'Van do Luis', shortDesc: '26 min + 14 min de história paralela' },
  NYC_SUBWAY: { label: 'Metrô de Nova York', shortDesc: 'Discreto · atrasos recorrentes na Linha 7' },
};
