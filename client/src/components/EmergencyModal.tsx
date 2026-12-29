import { useEffect, useState } from 'react';
import { AlertTriangle, Plus, X, Zap } from 'lucide-react';
import type {
  EmergencyPreset,
  EmergencySeverity,
  Hero,
  NeighborhoodType,
  ThreatType,
} from '../../../shared/types.ts';
import { formatMinutes, timeStringToMinutes } from '../utils/format.ts';
import { HeroBadge } from './HeroEmblem.tsx';

interface Props {
  open: boolean;
  presets: EmergencyPreset[];
  heroes: Hero[];
  busy: boolean;
  onClose: () => void;
  onTriggerPreset: (presetId: string) => void;
  onTriggerCustom: (payload: {
    title: string;
    description: string;
    threatType: ThreatType;
    location: string;
    neighborhoodType: NeighborhoodType;
    startMin: number;
    endMin: number;
    severity: EmergencySeverity;
    primaryHeroId: string;
  }) => void;
}

export function EmergencyModal({
  open,
  presets,
  heroes,
  busy,
  onClose,
  onTriggerPreset,
  onTriggerCustom,
}: Props) {
  const [mode, setMode] = useState<'presets' | 'custom'>('presets');
  const [title, setTitle] = useState('Robô Gigante da I.M.A. no Estacionamento');
  const [description, setDescription] = useState(
    'Bloqueou todas as saídas bem na hora do almoço dos Vingadores.',
  );
  const [location, setLocation] = useState('Midtown Manhattan');
  const [threatType, setThreatType] = useState<ThreatType>('TECH');
  const [neighborhoodType, setNeighborhoodType] = useState<NeighborhoodType>('MANHATTAN');
  const [severity, setSeverity] = useState<EmergencySeverity>('ALTA');
  const [primaryHeroId, setPrimaryHeroId] = useState('peter');
  const [startStr, setStartStr] = useState('15:05');
  const [endStr, setEndStr] = useState('15:50');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const startMin = timeStringToMinutes(startStr);
    const endMin = Math.max(startMin + 25, timeStringToMinutes(endStr));
    onTriggerCustom({
      title,
      description,
      threatType,
      location,
      neighborhoodType,
      startMin,
      endMin,
      severity,
      primaryHeroId,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Disparar Alerta de Emergência</h2>
              <p className="text-xs text-zinc-400">
                Selecione um incidente pré-configurado ou cadastre uma crise customizada.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Segmented switcher */}
          <div className="inline-flex p-1 rounded-lg bg-zinc-900 border border-zinc-800">
            <button
              type="button"
              onClick={() => setMode('presets')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                mode === 'presets' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Cenários Prontos ({presets.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('custom')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                mode === 'custom' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Criar Customizada
            </button>
          </div>

          {mode === 'presets' ? (
            <div className="grid sm:grid-cols-2 gap-3">
              {presets.map((preset) => {
                const hero = heroes.find((h) => h.id === preset.primaryHeroId);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={busy}
                    onClick={() => onTriggerPreset(preset.id)}
                    className="text-left p-4 rounded-lg bg-zinc-900/70 hover:bg-zinc-800/80 border border-zinc-800 hover:border-zinc-700 transition flex flex-col justify-between gap-3 cursor-pointer disabled:opacity-50"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[13px] font-semibold text-zinc-100 leading-snug">
                          {preset.title}
                        </span>
                        <span
                          className={`text-[10px] font-mono-tech uppercase px-1.5 py-0.5 rounded shrink-0 ${
                            preset.severity === 'OMEGA'
                              ? 'bg-red-500/15 text-red-300'
                              : preset.severity === 'ALTA'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-zinc-800 text-zinc-300'
                          }`}
                        >
                          {preset.severity}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">{preset.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800/90 text-xs">
                      <span className="flex items-center gap-2 text-zinc-300">
                        {hero && <HeroBadge heroId={hero.id} colorHex={hero.colorHex} size="sm" />}
                        <span>{hero?.alias}</span>
                      </span>
                      <span className="font-mono-tech text-zinc-400">
                        {formatMinutes(preset.startMin)}–{formatMinutes(preset.endMin)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={handleSubmitCustom} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Título da Crise</label>
                  <input
                    required
                    minLength={3}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-sm text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Localização</label>
                  <input
                    required
                    minLength={2}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-sm text-zinc-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Briefing Tático</label>
                <input
                  required
                  minLength={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-sm text-zinc-100"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Herói Alvo</label>
                  <select
                    value={primaryHeroId}
                    onChange={(e) => setPrimaryHeroId(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                  >
                    {heroes.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.alias}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Ameaça</label>
                  <select
                    value={threatType}
                    onChange={(e) => setThreatType(e.target.value as ThreatType)}
                    className="w-full h-9 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                  >
                    <option value="URBANA">Urbana</option>
                    <option value="TECH">Tecnológica</option>
                    <option value="MAGICA">Mágica</option>
                    <option value="COSMICA">Cósmica</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Região</label>
                  <select
                    value={neighborhoodType}
                    onChange={(e) => setNeighborhoodType(e.target.value as NeighborhoodType)}
                    className="w-full h-9 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                  >
                    <option value="MANHATTAN">Manhattan</option>
                    <option value="SUBURBIO">Subúrbio</option>
                    <option value="METRO">Metrô</option>
                    <option value="PONTE">Ponte</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Severidade</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as EmergencySeverity)}
                    className="w-full h-9 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                  >
                    <option value="MEDIA">Média</option>
                    <option value="ALTA">Alta</option>
                    <option value="OMEGA">Ômega</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Início</label>
                  <input
                    type="time"
                    value={startStr}
                    onChange={(e) => setStartStr(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 font-mono-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Término</label>
                  <input
                    type="time"
                    value={endStr}
                    onChange={(e) => setEndStr(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 font-mono-tech"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 px-4 rounded-lg border border-zinc-800 text-xs font-medium text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Disparar Alerta
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
