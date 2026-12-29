import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Crosshair,
  Navigation,
  Orbit,
  Plane,
  Plus,
  TrainFront,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  CivilStandInSimulation,
  CommitmentCategory,
  DashboardSnapshot,
  ResolutionType,
  RouteSimulation,
  SubstituteOption,
  TransportModal,
} from '../../../shared/types.ts';
import { api } from '../api/client.ts';
import { HeroBadge } from '../components/HeroEmblem.tsx';
import {
  CATEGORY_LABELS,
  formatCurrencyBrl,
  formatMinutes,
  MODAL_META,
  timeStringToMinutes,
} from '../utils/format.ts';

interface Props {
  snapshot: DashboardSnapshot;
  busy: boolean;
  onRefreshWithSnapshot: (snap: DashboardSnapshot, toastTitle: string, toastBody?: string) => void;
  onError: (message: string) => void;
  onOpenEmergencyModal: () => void;
}

const MODAL_ORDER: Array<{ id: TransportModal; icon: typeof Navigation }> = [
  { id: 'WEB_SWING', icon: Crosshair },
  { id: 'IRON_SUIT', icon: Cpu },
  { id: 'STRANGE_PORTAL', icon: Orbit },
  { id: 'QUINJET', icon: Plane },
  { id: 'LUIS_VAN', icon: Truck },
  { id: 'NYC_SUBWAY', icon: TrainFront },
];

const TIMELINE_START = 12 * 60;
const TIMELINE_END = 21 * 60;
const TIMELINE_SPAN = TIMELINE_END - TIMELINE_START;

export function LogisticsView({
  snapshot,
  busy,
  onRefreshWithSnapshot,
  onError,
  onOpenEmergencyModal,
}: Props) {
  const activeEmergencies = useMemo(
    () => snapshot.emergencies.filter((e) => e.status === 'ATIVA'),
    [snapshot.emergencies],
  );
  const resolvedEmergencies = useMemo(
    () => snapshot.emergencies.filter((e) => e.status === 'RESOLVIDA'),
    [snapshot.emergencies],
  );

  const [selectedEmergencyId, setSelectedEmergencyId] = useState<number | null>(
    activeEmergencies[0]?.id ?? null,
  );
  const [strategy, setStrategy] = useState<ResolutionType>('ROTA_DIRETA');
  const [selectedModal, setSelectedModal] = useState<TransportModal>('WEB_SWING');
  const [selectedSubHeroId, setSelectedSubHeroId] = useState<string>('');
  const [selectedStandInId, setSelectedStandInId] = useState<string>('thor');

  const [routeSim, setRouteSim] = useState<RouteSimulation | null>(null);
  const [substitutes, setSubstitutes] = useState<SubstituteOption[]>([]);
  const [standInSim, setStandInSim] = useState<CivilStandInSimulation | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  const [showNewForm, setShowNewForm] = useState(false);
  const [newHeroId, setNewHeroId] = useState('peter');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CommitmentCategory>('FAMILIA');
  const [newLocation, setNewLocation] = useState('Queens, NY');
  const [newStart, setNewStart] = useState('16:00');
  const [newEnd, setNewEnd] = useState('17:00');

  useEffect(() => {
    if (activeEmergencies.length === 0) {
      setSelectedEmergencyId(null);
      return;
    }
    const stillExists = activeEmergencies.some((e) => e.id === selectedEmergencyId);
    if (!stillExists) {
      const first = activeEmergencies[0]!;
      setSelectedEmergencyId(first.id);
      const hero = snapshot.heroes.find((h) => h.id === first.primaryHeroId);
      if (hero) setSelectedModal(hero.signatureModal);
    }
  }, [activeEmergencies, selectedEmergencyId, snapshot.heroes]);

  const selectedEmergency = activeEmergencies.find((e) => e.id === selectedEmergencyId) ?? null;
  const primaryHero = selectedEmergency
    ? snapshot.heroes.find((h) => h.id === selectedEmergency.primaryHeroId) ?? null
    : null;
  const activeConflict = selectedEmergency
    ? snapshot.conflicts.find((c) => c.emergencyId === selectedEmergency.id) ?? null
    : null;
  const collidingCommitment = activeConflict
    ? snapshot.commitments.find((c) => c.id === activeConflict.commitmentId) ?? null
    : null;

  useEffect(() => {
    if (selectedEmergency && selectedStandInId === selectedEmergency.primaryHeroId) {
      const fallback = snapshot.heroes.find((h) => h.id !== selectedEmergency.primaryHeroId);
      if (fallback) setSelectedStandInId(fallback.id);
    }
  }, [selectedEmergency, selectedStandInId, snapshot.heroes]);

  useEffect(() => {
    if (!selectedEmergency) {
      setRouteSim(null);
      setSubstitutes([]);
      setStandInSim(null);
      return;
    }
    if (strategy === 'DUBLE_CIVIL' && !collidingCommitment) {
      setStandInSim(null);
      return;
    }

    let cancelled = false;
    setSimLoading(true);
    api
      .simulateConflict({
        emergencyId: selectedEmergency.id,
        commitmentId: collidingCommitment?.id ?? null,
        strategy,
        modal: strategy === 'ROTA_DIRETA' ? selectedModal : undefined,
        standInHeroId: strategy === 'DUBLE_CIVIL' ? selectedStandInId : undefined,
      })
      .then((res) => {
        if (cancelled) return;
        if (res.route) setRouteSim(res.route);
        if (res.substitutes) {
          setSubstitutes(res.substitutes);
          if (!selectedSubHeroId || !res.substitutes.some((s) => s.heroId === selectedSubHeroId)) {
            setSelectedSubHeroId(res.substitutes[0]?.heroId ?? '');
          }
        }
        if (res.standIn) setStandInSim(res.standIn);
      })
      .catch((err: unknown) => {
        if (!cancelled) onError(err instanceof Error ? err.message : 'Erro ao simular estratégia.');
      })
      .finally(() => {
        if (!cancelled) setSimLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    selectedEmergency,
    collidingCommitment,
    strategy,
    selectedModal,
    selectedStandInId,
    snapshot.banner.wongPatience,
  ]);

  const handleConfirmResolution = async () => {
    if (!selectedEmergency) return;
    try {
      const res = await api.resolveConflict({
        emergencyId: selectedEmergency.id,
        commitmentId: collidingCommitment?.id ?? null,
        strategy,
        modal: strategy === 'ROTA_DIRETA' ? selectedModal : undefined,
        substituteHeroId: strategy === 'TROCA_PLANTAO' ? selectedSubHeroId : undefined,
        standInHeroId: strategy === 'DUBLE_CIVIL' ? selectedStandInId : undefined,
      });
      onRefreshWithSnapshot(res.snapshot, 'Conflito resolvido', res.comedyReport);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Não foi possível aplicar a resolução.');
    }
  };

  const handleCreateCommitment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const startMin = timeStringToMinutes(newStart);
      const endMin = Math.max(startMin + 30, timeStringToMinutes(newEnd));
      const res = await api.createCommitment({
        heroId: newHeroId,
        title: newTitle.trim(),
        category: newCategory,
        location: newLocation.trim(),
        startMin,
        endMin,
        importance: 'ALTA',
      });
      setNewTitle('');
      setShowNewForm(false);
      onRefreshWithSnapshot(res.snapshot, 'Compromisso agendado', 'Matriz horária atualizada.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Erro ao criar compromisso.');
    }
  };

  const timelineHeroes = useMemo(() => {
    const ids = new Set<string>();
    for (const c of snapshot.commitments) ids.add(c.heroId);
    for (const e of snapshot.emergencies) ids.add(e.primaryHeroId);
    return snapshot.heroes.filter((h) => ids.has(h.id));
  }, [snapshot.commitments, snapshot.emergencies, snapshot.heroes]);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-zinc-800/80">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">
            Logística &amp; Despacho de Conflitos
          </h2>
          <p className="text-sm text-zinc-400">
            Analise colisões entre emergências e agenda civil testando modais, trocas de plantão ou dublês improvisados.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-medium transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Compromisso Civil
          </button>
          <button
            type="button"
            onClick={onOpenEmergencyModal}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium transition cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Disparar Crise
          </button>
        </div>
      </div>

      {/* Inline Form: New Commitment */}
      {showNewForm && (
        <form
          onSubmit={handleCreateCommitment}
          className="surface-card rounded-xl p-4 grid sm:grid-cols-6 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Compromisso Civil</label>
            <input
              required
              minLength={3}
              placeholder="Ex.: Consulta odontológica"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-sm text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Agente</label>
            <select
              value={newHeroId}
              onChange={(e) => setNewHeroId(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
            >
              {snapshot.heroes.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Categoria</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as CommitmentCategory)}
              className="w-full h-9 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Início</label>
              <input
                type="time"
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className="w-full h-9 px-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 font-mono-tech"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Fim</label>
              <input
                type="time"
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className="w-full h-9 px-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 font-mono-tech"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="h-9 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs cursor-pointer disabled:opacity-50"
          >
            Agendar
          </button>
          <div className="sm:col-span-6">
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Local</label>
            <input
              required
              minLength={2}
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              className="w-full sm:w-80 h-8 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
            />
          </div>
        </form>
      )}

      {/* Clean Gantt Timeline Matrix */}
      <section className="surface-card rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-zinc-200">Matriz Horária (12:00 – 21:00)</div>
          <div className="flex items-center gap-4 text-[11px] text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2 rounded-xs bg-zinc-700 inline-block" /> Civil
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2 rounded-xs bg-amber-500/70 inline-block" /> Colisão
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2 rounded-xs bg-red-500 inline-block" /> Emergência
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2 rounded-xs bg-emerald-500/70 inline-block" /> Resolvido
            </span>
          </div>
        </div>

        <div className="p-5 overflow-x-auto">
          <div className="min-w-[740px]">
            {/* Hour Header */}
            <div className="grid grid-cols-[195px_1fr] items-center pb-2 border-b border-zinc-800/80">
              <span className="text-[11px] font-mono-tech uppercase text-zinc-500">Agente</span>
              <div className="relative h-4">
                {[12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map((hr) => {
                  const pct = ((hr * 60 - TIMELINE_START) / TIMELINE_SPAN) * 100;
                  return (
                    <span
                      key={hr}
                      style={{ left: `${pct}%` }}
                      className="absolute -translate-x-1/2 text-[11px] font-mono-tech text-zinc-500"
                    >
                      {hr}:00
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-zinc-800/60">
              {timelineHeroes.map((hero) => {
                const heroComms = snapshot.commitments.filter((c) => c.heroId === hero.id);
                const heroEms = snapshot.emergencies.filter((e) => e.primaryHeroId === hero.id);
                return (
                  <div
                    key={hero.id}
                    className="grid grid-cols-[195px_1fr] items-center gap-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <HeroBadge heroId={hero.id} colorHex={hero.colorHex} size="sm" />
                      <span className="text-xs font-medium text-zinc-200 truncate">{hero.name}</span>
                    </div>

                    <div className="relative h-14 rounded-md bg-zinc-950/70 border border-zinc-800/80 overflow-hidden">
                      {/* Vertical hour gridlines */}
                      {[13, 14, 15, 16, 17, 18, 19, 20].map((hr) => (
                        <div
                          key={hr}
                          style={{ left: `${((hr * 60 - TIMELINE_START) / TIMELINE_SPAN) * 100}%` }}
                          className="absolute top-0 bottom-0 border-l border-zinc-800/45 pointer-events-none"
                        />
                      ))}

                      {heroComms.map((cm) => {
                        const left = Math.max(0, ((cm.startMin - TIMELINE_START) / TIMELINE_SPAN) * 100);
                        const width = Math.max(7, ((cm.endMin - cm.startMin) / TIMELINE_SPAN) * 100);
                        const isConflict = cm.status === 'EM_CONFLITO';
                        const isDone =
                          cm.status === 'CONCLUIDO' ||
                          cm.status === 'COBERTO_POR_DUBLE' ||
                          cm.status === 'ALIBI_ENVIADO';

                        return (
                          <div
                            key={`c-${cm.id}`}
                            title={`${cm.title} (${formatMinutes(cm.startMin)}–${formatMinutes(cm.endMin)})`}
                            style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
                            className={`absolute top-1 h-5 rounded-sm px-2 text-[11px] font-medium truncate leading-5 border ${
                              isDone
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                : isConflict
                                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                                  : 'bg-zinc-800 border-zinc-700 text-zinc-200'
                            }`}
                          >
                            {cm.title}
                          </div>
                        );
                      })}

                      {heroEms.map((em) => {
                        const left = Math.max(0, ((em.startMin - TIMELINE_START) / TIMELINE_SPAN) * 100);
                        const width = Math.max(8, ((em.endMin - em.startMin) / TIMELINE_SPAN) * 100);
                        const isActive = em.status === 'ATIVA';

                        return (
                          <button
                            key={`e-${em.id}`}
                            type="button"
                            onClick={() => isActive && setSelectedEmergencyId(em.id)}
                            title={`${em.title} (${formatMinutes(em.startMin)}–${formatMinutes(em.endMin)})`}
                            style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
                            className={`absolute bottom-1 h-5 rounded-sm px-2 text-[11px] font-semibold truncate leading-5 text-left border cursor-pointer transition ${
                              isActive
                                ? selectedEmergencyId === em.id
                                  ? 'bg-red-600 border-white text-white'
                                  : 'bg-red-600/80 hover:bg-red-600 border-red-400/70 text-white'
                                : 'bg-emerald-900/50 border-emerald-500/35 text-emerald-300'
                            }`}
                          >
                            {em.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Split Dispatch Workbench */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left: Incidents Queue */}
        <section className="xl:col-span-5 space-y-4">
          <div className="surface-card rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-800/80 flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-100">
                Fila de Emergências ({activeEmergencies.length})
              </span>
              <span className="text-xs font-mono-tech text-zinc-400">
                Wong: {snapshot.banner.wongPatience}%
              </span>
            </div>

            {activeEmergencies.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                <div className="text-sm font-medium text-zinc-100">Todas as crises sob controle</div>
                <p className="text-xs text-zinc-500">
                  Dispare uma nova emergência acima para testar outra colisão de agenda.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/70">
                {activeEmergencies.map((em) => {
                  const hero = snapshot.heroes.find((h) => h.id === em.primaryHeroId);
                  const conf = snapshot.conflicts.find((c) => c.emergencyId === em.id);
                  const selected = em.id === selectedEmergencyId;
                  return (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => {
                        setSelectedEmergencyId(em.id);
                        if (hero) setSelectedModal(hero.signatureModal);
                      }}
                      className={`w-full text-left p-4 transition border-l-2 space-y-2 cursor-pointer ${
                        selected
                          ? 'bg-zinc-900/90 border-l-red-500'
                          : 'bg-transparent border-l-transparent hover:bg-zinc-900/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-zinc-100 leading-snug">
                          {em.title}
                        </span>
                        <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded bg-red-500/15 text-red-300 shrink-0">
                          {em.severity}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">{em.description}</p>
                      <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
                        <span className="flex items-center gap-2">
                          {hero && <HeroBadge heroId={hero.id} colorHex={hero.colorHex} size="sm" />}
                          <span className="text-zinc-300">{hero?.alias}</span>
                        </span>
                        <span className="font-mono-tech">
                          {formatMinutes(em.startMin)}–{formatMinutes(em.endMin)}
                        </span>
                      </div>
                      {conf && (
                        <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-md px-2.5 py-1.5">
                          {conf.summary}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {resolvedEmergencies.length > 0 && (
            <div className="surface-card rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-zinc-800/80 text-xs font-semibold text-zinc-300">
                Resolvidas Hoje ({resolvedEmergencies.length})
              </div>
              <div className="divide-y divide-zinc-800/60">
                {resolvedEmergencies.map((em) => (
                  <div key={em.id} className="px-5 py-3 space-y-1">
                    <div className="text-xs font-semibold text-zinc-200">{em.title}</div>
                    <p className="text-xs text-zinc-400 leading-relaxed">{em.resolutionSummary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right: Resolution Simulator */}
        <section className="xl:col-span-7 surface-card rounded-xl p-5 sm:p-6">
          {!selectedEmergency || !primaryHero ? (
            <div className="min-h-[340px] flex flex-col items-center justify-center text-center space-y-2.5">
              <Navigation className="w-6 h-6 text-zinc-600" />
              <div className="text-sm font-semibold text-zinc-200">
                Nenhuma emergência selecionada
              </div>
              <p className="text-xs text-zinc-500 max-w-sm">
                Selecione uma crise na fila ao lado ou dispare uma nova emergência para simular rotas,
                substituições de plantão ou dublês civis.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Target Summary */}
              <div className="space-y-3 pb-4 border-b border-zinc-800/80">
                <div className="flex items-center gap-2.5">
                  <HeroBadge heroId={primaryHero.id} colorHex={primaryHero.colorHex} />
                  <div>
                    <div className="text-xs text-zinc-400">
                      {primaryHero.name} · {selectedEmergency.location}
                    </div>
                    <h3 className="text-base font-semibold text-zinc-100">{selectedEmergency.title}</h3>
                  </div>
                </div>

                {collidingCommitment ? (
                  <div className="rounded-lg border border-amber-500/30 border-l-2 border-l-amber-400 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-zinc-200">
                    <span className="font-semibold text-amber-300">Conflito civil:</span>{' '}
                    {collidingCommitment.title} ({formatMinutes(collidingCommitment.startMin)}–
                    {formatMinutes(collidingCommitment.endMin)}) em {collidingCommitment.location}
                  </div>
                ) : (
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5 text-xs text-zinc-400">
                    Sem compromisso civil colidindo neste horário. Escolha a estratégia mais eficiente.
                  </div>
                )}
              </div>

              {/* Segmented Strategy Selector */}
              <div className="grid grid-cols-3 p-1 rounded-lg bg-zinc-900 border border-zinc-800 gap-1">
                <button
                  type="button"
                  onClick={() => setStrategy('ROTA_DIRETA')}
                  className={`h-9 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    strategy === 'ROTA_DIRETA'
                      ? 'bg-zinc-800 text-zinc-50'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Rota por Modal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStrategy('TROCA_PLANTAO')}
                  className={`h-9 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    strategy === 'TROCA_PLANTAO'
                      ? 'bg-zinc-800 text-zinc-50'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Trocar Plantão</span>
                </button>
                <button
                  type="button"
                  disabled={!collidingCommitment}
                  onClick={() => setStrategy('DUBLE_CIVIL')}
                  className={`h-9 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-35 ${
                    strategy === 'DUBLE_CIVIL'
                      ? 'bg-zinc-800 text-zinc-50'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Dublê Civil</span>
                </button>
              </div>

              {/* Tab 1: Route */}
              {strategy === 'ROTA_DIRETA' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {MODAL_ORDER.map(({ id, icon: Icon }) => {
                      const meta = MODAL_META[id]!;
                      const selected = selectedModal === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setSelectedModal(id)}
                          className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                            selected
                              ? 'bg-sky-500/[0.08] border-sky-400/60 text-zinc-100'
                              : 'bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold">
                            <Icon className={`w-3.5 h-3.5 ${selected ? 'text-sky-400' : 'text-zinc-500'}`} />
                            <span className="truncate">{meta.label}</span>
                          </div>
                          <div className="text-[11px] text-zinc-500 mt-1 leading-snug">
                            {meta.shortDesc}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {routeSim && (
                    <div
                      className={`rounded-lg border p-4 space-y-3 ${
                        routeSim.blockedReason
                          ? 'bg-red-950/25 border-red-500/40'
                          : routeSim.feasible
                            ? 'bg-emerald-950/20 border-emerald-500/35'
                            : 'bg-amber-950/20 border-amber-500/35'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-zinc-100">
                          {routeSim.blockedReason
                            ? 'Modal bloqueado'
                            : routeSim.feasible
                              ? 'Rota viável'
                              : `Atraso estimado: ${routeSim.delayMinutes} min`}
                        </span>
                        <div className="flex items-center gap-3 text-xs font-mono-tech text-zinc-300">
                          <span>Total {routeSim.totalMinutesNeeded}m</span>
                          <span>Exposição +{routeSim.exposureDelta}%</span>
                          {routeSim.wongPatienceDelta !== 0 && (
                            <span className="text-sky-300">Wong {routeSim.wongPatienceDelta}%</span>
                          )}
                        </div>
                      </div>
                      {routeSim.blockedReason && (
                        <p className="text-xs font-medium text-red-300">{routeSim.blockedReason}</p>
                      )}
                      <p className="text-xs text-zinc-300 leading-relaxed">{routeSim.comedyReport}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Substitute */}
              {strategy === 'TROCA_PLANTAO' && (
                <div className="rounded-lg border border-zinc-800 divide-y divide-zinc-800/80 max-h-[300px] overflow-y-auto">
                  {substitutes.map((sub) => {
                    const heroObj = snapshot.heroes.find((h) => h.id === sub.heroId);
                    const selected = selectedSubHeroId === sub.heroId;
                    return (
                      <button
                        key={sub.heroId}
                        type="button"
                        onClick={() => setSelectedSubHeroId(sub.heroId)}
                        className={`w-full text-left px-4 py-3 transition flex items-center justify-between gap-3 cursor-pointer ${
                          selected ? 'bg-sky-500/[0.08]' : 'hover:bg-zinc-900/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {heroObj && (
                            <HeroBadge heroId={heroObj.id} colorHex={heroObj.colorHex} size="sm" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-zinc-100 flex items-center gap-2">
                              <span>{sub.heroAlias}</span>
                              <span
                                className={`text-[10px] font-mono-tech px-1.5 py-0.5 rounded ${
                                  sub.available
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : 'bg-red-500/15 text-red-300'
                                }`}
                              >
                                {sub.available ? 'LIVRE' : 'RISCO'}
                              </span>
                            </div>
                            <div className="text-[11px] text-zinc-400 mt-0.5 truncate">{sub.reason}</div>
                            {sub.warning && (
                              <div className="text-[11px] text-amber-300 mt-0.5">{sub.warning}</div>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono-tech text-sm font-semibold text-zinc-100">
                            {sub.compatibilityScore}%
                          </div>
                          <div className="text-[10px] text-zinc-500">aderência</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Tab 3: Civil Stand-in */}
              {strategy === 'DUBLE_CIVIL' && collidingCommitment && (
                <div className="space-y-4">
                  <p className="text-xs text-zinc-400">
                    <strong className="text-zinc-200">{primaryHero.alias}</strong> assume a batalha. Quem vai no
                    lugar dele em <strong className="text-zinc-200">“{collidingCommitment.title}”</strong>?
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {snapshot.heroes
                      .filter((h) => h.id !== primaryHero.id)
                      .map((h) => {
                        const selected = selectedStandInId === h.id;
                        return (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => setSelectedStandInId(h.id)}
                            className={`p-2.5 rounded-lg border flex items-center gap-2 transition cursor-pointer ${
                              selected
                                ? 'bg-sky-500/[0.08] border-sky-400/60 text-zinc-100'
                                : 'bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                            }`}
                          >
                            <HeroBadge heroId={h.id} colorHex={h.colorHex} size="sm" />
                            <span className="text-xs font-medium truncate">{h.alias}</span>
                          </button>
                        );
                      })}
                  </div>

                  {standInSim && (
                    <div
                      className={`rounded-lg border p-4 space-y-2.5 ${
                        standInSim.outcomeLevel === 'IMPECAVEL'
                          ? 'bg-emerald-950/20 border-emerald-500/35'
                          : standInSim.outcomeLevel === 'DESASTRE_LENDARIO'
                            ? 'bg-red-950/25 border-red-500/40'
                            : 'bg-amber-950/20 border-amber-500/35'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-zinc-100">
                          Projeção: {standInSim.outcomeLevel.replace('_', ' ')}
                        </span>
                        <div className="flex items-center gap-3 text-xs font-mono-tech">
                          <span className="text-zinc-300">Exposição +{standInSim.exposureDelta}%</span>
                          {standInSim.collateralCostBrl > 0 && (
                            <span className="text-red-300">
                              Prejuízo {formatCurrencyBrl(standInSim.collateralCostBrl)}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">{standInSim.comedyReport}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Footer Action */}
              <div className="flex items-center justify-end pt-4 border-t border-zinc-800/80">
                <button
                  type="button"
                  disabled={
                    busy ||
                    simLoading ||
                    (strategy === 'ROTA_DIRETA' && Boolean(routeSim?.blockedReason)) ||
                    (strategy === 'TROCA_PLANTAO' && !selectedSubHeroId)
                  }
                  onClick={handleConfirmResolution}
                  className="h-9 px-4 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition cursor-pointer disabled:opacity-35"
                >
                  Confirmar Decisão
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
