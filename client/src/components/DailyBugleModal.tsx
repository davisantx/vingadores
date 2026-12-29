import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import type { BugleEdition } from '../../../shared/types.ts';
import { formatClockTime } from '../utils/format.ts';

interface Props {
  edition: BugleEdition | null;
  busy: boolean;
  onClose: () => void;
  onShieldCleanup: (heroId: string) => void;
}

export function DailyBugleModal({ edition, busy, onClose, onShieldCleanup }: Props) {
  useEffect(() => {
    if (!edition) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [edition, onClose]);

  if (!edition) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bugle-broadsheet max-w-2xl w-full shadow-[0_32px_90px_rgba(0,0,0,0.85)] border border-stone-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Press Strip */}
        <div className="bg-red-800 text-stone-50 px-5 py-2 flex items-center justify-between border-b-2 border-stone-900 font-sans">
          <span className="text-[11px] font-semibold tracking-[0.22em] uppercase">
            Edição Extra · Nova York · Plantão Urgente
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-red-900 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {/* Classic Newspaper Masthead */}
          <div className="text-center border-b-4 border-double border-stone-900 pb-4">
            <div className="text-[11px] font-sans uppercase tracking-[0.3em] text-stone-600 mb-1">
              O Jornal Que Fala A Verdade (Mesmo Sem Provas)
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-stone-950 uppercase leading-none">
              O Clarim Diário
            </h2>
            <div className="flex items-center justify-between text-[11px] font-mono-tech text-stone-700 mt-3 pt-2 border-t border-stone-400/80">
              <span>EXPOSIÇÃO: {edition.exposureAtTrigger}%</span>
              <span>IMPRESSÃO: {formatClockTime(edition.createdAt)}</span>
              <span>US$ 1,50</span>
            </div>
          </div>

          {/* Broadsheet Headline */}
          <div className="space-y-2.5 text-center">
            <h3 className="text-2xl sm:text-3xl font-extrabold leading-[1.12] text-red-900 uppercase tracking-tight">
              {edition.headline}
            </h3>
            <p className="text-base font-semibold text-stone-800 leading-snug max-w-xl mx-auto">
              {edition.subheadline}
            </p>
          </div>

          {/* Editorial Column */}
          <div className="border-y border-stone-800/80 py-4 px-5 bg-stone-900/[0.04] space-y-1.5">
            <div className="text-[10px] font-sans font-bold uppercase tracking-[0.18em] text-stone-600">
              Editorial · J. Jonah Jameson
            </div>
            <blockquote className="text-lg italic leading-relaxed text-stone-900">
              {edition.jamesonQuote}
            </blockquote>
          </div>

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 font-sans">
            <button
              type="button"
              disabled={busy}
              onClick={() => onShieldCleanup(edition.heroId)}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-stone-950 hover:bg-stone-800 text-stone-50 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span>Limpeza de Mídia S.H.I.E.L.D. (-45% Exposição)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-stone-500 hover:bg-stone-200/70 text-stone-900 text-xs font-semibold transition cursor-pointer"
            >
              Fechar Edição
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
