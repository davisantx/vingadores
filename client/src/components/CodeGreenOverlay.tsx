import { Activity, ArrowRight } from 'lucide-react';
import type { BannerState } from '../../../shared/types.ts';
import { formatCurrencyBrl } from '../utils/format.ts';

interface Props {
  banner: BannerState;
  onGoToBanner: () => void;
}

export function CodeGreenOverlay({ banner, onGoToBanner }: Props) {
  if (!banner.isCodeGreen) return null;

  return (
    <div className="bg-emerald-950 border-b border-emerald-500/40 text-emerald-100">
      <div className="px-4 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500 text-zinc-950 font-mono-tech font-bold">
            <Activity className="w-3.5 h-3.5" />
            CÓDIGO VERDE
          </span>
          <span className="font-mono-tech text-emerald-200">
            Bruce Banner em {banner.bpm} BPM · {banner.wallsBroken} parede(s) danificada(s) (
            {formatCurrencyBrl(banner.damageCostBrl)})
          </span>
        </div>
        <button
          type="button"
          onClick={onGoToBanner}
          className="inline-flex items-center gap-1.5 h-7 px-3 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-medium transition cursor-pointer"
        >
          <span>Abrir Contenção</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
