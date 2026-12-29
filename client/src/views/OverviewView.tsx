import { ArrowUpRight, Lock, Newspaper, ShieldCheck } from 'lucide-react';
import type { DashboardSnapshot } from '../../../shared/types.ts';
import { HeroBadge } from '../components/HeroEmblem.tsx';
import type { TabId } from '../components/SidebarNav.tsx';
import { formatClockTime, formatCurrencyBrl, stripLeadingEmoji } from '../utils/format.ts';

interface Props {
  snapshot: DashboardSnapshot;
  busy: boolean;
  onNavigate: (tab: TabId) => void;
  onShieldCleanup: (heroId: string) => void;
  onOpenLatestBugle: () => void;
}

export function OverviewView({
  snapshot,
  busy,
  onNavigate,
  onShieldCleanup,
  onOpenLatestBugle,
}: Props) {
  const { dayScore, heroes, banner, activityFeed, conflicts, bugleEditions, steveNotebook } = snapshot;
  const steveDone = steveNotebook.filter((i) => i.completed).length;
  const stevePercent = steveNotebook.length > 0 ? Math.round((steveDone / steveNotebook.length) * 100) : 0;

  const gradeColor =
    dayScore.overallGrade === 'S+' || dayScore.overallGrade === 'A'
      ? 'text-emerald-400'
      : dayScore.overallGrade === 'CAOS TOTAL'
        ? 'text-red-400'
        : 'text-amber-400';

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-800/80">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">
            Central de Operações Civis
          </h2>
          <p className="text-sm text-zinc-400 max-w-2xl">
            Coordenação em tempo real de emergências, cobertura de compromissos, sigilo de identidade e contenção gama.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-500">
              Índice do Dia
            </div>
            <div className={`text-2xl font-semibold font-mono-tech leading-tight ${gradeColor}`}>
              {dayScore.overallGrade}
            </div>
          </div>
        </div>
      </div>

      {/* Unified KPI Strip (1 container, hairline dividers — zero card soup) */}
      <section className="surface-card rounded-xl grid sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/80 overflow-hidden">
        <button
          type="button"
          onClick={() => onNavigate('logistics')}
          className="text-left p-5 hover:bg-zinc-900/60 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Crises &amp; Logística</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-200 transition" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono-tech text-zinc-100">
              {dayScore.resolvedEmergencies}/{dayScore.totalEmergencies}
            </span>
            <span
              className={`text-xs font-mono-tech ${
                conflicts.length > 0 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {conflicts.length > 0 ? `${conflicts.length} colisão` : 'sem colisões'}
            </span>
          </div>
          <div className="mt-1 text-xs text-zinc-500">Rotas, plantão e dublês civis</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('alibis')}
          className="text-left p-5 hover:bg-zinc-900/60 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Sigilo Médio</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-200 transition" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono-tech text-zinc-100">
              {dayScore.averageSecrecy}%
            </span>
            <span className="text-xs font-mono-tech text-zinc-400">
              {snapshot.alibiLogs.length} álibis
            </span>
          </div>
          <div className="mt-1 text-xs text-zinc-500">Grafo anti-contradição e Clarim</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('banner')}
          className="text-left p-5 hover:bg-zinc-900/60 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Biometria Bruce</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-200 transition" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-2xl font-semibold font-mono-tech ${
                banner.isCodeGreen ? 'text-emerald-400' : 'text-zinc-100'
              }`}
            >
              {banner.bpm} <span className="text-xs font-normal text-zinc-500">BPM</span>
            </span>
            <span
              className={`text-xs font-mono-tech ${
                banner.isCodeGreen
                  ? 'text-emerald-400'
                  : banner.bpm >= 170
                    ? 'text-amber-400'
                    : 'text-zinc-400'
              }`}
            >
              {banner.status.replace('_', ' ')}
            </span>
          </div>
          <div className="mt-1 text-xs text-zinc-500">
            {banner.wallsBroken} parede(s) · {formatCurrencyBrl(banner.damageCostBrl)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('steve')}
          className="text-left p-5 hover:bg-zinc-900/60 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Adaptação Século XXI</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-200 transition" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono-tech text-zinc-100">{stevePercent}%</span>
            <span className="text-xs font-mono-tech text-zinc-400">
              {steveDone}/{steveNotebook.length} itens
            </span>
          </div>
          <div className="mt-1 text-xs text-zinc-500">Tradutor 1943 e caderninho</div>
        </button>
      </section>

      {/* Latest Bugle Alert */}
      {bugleEditions.length > 0 && (
        <div className="rounded-xl border border-red-500/35 bg-red-950/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Newspaper className="w-4 h-4 text-red-400 shrink-0" />
            <div className="min-w-0">
              <span className="text-[11px] font-mono-tech uppercase text-red-400 mr-2">
                Clarim Diário · Extra
              </span>
              <span className="text-sm font-medium text-zinc-100 truncate">
                {bugleEditions[0]?.headline}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenLatestBugle}
            className="h-8 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium shrink-0 cursor-pointer"
          >
            Ler Edição
          </button>
        </div>
      )}

      {/* Main Grid: Structured Roster Table + Operational Timeline */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Roster Table */}
        <section className="xl:col-span-8 surface-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Monitoramento de Identidade Secreta</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Exposição de 100% dispara automaticamente uma Edição Extra do Clarim Diário.
              </p>
            </div>
            <span className="text-xs font-mono-tech text-zinc-500">{heroes.length} agentes</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800/80 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  <th className="py-2.5 pl-5 pr-3">Agente</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Cobertura Civil</th>
                  <th className="py-2.5 px-3 w-44">Exposição</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-sm">
                {heroes.map((hero) => {
                  const barColor =
                    hero.exposureLevel >= 80
                      ? 'bg-red-500'
                      : hero.exposureLevel >= 50
                        ? 'bg-amber-400'
                        : 'bg-sky-400';

                  return (
                    <tr key={hero.id} className="hover:bg-zinc-900/50 transition">
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <HeroBadge heroId={hero.id} colorHex={hero.colorHex} />
                          <div className="min-w-0">
                            <div className="font-medium text-zinc-100 flex items-center gap-2">
                              <span className="truncate">{hero.alias}</span>
                              {hero.ankleMonitor && (
                                <span
                                  title="Tornozeleira eletrônica ativa (perímetro 50m)"
                                  className="inline-flex items-center gap-1 text-[10px] font-mono-tech px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300"
                                >
                                  <Lock className="w-2.5 h-2.5" />
                                  FBI
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-500 truncate">{hero.name}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 hidden sm:table-cell">
                        <div className="text-xs text-zinc-300 truncate max-w-[210px]">{hero.role}</div>
                        <div className="text-[11px] text-zinc-500 truncate max-w-[210px]">{hero.motto}</div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                              style={{ width: `${hero.exposureLevel}%` }}
                            />
                          </div>
                          <span
                            className={`text-xs font-mono-tech w-9 text-right ${
                              hero.exposureLevel >= 80
                                ? 'text-red-400 font-semibold'
                                : hero.exposureLevel >= 50
                                  ? 'text-amber-300'
                                  : 'text-zinc-300'
                            }`}
                          >
                            {hero.exposureLevel}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3 pl-3 pr-5 text-right">
                        {hero.exposureLevel >= 40 ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onShieldCleanup(hero.id)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-zinc-700 hover:border-zinc-500 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-medium transition cursor-pointer disabled:opacity-50"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                            Limpar
                          </button>
                        ) : (
                          <span className="text-xs font-mono-tech text-zinc-600">Seguro</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Operational Log Rail */}
        <section className="xl:col-span-4 surface-card rounded-xl overflow-hidden flex flex-col max-h-[540px]">
          <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Registro Operacional</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Eventos persistidos em SQLite</p>
            </div>
            <span className="text-[11px] font-mono-tech text-zinc-500">AO VIVO</span>
          </div>

          <div className="p-5 overflow-y-auto flex-1">
            <ol className="relative border-l border-zinc-800 space-y-4 ml-1.5">
              {activityFeed.map((item) => {
                const dotColor =
                  item.severity === 'CRITICAL'
                    ? 'bg-red-500'
                    : item.severity === 'WARN'
                      ? 'bg-amber-400'
                      : item.severity === 'SUCCESS'
                        ? 'bg-emerald-400'
                        : 'bg-sky-400';

                return (
                  <li key={item.id} className="pl-4 relative">
                    <span
                      className={`w-2 h-2 rounded-full ${dotColor} absolute -left-[4.5px] top-1.5 ring-4 ring-[#111114]`}
                    />
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-zinc-500">
                      <span>{item.module}</span>
                      <span>{formatClockTime(item.createdAt)}</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed mt-0.5">
                      {stripLeadingEmoji(item.message)}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
