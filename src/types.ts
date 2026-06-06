export enum Specialization {
  AGRI = "Сельское хозяйство",
  INDUSTRY = "Тяжелая промышленность",
  ENERGY = "Энергетика",
  MILITARY = "ВПК",
  SCIENCE = "Наука",
  CULTURE = "Культура",
  TRADE = "Торговля",
  TRANSPORT = "Транспорт",
  CONSTRUCTION = "Строительство",
  FINANCE = "Финансы",
  IDEOLOGY = "Идеология",
  KGB = "Органы госбезопасности",
  DIPLOMACY = "Дипломатия",
  HEALTH = "Здравоохранение",
  EDUCATION = "Образование",
}

export enum Faction {

  IDEOLOGISTS = "Идеологи",
  REFORMERS = "Реформаторы",
  MIC = "ВПК",
  REGIONS = "Регионы",
}

export enum Archetype {
  TECHNOCRAT = "Технократ (Technocrat)",
  PARTY_ACTIVE = "Партактив (Party Active)",
  GENERALIST = "Универсал (Generalist)",
}

export enum PartyRankId {
  GEN_SEC = "gen_sec",
  FACTION_LEADER = "faction_leader",
  POLITBURO_MEMBER = "politburo_member",
  POLITBURO_CANDIDATE = "politburo_candidate",
  CC_MEMBER = "cc_member",
  CC_CANDIDATE = "cc_candidate",
  ORDINARY_MEMBER = "ordinary_member",
}

export enum AdminRankId {
  CAT_1 = "admin_cat_1", // Moscow/Len/Sverdlovsk Obkom + Big 5 Republics
  CAT_2 = "admin_cat_2", // Other Republic CP Heads
  CAT_3 = "admin_cat_3", // Other Obkom Heads
  CAT_4 = "admin_cat_4", // Raikom Heads
  REPUBLIC_CENTRAL = "republic_central", // Republic CA Heads
  CLERK_RAIKOM = "clerk_raikom",
  CLERK_OBKOM = "clerk_obkom",
  CLERK_REPUBLIC = "clerk_republic",
  CLERK_CENTRAL = "clerk_central",
}

export interface PlayerProfile {
  id: string;
  name: string;
  ethnicity: string;
  age: number;
  faction: Faction;
  archetype: Archetype;
  specialization: Specialization;
  promotionProgress: number; // 0-100
  health: number;
  loyalty: number;
  ambition: number;
  reputation: number;
  scandalRisk: number;
  influence: number;
  partyRank: PartyRankId;
  adminRank: AdminRankId;
  participateInControls: boolean;
  actionCooldowns?: Record<string, number>;
  currentOrgName?: string;
  currentLocationName?: string;
  nomenklatura: string[]; // IDs of friends in power
}

export interface Employee {
  id: string;
  name: string;
  ethnicity: string;
  age: number;
  role: string;
  orgName?: string;
  regionName?: string;
  views: number; // -50 to 50
  skills: {
    military: number;
    intrigue: number;
    diplomacy: number;
    industrial: number;
  };
  rank: AdminRankId;
  specialization: Specialization;
  faction: Faction;
  influence: number;
}

export type AgentGoalType = 
  | 'promotion'
  | 'avoid_demotion'
  | 'increase_influence'
  | 'gain_alliance'
  | 'destroy_rival'
  | 'improve_region'
  | 'gain_resources'
  | 'ideological_purity'
  | 'survival';

export interface AgentGoal {
  type: AgentGoalType;
  targetId?: string;
  priority: number;
  deadlineWeek: number;
  status: 'active' | 'succeeded' | 'failed';
}

export interface AgentAction {
  type: string;
  params: any;
  scheduledWeek: number;
  status: 'pending' | 'executed';
}

export interface AgentDeal {
  id: string;
  fromId: string;
  toId: string;
  offerType: string;
  offerParams: any;
  requestType: string;
  requestParams: any;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
}

export interface AgentActionResult {
  eventForPlayer?: any; // Will use CareerEvent
  eventForAgent?: any;
  success: boolean;
}

export interface AgentNotification {
  id: string;
  agentId: string;
  agentName: string;
  agentPosition: string;
  type: 'request' | 'denunciation' | 'intrigue' | 'promotion' | 'rivalry' | 'info';
  title: string;
  description: string;
  year: number;
  month: number;
  week: number;
  status: 'unread' | 'read';
}

export interface PartyAgent extends CCMember {
  adminRank: AdminRankId;
  partyRank: PartyRankId;
  currentOrg: string;
  currentRegionId: string;
  
  archetype: Archetype;
  specialization: Specialization;
  
  corruption: number;
  
  relationships: Record<string, number>; // id -> -100..100
  
  currentGoal: AgentGoal | null;
  actionQueue: AgentAction[];
  lastActionWeek: number;
  
  politicalCapital: number;
  personalBudget: number;
  
  careerProgress: number; // 0-100
  desiredRank: AdminRankId | null;
}

export interface CCMember {
  id: string;
  name: string;
  ethnicity: string;
  position?: string; // Legacy field, might keep it for compatibility or remove
  partyPosition?: string;
  adminPosition?: string;
  regionName?: string;
  age: number;
  health: number;
  ideology: number;
  loyalty: number;
  ambition: number;
  regionWeight: number;
  faction: Faction;
  influence: number;
  views: {
    political: number; // -100 to 100
    economic: number; // -100 to 100
    social: number; // -100 to 100
    cultural: number; // -100 to 100
  };
  skills: {
    military: number;
    intrigue: number;
    diplomacy: number;
    industrial: number;
  };
}

export interface FactionOpinions {
  economy: number; // -100 (Liberal/Market) to 100 (Hardline/Plan)
  ideology: number; // -100 (Liberal) to 100 (Hardline/Dogmatic)
  foreignPolicy: number; // -100 (Détente) to 100 (Confrontation)
  military: number; // -100 (Disarmament) to 100 (Militarization)
  social: number; // -100 (Consumer focus) to 100 (Heavy Industry focus)
}

export interface FactionData {
  id: Faction;
  name: string;
  opinions: FactionOpinions;
}

export interface CareerTier {
  id: PartyRankId;
  name: string;
  scoreThreshold: number;
  unlockedPerms: string[];
  canLeadCommission: boolean;
  plenumVotePower: number;
  unlocks?: string[];
}

export interface Region {
  id: string;
  name: string;
  type: "republic" | "oblast" | "raikom" | "autonomous";
  parentRepublic: string;
  indWeight: number;
  agriWeight: number;
  polInfluence: number;
  defaultFaction: Faction;
  resources: string[];
  mainRegions?: string[];
  mainFactories?: string[];
}

export interface Resource {
  id: string;
  name: string;
  current: number;
  plan: number;
  unit: string;
  importance: number;
}

export interface RegionalEconomy {
  republicId: string;
  name: string;
  specialization: string;
  income: number;
  expenses: number;
  budget: number;
  industrialOutput: number;
  agriOutput: number;
  planFulfillment: number;
  stability: number;
  oblasts: OblastEconomy[];
  resources: {
    energy: number;
    minerals: number;
    food: number;
    consumer: number;
    military: number;
  };
  statePolicy?: {
    political: number;
    economic: number;
    social: number;
    cultural: number;
  };
}

export interface Committee {
  id: string;
  name: string;
  description: string;
  stats: string[];
  minSkill: number;
  assignedFaction: Faction;
}

export type FactoryType = "heavy" | "light" | "agri" | "energy" | "military" | "chemical" | "electronics" | "extraction";

export interface Factory {
  id: string;
  name: string;
  type: FactoryType;
  specificResource?: string;
  output: number; // Current output
  plan: number;   // Required output
  workers: number;
  efficiency: number;
  condition: number; // 0 to 100
  workerSatisfaction: number; // 0 to 100
  supplyState: number; // 0 to 100
  isUnderConstruction?: boolean;
  constructionProgress?: number; // 0-100
  constructionQuality?: number; // Affects base efficiency when finished
  constructionSpeed?: number; // Percent per week

  // Director mechanics
  director?: {
    name: string;
    faction: Faction;
    competence: number; // 1-10
    loyalty: number; // 0-100
  };
  
  // Advanced mechanics
  hasSocialPackage?: boolean;
  hasEcologyPackage?: boolean;
  shadowProduction?: number; // Level of "left" manufacturing
  isModernizing?: boolean;
  modernizationProgress?: number;

  // New economic mechanics properties
  fmf?: number;
  frp?: number;
  fsk?: number;
  owner?: 'state' | 'private' | 'cooperative';
  nextElectionWeek?: number;
  workersCouncilInfluence?: number;
}

export interface RaionEconomy {
  raionId: string;
  name: string;
  dominantResource: FactoryType;
  factories: Factory[];
  planFulfillment: number;
  budget: number;
  resources: {
    energy: number;
    minerals: number;
    food: number;
    consumer: number;
    military: number;
  };
}

export interface OblastEconomy {
  oblastId: string;
  name: string;
  specialization: string;
  income: number;
  expenses: number;
  budget: number;
  planFulfillment: number;
  stability: number;
  raions: RaionEconomy[];
  resources: {
    energy: number;
    minerals: number;
    food: number;
    consumer: number;
    military: number;
  };
}

export interface ConstructionProject {
  factoryType: FactoryType;
  raionId: string;
  step: number; // 0 to 9
  decisions: Array<{
    title: string;
    description: string;
    choices: Array<{
      text: string;
      qualityMod: number; // modifier for final output
      speedMod: number; // modifier for construction time
      costMod: number; // modifier for initial/running cost
      flags?: string[]; // new modifiers
    }>;
  }>;
  accumulatedQuality: number;
  accumulatedSpeed: number;
  accumulatedCost: number;
  flags: string[];
}

export interface PolitburoAgenda {
  title: string;
  description: string;
  options: string[];
  eventSource?: any; // The original CareerEvent that generated this agenda
}

export interface PolitburoMeetingSimulation {
  opinions: Array<{
    memberId: string;
    speech: string;
    vote: number | null;
  }>;
}

export type LawCategory = "political" | "economic" | "social" | "criminal" | "labor" | "financial" | "administrative";
export type LegislationLevel = "union" | "republic" | "oblast" | "raion";

export interface Law {
  id: string;
  categoryId: LawCategory;
  subCategory?: string;
  groupId?: string;
  level: LegislationLevel;
  regionId?: string;
  title: string;
  description: string;
  isActive: boolean;
  costToEnact: {
    politicalCapital?: number;
    budget?: number;
  };
  requires?: {
    stabilityMin?: number;
    stabilityMax?: number;
    supportMin?: number;
    supportMax?: number;
    ideologyMin?: number;
    ideologyMax?: number;
    securityMin?: number;
    securityMax?: number;
    socialMood?: { group: keyof GameState['socialMood']; minValue?: number; maxValue?: number }[];
    campaigns?: { campaignId: string; minWeeksActive: number }[];
    ideologySliders?: { slider: keyof GameState['ideologyState']; minValue?: number; maxValue?: number }[];
  };
  effectsDescription: string;
  gameMechanicsChanges?: {
    unlocksFeatures?: string[];
    disablesFeatures?: string[];
    globalMultipliers?: Record<string, number>;
  };
  // This could be expanded with specific numerical effects applied on the weekly tick
  effects?: {
    stability?: number;
    support?: number;
    budget?: number;
    ideology?: number;
    security?: number;
    industrial?: number;
    agri?: number;
  };
}

export interface LegislationSystem {
  laws: ReadonlyArray<Law>;
}

export interface GameState {
  year: number;
  month: number;
  week: number; // Added week tracking: 1, 2, 3, 4
  stability: number;
  budget: number;
  support: number;
  security: number;
  ideology: number;
  prestige: number;
  score: number;
  levelIdx: number;
  regionAssignment: string | null;
  logs: string[];
  playerProfile: PlayerProfile | null;
  agents: Record<string, PartyAgent>;
  agentRelationsCache: Record<string, Record<string, number>>;
  pendingAgentDeals: AgentDeal[];
  agentEventQueue: any[]; // Using any for CareerEvent
  agentNotifications: AgentNotification[];
  ccMembers: CCMember[]; // Can consider deprecating this later in favor of agents
  historicalPhase: string;
  corruptionRisk: number;
  planPressure: number;
  committeeAssignments: Record<string, string[]>; // committeeId -> memberIds
  politicalCapital: number;
  kgbAttention: number;
  industrial: number;
  regionalBudget: number;
  quarterlyPlanFulfillment: number;
  resources: {
    energy: number;
    minerals: number;
    food: number;
    consumer: number;
    military: number;
  };
  plenumMonthsCounter: number;
  isRegionalPlenumOpen: boolean;
  petitions: Array<{ id: string; source: string; text: string }>;
  attestationReports: Array<{ quarter: number; year: number; score: number; grade: string; text: string }>;
  recommendations: Array<{ from: string; reason: string; power: number }>;
  attestationPending: boolean;
  currentAttestationStep: "report" | "quiz" | "result" | "none";
  monthlyIncome: number;
  monthlyExpenses: number;
  budgetBreakdown: {
    revenue: {
      turnoverTax: number;
      profitDeductions: number;
      incomeTax: number;
      agriTax: number;
      stateLoans: number;
      socialInsurance: number;
      other: number;
    };
    expenses: {
      economy: number;
      social: number;
      defense: number;
      admin: number;
    };
    distribution: {
      unionIncome: number;
      republicIncome: number;
      localIncome: number;
      unionExpenses: number;
      republicExpenses: number;
      localExpenses: number;
    };
  };
  globalOilPrice: number;
  budgetHistory: Array<{ month: number, year: number, income: number, expenses: number }>;
  regionalEconomies: Record<string, RegionalEconomy>;
  detailedResources?: Record<string, number>;
  detailedResourceGrowth?: Record<string, number>;
  employees: Employee[];
  fiveYearPlan: {
    startYear: number;
    endYear: number;
    goals: {
      energy: number;
      minerals: number;
      food: number;
      consumer: number;
      military: number;
      factories: number; // Construction quota
    };
    progress: {
      energy: number;
      minerals: number;
      food: number;
      consumer: number;
      military: number;
      factories: number;
    };
    regionGoals?: {
      energy: number;
      minerals: number;
      food: number;
      consumer: number;
      military: number;
      factories: number;
    };
    regionProgress?: {
      energy: number;
      minerals: number;
      food: number;
      consumer: number;
      military: number;
      factories: number;
    };
    isCompleted: boolean;
    rewardClaimed: boolean;
  } | null;
  resourceGrowth?: {
    energy: number;
    minerals: number;
    food: number;
    consumer: number;
    military: number;
  };
  regionalResourceGrowth?: {
    energy: number;
    minerals: number;
    food: number;
    consumer: number;
    military: number;
  };
  isCallCenterOpen: boolean;
  activeNegotiation: {
    isOpen: boolean;
    resourceType: "minerals" | "energy" | "food" | "budget" | "falsify_plan";
    amount: number;
    offers: Array<{
      id: string;
      text: string;
      cost: Partial<{ politicalCapital: number; reputation: number; planPromise: number; budget: number; loyalty: number }>;
      effect?: number;
    }>;
  } | null;
  activeConstructionProject: ConstructionProject | null;
  selectedMemberId: string | null;
  attestationQuiz: {
    questions: any[];
    answers: number[];
    isCompleted: boolean;
  };
  attestationReport: {
    planComment: string;
    cadreComment: string;
    ideologyComment: string;
    reflection: string;
  };
  activeCareerEvent: CareerEvent | null;
  triggeredHistoricalEvents: string[];
  factions: Record<string, FactionData>;
  politburoMeetingDetails?: {
    agenda: PolitburoAgenda | null;
    simulation: PolitburoMeetingSimulation | null;
    lastMeetingWeek: number;
    lastMeetingYear: number;
  };
  foreignRelations: {
    comeconSupport: number;
    activeRequests: Array<{
      id: string;
      country: string;
      resource: "energy" | "minerals" | "food" | "military" | "consumer";
      amount: number;
      prestigeReward: number;
      politicalCapitalReward: number;
      expiresInWeeks: number;
      title: string;
      description: string;
    }>;
    internationalPrestige: number;
  };
  legislation: LegislationSystem;
  consumption: ConsumptionState;
  statePolicy?: {
    political: number; // -100 to 100
    economic: number; // -100 to 100
    social: number; // -100 to 100
    cultural: number; // -100 to 100
  };
  activePolitburoPrompt?: {
    title: string;
    description: string;
    agenda: any;
  } | null;
  barterDeals: ActiveBarterDeal[];
  sovNarkhozSystem: {
    active: boolean; // Включена ли система Совнархозов (реформа 1957)
    coordinationCouncilActive: boolean; // ВСНХ СССР (позднее развитие)
    efficiency: number; // Общая эффективность от 0 до 100
    decentralizationLevel: number; // Уровень децентрализации (0 - жесткая министерская система, 100 - распыленные мелкие совнархозы)
    narkhozes: Array<{
      id: string;
      name: string;
      regions: string[]; // IDs of regions/republics
      head: string; // Name of the chairman
      efficiency: number;
      specialization: string;
      localismInfluence: number; // Местничество - ключевая проблема совнархозов
      planFulfillment: number;
    }>;
  };
  ideologyState: {
    censorship: number; // -100 (Freedom) to 100 (Total control)
    avantgarde: number; // -100 (Avant-garde) to 100 (Socrealism)
    internationalism: number; // -100 (World revolution) to 100 (Nationalism)
    atheism: number; // -100 (Militant atheism) to 100 (Religion)
    industrialization: number; // -100 (Heavy Industry) to 100 (Ecology)
  };
  socialMood: {
    workers: number; // -100 to 100
    peasants: number;
    intelligentsia: number;
    youth: number;
    partyNomenklatura: number;
  };
  socialMoodHistory: Array<{
    week: number;
    month: number;
    year: number;
    workers: number;
    peasants: number;
    intelligentsia: number;
    youth: number;
    partyNomenklatura: number;
  }>;
  activeCampaigns: ActiveIdeologicalCampaign[];
  playerIdeology: {
    censorship: number;
    avantgarde: number;
    internationalism: number;
    atheism: number;
    industrialization: number;
  };
  ideologyRating: number;
  ideologySystemEnabled: boolean;
  awards: PlayerAward[];
  pendingProposals: {
    laws: Array<{ lawId: string, proposedBy: string, proposedAtWeek: number, proposedAtMonth: number, proposedAtYear: number, status: 'pending' | 'accepted' | 'rejected' }>;
    campaigns: Array<{ templateId: string, intensity: number, proposedBy: string, proposedAtWeek: number, proposedAtMonth: number, proposedAtYear: number, status: 'pending' | 'accepted' | 'rejected' }>;
  };

  // 15 Economic Mechanics States
  economicMechanics?: {
    planningSystem: 'central' | 'ogas' | 'indicative';
  };
  ogasActive?: boolean;
  ogasEfficiency?: number;
  khozraschetLevel?: 'none' | 'limited' | 'full';
  fullKhozraschetActive?: boolean;
  directorElections?: boolean;
  workersCouncilsActive?: boolean;
  workersCouncilInfluence?: number;
  profitTaxRate?: number;
  turnoverTaxRate?: number;
  priceSystem?: 'free' | 'dual' | 'controlled';
  dualPriceThreshold?: number;
  controlledPrices?: Record<string, number>;
  tradeSystem?: 'free' | 'limited' | 'monopoly';
  freeTradeActive?: boolean;
  exchangeRate?: number;
  goldReserves?: number;
  privateSectorActive?: boolean;
  privateBusinessCount?: number;
  cooperativesActive?: boolean;
  cooperativesCount?: number;
  privatizationActive?: boolean;
  privatizationMethod?: 'voucher' | 'cash' | 'management';
  privatizedCompanies?: string[];
  unemploymentRate?: number;
}

export interface IdeologicalCampaignTemplate {
  id: string;
  name: string;
  target: string;
  scope: 'union' | 'regional';
  durationWeeks: number;
  effectSliders: Array<{ sliderName: keyof GameState['ideologyState'], deltaPerWeek: number }>;
  effectMoods: Array<{ groupName: keyof GameState['socialMood'], deltaPerWeek: number }>;
  costPerWeek: { budget: number; politicalCapital: number };
  prestigePerWeek?: number;
}

export interface ActiveIdeologicalCampaign {
  templateId: string;
  name: string;
  intensity: number;
  weeksRemaining: number;
  weeksActive: number;
}

export interface PlayerAward {
  id: string;
  title: string;
  description: string;
  emoji: string;
  flavorText: string;
  bonusText: string;
  awardedAtWeek: number;
  awardedAtMonth: number;
  awardedAtYear: number;
}

export interface CareerEvent {
  id: string;
  title: string;
  description: string;
  year?: number;
  effects?: {
    score?: number;
    reputation?: number;
    scandalRisk?: number;
    corruptionRisk?: number;
    loyalty?: number;
    support?: number;
    stability?: number;
    politicalCapital?: number;
    budget?: number;
    ideology?: number;
    security?: number;
    prestige?: number;
    industrial?: number;
    planPressure?: number;
    promotionProgress?: number;
    energy?: number;
    minerals?: number;
    food?: number;
    consumer?: number;
    military?: number;
  };
  choices?: CareerEventChoice[];
  historicalContext?: string;
}

export interface ActiveBarterDeal {
  id: string;
  sourceType: 'raion' | 'oblast' | 'republic';
  sourceId: string;
  targetType: 'raion' | 'oblast' | 'republic';
  targetId: string;
  targetName: string;
  offeredResource: string;
  offeredAmount: number;
  requestedResource: string;
  requestedAmount: number;
  turnsLeft: number;
  useTolkach: boolean;
  status: 'negotiating' | 'in_transit' | 'completed' | 'failed';
  failureReason?: string;
}

export interface ConsumptionState {
  populationDeficit: {
    food: number; // percentage 0-100
    consumer: number; // percentage 0-100
    energy: number; // communal energy deficit percentage
  };
  enterpriseDeficit: {
    energy: number; // percentage
    minerals: number; // percentage
    populationEffects: {
      migration: number;
      localProtests: boolean;
      massUnrest: boolean;
    };
  };
  norms: {
    popFood: number;
    popConsumer: number;
    popEnergy: number;
    indEnergy: number;
    indMinerals: number;
  };
  log: Array<{ week: number, month: number, year: number, message: string, type: "population" | "enterprise" | "system", severity: "info" | "warning" | "critical" }>;
}

export interface CareerEventChoice {
  text: string;
  effects: CareerEvent["effects"];
  alignments?: {
    political?: number;
    economic?: number;
    social?: number;
    cultural?: number;
  };
  requires?: {
    politicalCapital?: number;
    budget?: number;
  };
}
