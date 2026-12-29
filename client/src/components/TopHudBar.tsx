import { Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { DashboardSnapshot } from '../../../shared/types.ts';
import type { TabId } from './SidebarNav.tsx';

interface Props {
  activeTab: TabId;
  snapshot: DashboardSnapshot;
  soundOn: boolean;
  busy: boolean;
  onToggleSound: () => void;
  onOpenEmergencyModal: () => void;
  onResetDemo: () => void;
}

const TAB_TITLES: Record<TabId, { section: string; label: string }> = {
  overview: { section: 'CIV-OPS', label: 'Central de Comando' },
  logistics: { section: 'OPERAÇÕES', label: 'Logística & Conflitos' },
  alibis: { section: 'CONTRAINTELIGÊNCIA', label: 'Fábrica de Álibis' },
  banner: { section: 'BIOMETRIA', label: 'Monitor do Bruce Banner' },
  steve: { section: 'ADAPTAÇÃO', label: 'Arquivo 1943 & Caderninho' },
};

export function TopHudBar({
  activeTab,
  snapshot,
  soundOn,
  busy,
  onToggleSound,
  onOpenEmergencyModal,
  onResetDemo,
}: Props) {
  const { dayScore, banner } = snapshot;
  const crumb = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md">
      <div className="h-full px-4 lg:px-8 flex items-center justify-between gap-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-500 hidden sm:inline">
            {crumb.section}
          </span>
          <span className="text-zinc-700 hidden sm:inline">/</span>
          <h1 className="text-sm font-semibold text-zinc-100 truncate">{crumb.label}</h1>
        </div>

        {/* Disciplined Telemetry Strip (hairline separated, zero pill soup) */}
        <div className="hidden xl:flex items-center divide-x divide-zinc-800 text-xs font-mono-tech">
          <div className="px-3 flex items-center gap-1.5">
            <span className="text-zinc-500">CRISES</span>
            <span className="text-zinc-100 font-medium">
              {dayScore.resolvedEmergencies}/{dayScore.totalEmergencies}
            </span>
          </div>
          <div className="px-3 flex items-center gap-1.5">
            <span className="text-zinc-500">SIGILO</span>
            <span
              className={
                dayScore.averageSecrecy >= 75
                  ? 'text-emerald-400 font-medium'
                  : dayScore.averageSecrecy >= 55
                    ? 'text-amber-400 font-medium'
                    : 'text-red-400 font-medium'
              }
            >
              {dayScore.averageSecrecy}%
            </span>
          </div>
          <div className="px-3 flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                banner.isCodeGreen
                  ? 'bg-emerald-400'
                  : banner.bpm >= 170
                    ? 'bg-red-400'
                    : 'bg-zinc-500'
              }`}
            />
            <span className="text-zinc-500">BPM</span>
            <span
              className={
                banner.isCodeGreen
                  ? 'text-emerald-400 font-semibold'
                  : banner.bpm >= 170
                    ? 'text-amber-400 font-medium'
                    : 'text-zinc-100 font-medium'
              }
            >
              {banner.bpm}
            </span>
          </div>
          <div className="px-3 flex items-center gap-1.5">
            <span className="text-zinc-500">WONG</span>
            <span className={banner.wongPatience < 25 ? 'text-red-400 font-medium' : 'text-zinc-200'}>
              {banner.wongPatience}%
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busy}
            onClick={onOpenEmergencyModal}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium transition cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Emergência</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundOn ? 'Silenciar alertas sonoros' : 'Ativar alertas sonoros'}
            aria-label={soundOn ? 'Silenciar alertas sonoros' : 'Ativar alertas sonoros'}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition cursor-pointer"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onResetDemo}
            title="Restaurar banco SQLite ao estado inicial"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-zinc-800 bg-zinc-900/70 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-medium transition cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Resetar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
