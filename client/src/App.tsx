import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AlibiEvaluation,
  BugleEdition,
  DashboardSnapshot,
  EmergencySeverity,
  NeighborhoodType,
  ThreatType,
} from '../../shared/types.ts';
import { api } from './api/client.ts';
import { CodeGreenOverlay } from './components/CodeGreenOverlay.tsx';
import { DailyBugleModal } from './components/DailyBugleModal.tsx';
import { EmergencyModal } from './components/EmergencyModal.tsx';
import { SidebarNav, type TabId } from './components/SidebarNav.tsx';
import { ToastStack, type ToastMessage } from './components/ToastStack.tsx';
import { TopHudBar } from './components/TopHudBar.tsx';
import { stripLeadingEmoji } from './utils/format.ts';
import { hudSound, isSoundEnabled, setSoundEnabled } from './utils/sound.ts';
import { AlibiFactoryView } from './views/AlibiFactoryView.tsx';
import { BannerMonitorView } from './views/BannerMonitorView.tsx';
import { LogisticsView } from './views/LogisticsView.tsx';
import { OverviewView } from './views/OverviewView.tsx';
import { SteveNotebookView } from './views/SteveNotebookView.tsx';

export function App() {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [soundOn, setSoundOn] = useState(isSoundEnabled());
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [activeBugleModal, setActiveBugleModal] = useState<BugleEdition | null>(null);
  const [shaking, setShaking] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toastIdRef = useRef(1);

  const addToast = useCallback((tone: ToastMessage['tone'], title: string, body?: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [
      ...prev.slice(-3),
      { id, tone, title: stripLeadingEmoji(title), body: body ? stripLeadingEmoji(body) : undefined },
    ]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const triggerShake = useCallback(() => {
    setShaking(true);
    window.setTimeout(() => setShaking(false), 500);
  }, []);

  const fetchInitial = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.getDashboard();
      setSnapshot(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Falha ao conectar com a API do Vida Dupla OS.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchInitial();
  }, [fetchInitial]);

  useEffect(() => {
    const active = Boolean(snapshot?.banner.isCodeGreen);
    document.body.classList.toggle('code-green-active', active);
    return () => {
      document.body.classList.remove('code-green-active');
    };
  }, [snapshot?.banner.isCodeGreen]);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) hudSound.click();
  };

  const handleResetDemo = async () => {
    setBusy(true);
    try {
      const res = await api.resetDemo();
      setSnapshot(res.snapshot);
      setActiveBugleModal(null);
      hudSound.success();
      addToast('success', 'Cenário restaurado', 'Banco SQLite reiniciado ao estado inicial.');
    } catch (err) {
      addToast('error', 'Falha ao resetar', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleTriggerPreset = async (presetId: string) => {
    setBusy(true);
    try {
      const res = await api.triggerEmergencyPreset(presetId);
      setSnapshot(res.snapshot);
      setEmergencyModalOpen(false);
      setActiveTab('logistics');
      if (res.triggeredCodeGreen) {
        hudSound.codeGreen();
        triggerShake();
        addToast('error', 'Emergência + Código Verde', 'O alerta elevou Bruce Banner acima de 200 BPM.');
      } else {
        hudSound.emergency();
        addToast(
          'warn',
          'Emergência registrada',
          res.conflictsDetected > 0
            ? `${res.conflictsDetected} colisão(ões) detectada(s) na agenda civil.`
            : 'Adicionada à fila tática.',
        );
      }
    } catch (err) {
      addToast('error', 'Erro ao disparar emergência', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleTriggerCustomEmergency = async (custom: {
    title: string;
    description: string;
    threatType: ThreatType;
    location: string;
    neighborhoodType: NeighborhoodType;
    startMin: number;
    endMin: number;
    severity: EmergencySeverity;
    primaryHeroId: string;
  }) => {
    setBusy(true);
    try {
      const res = await api.triggerCustomEmergency(custom);
      setSnapshot(res.snapshot);
      setEmergencyModalOpen(false);
      setActiveTab('logistics');
      hudSound.emergency();
      addToast(
        'warn',
        'Emergência customizada ativa',
        `${res.conflictsDetected} colisão(ões) encontrada(s) na linha do tempo.`,
      );
    } catch (err) {
      addToast('error', 'Erro ao criar emergência', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleShieldCleanup = async (heroId: string) => {
    setBusy(true);
    try {
      const res = await api.clearHeroExposure(heroId);
      setSnapshot(res.snapshot);
      setActiveBugleModal(null);
      hudSound.success();
      addToast('success', 'Limpeza S.H.I.E.L.D. concluída', `Exposição reduzida para ${res.exposureLevel}%.`);
    } catch (err) {
      addToast('error', 'Falha na limpeza', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleAlibiSubmitted = (
    nextSnap: DashboardSnapshot,
    evaluation: AlibiEvaluation,
    bugleEdition: BugleEdition | null,
  ) => {
    setSnapshot(nextSnap);
    if (bugleEdition) {
      hudSound.bugle();
      triggerShake();
      setActiveBugleModal(bugleEdition);
      addToast('error', 'Identidade exposta', 'O Clarim Diário imprimiu uma Edição Extra.');
    } else if (evaluation.verdict === 'CONTRADICAO_CRITICA') {
      hudSound.emergency();
      addToast('warn', 'Contradição crítica detectada', evaluation.summary);
    } else {
      hudSound.success();
      addToast('success', `Álibi registrado (${evaluation.verdict})`, evaluation.summary);
    }
  };

  const handleBannerUpdated = (
    nextSnap: DashboardSnapshot,
    meta: { triggeredCodeGreen: boolean; recoveredFromCodeGreen: boolean; note: string },
  ) => {
    setSnapshot(nextSnap);
    if (meta.triggeredCodeGreen) {
      hudSound.codeGreen();
      triggerShake();
      addToast('error', 'Protocolo Código Verde ativado', meta.note);
    } else if (meta.recoveredFromCodeGreen) {
      hudSound.calm();
      addToast('success', 'Contenção restabelecida', meta.note);
    } else {
      hudSound.click();
      addToast('info', `Bruce em ${nextSnap.banner.bpm} BPM`, meta.note);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="surface-card rounded-xl p-6 text-center space-y-2 max-w-sm w-full">
          <div className="text-sm font-semibold text-zinc-100">Inicializando Vida Dupla OS</div>
          <div className="text-xs font-mono-tech text-zinc-400">
            Sincronizando SQLite e telemetria operacional...
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !snapshot) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="surface-card rounded-xl p-6 text-center space-y-4 max-w-sm w-full">
          <h1 className="text-sm font-semibold text-red-400">Servidor indisponível</h1>
          <p className="text-xs text-zinc-400">{loadError ?? 'Sem resposta da API local.'}</p>
          <button
            type="button"
            onClick={() => void fetchInitial()}
            className="h-9 px-4 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs cursor-pointer"
          >
            Reconectar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row ${shaking ? 'animate-containment-shake' : ''}`}>
      <SidebarNav
        activeTab={activeTab}
        snapshot={snapshot}
        onSelect={(tab) => {
          hudSound.click();
          setActiveTab(tab);
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <CodeGreenOverlay banner={snapshot.banner} onGoToBanner={() => setActiveTab('banner')} />

        <TopHudBar
          activeTab={activeTab}
          snapshot={snapshot}
          soundOn={soundOn}
          busy={busy}
          onToggleSound={handleToggleSound}
          onOpenEmergencyModal={() => setEmergencyModalOpen(true)}
          onResetDemo={() => void handleResetDemo()}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-5 lg:px-8 py-6 lg:py-8">
          {activeTab === 'overview' && (
            <OverviewView
              snapshot={snapshot}
              busy={busy}
              onNavigate={setActiveTab}
              onShieldCleanup={(id) => void handleShieldCleanup(id)}
              onOpenLatestBugle={() => {
                if (snapshot.bugleEditions[0]) setActiveBugleModal(snapshot.bugleEditions[0]);
              }}
            />
          )}

          {activeTab === 'logistics' && (
            <LogisticsView
              snapshot={snapshot}
              busy={busy}
              onRefreshWithSnapshot={(snap, title, body) => {
                setSnapshot(snap);
                hudSound.success();
                addToast('success', title, body);
              }}
              onError={(msg) => addToast('error', 'Ação bloqueada', msg)}
              onOpenEmergencyModal={() => setEmergencyModalOpen(true)}
            />
          )}

          {activeTab === 'alibis' && (
            <AlibiFactoryView
              snapshot={snapshot}
              busy={busy}
              onAlibiSubmitted={handleAlibiSubmitted}
              onOpenBugle={(ed) => {
                hudSound.bugle();
                setActiveBugleModal(ed);
              }}
              onShieldCleanup={(id) => void handleShieldCleanup(id)}
              onError={(msg) => addToast('error', 'Erro ao registrar álibi', msg)}
            />
          )}

          {activeTab === 'banner' && (
            <BannerMonitorView
              snapshot={snapshot}
              busy={busy}
              onBannerUpdated={handleBannerUpdated}
              onError={(msg) => addToast('error', 'Erro biométrico', msg)}
            />
          )}

          {activeTab === 'steve' && (
            <SteveNotebookView
              snapshot={snapshot}
              busy={busy}
              onRefreshWithSnapshot={(snap, title, body) => {
                setSnapshot(snap);
                hudSound.success();
                addToast('success', title, body);
              }}
              onError={(msg) => addToast('error', 'Erro no arquivo 1943', msg)}
            />
          )}
        </main>
      </div>

      <EmergencyModal
        open={emergencyModalOpen}
        presets={snapshot.emergencyPresets}
        heroes={snapshot.heroes}
        busy={busy}
        onClose={() => setEmergencyModalOpen(false)}
        onTriggerPreset={(id) => void handleTriggerPreset(id)}
        onTriggerCustom={(custom) => void handleTriggerCustomEmergency(custom)}
      />

      <DailyBugleModal
        edition={activeBugleModal}
        busy={busy}
        onClose={() => setActiveBugleModal(null)}
        onShieldCleanup={(id) => void handleShieldCleanup(id)}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
