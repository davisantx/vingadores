export type TransportModal =
  | 'WEB_SWING'
  | 'IRON_SUIT'
  | 'QUINJET'
  | 'NYC_SUBWAY'
  | 'LUIS_VAN'
  | 'STRANGE_PORTAL';

export type ThreatType = 'URBANA' | 'TECH' | 'MAGICA' | 'COSMICA';

export type NeighborhoodType = 'MANHATTAN' | 'SUBURBIO' | 'METRO' | 'PONTE';

export type CommitmentCategory =
  | 'PROVA_ESCOLAR'
  | 'FAMILIA'
  | 'FBI_JURIDICO'
  | 'CORPORATIVO'
  | 'BANCO_BUROCRACIA'
  | 'CONDOMINIO';

export type CommitmentStatus =
  | 'AGENDADO'
  | 'EM_CONFLITO'
  | 'CONCLUIDO'
  | 'COBERTO_POR_DUBLE'
  | 'ALIBI_ENVIADO';

export type EmergencySeverity = 'MEDIA' | 'ALTA' | 'OMEGA';

export type ResolutionType = 'ROTA_DIRETA' | 'TROCA_PLANTAO' | 'DUBLE_CIVIL';

export type ProofType = 'NENHUM' | 'ATESTADO_HAPPY' | 'FOTO_TRANSITO' | 'EMAIL_JARVIS';

export type AlibiCategory = 'ESTAGIO' | 'SAUDE' | 'TRANSITO' | 'TRABALHO' | 'FAMILIA';

export interface Hero {
  id: string;
  name: string;
  alias: string;
  role: string;
  avatarEmoji: string;
  colorHex: string;
  exposureLevel: number;
  ankleMonitor: boolean;
  signatureModal: TransportModal;
  specialty: ThreatType;
  motto: string;
}

export interface CivilCommitment {
  id: number;
  heroId: string;
  title: string;
  category: CommitmentCategory;
  location: string;
  startMin: number;
  endMin: number;
  importance: 'MEDIA' | 'ALTA' | 'CRITICA';
  contactId: string | null;
  status: CommitmentStatus;
  resolutionNote: string | null;
}

export interface Emergency {
  id: number;
  title: string;
  description: string;
  threatType: ThreatType;
  location: string;
  neighborhoodType: NeighborhoodType;
  startMin: number;
  endMin: number;
  severity: EmergencySeverity;
  status: 'ATIVA' | 'RESOLVIDA';
  primaryHeroId: string;
  assignedHeroId: string | null;
  resolutionType: ResolutionType | null;
  resolutionSummary: string | null;
  createdAt: string;
}

export interface EmergencyPreset {
  id: string;
  title: string;
  description: string;
  threatType: ThreatType;
  location: string;
  neighborhoodType: NeighborhoodType;
  startMin: number;
  endMin: number;
  severity: EmergencySeverity;
  primaryHeroId: string;
}

export interface ConflictItem {
  emergencyId: number;
  commitmentId: number;
  heroId: string;
  overlapMinutes: number;
  effectiveGapMinutes: number;
  severity: 'COLISAO_DIRETA' | 'SEM_TEMPO_TROCA_TRAJE';
  summary: string;
}

export interface RouteSimulation {
  modal: TransportModal;
  modalLabel: string;
  feasible: boolean;
  blockedReason: string | null;
  travelMinutes: number;
  suitChangeMinutes: number;
  totalMinutesNeeded: number;
  delayMinutes: number;
  exposureDelta: number;
  wongPatienceDelta: number;
  comedyReport: string;
}

export interface SubstituteOption {
  heroId: string;
  heroName: string;
  heroAlias: string;
  avatarEmoji: string;
  available: boolean;
  compatibilityScore: number;
  warning: string | null;
  reason: string;
}

export interface CivilStandInSimulation {
  standInHeroId: string;
  standInAlias: string;
  commitmentTitle: string;
  outcomeLevel: 'IMPECAVEL' | 'CAOS_CONTROLADO' | 'DESASTRE_LENDARIO';
  exposureDelta: number;
  collateralCostBrl: number;
  comedyReport: string;
}

export interface Contact {
  id: string;
  name: string;
  relation: string;
  heroId: string;
  socialCircle: string;
  suspicionThreshold: number;
  avatarEmoji: string;
}

export interface AlibiTemplate {
  id: string;
  title: string;
  category: AlibiCategory;
  claimedLocation: string;
  baseCredibility: number;
  flavorText: string;
  requiresTravel: boolean;
}

export interface AlibiContradiction {
  code: 'SATURACAO' | 'COLISAO_FOFOCA' | 'TORNOZELEIRA' | 'COMPROVANTE_REPETIDO';
  severity: 'ALERTA' | 'CRITICO';
  message: string;
  exposurePenalty: number;
}

export interface AlibiEvaluation {
  credibilityScore: number;
  exposureDelta: number;
  projectedExposure: number;
  willTriggerBugle: boolean;
  verdict: 'APROVADO' | 'SUSPEITO' | 'CONTRADICAO_CRITICA';
  contradictions: AlibiContradiction[];
  summary: string;
  proofBonus: number;
}

export interface AlibiLog {
  id: number;
  heroId: string;
  contactId: string;
  templateId: string;
  proofType: ProofType;
  customNote: string | null;
  credibilityScore: number;
  exposureDelta: number;
  contradictions: AlibiContradiction[];
  verdict: 'APROVADO' | 'SUSPEITO' | 'CONTRADICAO_CRITICA';
  createdAt: string;
}

export interface BugleEdition {
  id: number;
  heroId: string;
  heroName: string;
  heroAlias: string;
  headline: string;
  subheadline: string;
  jamesonQuote: string;
  exposureAtTrigger: number;
  createdAt: string;
}

export interface BannerPresetAction {
  id: string;
  label: string;
  description: string;
  bpmDelta: number;
  category: 'STRESSOR' | 'CALM';
  icon: string;
}

export interface BannerEvent {
  id: number;
  type: 'STRESSOR' | 'CALM' | 'SYSTEM';
  label: string;
  bpmDelta: number;
  resultingBpm: number;
  note: string;
  createdAt: string;
}

export interface BannerState {
  bpm: number;
  status: 'ESTAVEL' | 'TENSAO' | 'CRITICO' | 'CODIGO_VERDE';
  isCodeGreen: boolean;
  wallsBroken: number;
  damageCostBrl: number;
  wongPatience: number;
  updatedAt: string;
}

export interface SteveNotebookItem {
  id: number;
  title: string;
  category: 'CULTURA' | 'TECNOLOGIA' | 'SOBREVIVENCIA';
  completed: boolean;
  steveComment: string;
  createdAt: string;
}

export interface TranslationMatch {
  modern: string;
  vintage1943: string;
}

export interface TranslationResult {
  original: string;
  translated: string;
  matches: TranslationMatch[];
  confusionScore: number;
  watchYourLanguage: boolean;
  steveReaction: string;
}

export interface ActivityFeedItem {
  id: number;
  module: 'LOGISTICA' | 'ALIBI' | 'BANNER' | 'STEVE' | 'SISTEMA';
  severity: 'INFO' | 'WARN' | 'CRITICAL' | 'SUCCESS';
  message: string;
  createdAt: string;
}

export interface DayScore {
  resolvedEmergencies: number;
  totalEmergencies: number;
  activeConflicts: number;
  averageSecrecy: number;
  wallsBroken: number;
  collateralDamageBrl: number;
  bugleEditionsCount: number;
  overallGrade: 'S+' | 'A' | 'B' | 'C' | 'CAOS TOTAL';
}

export interface DashboardSnapshot {
  heroes: Hero[];
  commitments: CivilCommitment[];
  emergencies: Emergency[];
  conflicts: ConflictItem[];
  emergencyPresets: EmergencyPreset[];
  contacts: Contact[];
  alibiTemplates: AlibiTemplate[];
  alibiLogs: AlibiLog[];
  bugleEditions: BugleEdition[];
  banner: BannerState;
  bannerEvents: BannerEvent[];
  bannerPresets: BannerPresetAction[];
  steveNotebook: SteveNotebookItem[];
  activityFeed: ActivityFeedItem[];
  dayScore: DayScore;
}
