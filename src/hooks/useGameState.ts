import { useState, useCallback, useEffect } from "react";
import { 
  GameState, 
  PlayerProfile, 
  Faction, 
  CCMember, 
  Archetype, 
  RegionalEconomy, 
  Factory, 
  FactoryType,
  OblastEconomy, 
  PartyRankId, 
  AdminRankId, 
  Specialization, 
  Employee, 
  CareerEvent, 
  RaionEconomy, 
  FactionData,
  ActiveBarterDeal,
  PlayerAward,
  PartyAgent,
  AgentNotification
} from "../types";
import { PARTY_TIERS, ADMIN_TIERS, REGIONS, HISTORICAL_PHASES, COMMITTEES, ETHNICITIES } from "../constants";
import { RESOURCES } from "../resources";
import { generateRealisticName } from "../nameGenerator";
import { historicalEvents } from "../events/historical";
import { QUESTIONS } from "../data/attestationQuestions";
import { INITIAL_UNION_LAWS } from "../data/laws";
import { updateAgent, getPendingActions, executeAction } from "../utils/agentLogic";

import { IDEOLOGICAL_CAMPAIGNS } from "../data/ideologicalCampaigns";
import { IdeologicalCampaignTemplate } from "../types";

const FACTORY_NAMES = [
  "Завод им. Орджоникидзе", "Машиностроительный гигант им. Калинина", "Химкомбинат «Свет»",
  "Металлургический завод «Искра»", "Оборонный завод №402", "Комбинат «Мирный»",
  "Тракторный завод", "Электростанция им. Ленина", "Текстильная фабрика",
  "Мясокомбинат №1", "Горно-обогатительный узел", "Приборостроительный завод"
];

const CONSTRUCTION_DECISIONS = [
  {
    title: "Выбор подрядчика",
    description: "Нам нужно выбрать СМУ для начала работ. Местное СМУ перегружено, но надежно.",
    choices: [
      { text: "Местное СМУ (Надежно)", qualityMod: 1.1, speedMod: 1.0, costMod: 1.0 },
      { text: "Привлечь ударную бригаду (Быстро)", qualityMod: 0.9, speedMod: 1.3, costMod: 1.2 },
      { text: "Стройбат (Дешево)", qualityMod: 0.7, speedMod: 1.0, costMod: 0.6 }
    ]
  },
  {
    title: "Фундамент и грунты",
    description: "Обнаружены подземные воды. Нужно решить, углублять ли дренаж.",
    choices: [
      { text: "Полный дренаж (Качество)", qualityMod: 1.2, speedMod: 0.8, costMod: 1.2 },
      { text: "Укрепление бетоном (Баланс)", qualityMod: 1.0, speedMod: 1.0, costMod: 1.0 },
      { text: "Строить так (Риск)", qualityMod: 0.6, speedMod: 1.2, costMod: 0.7 }
    ]
  },
  {
      title: "Снабжение стройматериалами",
      description: "Кирпичный завод не справляется. Можно 'выбить' лимиты через Москву или использовать заменители.",
      choices: [
          { text: "Выбить лимиты (ПК)", qualityMod: 1.1, speedMod: 1.1, costMod: 1.2 },
          { text: "Использовать шлакоблоки", qualityMod: 0.8, speedMod: 1.2, costMod: 0.8 },
          { text: "Ждать поставок", qualityMod: 1.0, speedMod: 0.7, costMod: 1.0 }
      ]
  },
  {
      title: "Оснащение станками",
      description: "Закупка оборудования. Отечественные или 'трофейные' модернизированные?",
      choices: [
          { text: "Отечественный стандарт", qualityMod: 1.0, speedMod: 1.0, costMod: 1.0 },
          { text: "Импортное (дорого)", qualityMod: 1.4, speedMod: 0.9, costMod: 1.8 },
          { text: "Сборное из старого", qualityMod: 0.7, speedMod: 1.3, costMod: 0.5 }
      ]
  },
  {
      title: "Жилье для рабочих и инфраструктура",
      description: "Определяем масштаб соц. обеспечения будущего предприятия.",
      choices: [
          { text: "Полноценный ППО, детсады, очистные", qualityMod: 1.1, speedMod: 0.8, costMod: 1.5, flags: ["social", "eco"] },
          { text: "Базовые бараки и поликлиника", qualityMod: 1.0, speedMod: 1.0, costMod: 1.1, flags: ["social"] },
          { text: "Только производственные цеха", qualityMod: 0.9, speedMod: 1.2, costMod: 0.8 }
      ]
  },
  {
      title: "График работ",
      description: "Приближается годовщина Революции. Нужно ли ускоряться?",
      choices: [
          { text: "Ударная вахта (Штурмовщина)", qualityMod: 0.7, speedMod: 1.6, costMod: 1.3 },
          { text: "Плановый темп", qualityMod: 1.1, speedMod: 1.0, costMod: 1.0 }
      ]
  },
  {
      title: "Инспекция технадзора",
      description: "Инспектор нашел нарушения. Договориться или исправлять?",
      choices: [
          { text: "Исправить (Долго)", qualityMod: 1.3, speedMod: 0.6, costMod: 1.4 },
          { text: "Договориться (ПК)", qualityMod: 0.9, speedMod: 1.1, costMod: 1.1 },
          { text: "Прижать авторитетом", qualityMod: 0.8, speedMod: 1.0, costMod: 0.9 }
      ]
  },
  {
      title: "Система вентиляции",
      description: "Важный элемент для химического/тяжелого производства.",
      choices: [
          { text: "Современная система", qualityMod: 1.2, speedMod: 0.9, costMod: 1.3 },
          { text: "Типовая вытяжка", qualityMod: 1.0, speedMod: 1.0, costMod: 1.0 },
          { text: "Упростить", qualityMod: 0.7, speedMod: 1.2, costMod: 0.7 }
      ]
  },
  {
      title: "Энергоподстанция",
      description: "Мощности не хватает. Тянуть новую ЛЭП?",
      choices: [
          { text: "Новая ЛЭП (Надежно)", qualityMod: 1.2, speedMod: 0.7, costMod: 1.5 },
          { text: "Подключить к существующей", qualityMod: 0.9, speedMod: 1.2, costMod: 0.8 }
      ]
  },
  {
      title: "Праздничный пуск",
      description: "Завод почти готов. Давать ленточку сейчас или через месяц после тестов?",
      choices: [
          { text: "Рапорт о пуске (Сейчас)", qualityMod: 0.8, speedMod: 1.2, costMod: 1.0 },
          { text: "Тщательные тесты", qualityMod: 1.3, speedMod: 0.8, costMod: 1.1 }
      ]
  }
];

const FACTORY_TYPES: FactoryType[] = ["heavy", "light", "agri", "energy", "military", "chemical", "electronics", "extraction"];

function generateFactories(specialization: string, regionResources: string[], republicId: string): Factory[] {
  const factories: Factory[] = [];
  
  // Resource to FactoryType mapping
  const resourceToType: Record<string, FactoryType> = {
    steel: "heavy", machinery: "heavy",
    electricity: "energy",
    extraction: "extraction", coal: "extraction", oil: "extraction", gas: "extraction", copper: "extraction", aluminum: "extraction", gold: "extraction", uranium: "extraction",
    agri: "agri", grain: "agri", cotton: "agri", meat: "agri", fish: "agri",
    chemical: "chemical",
    electronics: "electronics",
    textiles: "light"
  };

  FACTORY_TYPES.forEach((type) => {
    // Check if this type matches any specialized resources of the REGION
    const isSpecialized = regionResources.some(res => resourceToType[res] === type);
    
    let basePlan = 0;
    if (isSpecialized) {
      basePlan = 35 + Math.floor(Math.random() * 46); // 35-80
    } else {
      basePlan = 25 + Math.floor(Math.random() * 6); // 25-30
    }
    
    // Additionally boost based on text specialization if it matches
    if (specialization.includes("Сельское") && type === "agri") basePlan = Math.max(basePlan, 20 + Math.floor(Math.random() * 41));
    else if (specialization.includes("Энергетика") && type === "energy") basePlan = Math.max(basePlan, 20 + Math.floor(Math.random() * 41));
    
    // REPUBLIC SPECIFIC MULTIPLIERS (Historical Context)
    let multiplier = 1.0;
    
    if (republicId === "rsfsr") {
      if (type === "energy") multiplier = 1.3;
      if (type === "extraction") multiplier = 1.5;
      if (type === "agri") multiplier = 3.0;
      if (type === "light" || type === "electronics") multiplier = 1.1; // Reduced to ~1100
      if (type === "military") multiplier = 0.6; // Reduced to achieve ~700 output
    } else if (republicId === "ua_ssr") {
      if (type === "extraction") multiplier = 4.0; // Coal
      if (type === "heavy") multiplier = 3.5;      // Steel, Iron, Machinery
      if (type === "agri") multiplier = 6.0;       // Wheat, Meat, Milk (Ukraine was the breadbasket)
      if (type === "energy") multiplier = 4.0;     
      if (type === "military") multiplier = 1.5;   // Ukraine produced 1/3 of USSR MIC
      if (type === "light" || type === "electronics") multiplier = 3.0;
    } else if (republicId === "az_ssr") {
      if (type === "extraction") multiplier = 7.0; // Oil
      if (type === "heavy") multiplier = 2.5;      // Aluminum/Steel
      if (type === "energy") multiplier = 2.0;
    } else if (republicId === "kz_ssr") {
      if (type === "extraction") multiplier = 5.0; // Oil, Coal, Minerals
      if (type === "agri") multiplier = 4.5;       // Virgin Lands, Meat
      if (type === "heavy") multiplier = 3.0;      // Non-ferrous metallurgy
    } else if (republicId === "tm_ssr") {
      if (type === "extraction") multiplier = 10.0; // Gas
      if (type === "agri") multiplier = 4.0;       // Cotton
      if (type === "energy") multiplier = 8.0;
    } else if (republicId === "by_ssr") {
      if (type === "light" || type === "electronics") multiplier = 5.0;
      if (type === "agri") multiplier = 2.0;
      if (type === "extraction") multiplier = 1.5;
    } else if (republicId === "uz_ssr") {
      if (type === "agri") multiplier = 5.0;       // Cotton
      if (type === "extraction") multiplier = 4.0; // Copper, Gold, Gas, Oil
      if (type === "heavy") multiplier = 2.5;      // Steel/Iron
    } else if (republicId === "ge_ssr") {
      if (type === "agri") multiplier = 4.0;
      if (type === "heavy") multiplier = 2.5;
      if (type === "energy") multiplier = 3.0;
    } else if (republicId === "lt_ssr") {
      if (type === "light" || type === "electronics") multiplier = 10.0;
      if (type === "agri") multiplier = 3.0;
    } else if (republicId === "md_ssr") {
      if (type === "agri") multiplier = 5.0;
    } else if (republicId === "lv_ssr") {
      if (type === "light" || type === "electronics") multiplier = 10.0;
      if (type === "heavy") multiplier = 3.5;
    } else if (republicId === "kg_ssr") {
      if (type === "energy") multiplier = 5.0;
      if (type === "extraction") multiplier = 3.5;
      if (type === "agri") multiplier = 3.5;
    } else if (republicId === "tj_ssr") {
      if (type === "extraction") multiplier = 5.0; // Aluminum part of extraction in this mapping
      if (type === "agri") multiplier = 5.0;       // Cotton, Fruits
    } else if (republicId === "am_ssr") {
      if (type === "extraction") multiplier = 3.5;
      if (type === "agri") multiplier = 2.5;
    } else if (republicId === "ee_ssr") {
      if (type === "light" || type === "electronics") multiplier = 10.0;
    }

    basePlan *= multiplier;

    const workerSatisfaction = 70 + Math.floor(Math.random() * 20);
    const condition = 70 + Math.floor(Math.random() * 20);
    const supplyState = 70 + Math.floor(Math.random() * 20);
    const efficiency = (workerSatisfaction + condition + supplyState) / 300;

    const matchingRegionResources = regionResources.filter(res => resourceToType[res] === type);
    let specificResource = "machinery";
    if (matchingRegionResources.length > 0) {
      specificResource = matchingRegionResources[Math.floor(Math.random() * matchingRegionResources.length)];
    } else {
      const typeKeys = Object.keys(resourceToType).filter(k => resourceToType[k] === type);
      if (typeKeys.length > 0) {
        specificResource = typeKeys[Math.floor(Math.random() * typeKeys.length)];
      } else {
        if(type==="military") specificResource = ["trucks_military", "military_tech"][Math.floor(Math.random() * 2)];
        else if (type==="electronics") specificResource = "machine_tools";
        else specificResource = "machinery";
      }
    }

    const factionsForAssignment: any[] = ["IDEOLOGISTS", "REFORMERS", "MIC", "REGIONS"];
    const factionIndex = Math.floor(Math.random() * 4);

    factories.push({
      id: `FACT_${Math.random().toString(36).substr(2, 9)}`,
      name: FACTORY_NAMES[Math.floor(Math.random() * FACTORY_NAMES.length)],
      type,
      specificResource,
      output: basePlan * efficiency,
      plan: basePlan,
      workers: 1000 + Math.floor(Math.random() * 3000) * multiplier, 
      efficiency,
      workerSatisfaction,
      condition,
      supplyState,
      director: {
        name: `Директор ${Math.random().toString(36).substring(2, 6)}`, // Simplified name, will be realistically populated elsewhere or assumed
        faction: factionsForAssignment[factionIndex],
        competence: 3 + Math.floor(Math.random() * 8),
        loyalty: 30 + Math.floor(Math.random() * 70),
      },
      hasSocialPackage: Math.random() > 0.5,
      hasEcologyPackage: Math.random() > 0.7,
      shadowProduction: Math.floor(Math.random() * 15),
    });
  });
  
  return factories;
}

const RAION_SUFFIXES = ["ский р-н", "ий р-н", "овский р-н", "инский р-н"];
const RAION_PREFIXES = ["Ленин", "Киров", "Октябрь", "Совет", "Централь", "Первомай", "Пролетар", "Дзержин"];

function generateRaions(regionId: string, oblastName: string, specialization: string, republicId: string): RaionEconomy[] {
  const region = REGIONS[regionId];
  const raions: RaionEconomy[] = [];
  const resources = region?.resources || [];
  
  // User Request: 3-5 districts per region
  const raionCount = 3 + Math.floor(Math.random() * 3); 
  
  for (let i = 0; i < raionCount; i++) {
    const raionName = `${RAION_PREFIXES[Math.floor(Math.random() * RAION_PREFIXES.length)]}${RAION_SUFFIXES[Math.floor(Math.random() * RAION_SUFFIXES.length)]}`;
    
    // User Request: Ensure minimum 1 factory in every district
    const factories = generateFactories(specialization, resources, republicId);
    if (factories.length === 0) {
      factories.push({
        id: `FACT_EMERGENCY_${Math.random().toString(36).substr(2, 5)}`,
        name: "Комбинат 'Мирный'",
        type: "heavy",
        specificResource: "machinery",
        output: 50,
        plan: 50,
        workers: 1000,
        efficiency: 0.8,
        workerSatisfaction: 70,
        condition: 75,
        supplyState: 80,
        director: {
          name: "Иванов И.И.",
          faction: "REFORMERS" as any,
          competence: 5,
          loyalty: 50,
        },
        hasSocialPackage: true,
        hasEcologyPackage: false,
        shadowProduction: 0,
      });
    }

    raions.push({
      raionId: `RAI_${Math.random().toString(36).substr(2, 9)}`,
      name: raionName,
      dominantResource: "heavy", // simplified initialization
      factories: factories,
      planFulfillment: 100,
      budget: 500 + Math.random() * 500,
      resources: { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 }
    });
  }
  return raions;
}

// Helper for resource mapping in production loop
const resourceToType: Record<string, FactoryType> = {
  steel: "heavy", machinery: "heavy", machine_tools: "heavy", vehicles_civil: "heavy", transport_capacity: "heavy",
  electricity: "energy",
  extraction: "extraction", coal: "extraction", oil: "extraction", gas: "extraction", copper: "extraction", aluminum: "extraction", gold: "extraction", uranium: "extraction", timber: "extraction", shale_oil: "extraction",
  agri: "agri", grain: "agri", cotton: "agri", meat: "agri", fish: "agri", sugar: "agri",
  chemical: "chemical", chemicals: "chemical", rubber: "chemical",
  electronics: "electronics",
  textiles: "light"
};


const INITIAL_STATE: GameState = {
  selectedMemberId: null,
  year: 1960,
  month: 1,
  week: 1,
  stability: 75.0,
  budget: 125000000.0, // 125 billion rubles in thousands
  support: 65.0,
  security: 65.0,
  ideology: 70.0,
  prestige: 60.0,
  score: 0,
  levelIdx: 0,
  regionAssignment: null,
  logs: ["Система инициализирована. Добро пожаловать, товарищ."],
  playerProfile: null,
  agents: {},
  agentRelationsCache: {},
  pendingAgentDeals: [],
  agentEventQueue: [],
  agentNotifications: [],
  ccMembers: [],
  historicalPhase: "thaw",
  corruptionRisk: 0,
  statePolicy: {
    political: 20, // centralization
    economic: 30,  // command economics
    social: 10,   // slightly conservative
    cultural: 40,  // moderate censorship
  },
  planPressure: 0.88,
  committeeAssignments: {},
  politicalCapital: 100.0,
  kgbAttention: 8.0,
  industrial: 50.0,
  quarterlyPlanFulfillment: 92.5,
  resources: {
    energy: 1000,
    minerals: 1000,
    food: 1000,
    consumer: 1000,
    military: 1000,
  },
  resourceGrowth: {
    energy: 0,
    minerals: 0,
    food: 0,
    consumer: 0,
    military: 0,
  },
  regionalResourceGrowth: {
    energy: 0,
    minerals: 0,
    food: 0,
    consumer: 0,
    military: 0,
  },
  regionalBudget: 5.0, // 5 million rubles
  isCallCenterOpen: false,
  activeNegotiation: null,
  plenumMonthsCounter: 0,
  isRegionalPlenumOpen: false,
  activeConstructionProject: null,
  activePolitburoPrompt: null,
  triggeredHistoricalEvents: [],
  petitions: [],
  attestationPending: false,
  currentAttestationStep: "none",
  attestationQuiz: { questions: [], answers: [], isCompleted: false },
  attestationReport: { planComment: "", cadreComment: "", ideologyComment: "", reflection: "" },
  attestationReports: [],
  recommendations: [],
  activeCareerEvent: null,
  politburoMeetingDetails: {
    agenda: null,
    simulation: null,
    lastMeetingWeek: 0,
    lastMeetingYear: 0,
  },
  foreignRelations: {
    comeconSupport: 50,
    activeRequests: [],
    internationalPrestige: 50,
  },
  legislation: {
    laws: INITIAL_UNION_LAWS,
  },
  monthlyIncome: 0.15, // 150k
  monthlyExpenses: 0.12, // 120k
  budgetBreakdown: {
    revenue: { turnoverTax: 0.05, profitDeductions: 0.04, incomeTax: 0.02, agriTax: 0.01, stateLoans: 0.01, socialInsurance: 0.01, other: 0.01 },
    expenses: { economy: 0.04, social: 0.04, defense: 0.03, admin: 0.01 },
    distribution: { unionIncome: 0.1, republicIncome: 0.03, localIncome: 0.02, unionExpenses: 0.08, republicExpenses: 0.03, localExpenses: 0.01 }
  },
  globalOilPrice: 24.5,
  budgetHistory: [],
  regionalEconomies: {
    "rsfsr": { republicId: "rsfsr", name: "РСФСР", specialization: "Тяжелая пром. и Энергетика", income: 2.5, expenses: 2.2, industrialOutput: 70, agriOutput: 40, planFulfillment: 98.5, stability: 80, oblasts: [], resources: { energy: 1500, minerals: 1200, food: 2000, consumer: 800, military: 500 }, budget: 45.0 },
    "ua_ssr": { republicId: "ua_ssr", name: "Украинская ССР", specialization: "Сельское хозяйство и Машиностроение", income: 1.2, expenses: 1.1, industrialOutput: 55, agriOutput: 85, planFulfillment: 99.2, stability: 75, oblasts: [], resources: { energy: 800, minerals: 900, food: 3500, consumer: 1200, military: 300 }, budget: 18.0 },
    "by_ssr": { republicId: "by_ssr", name: "Белорусская ССР", specialization: "Машиностроение и Животноводство", income: 0.6, expenses: 0.58, industrialOutput: 50, agriOutput: 65, planFulfillment: 100.5, stability: 85, oblasts: [], resources: { energy: 300, minerals: 200, food: 1500, consumer: 900, military: 100 }, budget: 9.0 },
    "uz_ssr": { republicId: "uz_ssr", name: "Узбекская ССР", specialization: "Хлопководство и Золото", income: 0.4, expenses: 0.38, industrialOutput: 30, agriOutput: 90, planFulfillment: 97.0, stability: 70, oblasts: [], resources: { energy: 200, minerals: 100, food: 800, consumer: 400, military: 50 }, budget: 5.0 },
    "kz_ssr": { republicId: "kz_ssr", name: "Казахская ССР", specialization: "Целина и Цветная металлургия", income: 0.5, expenses: 0.48, industrialOutput: 45, agriOutput: 80, planFulfillment: 96.5, stability: 72, oblasts: [], resources: { energy: 400, minerals: 1500, food: 2200, consumer: 500, military: 150 }, budget: 7.5 },
    "ge_ssr": { republicId: "ge_ssr", name: "Грузинская ССР", specialization: "Пищепром и Курорты", income: 0.25, expenses: 0.23, industrialOutput: 25, agriOutput: 60, planFulfillment: 98.0, stability: 68, oblasts: [], resources: { energy: 150, minerals: 50, food: 1200, consumer: 600, military: 20 }, budget: 3.5 },
    "az_ssr": { republicId: "az_ssr", name: "Азербайджанская ССР", specialization: "Нефтехимия и Энергетика", income: 0.35, expenses: 0.33, industrialOutput: 60, agriOutput: 45, planFulfillment: 99.0, stability: 74, oblasts: [], resources: { energy: 1200, minerals: 50, food: 600, consumer: 300, military: 40 }, budget: 4.0 },
    "lt_ssr": { republicId: "lt_ssr", name: "Литовская ССР", specialization: "Электроника и Мясомолочка", income: 0.2, expenses: 0.18, industrialOutput: 35, agriOutput: 55, planFulfillment: 101.2, stability: 82, oblasts: [], resources: { energy: 100, minerals: 20, food: 1000, consumer: 700, military: 10 }, budget: 3.0 },
    "md_ssr": { republicId: "md_ssr", name: "Молдавская ССР", specialization: "Виноделие и Садоводство", income: 0.18, expenses: 0.17, industrialOutput: 15, agriOutput: 95, planFulfillment: 100.0, stability: 78, oblasts: [], resources: { energy: 50, minerals: 10, food: 1400, consumer: 400, military: 5 }, budget: 2.5 },
    "lv_ssr": { republicId: "lv_ssr", name: "Латвийская ССР", specialization: "Приборостроение и Порты", income: 0.22, expenses: 0.21, industrialOutput: 40, agriOutput: 45, planFulfillment: 100.8, stability: 81, oblasts: [], resources: { energy: 120, minerals: 30, food: 950, consumer: 750, military: 15 }, budget: 3.0 },
    "kg_ssr": { republicId: "kg_ssr", name: "Киргизская ССР", specialization: "Животноводство и Горнодобыча", income: 0.12, expenses: 0.11, industrialOutput: 20, agriOutput: 70, planFulfillment: 97.5, stability: 72, oblasts: [], resources: { energy: 180, minerals: 400, food: 700, consumer: 250, military: 30 }, budget: 2.0 },
    "tj_ssr": { republicId: "tj_ssr", name: "Таджикская ССР", specialization: "Алюминий и Хлопок", income: 0.11, expenses: 0.1, industrialOutput: 25, agriOutput: 75, planFulfillment: 96.8, stability: 70, oblasts: [], resources: { energy: 250, minerals: 50, food: 600, consumer: 200, military: 10 }, budget: 2.0 },
    "am_ssr": { republicId: "am_ssr", name: "Армянская ССР", specialization: "Приборостроение и Химия", income: 0.15, expenses: 0.14, industrialOutput: 35, agriOutput: 35, planFulfillment: 99.5, stability: 76, oblasts: [], resources: { energy: 140, minerals: 80, food: 400, consumer: 500, military: 25 }, budget: 2.5 },
    "tm_ssr": { republicId: "tm_ssr", name: "Туркменская ССР", specialization: "Газодобыча и Ковры", income: 0.16, expenses: 0.15, industrialOutput: 45, agriOutput: 60, planFulfillment: 98.2, stability: 71, oblasts: [], resources: { energy: 1100, minerals: 20, food: 500, consumer: 300, military: 10 }, budget: 2.5 },
    "ee_ssr": { republicId: "ee_ssr", name: "Эстонская ССР", specialization: "Сланцы и Высокие технологии", income: 0.18, expenses: 0.17, industrialOutput: 42, agriOutput: 40, planFulfillment: 102.0, stability: 84, oblasts: [], resources: { energy: 280, minerals: 50, food: 600, consumer: 800, military: 20 }, budget: 3.0 },
  },
  detailedResources: Object.keys(RESOURCES).reduce((acc, key) => { acc[key] = RESOURCES[key].current; return acc; }, {} as Record<string, number>),
  detailedResourceGrowth: Object.keys(RESOURCES).reduce((acc, key) => { acc[key] = 0; return acc; }, {} as Record<string, number>),
  fiveYearPlan: null,
  sovNarkhozSystem: {
    active: false,
    coordinationCouncilActive: false,
    efficiency: 50,
    decentralizationLevel: 0,
    narkhozes: []
  },
  barterDeals: [],
  awards: [],
  ideologyState: {
    censorship: 0,
    avantgarde: 0,
    internationalism: 0,
    atheism: 0,
    industrialization: 0,
  },
  socialMood: {
    workers: 0,
    peasants: 0,
    intelligentsia: 0,
    youth: 0,
    partyNomenklatura: 0,
  },
  socialMoodHistory: [],
  activeCampaigns: [],
  playerIdeology: {
    censorship: 0,
    avantgarde: 0,
    internationalism: 0,
    atheism: 0,
    industrialization: 0,
  },
  ideologyRating: 50,
  ideologySystemEnabled: true,
  pendingProposals: {
    laws: [],
    campaigns: [],
  },
  employees: [],
  factions: {},
  consumption: {
    populationDeficit: { food: 0, consumer: 0, energy: 0 },
    enterpriseDeficit: { energy: 0, minerals: 0, populationEffects: { migration: 0, localProtests: false, massUnrest: false } },
    norms: { popFood: 0, popConsumer: 0, popEnergy: 0, indEnergy: 0, indMinerals: 0 },
    log: []
  },
  // 15 Economic Mechanics defaults
  economicMechanics: {
    planningSystem: 'central'
  },
  ogasActive: false,
  ogasEfficiency: 0,
  khozraschetLevel: 'none',
  fullKhozraschetActive: false,
  directorElections: false,
  workersCouncilsActive: false,
  workersCouncilInfluence: 0,
  profitTaxRate: 0,
  turnoverTaxRate: 25,
  priceSystem: 'controlled',
  dualPriceThreshold: 50,
  controlledPrices: {
    energy: 1.0,
    minerals: 1.0,
    food: 1.0,
    consumer: 1.0,
    military: 1.0
  },
  tradeSystem: 'monopoly',
  freeTradeActive: false,
  exchangeRate: 0.64,
  goldReserves: 500.0,
  privateSectorActive: false,
  privateBusinessCount: 0,
  cooperativesActive: false,
  cooperativesCount: 0,
  privatizationActive: false,
  privatizationMethod: 'voucher',
  privatizedCompanies: [],
  unemploymentRate: 0.0
};

function pricemodForCalculation(state: GameState, fType: string, output: number): number {
  if (state.priceSystem === 'controlled') {
    return state.controlledPrices?.[fType] || 1.0;
  }
  if (state.priceSystem === 'dual') {
    // If dual, index of the price is slightly higher than 1.0 due to marketplace sale of surplus
    return 1.25;
  }
  if (state.priceSystem === 'free') {
    return 1.45; // Prices float freely in response to deregulation
  }
  return 1.0;
}

function syncEconomicMechanics(state: GameState): GameState {
  const laws = state.legislation?.laws || [];

  // 1. Planning System
  let planningSystem: 'central' | 'ogas' | 'indicative' = 'central';
  if (laws.some(l => l.isActive && (l.id === 'econ_ind_c' || l.id === 'econ_telecom_ogas'))) {
    planningSystem = 'ogas';
  } else if (laws.some(l => l.isActive && (l.id === 'econ_planning_indicative' || l.id === 'econ_ind_b'))) {
    planningSystem = 'indicative';
  }
  const ogasActive = (planningSystem === 'ogas');

  // 2. Khozraschet Level
  let khozraschetLevel: 'none' | 'limited' | 'full' = 'none';
  if (laws.some(l => l.isActive && l.id === 'econ_kho_c')) {
    khozraschetLevel = 'full';
  } else if (laws.some(l => l.isActive && l.id === 'econ_kho_b')) {
    khozraschetLevel = 'limited';
  }
  const fullKhozraschetActive = (khozraschetLevel === 'full');

  // 3. Director Elections
  const directorElections = fullKhozraschetActive;

  // 4. Workers Councils Active
  const workersCouncilsActive = laws.some(l => l.isActive && l.id === 'econ_lab_b');

  // 5. Tax Rates
  const isTaxReformed = laws.some(l => l.isActive && l.id === 'econ_tax_b');
  const profitTaxRate = isTaxReformed ? 35 : 0;
  const turnoverTaxRate = isTaxReformed ? 10 : 25;

  // 6. Price System
  let priceSystem: 'free' | 'dual' | 'controlled' = 'controlled';
  if (laws.some(l => l.isActive && l.id === 'econ_pri_c')) {
    priceSystem = 'free';
  } else if (laws.some(l => l.isActive && l.id === 'econ_pri_b')) {
    priceSystem = 'dual';
  }

  // 7. Trade System
  let tradeSystem: 'free' | 'limited' | 'monopoly' = 'monopoly';
  if (laws.some(l => l.isActive && (l.id === 'econ_trd_c' || l.id === 'econ_foreign_capitalist'))) {
    tradeSystem = 'free';
  } else if (laws.some(l => l.isActive && (l.id === 'econ_trd_b' || l.id === 'econ_foreign_comecon'))) {
    tradeSystem = 'limited';
  }
  const freeTradeActive = (tradeSystem === 'free');

  // 8. Ownership Systems
  const privateSectorActive = laws.some(l => l.isActive && l.id === 'econ_own_c');
  const cooperativesActive = laws.some(l => l.isActive && (l.id === 'econ_own_b' || l.id === 'econ_own_c'));
  const privatizationActive = laws.some(l => l.isActive && l.id === 'econ_own_c');

  return {
    ...state,
    economicMechanics: {
      planningSystem
    },
    ogasActive,
    ogasEfficiency: ogasActive ? (state.ogasEfficiency || 20) : 0,
    khozraschetLevel,
    fullKhozraschetActive,
    directorElections,
    workersCouncilsActive,
    workersCouncilInfluence: workersCouncilsActive ? (state.workersCouncilInfluence || 50) : 0,
    profitTaxRate,
    turnoverTaxRate,
    priceSystem,
    tradeSystem,
    freeTradeActive,
    privateSectorActive,
    cooperativesActive,
    privatizationActive,
    privateBusinessCount: privateSectorActive ? (state.privateBusinessCount || 10) : 0,
    cooperativesCount: cooperativesActive ? (state.cooperativesCount || 30) : 0
  };
}

function generateRealisticBotSkill(): number {
  const roll = Math.random();
  if (roll < 0.05) return Math.floor(Math.random() * 3) + 8; // 8-10 (5%)
  if (roll < 0.3) return Math.floor(Math.random() * 4) + 4;  // 4-7 (25%)
  return Math.floor(Math.random() * 3) + 1; // 1-3 (70%)
}

function calculateInfluence(member: { partyPosition?: string; adminPosition?: string; skills: { intrigue: number; diplomacy: number }; age: number }): number {
  let baseInfluence = 50;
  const pPos = member.partyPosition || "";
  const aPos = member.adminPosition || "";

  if (pPos.includes("Генеральный Секретарь")) {
    baseInfluence = 560 + Math.floor(Math.random() * 90); 
  } else if (pPos.includes("Член Политбюро")) {
    baseInfluence = 350 + Math.floor(Math.random() * 151); 
  } else if (pPos.includes("Кандидат в члены Политбюро")) {
    baseInfluence = 250 + Math.floor(Math.random() * 101); 
  } else if (pPos.includes("Секретарь ЦК КПСС")) {
    baseInfluence = 200 + Math.floor(Math.random() * 51); 
  } else if (pPos.includes("Завотделом ЦК") || pPos.includes("Зав. отделом ЦК")) {
    baseInfluence = 150 + Math.floor(Math.random() * 51); 
  } else if (pPos.includes("Член ЦК")) {
    baseInfluence = 80 + Math.floor(Math.random() * 19); 
  } else if (aPos.includes("Первый секретарь ЦК КП")) {
    // CC of Republic level
    baseInfluence = 75 + Math.floor(Math.random() * 26); // 75-100
  } else if (aPos.includes("Первый секретарь Обкома")) {
    baseInfluence = 50 + Math.floor(Math.random() * 26); // 50-75
  } else if (aPos.includes("Сотрудник ЦА")) {
    baseInfluence = 75 + Math.floor(Math.random() * 26); // 75-100
  } else if (aPos.includes("Райкома")) {
    baseInfluence = 25 + Math.floor(Math.random() * 26); // 25-50
  } else {
    baseInfluence = 15 + Math.floor(Math.random() * 20); 
  }

  // Bonus for significant administrative positions if not already capped by logic above
  if (aPos.includes("Министр")) baseInfluence += 30;

  return baseInfluence + (member.skills.intrigue + member.skills.diplomacy) + Math.floor(member.age / 20);
}

function generateCCMember(id: string, faction?: Faction, forcedPartyPos?: string, forcedAdminPos?: string): PartyAgent {
  const factions = Object.values(Faction);
  
  let selectedFaction = faction;
  if (!selectedFaction) {
    // Balanced distribution: roughly 25% each
    const roll = Math.random();
    if (roll < 0.25) selectedFaction = Faction.IDEOLOGISTS;
    else if (roll < 0.50) selectedFaction = Faction.REFORMERS;
    else if (roll < 0.75) selectedFaction = Faction.MIC;
    else selectedFaction = Faction.REGIONS;
  }

  const eth = ETHNICITIES[Math.floor(Math.random() * ETHNICITIES.length)].id;
  const age = Math.floor(Math.random() * 40) + 38;
  const skills = {
    military: generateRealisticBotSkill(),
    intrigue: generateRealisticBotSkill(),
    diplomacy: generateRealisticBotSkill(),
    industrial: generateRealisticBotSkill(),
  };

  const partyPos = forcedPartyPos || "Член ЦК КПСС";
  const adminPos = forcedAdminPos || "Партийный работник";

  let influence = calculateInfluence({ partyPosition: partyPos, adminPosition: adminPos, skills, age });

  return {
    id: `CC_${id}`,
    name: generateRealisticName(eth),
    ethnicity: eth,
    partyPosition: partyPos,
    adminPosition: adminPos,
    position: partyPos, // Keep for legacy
    age,
    health: Math.floor(Math.random() * 60) + 40,
    ideology: Math.floor(Math.random() * 100) - 50,
    loyalty: Math.floor(Math.random() * 73) + (selectedFaction === Faction.IDEOLOGISTS ? 40 : 25),
    ambition: Math.floor(Math.random() * 85) + 10,
    regionWeight: Math.floor(Math.random() * 85) + 15,
    faction: selectedFaction,
    influence,
    views: {
      political: Math.floor(Math.random() * 201) - 100,
      economic: Math.floor(Math.random() * 201) - 100,
      social: Math.floor(Math.random() * 201) - 100,
      cultural: Math.floor(Math.random() * 201) - 100,
    },
    skills,
    // PartyAgent extensions
    adminRank: AdminRankId.CAT_3, // dummy for now
    partyRank: PartyRankId.CC_MEMBER, // dummy
    currentOrg: "Организация",
    currentRegionId: "rsfsr",
    archetype: Archetype.PARTY_ACTIVE,
    specialization: Specialization.CULTURE,
    corruption: Math.floor(Math.random() * 50),
    relationships: {},
    currentGoal: null,
    actionQueue: [],
    lastActionWeek: 1960 * 52 - Math.floor(Math.random() * 8), // staggered start
    politicalCapital: Math.floor(Math.random() * 50),
    personalBudget: Math.floor(Math.random() * 5000),
    careerProgress: Math.floor(Math.random() * 80),
    desiredRank: null,
  };
}

function generateEmployee(id: string, rank: AdminRankId, regionEthnicity?: string, faction?: Faction): Employee {
  const isNational = Math.random() < 0.8;
  const eth = (isNational && regionEthnicity) ? regionEthnicity : ETHNICITIES[Math.floor(Math.random() * ETHNICITIES.length)].id;
  const fractions = Object.values(Faction);
  const selectedFaction = faction || fractions[Math.floor(Math.random() * fractions.length)];
  
  // Random specialization
  const specializations = Object.values(Specialization);
  const specialization = specializations[Math.floor(Math.random() * specializations.length)];
  const age = Math.floor(Math.random() * 30) + 25;
  const skills = {
    military: generateRealisticBotSkill(),
    intrigue: generateRealisticBotSkill(),
    diplomacy: generateRealisticBotSkill(),
    industrial: generateRealisticBotSkill(),
  };

  return {
    id: `EMP_${id}`,
    name: generateRealisticName(eth),
    ethnicity: eth,
    specialization,
    age,
    role: "Партийный работник",
    views: Math.floor(Math.random() * 100) - 50,
    skills,
    rank,
    faction: selectedFaction,
    influence: calculateInfluence({ partyPosition: "Инструктор", adminPosition: rank, skills, age }),
  };
}


export function useGameState() {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem("ussr_sim_state");
    if (!saved) return INITIAL_STATE;
    const parsed = JSON.parse(saved);
    
    // Update laws logically: keep updated static data but retain user's isActive status
    const mergedLaws = INITIAL_UNION_LAWS.map(law => {
        const savedLaw = parsed.legislation?.laws?.find((l: any) => l.id === law.id);
        return savedLaw ? { ...law, isActive: savedLaw.isActive } : law;
    });

    const legislation = {
        ...(parsed.legislation || INITIAL_STATE.legislation),
        laws: mergedLaws
    };

    // Ensure all required fields exist by merging with initial state
    return syncEconomicMechanics({ ...INITIAL_STATE, ...parsed, legislation });
  });

  useEffect(() => {
    localStorage.setItem("ussr_sim_state", JSON.stringify(state));
  }, [state]);

  const togglePartyControlParticipation = useCallback(() => {
    setState(prev => ({
      ...prev,
      playerProfile: prev.playerProfile ? {
        ...prev.playerProfile,
        participateInControls: !prev.playerProfile.participateInControls
      } : null
    }));
  }, []);

  const requestBudget = useCallback(() => {
    setState(prev => {
        if (!prev.playerProfile || prev.politicalCapital < 25) {
            return { ...prev, logs: [`❌ Недостаточно Политического капитала (нужно 25) для запроса субвенции.`, ...prev.logs] };
        }
        
        let targetRegionName = "Центр";
        let budgetIncrease = Math.floor(2000 + Math.random() * 3000);
        let updatedRegionalEconomies = { ...prev.regionalEconomies };
        let found = false;

        if (prev.regionAssignment) {
           Object.keys(updatedRegionalEconomies).forEach(repId => {
              if (repId === prev.regionAssignment) {
                 updatedRegionalEconomies[repId].budget += budgetIncrease;
                 targetRegionName = updatedRegionalEconomies[repId].name;
                 found = true;
              } else {
                 updatedRegionalEconomies[repId].oblasts.forEach(obl => {
                    if (obl.oblastId === prev.regionAssignment) {
                       obl.budget += budgetIncrease;
                       targetRegionName = obl.name;
                       found = true;
                    } else {
                       obl.raions.forEach(rai => {
                          if (rai.raionId === prev.regionAssignment) {
                             rai.budget += budgetIncrease;
                             targetRegionName = rai.name;
                             found = true;
                          }
                       })
                    }
                 })
              }
           });
        }

        if (!found) {
           return { ...prev, politicalCapital: prev.politicalCapital - 25, budget: prev.budget + budgetIncrease, logs: [`💰 Вы запросили финансирование. Бюджет увеличен на ${budgetIncrease} млн. руб.`, ...prev.logs] };
        }

        return {
           ...prev,
           regionalEconomies: updatedRegionalEconomies,
           politicalCapital: prev.politicalCapital - 25,
           logs: [`💰 Вы успешно пролоббировали субвенцию из Центра. Бюджет "${targetRegionName}" пополнен на ${budgetIncrease} млн. руб.`, ...prev.logs]
        };
    });
  }, []);

  const constructFactory = useCallback((type: Factory["type"]) => {
    setState(prev => {
      let costBudget = 0.5; // 0.5M
      let costMinerals = 150;
      let costEnergy = 50;
      
      switch(type) {
        case "military": costBudget = 4.0; costMinerals = 400; costEnergy = 100; break;
        case "heavy": costBudget = 3.0; costMinerals = 300; costEnergy = 80; break;
        case "light": costBudget = 1.5; costMinerals = 150; costEnergy = 40; break;
        case "agri": costBudget = 0.8; costMinerals = 80; costEnergy = 30; break;
        case "extraction": costBudget = 2.0; costMinerals = 400; costEnergy = 60; break;
        case "energy": costBudget = 2.5; costMinerals = 600; costEnergy = 0; break;
        case "chemical": costBudget = 1.8; costMinerals = 350; costEnergy = 70; break;
        case "electronics": costBudget = 2.2; costMinerals = 200; costEnergy = 50; break;
      }
      
      const newEconomies = JSON.parse(JSON.stringify(prev.regionalEconomies));
      let foundRaionId = "";
      let targetName = "";
      
      // Check if we have resources in the current region
      Object.keys(newEconomies).forEach(repId => {
        const rep = newEconomies[repId];
        rep.oblasts.forEach((obl: any) => {
          if (obl.oblastId === prev.regionAssignment) {
            if (obl.budget >= costBudget && obl.resources.minerals >= costMinerals && obl.resources.energy >= costEnergy) {
               foundRaionId = obl.raions[0]?.raionId;
               targetName = obl.name;
            }
          }
          obl.raions.forEach((rai: any) => {
             if (rai.raionId === prev.regionAssignment) {
                if (rai.budget >= costBudget && rai.resources.minerals >= costMinerals && rai.resources.energy >= costEnergy) {
                   foundRaionId = rai.raionId;
                   targetName = rai.name;
                }
             }
          });
        });
      });

      if (!foundRaionId) {
        return { ...prev, logs: [`❌ Недостаточно средств или ресурсов в бюджете региона для строительства завода.`, ...prev.logs] };
      }

      return {
        ...prev,
        activeConstructionProject: {
          factoryType: type,
          raionId: foundRaionId,
          step: 0,
          decisions: CONSTRUCTION_DECISIONS,
          accumulatedQuality: 1.0,
          accumulatedSpeed: 1.0,
          accumulatedCost: 1.0
        },
        logs: [`🏗️ В "${targetName}" начинается планирование строительства нового предприятия!`, ...prev.logs]
      };
    });
  }, []);

  const resolveConstructionDecision = useCallback((choiceIndex: number) => {
    setState(prev => {
        if (!prev.activeConstructionProject) return prev;
        const project = prev.activeConstructionProject;
        const currentStep = project.decisions[project.step];
        const choice = currentStep.choices[choiceIndex];

        const newStep = project.step + 1;
        const isFinished = newStep >= project.decisions.length;

        const choiceFlags = choice.flags || [];
        const newFlags = [...(project.flags || []), ...choiceFlags];

        const updatedProject = {
            ...project,
            step: newStep,
            accumulatedQuality: project.accumulatedQuality * choice.qualityMod,
            accumulatedSpeed: project.accumulatedSpeed * choice.speedMod,
            accumulatedCost: project.accumulatedCost * choice.costMod,
            flags: newFlags
        };

        if (!isFinished) {
            return { ...prev, activeConstructionProject: updatedProject };
        }

        // Finalize construction start
        const newEconomies = JSON.parse(JSON.stringify(prev.regionalEconomies));
        let targetName = "";
        
        let baseCostB = 300, baseCostM = 300, baseCostE = 80;
        switch(project.factoryType) {
          case "military": baseCostB = 4000; baseCostM = 400; baseCostE = 100; break;
          case "heavy": baseCostB = 3000; baseCostM = 300; baseCostE = 80; break;
          case "light": baseCostB = 1500; baseCostM = 150; baseCostE = 40; break;
          case "agri": baseCostB = 800; baseCostM = 80; baseCostE = 30; break;
          case "extraction": baseCostB = 2000; baseCostM = 400; baseCostE = 60; break;
          case "energy": baseCostB = 2500; baseCostM = 600; baseCostE = 0; break;
          case "chemical": baseCostB = 1800; baseCostM = 350; baseCostE = 70; break;
          case "electronics": baseCostB = 2200; baseCostM = 200; baseCostE = 50; break;
        }

        const costBudget = baseCostB * updatedProject.accumulatedCost;
        const costMinerals = baseCostM * updatedProject.accumulatedCost;
        const costEnergy = baseCostE * updatedProject.accumulatedCost;

        Object.keys(newEconomies).forEach(repId => {
            newEconomies[repId].oblasts.forEach((obl: any) => {
                obl.raions.forEach((rai: any) => {
                    if (rai.raionId === project.raionId) {
                        rai.factories.push({
                            id: `FACT_${Math.random().toString(36).substr(2, 9)}`,
                            name: `Новостройка (${project.factoryType})`,
                            type: project.factoryType,
                            output: 0,
                            plan: 100,
                            workers: 0,
                            efficiency: 0.1,
                            workerSatisfaction: 50,
                            condition: 100,
                            supplyState: 100,
                            isUnderConstruction: true,
                            constructionProgress: 0,
                            constructionQuality: updatedProject.accumulatedQuality,
                            constructionSpeed: 5 * updatedProject.accumulatedSpeed, // Base 5% per week,
                            hasSocialPackage: updatedProject.flags.includes("social"),
                            hasEcologyPackage: updatedProject.flags.includes("eco"),
                            shadowProduction: 0,
                            director: {
                              name: `Директор ${Math.random().toString(36).substring(2, 6)}`,
                              faction: ["IDEOLOGISTS", "REFORMERS", "MIC", "REGIONS"][Math.floor(Math.random() * 4)] as any,
                              competence: 5,
                              loyalty: 50
                            }
                        });
                        // Deduct resources from parent
                        if (obl.raions.includes(rai)) {
                            obl.budget -= costBudget;
                            if (obl.resources) {
                                obl.resources.minerals -= costMinerals;
                                obl.resources.energy -= costEnergy;
                            }
                        }
                        
                        // Deduct from Raion too
                        rai.budget -= costBudget;
                        if (rai.resources) {
                            rai.resources.minerals -= costMinerals;
                            rai.resources.energy -= costEnergy;
                        }
                        targetName = rai.name;
                    }
                });
            });
        });

        return {
            ...prev,
            regionalEconomies: newEconomies,
            activeConstructionProject: null,
            logs: [`🏢 Проект строительства завода в "${targetName}" утвержден. Начаты работы!`, ...prev.logs]
        };
    });
  }, []);

  const performCareerAction = useCallback((vertical: 'party' | 'admin', action: string) => {
      setState(prev => {
          if(!prev.playerProfile) return prev;
          
          let costCapital = 0;
          let costLoyalty = 0;
          let cooldownLength = 12; // 12 weeks cooldown by default

          if(vertical === 'party') {
              if(action === 'strengthen_ties') { costCapital = 15; }
              else if(action === 'promote_activist') { costCapital = 30; }
              else if(action === 'informal_climb') { costLoyalty = 5; cooldownLength = 24; }
          } else {
              if(action === 'report_to_center') { costCapital = 10; }
              else if(action === 'lobby_interests') { costCapital = 25; }
              else if(action === 'shadow_influence') { costCapital = -15; cooldownLength = 24; } // Gains capital, loses reputation
          }

          if (prev.politicalCapital < costCapital || prev.playerProfile.loyalty < costLoyalty) {
              return { ...prev, logs: [`❌ Недостаточно ресурсов для действия.`, ...prev.logs] };
          }

          const currentWeekTimestamp = prev.year * 52 + prev.month * 4 + prev.week;
          const cooldowns = prev.playerProfile.actionCooldowns || {};
          const lastUsed = cooldowns[action] || 0;
          if (currentWeekTimestamp < lastUsed + cooldownLength) {
             return { ...prev, logs: [`⏳ Это действие пока недоступно. Нужно подождать ${lastUsed + cooldownLength - currentWeekTimestamp} нед.`, ...prev.logs] };
          }

          let newProfile = {...prev.playerProfile};
          let newPoliticalCapital = prev.politicalCapital - costCapital;
          newProfile.loyalty -= costLoyalty;
          
          if(vertical === 'party') {
              if(action === 'strengthen_ties') { newProfile.reputation += 5; newProfile.promotionProgress += 5; }
              else if(action === 'promote_activist') { newProfile.reputation += 10; newProfile.promotionProgress += 10; }
              else if(action === 'informal_climb') { newProfile.reputation += 15; newProfile.promotionProgress += 15; }
          } else {
              if(action === 'report_to_center') { newProfile.reputation += 5; newProfile.promotionProgress += 5; }
              else if(action === 'lobby_interests') { newProfile.reputation += 10; newProfile.promotionProgress += 10; }
              else if(action === 'shadow_influence') { newProfile.reputation -= 10; newProfile.promotionProgress += 15; }
          }
          newProfile.actionCooldowns = { ...cooldowns, [action]: currentWeekTimestamp };

          newProfile.reputation = Math.max(0, Math.min(100, newProfile.reputation));
          
          if (newProfile.promotionProgress >= 100) {
              newProfile.promotionProgress = 0;
              let nextRank = newProfile.adminRank;
              if (nextRank === AdminRankId.CLERK_RAIKOM) nextRank = AdminRankId.CAT_4;
              else if (nextRank === AdminRankId.CAT_4) nextRank = AdminRankId.CLERK_OBKOM;
              else if (nextRank === AdminRankId.CLERK_OBKOM) nextRank = AdminRankId.CAT_3;
              else if (nextRank === AdminRankId.CAT_3) nextRank = AdminRankId.CLERK_REPUBLIC;
              else if (nextRank === AdminRankId.CLERK_REPUBLIC) nextRank = AdminRankId.CAT_2;
              else if (nextRank === AdminRankId.CAT_2) nextRank = AdminRankId.CLERK_CENTRAL;
              else if (nextRank === AdminRankId.CLERK_CENTRAL) nextRank = AdminRankId.CAT_1;
              
              if (nextRank !== newProfile.adminRank) {
                  const specializedValues = Object.values(Specialization);
                  const newSpec = specializedValues[Math.floor(Math.random() * specializedValues.length)];
                  newProfile.adminRank = nextRank;
                  newProfile.specialization = newSpec;

                  // Dynamic Org Assignment
                  const playerReg = REGIONS[prev.regionAssignment || "rsfsr_msk"];
                  const republicHeadsMap: Record<string, string> = {
                      "ua_ssr": "КП Украины", "by_ssr": "КП Белоруссии", "uz_ssr": "КП Узбекистана", 
                      "kz_ssr": "КП Казахстана", "ge_ssr": "КП Грузии", "az_ssr": "КП Азербайджана",
                      "lt_ssr": "КП Литвы", "md_ssr": "КП Молдавии", "lv_ssr": "КП Латвии",
                      "kg_ssr": "КП Киргизии", "tj_ssr": "КП Таджикистана", "am_ssr": "КП Армении",
                      "tm_ssr": "КП Туркмении", "ee_ssr": "КП Эстонии"
                  };

                  if (nextRank === AdminRankId.CAT_1 || nextRank === AdminRankId.CLERK_CENTRAL) {
                      newProfile.currentOrgName = "Центральный Аппарат (ЦК КПСС)";
                      newProfile.currentLocationName = "Москва, Старая площадь";
                  } else if (nextRank === AdminRankId.CAT_2 || nextRank === AdminRankId.CLERK_REPUBLIC) {
                      const repName = republicHeadsMap[playerReg.parentRepublic] || "Компартии";
                      newProfile.currentOrgName = `ЦА ${repName}`;
                      newProfile.currentLocationName = `${repName}`;
                  } else if (nextRank === AdminRankId.CAT_3 || nextRank === AdminRankId.CLERK_OBKOM) {
                      newProfile.currentOrgName = `Обком (${playerReg.name})`;
                      newProfile.currentLocationName = playerReg.name;
                  } else {
                      newProfile.currentOrgName = `Райком (${playerReg.name})`;
                      newProfile.currentLocationName = `${playerReg.name}`;
                  }
                  
                  return {
                      ...prev,
                      playerProfile: newProfile,
                      politicalCapital: newPoliticalCapital,
                      activeCareerEvent: {
                          id: `PROMOTION_${Date.now()}`,
                          title: "🎖 Повышение по службе!",
                          description: `Партия оценила ваши усилия. Вы переведены на должность ${ADMIN_TIERS.find(t=>t.id===nextRank)?.name || nextRank}. Теперь ваша сфера деятельности: ${newSpec}.`,
                          historicalContext: "Номенклатурная система предполагала частую смену сферы деятельности для воспитания лояльных универсалов («бросить на сельское хозяйство»).",
                          effects: { score: 500, politicalCapital: 10 }
                      },
                      logs: ["🎖 ВЫ ПОВЫШЕНЫ ПО СЛУЖБЕ!", ...prev.logs]
                  };
              }
          }
          
          return {
              ...prev,
              playerProfile: newProfile,
              politicalCapital: newPoliticalCapital
          };
      });
  }, []);

  const createCharacter = useCallback((profile: Omit<PlayerProfile, "health" | "loyalty" | "ambition" | "reputation" | "scandalRisk" | "nomenklatura" | "partyRank" | "adminRank" | "participateInControls" | "promotionProgress">, regionId: string, specialization: Specialization, skills: any) => {
    
    // Always start at lowest ranks as requested (reverting role choice)
    const initialAdminRole = AdminRankId.CLERK_RAIKOM as AdminRankId;
    const initialPartyRole = PartyRankId.ORDINARY_MEMBER;
    
    // Generate Faction Data
    const factionData: Record<string, FactionData> = {
      [Faction.IDEOLOGISTS]: {
        id: Faction.IDEOLOGISTS,
        name: "Идеологи",
        opinions: { economy: 80, ideology: 100, foreignPolicy: 90, military: 40, social: 70 }
      },
      [Faction.REFORMERS]: {
        id: Faction.REFORMERS,
        name: "Реформаторы",
        opinions: { economy: -80, ideology: -70, foreignPolicy: -90, military: -60, social: -80 }
      },
      [Faction.MIC]: {
        id: Faction.MIC,
        name: "ВПК",
        opinions: { economy: 50, ideology: 30, foreignPolicy: 80, military: 100, social: 90 }
      },
      [Faction.REGIONS]: {
        id: Faction.REGIONS,
        name: "Регионы",
        opinions: { economy: -30, ideology: -10, foreignPolicy: 0, military: -20, social: -50 }
      }
    };
    
    const fullProfile: PlayerProfile = {
      ...profile,
      specialization,
      promotionProgress: 0,
      health: 95,
      loyalty: 75,
      ambition: 80,
      reputation: 65,
      scandalRisk: 0.05,
      partyRank: initialPartyRole,
      adminRank: initialAdminRole,
      participateInControls: true,
      nomenklatura: [],
    };

    // Generate initial CC members
    const initialCC: CCMember[] = [];
    initialCC.push({
      ...generateCCMember("000", Faction.IDEOLOGISTS, "Генеральный Секретарь ЦК КПСС", "Председатель Президиума ВС СССР"),
      regionName: "Центральный Аппарат"
    });

    const republicHeadsMap: Record<string, string> = {
        "ua_ssr": "КП Украины", "by_ssr": "КП Белоруссии", "uz_ssr": "КП Узбекистана", 
        "kz_ssr": "КП Казахстана", "ge_ssr": "КП Грузии", "az_ssr": "КП Азербайджана",
        "lt_ssr": "КП Литвы", "md_ssr": "КП Молдавии", "lv_ssr": "КП Латвии",
        "kg_ssr": "КП Киргизии", "tj_ssr": "КП Таджикистана", "am_ssr": "КП Армении",
        "tm_ssr": "КП Туркмении", "ee_ssr": "КП Эстонии"
    };

    const republics = Object.keys(republicHeadsMap);

    // Politburo Members (usually ~10-15 people)
    for(let i = 1; i <= 12; i++) {
        const partyPos = "Член Политбюро ЦК КПСС";
        // Some are also heads of republics or ministers
        let adminPos = "Секретарь ЦК КПСС";
        if (i <= 3) {
            const repId = republics[i-1];
            adminPos = `Первый секретарь ЦК ${republicHeadsMap[repId]}`;
        } else if (i <= 6) {
            adminPos = "Министр СССР";
        }
        
        initialCC.push({
            ...generateCCMember(String(i).padStart(3, "0"), undefined, partyPos, adminPos),
            regionName: i <= 3 ? republics[i-1] : "Центральный Аппарат"
        });
    }

    // Politburo Candidates
    for(let i = 13; i <= 20; i++) {
        const partyPos = "Кандидат в члены Политбюро ЦК КПСС";
        initialCC.push({
            ...generateCCMember(String(i).padStart(3, "0"), undefined, partyPos, "Секретарь ЦК КПСС"),
            regionName: "Центральный Аппарат"
        });
    }

    // Secretaries and others
    for(let i = 21; i <= 50; i++) {
        const partyPos = i <= 30 ? "Секретарь ЦК КПСС" : "Член ЦК КПСС";
        const adminPos = i <= 25 ? "Заведующий отделом ЦК" : "Первый секретарь Обкома";
        initialCC.push({
            ...generateCCMember(String(i).padStart(3, "0"), undefined, partyPos, adminPos),
            regionName: i > 25 ? "Провинция" : "Центральный Аппарат"
        });
    }
    
    // Add player to CC internally
    const playerMember: CCMember = {
      ...generateCCMember("PLAYER", profile.faction),
      id: profile.id,
      name: profile.name,
      ethnicity: profile.ethnicity,
      age: profile.age,
      skills: skills,
      influence: calculateInfluence({ partyPosition: "Кандидат", adminPosition: initialAdminRole, skills, age: profile.age }),
      position: "Новоизбранный член Аппарата",
      regionName: "Центральный Аппарат"
    };
    initialCC.push(playerMember);

    // Note: Employee initialization happens later.

    const ethMap: Record<string, string> = {
        "rsfsr": "russian", "ua_ssr": "ukrainian", "by_ssr": "belarusian",
        "uz_ssr": "uzbek", "kz_ssr": "kazakh", "ge_ssr": "georgian",
        "az_ssr": "azeri", "lt_ssr": "lithuanian", "md_ssr": "moldovan",
        "lv_ssr": "latvian", "kg_ssr": "kyrgyz", "tj_ssr": "tajik",
        "am_ssr": "armenian", "tm_ssr": "turkmen", "ee_ssr": "estonian"
    };
    const allRaikomNames = ["Ленинский", "Октябрьский", "Кировский", "Московский", "Советский", "Первомайский", "Пролетарский", "Дзержинский"];

    // 1. Initialize hierarchy: Republic -> Oblast -> Raion
    const oblastEconomies: Record<string, OblastEconomy> = {};
    const regionalEconomies: Record<string, RegionalEconomy> = {};

    const republicsList = [
      { id: "rsfsr", name: "РСФСР", spec: "Тяжелая пром., Энергетика и ВПК", budget: 15000000 },
      { id: "ua_ssr", name: "Украинская ССР", spec: "Машиностроение, Житница и ВПК", budget: 8000000 },
      { id: "by_ssr", name: "Белорусская ССР", spec: "Электроника и Машиностроение", budget: 4000000 },
      { id: "uz_ssr", name: "Узбекская ССР", spec: "Хлопководство и Золото", budget: 2000000 },
      { id: "kz_ssr", name: "Казахская ССР", spec: "Целина и Цветная металлургия", budget: 3000000 },
      { id: "ge_ssr", name: "Грузинская ССР", spec: "Пищепром и Курорты", budget: 1500000 },
      { id: "az_ssr", name: "Азербайджанская ССР", spec: "Нефтехимия и Энергетика", budget: 2000000 },
      { id: "lt_ssr", name: "Литовская ССР", spec: "Электроника и Приборостроение", budget: 1500000 },
      { id: "md_ssr", name: "Молдавская ССР", spec: "Виноделие и Садоводство", budget: 1000000 },
      { id: "lv_ssr", name: "Латвийская ССР", spec: "Радиоэлектроника и Порты", budget: 1500000 },
      { id: "kg_ssr", name: "Киргизская ССР", spec: "Животноводство и Горнодобыча", budget: 800000 },
      { id: "tj_ssr", name: "Таджикская ССР", spec: "Алюминий и Хлопок", budget: 800000 },
      { id: "am_ssr", name: "Армянская ССР", spec: "Приборостроение и Химия", budget: 1000000 },
      { id: "tm_ssr", name: "Туркменская ССР", spec: "Газодобыча и Химия", budget: 1200000 },
      { id: "ee_ssr", name: "Эстонская ССР", spec: "Сланцы и Приборостроение", budget: 1500000 },
    ];

    // 2. First generate all Oblasts and their Raions
    Object.values(REGIONS).forEach(region => {
      const isElite = region.name.includes("Московск") || region.name.includes("Ленинградск") || region.name.includes("Киевск");
      const specialization = region.resources.join(" и ");
      const repData = republicsList.find(r => r.id === region.parentRepublic);
      const oblastsInRep = Object.values(REGIONS).filter(r => r.parentRepublic === region.parentRepublic).length;
      
      oblastEconomies[region.id] = {
        oblastId: region.id,
        name: region.name,
        specialization,
        income: (region.indWeight * 400000 + region.agriWeight * 200000) * (isElite ? 1.5 : 1.0) / 52, // Weekly income
        expenses: (region.indWeight * 350000 + region.agriWeight * 150000) * (isElite ? 1.4 : 1.0) / 52, // Weekly expenses
        planFulfillment: 100,
        stability: 85,
        raions: generateRaions(region.id, region.name, specialization, region.parentRepublic),
        resources: { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 },
        budget: repData ? (repData.budget / oblastsInRep) : 100000
      };
    });

    republicsList.forEach(rep => {
      const repOblasts = Object.values(oblastEconomies).filter(o => {
        const reg = REGIONS[o.oblastId];
        return reg && reg.parentRepublic === rep.id;
      });

      const totalIncome = repOblasts.reduce((sum, o) => sum + o.income, 0);
      const targetExpenses = totalIncome / 1.07; // Ensure ~7% surplus initially

      regionalEconomies[rep.id] = {
        republicId: rep.id,
        name: rep.name,
        specialization: rep.spec,
        income: totalIncome,
        expenses: targetExpenses,
        industrialOutput: 50,
        agriOutput: 50,
        planFulfillment: 100,
        stability: 80,
        oblasts: repOblasts,
        resources: { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 },
        budget: rep.budget,
        statePolicy: {
          political: Math.max(-100, Math.min(100, 20 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
          economic: Math.max(-100, Math.min(100, 30 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
          social: Math.max(-100, Math.min(100, 10 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
          cultural: Math.max(-100, Math.min(100, 40 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
        }
      };
    });

    // 3. Pre-calculate initial resources (10 weeks of simulated production)
    const initialUnionResources = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
    Object.values(regionalEconomies).forEach(rep => {
      const repProd = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
      rep.oblasts.forEach(oblast => {
        const oblProd = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
        oblast.raions.forEach(raion => {
          const raiProd = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
          raion.factories.forEach(f => {
            const totalProd = (f.plan * f.efficiency / 100) * 5 * 10;
            if (f.type === "energy") raiProd.energy += totalProd;
            else if (f.type === "heavy") raiProd.minerals += totalProd;
            else if (f.type === "agri") raiProd.food += totalProd;
            else if (f.type === "light") raiProd.consumer += totalProd;
            else if (f.type === "military") raiProd.military += totalProd;
          });
          raion.resources = raiProd;
          
          oblProd.energy += raiProd.energy;
          oblProd.minerals += raiProd.minerals;
          oblProd.food += raiProd.food;
          oblProd.consumer += raiProd.consumer;
          oblProd.military += raiProd.military;
        });
        oblast.resources = oblProd;
        
        repProd.energy += oblProd.energy;
        repProd.minerals += oblProd.minerals;
        repProd.food += oblProd.food;
        repProd.consumer += oblProd.consumer;
        repProd.military += oblProd.military;
      });
      rep.resources = repProd;
      
      initialUnionResources.energy += repProd.energy;
      initialUnionResources.minerals += repProd.minerals;
      initialUnionResources.food += repProd.food;
      initialUnionResources.consumer += repProd.consumer;
      initialUnionResources.military += repProd.military;
    });

    // Basic starting buffer so it doesn't immediately crash if consumption is high
    initialUnionResources.energy += 500;
    initialUnionResources.minerals += 500;
    initialUnionResources.food += 500;
    initialUnionResources.consumer += 500;
    initialUnionResources.military += 500;

    const initialResourceGrowth = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
    Object.values(regionalEconomies).forEach(rep => {
      initialResourceGrowth.energy += rep.resources.energy / 10;
      initialResourceGrowth.minerals += rep.resources.minerals / 10;
      initialResourceGrowth.food += rep.resources.food / 10;
      initialResourceGrowth.consumer += rep.resources.consumer / 10;
      initialResourceGrowth.military += rep.resources.military / 10;
    });

    // Set player dynamic org/location FIRST
    const playerReg = REGIONS[regionId];
    if (playerReg) {
        if (initialAdminRole === AdminRankId.CAT_4 || initialAdminRole === AdminRankId.CLERK_RAIKOM) {
            // We'll use the first shuffled name
            const rkCount = 3 + Math.floor(Math.random() * 2);
            // Pre-seed shuffled names so we can grab the first one
            const rkNamesForPlayerReg = [...allRaikomNames].sort(() => 0.5 - Math.random());
            const rkName = rkNamesForPlayerReg[0];
            fullProfile.currentOrgName = `Райком ${rkName} (${playerReg.name})`;
            fullProfile.currentLocationName = `${rkName} район, ${playerReg.name}`;
            fullProfile.reputation -= 5;
            
            // store for later loop
            (playerReg as any)._preRolledRaikomNames = rkNamesForPlayerReg;
            (playerReg as any)._preRolledRaikomCount = rkCount;
        } else if (initialAdminRole === AdminRankId.CAT_3 || initialAdminRole === AdminRankId.CLERK_OBKOM) {
            fullProfile.currentOrgName = `Обком (${playerReg.name})`;
            fullProfile.currentLocationName = playerReg.name;
        } else if (initialAdminRole === AdminRankId.CAT_2 || initialAdminRole === AdminRankId.CLERK_REPUBLIC) {
            const repName = republicHeadsMap[playerReg.parentRepublic] || playerReg.parentRepublic.toUpperCase();
            fullProfile.currentOrgName = `ЦА ${repName}`;
            fullProfile.currentLocationName = playerReg.name.split(" ")[0];
            if (playerReg.parentRepublic === 'ua_ssr') fullProfile.currentLocationName = "Киев";
            else if (playerReg.parentRepublic === 'by_ssr') fullProfile.currentLocationName = "Минск";
            else if (playerReg.parentRepublic === 'uz_ssr') fullProfile.currentLocationName = "Ташкент";
            else if (playerReg.parentRepublic === 'kz_ssr') fullProfile.currentLocationName = "Алма-Ата";
        } else {
            fullProfile.currentOrgName = `Центральный Аппарат (ЦК КПСС)`;
            fullProfile.currentLocationName = `Москва, Старая площадь`;
        }
    }

    const currentCC = [...initialCC];
    const employees: Employee[] = [];

    const playerEmployee: Employee = {
      id: profile.id,
      name: profile.name,
      ethnicity: profile.ethnicity,
      age: profile.age,
      role: initialAdminRole === AdminRankId.CAT_1 ? "Высокопоставленный работник" : "Работники среднего звена",
      orgName: fullProfile.currentOrgName || "Центральный Аппарат",
      regionName: fullProfile.currentLocationName || "Москва",
      views: 0,
      skills: skills,
      rank: initialAdminRole,
      specialization: Specialization.IDEOLOGY,
      faction: profile.faction,
      influence: calculateInfluence({ partyPosition: "Кандидат", adminPosition: initialAdminRole, skills, age: profile.age })
    };
    employees.push(playerEmployee);

    republics.forEach(repId => {
        const repName = republicHeadsMap[repId];
        const orgName = `ЦА ${repName}`;
        const repEth = ethMap[repId] || "russian";
        
        // Find if this republic head is already in CC (Members list)
        const ccRepHead = initialCC.find(m => m.adminPosition?.includes(repName) && m.partyPosition?.includes("Политбюро"));
        
        const leaderCCMember = ccRepHead || generateCCMember(`REP_HEAD_${repId}`, Faction.REGIONS, "Член Политбюро", `Первый секретарь ЦК ${repName}`);
        if (!ccRepHead) initialCC.push(leaderCCMember);

        const repLeader: Employee = {
            id: leaderCCMember.id,
            name: leaderCCMember.name,
            ethnicity: leaderCCMember.ethnicity,
            age: leaderCCMember.age,
            role: `Первый секретарь ЦК ${repName}`,
            orgName: orgName,
            regionName: repName,
            views: leaderCCMember.ideology || 0,
            skills: leaderCCMember.skills,
            rank: AdminRankId.CAT_2,
            specialization: Specialization.IDEOLOGY,
            faction: leaderCCMember.faction,
            influence: leaderCCMember.influence
        };
        
        employees.push(repLeader);

        for (let i = 0; i < 12; i++) {
            const ew = generateEmployee(`EMP_REP_W_${repId}_${i}`, AdminRankId.CLERK_REPUBLIC, repEth);
            ew.role = `Сотрудник ${orgName}`;
            ew.orgName = orgName;
            ew.regionName = repName;
            employees.push(ew);
        }
    });

    Object.values(REGIONS).forEach(region => {
      const regionEthnicity = ethMap[region.parentRepublic] || "russian";
      const isImportantObkom = ["rsfsr_msk", "rsfsr_len", "rsfsr_sve", "ua_kiev"].includes(region.id);
      
      const obkomChairmanName = generateRealisticName(regionEthnicity);
      const ccStatusObkom = isImportantObkom ? "Член ЦК КПСС" : "Кандидат в члены ЦК КПСС";
      const combPostObkom = isImportantObkom ? "Член Политбюро / Персек Обкома" : `Первый секретарь Обкома`;

      initialCC.push({
          ...generateCCMember(`OBK_${region.id}`, region.defaultFaction),
          name: obkomChairmanName,
          ethnicity: regionEthnicity,
          position: `${combPostObkom} (${ccStatusObkom})`,
          regionName: region.name,
      });

      const obkomOrgName = `Обком (${region.name})`;
      const obkomChairman = generateEmployee(`EMP_OBK_${region.id}`, AdminRankId.CAT_3, regionEthnicity);
      obkomChairman.name = obkomChairmanName;
      obkomChairman.role = `Первый секретарь Обкома`;
      obkomChairman.orgName = obkomOrgName;
      obkomChairman.regionName = region.name;
      employees.push(obkomChairman);

      const obkWorkers = 5 + Math.floor(Math.random() * 5);
      for(let w = 0; w < obkWorkers; w++) {
          const ew = generateEmployee(`EMP_OBK_W_${region.id}_${w}`, AdminRankId.CLERK_OBKOM, regionEthnicity);
          ew.role = "Работник Обкома";
          ew.orgName = obkomOrgName;
          ew.regionName = region.name;
          employees.push(ew);
      }

      const pbCount = (region as any)._preRolledRaikomCount || (3 + Math.floor(Math.random() * 2));
      const shuffledNames = (region as any)._preRolledRaikomNames || [...allRaikomNames].sort(() => 0.5 - Math.random());
      
      for(let r = 0; r < pbCount; r++) {
         const raikomName = shuffledNames[r];
         const rkChairmanName = generateRealisticName(regionEthnicity);

         if (initialCC.length < 240 && Math.random() < 0.25) {
             initialCC.push({
                ...generateCCMember(`RK_${region.id}_${r}`, region.defaultFaction),
                name: rkChairmanName,
                ethnicity: regionEthnicity,
                position: `Первый секретарь Райкома`,
                regionName: `${region.name}, ${raikomName} район`,
             });
         }

          const rkOrgName = `Райком ${raikomName} (${region.name})`;
          const rkChairman = generateEmployee(`EMP_RK_${region.id}_${r}`, AdminRankId.CAT_4, regionEthnicity);
          rkChairman.name = rkChairmanName;
          rkChairman.role = `Первый секретарь Райкома`;
          rkChairman.orgName = rkOrgName;
          rkChairman.regionName = `${raikomName} р-н, ${region.name}`;
          employees.push(rkChairman);

          const rkWorkers = 3 + Math.floor(Math.random() * 4);
          for(let w = 0; w < rkWorkers; w++) {
              const ew = generateEmployee(`EMP_RK_W_${region.id}_${r}_${w}`, AdminRankId.CLERK_RAIKOM, regionEthnicity);
              ew.role = "Работник Райкома";
              ew.orgName = rkOrgName;
              ew.regionName = `${raikomName} р-н, ${region.name}`;
              employees.push(ew);
          }
      }
    });

    while(initialCC.length < 250) {
        initialCC.push({
            ...generateCCMember(String(initialCC.length)),
            position: "Член ЦК КПСС / Кандидат",
            regionName: "Вооруженные силы / Прочие ведомства"
        });
    }

    // Now Central Apparatus
    const centralOrgName = `Центральный Аппарат (ЦК КПСС)`;
    const genSec = generateEmployee(`EMP_CENTRAL_0`, AdminRankId.CAT_1, "russian");
    genSec.name = initialCC[0].name;
    genSec.role = "Генеральный Секретарь ЦК КПСС";
    genSec.orgName = centralOrgName;
    genSec.regionName = "Центральный Аппарат";
    employees.push(genSec);

    for(let i = 1; i <= 20; i++) {
        const ew = generateEmployee(`EMP_CENTRAL_${i}`, AdminRankId.CLERK_CENTRAL, "russian");
        ew.role = "Сотрудник ЦА";
        ew.orgName = centralOrgName;
        ew.regionName = "Центральный Аппарат";
        employees.push(ew);
    }

    // Initial Committee Assignments (5 per committee, strictly 50% faction rule)
    const committeeAssignments: Record<string, string[]> = {};
    COMMITTEES.forEach(comm => {
      const neededFromFaction = 3;
      const fromFaction = initialCC
        .filter(m => m.faction === comm.assignedFaction && m.id !== profile.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, neededFromFaction);
      
      const others = initialCC
        .filter(m => m.faction !== comm.assignedFaction && m.id !== profile.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, 5 - fromFaction.length);
      
      committeeAssignments[comm.id] = [...fromFaction, ...others].map(m => m.id);
    });

    setState(prev => ({
      ...prev,
      playerProfile: fullProfile,
      regionAssignment: regionId,
      agents: Object.fromEntries(initialCC.map(cc => [cc.id, cc])),
      agentNotifications: [],
      ccMembers: initialCC,
      committeeAssignments,
      employees,
      regionalEconomies,
      resources: initialUnionResources,
      resourceGrowth: initialResourceGrowth,
      regionalResourceGrowth: initialResourceGrowth, // Initial approx
      factions: factionData,
      logs: [`Товарищ ${profile.name} назначен в ${REGIONS[regionId as keyof typeof REGIONS]?.name || "Центр"}. Карьера начинается.`, ...prev.logs],
    }));
  }, []);

  const nextMonth = useCallback(() => {
    setState(prev => {
      // 1. Update CC Members (Mortality & Rotation)
      const currentCC = prev.ccMembers || [];
      const currentEmployees = [...prev.employees];
      const deceasedCC: CCMember[] = [];

      const updatedCC = currentCC.filter(m => {
        const baseRisk = 0.0005;
        const ageFactor = m.age > 40 ? Math.pow((m.age - 40) / 10, 2) : 0;
        const healthFactor = 1 - (m.health / 100);
        const deathChance = baseRisk * (1 + ageFactor) * (1 + healthFactor);
        const survived = Math.random() > deathChance;
        if (!survived) deceasedCC.push(m);
        return survived;
      });

      const replacementLogs: string[] = [];
      const newCommitteeAssignments = { ...prev.committeeAssignments };

      // Handle commission replacements for deceased members
      Object.keys(newCommitteeAssignments).forEach(commId => {
        const commDef = COMMITTEES.find(c => c.id === commId);
        if (!commDef) return;

        let membersInComm = [...(newCommitteeAssignments[commId] || [])];
        const deceasedInComm = deceasedCC.filter(d => membersInComm.includes(d.id));

        if (deceasedInComm.length > 0) {
          deceasedInComm.forEach(deceased => {
            // Remove deceased
            membersInComm = membersInComm.filter(id => id !== deceased.id);
            
            // Replacement logic
            const aliveCC = updatedCC.filter(m => !membersInComm.includes(m.id)); // Candidates
            const factionMembersInComm = updatedCC.filter(m => membersInComm.includes(m.id) && m.faction === commDef.assignedFaction);
            const factionControl = (factionMembersInComm.length / 5) * 100;

            let replacement: CCMember | undefined;
            if (factionControl < 50) {
              // Try to appoint person from faction
              const factionCandidates = aliveCC.filter(m => m.faction === commDef.assignedFaction);
              if (factionCandidates.length > 0) {
                replacement = factionCandidates.sort((a, b) => b.influence - a.influence)[0];
              }
            }

            if (!replacement) {
              // Most capable person (highest average skills)
              replacement = aliveCC.sort((a, b) => {
                const avgA = (a.skills.industrial + a.skills.military + a.skills.diplomacy + a.skills.intrigue) / 4;
                const avgB = (b.skills.industrial + b.skills.military + b.skills.diplomacy + b.skills.intrigue) / 4;
                return avgB - avgA;
              })[0];
            }

            if (replacement) {
              membersInComm.push(replacement.id);
              replacementLogs.push(`⚖️ Комиссия: ${replacement.name} назначен в "${commDef.name}" вместо ушедшего ${deceased.name}.`);
            }
          });
          newCommitteeAssignments[commId] = membersInComm;
        }
      });

      deceasedCC.forEach(deceased => {
        // Recognition of regional leaders
        const isRegionalLeader = deceased.position?.includes("Первый секретарь Обкома") || deceased.position?.includes("Первый секретарь Райкома");
        
        if (isRegionalLeader) {
          // Find most influential in department/org
          const candidates = currentEmployees.filter(e => e.orgName && deceased.regionName && e.regionName === deceased.regionName && e.role !== deceased.position);
          
          if (candidates.length > 0) {
            const successor = candidates.sort((a, b) => b.influence - a.influence)[0];

            // Promote successor in employees
            const empIdx = currentEmployees.findIndex(e => e.id === successor.id);
            const successorRank = deceased.position?.includes("Обкома") ? AdminRankId.CAT_3 : AdminRankId.CAT_4;
            
            if (empIdx !== -1) {
              currentEmployees[empIdx] = {
                ...successor,
                role: deceased.position || "Первый секретарь",
                rank: successorRank,
                influence: calculateInfluence({ partyPosition: "Инструктор", adminPosition: successorRank, skills: successor.skills, age: successor.age })
              };

              // Add successor to CC
              const newAgent = {
                ...generateCCMember(successor.id, successor.faction, deceased.position, successorRank),
                name: successor.name,
                ethnicity: successor.ethnicity,
                regionName: deceased.regionName,
                age: successor.age,
                skills: successor.skills,
              };
              updatedCC.push(newAgent);

              replacementLogs.push(`Товарищ ${successor.name} (${successor.faction}) сменил ушедшего ${deceased.name} на посту ${deceased.position}.`);
            }
          }
        }
      });

      const deathCount = deceasedCC.length;
      const nextMonthLogs = deathCount > 0 ? [`Ушли из жизни: ${deathCount} членов ЦК.`, ...replacementLogs, ...prev.logs] : [...prev.logs];

      // Refill CC to standard size if needed
      while (updatedCC.length < 251) {
        updatedCC.push(generateCCMember(Math.floor(Math.random() * 100000).toString()));
      }

      // 2. Dynamic Resource Production & Regional Simulation (Hierarchy: Raion -> Oblast -> Republic -> Union)
      const updatedRegionalEconomies: Record<string, RegionalEconomy> = {};
      const newUnionResources = { ...(prev.resources || { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 }) };
      
      let totalRegionalIncome = 0;
      let totalRegionalExpenses = 0;
      let totalUnionProd = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
      
      let totalFactories = 0;
      let totalWorkers = 0;

      const newDetailedResources = { ...(prev.detailedResources || {}) };
      const newDetailedGrowth = { ...(prev.detailedResourceGrowth || {}) };
      
      // Reset detailed resource weekly growth
      Object.keys(newDetailedGrowth).forEach(k => newDetailedGrowth[k] = 0);

      const growthFactor = (prev.stability / 100) * (prev.industrial / 50);

      Object.keys(prev.regionalEconomies || {}).forEach(repId => {
        const reg = prev.regionalEconomies[repId];
        if (!reg) return;

        const repProd = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };

        const updatedOblasts = (reg.oblasts || []).map(oblast => {
          const oblProd = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
          let oblIncome = 0;
          let oblExpenses = 0;
          let oblBudget = 0;
          
          const updatedRaions = (oblast.raions || []).map(raion => {
            const raiProd = { 
              energy: 0,
              minerals: 0,
              food: 0,
              consumer: 0,
              military: 0
            };
            let raiIncome = 0;
            let raiExpenses = 0;
            
            const newFactories = (raion.factories || []).map((origF: any) => {
              const f = { ...origF }; // Prevent mutating original state

              if (!f.isUnderConstruction) {
                totalFactories++;
                if (f.workers) totalWorkers += f.workers;
              }
              // Handle construction progress
              if (f.isUnderConstruction) {
                  f.constructionProgress = (f.constructionProgress || 0) + (f.constructionSpeed || 5);
                  if (f.constructionProgress >= 100) {
                      f.isUnderConstruction = false;
                      f.constructionProgress = 100;
                      f.name = `Завод (${f.type})`;
                      f.workers = 1000;
                      f.efficiency = 0.5 * (f.constructionQuality || 1.0);
                      f.plan = 100;
                      f.output = f.plan * f.efficiency;
                      // Log completion
                      nextMonthLogs.push(`🏗️ Завершено строительство объекта в районе "${raion.name}". Предприятие "${f.name}" введено в эксплуатацию.`);
                  }
                  return f;
              }

              // Detailed factory metric drift
              if (f.condition !== undefined) {
                let conditionDecay = (Math.random() * 0.15);
                if (f.isModernizing) conditionDecay = -1.5; // Modernization drastically repairs it

                const maintenance = (prev.stability - 60) / 400; 
                f.condition = Math.max(10, Math.min(100, f.condition - conditionDecay + maintenance));
                
                f.workerSatisfaction = Math.max(10, Math.min(100, f.workerSatisfaction + (Math.random() - 0.5) * 1.5 + (prev.stability - 50) / 100));
                
                if (f.hasSocialPackage) f.workerSatisfaction += 0.5; // Bonus from social package
                if (f.hasEcologyPackage) f.condition += 0.1; // Slower wear and tear

                f.supplyState = Math.max(10, Math.min(100, f.supplyState + (Math.random() - 0.5) * 2 + (1.0 - prev.planPressure) * 5));
                
                let baseEff = (f.condition + f.workerSatisfaction + f.supplyState) / 300;
                
                // Director impact
                if (f.director?.competence) {
                    baseEff += (f.director.competence - 5) * 0.02; 
                }
                
                f.efficiency = Math.max(0.1, Math.min(1.5, baseEff));

                // 1. Workers Councils satisfaction boost
                if (prev.workersCouncilsActive) {
                    f.workersCouncilInfluence = f.workersCouncilInfluence || 50;
                    f.workerSatisfaction = Math.min(100, (f.workerSatisfaction || 50) + 0.3);
                    f.efficiency = Math.max(0.1, f.efficiency + (f.workersCouncilInfluence / 1000));
                }

                // 2. Director Elections triggers
                if (prev.directorElections) {
                    const currentTurnIndex = newWeek + newMonth * 4 + newYear * 52;
                    f.nextElectionWeek = f.nextElectionWeek || (currentTurnIndex + 12 + Math.floor(Math.random() * 24));
                    if (currentTurnIndex >= f.nextElectionWeek) {
                        const factionsList: Faction[] = [Faction.IDEOLOGISTS, Faction.REFORMERS, Faction.MIC, Faction.REGIONS];
                        const newDirectorFaction = factionsList[Math.floor(Math.random() * factionsList.length)];
                        const oldDirectorComp = f.director?.competence || 5;
                        f.director = {
                            name: `Директор ${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
                            faction: newDirectorFaction,
                            competence: Math.max(1, Math.min(10, Math.round(oldDirectorComp + (Math.random() - 0.5) * 4))),
                            loyalty: Math.max(10, Math.min(100, Math.round(50 + Math.random() * 40)))
                        };
                        f.nextElectionWeek = currentTurnIndex + 24 + Math.floor(Math.random() * 24);
                        nextMonthLogs.push(`🗳️ СТК: На предприятии "${f.name}" (${f.type}) проведены выборы. Избран новый директор: ${f.director.name} (${f.director.faction}).`);
                    }
                }

                // 3. OGAS Active Planning System
                if (prev.ogasActive) {
                    const previousOutput = f.output || f.plan * f.efficiency;
                    const stock = prev.resources[f.type as keyof typeof prev.resources] || 500;
                    const stockDemandMultiplier = Math.max(0.5, 1.5 - (stock / 1000));
                    f.plan = Math.max(20, Math.round((previousOutput * 1.02) + (stockDemandMultiplier * 5) * (1 + (prev.ogasEfficiency || 50) / 100)));
                } else if (prev.khozraschetLevel === 'full') {
                    // Self plans setting under full khozraschet
                    f.plan = Math.max(20, Math.round((f.plan || 100) + (Math.random() - 0.44) * 8));
                }

                // Handle modernization phase
                if (f.isModernizing) {
                    f.modernizationProgress = (f.modernizationProgress || 0) + 10;
                    f.efficiency *= 0.2; // Severely reduced output during modernization
                    if (f.modernizationProgress >= 100) {
                        f.isModernizing = false;
                        f.plan = Math.floor(f.plan * 1.3); // Modernization permanently increases capacity
                        f.efficiency = 1.0;
                    }
                }
              } else {
                const fDrift = (Math.random() - 0.45) * 0.02;
                f.efficiency = Math.max(0.4, Math.min(1.2, f.efficiency + fDrift));
                f.condition = 70; f.workerSatisfaction = 70; f.supplyState = 70;
              }

              // Apply shadow production
              const shadowRate = (f.shadowProduction || 0) / 100;
              
              // 4. Output recalculation and directive penalties
              f.output = f.plan * f.efficiency;
              if (!prev.ogasActive && prev.khozraschetLevel === 'none') {
                  const lastFulfillment = (f.output || 0) / (f.plan || 1);
                  if (lastFulfillment < 0.90) {
                      f.efficiency = Math.max(0.1, f.efficiency - 0.05); // Efficiency penalty for failing directive plan
                  }
              }
              
              const reportedOutput = f.output * (1 - shadowRate); // The official output is lower due to leftists
              const actualShadow = f.output * shadowRate;

              // Production amount per type (Official is sent to state)
              const prodAmount = Math.max(0, (reportedOutput / 100)); 

              // Apply controlled/dual price multipliers to enterprise financial outputs
              const priceMod = prev.priceSystem === 'controlled' ? (prev.controlledPrices?.[f.type] || 1.0) : 1.0;
              const revenue = prodAmount * 80.0 * pricemodForCalculation(prev, f.type, prodAmount);
              const cost = (f.workers * 0.0001) + (revenue * 0.82);
              const profit = revenue - cost;

              // 5. Khozraschet Fund Deductions
              if (prev.khozraschetLevel === 'limited' || prev.khozraschetLevel === 'full') {
                  const deduction = Math.max(0, profit * 0.3);
                  f.fmf = (f.fmf || 0) + (deduction / 3);
                  f.frp = (f.frp || 0) + (deduction / 3);
                  f.fsk = (f.fsk || 0) + (deduction / 3);
              }

              // 6. Bankruptcy Check under full industrial autonomy
              if (prev.khozraschetLevel === 'full') {
                  const isFailing = (f.output < f.plan / 2 && profit < 0);
                  if (isFailing) {
                      f.bankruptcyCounter = (f.bankruptcyCounter || 0) + 1;
                      if (f.bankruptcyCounter >= 12) {
                          f.isLiquidated = true;
                          nextMonthLogs.push(`⚠️ БАНКРОТСТВО: Предприятие "${f.name}" ликвидировано из-за убытков! Рабочие уволены.`);
                      }
                  } else {
                      f.bankruptcyCounter = 0;
                  }
              }

              if (f.type === "energy") raiProd.energy += prodAmount;
              else if (f.type === "extraction" || f.type === "heavy") raiProd.minerals += prodAmount; 
              else if (f.type === "agri") raiProd.food += prodAmount;
              else if (f.type === "light" || f.type === "electronics" || f.type === "chemical") raiProd.consumer += prodAmount; 
              else if (f.type === "military") raiProd.military += prodAmount;

              // Map dominant resource to detailed resource growth
              const specRes = f.specificResource || raion.dominantResource;
              if (specRes && newDetailedGrowth[specRes] !== undefined) {
                  // Tie it directly to factory output with an arbitrary scaling for "realism"
                  const detailedScalar = Math.max(0.5, Math.random() * 2);
                  newDetailedGrowth[specRes] += (prodAmount * detailedScalar);
              }

              // REBALANCED FINANCE: 
              // Assure planned economy budget surplus.
              const baseIncome = prodAmount * 80.0;
              raiIncome += baseIncome;
              raiExpenses += baseIncome * 0.85 + (f.workers * 0.0001); // Always lower than income overall
              
              return f;
            });

            // Add raion production to oblast
            oblProd.energy += raiProd.energy;
            oblProd.minerals += raiProd.minerals;
            oblProd.food += raiProd.food;
            oblProd.consumer += raiProd.consumer;
            oblProd.military += raiProd.military;

            oblIncome += raiIncome;
            oblExpenses += raiExpenses;
            const newRaionBudget = Math.max(0, (raion.budget || 20000) + (raiIncome - raiExpenses));
            oblBudget += newRaionBudget;

            return {
              ...raion,
              factories: newFactories,
              resources: {
                energy: (raion.resources?.energy || 0) + raiProd.energy,
                minerals: (raion.resources?.minerals || 0) + raiProd.minerals,
                food: (raion.resources?.food || 0) + raiProd.food,
                consumer: (raion.resources?.consumer || 0) + raiProd.consumer,
                military: (raion.resources?.military || 0) + raiProd.military,
              },
              budget: newRaionBudget,
              planFulfillment: (() => {
                const activeFactories = newFactories.filter((f: any) => !f.isUnderConstruction);
                if (activeFactories.length === 0) return 100;
                const fulfillmentSum = activeFactories.reduce((acc: number, f: any) => acc + (f.output / (f.plan || 1)), 0);
                return (fulfillmentSum / activeFactories.length) * 100;
              })()
            };
          });

          // Add oblast production to republic
          repProd.energy += oblProd.energy;
          repProd.minerals += oblProd.minerals;
          repProd.food += oblProd.food;
          repProd.consumer += oblProd.consumer;
          repProd.military += oblProd.military;

          return {
            ...oblast,
            raions: updatedRaions,
            resources: {
              energy: (oblast.resources?.energy || 0) + oblProd.energy,
              minerals: (oblast.resources?.minerals || 0) + oblProd.minerals,
              food: (oblast.resources?.food || 0) + oblProd.food,
              consumer: (oblast.resources?.consumer || 0) + oblProd.consumer,
              military: (oblast.resources?.military || 0) + oblProd.military,
            },
            income: oblIncome,
            expenses: oblExpenses,
            budget: oblBudget,
            planFulfillment: updatedRaions.length > 0
              ? updatedRaions.reduce((acc, r) => acc + r.planFulfillment, 0) / updatedRaions.length
              : 100
          };
        });

        const repBudget = updatedOblasts.reduce((acc, o) => acc + o.budget, 0);
        const newIncome = updatedOblasts.reduce((acc, o) => acc + o.income, 0);
        const newExpenses = updatedOblasts.reduce((acc, o) => acc + o.expenses, 0);

        updatedRegionalEconomies[repId] = {
          ...reg,
          income: newIncome,
          expenses: newExpenses,
          budget: repBudget,
          planFulfillment: updatedOblasts.length > 0
            ? updatedOblasts.reduce((acc, o) => acc + o.planFulfillment, 0) / updatedOblasts.length
            : 100,
          stability: Math.max(0, Math.min(100, reg.stability + (Math.random() - 0.5) * 1.5)),
          oblasts: updatedOblasts,
          resources: {
            energy: (reg.resources?.energy || 0) + repProd.energy,
            minerals: (reg.resources?.minerals || 0) + repProd.minerals,
            food: (reg.resources?.food || 0) + repProd.food,
            consumer: (reg.resources?.consumer || 0) + repProd.consumer,
            military: (reg.resources?.military || 0) + repProd.military,
          }
        };

        totalRegionalIncome += newIncome;
        totalRegionalExpenses += newExpenses;

        // Add republic production to Union resources
        newUnionResources.energy += repProd.energy;
        newUnionResources.minerals += repProd.minerals;
        newUnionResources.food += repProd.food;
        newUnionResources.consumer += repProd.consumer;
        newUnionResources.military += repProd.military;

        totalUnionProd.energy += repProd.energy;
        totalUnionProd.minerals += repProd.minerals;
        totalUnionProd.food += repProd.food;
        totalUnionProd.consumer += repProd.consumer;
        totalUnionProd.military += repProd.military;
      });

      // Consumption (Base)
      const consumptionRate = 1;
      newUnionResources.energy -= 5 * consumptionRate;
      newUnionResources.food -= 30 * consumptionRate;
      newUnionResources.minerals -= 15 * consumptionRate;
      newUnionResources.consumer -= 25 * consumptionRate;
      newUnionResources.military -= 10 * consumptionRate;

      // Ensure not negative
      Object.keys(newUnionResources).forEach(k => {
        (newUnionResources as any)[k] = Math.round(Math.max(0, (newUnionResources as any)[k]));
      });

      // Update SCC Scandal Risk & Rival Check
      let newScandalRisk = prev.playerProfile?.scandalRisk || 0;
      // Passive Decay: 0.005 per week
      newScandalRisk = Math.max(0, newScandalRisk - 0.005);

      // Update week/month/year (1 Turn = 1 Week)
      let newWeek = prev.week + 1;
      let newMonth = prev.month;
      let newYear = prev.year;
      
      if (newWeek > 4) {
        newWeek = 1;
        newMonth += 1;
      }
      if (newMonth > 12) {
        newMonth = 1;
        newYear += 1;
      }

      const currentPhase = HISTORICAL_PHASES.find(p => newYear >= p.start && newYear <= p.end) || HISTORICAL_PHASES[0];

      // Career Events System (Initialized before score logic)
      let careerEventsLogs: string[] = [];
      let eventPenaltyScore = 0;
      let eventBonusScore = 0;
      let eventScandalDelta = 0;
      let triggeredEvent: any = null;

      const eventRoll = Math.random();
      
      // Reduce event frequency for weekly turns
      const eventChanceMult = 0.5;
      
      // 1. Vacancies and Competitions (3% chance)
      if (eventRoll < 0.03) {
        triggeredEvent = {
          id: `EVENT_VACANCY_${Date.now()}`,
          title: "🆕 Вакансия: Окно возможностей",
          description: "В связи с 'уходом на заслуженный отдых' одного из старожилов аппарата, открылась позиция. Как вы поступите?",
          choices: [
            { text: "Подать заявку официально", effects: { score: 150, reputation: 5 } },
            { text: "Использовать связи (5 ПК)", effects: { score: 300, reputation: 10, politicalCapital: -5 }, requires: { politicalCapital: 5 } },
            { text: "Проигнорировать", effects: { score: 0 } }
          ],
          historicalContext: "Ротация кадров в СССР часто происходила по принципу 'доверия кадрам', но вакансии на среднем уровне бывали регулярными."
        };
      }
      
      // 2. Rival Sabotage (0.4% chance)
      else if (eventRoll < 0.034) {
        triggeredEvent = {
          id: `EVENT_SABOTAGE_${Date.now()}`,
          title: "🚫 Анонимка в КПК",
          description: "На ваше имя пришло 'сигнальное письмо' в Комитет Партийного Контроля. Вас обвиняют в излишнем увлечении 'западными веяниями' в быту.",
          choices: [
            { text: "Отрицать всё", effects: { score: -50, scandalRisk: 0.15, reputation: -10 } },
            { text: "Признать мелкие ошибки", effects: { score: -100, scandalRisk: 0.05, reputation: -5, ideology: -10 } },
            { text: "Найти покровителя (10 ПК)", effects: { score: 0, scandalRisk: 0, reputation: 5, politicalCapital: -10 }, requires: { politicalCapital: 10 } }
          ],
          historicalContext: "Анонимки были мощным инструментом внутрипартийной борьбы за власть на всех уровнях управления."
        };
      }

      // 3. Historical Context Specifics
      let historicalTriggered: CareerEvent | null = null;
      
      // Try to find a historical event for the current year that hasn't been triggered yet
      if (newYear) {
        const availableHistoricalEvents = historicalEvents.filter(e => {
          if (e.year) return e.year === newYear;
          const match = e.title.match(/\((19[6-9][0-9])\)/);
          return match ? parseInt(match[1]) === newYear : false;
        });

        const untriggered = availableHistoricalEvents.filter(e => !(prev.triggeredHistoricalEvents || []).includes(e.id));
        if (untriggered.length > 0) {
          historicalTriggered = untriggered[Math.floor(Math.random() * untriggered.length)];
        }
      }

      let agendaEvent: CareerEvent | null = null;

      if (historicalTriggered) {
        agendaEvent = historicalTriggered;
        agendaEvent.choices = [
           { text: "Горячо поддержать официальную линию", effects: { ...historicalTriggered.effects, loyalty: 15, support: 5, ideology: 5 }, alignments: { political: 70, economic: 20, social: 50, cultural: 30 } },
           { text: "Поддержать с поправками на специфику регионов", effects: { ...historicalTriggered.effects, budget: 500, loyalty: 5, politicalCapital: 5 }, alignments: { political: 10, economic: 0, social: 0, cultural: 0 } },
           { text: "Воздержаться от активного участия", effects: { score: 50, stability: 2, loyalty: -5, reputation: -2 }, alignments: { political: 0, economic: -10, social: -10, cultural: -10 } },
           { text: "Выступить с резкой критикой и альтернативным планом", effects: { budget: 1500, politicalCapital: 15, scandalRisk: 0.2, score: 200, loyalty: -15 }, alignments: { political: -70, economic: -40, social: -50, cultural: -30 } }
        ];
      } else if (newYear === 1964 && newMonth === 10) {
        agendaEvent = {
          id: "HIST_1964_PLENUM",
          title: "🚩 Октябрьский Пленум",
          description: "Никита Хрущев смещен со всех постов за 'волюнтаризм'. Требуется официальное решение ЦК.",
          choices: [
            { text: "Горячо поддержать перемены и осудить волюнтаризм", effects: { stability: 10, support: 15, score: 300, politicalCapital: 10, loyalty: 20 }, alignments: { political: 80, economic: 0, social: 50 } },
            { text: "Согласиться с необходимостью смены курса", effects: { stability: 5, support: 10, score: 150, loyalty: 10 }, alignments: { political: 30, economic: 0, social: 20 } },
            { text: "Выступить сдержанно, ссылаясь на прежние заслуги", effects: { stability: -5, support: 5, score: 100, scandalRisk: 0.1, loyalty: -10 }, alignments: { political: -50, economic: 0, social: -20 } },
            { text: "Осудить методы смещения лидера", effects: { stability: -15, politicalCapital: 10, scandalRisk: 0.4, score: 50, loyalty: -30 }, alignments: { political: -90, economic: 0, social: -50 } }
          ],
        };
      } else if (newYear === 1985 && newMonth === 5) {
        agendaEvent = {
          id: "HIST_1985_ALCOHOL",
          title: "🍷 Сухой закон",
          description: "Обсуждается объявление кампании по борьбе с пьянством в масштабах всего Союза.",
          choices: [
            { text: "Утвердить: предельная жесткость и вырубка виноградников", effects: { budget: -2500, stability: -25, industrial: 5, ideology: 20, support: -15 }, alignments: { social: 90, cultural: 80, economic: 50 } },
            { text: "Утвердить: жесткий контроль точек продажи", effects: { budget: -1500, stability: -15, industrial: 3, ideology: 10 }, alignments: { social: 50, cultural: 30, economic: 20 } },
            { text: "Утвердить: формальное ограничение по времени", effects: { budget: -500, stability: -5, scandalRisk: 0.1, corruptionRisk: 0.2 }, alignments: { social: -30, cultural: -30 } },
            { text: "Отклонить: ограничиться просветительской работой", effects: { budget: 1000, stability: 10, ideology: -10, support: 15 }, alignments: { social: -80, cultural: -60, economic: -40 } }
          ],
        };
      } else if (newYear === 1986 && newMonth === 4) {
        agendaEvent = {
          id: "HIST_1986_CHERNOBYL",
          title: "☢️ Авария в Чернобыле",
          description: "На 4-м энергоблоке ЧАЭС произошел взрыв. Информация крайне скудная. Политбюро собирается на экстренное заседание.",
          choices: [
            { text: "Скрыть масштабы, провести майские демонстрации", effects: { stability: -50, security: -30, ideology: 20, scandalRisk: 0.5, budget: -2000 }, alignments: { political: 90, social: 100 } },
            { text: "Скрывать общую картину, но тайно вывозить детей", effects: { stability: -30, support: 10, security: -20, ideology: 10, budget: -3000 }, alignments: { political: 40, social: 50 } },
            { text: "Объявить локальную ЧС и информировать союзников", effects: { stability: -15, support: 20, security: -15, reputation: -10, budget: -4000 }, alignments: { political: -40, social: -50 } },
            { text: "Выступить с полным публичным заявлением и запросить помощь", effects: { stability: -20, support: 30, politicalCapital: -20, security: -10, budget: -5000 }, alignments: { political: -90, social: -100 } }
          ],
        };
      } else if (newYear === 1979 && newMonth === 12) {
        agendaEvent = {
          id: "HIST_1979_AFGHAN",
          title: "🪖 Афганский вопрос",
          description: "Министерство обороны и КГБ предлагают ввод Ограниченного контингента в Афганистан.",
          choices: [
            { text: "Одобрить ввод войск (защита революции)", effects: { politicalCapital: 10, ideology: 10, prestige: -10, security: 5 }, alignments: { political: 80, cultural: 50 } },
            { text: "Одобрить отправку только спецназа и советников", effects: { politicalCapital: 5, ideology: 5, prestige: -5, security: 10 }, alignments: { political: 40, cultural: 20 } },
            { text: "Уклониться от прямого вмешательства, дать только оружие", effects: { support: 10, stability: 5, ideology: -5, budget: -1000 }, alignments: { political: -20, cultural: -30 } },
            { text: "Категорически выступить против интервенции", effects: { support: 20, stability: 10, politicalCapital: -15, ideology: -20, scandalRisk: 0.2 }, alignments: { political: -80, cultural: -70 } }
          ],
        };
      } else if (newYear === 1962 && newMonth === 10) {
        agendaEvent = {
          id: "HIST_1962_CUBA",
          title: "🚀 Карибский кризис",
          description: "Ракеты на Кубе обнаружены США. Мир на грани ядерной войны. Необходимо решить судьбу противостояния.",
          choices: [
            { text: "Стоять до конца, требовать уступок по всей Европе", effects: { stability: 25, security: 30, scandalRisk: 0.8, support: -20 }, alignments: { political: 100, cultural: 100 } },
            { text: "Стоять на своем, угрожать ответным ударом", effects: { stability: 15, security: 20, scandalRisk: 0.3, support: -10 }, alignments: { political: 70, cultural: 80 } },
            { text: "Найти тайный компромисс (обмен на ракеты в Турции)", effects: { stability: 5, support: 5, ideology: 10, reputation: 5 }, alignments: { political: -20, cultural: -50 } },
            { text: "Публично отступить, спасая мир от катастрофы", effects: { stability: -15, support: 30, ideology: -30, reputation: 15, politicalCapital: -20 }, alignments: { political: -90, cultural: -100 } }
          ],
        };
      }
      
      // Congresses (Every 5 years)
      if (newMonth === 2 && newYear % 5 === 1 && !agendaEvent) {
        agendaEvent = {
          id: "HIST_CONGRESS_" + newYear,
          title: "🏛 Очередной Съезд КПСС",
          description: "В Москве собирается Съезд. Важнейшие директивы новой пятилетки выносятся на голосование Политбюро.",
          choices: [
            { text: "Увеличить вложения в Тяжелую индустрию", effects: { score: 300, reputation: 20, politicalCapital: 10, budget: 1000 }, alignments: { economic: 80, social: 50 } },
            { text: "Перераспределить средства на ТНП", effects: { score: 200, reputation: 10, loyalty: 10, support: 10 }, alignments: { economic: -80, social: -50 } }
          ],
        };
      }

      let pbUpdate: any = {};
      if (agendaEvent) {
         const ag = {
             title: agendaEvent.title,
             description: agendaEvent.description,
             options: agendaEvent.choices?.map(c => c.text) || [],
             eventSource: agendaEvent
         };
         pbUpdate = {
             politburoMeetingDetails: {
                 ...prev.politburoMeetingDetails,
                 agenda: ag,
                 simulation: null,
                 lastMeetingWeek: prev.week,
                 lastMeetingYear: prev.year
             },
             activePolitburoPrompt: {
                 title: agendaEvent.title,
                 description: agendaEvent.description,
                 agenda: ag
             },
             triggeredHistoricalEvents: [...(prev.triggeredHistoricalEvents || []), agendaEvent.id],
             logs: [`🏛️ Экстренное заседание Политбюро! На повестке: ${agendaEvent.title}`, ...prev.logs.filter(l => !l.startsWith("🏛️ Экстренное"))]
         };
      }

      // 5. Role-Specific Events (Non-activity related)
      if (eventRoll > 0.40 && eventRoll < 0.50 && !triggeredEvent) {
        let types = [];
        const role = prev.playerProfile?.adminRank;
        
        if (role === AdminRankId.CAT_1 || role === AdminRankId.CAT_2 || role === AdminRankId.CLERK_CENTRAL) {
            types = [
                { t: "📑 Аналитическая записка", d: "Вы подготовили блестящий отчет, на который сослались на самом верху. Начальство вами довольно.", e: { reputation: 10, promotionProgress: 20, score: 50 } },
                { t: "🚬 Кулуарные беседы", d: "Беседа в спецбуфете ЦК принесла вам несколько важных связей и ценных слухов.", e: { politicalCapital: 5, promotionProgress: 15, ambition: 5 } },
                { t: "🏛 Работа с союзными республиками", d: "Вы успешно загладили шероховатости во взаимодействии Центра и региона.", e: { stability: 5, promotionProgress: 15, loyalty: 5 } }
            ];
        } else if (role === AdminRankId.CAT_3 || role === AdminRankId.CLERK_OBKOM) {
            types = [
                { t: "📋 Подготовка Пленума Обкома", d: "Ваша черновая работа по сводке данных для доклада Первого секретаря была отмечена небольшой премией.", e: { reputation: 5, promotionProgress: 20, score: 30 } },
                { t: "🚗 Инспекционная поездка", d: "Выявив приписки в одном из районов, вы вовремя пресекли скандал на областном уровне.", e: { corruptionRisk: -0.05, promotionProgress: 15, politicalCapital: 5 } },
                { t: "🎭 Культурный фестиваль", d: "Вы успешно курировали размещение союзных артистов. Никаких накладок не произошло.", e: { reputation: 10, support: 5, promotionProgress: 10 } }
            ];
        } else {
            types = [
                { t: "🌾 Разверстка студентов", d: "Вы оперативно мобилизовали комсомольцев на сбор картофеля. План спасен.", e: { industrial: 5, support: 5, promotionProgress: 25, score: 40 } },
                { t: "🛠 Дефицитные трубы", d: "Через личные связи вы достали запчасти для котельной до наступления морозов.", e: { stability: 15, promotionProgress: 20, reputation: 10 } },
                { t: "🗣 Обуздание недовольных", d: "Ваша беседа в рабочем коллективе сняла назревавший социальный взрыв.", e: { stability: 20, promotionProgress: 20, score: 50 } }
            ];
        }
        
        const evt = types[Math.floor(Math.random() * types.length)];
        triggeredEvent = {
          id: `EVENT_ROLE_GENERIC_${Date.now()}`,
          title: evt.t,
          description: evt.d,
          effects: evt.e,
          historicalContext: "Повседневная рутина советского аппарата часто становилась ступенькой к повышению, если сотрудник проявлял усердие."
        };
      }

      // 6. Political Purges (Low chance, High impact)
      if (eventRoll > 0.95 && !triggeredEvent && currentPhase.id !== "thaw") {
        triggeredEvent = {
          id: "EVENT_PURGE",
          title: "🧹 Проверка Госконтроля",
          description: "В ваш регион прибыла комиссия из Центра. Ищут 'приписки' и 'местничество'. Многие товарищи уже лишились партбилетов. Нужно решить: сдать кого-то или рискнуть собой.",
          effects: { scandalRisk: 0.15, politicalCapital: -10, reputation: -5 },
          historicalContext: "Борьба с коррупцией часто использовалась как предлог для зачистки региональных элит от нелояльных элементов."
        };
      }

      // 7. Region-Specific Events (Triggered based on regionAssignment properties)
      if (prev.regionAssignment && !triggeredEvent && eventRoll < 0.25) {
        const region = REGIONS[prev.regionAssignment as keyof typeof REGIONS];
        if (region) {
          if (region.indWeight > 0.12) {
            // High Industrial Region
            triggeredEvent = {
              id: `REG_IND_${Date.now()}`,
              title: "🔧 Производственный сбой",
              description: `На крупнейшем предприятии региона (${region.name}) произошла серия поломок оборудования. Мобилизационный план под угрозой.`,
              choices: [
                { text: "Обвинить 'вредителей'", effects: { security: 10, stability: -5, ideology: 5, scandalRisk: 0.05 } },
                { text: "Запросить фонды на ремонт (8 ПК)", effects: { budget: -1000, stability: 10, score: 80, politicalCapital: -8 }, requires: { politicalCapital: 8 } },
                { text: "Задействовать скрытые резервы", effects: { planPressure: 0.2, industrial: 5, support: -10 } }
              ],
              historicalContext: "Промышленные гиганты были гордостью региональных властей, но любая авария могла стоить карьеры."
            };
          } else if (region.agriWeight > 0.09) {
            // High Agricultural Region
            triggeredEvent = {
              id: `REG_AGRI_${Date.now()}`,
              title: "🚜 Проблемы на посевной",
              description: `Парк сельхозтехники в ${region.name} изношен. Председатели колхозов жалуются на нехватку ГСМ.`,
              choices: [
                { text: "Изъять ГСМ у автобаз", effects: { support: -15, budget: 500, score: 60, stability: -5 } },
                { text: "Личный визит в поля", effects: { support: 10, prestige: 5, score: 40 } },
                { text: "Форсировать ремонт (5 ПК)", effects: { budget: -500, score: 100, politicalCapital: -5 }, requires: { politicalCapital: 5 } }
              ],
              historicalContext: "Аграрные обкомы постоянно маневрировали ресурсами между посевной и уборочной кампаниями."
            };
          } else if (region.resources.some(r => ["oil", "gas", "coal", "steel"].includes(r))) {
            // Resource / Heavy Industry Region
            triggeredEvent = {
              id: `REG_RESOURCE_${Date.now()}`,
              title: "⚒️ Ресурсный горизонт",
              description: `Геологи открыли новые пласты полезных ископаемых в ${region.name}. Центр требует немедленного освоения.`,
              choices: [
                { text: "Начать ударную стройку", effects: { budget: 2000, stability: -10, industrial: 15, score: 200 } },
                { text: "Потребовать инфраструктуры", effects: { stability: 15, support: 10, budget: -1000, politicalCapital: -5 } }
              ],
              historicalContext: "Открытие новых месторождений могло превратить захолустный регион во всесоюзную стройку."
            };
          } else if (region.polInfluence > 0.7) {
             // Politically Influential / Metro Region
             triggeredEvent = {
              id: `REG_POLITICAL_${Date.now()}`,
              title: "🏢 Аппаратные интриги",
              description: `В ${region.name} прибыла делегация из Москвы с негласной проверкой морального облика кадров.`,
              choices: [
                { text: "Организовать пышный прием", effects: { budget: -1500, politicalCapital: 10, reputation: 15, scandalRisk: 0.1 } },
                { text: "Проявить скромность", effects: { ideology: 10, stability: 5, scandalRisk: -0.05, politicalCapital: -5 } }
              ],
              historicalContext: "Близость к Центру давала большие возможности, но и требовала безупречного следования этикету номенклатуры."
            };
          }
        }
      }

      // Update monthly variables based on event
      const newTriggeredHistoricalEvents = [...prev.triggeredHistoricalEvents];
      if (triggeredEvent) {
        newTriggeredHistoricalEvents.push(triggeredEvent.id);
        if (triggeredEvent.effects) {
          if (triggeredEvent.effects.score) eventBonusScore += triggeredEvent.effects.score;
          if (triggeredEvent.effects.scandalRisk) eventScandalDelta += triggeredEvent.effects.scandalRisk;
        }
        careerEventsLogs.push(triggeredEvent.title);
      }

      // Archetype Multipliers
      let industrialMult = 1.0;
      let politicalMult = 1.0;
      if (prev.playerProfile?.archetype === Archetype.TECHNOCRAT) {
        industrialMult = 1.25;
        politicalMult = 0.85;
      } else if (prev.playerProfile?.archetype === Archetype.PARTY_ACTIVE) {
        politicalMult = 1.25;
        industrialMult = 0.85;
      }

      // Logic for score calculation
      let totalSovnarkhozEfficiencyMod = 1;
      let localismPenalty = 0;
      
      let updatedSovNarkhozSystem = { ...prev.sovNarkhozSystem };
      if (updatedSovNarkhozSystem.active) {
        let totalEff = 0;
        let totalLoc = 0;
        const newNarkhozes = updatedSovNarkhozSystem.narkhozes.map(n => {
          const newLoc = Math.min(100, n.localismInfluence + (Math.random() * 1.5));
          const newEff = Math.max(0, Math.min(100, n.efficiency + (updatedSovNarkhozSystem.coordinationCouncilActive ? 0.3 : -0.2) - (newLoc > 50 ? 0.5 : 0)));
          totalEff += newEff;
          totalLoc += newLoc;
          return { ...n, localismInfluence: newLoc, efficiency: newEff };
        });
        
        updatedSovNarkhozSystem.narkhozes = newNarkhozes;
        updatedSovNarkhozSystem.efficiency = newNarkhozes.length > 0 ? totalEff / newNarkhozes.length : 50;

        // Apply specific modifiers
        newNarkhozes.forEach(n => {
           const effMod = 0.8 + (n.efficiency / 100) * 0.4; // 0.8 to 1.2
           const locPenalty = n.localismInfluence > 60 ? (n.localismInfluence - 60) * 0.15 : 0;
           
           n.regions.forEach(rId => {
               if (updatedRegionalEconomies[rId]) {
                   updatedRegionalEconomies[rId].industrialOutput *= effMod;
                   updatedRegionalEconomies[rId].planFulfillment *= effMod;
                   updatedRegionalEconomies[rId].planFulfillment -= locPenalty;
                   
                   if (n.specialization === 'Тяжелая промышленность') {
                       updatedRegionalEconomies[rId].resources.minerals *= 1.2;
                   } else if (n.specialization === 'Легкая промышленность') {
                       updatedRegionalEconomies[rId].resources.consumer *= 1.2;
                   } else if (n.specialization === 'Добывающая промышленность') {
                       updatedRegionalEconomies[rId].resources.energy *= 1.2;
                   } else if (n.specialization === 'Машиностроение') {
                       updatedRegionalEconomies[rId].resources.military *= 1.2;
                   } else if (n.specialization === 'Сельское хозяйство') {
                       updatedRegionalEconomies[rId].resources.food *= 1.2;
                   }
               }
           });
        });

        // Regions not in any Narkhoz suffer a penalty due to dismantled central ministries
        Object.keys(updatedRegionalEconomies).forEach(rId => {
           const inNarkhoz = newNarkhozes.some(n => n.regions.includes(rId));
           if (!inNarkhoz) {
               updatedRegionalEconomies[rId].industrialOutput *= 0.85;
               updatedRegionalEconomies[rId].planFulfillment -= 8;
           }
        });
      }

      const totalPlanFulfillment = Object.values(updatedRegionalEconomies).length > 0 
        ? Object.values(updatedRegionalEconomies).reduce((acc, r) => acc + r.planFulfillment, 0) / Object.values(updatedRegionalEconomies).length 
        : 100;

      const planFulfillmentRoll = totalPlanFulfillment;
      const planScore = Math.max(0, (planFulfillmentRoll - 95)) * 2; // High score only for overfulfillment
      const politicalBase = 0; // No passive gain
      const repScore = 0;      // No passive gain
      
      const monthlyScoreGain = planScore; // Only plan overfulfillment gives passive-ish score
      let newScore = prev.score + monthlyScoreGain + eventBonusScore + eventPenaltyScore;
      newScandalRisk = Math.min(1, Math.max(0, newScandalRisk + eventScandalDelta));

      // Promotion Eligibility Check
      const isPlanOk = planFulfillmentRoll >= 90;
      const isLoyaltyOk = (prev.playerProfile?.loyalty || 0) >= 65;
      const isReputationOk = (prev.playerProfile?.reputation || 0) >= 60;
      const isScandalSafe = (prev.playerProfile?.scandalRisk || 0) < 0.25;
      const isSupportOk = prev.support >= 55;

      const adminRank = prev.playerProfile?.adminRank || AdminRankId.CAT_4;
      
      // Eligibility based on user vertical instructions
      const checkPartyEligibility = (targetRank: PartyRankId): boolean => {
        if (targetRank === PartyRankId.POLITBURO_MEMBER) {
          return adminRank === AdminRankId.CAT_1 || adminRank === AdminRankId.CAT_2;
        }
        if (targetRank === PartyRankId.POLITBURO_CANDIDATE) {
          return adminRank === AdminRankId.CAT_1 || adminRank === AdminRankId.CAT_2 || adminRank === AdminRankId.CAT_3;
        }
        if (targetRank === PartyRankId.CC_MEMBER || targetRank === PartyRankId.CC_CANDIDATE) {
          return adminRank === AdminRankId.CAT_2 || adminRank === AdminRankId.CAT_3 || adminRank === AdminRankId.CAT_4;
        }
        return true; // Ordinary members
      };

      const isEligibleForPromotion = isPlanOk && isLoyaltyOk && isReputationOk && isScandalSafe && isSupportOk;

      // Rivals check (AI competitors simulation)
      const maxCareerCompetitor = Math.min(newScore + 500, (prev.year - 1960) * 800 + Math.random() * 400);
      const rivalLag = newScore < maxCareerCompetitor;

      // Check level up with scandal and rival obstacles
      let newLevelIdx = prev.levelIdx;
      let careerLogAddition: string[] = [];
      let nextPartyRank = prev.playerProfile?.partyRank || PartyRankId.ORDINARY_MEMBER;

      if (newLevelIdx < PARTY_TIERS.length - 1 && newScore >= PARTY_TIERS[newLevelIdx + 1].scoreThreshold) {
        const nextRankId = PARTY_TIERS[newLevelIdx + 1].id;
        if (isEligibleForPromotion && checkPartyEligibility(nextRankId)) {
          const scandalCheck = Math.random() > newScandalRisk;
          const rivalCheck = !rivalLag || Math.random() > 0.4;
          
          if (scandalCheck && rivalCheck) {
            newLevelIdx += 1;
            nextPartyRank = PARTY_TIERS[newLevelIdx].id;
            careerLogAddition = [`🏛 ПАРТИЙНОЕ ПОВЫШЕНИЕ: Вы теперь ${PARTY_TIERS[newLevelIdx].name}! Ваше влияние растет.`];
            newScandalRisk = Math.max(0, newScandalRisk - 0.1); 
          } else if (!scandalCheck) {
            careerLogAddition = [`🚨 СКАНДАЛ! Комитет Партийного Контроля блокировал ваше продвижение в Партии.`];
            newScandalRisk += 0.1;
          } else {
            careerLogAddition = [`📈 ПАРТИЙНАЯ БОРЬБА: В Политбюро утвердили другого кандидата.`];
          }
        } else if (!checkPartyEligibility(nextRankId)) {
          careerLogAddition = [`⚠️ КАРЬЕРНЫЙ ТУПИК: Для продвижения на ранг ${PARTY_TIERS[newLevelIdx + 1].name} требуется более высокая административная должность.`];
        } else {
          // Log why promotion failed if score was enough
          const reasons = [];
          if (!isPlanOk) reasons.push("низкие показатели плана");
          if (!isLoyaltyOk) reasons.push("недостаточная лояльность фракции");
          if (!isReputationOk) reasons.push("низкая репутация");
          if (!isScandalSafe) reasons.push("риск скандала");
          if (!isSupportOk) reasons.push("отсутствие поддержки блока");
          
          careerLogAddition = [`⚠️ ПАРТИЙНАЯ ЗАДЕРЖКА: Ваше выдвижение отложено. Причины: ${reasons.join(", ")}.`];
        }
      }

      // Admin Promotion Logic (Simpler, based on score and vacancy)
      let nextAdminRank = prev.playerProfile?.adminRank || AdminRankId.CAT_4;
      let newOrgName = prev.playerProfile?.currentOrgName;
      if (nextAdminRank !== AdminRankId.CAT_1 && Math.random() < 0.02) {
         const currentAdminIdx = ADMIN_TIERS.findIndex(t => t.id === nextAdminRank);
         if (currentAdminIdx > 0 && newScore > ADMIN_TIERS[currentAdminIdx - 1].scoreThreshold) {
            nextAdminRank = ADMIN_TIERS[currentAdminIdx - 1].id;
            // Let's assume generic promotion to next org for player for now
            if (nextAdminRank === AdminRankId.CAT_3) newOrgName = "Обком";
            if (nextAdminRank === AdminRankId.CAT_2) newOrgName = "ЦА Республики";
            if (nextAdminRank === AdminRankId.CAT_1) newOrgName = "ЦА Союза";
            careerLogAddition.push(`👔 АДМИНИСТРАТИВНОЕ ПАЗНАЧЕНИЕ: Вы переведены на пост категории ${ADMIN_TIERS[currentAdminIdx - 1].category} - ${ADMIN_TIERS[currentAdminIdx - 1].name}!`);
         }
      }

      // Update Player Employee Record
      if (prev.playerProfile) {
          const empIndex = currentEmployees.findIndex(e => e.id === prev.playerProfile!.id);
          if (empIndex >= 0) {
              currentEmployees[empIndex] = {
                  ...currentEmployees[empIndex],
                  orgName: newOrgName || currentEmployees[empIndex].orgName,
                  rank: nextAdminRank,
                  influence: (prev.playerProfile.influence || 0) + 10 // Simplified
              };
          }
          const ccIndex = updatedCC.findIndex(e => e.id === prev.playerProfile!.id);
          if (ccIndex >= 0) {
              updatedCC[ccIndex] = {
                  ...updatedCC[ccIndex],
                  partyPosition: PARTY_TIERS.find(t => t.id === nextPartyRank)?.name || nextPartyRank,
                  position: PARTY_TIERS.find(t => t.id === nextPartyRank)?.name || nextPartyRank,
                  adminPosition: nextAdminRank,
                  influence: (prev.playerProfile.influence || 0) + 10
              };
          }
      }

      // Update corruption and other stats
      const corruptionGrowth = 0.015 * currentPhase.corruptionMult;
      const newCorruptionRisk = Math.min(10, prev.corruptionRisk + corruptionGrowth);

      // Periodic Mechanics
      let newPlenumCounter = prev.plenumMonthsCounter + 1;
      let newPlenumOpen = prev.isRegionalPlenumOpen;
      let plenumLogs: string[] = [];
      if (newPlenumCounter >= 6 && !newPlenumOpen) {
        newPlenumCounter = 0;
        newPlenumOpen = true;
        plenumLogs = ["🏛 Созыв пленума обкома: вынесите инициативы (вкладка Райком/Обком)."];
      }

      // Random Petitions
      const newPetitions = [...prev.petitions];
      if (Math.random() < 0.4) {
        const sources = ["Завод «Красный пролетарий»", "Колхоз «Рассвет»", "Жилкомбинат #4"];
        const texts = [
          "Требование снизить нормы выработки; угроза забастовки.",
          "Жалоба на недопоставку запчастей для тракторного парка.",
          "Очереди и ветхое жильё — просьба о вмешательстве парткома."
        ];
        const idx = Math.floor(Math.random() * sources.length);
        newPetitions.push({
          id: `PET_${Date.now()}`,
          source: sources[idx],
          text: texts[idx]
        });
        if (newPetitions.length > 8) newPetitions.shift();
      }

      // Demotion / Firing Mechanic
      if (prev.playerProfile && (prev.playerProfile.loyalty < 20 || prev.stability < 15)) {
        if (newLevelIdx > 0) {
          newLevelIdx -= 1;
          careerLogAddition.push(`📉 ПОНИЖЕНИЕ: Партия разочарована вашей некомпетентностью. Вы переведены на ранг пониже.`);
          newScandalRisk += 0.2;
        } else if (prev.playerProfile.loyalty < 5) {
          careerLogAddition.push(`🚨 ОТСТАВКА: Вас исключили из партии и сняли со всех постов.`);
        }
      }

      // Age logic
      let playerAge = prev.playerProfile?.age || 35;
      if (newMonth === 1) {
        playerAge += 1;
      }

      // Annual Attestation Trigger
      let isAttestationTriggered = false;
      let selectedQuestions: any[] = [];
      if (newMonth === 12 && newWeek === 1 && (prev.playerProfile?.participateInControls ?? true)) {
        isAttestationTriggered = true;
        // Filter questions by year and level
        selectedQuestions = QUESTIONS
          .filter(q => newYear >= q.minYear && newYear <= q.maxYear)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3);
      }

      // Monthly Budget Simulation
      const oilPriceTrend = (Math.random() - 0.5) * 2;
      const newOilPrice = Math.max(10, Math.min(40, prev.globalOilPrice + oilPriceTrend));

      // Budget and Economics Core Logic
      const isKosygin = prev.year >= 1965;
      
      // Scaling down budget to ~78-100 billion run rate for realism
      // Expressed in thousands of rubles (78 000 000 тыс руб / год -> ~1 500 000 в неделю)
      const baseIncomeScale = Math.max(1400000, Math.min(1800000, 1500000 * (prev.quarterlyPlanFulfillment / 100))); 
      const baseExpenseScale = baseIncomeScale * 0.94 * (0.8 + (prev.planPressure * 0.2));

      // 1.5M thousands/week * 52 = 78 billion items/year

      const turnoverShare = isKosygin ? 0.38 : 0.407;
      const profitShare = isKosygin ? 0.25 : 0.194;
      const incomeTaxShare = isKosygin ? 0.055 : 0.06;
      const agriTaxShare = isKosygin ? 0.004 : 0.005;
      const loansShare = isKosygin ? 0.025 : 0.012;
      const socInsuranceShare = isKosygin ? 0.052 : 0.049;
      const otherRevShare = 1 - (turnoverShare + profitShare + incomeTaxShare + agriTaxShare + loansShare + socInsuranceShare);

      let turnoverTax = baseIncomeScale * turnoverShare;
      let profitDeductions = baseIncomeScale * profitShare;

      // New Tax Reform integration
      if (prev.profitTaxRate && prev.profitTaxRate > 0) {
        const reducedRate = prev.turnoverTaxRate !== undefined ? prev.turnoverTaxRate : 10;
        turnoverTax = (baseIncomeScale * turnoverShare) * (reducedRate / 25.0);
        const rate = prev.profitTaxRate / 100;
        const concealment = (prev.corruptionRisk || 0) / 150;
        profitDeductions = (baseIncomeScale * profitShare) * rate * (1 - Math.min(0.7, concealment));
      }

      const incomeTax = baseIncomeScale * incomeTaxShare;
      const agriTax = baseIncomeScale * agriTaxShare;
      const stateLoans = baseIncomeScale * loansShare;
      const socialInsurance = baseIncomeScale * socInsuranceShare;
      const otherRevenue = baseIncomeScale * otherRevShare;

      let income = turnoverTax + profitDeductions + incomeTax + agriTax + stateLoans + socialInsurance + otherRevenue;

      // Small business and cooperatives tax contribution
      if (prev.cooperativesActive && prev.cooperativesCount) {
        income += prev.cooperativesCount * 0.5;
      }
      if (prev.privateSectorActive && prev.privateBusinessCount) {
        income += prev.privateBusinessCount * 2.0;
      }

      const economyShare = isKosygin ? 0.47 : 0.45;
      const socialShare = isKosygin ? 0.32 : 0.30;
      const defenseShare = isKosygin ? 0.18 : 0.20;
      const adminShare = 1 - (economyShare + socialShare + defenseShare);

      const economyExp = baseExpenseScale * economyShare;
      const socialExp = baseExpenseScale * socialShare;
      const defenseExp = baseExpenseScale * defenseShare;
      const adminExp = baseExpenseScale * adminShare;

      const expenses = economyExp + socialExp + defenseExp + adminExp;

      const distribution = {
         unionIncome: income * 0.43,
         republicIncome: income * 0.37,
         localIncome: income * 0.20,
         unionExpenses: expenses * 0.44,
         republicExpenses: expenses * 0.36,
         localExpenses: expenses * 0.20
      };

      // Five-Year Plan Logic
      let newFiveYearPlan = prev.fiveYearPlan ? JSON.parse(JSON.stringify(prev.fiveYearPlan)) : null;

      let myRegionGrowth = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
      let myRegionTotal = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
      let myRegBudget = 0;
      if (prev.regionAssignment) {
        Object.values(updatedRegionalEconomies).forEach(rep => {
          if (rep.republicId === prev.regionAssignment) { 
            myRegionTotal = rep.resources;
            myRegBudget = rep.budget;
            rep.oblasts.forEach(o => {
               o.raions.forEach(r => {
                 r.factories.forEach(f => {
                    const out = f.plan * f.efficiency / 100;
                    if(f.type === "energy") myRegionGrowth.energy += out;
                    else if(f.type === "extraction" || f.type === "heavy") myRegionGrowth.minerals += out;
                    else if(f.type === "agri") myRegionGrowth.food += out;
                    else if(f.type === "light" || f.type === "electronics" || f.type === "chemical") myRegionGrowth.consumer += out;
                    else if(f.type === "military") myRegionGrowth.military += out;
                 });
               });
            });
            return; 
          }
          rep.oblasts.forEach(obl => {
            if (obl.oblastId === prev.regionAssignment) { 
               myRegionTotal = obl.resources; 
               myRegBudget = obl.budget;
               obl.raions.forEach(r => {
                  r.factories.forEach(f => {
                    const out = f.plan * f.efficiency / 100;
                    if(f.type === "energy") myRegionGrowth.energy += out;
                    else if(f.type === "extraction" || f.type === "heavy") myRegionGrowth.minerals += out;
                    else if(f.type === "agri") myRegionGrowth.food += out;
                    else if(f.type === "light" || f.type === "electronics" || f.type === "chemical") myRegionGrowth.consumer += out;
                    else if(f.type === "military") myRegionGrowth.military += out;
                  });
               });
               return; 
            }
          });
        });
      }

      if (!newFiveYearPlan || (newYear > newFiveYearPlan.endYear && newFiveYearPlan.isCompleted)) {
        newFiveYearPlan = {
          startYear: newYear,
          endYear: newYear + 4,
          goals: {
            energy: Math.max(10, totalUnionProd.energy) * 52 * 5 * 1.15,
            minerals: Math.max(10, totalUnionProd.minerals) * 52 * 5 * 1.15,
            food: Math.max(10, totalUnionProd.food) * 52 * 5 * 1.15,
            consumer: Math.max(10, totalUnionProd.consumer) * 52 * 5 * 1.15,
            military: Math.max(10, totalUnionProd.military) * 52 * 5 * 1.15,
            factories: 50 // Union-wide construction goal
          },
          progress: { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0, factories: 0 },
          regionGoals: {
            energy: myRegionGrowth.energy > 0 ? (myRegionGrowth.energy * 52 * 5 * 1.25) : 0,
            minerals: myRegionGrowth.minerals > 0 ? (myRegionGrowth.minerals * 52 * 5 * 1.25) : 0,
            food: myRegionGrowth.food > 0 ? (myRegionGrowth.food * 52 * 5 * 1.25) : 0,
            consumer: myRegionGrowth.consumer > 0 ? (myRegionGrowth.consumer * 52 * 5 * 1.25) : 0,
            military: myRegionGrowth.military > 0 ? (myRegionGrowth.military * 52 * 5 * 1.25) : 0,
            factories: 5 // Regional construction quota
          },
          regionProgress: { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0, factories: 0 },
          isCompleted: false,
          rewardClaimed: false
        };
        careerLogAddition.push(`📋 ГОСПЛАН: Утвержден новый план на ${newFiveYearPlan.startYear}-${newFiveYearPlan.endYear} гг.`);
      }

      let extraRep = 0;
      let extraScore = 0;

      if (!newFiveYearPlan.isCompleted) {
        newFiveYearPlan.progress.energy += totalUnionProd.energy;
        newFiveYearPlan.progress.minerals += totalUnionProd.minerals;
        newFiveYearPlan.progress.food += totalUnionProd.food;
        newFiveYearPlan.progress.consumer += totalUnionProd.consumer;
        newFiveYearPlan.progress.military += totalUnionProd.military;

        if (newFiveYearPlan.regionProgress) {
          newFiveYearPlan.regionProgress.energy += myRegionGrowth.energy;
          newFiveYearPlan.regionProgress.minerals += myRegionGrowth.minerals;
          newFiveYearPlan.regionProgress.food += myRegionGrowth.food;
          newFiveYearPlan.regionProgress.consumer += myRegionGrowth.consumer;
          newFiveYearPlan.regionProgress.military += myRegionGrowth.military;
        }

        if (newYear > newFiveYearPlan.endYear) {
          const isUnionSuccess = Object.keys(newFiveYearPlan.goals).every(k => 
            (newFiveYearPlan.progress as any)[k] >= (newFiveYearPlan.goals as any)[k]
          );
          
          let isRegionSuccess = true;
          if (newFiveYearPlan.regionGoals && newFiveYearPlan.regionProgress) {
            isRegionSuccess = Object.keys(newFiveYearPlan.regionGoals).every(k => 
              (newFiveYearPlan.regionProgress as any)[k] >= (newFiveYearPlan.regionGoals as any)[k]
            );
          }

          newFiveYearPlan.isCompleted = true;

          if (isUnionSuccess && isRegionSuccess && !newFiveYearPlan.rewardClaimed) {
             careerLogAddition.push(`🏅 ПЯТИЛЕТКА ВЫПОЛНЕНА! Ваш регион и страна достигли целей.`);
             extraRep += 30;
             extraScore += 1000;
             if (prev.playerProfile) prev.playerProfile.promotionProgress += 50;
             newFiveYearPlan.rewardClaimed = true;
          } else if (!isUnionSuccess && !newFiveYearPlan.rewardClaimed) {
             careerLogAddition.push(`🚨 ПРОВАЛ ПЯТИЛЕТКИ. Выговор по партийной линии.`);
             extraRep -= 25;
             if (prev.playerProfile) {
                prev.playerProfile.loyalty -= 20;
                newScandalRisk += 0.2;
             }
             newFiveYearPlan.rewardClaimed = true;
          }
        }
      }

      // --- CONSUMPTION MODULE ---
      // Population logic: norms scale with total workers and urbanization
      const popFoodNorm = totalWorkers * 0.0002 + 250; 
      const popConsumerNorm = totalWorkers * 0.00015 + 180;
      const popEnergyNorm = totalWorkers * 0.00008 + 80; // SIGNIFICANTLY REDUCED norms for energy

      // Available pool from stocks (Resources represent millions of tons, billion kWh etc)
      // We look at the Current Production + a slice of existing Stocks (Reservoirs)
      const availableFood = totalUnionProd.food + (newUnionResources.food * 0.15); 
      const availableConsumer = totalUnionProd.consumer + (newUnionResources.consumer * 0.15);
      const availablePopEnergy = (totalUnionProd.energy + newUnionResources.energy * 0.15) * 0.65; // Increased share for population

      const popFoodNormWeekly = popFoodNorm * 0.25;
      const popConsumerNormWeekly = popConsumerNorm * 0.25;
      const popEnergyNormWeekly = popEnergyNorm * 0.25;

      const foodDeficit = Math.max(0, popFoodNormWeekly - availableFood) / popFoodNormWeekly * 100;
      const consumerDeficit = Math.max(0, popConsumerNormWeekly - availableConsumer) / popConsumerNormWeekly * 100;
      const energyDeficit = Math.max(0, popEnergyNormWeekly - availablePopEnergy) / popEnergyNormWeekly * 100;

      const popDeficitAvg = (foodDeficit + consumerDeficit + energyDeficit) / 3;
      
      let popSupportMod = 0;
      let popStabilityMod = 0;
      let migration = 0;
      let localProtests = false;
      let massUnrest = false;

      // ACTUALLY SUBTRACT FROM RESOURCES (Weekly share)
      newUnionResources.food = Math.max(0, newUnionResources.food - popFoodNormWeekly); 
      newUnionResources.consumer = Math.max(0, newUnionResources.consumer - popConsumerNormWeekly);
      newUnionResources.energy = Math.max(0, newUnionResources.energy - popEnergyNormWeekly);

      if (popDeficitAvg > 60) {
        popSupportMod -= 5.0;
        popStabilityMod -= 5.0;
        massUnrest = true;
        careerLogAddition.push("🚨 КРИТИЧЕСКИЙ ДЕФИЦИТ: Массовые волнения на почве нехватки базовых товаров!");
      } else if (popDeficitAvg > 30) {
        popSupportMod -= 2.0;
        popStabilityMod -= 1.5;
        localProtests = true;
        careerLogAddition.push("⚠️ ДЕФИЦИТ ТОВАРОВ: Зафиксированы забастовки и проверки снабжения.");
      } else if (popDeficitAvg > 10) {
        popSupportMod -= 0.5;
        migration += 1;
        careerLogAddition.push("📉 ПРОБЛЕМЫ СНАБЖЕНИЯ: Рост очередей в магазинах.");
      }

      // Enterprise logic
      const indEnergyNorm = totalFactories * 0.15 + 120; // SIGNIFICANTLY REDUCED norms for industry
      const indMineralsNorm = totalFactories * 0.5 + 450;

      const availableIndEnergy = (totalUnionProd.energy + newUnionResources.energy * 0.15) * 0.35; 
      const availableIndMinerals = totalUnionProd.minerals + (newUnionResources.minerals * 0.15);

      const indEnergyNormWeekly = indEnergyNorm * 0.25;
      const indMineralsNormWeekly = indMineralsNorm * 0.25;

      const indEnergyDeficit = Math.max(0, indEnergyNormWeekly - availableIndEnergy) / indEnergyNormWeekly * 100;
      const indMineralsDeficit = Math.max(0, indMineralsNormWeekly - availableIndMinerals) / indMineralsNormWeekly * 100;
      
      const indDeficitAvg = (indEnergyDeficit + indMineralsDeficit) / 2;
      let indEfficiencyMod = 0;

      // SUBTRACT FROM RESOURCES (Enterprise share)
      newUnionResources.energy = Math.max(0, newUnionResources.energy - indEnergyNormWeekly);
      newUnionResources.minerals = Math.max(0, newUnionResources.minerals - indMineralsNormWeekly);

      if (indDeficitAvg > 40) {
        indEfficiencyMod -= 15.0;
        careerLogAddition.push("🏭 ОСТАНОВКА ПРОИЗВОДСТВА: Острая нехватка сырья и энергии для заводов!");
      } else if (indDeficitAvg > 15) {
        indEfficiencyMod -= 5.0;
        careerLogAddition.push("⚙️ ЭКОНОМИЯ РЕСУРСОВ: Промышленность работает с перебоями.");
      }

      // Apply modifications
      let newStability = Math.max(0, Math.min(100, prev.stability + popStabilityMod));
      let newSupport = Math.max(0, Math.min(100, prev.support + popSupportMod));
      const industrialMod = Math.max(0, Math.min(100, prev.industrial + indEfficiencyMod));

      const newConsumptionBase = {
        populationDeficit: { food: foodDeficit, consumer: consumerDeficit, energy: energyDeficit },
        enterpriseDeficit: { energy: indEnergyDeficit, minerals: indMineralsDeficit, populationEffects: { migration, localProtests, massUnrest } },
        norms: {
          popFood: popFoodNorm,
          popConsumer: popConsumerNorm,
          popEnergy: popEnergyNorm,
          indEnergy: indEnergyNorm,
          indMinerals: indMineralsNorm
        },
        log: []
      };

      Object.keys(newDetailedGrowth).forEach(res => {
         newDetailedResources[res] = Math.max(0, (newDetailedResources[res] || 0) + newDetailedGrowth[res]);
         newDetailedResources[res] *= 0.99; // 1% weekly consumption/depreciation 
      });

      const newBarterDeals = [...prev.barterDeals];
      newBarterDeals.forEach(deal => {
        if (deal.status === 'in_transit') {
          deal.turnsLeft -= 1;
          if (deal.turnsLeft <= 0) {
            const failChance = deal.useTolkach ? 0.05 : 0.15;
            if (Math.random() < failChance) {
              deal.status = 'failed';
              deal.failureReason = 'Транспортная накладка';
              if (Math.random() < 0.2) {
                newScandalRisk += 0.05;
                nextMonthLogs.push(`❌ Внимание ОБХСС: Бартерная сделка сорвалась. Растет подозрительность. (${deal.targetName})`);
              } else {
                nextMonthLogs.push(`⚠️ Срыв поставок по бартеру в ${deal.targetName}. Ресурсы потеряны.`);
              }
            } else {
              deal.status = 'completed';
              nextMonthLogs.push(`✅ Успешный бартер с ${deal.targetName}. Получено: ${deal.requestedAmount.toFixed(1)} ${deal.requestedResource}.`);
              
              let destObj: any = null;
              if (deal.sourceType === 'republic' && updatedRegionalEconomies[deal.sourceId]) {
                 destObj = updatedRegionalEconomies[deal.sourceId];
              } else {
                for (const repId in updatedRegionalEconomies) {
                  const rep = updatedRegionalEconomies[repId];
                  if (deal.sourceType === 'oblast') {
                      const obl = rep.oblasts.find((o: any) => o.oblastId === deal.sourceId);
                      if (obl) { destObj = obl; break; }
                  } else if (deal.sourceType === 'raion') {
                      for (const obl of rep.oblasts) {
                          const rai = obl.raions.find((r: any) => r.raionId === deal.sourceId);
                          if (rai) { destObj = rai; break; }
                      }
                      if (destObj) break;
                  }
                }
              }
              if (destObj && destObj.resources) {
                destObj.resources[deal.requestedResource] = (destObj.resources[deal.requestedResource] || 0) + deal.requestedAmount;
              }
            }
          }
        }
      });

      const currentAwards = prev.awards || [];
      const newAwards = [...currentAwards];
      
      let awardInfluenceBonus = 0;
      let awardPrestigeBonus = 0;
      let awardLoyaltyBonus = 0;
      let awardReputationBonus = 0;

      const checkAward = (
        id: string,
        title: string,
        description: string,
        emoji: string,
        flavorText: string,
        bonusText: string,
        condition: boolean,
        statsBoost: () => void
      ) => {
        if (!newAwards.some(a => a.id === id) && condition) {
          newAwards.push({
            id,
            title,
            description,
            emoji,
            flavorText,
            bonusText,
            awardedAtWeek: newWeek,
            awardedAtMonth: newMonth,
            awardedAtYear: newYear
          });
          nextMonthLogs.push(`🎖️ НАГРАЖДЕНИЕ: Вы удостоены награды — «${title}»!`);
          statsBoost();
        }
      };

      // 1. Медаль "За трудовую доблесть"
      checkAward(
        "medal_labor_valour",
        "Медаль «За трудовую доблесть»",
        "За самоотверженный творческий труд, перевыполнение норм и планов, повышение производительности труда.",
        "🎖️",
        "«Труд в СССР есть дело чести, дело славы, дело доблести и геройства!»",
        "+10 Влияния, +5 Репутации",
        myRegBudget >= 300000 && prev.stability >= 85,
        () => {
          awardInfluenceBonus += 10;
          awardReputationBonus += 5;
        }
      );

      // 2. Орден Дружбы Народов
      const completedBartersCount = newBarterDeals.filter(d => d.status === 'completed').length;
      checkAward(
        "order_friendship",
        "Орден Дружбы Народов",
        "За заслуги в укреплении межнационального и экономического содружества социалистических республик.",
        "🤝",
        "«Взаимная координация и плановый обмен способствуют сплочению советских людей.»",
        "+20 Влияния, +10 Репутации",
        completedBartersCount >= 5,
        () => {
          awardInfluenceBonus += 20;
          awardReputationBonus += 10;
        }
      );

      // 3. Орден «Знак Почета»
      checkAward(
        "order_badge_honor",
        "Орден «Знак Почета»",
        "За высокие показатели в производстве, научно-исследовательской и общественно-культурной деятельности.",
        "🎖️",
        "«Ударными темпами двигайте вперед плановое снабжение и партийную работу!»",
        "+15 Влияния, +10 Репутации, +5 Лояльности",
        prev.support >= 90 && (prev.playerProfile?.reputation ?? 0) >= 85,
        () => {
          awardInfluenceBonus += 15;
          awardReputationBonus += 10;
          awardLoyaltyBonus += 5;
        }
      );

      // 4. Орден Трудового Красного Знамени
      checkAward(
        "order_labor",
        "Орден Трудового Красного Знамени",
        "За большие трудовые заслуги перед Советским государством и обществом в области промышленности и строительства.",
        "🚩",
        "«Славный рабочий класс и крестьянство выполняют великие планы партии вопреки любым трудностям.»",
        "+25 Влияния, +15 Репутации",
        prev.stability >= 92 && totalPlanFulfillment >= 110,
        () => {
          awardInfluenceBonus += 25;
          awardReputationBonus += 15;
        }
      );

      // 5. Орден Ленина
      checkAward(
        "order_lenin",
        "Орден Ленина",
        "Высшая государственная награда Союза ССР за исключительные достижения в руководстве, планировании и народном строительстве.",
        "🏅",
        "«Ленин — жил, Ленин — жив, Ленин — будет жить!»",
        "+40 Влияния, +20 Лояльности, +15 Престижа",
        (newFiveYearPlan?.isCompleted && totalPlanFulfillment >= 110) && (newScore + extraScore >= 4500),
        () => {
          awardInfluenceBonus += 40;
          awardLoyaltyBonus += 20;
          awardPrestigeBonus += 15;
        }
      );

      // 6. Герой Социалистического Труда
      checkAward(
        "hero_labor",
        "Золотая Звезда «Герой Социалистического Труда»",
        "Высшая степень отличия за исключительные трудовые заслуги, выразившиеся в новаторстве и перевыполнении планов.",
        "⭐",
        "«Героям Социалистического Труда — слава и всенародный почет в веках!»",
        "+50 Влияния, +30 Репутации, +25 Лояльности",
        prev.quarterlyPlanFulfillment >= 125 && (newScore + extraScore >= 7000),
        () => {
          awardInfluenceBonus += 50;
          awardReputationBonus += 30;
          awardLoyaltyBonus += 25;
        }
      );

      // 7. Foreign Relations update (COMECON requests)
      let newForeignRelations = { ...prev.foreignRelations };
      let updatedRequests = [];
      let foreignLogs = [];

      if (prev.playerProfile?.partyRank === PartyRankId.POLITBURO_MEMBER || prev.playerProfile?.partyRank === PartyRankId.POLITBURO_CANDIDATE) {
          // Process existing requests
          for (const req of newForeignRelations.activeRequests) {
              if (req.expiresInWeeks > 1) {
                  updatedRequests.push({ ...req, expiresInWeeks: req.expiresInWeeks - 1 });
              } else {
                  // Expired! Penalty to international prestige
                  newForeignRelations.internationalPrestige = Math.max(0, newForeignRelations.internationalPrestige - 5);
                  foreignLogs.push(`📉 Запрос от ${req.country} проигнорирован. Потерян международный престиж.`);
              }
          }

          // Random chance for new request (approx 1 per 2 months = 1/8 weeks = 12.5% chance per week)
          if (Math.random() < 0.125 && updatedRequests.length < 3) {
              const countries = ["ГДР", "ПНР", "ЧССР", "ВНР", "СРР", "НРБ", "Куба", "МНР", "СРВ"];
              const randomCountry = countries[Math.floor(Math.random() * countries.length)];
              const resTypes: ("energy"|"minerals"|"food"|"military"|"consumer")[] = ["energy", "minerals", "food", "military", "consumer"];
              const randomRes = resTypes[Math.floor(Math.random() * resTypes.length)];
              const reqAmount = 100 + Math.floor(Math.random() * 400); // 100-500
              const isUrgent = Math.random() < 0.3;

              updatedRequests.push({
                  id: `comecon_req_${Date.now()}`,
                  country: randomCountry,
                  resource: randomRes,
                  amount: reqAmount,
                  prestigeReward: isUrgent ? 10 : 5,
                  politicalCapitalReward: isUrgent ? 5 : 2,
                  expiresInWeeks: isUrgent ? 2 : 4,
                  title: `Братская помощь: ${randomCountry}`,
                  description: `Правительство ${randomCountry} запрашивает срочную поддержку ресурсами (${randomRes}) в размере ${reqAmount} ед. для выполнения их пятилетнего плана.`
              });
              foreignLogs.push(`🌍 Поступил новый запрос по линии СЭВ от ${randomCountry}.`);
          }
          newForeignRelations.activeRequests = updatedRequests;
      }

      // IDEOLOGY CAMPAIGNS & DYNAMICS
      let newIdeologyState = { ...prev.ideologyState };
      let newSocialMood = { ...prev.socialMood };
      let updatedCampaigns = [];
      let campaignBudgetCost = 0;
      let campaignPcCost = 0;
      
      if (prev.ideologySystemEnabled) {
          // Pass time for campaigns
          for (const camp of prev.activeCampaigns) {
              const template = IDEOLOGICAL_CAMPAIGNS.find(t => t.id === camp.templateId);
              if (!template) continue;
              
              // Apply week effects
              template.effectSliders.forEach(eff => {
                  newIdeologyState[eff.sliderName] = Math.max(-100, Math.min(100, newIdeologyState[eff.sliderName] + (eff.deltaPerWeek * camp.intensity)));
              });
              
              template.effectMoods.forEach(eff => {
                  newSocialMood[eff.groupName] = Math.max(-100, Math.min(100, newSocialMood[eff.groupName] + (eff.deltaPerWeek * camp.intensity)));
              });
              
              campaignBudgetCost += (template.costPerWeek.budget * camp.intensity);
              campaignPcCost += (template.costPerWeek.politicalCapital * camp.intensity);
              
              if (template.prestigePerWeek) awardPrestigeBonus += template.prestigePerWeek * camp.intensity;
              
              const weeksLeft = camp.weeksRemaining - 1;
              if (weeksLeft > 0) {
                 updatedCampaigns.push({ ...camp, weeksRemaining: weeksLeft, weeksActive: camp.weeksActive + 1 });
              } else {
                 nextMonthLogs.push(`✅ Идеологическая кампания "${camp.name}" завершена.`);
              }
          }
          
          // Passive mood drift based on economics/deficits
          if (popDeficitAvg > 20) {
              newSocialMood.workers = Math.max(-100, newSocialMood.workers - 1);
              newSocialMood.peasants = Math.max(-100, newSocialMood.peasants - 1);
          }
          if (popDeficitAvg < 10 && myRegBudget > 0) {
              newSocialMood.workers = Math.min(100, newSocialMood.workers + 0.5);
              newSocialMood.partyNomenklatura = Math.min(100, newSocialMood.partyNomenklatura + 0.5);
          }
          
          // Ideology Crisis Event
          const hasLowMood = Object.values(newSocialMood).some(v => typeof v === 'number' && v <= -60);
          if (hasLowMood && Math.random() < 0.1) {
              nextMonthLogs.push(`🚨 ИДЕОЛОГИЧЕСКИЙ КРИЗИС: Одно или несколько сословий крайне недовольны текущей политикой партии!`);
              newStability -= 10;
              newScandalRisk += 0.2;
          }
      } else {
         updatedCampaigns = [...prev.activeCampaigns];
      }
      
      let pendingLaws = [...prev.pendingProposals.laws];
      let pendingCampaigns = [...prev.pendingProposals.campaigns];
      let newLaws = [...prev.legislation.laws];
      let budgetDeduction = 0;

      // Process pending laws
      pendingLaws.forEach(prop => {
        if (prop.status !== 'pending') return;
        const weeksPending = (newWeek - prop.proposedAtWeek) + (newMonth - prop.proposedAtMonth)*4 + (newYear - prop.proposedAtYear)*52;
        if (weeksPending >= 1 + Math.floor(Math.random() * 2)) {
          const law = newLaws.find((l: any) => l.id === prop.lawId);
          if (!law) { prop.status = 'rejected'; return; }
          
          const acceptChance = prev.stability / 100 * 0.8 + 0.1; 
          let accepted = Math.random() < acceptChance;

          if (accepted) {
             prop.status = 'accepted';
             law.isActive = true;
             
             if (law.groupId) {
                 newLaws.forEach((l: any) => {
                     if (l.groupId === law.groupId && l.id !== law.id) l.isActive = false;
                 });
             }
             nextMonthLogs.push(`✅ Политбюро одобрило ваше предложение по закону "${law.title}". Он вступает в силу.`);
             budgetDeduction += (law.costToEnact.budget || 0);
          } else {
             prop.status = 'rejected';
             nextMonthLogs.push(`❌ Политбюро отклонило ваше предложение по закону "${law.title}".`);
          }
        }
      });

      // Process pending campaigns
      pendingCampaigns.forEach(prop => {
        if (prop.status !== 'pending') return;
        const weeksPending = (newWeek - prop.proposedAtWeek) + (newMonth - prop.proposedAtMonth)*4 + (newYear - prop.proposedAtYear)*52;
        if (weeksPending >= 1 + Math.floor(Math.random() * 2)) {
          const template = IDEOLOGICAL_CAMPAIGNS.find(c => c.id === prop.templateId);
          if (!template) { prop.status = 'rejected'; return; }

          const acceptChance = newIdeologyState.censorship > 0 ? 0.7 : 0.4; // rough probability
          let accepted = Math.random() < acceptChance;
          
          if (accepted) {
             prop.status = 'accepted';
             updatedCampaigns.push({
                templateId: prop.templateId,
                name: template.name,
                intensity: prop.intensity,
                weeksRemaining: template.durationWeeks,
                weeksActive: 0
             });
             nextMonthLogs.push(`✅ Политбюро одобрило запуск идеологической кампании "${template.name}".`);
          } else {
             prop.status = 'rejected';
             nextMonthLogs.push(`❌ Политбюро отклонило запуск кампании "${template.name}".`);
          }
        }
      });
      
      const newSocialMoodHistory = [ ...prev.socialMoodHistory, {
          week: newWeek,
          month: newMonth,
          year: newYear,
          workers: newSocialMood.workers,
          peasants: newSocialMood.peasants,
          intelligentsia: newSocialMood.intelligentsia,
          youth: newSocialMood.youth,
          partyNomenklatura: newSocialMood.partyNomenklatura
      }].slice(-24); // keep last 24 weeks/ticks for the chart
      
      const newAgents: Record<string, PartyAgent> = {};
      const newAgentEventQueue = [...(prev.agentEventQueue || [])];
      const newAgentNotifications = [...(prev.agentNotifications || [])];
      const absoluteWeek = newWeek + newMonth * 4 + newYear * 52;
      
      // Sync from updatedCC
      for (const cc of updatedCC) {
          if (cc.id === prev.playerProfile?.id) continue;
          
          let agent = prev.agents?.[cc.id] || (cc as PartyAgent); // Fallback to raw cc if no agent wrapper
          
          // Only process agents that haven't acted recently based on their ambition
          // For simplicity, we just force an update if they don't have a goal
          if (agent.adminRank) {
              agent = updateAgent(agent, prev);
              const actions = getPendingActions(agent, absoluteWeek);
              for (const action of actions) {
                  const result = executeAction(agent, action, prev);
                  if (result.eventForPlayer) {
                      newAgentEventQueue.push(result.eventForPlayer);
                  }
                  
                  // Let's generate a notification for the feed!
                  if (agent.currentGoal) {
                      let notifType: 'request' | 'denunciation' | 'intrigue' | 'promotion' | 'rivalry' | 'info' = 'info';
                      let title = "";
                      let description = "";
                      
                      const gType = agent.currentGoal.type;
                      const adminPositionStr = agent.partyPosition || agent.currentOrg || "Партаппаратчик";
                      
                      if (gType === 'promotion') {
                          notifType = 'promotion';
                          title = "Карьерное устремление";
                          description = `Товарищ ${agent.name} активно укрепляет свои аппаратные связи в надежде получить очередную категорию.`;
                      } else if (gType === 'destroy_rival') {
                          notifType = 'denunciation';
                          title = "Анонимное донесение";
                          description = `Спецотдел зафиксировал повышенную подковерную активность в окружении товарища ${agent.name}. Наличие доносов проверяется.`;
                      } else if (gType === 'gain_alliance') {
                          notifType = 'intrigue';
                          title = "Кулуарные союзы";
                          description = `Товарищ ${agent.name} проводит закрытые беседы с партийными функционерами, договариваясь о взаимной поддержке.`;
                      } else if (gType === 'gain_resources') {
                          notifType = 'request';
                          title = "Борьба за ресурсы";
                          description = `Товарищ ${agent.name} лоббирует увеличение снабжения и фондов для своего региона или министерства.`;
                      } else if (gType === 'improve_region') {
                          notifType = 'info';
                          title = "Общественная кампания";
                          description = `Товарищ ${agent.name} объявил социалистическое соревнование, стремясь поднять показатели своего района.`;
                      }
                      
                      if (title && Math.random() < 0.35) { // Sparkle notifications appropriately to match pacing
                          newAgentNotifications.unshift({
                              id: `notif_${agent.id}_${absoluteWeek}_${Math.floor(Math.random() * 1000)}`,
                              agentId: agent.id,
                              agentName: agent.name,
                              agentPosition: adminPositionStr,
                              type: notifType,
                              title,
                              description,
                              year: newYear,
                              month: newMonth,
                              week: newWeek,
                              status: 'unread'
                          });
                      }
                  }
                  
                  agent.lastActionWeek = absoluteWeek;
               }
          }
          newAgents[agent.id] = agent;
      }

      if (!triggeredEvent && newAgentEventQueue.length > 0) {
          triggeredEvent = newAgentEventQueue.shift();
      }

      return syncEconomicMechanics({
        ...prev,
        agents: newAgents,
        agentEventQueue: newAgentEventQueue,
        agentNotifications: newAgentNotifications.slice(0, 50),
        ideologyState: newIdeologyState,
        socialMood: newSocialMood,
        socialMoodHistory: newSocialMoodHistory,
        activeCampaigns: Object.values(updatedCampaigns),
        politicalCapital: Math.max(0, prev.politicalCapital - campaignPcCost),
        barterDeals: newBarterDeals,
        sovNarkhozSystem: updatedSovNarkhozSystem,
        awards: newAwards,
        pendingProposals: {
            laws: pendingLaws.filter(l => l.status === 'pending'),
            campaigns: pendingCampaigns.filter(c => c.status === 'pending')
        },
        legislation: { ...prev.legislation, laws: newLaws },
        foreignRelations: newForeignRelations,
        week: newWeek,
        month: newMonth,
        year: newYear,
        score: newScore + extraScore,
        levelIdx: newLevelIdx,
        stability: Math.max(0, Math.min(100, newStability + (totalPlanFulfillment > 90 ? 0.1 : -0.1))),
        support: Math.max(0, Math.min(100, newSupport + (totalUnionProd.food > 50 ? 0.05 : -0.05))),
        industrial: Math.max(0, Math.min(100, industrialMod + (totalUnionProd.energy > 40 ? 0.08 : 0.02))),
        prestige: Math.max(0, Math.min(100, prev.prestige + awardPrestigeBonus)),
        consumption: newConsumptionBase,
        playerProfile: prev.playerProfile ? {
          ...prev.playerProfile,
          currentOrgName: newOrgName || prev.playerProfile.currentOrgName,
          partyRank: nextPartyRank,
          adminRank: nextAdminRank,
          scandalRisk: newScandalRisk,
          age: playerAge,
          reputation: Math.max(0, Math.min(100, prev.playerProfile.reputation + extraRep + awardReputationBonus)),
          promotionProgress: Math.max(0, Math.min(100, prev.playerProfile.promotionProgress)),
          loyalty: Math.max(0, Math.min(100, prev.playerProfile.loyalty + awardLoyaltyBonus)),
          influence: (prev.playerProfile.influence || 0) + awardInfluenceBonus,
        } : null,
        logs: [...careerLogAddition, ...plenumLogs, ...careerEventsLogs, ...foreignLogs, ...nextMonthLogs, ...replacementLogs],
        security: Math.max(0, Math.min(100, prev.security + (totalUnionProd.military > 30 ? 0.03 : 0))),
        ideology: Math.max(0, Math.min(100, prev.ideology + (Math.random() - 0.5) * 0.2)),
        historicalPhase: currentPhase.id,
        corruptionRisk: newCorruptionRisk,
        ccMembers: updatedCC,
        committeeAssignments: newCommitteeAssignments,
        quarterlyPlanFulfillment: totalPlanFulfillment,
        employees: currentEmployees,
        fiveYearPlan: newFiveYearPlan,
        resources: newUnionResources,
        detailedResources: newDetailedResources,
        detailedResourceGrowth: newDetailedGrowth,
        resourceGrowth: totalUnionProd,
        regionalResourceGrowth: myRegionGrowth,
        regionalBudget: myRegBudget,
        regionalEconomies: updatedRegionalEconomies,
        plenumMonthsCounter: newPlenumCounter,
        isRegionalPlenumOpen: newPlenumOpen,
        ...pbUpdate,
        petitions: newPetitions,
        attestationReports: prev.attestationReports, 
        recommendations: prev.recommendations,       
        attestationPending: isAttestationTriggered,
        currentAttestationStep: isAttestationTriggered ? "report" : "none",
        budgetBreakdown: {
          revenue: {
            turnoverTax: Number((turnoverTax * 52).toFixed(1)),
            profitDeductions: Number((profitDeductions * 52).toFixed(1)),
            incomeTax: Number((incomeTax * 52).toFixed(1)),
            agriTax: Number((agriTax * 52).toFixed(1)),
            stateLoans: Number((stateLoans * 52).toFixed(1)),
            socialInsurance: Number((socialInsurance * 52).toFixed(1)),
            other: Number((otherRevenue * 52).toFixed(1))
          },
          expenses: {
            economy: Number((economyExp * 52).toFixed(1)),
            social: Number((socialExp * 52).toFixed(1)),
            defense: Number((defenseExp * 52).toFixed(1)),
            admin: Number((adminExp * 52).toFixed(1))
          },
          distribution: {
            unionIncome: Number((distribution.unionIncome * 52).toFixed(1)),
            republicIncome: Number((distribution.republicIncome * 52).toFixed(1)),
            localIncome: Number((distribution.localIncome * 52).toFixed(1)),
            unionExpenses: Number((distribution.unionExpenses * 52).toFixed(1)),
            republicExpenses: Number((distribution.republicExpenses * 52).toFixed(1)),
            localExpenses: Number((distribution.localExpenses * 52).toFixed(1))
          }
        },
        monthlyIncome: Number((income * 52).toFixed(1)),
        monthlyExpenses: Number((expenses * 52).toFixed(1)),
        globalOilPrice: Number(newOilPrice.toFixed(1)),
        budgetHistory: [
          ...prev.budgetHistory,
          { month: prev.month, year: prev.year, income: Number((income * 52).toFixed(1)), expenses: Number((expenses * 52).toFixed(1)) }
        ].slice(-12),
        budget: Math.max(0, prev.budget + income - expenses - campaignBudgetCost - budgetDeduction),
        attestationQuiz: {
          questions: selectedQuestions,
          answers: [],
          isCompleted: false
        },
        activeCareerEvent: triggeredEvent,
        triggeredHistoricalEvents: newTriggeredHistoricalEvents,
      });
    });
  }, [state, setState]);

  const skipAttestation = useCallback(() => {
    setState(prev => ({
      ...prev,
      attestationPending: false,
      currentAttestationStep: "none",
      logs: ["⚠️ АТТЕСТАЦИЯ ПРОПУЩЕНА: Вы отказались от заполнения отчетов. Бонусы не начислены.", ...prev.logs]
    }));
  }, []);

  const interactWithFactory = useCallback((factoryId: string, actionType: "repair" | "upgrade" | "bonuses" | "propaganda" | "secure_supplies" | "reorganize") => {
    setState(prev => {
      let costBudget = 0;
      let costPol = 0;
      let effectCondition = 0;
      let effectSatisfaction = 0;
      let effectSupply = 0;
      let actionName = "";
      let setModernizing = false;

      switch(actionType) {
        case "repair": costBudget = 500; effectCondition = 15; actionName = "Ремонт оборудования"; break;
        case "upgrade": costBudget = 2500; effectCondition = 10; actionName = "Старт модернизации"; setModernizing = true; break;
        case "bonuses": costBudget = 800; effectSatisfaction = 20; actionName = "Выдача премий"; break;
        case "propaganda": costPol = 15; effectSatisfaction = 15; actionName = "Агитация в цехах"; break;
        case "secure_supplies": costPol = 25; effectSupply = 25; actionName = "Выбивание фондов"; break;
        case "reorganize": costBudget = 400; effectSupply = 15; actionName = "Оптимизация логистики"; break;
      }

      let myBudget = 0;
      const newEconomies = JSON.parse(JSON.stringify(prev.regionalEconomies));
      let found = false;
      let fName = "";

      // Find and update factory
      Object.keys(newEconomies).forEach(repId => {
        const rep = newEconomies[repId];
        if (rep.republicId === prev.regionAssignment) myBudget = rep.budget;
        rep.oblasts.forEach((obl: any) => {
          if (obl.oblastId === prev.regionAssignment) myBudget = obl.budget;
          obl.raions.forEach((rai: any) => {
            if (rai.raionId === prev.regionAssignment) myBudget = rai.budget;
            rai.factories.forEach((f: any) => {
              if (f.id === factoryId) {
                found = true;
                fName = f.name;
                f.condition = Math.min(100, (f.condition || 50) + effectCondition);
                f.workerSatisfaction = Math.min(100, (f.workerSatisfaction || 50) + effectSatisfaction);
                f.supplyState = Math.min(100, (f.supplyState || 50) + effectSupply);
                
                if (setModernizing) {
                    f.isModernizing = true;
                    f.modernizationProgress = 0;
                }
                
                rai.budget -= costBudget;
                obl.budget -= costBudget;
                rep.budget -= costBudget;
              }
            });
          });
        });
      });

      if (!found) return prev;

      if (myBudget < costBudget || prev.politicalCapital < costPol) {
        return { ...prev, logs: [`❌ Недостаточно средств в бюджете Вашего уровня управления для действия "${actionName}".`, ...prev.logs]};
      }

      return {
        ...prev,
        budget: prev.budget - costBudget, // keeps union budget matched
        politicalCapital: prev.politicalCapital - costPol,
        regionalEconomies: newEconomies,
        logs: [`✅ Предприятие "${fName}": выполнено "${actionName}".`, ...prev.logs]
      };
    });
  }, []);

  const initiateBarterDeal = useCallback((deal: Omit<ActiveBarterDeal, "id" | "status" | "failureReason">) => {
    setState(prev => {
        let sourceObj: any = null;
        let sourceRep: any = null;
        
        for (const repId in prev.regionalEconomies) {
            const rep = prev.regionalEconomies[repId];
            if (deal.sourceType === 'republic' && rep.republicId === deal.sourceId) {
                sourceObj = rep;
                sourceRep = rep;
                break;
            } else {
                for (const obl of rep.oblasts) {
                    if (deal.sourceType === 'oblast' && obl.oblastId === deal.sourceId) {
                        sourceObj = obl;
                        sourceRep = rep;
                        break;
                    } else {
                        for (const rai of obl.raions) {
                            if (deal.sourceType === 'raion' && rai.raionId === deal.sourceId) {
                                sourceObj = rai;
                                sourceRep = rep;
                                break;
                            }
                        }
                        if (sourceObj) break;
                    }
                }
                if (sourceObj) break;
            }
        }
        
        if (!sourceObj || !sourceObj.resources || sourceObj.resources[deal.offeredResource] < deal.offeredAmount) {
            return { ...prev, logs: [`❌ Срыв: недостаточно ресурсов для обмена. Требуется ${deal.offeredAmount} ${deal.offeredResource}.`, ...prev.logs]};
        }
        
        const polCost = deal.useTolkach ? 15 : 5;
        if (prev.politicalCapital < polCost) {
            return { ...prev, logs: [`❌ Отказ: недостаточно политического капитала для организации бартера (нужно ${polCost} ПК).`, ...prev.logs]};
        }
        
        const newEconomies = JSON.parse(JSON.stringify(prev.regionalEconomies));
        let destObj: any = null;
        for (const repId in newEconomies) {
            const rep = newEconomies[repId];
            if (deal.sourceType === 'republic' && rep.republicId === deal.sourceId) destObj = rep;
            else {
                for (const obl of rep.oblasts) {
                    if (deal.sourceType === 'oblast' && obl.oblastId === deal.sourceId) { destObj = obl; break; }
                    else {
                        for (const rai of obl.raions) {
                            if (deal.sourceType === 'raion' && rai.raionId === deal.sourceId) { destObj = rai; break; }
                        }
                        if (destObj) break;
                    }
                }
            }
            if (destObj) break;
        }
        
        if (destObj && destObj.resources) {
            destObj.resources[deal.offeredResource] -= deal.offeredAmount;
        }

        const newDeal: ActiveBarterDeal = {
            ...deal,
            id: `barter-${Math.random().toString(36).substring(2, 9)}`,
            status: 'in_transit'
        };

        const useTolkachStr = deal.useTolkach ? " (использован толкач)" : "";
        return {
            ...prev,
            politicalCapital: prev.politicalCapital - polCost,
            regionalEconomies: newEconomies,
            barterDeals: [...prev.barterDeals, newDeal],
            logs: [`🤝 Заключена бартерная сделка с ${deal.targetName}. Ожидание поставок: ${deal.turnsLeft} нед.${useTolkachStr}`, ...prev.logs]
        };
    });
  }, []);

  const acknowledgeCareerEvent = useCallback((choiceIndex?: number) => {
    setState(prev => {
      if (!prev.activeCareerEvent) return prev;
      
      let effects = prev.activeCareerEvent.effects || {};
      let logPrefix = "";
      let alignments: any = null;

      if (choiceIndex !== undefined && prev.activeCareerEvent.choices) {
        const choice = prev.activeCareerEvent.choices[choiceIndex];
        effects = choice.effects || {};
        alignments = choice.alignments || null;
        logPrefix = `ВЫБОР: ${choice.text}. `;
      }
      
      const newLogs = [`📢 СОБЫТИЕ: ${logPrefix}${prev.activeCareerEvent.title}`, ...prev.logs];

      let updatedViews = prev.playerProfile ? (prev.playerProfile.views ? { ...prev.playerProfile.views } : { political: 0, economic: 0, social: 0, cultural: 0 }) : null;
      let updatedStatePolicy = prev.statePolicy ? { ...prev.statePolicy } : { political: 20, economic: 30, social: 10, cultural: 40 };
      const newEconomies = JSON.parse(JSON.stringify(prev.regionalEconomies));

      if (alignments) {
        // Shift personal views by 15% of choice alignment strength
        if (updatedViews) {
          Object.keys(alignments).forEach(dim => {
            const val = alignments[dim];
            if (val !== undefined && (updatedViews as any)[dim] !== undefined) {
              (updatedViews as any)[dim] = Math.max(-100, Math.min(100, (updatedViews as any)[dim] + val * 0.15));
            }
          });
        }
        // Shift Union state policy by 10% of choice alignment strength
        Object.keys(alignments).forEach(dim => {
          const val = alignments[dim];
          if (val !== undefined && (updatedStatePolicy as any)[dim] !== undefined) {
             (updatedStatePolicy as any)[dim] = Math.max(-100, Math.min(100, (updatedStatePolicy as any)[dim] + val * 0.1));
          }
        });
        // Shift active Republic's policy by 12% of choice alignment strength
        if (prev.regionAssignment) {
           const repId = REGIONS[prev.regionAssignment as keyof typeof REGIONS]?.parentRepublic || null;
           if (repId && newEconomies[repId]) {
              const rep = newEconomies[repId];
              if (!rep.statePolicy) {
                rep.statePolicy = {
                  political: Math.max(-100, Math.min(100, 20 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
                  economic: Math.max(-100, Math.min(100, 30 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
                  social: Math.max(-100, Math.min(100, 10 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
                  cultural: Math.max(-100, Math.min(100, 40 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
                };
              }
              Object.keys(alignments).forEach(dim => {
                const val = alignments[dim];
                if (val !== undefined && (rep.statePolicy as any)[dim] !== undefined) {
                  (rep.statePolicy as any)[dim] = Math.max(-100, Math.min(100, (rep.statePolicy as any)[dim] + val * 0.12));
                }
              });
           }
        }
      }

      const newState = {
        ...prev,
        activeCareerEvent: null,
        logs: newLogs,
        statePolicy: updatedStatePolicy,
        regionalEconomies: newEconomies,
        stability: Math.max(0, Math.min(100, prev.stability + (effects.stability || 0))),
        budget: Math.max(0, prev.budget + (effects.budget || 0)),
        support: Math.max(0, Math.min(100, prev.support + (effects.support || 0))),
        politicalCapital: Math.max(0, prev.politicalCapital + (effects.politicalCapital || 0)),
        ideology: Math.max(0, Math.min(100, prev.ideology + (effects.ideology || 0))),
        security: Math.max(0, Math.min(100, prev.security + (effects.security || 0))),
        prestige: Math.max(0, Math.min(100, prev.prestige + (effects.prestige || 0))),
        industrial: Math.max(0, Math.min(100, prev.industrial + (effects.industrial || 0))),
        resources: {
          energy: Math.max(0, (prev.resources?.energy || 0) + (effects.energy || 0)),
          minerals: Math.max(0, (prev.resources?.minerals || 0) + (effects.minerals || 0)),
          food: Math.max(0, (prev.resources?.food || 0) + (effects.food || 0)),
          consumer: Math.max(0, (prev.resources?.consumer || 0) + (effects.consumer || 0)),
          military: Math.max(0, (prev.resources?.military || 0) + (effects.military || 0)),
        },
        planPressure: Math.max(0, prev.planPressure + (effects.planPressure || 0)),
        score: prev.score + (effects.score || 0),
        playerProfile: prev.playerProfile ? {
          ...prev.playerProfile,
          reputation: Math.max(0, Math.min(100, prev.playerProfile.reputation + (effects.reputation || 0))),
          loyalty: Math.max(0, Math.min(100, prev.playerProfile.loyalty + (effects.loyalty || 0))),
          scandalRisk: Math.max(0, Math.min(1, prev.playerProfile.scandalRisk + (effects.scandalRisk || 0))),
          promotionProgress: Math.min(100, Math.max(0, prev.playerProfile.promotionProgress + (effects.promotionProgress || 0))),
          views: updatedViews ? updatedViews : prev.playerProfile.views
        } : null
      };

      // Handle Immediate Promotion Event if reached 100
      if (newState.playerProfile && newState.playerProfile.promotionProgress >= 100) {
          newState.playerProfile.promotionProgress = 0;
          
          let nextRank = newState.playerProfile.adminRank;
          if (nextRank === AdminRankId.CLERK_RAIKOM) nextRank = AdminRankId.CAT_4;
          else if (nextRank === AdminRankId.CAT_4) nextRank = AdminRankId.CLERK_OBKOM;
          else if (nextRank === AdminRankId.CLERK_OBKOM) nextRank = AdminRankId.CAT_3;
          else if (nextRank === AdminRankId.CAT_3) nextRank = AdminRankId.CLERK_REPUBLIC;
          else if (nextRank === AdminRankId.CLERK_REPUBLIC) nextRank = AdminRankId.CAT_2;
          else if (nextRank === AdminRankId.CAT_2) nextRank = AdminRankId.CLERK_CENTRAL;
          else if (nextRank === AdminRankId.CLERK_CENTRAL) nextRank = AdminRankId.CAT_1;
          
          if (nextRank !== newState.playerProfile.adminRank) {
              const specializedValues = Object.values(Specialization);
              const newSpec = specializedValues[Math.floor(Math.random() * specializedValues.length)];
              
              newState.playerProfile.adminRank = nextRank;
              newState.playerProfile.specialization = newSpec;

              // Dynamic Org Assignment
              const playerReg = REGIONS[prev.regionAssignment || "rsfsr_msk"];
              const republicHeadsMap: Record<string, string> = {
                  "ua_ssr": "КП Украины", "by_ssr": "КП Белоруссии", "uz_ssr": "КП Узбекистана", 
                  "kz_ssr": "КП Казахстана", "ge_ssr": "КП Грузии", "az_ssr": "КП Азербайджана",
                  "lt_ssr": "КП Литвы", "md_ssr": "КП Молдавии", "lv_ssr": "КП Латвии",
                  "kg_ssr": "КП Киргизии", "tj_ssr": "КП Таджикистана", "am_ssr": "КП Армении",
                  "tm_ssr": "КП Туркмении", "ee_ssr": "КП Эстонии"
              };

              if (nextRank === AdminRankId.CAT_1 || nextRank === AdminRankId.CLERK_CENTRAL) {
                  newState.playerProfile.currentOrgName = "Центральный Аппарат (ЦК КПСС)";
                  newState.playerProfile.currentLocationName = "Москва, Старая площадь";
              } else if (nextRank === AdminRankId.CAT_2 || nextRank === AdminRankId.CLERK_REPUBLIC) {
                  const repName = republicHeadsMap[playerReg.parentRepublic] || "Компартии";
                  newState.playerProfile.currentOrgName = `ЦА ${repName}`;
                  newState.playerProfile.currentLocationName = `${repName}`;
              } else if (nextRank === AdminRankId.CAT_3 || nextRank === AdminRankId.CLERK_OBKOM) {
                  newState.playerProfile.currentOrgName = `Обком (${playerReg.name})`;
                  newState.playerProfile.currentLocationName = playerReg.name;
              } else {
                  newState.playerProfile.currentOrgName = `Райком (${playerReg.name})`;
                  newState.playerProfile.currentLocationName = `${playerReg.name}`;
              }
              
              newState.activeCareerEvent = {
                  id: `PROMOTION_${Date.now()}`,
                  title: "🎖 Повышение по службе!",
                  description: `Партия оценила ваши усилия. Вы переведены на должность ${nextRank}. Теперь ваша сфера деятельности: ${newSpec}.`,
                  historicalContext: "Номенклатурная система предполагала частую смену сферы деятельности для воспитания лояльных универсалов («бросить на сельское хозяйство»).",
                  effects: { score: 500, politicalCapital: 10 }
              };
              newState.logs = ["🎖 ВЫ ПОВЫШЕНЫ ПО СЛУЖБЕ!", ...newState.logs];
          }
      }

      return newState;
    });
  }, []);

  const resolvePolitburoSkippedMeeting = useCallback((winningOptionText: string, winningVoteIdx: number) => {
    setState(prev => {
      const agenda = prev.politburoMeetingDetails?.agenda;
      if (!agenda) return prev;

      const eventSource = agenda.eventSource;
      let newState = { ...prev };

      let updatedViews = prev.playerProfile ? (prev.playerProfile.views ? { ...prev.playerProfile.views } : { political: 0, economic: 0, social: 0, cultural: 0 }) : null;
      let updatedStatePolicy = prev.statePolicy ? { ...prev.statePolicy } : { political: 20, economic: 30, social: 10, cultural: 40 };
      const newEconomies = JSON.parse(JSON.stringify(prev.regionalEconomies));

      // Apply effects
      if (agenda && eventSource && eventSource.choices && eventSource.choices[winningVoteIdx]) {
        const choice = eventSource.choices[winningVoteIdx];
        const effects = choice.effects || {};
        const alignments = choice.alignments || null;

        newState.logs = [`🏛️ Решение Политбюро по собственному усмотрению: "${winningOptionText}"`, ...newState.logs];
        
        // State effects
        Object.keys(effects).forEach(key => {
          if (typeof effects[key] === "number") {
             (newState as any)[key] = Math.max(0, ((newState as any)[key] || 0) + effects[key]);
          }
        });

        if (alignments) {
          // Personal views
          if (updatedViews) {
            Object.keys(alignments).forEach(dim => {
              const val = alignments[dim];
              if (val !== undefined && (updatedViews as any)[dim] !== undefined) {
                (updatedViews as any)[dim] = Math.max(-100, Math.min(100, (updatedViews as any)[dim] + val * 0.15));
              }
            });
          }
          // Union state policy
          Object.keys(alignments).forEach(dim => {
            const val = alignments[dim];
            if (val !== undefined && (updatedStatePolicy as any)[dim] !== undefined) {
               (updatedStatePolicy as any)[dim] = Math.max(-100, Math.min(100, (updatedStatePolicy as any)[dim] + val * 0.10));
            }
          });
          // Local active Republic's policy
          if (prev.regionAssignment) {
             const repId = REGIONS[prev.regionAssignment as keyof typeof REGIONS]?.parentRepublic || null;
             if (repId && newEconomies[repId]) {
                const rep = newEconomies[repId];
                if (!rep.statePolicy) {
                  rep.statePolicy = {
                    political: Math.max(-100, Math.min(100, 20 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
                    economic: Math.max(-100, Math.min(100, 30 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
                    social: Math.max(-100, Math.min(100, 10 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
                    cultural: Math.max(-100, Math.min(100, 40 + (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 5))),
                  };
                }
                Object.keys(alignments).forEach(dim => {
                  const val = alignments[dim];
                  if (val !== undefined && (rep.statePolicy as any)[dim] !== undefined) {
                    (rep.statePolicy as any)[dim] = Math.max(-100, Math.min(100, (rep.statePolicy as any)[dim] + val * 0.12));
                  }
                });
             }
          }
        }
      }

      newState.playerProfile = prev.playerProfile ? {
        ...prev.playerProfile,
        views: updatedViews ? updatedViews : prev.playerProfile.views
      } : null;
      newState.statePolicy = updatedStatePolicy;
      newState.regionalEconomies = newEconomies;

      // Close meeting details and modal
      newState.politburoMeetingDetails = {
        ...prev.politburoMeetingDetails,
        agenda: null,
        simulation: null
      } as any;
      newState.activePolitburoPrompt = null;

      return newState;
    });
  }, []);

  const participateInPolitburoMeeting = useCallback(() => {
    setState(prev => ({
      ...prev,
      activePolitburoPrompt: null
    }));
  }, []);

  const resetGame = useCallback(() => {
    setState(INITIAL_STATE);
    localStorage.removeItem("ussr_sim_state");
  }, []);

  const handleTelephoneRight = useCallback(() => {
    setState(prev => {
      if (prev.politicalCapital < 10) return prev;
      return {
        ...prev,
        politicalCapital: prev.politicalCapital - 10,
        planPressure: prev.planPressure + 0.1,
        corruptionRisk: prev.corruptionRisk + 0.5,
        logs: ["📞 Телефонное право: звонок в ЦК обеспечил поддержку плана, но риски выросли.", ...prev.logs]
      };
    });
  }, []);

  const resolvePlenum = useCallback((success: boolean) => {
    setState(prev => ({
      ...prev,
      isRegionalPlenumOpen: false,
      score: prev.score + (success ? 50 : -20),
      politicalCapital: prev.politicalCapital + (success ? 5 : -5),
      logs: [success ? "✅ Пленум прошел успешно: ваши инициативы утверждены." : "❌ Пленум провалился: Москва недовольна ситуацией в регионе.", ...prev.logs]
    }));
  }, []);

  const toggleCallCenter = useCallback(() => {
    setState(prev => {
      if (!prev.isCallCenterOpen && prev.politicalCapital < 25) {
        return { ...prev, logs: ["❌ Недостаточно политического капитала для звонка в Центр.", ...prev.logs] };
      }
      return {
        ...prev,
        isCallCenterOpen: !prev.isCallCenterOpen,
        politicalCapital: !prev.isCallCenterOpen ? prev.politicalCapital - 25 : prev.politicalCapital
      };
    });
  }, []);

  const startNegotiation = useCallback((type: "minerals" | "energy" | "food" | "budget" | "falsify_plan", amount: number) => {
    setState(prev => {
      const offers = type === "falsify_plan" ? [
        { id: "budget", text: "Предложить средства из бюджета (5000 тыс руб)", cost: { budget: 5000 }, effect: 0.02 },
        { id: "influence", text: "Личные связи (-10 влияния/репутации)", cost: { reputation: 10 }, effect: 0.03 },
        { id: "capital", text: "Политический капитал (-15 CP)", cost: { politicalCapital: 15 }, effect: 0.035 },
        { id: "loyalty", text: "Партийная лояльность (-10 лояльности)", cost: { loyalty: 10 }, effect: 0.04 }
      ] : [
        {
          id: "promise",
          text: "Обещать перевыполнение плана на 5%",
          cost: { planPromise: 5 }
        },
        {
          id: "reputation",
          text: "Использовать личный авторитет (-5 репутации)",
          cost: { reputation: 5 }
        },
        {
          id: "capital",
          text: "Лоббировать через ЦК (-20 Полит. капитала)",
          cost: { politicalCapital: 20 }
        }
      ];
      return {
        ...prev,
        activeNegotiation: {
          isOpen: true,
          resourceType: type,
          amount,
          offers
        }
      };
    });
  }, []);

  const resolveNegotiation = useCallback((offerId: string | null) => {
    setState(prev => {
      if (!prev.activeNegotiation || !offerId) {
        return { ...prev, activeNegotiation: null };
      }

      const offer = prev.activeNegotiation.offers.find(o => o.id === offerId);
      if (!offer) return { ...prev, activeNegotiation: null };
      
      // Apply costs
      let newRep = (prev.playerProfile?.reputation || 0);
      let newCap = prev.politicalCapital;
      let newPressure = prev.planPressure;
      let newLoyalty = (prev.playerProfile?.loyalty || 0);
      let newRegBudget = prev.regionalBudget;

      // Check costs
      if (offer.cost.politicalCapital && prev.politicalCapital < offer.cost.politicalCapital) {
        return { ...prev, logs: ["❌ Недостаточно политического капитала для этой сделки.", ...prev.logs], activeNegotiation: null };
      }
      if (offer.cost.reputation && newRep < offer.cost.reputation) {
        return { ...prev, logs: ["❌ Недостаточно влияния/репутации.", ...prev.logs], activeNegotiation: null };
      }
      if (offer.cost.budget && newRegBudget < offer.cost.budget) {
        return { ...prev, logs: ["❌ Недостаточно средств в региональном бюджете.", ...prev.logs], activeNegotiation: null };
      }
      if (offer.cost.loyalty && newLoyalty < offer.cost.loyalty) {
        return { ...prev, logs: ["❌ Недостаточно лояльности.", ...prev.logs], activeNegotiation: null };
      }

      newRep -= (offer.cost.reputation || 0);
      newCap -= (offer.cost.politicalCapital || 0);
      newPressure += (offer.cost.planPromise || 0) / 100;
      newLoyalty -= (offer.cost.loyalty || 0);
      newRegBudget -= (offer.cost.budget || 0);

      const success = (prev.activeNegotiation.resourceType === "falsify_plan") ? Math.random() < 0.8 : true;

      if (prev.activeNegotiation.resourceType === "falsify_plan") {
          // Falsification Logic
          if (success) {
            const bonus = (offer as any).effect * 100;
            return {
                ...prev,
                politicalCapital: newCap,
                regionalBudget: newRegBudget,
                playerProfile: prev.playerProfile ? { ...prev.playerProfile, reputation: newRep, loyalty: newLoyalty } : null,
                quarterlyPlanFulfillment: Math.min(100, prev.quarterlyPlanFulfillment + bonus),
                logs: [`✅ Рапорт о выполнении плана сфабрикован (+${bonus.toFixed(1)}%)`, ...prev.logs],
                activeNegotiation: null
            };
          } else {
             return { 
               ...prev, 
               politicalCapital: newCap,
               regionalBudget: newRegBudget,
               playerProfile: prev.playerProfile ? { ...prev.playerProfile, reputation: newRep, loyalty: newLoyalty } : null,
               logs: ["❌ Попытка фальсификации раскрыта! Москва усиливает контроль.", ...prev.logs], 
               activeNegotiation: null,
               planPressure: prev.planPressure + 0.1
             };
          }
      }

      // Existing Negotiation Logic for Resources
      const type = prev.activeNegotiation.resourceType;
      const amount = prev.activeNegotiation.amount;
      const newEconomies = JSON.parse(JSON.stringify(prev.regionalEconomies));

      if (prev.regionAssignment) {
        Object.values(newEconomies).forEach((rep: any) => {
          if (rep.republicId === prev.regionAssignment) {
            if (type === "budget") rep.budget += amount;
            else rep.resources[type] += amount;
          }
          rep.oblasts.forEach((obl: any) => {
            if (obl.oblastId === prev.regionAssignment) {
              if (type === "budget") obl.budget += amount;
              else obl.resources[type] += amount;
            }
            obl.raions.forEach((rai: any) => {
              if (rai.raionId === prev.regionAssignment) {
                if (type === "budget") rai.budget += amount;
                else rai.resources[type] += amount;
              }
            });
          });
        });
      }

      return {
        ...prev,
        politicalCapital: newCap,
        planPressure: newPressure,
        playerProfile: prev.playerProfile ? { ...prev.playerProfile, reputation: newRep } : null,
        regionalEconomies: newEconomies,
        isCallCenterOpen: false,
    activeNegotiation: null,
        logs: [`🤝 Торги завершены. Получено: ${amount} ${type}. Способ: ${offer.text}`, ...prev.logs]
      };
    });
  }, []);

  const resolvePetition = useCallback((id: string, action: 'fulfill' | 'ignore' | 'reject') => {
    setState(prev => {
      const petition = prev.petitions.find(p => p.id === id);
      if (!petition) return prev;
      
      let stabilityDelta = 0;
      let budgetDelta = 0;
      let supportDelta = 0;

      if (action === 'fulfill') {
        budgetDelta = -300;
        supportDelta = 2;
      } else if (action === 'ignore') {
        stabilityDelta = -2;
      } else {
        stabilityDelta = -1;
        supportDelta = -1;
      }

      return {
        ...prev,
        petitions: prev.petitions.filter(p => p.id !== id),
        stability: Math.max(0, Math.min(100, prev.stability + stabilityDelta)),
        budget: Math.max(0, prev.budget + budgetDelta),
        support: Math.max(0, Math.min(100, prev.support + supportDelta)),
        logs: [`📨 Петиция от "${petition.source}" отработана: ${action}.`, ...prev.logs]
      };
    });
  }, []);

  const startAttestationQuiz = useCallback(() => {
    setState(prev => ({ ...prev, currentAttestationStep: "quiz" }));
  }, []);

  const submitAttestationReport = useCallback((report: any) => {
    setState(prev => ({
      ...prev,
      attestationReport: { ...prev.attestationReport, ...report },
      currentAttestationStep: "quiz"
    }));
  }, []);

  const submitAttestationQuiz = useCallback((answers: number[]) => {
    setState(prev => ({
      ...prev,
      attestationQuiz: { ...prev.attestationQuiz, answers, isCompleted: true },
      currentAttestationStep: "result"
    }));
  }, []);

  const finalizeAttestation = useCallback(() => {
    setState(prev => {
      const q = prev.month / 3;
      const correctCount = prev.attestationQuiz.questions.reduce((acc, q, i) => 
        acc + (prev.attestationQuiz.answers[i] === q.correctIndex ? 1 : 0), 0
      );
      const quizScore = (correctCount / prev.attestationQuiz.questions.length) * 100;
      
      const factionLoyalty = prev.playerProfile?.loyalty || 0;
      const reputation = prev.playerProfile?.reputation || 0;
      const regionalSupport = prev.support;
      const corruptionPenalty = Math.max(0, 100 - (prev.corruptionRisk * 10));
      
      // Fixed Plan fulfillment simulation for the quarter
      const planPerf = 85 + (Math.random() * 15); 
      
      const careerBall = (quizScore * 0.3) + (planPerf * 0.3) + (factionLoyalty * 0.2) + (reputation * 0.1) + (regionalSupport * 0.1);
      
      let grade = "C";
      if (careerBall > 85) grade = "A+";
      else if (careerBall > 75) grade = "A";
      else if (careerBall > 60) grade = "B";
      else if (careerBall > 45) grade = "C";
      else grade = "F";

      const reportText = `Аттестация за ${q} кв. ${prev.year}г. Оценка: ${grade}. Итог: ${careerBall.toFixed(1)}.`;
      const newReport = { quarter: q, year: prev.year, score: careerBall, grade, text: reportText };

      let updatedRecs = [...prev.recommendations];
      let bonusLogs = [];

      if (careerBall > 80) {
        const from = "Куратор ЦК";
        updatedRecs = [{ from, reason: "Выдающаяся аттестация", power: 25 }, ...updatedRecs].slice(0, 3);
        bonusLogs.push(`📜 ПИСЬМО: Ваша аттестация впечатлила ${from}!`);
      }

      return {
        ...prev,
        attestationPending: false,
        currentAttestationStep: "none",
        attestationReports: [newReport, ...prev.attestationReports].slice(0, 8),
        recommendations: updatedRecs,
        logs: [`📋 АТТЕСТАЦИЯ ЗАВЕРШЕНА: ${grade}. Балл: ${careerBall.toFixed(1)}`, ...bonusLogs, ...prev.logs],
        score: prev.score + (careerBall * 5) // Bonus political weight
      };
    });
  }, []);

  const startIdeologicalCampaign = useCallback((templateId: string, intensity: number) => {
    setState(prev => {
      const template = IDEOLOGICAL_CAMPAIGNS.find(c => c.id === templateId);
      if (!template) return prev;
      
      const isPolitburoMember = prev.playerProfile?.partyRank === "politburo_member" || 
                                prev.playerProfile?.partyRank === "faction_leader" || 
                                prev.playerProfile?.partyRank === "gen_sec";

      if (template.scope === 'union' && !isPolitburoMember) {
        // Send to Politburo
        if (prev.pendingProposals.campaigns.find(c => c.templateId === templateId && (c.status === 'pending' || c.status === 'accepted'))) {
            return { ...prev, logs: [`❌ Кампания "${template.name}" уже предложена или идёт.`, ...prev.logs] };
        }
        
        return {
          ...prev,
          pendingProposals: {
            ...prev.pendingProposals,
            campaigns: [...prev.pendingProposals.campaigns, {
              templateId,
              intensity,
              proposedBy: prev.playerProfile?.id || "player",
              proposedAtWeek: prev.week,
              proposedAtMonth: prev.month,
              proposedAtYear: prev.year,
              status: 'pending'
            }]
          },
          logs: [`📜 Предложение о запуске кампании "${template.name}" направлено в Политбюро. Ожидайте решения.`, ...prev.logs]
        };
      }

      // Start immediately
      if (prev.activeCampaigns.find(c => c.templateId === templateId)) {
        return { ...prev, logs: [`❌ Кампания "${template.name}" уже идёт.`, ...prev.logs] };
      }

      return {
        ...prev,
        activeCampaigns: [...prev.activeCampaigns, {
          templateId,
          name: template.name,
          intensity,
          weeksRemaining: template.durationWeeks,
          weeksActive: 0
        }],
        logs: [`📢 Начата идеологическая кампания: ${template.name} (Интенсивность: ${Math.round(intensity * 100)}%).`, ...prev.logs]
      };
    });
  }, []);

  const stopIdeologicalCampaign = useCallback((templateId: string) => {
    setState(prev => {
      const camp = prev.activeCampaigns.find(c => c.templateId === templateId);
      if (!camp) return prev;
      return {
        ...prev,
        activeCampaigns: prev.activeCampaigns.filter(c => c.templateId !== templateId),
        logs: [`🛑 Остановлена кампания: ${camp.name}.`, ...prev.logs]
      };
    });
  }, []);

  const adjustIdeologySlider = useCallback((sliderName: keyof GameState['ideologyState'], delta: number) => {
    setState(prev => {
      let newValue = prev.ideologyState[sliderName] + delta;
      newValue = Math.max(-100, Math.min(100, newValue));
      return {
        ...prev,
        ideologyState: { ...prev.ideologyState, [sliderName]: newValue }
      };
    });
  }, []);

  const enactLaw = useCallback((lawId: string, targetRegionId?: string) => {
    setState(prev => {
      const lawBase = prev.legislation.laws.find(l => l.id === lawId);
      if (!lawBase) return prev;
      
      // Look for already active law instances in the region (or union)
      const isAlreadyActive = prev.legislation.laws.some(l => l.id === lawBase.id && l.isActive && l.regionId === targetRegionId && l.level === lawBase.level);
      if (isAlreadyActive) return prev;

      // Instead of relying purely on PolitburoMember, we use the helper
      // However, we still need to import it. Let's do that at the top of file later.
      // We will duplicate the logic or use the helper if we import it. Let's assume we import `canProposeLaw`
      const canPropose = prev.playerProfile?.partyRank === "politburo_member" || 
                         prev.playerProfile?.partyRank === "faction_leader" || 
                         prev.playerProfile?.partyRank === "gen_sec" ||
                         prev.playerProfile?.adminRank === "cat_2";
      
      if (!canPropose) {
        if (prev.pendingProposals.laws.find(l => l.lawId === lawId && (l.status === 'pending' || l.status === 'accepted'))) {
            return { ...prev, logs: [`❌ Закон "${lawBase.title}" уже предложен или принят.`, ...prev.logs] };
        }
        
        return {
          ...prev,
          pendingProposals: {
            ...prev.pendingProposals,
            laws: [...prev.pendingProposals.laws, {
              lawId,
              proposedBy: prev.playerProfile?.id || "player",
              proposedAtWeek: prev.week,
              proposedAtMonth: prev.month,
              proposedAtYear: prev.year,
              status: 'pending'
            }]
          },
          logs: [`📜 Предложение о принятии закона "${lawBase.title}" направлено по инстанции. Ожидайте решения.`, ...prev.logs]
        };
      }

      if (lawBase.costToEnact.politicalCapital && prev.politicalCapital < lawBase.costToEnact.politicalCapital) {
        return { ...prev, logs: [`❌ Недостаточно политического капитала для принятия закона: ${lawBase.title}`, ...prev.logs] };
      }
      if (lawBase.costToEnact.budget && prev.budget < lawBase.costToEnact.budget) {
         return { ...prev, logs: [`❌ Недостаточно средств в бюджете для принятия закона: ${lawBase.title}`, ...prev.logs] };
      }

      // Check requires
      if (lawBase.requires) {
        if (lawBase.requires.stabilityMin !== undefined && prev.stability < lawBase.requires.stabilityMin) return { ...prev, logs: [`❌ Недостаточно стабильности. Минимум: ${lawBase.requires.stabilityMin}`, ...prev.logs] };
        if (lawBase.requires.stabilityMax !== undefined && prev.stability > lawBase.requires.stabilityMax) return { ...prev, logs: [`❌ Слишком высокая стабильность. Максимум: ${lawBase.requires.stabilityMax}`, ...prev.logs] };
        if (lawBase.requires.supportMin !== undefined && prev.support < lawBase.requires.supportMin) return { ...prev, logs: [`❌ Недостаточно поддержки народа. Минимум: ${lawBase.requires.supportMin}`, ...prev.logs] };
        if (lawBase.requires.supportMax !== undefined && prev.support > lawBase.requires.supportMax) return { ...prev, logs: [`❌ Слишком высокая поддержка народа. Максимум: ${lawBase.requires.supportMax}`, ...prev.logs] };
        if (lawBase.requires.ideologyMin !== undefined && prev.ideology < lawBase.requires.ideologyMin) return { ...prev, logs: [`❌ Недостаточный уровень идеологии. Минимум: ${lawBase.requires.ideologyMin}`, ...prev.logs] };
        if (lawBase.requires.ideologyMax !== undefined && prev.ideology > lawBase.requires.ideologyMax) return { ...prev, logs: [`❌ Слишком высокий уровень идеологии. Максимум: ${lawBase.requires.ideologyMax}`, ...prev.logs] };
        if (lawBase.requires.securityMin !== undefined && prev.security < lawBase.requires.securityMin) return { ...prev, logs: [`❌ Недостаточный уровень госбезопасности. Минимум: ${lawBase.requires.securityMin}`, ...prev.logs] };
        if (lawBase.requires.securityMax !== undefined && prev.security > lawBase.requires.securityMax) return { ...prev, logs: [`❌ Слишком высокий уровень госбезопасности. Максимум: ${lawBase.requires.securityMax}`, ...prev.logs] };
        
        if (lawBase.requires.socialMood) {
          for (const req of lawBase.requires.socialMood) {
            const currentMood = prev.socialMood[req.group];
            if (req.minValue !== undefined && currentMood < req.minValue) return { ...prev, logs: [`❌ Настроение группы не позволяет принять закон. Нужно: ${req.minValue}`, ...prev.logs] };
            if (req.maxValue !== undefined && currentMood > req.maxValue) return { ...prev, logs: [`❌ Настроение группы не позволяет принять закон. Максимум: ${req.maxValue}`, ...prev.logs] };
          }
        }
        if (lawBase.requires.campaigns) {
          for (const req of lawBase.requires.campaigns) {
            const camp = prev.activeCampaigns.find(c => c.templateId === req.campaignId);
            if (!camp || camp.weeksActive < req.minWeeksActive) {
                return { ...prev, logs: [`❌ Требуется кампания, действующая минимум ${req.minWeeksActive} недель.`, ...prev.logs] };
            }
          }
        }
        if (lawBase.requires.ideologySliders) {
            for (const req of lawBase.requires.ideologySliders) {
                const currentSlider = prev.ideologyState[req.slider];
                if (req.minValue !== undefined && currentSlider < req.minValue) return { ...prev, logs: [`❌ Идеологическая позиция не позволяет принять закон.`, ...prev.logs] };
                if (req.maxValue !== undefined && currentSlider > req.maxValue) return { ...prev, logs: [`❌ Идеологическая позиция не позволяет принять закон.`, ...prev.logs] };
            }
        }
      }

      let newCap = prev.politicalCapital - (lawBase.costToEnact.politicalCapital || 0);
      let newBudget = prev.budget - (lawBase.costToEnact.budget || 0);

      // Handle mutally exclusive laws via groupId
      // For regional laws, we need to append if it's a new regional overlay
      let newLaws = [...prev.legislation.laws];
      if (lawBase.level !== 'union' && targetRegionId) {
          // It's a regional law taking effect
          const existingRegionalIdx = newLaws.findIndex(l => l.id === lawId && l.regionId === targetRegionId && l.level === lawBase.level);
          if (existingRegionalIdx !== -1) {
              newLaws[existingRegionalIdx] = { ...newLaws[existingRegionalIdx], isActive: true };
          } else {
              newLaws.push({ ...lawBase, isActive: true, regionId: targetRegionId });
          }
      } else {
          // Union law
          newLaws = newLaws.map(l => {
            if (l.id === lawId && !l.regionId) return { ...l, isActive: true };
            return l;
          });
      }

      if (lawBase.groupId) {
          newLaws = newLaws.map(l => {
             // Turn off same group laws at the same level and same region
             if (l.groupId === lawBase.groupId && l.id !== lawId && l.regionId === targetRegionId && l.level === lawBase.level) {
                 return { ...l, isActive: false };
             }
             return l;
          });
      }

      // Apply initial absolute effects (maybe add these to state if we want instant boosts)
      // I'll add instant boosts for simplicity, but long term effects might be better.
      let newStability = prev.stability + (lawBase.effects?.stability || 0);
      let newSupport = prev.support + (lawBase.effects?.support || 0);
      let newIdeology = prev.ideology + (lawBase.effects?.ideology || 0);
      let newSecurity = prev.security + (lawBase.effects?.security || 0);

      return syncEconomicMechanics({
        ...prev,
        politicalCapital: newCap,
        budget: newBudget,
        stability: Math.max(0, Math.min(100, newStability)),
        support: Math.max(0, Math.min(100, newSupport)),
        ideology: Math.max(0, Math.min(100, newIdeology)),
        security: Math.max(0, Math.min(100, newSecurity)),
        legislation: { ...prev.legislation, laws: newLaws },
        logs: [`📜 Принят новый закон: ${lawBase.title}${targetRegionId ? ` в регионе ${targetRegionId}` : ''}. ${lawBase.effectsDescription}`, ...prev.logs]
      });
    });
  }, []);

  const repealLaw = useCallback((lawId: string, targetRegionId?: string) => {
    setState(prev => {
      const law = prev.legislation.laws.find(l => l.id === lawId && l.regionId === targetRegionId);
      if (!law || !law.isActive) return prev;

      // Group laws might not be repealable directly if they are required to have one active, but we'll allow it.
      const repealCost = Math.floor((law.costToEnact.politicalCapital || 0) / 2);

      if (prev.politicalCapital < repealCost) {
        return { ...prev, logs: [`❌ Недостаточно политического капитала для отмены закона: ${law.title}`, ...prev.logs] };
      }

      const newLaws = prev.legislation.laws.map(l => (l.id === lawId && l.regionId === targetRegionId) ? { ...l, isActive: false } : l);

      // We optionally subtract the instant effects if we want to be symmetrical, let's do it to prevent exploiting.
      let newStability = prev.stability - (law.effects?.stability || 0);
      let newSupport = prev.support - (law.effects?.support || 0);
      let newIdeology = prev.ideology - (law.effects?.ideology || 0);
      let newSecurity = prev.security - (law.effects?.security || 0);

      return syncEconomicMechanics({
         ...prev,
         politicalCapital: prev.politicalCapital - repealCost,
         stability: Math.max(0, Math.min(100, newStability)),
         support: Math.max(0, Math.min(100, newSupport)),
         ideology: Math.max(0, Math.min(100, newIdeology)),
         security: Math.max(0, Math.min(100, newSecurity)),
         legislation: { ...prev.legislation, laws: newLaws },
         logs: [`🗑 Закон отменен: ${law.title}. Возвращены прежние порядки.`, ...prev.logs]
      });
    });
  }, []);

  const devAddPromotion = useCallback(() => {
    setState(prev => {
        if (!prev.playerProfile) return prev;
        const newProfile = { ...prev.playerProfile };
        newProfile.promotionProgress += 25;
        
        const newState = { ...prev, playerProfile: newProfile };
        
        if (newState.playerProfile.promotionProgress >= 100) {
            newState.playerProfile.promotionProgress = 0;
            let nextRank = newState.playerProfile.adminRank;
            if (nextRank === AdminRankId.CLERK_RAIKOM) nextRank = AdminRankId.CAT_4;
            else if (nextRank === AdminRankId.CAT_4) nextRank = AdminRankId.CLERK_OBKOM;
            else if (nextRank === AdminRankId.CLERK_OBKOM) nextRank = AdminRankId.CAT_3;
            else if (nextRank === AdminRankId.CAT_3) nextRank = AdminRankId.CLERK_REPUBLIC;
            else if (nextRank === AdminRankId.CLERK_REPUBLIC) nextRank = AdminRankId.CAT_2;
            else if (nextRank === AdminRankId.CAT_2) nextRank = AdminRankId.CLERK_CENTRAL;
            else if (nextRank === AdminRankId.CLERK_CENTRAL) nextRank = AdminRankId.CAT_1;
            
            if (nextRank !== newState.playerProfile.adminRank) {
                const specializedValues = Object.values(Specialization);
                const newSpec = specializedValues[Math.floor(Math.random() * specializedValues.length)];
                newState.playerProfile.adminRank = nextRank;
                newState.playerProfile.specialization = newSpec;

                // Dynamic Org Assignment
                const playerReg = REGIONS[newState.regionAssignment || "rsfsr_msk"];
                const republicHeadsMap: Record<string, string> = {
                    "ua_ssr": "КП Украины", "by_ssr": "КП Белоруссии", "uz_ssr": "КП Узбекистана", 
                    "kz_ssr": "КП Казахстана", "ge_ssr": "КП Грузии", "az_ssr": "КП Азербайджана",
                    "lt_ssr": "КП Литвы", "md_ssr": "КП Молдавии", "lv_ssr": "КП Латвии",
                    "kg_ssr": "КП Киргизии", "tj_ssr": "КП Таджикистана", "am_ssr": "КП Армении",
                    "tm_ssr": "КП Туркмении", "ee_ssr": "КП Эстонии"
                };

                if (nextRank === AdminRankId.CAT_1 || nextRank === AdminRankId.CLERK_CENTRAL) {
                    newState.playerProfile.currentOrgName = "Центральный Аппарат (ЦК КПСС)";
                    newState.playerProfile.currentLocationName = "Москва, Старая площадь";
                } else if (nextRank === AdminRankId.CAT_2 || nextRank === AdminRankId.CLERK_REPUBLIC) {
                    const repName = republicHeadsMap[playerReg.parentRepublic] || "Компартии";
                    newState.playerProfile.currentOrgName = `ЦА ${repName}`;
                    newState.playerProfile.currentLocationName = `${repName}`;
                } else if (nextRank === AdminRankId.CAT_3 || nextRank === AdminRankId.CLERK_OBKOM) {
                    newState.playerProfile.currentOrgName = `Обком (${playerReg.name})`;
                    newState.playerProfile.currentLocationName = playerReg.name;
                } else {
                    newState.playerProfile.currentOrgName = `Райком (${playerReg.name})`;
                    newState.playerProfile.currentLocationName = `${playerReg.name}`;
                }
                
                newState.activeCareerEvent = {
                    id: `PROMOTION_${Date.now()}`,
                    title: "🎖 Повышение по службе! (DEV)",
                    description: `Вы переведены на должность: ${ADMIN_TIERS.find(t=>t.id===nextRank)?.name || nextRank}. Сфера: ${newSpec}.`,
                    effects: { score: 500, politicalCapital: 10 }
                };
                newState.logs = ["🎖 ВЫ ПОВЫШЕНЫ ПО СЛУЖБЕ!", ...newState.logs];
            }
        }
        return newState;
    });
  }, []);

  const devTriggerEvent = useCallback(() => {
    setState(prev => {
       const dummyEvent: CareerEvent = {
           id: `DEV_${Date.now()}`,
           title: "🔧 Разработческий тест",
           description: "Проверка системы ивентов и наград. Можете получить немного влияния.",
           effects: { politicalCapital: 10, reputation: 10 }
       };
       return { ...prev, activeCareerEvent: dummyEvent };
    });
  }, []);

  const devPromoteToPolitburo = useCallback(() => {
    setState(prev => {
      if (!prev.playerProfile) return prev;
      return {
        ...prev,
        playerProfile: {
          ...prev.playerProfile,
          partyRank: PartyRankId.POLITBURO_MEMBER,
        },
        logs: ["🛠️ Режим разработчика: Вы назначены членом Политбюро ЦК КПСС.", ...prev.logs]
      };
    });
  }, []);

  useEffect(() => {
    // Only attempt if not already in an event and chance hits
    if (!state.activeCareerEvent && Math.random() < 0.02) {
      const triggerAIEvent = async () => {
        try {
          const res = await fetch("/api/events/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              year: state.year,
              month: state.month,
              regionAssignment: state.regionAssignment,
              logs: state.logs.slice(0, 10),
            }),
          });
          const dynamicEvt = await res.json();
          if (dynamicEvt && dynamicEvt.title) {
            setState((prev) => ({
              ...prev,
              activeCareerEvent: {
                id: `AI_DYNAMIC_${Date.now()}`,
                ...dynamicEvt,
                historicalContext: "Сгенерировано Системой Искусственного Интеллекта на основе текущей ситуации в стране.",
              },
            }));
          }
        } catch (e) {
          console.error("AI Event Generation Failed", e);
        }
      };
      triggerAIEvent();
    }
  }, [state.week, state.month, state.year]);

  const activateSovnarkhoz = useCallback(() => {
    setState(prev => ({
      ...prev,
      sovNarkhozSystem: { ...prev.sovNarkhozSystem, active: true },
      logs: ["🏢 Учреждена система Советов Народного Хозяйства. Управление экономикой передано в регионы.", ...prev.logs],
      ideology: prev.ideology - 5 // Ослабление центра = удар по старой доктрине
    }));
  }, []);

  const createSovnarkhoz = useCallback((name: string, regionIds: string[], head: string, specialization: string) => {
    setState(prev => {
        if (!prev.sovNarkhozSystem.active) return prev;
        
        const newNarkhoz = {
            id: `snx_${Date.now()}`,
            name,
            regions: regionIds,
            head,
            efficiency: 50 + (Math.random() * 20), // Изначально средняя-высокая
            specialization,
            localismInfluence: 0, // Изначально нет
            planFulfillment: 100
        };
        
        return {
            ...prev,
            politicalCapital: prev.politicalCapital - 10,
            sovNarkhozSystem: {
                ...prev.sovNarkhozSystem,
                narkhozes: [...prev.sovNarkhozSystem.narkhozes, newNarkhoz]
            },
            logs: [`🏛️ Образован ${name} (Регионов: ${regionIds.length}). Председатель: ${head}.`, ...prev.logs]
        };
    });
  }, []);

  const investInSovnarkhoz = useCallback((id: string, amount: number) => {
      setState(prev => {
          if (prev.budget < amount) {
              return { ...prev, logs: ["❌ Недостаточно средств в бюджете Союза для инвестиций.", ...prev.logs] };
          }
          const narkhozes = prev.sovNarkhozSystem.narkhozes.map(n => {
              if (n.id === id) {
                  return { ...n, efficiency: Math.min(100, n.efficiency + 15), localismInfluence: Math.max(0, n.localismInfluence - 5) };
              }
              return n;
          });
          return {
              ...prev,
              budget: prev.budget - amount,
              sovNarkhozSystem: { ...prev.sovNarkhozSystem, narkhozes },
              logs: ["💰 Выделены дополнительные фонды для развития Совнархоза. Эффективность повышена.", ...prev.logs]
          };
      });
  }, []);

  const formCoordinationCouncil = useCallback(() => {
    setState(prev => ({
        ...prev,
        politicalCapital: prev.politicalCapital - 30, // Дорогая реформа
        sovNarkhozSystem: {
            ...prev.sovNarkhozSystem,
            coordinationCouncilActive: true
        },
        logs: ["⚖️ Сформирован Высший Совет Народного Хозяйства (ВСНХ) для координации Совнархозов. Местничество будет снижено.", ...prev.logs]
    }));
  }, []);

  const resolveSovnarkhozLocalism = useCallback((id: string, cost: number) => {
    setState(prev => {
        const narkhozes = prev.sovNarkhozSystem.narkhozes.map(n => {
            if (n.id === id) {
                return { ...n, localismInfluence: Math.max(0, n.localismInfluence - 40), planFulfillment: Math.min(120, n.planFulfillment + 10) };
            }
            return n;
        });
        
        return {
            ...prev,
            regionalBudget: prev.regionalBudget - cost,
            score: prev.score + 50,
            sovNarkhozSystem: { ...prev.sovNarkhozSystem, narkhozes },
            logs: ["🔍 Проведена кадровая чистка в Совнархозе. Проявления местничества подавлены.", ...prev.logs]
        };
    });
  }, []);

  const replaceSovnarkhozHead = useCallback((id: string) => {
    setState(prev => {
        if (prev.politicalCapital < 15) {
            return { ...prev, logs: ["❌ Недостаточно политического капитала (требуется 15 ПК) для замены руководства.", ...prev.logs] };
        }
        
        const russianLastNames = ["Свиридов", "Гришин", "Романов", "Козлов", "Кузнецов", "Орлов", "Соколов", "Федоров", "Попов", "Лебедев", "Калинин", "Егоров"];
        const russianFirstNames = ["А.Н.", "В.И.", "С.П.", "К.Е.", "М.С.", "Л.И.", "Н.С.", "Г.М.", "Д.Ф.", "Ю.В.", "А.А.", "Е.К."];
        const newHead = russianLastNames[Math.floor(Math.random() * russianLastNames.length)] + " " + russianFirstNames[Math.floor(Math.random() * russianFirstNames.length)];

        let oldHead = "";
        const narkhozes = prev.sovNarkhozSystem.narkhozes.map(n => {
            if (n.id === id) {
                oldHead = n.head;
                return { 
                  ...n, 
                  head: newHead, 
                  localismInfluence: 0, 
                  efficiency: Math.max(10, n.efficiency - 15)
                };
            }
            return n;
        });

        return {
            ...prev,
            politicalCapital: prev.politicalCapital - 15,
            sovNarkhozSystem: { ...prev.sovNarkhozSystem, narkhozes },
            logs: [`🔄 Кадровая ротация: вместо ${oldHead} новым председателем назначен ${newHead}. Местничество подавлено.`, ...prev.logs]
        };
    });
  }, []);

  const addRegionToSovnarkhoz = useCallback((id: string, regionId: string) => {
    setState(prev => {
        const narkhozes = prev.sovNarkhozSystem.narkhozes.map(n => {
            if (n.id === id) {
                if (n.regions.includes(regionId)) return n;
                return { ...n, regions: [...n.regions, regionId] };
            }
            if (n.regions.includes(regionId)) {
                return { ...n, regions: n.regions.filter(r => r !== regionId) };
            }
            return n;
        });

        const targetSnx = prev.sovNarkhozSystem.narkhozes.find(n => n.id === id);
        const regionName = prev.regionalEconomies[regionId]?.name || regionId;

        return {
            ...prev,
            sovNarkhozSystem: { ...prev.sovNarkhozSystem, narkhozes },
            logs: [`📌 Регион ${regionName} присоединен к совнархозу "${targetSnx?.name}".`, ...prev.logs]
        };
    });
  }, []);

  const fulfillComeconRequest = useCallback((reqId: string) => {
    setState(prev => {
        const req = prev.foreignRelations.activeRequests.find(r => r.id === reqId);
        if (!req) return prev;

        const currentRes = prev.detailedResources?.[req.resource] || 0;
        if (currentRes < req.amount) {
            return { ...prev, logs: [`❌ Не хватает ресурсов (${req.resource}) для выполнения запроса ${req.country}.`, ...prev.logs] };
        }

        const newResources = { ...prev.detailedResources, [req.resource]: currentRes - req.amount };
        const newRequests = prev.foreignRelations.activeRequests.filter(r => r.id !== reqId);

        return {
            ...prev,
            detailedResources: newResources,
            foreignRelations: {
                ...prev.foreignRelations,
                activeRequests: newRequests,
                internationalPrestige: Math.min(100, prev.foreignRelations.internationalPrestige + req.prestigeReward),
                comeconSupport: Math.min(100, prev.foreignRelations.comeconSupport + 2)
            },
            politicalCapital: prev.politicalCapital + req.politicalCapitalReward,
            logs: [`🤝 Выполнен запрос союзников: ${req.country} получил помощь. Ваше международное влияние растет.`, ...prev.logs]
        };
    });
  }, []);

  const rejectComeconRequest = useCallback((reqId: string) => {
    setState(prev => {
        const req = prev.foreignRelations.activeRequests.find(r => r.id === reqId);
        if (!req) return prev;

        const newRequests = prev.foreignRelations.activeRequests.filter(r => r.id !== reqId);

        return {
            ...prev,
            foreignRelations: {
                ...prev.foreignRelations,
                activeRequests: newRequests,
                internationalPrestige: Math.max(0, prev.foreignRelations.internationalPrestige - 2),
                comeconSupport: Math.max(0, prev.foreignRelations.comeconSupport - 5)
            },
            logs: [`🚫 Запрос от ${req.country} отклонен. Это может охладить наши отношения.`, ...prev.logs]
        };
    });
  }, []);

  const investInOgas = useCallback((amount: number) => {
    setState(prev => {
      if (prev.budget < amount) {
        return { ...prev, logs: ["❌ Недостаточно средств в союзном бюджете для инвестиций в ОГАС.", ...prev.logs] };
      }
      const efficiencyGain = amount / 15000; // 1.5M rubles gains 100% (or ~150k is 10%)
      return syncEconomicMechanics({
        ...prev,
        budget: prev.budget - amount,
        ogasEfficiency: Math.min(100, (prev.ogasEfficiency || 0) + efficiencyGain * 10),
        logs: [`🖥️ ОГАС: Выделено ${amount.toLocaleString()} тыс. рублей на расширение вычислительной сети. Эффективность системы выросла.`, ...prev.logs]
      });
    });
  }, []);

  const adjustPriceControls = useCallback((resourceType: string, level: number) => {
    setState(prev => {
      const updatedControlledPrices = {
        ...(prev.controlledPrices || { energy: 1.0, minerals: 1.0, food: 1.0, consumer: 1.0, military: 1.0 }),
        [resourceType]: level
      };
      
      const prevPrice = prev.controlledPrices?.[resourceType] || 1.0;
      const priceDifference = level - prevPrice;
      const stabilityImpact = resourceType === 'food' ? -priceDifference * 15 : -priceDifference * 5;
      
      return syncEconomicMechanics({
        ...prev,
        controlledPrices: updatedControlledPrices,
        stability: Math.max(0, Math.min(100, prev.stability + stabilityImpact)),
        logs: [`🏷️ ЦЕНООБРАЗОВАНИЕ: Установлен новый индекс цен на "${resourceType === 'energy' ? 'энергию' : resourceType === 'minerals' ? 'сырье' : resourceType === 'food' ? 'продукты' : resourceType === 'consumer' ? 'ширпотреб' : 'военную продукцию'}": ${level.toFixed(2)}x.`, ...prev.logs]
      });
    });
  }, []);

  const createCooperative = useCallback(() => {
    setState(prev => {
      const pcCost = 15;
      const budgetCost = 500; // 500k rubles
      if (prev.politicalCapital < pcCost) {
        return { ...prev, logs: ["❌ Недостаточно политического капитала для регистрации кооператива.", ...prev.logs] };
      }
      if (prev.budget < budgetCost) {
        return { ...prev, logs: ["❌ Недостаточно средств в союзном бюджете для регистрации кооператива.", ...prev.logs] };
      }
      return syncEconomicMechanics({
        ...prev,
        politicalCapital: prev.politicalCapital - pcCost,
        budget: prev.budget - budgetCost,
        cooperativesCount: (prev.cooperativesCount || 0) + 5,
        logs: [`💼 КООПЕРАЦИЯ: Зарегистрировано 5 новых производственных кооперативов. Всего кооперативов: ${(prev.cooperativesCount || 0) + 5}`, ...prev.logs]
      });
    });
  }, []);

  const privatizeFactory = useCallback((factoryId: string) => {
    setState(prev => {
      if (!prev.privatizationActive) {
        return { ...prev, logs: ["❌ Приватизация не разрешена законом на данном этапе.", ...prev.logs] };
      }
      
      let factoryValue = 5000;
      const newEconomies = JSON.parse(JSON.stringify(prev.regionalEconomies));
      let found = false;
      let fName = "";

      Object.keys(newEconomies).forEach(repId => {
        const rep = newEconomies[repId];
        rep.oblasts.forEach((obl: any) => {
          obl.raions.forEach((rai: any) => {
            rai.factories.forEach((f: any) => {
              if (f.id === factoryId) {
                if (f.owner === 'private') return;
                found = true;
                fName = f.name;
                f.owner = 'private';
                f.plan = 0; // Private enterprises don't have plan obligations
                factoryValue = Math.round((f.output || 100) * 8 + (f.condition || 50) * 10);
                rai.budget += Math.round(factoryValue / 10);
                rep.budget += Math.round(factoryValue / 5);
              }
            });
          });
        });
      });

      if (!found) return prev;

      const newPrivatized = [...(prev.privatizedCompanies || []), factoryId];
      const stabilityImpact = -2.0;

      return syncEconomicMechanics({
        ...prev,
        budget: prev.budget + factoryValue,
        stability: Math.max(0, Math.min(100, prev.stability + stabilityImpact)),
        privatizedCompanies: newPrivatized,
        regionalEconomies: newEconomies,
        logs: [`📈 ПРИВАТИЗАЦИЯ: Предприятие "${fName}" приватизировано за ${factoryValue.toLocaleString()} тыс. рублей.`, ...prev.logs]
      });
    });
  }, []);

  const tradeResource = useCallback((resourceName: 'energy' | 'minerals' | 'food' | 'consumer' | 'military', action: 'buy' | 'sell', amount: number) => {
    setState(prev => {
      if (prev.tradeSystem !== 'free') {
        return { ...prev, logs: ["❌ Свободная торговля за валюту заблокирована законом.", ...prev.logs] };
      }

      const exchangeRate = prev.exchangeRate || 0.64;
      const basePricesInGold = {
        energy: 0.15,
        minerals: 0.20,
        food: 0.10,
        consumer: 0.30,
        military: 0.50
      };

      const goldPrice = basePricesInGold[resourceName] * (1 / exchangeRate);

      if (action === 'buy') {
        const totalGoldCost = goldPrice * amount;
        if ((prev.goldReserves || 0) < totalGoldCost) {
          return { ...prev, logs: ["❌ Недостаточно золотого запаса для покупки.", ...prev.logs] };
        }
        const updatedResources = { ...prev.resources };
        updatedResources[resourceName] = (updatedResources[resourceName] || 0) + amount;
        
        return syncEconomicMechanics({
          ...prev,
          resources: updatedResources,
          goldReserves: Math.max(0, (prev.goldReserves || 0) - totalGoldCost),
          logs: [`🌟 ИМПОРТ: Закуплено ${amount} ед. "${resourceName}" за ${totalGoldCost.toFixed(2)} тонн золота.`, ...prev.logs]
        });
      } else {
        if ((prev.resources[resourceName] || 0) < amount) {
          return { ...prev, logs: ["❌ Недостаточно физического запаса ресурса для экспорта.", ...prev.logs] };
        }
        const updatedResources = { ...prev.resources };
        updatedResources[resourceName] = Math.max(0, (updatedResources[resourceName] || 0) - amount);
        const totalGoldGain = goldPrice * amount * 0.95;

        return syncEconomicMechanics({
          ...prev,
          resources: updatedResources,
          goldReserves: (prev.goldReserves || 0) + totalGoldGain,
          logs: [`🌟 ЭКСПОРТ: Продано ${amount} ед. "${resourceName}" на мировом рынке за ${totalGoldGain.toFixed(2)} тонн золота.`, ...prev.logs]
        });
      }
    });
  }, []);

  return { 
    state,
    createCharacter, 
    nextMonth, 
    resetGame, 
    handleTelephoneRight, 
    resolvePlenum, 
    resolvePetition, 
    startAttestationQuiz, 
    submitAttestationReport,
    submitAttestationQuiz, 
    finalizeAttestation,
    acknowledgeCareerEvent,
    resolvePolitburoSkippedMeeting,
    participateInPolitburoMeeting,
    skipAttestation,
    interactWithFactory,
    initiateBarterDeal,
    constructFactory,
    resolveConstructionDecision,
    togglePartyControlParticipation,
    requestBudget,
    toggleCallCenter,
    performCareerAction,
    startNegotiation,
    resolveNegotiation,
    activateSovnarkhoz,
    createSovnarkhoz,
    investInSovnarkhoz,
    replaceSovnarkhozHead,
    addRegionToSovnarkhoz,
    formCoordinationCouncil,
    resolveSovnarkhozLocalism,
    fulfillComeconRequest,
    rejectComeconRequest,
    enactLaw,
    repealLaw,
    startIdeologicalCampaign,
    stopIdeologicalCampaign,
    adjustIdeologySlider,
    devAddPromotion,
    devTriggerEvent,
    devPromoteToPolitburo,
    investInOgas,
    adjustPriceControls,
    createCooperative,
    privatizeFactory,
    tradeResource,
    setState
  };
}
