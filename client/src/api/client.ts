import type {
  AlibiEvaluation,
  BugleEdition,
  CivilStandInSimulation,
  CommitmentCategory,
  DashboardSnapshot,
  EmergencySeverity,
  NeighborhoodType,
  ProofType,
  ResolutionType,
  RouteSimulation,
  SubstituteOption,
  ThreatType,
  TranslationResult,
  TransportModal,
} from '../../../shared/types.ts';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(data.error ?? `Erro HTTP ${response.status}`);
  }
  return data;
}

export const api = {
  getDashboard(): Promise<DashboardSnapshot> {
    return request<DashboardSnapshot>('/api/dashboard');
  },

  resetDemo(): Promise<{ ok: boolean; message: string; snapshot: DashboardSnapshot }> {
    return request('/api/reset', { method: 'POST' });
  },

  createCommitment(payload: {
    heroId: string;
    title: string;
    category: CommitmentCategory;
    location: string;
    startMin: number;
    endMin: number;
    importance: 'MEDIA' | 'ALTA' | 'CRITICA';
    contactId?: string | null;
  }): Promise<{ id: number; snapshot: DashboardSnapshot }> {
    return request('/api/commitments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  triggerEmergencyPreset(presetId: string): Promise<{
    emergencyId: number;
    conflictsDetected: number;
    triggeredCodeGreen: boolean;
    snapshot: DashboardSnapshot;
  }> {
    return request('/api/emergencies/trigger', {
      method: 'POST',
      body: JSON.stringify({ presetId }),
    });
  },

  triggerCustomEmergency(custom: {
    title: string;
    description: string;
    threatType: ThreatType;
    location: string;
    neighborhoodType: NeighborhoodType;
    startMin: number;
    endMin: number;
    severity: EmergencySeverity;
    primaryHeroId: string;
  }): Promise<{
    emergencyId: number;
    conflictsDetected: number;
    triggeredCodeGreen: boolean;
    snapshot: DashboardSnapshot;
  }> {
    return request('/api/emergencies/trigger', {
      method: 'POST',
      body: JSON.stringify({ custom }),
    });
  },

  simulateConflict(payload: {
    emergencyId: number;
    commitmentId?: number | null;
    strategy: ResolutionType;
    modal?: TransportModal;
    standInHeroId?: string;
  }): Promise<{
    strategy: ResolutionType;
    route?: RouteSimulation;
    substitutes?: SubstituteOption[];
    standIn?: CivilStandInSimulation;
  }> {
    return request('/api/conflicts/simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  resolveConflict(payload: {
    emergencyId: number;
    commitmentId?: number | null;
    strategy: ResolutionType;
    modal?: TransportModal;
    substituteHeroId?: string;
    standInHeroId?: string;
  }): Promise<{
    ok: boolean;
    summary: string;
    comedyReport: string;
    snapshot: DashboardSnapshot;
  }> {
    return request('/api/conflicts/resolve', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  previewAlibi(payload: {
    heroId: string;
    contactId: string;
    templateId: string;
    proofType: ProofType;
  }): Promise<AlibiEvaluation> {
    return request('/api/alibis/preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  submitAlibi(payload: {
    heroId: string;
    contactId: string;
    templateId: string;
    proofType: ProofType;
    customNote?: string;
    commitmentId?: number | null;
  }): Promise<{
    logId: number;
    evaluation: AlibiEvaluation;
    bugleEdition: BugleEdition | null;
    snapshot: DashboardSnapshot;
  }> {
    return request('/api/alibis', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  clearHeroExposure(heroId: string): Promise<{
    ok: boolean;
    exposureLevel: number;
    snapshot: DashboardSnapshot;
  }> {
    return request(`/api/alibis/clear-exposure/${encodeURIComponent(heroId)}`, {
      method: 'POST',
    });
  },

  triggerBannerStressor(payload: { presetId: string } | { customText: string }): Promise<{
    result: {
      appliedDelta: number;
      triggeredCodeGreen: boolean;
      recoveredFromCodeGreen: boolean;
      damageAddedBrl: number;
      note: string;
    };
    snapshot: DashboardSnapshot;
  }> {
    return request('/api/banner/stressor', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  triggerBannerCalm(presetId: string): Promise<{
    result: {
      appliedDelta: number;
      triggeredCodeGreen: boolean;
      recoveredFromCodeGreen: boolean;
      note: string;
    };
    snapshot: DashboardSnapshot;
  }> {
    return request('/api/banner/calm', {
      method: 'POST',
      body: JSON.stringify({ presetId }),
    });
  },

  translate1943(text: string): Promise<TranslationResult> {
    return request('/api/steve/translate', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  },

  addNotebookItem(payload: {
    title: string;
    category: 'CULTURA' | 'TECNOLOGIA' | 'SOBREVIVENCIA';
  }): Promise<{ id: number; snapshot: DashboardSnapshot }> {
    return request('/api/steve/notebook', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  toggleNotebookItem(id: number): Promise<{ ok: boolean; completed: boolean; snapshot: DashboardSnapshot }> {
    return request(`/api/steve/notebook/${id}/toggle`, {
      method: 'PATCH',
    });
  },
};
