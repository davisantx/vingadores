import { Activity, BookOpen, CalendarClock, FileSearch, LayoutGrid, Shield } from 'lucide-react';
import type { DashboardSnapshot } from '../../../shared/types.ts';

export type TabId = 'overview' | 'logistics' | 'alibis' | 'banner' | 'steve';

interface Props {
  activeTab: TabId;
  snapshot: DashboardSnapshot;
  onSelect: (tab: TabId) => void;
}

export function SidebarNav({ activeTab, snapshot, onSelect }: Props) {
  const highExposureCount = snapshot.heroes.filter((h) => h.exposureLevel >= 70).length;
  const pendingNotebook = snapshot.steveNotebook.filter((i) => !i.completed).length;

  const items: Array<{
    id: TabId;
    label: string;
    icon: typeof LayoutGrid;
    counter?: string;
    counterTone?: 'neutral' | 'danger' | 'warn' | 'green';
  }> = [
    {
      id: 'overview',
      label: 'Central de Comando',
      icon: LayoutGrid,
      counter: snapshot.dayScore.overallGrade,
      counterTone:
        snapshot.dayScore.overallGrade === 'CAOS TOTAL'
          ? 'danger'
          : snapshot.dayScore.overallGrade === 'S+' || snapshot.dayScore.overallGrade === 'A'
            ? 'green'
            : 'neutral',
    },
    {
      id: 'logistics',
      label: 'Logística & Conflitos',
      icon: CalendarClock,
      counter: snapshot.conflicts.length > 0 ? String(snapshot.conflicts.length) : undefined,
      counterTone: 'danger',
    },
    {
      id: 'alibis',
      label: 'Fábrica de Álibis',
      icon: FileSearch,
      counter:
        snapshot.bugleEditions.length > 0
          ? `${snapshot.bugleEditions.length} capa`
          : highExposureCount > 0
            ? `${highExposureCount}`
            : undefined,
      counterTone: snapshot.bugleEditions.length > 0 ? 'danger' : 'warn',
    },
    {
      id: 'banner',
      label: 'Monitor do Bruce',
      icon: Activity,
      counter: `${snapshot.banner.bpm}`,
      counterTone: snapshot.banner.isCodeGreen
        ? 'green'
        : snapshot.banner.bpm >= 170
          ? 'warn'
          : 'neutral',
    },
    {
      id: 'steve',
      label: 'Arquivo 1943',
      icon: BookOpen,
      counter: pendingNotebook > 0 ? String(pendingNotebook) : undefined,
      counterTone: 'neutral',
    },
  ];

  const toneClass: Record<NonNullable<(typeof items)[number]['counterTone']>, string> = {
    neutral: 'text-zinc-400 bg-zinc-800/80',
    danger: 'text-red-300 bg-red-500/15',
    warn: 'text-amber-300 bg-amber-500/15',
    green: 'text-emerald-300 bg-emerald-500/15',
  };

  return (
    <aside className="w-full lg:w-60 shrink-0 lg:border-r border-b lg:border-b-0 border-zinc-800/80 bg-[#0C0C0F] flex flex-col">
      {/* Brand Lockup */}
      <div className="h-14 px-4 flex items-center gap-2.5 border-b border-zinc-800/80 shrink-0">
        <div
          className={`w-7 h-7 rounded-md flex items-center justify-center border ${
            snapshot.banner.isCodeGreen
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
              : 'bg-zinc-900 border-zinc-700 text-sky-400'
          }`}
        >
          <Shield className="w-4 h-4" />
        </div>
        <div className="min-w-0 leading-tight">
          <div className="text-sm font-semibold tracking-tight text-zinc-100 truncate">
            Vida Dupla OS
          </div>
          <div className="text-[11px] font-mono-tech text-zinc-500 truncate">
            S.H.I.E.L.D. Civ-Ops
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="p-2.5 flex lg:flex-col gap-1 overflow-x-auto flex-1">
        <div className="hidden lg:block px-2.5 pt-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Operações
        </div>
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`min-w-[155px] lg:min-w-0 w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] font-medium transition cursor-pointer ${
                active
                  ? 'bg-zinc-800/90 text-zinc-50'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/70'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-400' : 'text-zinc-500'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.counter && (
                <span
                  className={`text-[11px] font-mono-tech px-1.5 py-0.5 rounded shrink-0 ${
                    toneClass[item.counterTone ?? 'neutral']
                  }`}
                >
                  {item.counter}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quiet System Footer */}
      <div className="hidden lg:block p-4 border-t border-zinc-800/80 text-[11px] text-zinc-500 space-y-1.5">
        <div className="flex items-center justify-between font-mono-tech">
          <span>SQLite Engine</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Online
          </span>
        </div>
        <div className="flex items-center justify-between font-mono-tech">
          <span>Modo IA Runtime</span>
          <span className="text-zinc-400">Desativado</span>
        </div>
      </div>
    </aside>
  );
}
