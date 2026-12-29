import { useState } from 'react';
import {
  Activity,
  Bot,
  Car,
  Coffee,
  Cpu,
  Headphones,
  Leaf,
  PhoneCall,
  Presentation,
  Send,
  Smartphone,
  Sunset,
} from 'lucide-react';
import type { DashboardSnapshot } from '../../../shared/types.ts';
import { api } from '../api/client.ts';
import { formatClockTime, formatCurrencyBrl, stripLeadingEmoji } from '../utils/format.ts';

interface Props {
  snapshot: DashboardSnapshot;
  busy: boolean;
  onBannerUpdated: (
    snap: DashboardSnapshot,
    meta: { triggeredCodeGreen: boolean; recoveredFromCodeGreen: boolean; note: string },
  ) => void;
  onError: (msg: string) => void;
}

const PRESET_ICONS: Record<string, typeof Activity> = {
  stressor_traffic: Car,
  stressor_captcha: Bot,
  stressor_tony_msg: Smartphone,
  stressor_hold_music: PhoneCall,
  stressor_coffee: Coffee,
  stressor_meeting: Presentation,
  calm_natasha: Sunset,
  calm_tea: Leaf,
  calm_vision_call: Cpu,
  calm_lofi: Headphones,
};

export function BannerMonitorView({ snapshot, busy, onBannerUpdated, onError }: Props) {
  const { banner, bannerEvents, bannerPresets } = snapshot;
  const [customStressor, setCustomStressor] = useState('');

  const stressors = bannerPresets.filter((p) => p.category === 'STRESSOR');
  const calms = bannerPresets.filter((p) => p.category === 'CALM');

  const ecgDurationSec = Math.max(0.55, 2.7 - (banner.bpm - 60) * 0.011);
  const ecgStroke = banner.isCodeGreen
    ? '#22C55E'
    : banner.bpm >= 170
      ? '#EF4444'
      : banner.bpm >= 135
        ? '#F59E0B'
        : '#38BDF8';

  const bpmPercent = Math.max(0, Math.min(100, ((banner.bpm - 50) / (260 - 50)) * 100));

  const handleStressorPreset = async (presetId: string) => {
    try {
      const res = await api.triggerBannerStressor({ presetId });
      onBannerUpdated(res.snapshot, {
        triggeredCodeGreen: res.result.triggeredCodeGreen,
        recoveredFromCodeGreen: res.result.recoveredFromCodeGreen,
        note: res.result.note,
      });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Erro ao aplicar gatilho.');
    }
  };

  const handleCustomStressor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (customStressor.trim().length < 3) return;
    try {
      const res = await api.triggerBannerStressor({ customText: customStressor.trim() });
      setCustomStressor('');
      onBannerUpdated(res.snapshot, {
        triggeredCodeGreen: res.result.triggeredCodeGreen,
        recoveredFromCodeGreen: res.result.recoveredFromCodeGreen,
        note: res.result.note,
      });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Erro ao enviar gatilho customizado.');
    }
  };

  const handleCalm = async (presetId: string) => {
    try {
      const res = await api.triggerBannerCalm(presetId);
      onBannerUpdated(res.snapshot, {
        triggeredCodeGreen: res.result.triggeredCodeGreen,
        recoveredFromCodeGreen: res.result.recoveredFromCodeGreen,
        note: res.result.note,
      });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Erro ao aplicar protocolo calmante.');
    }
  };

  const recentCalmLabels = bannerEvents
    .slice(0, 2)
    .filter((ev) => ev.type === 'CALM')
    .map((ev) => ev.label);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="pb-5 border-b border-zinc-800/80 space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">
          Telemetria Biométrica · Dr. Bruce Banner
        </h2>
        <p className="text-sm text-zinc-400">
          Prevenção de incidentes estruturais no cotidiano. Cruzar{' '}
          <span className="font-mono-tech text-zinc-200">200 BPM</span> aciona o Protocolo Código Verde.
        </p>
      </div>

      {/* Clinical Oscilloscope Console */}
      <section className="surface-card rounded-xl overflow-hidden grid lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800/80">
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <span
                className="font-mono-tech text-5xl font-semibold tracking-tight leading-none"
                style={{ color: ecgStroke }}
              >
                {banner.bpm}
              </span>
              <span className="font-mono-tech text-sm text-zinc-500">BPM</span>
              <span
                className={`text-[11px] font-mono-tech uppercase px-2 py-0.5 rounded ${
                  banner.isCodeGreen
                    ? 'bg-emerald-500 text-zinc-950 font-bold'
                    : banner.bpm >= 170
                      ? 'bg-red-500/15 text-red-300'
                      : banner.bpm >= 135
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {banner.status.replace('_', ' ')}
              </span>
            </div>
            <div className="text-xs font-mono-tech text-zinc-500">
              Recuperação &lt; 150 · Ruptura ≥ 200
            </div>
          </div>

          {/* Oscilloscope Screen */}
          <div className="relative h-28 rounded-lg bg-[#08090C] border border-zinc-800/90 overflow-hidden">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />
            <div
              className="w-[200%] h-full flex animate-ecg-sweep"
              style={{ '--ecg-duration': `${ecgDurationSec}s` } as React.CSSProperties}
            >
              {[0, 1].map((idx) => (
                <svg key={idx} viewBox="0 0 600 100" className="w-1/2 h-full" preserveAspectRatio="none">
                  <path
                    d="M0,55 L50,55 L65,48 L75,55 L110,55 L122,64 L134,12 L146,88 L158,42 L172,55 L230,55 L245,48 L255,55 L310,55 L322,64 L334,12 L346,88 L358,42 L372,55 L440,55 L455,48 L465,55 L510,55 L522,64 L534,12 L546,88 L558,42 L572,55 L600,55"
                    fill="none"
                    stroke={ecgStroke}
                    strokeWidth={banner.isCodeGreen ? '2.8' : '2'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ))}
            </div>
          </div>

          {/* Zone Scale */}
          <div className="space-y-1.5">
            <div className="relative h-2 rounded-full bg-zinc-900 overflow-hidden">
              <div
                className="h-full transition-all duration-500 rounded-full"
                style={{ width: `${bpmPercent}%`, backgroundColor: ecgStroke }}
              />
              <div
                className="absolute top-0 bottom-0 w-px bg-zinc-400"
                style={{ left: `${((150 - 50) / 210) * 100}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-px bg-emerald-400"
                style={{ left: `${((200 - 50) / 210) * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono-tech text-zinc-500">
              <span>50</span>
              <span>150 Normaliza</span>
              <span className="text-emerald-400">200 Código Verde</span>
              <span>260</span>
            </div>
          </div>
        </div>

        {/* Telemetry Readouts */}
        <div className="lg:col-span-4 divide-y divide-zinc-800/80 flex flex-col justify-center">
          <div className="p-5">
            <div className="text-[11px] font-mono-tech uppercase text-zinc-500">
              Paredes Danificadas
            </div>
            <div className="mt-1 text-2xl font-semibold font-mono-tech text-zinc-100">
              {banner.wallsBroken}
            </div>
            <div className="text-xs text-zinc-500 mt-0.5">Registros estruturais de hoje</div>
          </div>
          <div className="p-5">
            <div className="text-[11px] font-mono-tech uppercase text-zinc-500">
              Prejuízo Acumulado
            </div>
            <div className="mt-1 text-2xl font-semibold font-mono-tech text-zinc-100">
              {formatCurrencyBrl(banner.damageCostBrl)}
            </div>
            <div className="text-xs text-zinc-500 mt-0.5">Fatura encaminhada à Stark Industries</div>
          </div>
        </div>
      </section>

      {/* Controls Grid */}
      <div className="grid xl:grid-cols-2 gap-6 items-start">
        {/* Stressors */}
        <section className="surface-card rounded-xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">Gatilhos Cotidianos (+BPM)</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Simule estresses rotineiros ou digite um imprevisto personalizado abaixo.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            {stressors.map((item) => {
              const Icon = PRESET_ICONS[item.id] ?? Activity;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleStressorPreset(item.id)}
                  className="text-left p-3.5 rounded-lg bg-zinc-900/70 hover:bg-zinc-800/80 border border-zinc-800 hover:border-red-500/40 transition space-y-1.5 cursor-pointer disabled:opacity-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-semibold text-zinc-100 leading-snug">
                      <Icon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    <span className="text-xs font-mono-tech text-red-400 shrink-0">
                      +{item.bpmDelta}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">{item.description}</p>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCustomStressor} className="pt-4 border-t border-zinc-800/80 space-y-2">
            <label className="block text-xs font-medium text-zinc-400">
              Injetar Imprevisto Personalizado
            </label>
            <div className="flex gap-2">
              <input
                value={customStressor}
                onChange={(e) => setCustomStressor(e.target.value)}
                placeholder="Ex.: DEPLOY EM PRODUÇÃO NA SEXTA ÀS 18H!!!"
                className="flex-1 h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-sm text-zinc-100"
              />
              <button
                type="submit"
                disabled={busy || customStressor.trim().length < 3}
                className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
                Aplicar
              </button>
            </div>
          </form>
        </section>

        {/* Decompression + Biometric Log */}
        <section className="surface-card rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">Protocolos de Descompressão (-BPM)</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Repetir a mesma técnica em sequência reduz a eficácia — varie os protocolos.
            </p>
          </div>

          <div className="divide-y divide-zinc-800/70 rounded-lg border border-zinc-800 overflow-hidden">
            {calms.map((item) => {
              const Icon = PRESET_ICONS[item.id] ?? Activity;
              const repeats = recentCalmLabels.filter((l) => l === item.label).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleCalm(item.id)}
                  className="w-full text-left px-4 py-3.5 bg-zinc-900/40 hover:bg-zinc-800/70 transition flex items-start justify-between gap-3 cursor-pointer disabled:opacity-50"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-semibold text-zinc-100">{item.label}</div>
                      <p className="text-[11px] text-zinc-400">{item.description}</p>
                      {repeats > 0 && (
                        <div className="text-[11px] font-mono-tech text-amber-400">
                          Repetido · eficácia atual {repeats === 1 ? '65%' : '35%'}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="font-mono-tech text-xs font-semibold text-emerald-400 shrink-0">
                    {item.bpmDelta}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
            <div className="text-xs font-semibold text-zinc-300">Histórico Biométrico</div>
            <div className="divide-y divide-zinc-800/60 max-h-[200px] overflow-y-auto">
              {bannerEvents.map((ev) => (
                <div key={ev.id} className="py-2.5 text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-200 truncate">{ev.label}</span>
                    <span
                      className={`font-mono-tech text-[11px] shrink-0 ${
                        ev.bpmDelta > 0
                          ? 'text-red-400'
                          : ev.bpmDelta < 0
                            ? 'text-emerald-400'
                            : 'text-zinc-500'
                      }`}
                    >
                      {ev.bpmDelta > 0 ? `+${ev.bpmDelta}` : ev.bpmDelta} → {ev.resultingBpm} BPM ·{' '}
                      {formatClockTime(ev.createdAt)}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-500">{stripLeadingEmoji(ev.note)}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
