import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  MapPin,
  Network,
  Newspaper,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type {
  AlibiEvaluation,
  BugleEdition,
  DashboardSnapshot,
  ProofType,
} from '../../../shared/types.ts';
import { api } from '../api/client.ts';
import { HeroBadge } from '../components/HeroEmblem.tsx';
import { formatClockTime, PROOF_LABELS } from '../utils/format.ts';

interface Props {
  snapshot: DashboardSnapshot;
  busy: boolean;
  onAlibiSubmitted: (
    snap: DashboardSnapshot,
    evaluation: AlibiEvaluation,
    bugleEdition: BugleEdition | null,
  ) => void;
  onOpenBugle: (edition: BugleEdition) => void;
  onShieldCleanup: (heroId: string) => void;
  onError: (msg: string) => void;
}

export function AlibiFactoryView({
  snapshot,
  busy,
  onAlibiSubmitted,
  onOpenBugle,
  onShieldCleanup,
  onError,
}: Props) {
  const [heroId, setHeroId] = useState('peter');
  const [contactId, setContactId] = useState('tia_may');
  const [templateId, setTemplateId] = useState('estagio_stark');
  const [proofType, setProofType] = useState<ProofType>('NENHUM');
  const [customNote, setCustomNote] = useState('');
  const [preview, setPreview] = useState<AlibiEvaluation | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const hero = snapshot.heroes.find((h) => h.id === heroId) ?? snapshot.heroes[0];

  const sortedContacts = useMemo(() => {
    const own = snapshot.contacts.filter((c) => c.heroId === heroId);
    const others = snapshot.contacts.filter((c) => c.heroId !== heroId);
    return [...own, ...others];
  }, [snapshot.contacts, heroId]);

  useEffect(() => {
    const firstOwn = snapshot.contacts.find((c) => c.heroId === heroId);
    if (firstOwn && !snapshot.contacts.some((c) => c.id === contactId && c.heroId === heroId)) {
      setContactId(firstOwn.id);
    }
  }, [heroId, snapshot.contacts]);

  useEffect(() => {
    if (!heroId || !contactId || !templateId) return;
    let cancelled = false;
    setLoadingPreview(true);
    api
      .previewAlibi({ heroId, contactId, templateId, proofType })
      .then((evalRes) => {
        if (!cancelled) setPreview(evalRes);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingPreview(false);
      });
    return () => {
      cancelled = true;
    };
  }, [heroId, contactId, templateId, proofType, snapshot.alibiLogs.length, hero?.exposureLevel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.submitAlibi({
        heroId,
        contactId,
        templateId,
        proofType,
        customNote: customNote.trim() || undefined,
      });
      setCustomNote('');
      onAlibiSubmitted(res.snapshot, res.evaluation, res.bugleEdition);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Erro ao registrar álibi.');
    }
  };

  const socialCircles = useMemo(() => {
    const map = new Map<string, typeof snapshot.contacts>();
    for (const c of snapshot.contacts) {
      const list = map.get(c.socialCircle) ?? [];
      list.push(c);
      map.set(c.socialCircle, list);
    }
    return Array.from(map.entries());
  }, [snapshot.contacts]);

  const templateMap = useMemo(
    () => new Map(snapshot.alibiTemplates.map((t) => [t.id, t])),
    [snapshot.alibiTemplates],
  );
  const contactMap = useMemo(
    () => new Map(snapshot.contacts.map((c) => [c.id, c])),
    [snapshot.contacts],
  );

  return (
    <div className="space-y-7">
      {/* Header + Subtle Scenario Presets */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-zinc-800/80">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">
            Fábrica de Álibis &amp; Consistência
          </h2>
          <p className="text-sm text-zinc-400">
            Auditoria determinística contra repetição, fofoca em grupos sociais, restrição de tornozeleira e metadados repetidos.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-zinc-900 border border-zinc-800 self-start">
          <span className="text-[11px] font-mono-tech text-zinc-500 px-2">Atalhos:</span>
          <button
            type="button"
            onClick={() => {
              setHeroId('peter');
              setContactId('tia_may');
              setTemplateId('estagio_stark');
              setProofType('NENHUM');
            }}
            className="h-7 px-2.5 rounded-md hover:bg-zinc-800 text-xs text-zinc-300 transition cursor-pointer"
          >
            3ª Repetição (May)
          </button>
          <button
            type="button"
            onClick={() => {
              setHeroId('peter');
              setContactId('mj');
              setTemplateId('dentista_emergencia');
              setProofType('NENHUM');
            }}
            className="h-7 px-2.5 rounded-md hover:bg-zinc-800 text-xs text-zinc-300 transition cursor-pointer"
          >
            Fofoca (MJ)
          </button>
          <button
            type="button"
            onClick={() => {
              setHeroId('scott');
              setContactId('agente_woo');
              setTemplateId('congresso_paris');
              setProofType('NENHUM');
            }}
            className="h-7 px-2.5 rounded-md hover:bg-zinc-800 text-xs text-zinc-300 transition cursor-pointer"
          >
            Tornozeleira (Scott)
          </button>
        </div>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left: Composer + Live Risk Panel */}
        <form onSubmit={handleSubmit} className="xl:col-span-7 surface-card rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              {hero && <HeroBadge heroId={hero.id} colorHex={hero.colorHex} />}
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">Emissor de Álibi</h3>
                <p className="text-xs text-zinc-500">
                  Exposição atual de {hero?.alias}:{' '}
                  <span
                    className={`font-mono-tech font-semibold ${
                      (hero?.exposureLevel ?? 0) >= 75 ? 'text-red-400' : 'text-zinc-200'
                    }`}
                  >
                    {hero?.exposureLevel ?? 0}%
                  </span>
                </p>
              </div>
            </div>

            {hero && hero.exposureLevel >= 40 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onShieldCleanup(hero.id)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-medium cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                Limpar (-45%)
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Agente</label>
              <select
                value={heroId}
                onChange={(e) => setHeroId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-sm text-zinc-100"
              >
                {snapshot.heroes.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.alias}) — {h.exposureLevel}%
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Destinatário Civil</label>
              <select
                value={contactId}
                onChange={(e) => setContactId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-sm text-zinc-100"
              >
                {sortedContacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.socialCircle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Alibi Templates */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-zinc-400">Narrativa &amp; Local Alegado</label>
              <span className="text-[11px] font-mono-tech text-zinc-500">
                {snapshot.alibiTemplates.length} modelos
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2 max-h-[225px] overflow-y-auto pr-1">
              {snapshot.alibiTemplates.map((tpl) => {
                const selected = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`text-left p-3 rounded-lg border transition cursor-pointer ${
                      selected
                        ? 'bg-sky-500/[0.08] border-sky-400/60 text-zinc-100'
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-snug">{tpl.title}</div>
                    <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-zinc-500 shrink-0" />
                      <span className="truncate">{tpl.claimedLocation}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Comprovante Anexo</label>
              <select
                value={proofType}
                onChange={(e) => setProofType(e.target.value as ProofType)}
                className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
              >
                {Object.entries(PROOF_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label} ({v.desc})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Observação (opcional)</label>
              <input
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Ex.: Prometo levar churros depois"
                className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-xs text-zinc-100"
              />
            </div>
          </div>

          {/* Live Anti-Contradiction Risk Readout */}
          {preview && (
            <div
              className={`rounded-lg border p-4 space-y-3 ${
                preview.verdict === 'CONTRADICAO_CRITICA'
                  ? 'bg-red-950/25 border-red-500/40'
                  : preview.verdict === 'SUSPEITO'
                    ? 'bg-amber-950/20 border-amber-500/35'
                    : 'bg-emerald-950/20 border-emerald-500/35'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-100">
                  {preview.verdict === 'APROVADO' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertOctagon className="w-4 h-4 text-red-400" />
                  )}
                  <span>{preview.verdict.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-3 font-mono-tech text-xs">
                  <span className="text-zinc-300">Credibilidade {preview.credibilityScore}%</span>
                  <span className="text-amber-300">
                    Exposição {hero?.exposureLevel ?? 0}% → {preview.projectedExposure}%
                  </span>
                </div>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed">{preview.summary}</p>

              {preview.contradictions.length > 0 && (
                <div className="space-y-1.5">
                  {preview.contradictions.map((c, idx) => (
                    <div
                      key={`${c.code}-${idx}`}
                      className="px-3 py-2 rounded-md bg-zinc-950/80 border border-zinc-800 border-l-2 border-l-red-500 text-xs text-zinc-200 flex items-start justify-between gap-3"
                    >
                      <span>{c.message}</span>
                      <span className="font-mono-tech text-red-400 shrink-0">+{c.exposurePenalty}%</span>
                    </div>
                  ))}
                </div>
              )}

              {preview.willTriggerBugle && (
                <div className="px-3.5 py-2.5 rounded-md bg-red-600 text-white text-xs font-semibold flex items-center gap-2">
                  <Newspaper className="w-4 h-4 shrink-0" />
                  <span>
                    Atenção: enviar este álibi levará a exposição a 100% e imprimirá uma Edição Extra do Clarim Diário.
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-zinc-800/80">
            <button
              type="submit"
              disabled={busy || loadingPreview}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition cursor-pointer disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
              Registrar &amp; Enviar Álibi
            </button>
          </div>
        </form>

        {/* Right: Social Graph + Bugle Archive + History */}
        <div className="xl:col-span-5 space-y-5">
          {/* Social Circles */}
          <section className="surface-card rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-800/80 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Network className="w-4 h-4 text-zinc-400" />
                Círculos Sociais Monitorados
              </h3>
              <span className="text-[11px] font-mono-tech text-zinc-500">Risco de fofoca</span>
            </div>

            <div className="divide-y divide-zinc-800/70">
              {socialCircles.map(([circle, members]) => {
                const circleLogs = snapshot.alibiLogs.filter((l) =>
                  members.some((m) => m.id === l.contactId),
                );
                return (
                  <div key={circle} className="px-5 py-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-tech font-medium text-zinc-200">{circle}</span>
                      <span
                        className={`text-[11px] ${
                          members.length > 1 ? 'text-amber-400' : 'text-zinc-500'
                        }`}
                      >
                        {members.length > 1 ? `${members.length} conectados` : 'isolado'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {members.map((m) => (
                        <span
                          key={m.id}
                          className="text-xs px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300"
                        >
                          {m.name}
                        </span>
                      ))}
                    </div>
                    {circleLogs.length > 0 && (
                      <div className="text-[11px] text-zinc-500">
                        Último local declarado:{' '}
                        <span className="text-zinc-200">
                          {templateMap.get(circleLogs[0]!.templateId)?.claimedLocation ?? '—'}
                        </span>{' '}
                        ({contactMap.get(circleLogs[0]!.contactId)?.name})
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bugle Archive */}
          <section className="surface-card rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-800/80 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">
                Arquivo do Clarim Diário ({snapshot.bugleEditions.length})
              </h3>
            </div>
            {snapshot.bugleEditions.length === 0 ? (
              <div className="px-5 py-4 text-xs text-zinc-500">
                Nenhuma capa publicada hoje. J. Jonah Jameson segue sem provas concretas.
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/70">
                {snapshot.bugleEditions.map((ed) => (
                  <button
                    key={ed.id}
                    type="button"
                    onClick={() => onOpenBugle(ed)}
                    className="w-full text-left px-5 py-3.5 hover:bg-zinc-900/70 transition cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-red-300 leading-snug">{ed.headline}</div>
                    <div className="text-[11px] font-mono-tech text-zinc-500 mt-1">
                      Abrir edição · {formatClockTime(ed.createdAt)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* History */}
          <section className="surface-card rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-zinc-800/80 text-xs font-semibold text-zinc-300">
              Histórico de Emissões ({snapshot.alibiLogs.length})
            </div>
            <div className="divide-y divide-zinc-800/60 max-h-[240px] overflow-y-auto">
              {snapshot.alibiLogs.map((log) => {
                const tpl = templateMap.get(log.templateId);
                const ct = contactMap.get(log.contactId);
                return (
                  <div key={log.id} className="px-5 py-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-200 truncate">
                        {tpl?.title ?? log.templateId} → {ct?.name ?? log.contactId}
                      </span>
                      <span
                        className={`font-mono-tech text-[11px] shrink-0 ${
                          log.verdict === 'APROVADO'
                            ? 'text-emerald-400'
                            : log.verdict === 'SUSPEITO'
                              ? 'text-amber-400'
                              : 'text-red-400'
                        }`}
                      >
                        {log.credibilityScore}%
                      </span>
                    </div>
                    {log.contradictions[0] && (
                      <div className="text-[11px] text-zinc-500">{log.contradictions[0].message}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
