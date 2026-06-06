import React, { useState } from "react";
import { RESOURCES } from "../resources";
import { REGIONS } from "../constants";
import { TrendingUp, Package, Zap, Droplets, Target, Wallet, Landmark, Map, Factory as FactoryIcon, Users as UsersIcon, ChevronRight, MapPin, Scale, Percent, Briefcase, AlertTriangle, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GameState, RegionalEconomy, OblastEconomy, Factory } from "../types";
import { ResourceDrilldown } from "./ResourceDrilldown";
import { RegionalEconomyTab } from "./RegionalEconomyTab";
import { InfoTooltip } from "./InfoTooltip";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

import { ConsumptionPanel } from "./ConsumptionPanel";

interface EconomyTabProps {
  state: GameState;
  interactWithFactory?: (factoryId: string, actionType: "repair" | "upgrade" | "bonuses" | "propaganda" | "secure_supplies" | "reorganize") => void;
  requestBudget?: () => void;
  constructFactory?: (type: Factory["type"]) => void;
  startNegotiation?: (type: any, amount: number) => void;
  investInOgas?: (amount: number) => void;
  adjustPriceControls?: (resourceType: string, level: number) => void;
  createCooperative?: () => void;
  privatizeFactory?: (factoryId: string) => void;
  tradeResource?: (resourceName: any, action: 'buy' | 'sell', amount: number) => void;
  activateSovnarkhoz?: () => void;
  investInSovnarkhoz?: (id: string, amount: number) => void;
  replaceSovnarkhozHead?: (id: string) => void;
  resolveSovnarkhozLocalism?: (id: string, cost: number) => void;
}

export const EconomyTab: React.FC<EconomyTabProps> = ({ 
  state, 
  interactWithFactory, 
  requestBudget, 
  constructFactory, 
  startNegotiation,
  investInOgas,
  adjustPriceControls,
  createCooperative,
  privatizeFactory,
  tradeResource,
  activateSovnarkhoz,
  investInSovnarkhoz,
  replaceSovnarkhozHead,
  resolveSovnarkhozLocalism
}) => {
  const [viewMode, setViewMode] = useState<"union" | "reforms" | "regional">("union");
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [selectedOblast, setSelectedOblast] = useState<string | null>(null);

  // Quick price slider state
  const [editedPrices, setEditedPrices] = useState<Record<string, number>>(() => {
    return state.controlledPrices || { energy: 1.0, minerals: 1.0, food: 1.0, consumer: 1.0, military: 1.0 };
  });

  const [tradeAmount, setTradeAmount] = useState<number>(500);

  const renderReformsPanel = () => {
    // 1. Gather candidates for privatization
    const candidates: { id: string; name: string; type: string; workers: number; value: number }[] = [];
    Object.entries(state.regionalEconomies || {}).forEach(([repId, rep]: any) => {
      rep.oblasts?.forEach((obl: any) => {
        obl.raions?.forEach((rai: any) => {
          rai.factories?.forEach((f: any) => {
            if (f.owner !== 'private' && !f.isUnderConstruction) {
              const factoryValue = Math.round((f.output || 100) * 8 + (f.condition || 50) * 10);
              candidates.push({
                id: f.id,
                name: f.name || `${f.type.toUpperCase()} цех`,
                type: f.type,
                workers: f.workers || 1000,
                value: factoryValue
              });
            }
          });
        });
      });
    });

    // 2. Base prices for trade calculation
    const basePricesInGold = {
      energy: 0.15,
      minerals: 0.20,
      food: 0.10,
      consumer: 0.30,
      military: 0.50
    };
    const rate = state.exchangeRate || 0.64;

    const snx = state.sovNarkhozSystem || { active: false, coordinationCouncilActive: false, efficiency: 50, decentralizationLevel: 0, narkhozes: [] };
    const turnoverTax = state.turnoverTaxRate !== undefined ? state.turnoverTaxRate : 25;
    const profitTax = state.profitTaxRate !== undefined ? state.profitTaxRate : 0;
    const isTaxReformed = profitTax > 0;
    const unemployment = state.unemploymentRate !== undefined ? state.unemploymentRate : 0.0;
    const wcActive = state.workersCouncilsActive || false;
    const wcInfluence = state.workersCouncilInfluence !== undefined ? state.workersCouncilInfluence : (wcActive ? 50 : 0);

    return (
      <div className="space-y-8 animate-fadeIn text-gray-900 leading-normal">
        {/* Header summary of current laws state */}
        <div className="p-4 bg-orange-50 border border-orange-200">
          <h3 className="font-serif font-black text-lg text-orange-950 uppercase mb-1">Действующие рычаги управления экономикой</h3>
          <p className="text-xs text-orange-900 leading-relaxed">
            Политические реформы и принятые законы изменяют принципы товарно-денежного оборота в Советском Союзе. 
            Ниже приведены основные государственные механики, регулируемые показатели и доступные ручные корректировки экономической политики СССР.
          </p>
        </div>

        {/* ROW 1: PLANNING & MANAGEMENT AUTONOMY */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Planning and Cybernetics Grid */}
          <div className="ussr-card bg-white p-4 border border-red-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-serif font-black uppercase text-sm border-b pb-2 mb-4 flex items-center gap-2 text-red-950">
                <Zap className="w-4 h-4 text-red-650" /> 1. Система Планирования & Сверхсеть ОГАС
              </h3>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center bg-gray-50 p-2 border border-gray-100">
                  <span className="font-bold uppercase text-[9px] text-gray-500">Метод расчёта планов</span>
                  <span className="font-mono font-black uppercase text-red-800">
                    {state.economicMechanics?.planningSystem === 'ogas' && "🖥️ ОГАС (Кибернетический)"}
                    {state.economicMechanics?.planningSystem === 'indicative' && "📊 Индикативный метод"}
                    {(!state.economicMechanics?.planningSystem || state.economicMechanics?.planningSystem === 'central') && "📝 Директивный (Центроплан)"}
                  </span>
                </div>

                {state.ogasActive ? (
                  <div className="space-y-3 bg-red-50/50 p-3 border border-red-100">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-700">Вычислительная мощность ОГАС:</span>
                      <span className="font-mono font-black text-red-800 text-sm">{(state.ogasEfficiency || 0).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-red-700 h-full transition-all" style={{ width: `${state.ogasEfficiency || 0}%` }} />
                    </div>
                    <p className="text-[10px] text-gray-650 leading-relaxed">
                      Общегосударственная автоматизированная система сама пересчитывает целевые показатели предприятий каждую неделю в ответ на товарные дефициты на складах. 
                      Выделяйте средства на новые ЕС ЭВМ для увеличения мощности сбора информации.
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={() => investInOgas && investInOgas(100000)}
                        disabled={state.budget < 100000}
                        className="w-full bg-red-800 hover:bg-red-900 text-white font-bold uppercase text-[9px] py-1.5 px-3 border border-red-950 transition-colors disabled:opacity-40"
                      >
                        Выделить 100 000 тыс. руб на ЕС ЭВМ
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-gray-50 border border-gray-100 text-[10px] text-gray-500 italic rounded">
                    🖥️ Общегосударственная автоматизированная система Глушкова (ОГАС) не развернута. Примите закон "Внедрение телекоммуникаций и ОГАС" для запуска кибернетического управления экономикой СССР.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 2. Self-financing and Khozraschet */}
          <div className="ussr-card bg-white p-4 border border-blue-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-serif font-black uppercase text-sm border-b pb-2 mb-4 flex items-center gap-2 text-blue-950">
                <Landmark className="w-4 h-4 text-blue-650" /> 2. Производственная автономия & Хозрасчёт
              </h3>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center bg-gray-50 p-2 border border-gray-100">
                  <span className="font-bold uppercase text-[9px] text-gray-500">Права предприятий</span>
                  <span className="font-mono font-black uppercase text-blue-800">
                    {state.khozraschetLevel === 'full' && "🌟 Полное самофинансирование"}
                    {state.khozraschetLevel === 'limited' && "🛡️ Ограниченный Косыгинский"}
                    {(!state.khozraschetLevel || state.khozraschetLevel === 'none') && "🔒 Сметно-бюджетная система"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-2 border border-gray-100 bg-gray-50">
                    <span className="text-[8px] font-black text-gray-400 block uppercase mb-1">Выборы руководства</span>
                    <span className={`font-mono text-[9px] font-black ${state.directorElections ? 'text-green-700 bg-green-50 px-1' : 'text-gray-400'}`}>
                      {state.directorElections ? "РАЗРЕШЕНЫ СТК" : "НАЗНАЧЕНИЕ ЦК КОМБИНАТОВ"}
                    </span>
                  </div>
                  <div className="p-2 border border-gray-100 bg-gray-50">
                    <span className="text-[8px] font-black text-gray-400 block uppercase mb-1">Советы коллективов (СТК)</span>
                    <span className={`font-mono text-[9px] font-black ${state.workersCouncilsActive ? 'text-green-700 bg-green-50 px-1' : 'text-gray-400'}`}>
                      {state.workersCouncilsActive ? "ВКЛЮЧЕНЫ" : "ЗАБЛОКИРОВАНЫ"}
                    </span>
                  </div>
                </div>

                {wcActive && (
                  <div className="space-y-2 bg-emerald-50/50 p-2.5 border border-emerald-100 rounded text-[10px]">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-emerald-950">Влияние трудовых советов (СТК):</span>
                      <span className="font-mono font-black text-emerald-800">{wcInfluence}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-600 h-full transition-all" style={{ width: `${wcInfluence}%` }} />
                    </div>
                    <p className="text-[9px] text-gray-500 leading-relaxed">
                      Трудовые коллективы с высоким влиянием блокируют авторитарные решения дирекции, повышают удовлетворённость кадров, но могут препятствовать резкой модернизации из-за нежелания сокращений.
                    </p>
                  </div>
                )}

                {state.khozraschetLevel === 'full' && (
                  <div className="p-2.5 bg-blue-50 border border-blue-100 text-[10px] text-blue-900 leading-relaxed rounded">
                    ⚠️ <strong>Предупреждение Госплана:</strong> При полной финансовой автономии заводы сами распоряжаются своей прибылью. 
                    Если предприятие показывает убытки в течение 12 недель, оно закрывается по банкротству, увеличивая общую безработицу в регионе.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ROW 2: PRICE REGULATION & SOVIET TAXATION */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 3. Pricing Indices Slider Section */}
          <div className="ussr-card bg-white p-4 border border-amber-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-serif font-black uppercase text-sm border-b pb-2 mb-4 flex items-center gap-2 text-amber-950">
                <Zap className="w-4 h-4 text-amber-600" /> 3. Госкомцен СССР (Прейскурантные Индексы)
              </h3>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center bg-gray-50 p-2 border border-gray-100">
                  <span className="font-bold uppercase text-[9px] text-gray-500">Система ценообразования</span>
                  <span className="font-mono font-black uppercase text-amber-800">
                    {state.priceSystem === 'free' && "📈 Рыночное ценообразование"}
                    {state.priceSystem === 'dual' && "⚖️ Двухканальные цены (План + Рынок)"}
                    {(!state.priceSystem || state.priceSystem === 'controlled') && "🔒 Жесткие цены Госкомцена"}
                  </span>
                </div>

                {state.priceSystem === 'controlled' || state.priceSystem === 'dual' ? (
                  <div className="space-y-3">
                    <p className="text-[10px] text-gray-600 leading-relaxed">
                      Вы можете регулировать нормативный индекс оптового отпуска. 
                      <strong>Повышение цен</strong> повышает выручку комбинатов, но снижает благосостояние населения и вызывает падение Социальной Стабильности.
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {[
                        { key: "energy", label: "Энерг." },
                        { key: "minerals", label: "Сырье" },
                        { key: "food", label: "Прод." },
                        { key: "consumer", label: "Потреб." },
                        { key: "military", label: "Воен." }
                      ].map(item => {
                        const currentPrice = state.controlledPrices?.[item.key] || 1.0;
                        return (
                          <div key={item.key} className="p-1.5 border border-gray-100 bg-gray-50/50 flex flex-col justify-between">
                            <span className="font-black text-[7.5px] block uppercase text-gray-500 text-center mb-0.5">{item.label}</span>
                            <div className="text-center my-0.5 border-b pb-1 mb-1">
                              <span className="font-mono text-[10px] font-black text-amber-800 bg-amber-50 px-1 py-0.5 rounded">{currentPrice.toFixed(2)}x</span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <button
                                onClick={() => {
                                  const newVal = Math.max(0.5, currentPrice - 0.1);
                                  adjustPriceControls && adjustPriceControls(item.key, newVal);
                                }}
                                className="w-full py-0.5 bg-white hover:bg-gray-100 border border-gray-200 text-gray-850 font-mono font-black text-[8px] text-center transition-colors"
                              >
                                -0.1
                              </button>
                              <button
                                onClick={() => {
                                  const newVal = Math.min(2.5, currentPrice + 0.1);
                                  adjustPriceControls && adjustPriceControls(item.key, newVal);
                                }}
                                className="w-full py-0.5 bg-white hover:bg-gray-150 border border-gray-200 text-gray-850 font-mono font-black text-[8px] text-center transition-colors"
                              >
                                +0.1
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-gray-50 border border-gray-100 text-[10px] text-gray-500 italic rounded">
                    📈 Рычаги государственного контроля цен не действуют. Цены колеблются свободно.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. Tax System and Union Budget (NEW DISPLAY) */}
          <div className="ussr-card bg-white p-4 border border-violet-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-serif font-black uppercase text-sm border-b pb-2 mb-4 flex items-center gap-2 text-violet-950">
                <Percent className="w-4 h-4 text-violet-650" /> 4. Налоговая Система & Фискальные ставки
              </h3>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center bg-gray-50 p-2 border border-gray-100">
                  <span className="font-bold uppercase text-[9px] text-gray-500">Режим налогообложения</span>
                  <span className={`font-mono font-black uppercase ${isTaxReformed ? "text-violet-750" : "text-gray-700"}`}>
                    {isTaxReformed ? "💼 Индустриальная реформа налогов" : "🔒 Классическое бюджетное изъятие"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-2 border border-gray-100 bg-gray-50">
                    <span className="text-[8px] font-black text-gray-400 block uppercase mb-1">Налог с оборота</span>
                    <span className="font-mono text-base font-black text-violet-700">{turnoverTax}%</span>
                    <p className="text-[7.5px] text-gray-400 mt-0.5 font-sans leading-none">Определяет надбавку на товары потребления</p>
                  </div>
                  <div className="p-2 border border-gray-100 bg-gray-50">
                    <span className="text-[8px] font-black text-gray-400 block uppercase mb-1">Налог на прибыль СНК</span>
                    <span className="font-mono text-base font-black text-violet-700">{profitTax}%</span>
                    <p className="text-[7.5px] text-gray-400 mt-0.5 font-sans leading-none">Взимается с финансовой прибыли заводов</p>
                  </div>
                </div>

                <div className="p-2.5 bg-violet-50/50 border border-violet-100 text-[10px] text-violet-900 rounded leading-relaxed">
                  {isTaxReformed ? (
                    <p>
                      ✅ <strong>Реформа активна:</strong> Прямые поборы с прилавков снижены, заводы мотивированы минимизировать издержки, развивать рентабельность и платить справедливый корпоративно-артельный налог напрямую в Госказну.
                    </p>
                  ) : (
                    <p>
                      🔒 <strong>Советская система:</strong> Основной доход бюджета идет от "Налога с оборота" (25%) при нулевом налоге на прибыль. Заводам невыгодно наращивать избыточную рентабельность, они стараются раздуть плановые расходы.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 3: COOPERATIVES & STATE ASSETS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Cooperatives Control Panel */}
          <div className="ussr-card bg-white p-4 border border-green-900/10 shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="font-serif font-black uppercase text-sm border-b pb-2 flex items-center gap-2 text-green-950">
                <UsersIcon className="w-4 h-4 text-green-650" /> 5. Кооперация и Малый Бизнес
              </h3>
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 border border-gray-100 bg-gray-50 text-center">
                    <span className="text-[8px] font-black uppercase text-gray-400 block mb-1">Артельные Кооперативы</span>
                    <span className="font-mono text-xl font-black text-green-700">{state.cooperativesActive ? (state.cooperativesCount || 30) : "ЗАБЛОКИРОВАНЫ"}</span>
                  </div>
                  <div className="p-3 border border-gray-100 bg-gray-50 text-center">
                    <span className="text-[8px] font-black uppercase text-gray-400 block mb-1">Индивидуалы и Патенты</span>
                    <span className="font-mono text-xl font-black text-slate-700">{state.privateSectorActive ? (state.privateBusinessCount || 10) : "ЗАБЛОКИРОВАНЫ"}</span>
                  </div>
                </div>

                {state.cooperativesActive ? (
                  <div className="p-3 bg-green-50/50 border border-green-100 space-y-3 rounded">
                    <p className="text-[10px] text-green-900 leading-relaxed">
                      Кооперативный сектор насыщает прилавки товарами широкого потребления без привлечения плановых снабженческих фондов и еженедельно отчисляет фиксированную пошлину в союзный бюджет. 
                    </p>
                    <button
                      onClick={() => createCooperative && createCooperative()}
                      disabled={state.politicalCapital < 15 || state.budget < 500}
                      className="w-full bg-green-750 hover:bg-green-800 text-white font-bold uppercase text-[9px] py-1.5 px-3 border border-green-950 transition-colors disabled:opacity-40"
                    >
                      Выдать лицензии на 5 кооперативов (15 ПК, 500 тыс. руб)
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-gray-50 border border-gray-100 text-[10px] text-gray-500 italic rounded">
                    💼 Кооперативный сектор запрещен Конвенцией о нетрудовых доходах. Сначала необходимо принять закон о Легализации кооперации в союзном Политбюро.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Privatization State Assets */}
          <div className="ussr-card bg-white p-4 border border-slate-900/10 shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="font-serif font-black uppercase text-sm border-b pb-2 flex items-center gap-2 text-slate-950">
                <Landmark className="w-4 h-4 text-slate-650" /> 6. Приватизация и Продажа Фондов
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center bg-gray-50 p-2 border border-gray-100">
                  <span className="font-bold uppercase text-[9px] text-gray-500">Право отчуждения имущества</span>
                  <span className={`font-mono font-black uppercase ${state.privatizationActive ? 'text-green-700' : 'text-red-700'}`}>
                    {state.privatizationActive ? `ДА (Ваучерная / Денежная)` : "НЕТ (Госмонополия)"}
                  </span>
                </div>

                {state.privatizationActive ? (
                  <>
                    <p className="text-[10px] text-gray-655 leading-relaxed">
                      Вы можете продать государственные комбинаты частным акционерам. 
                      Это дает <strong>крупное мгновенное денежное наполнение</strong> в союзный бюджет СССР, но ослабляет плановый сектор и наносит урон Социалистической стабильности.
                    </p>
                    <div className="space-y-2 max-h-[120px] overflow-y-auto pr-2 border-t pt-2">
                      {candidates.slice(0, 4).map(c => (
                        <div key={c.id} className="p-2 border border-gray-100 bg-gray-50/50 flex justify-between items-center text-[10px]">
                          <div>
                            <span className="font-bold text-gray-800 block text-[9px]">{c.name}</span>
                            <span className="text-[8px] uppercase text-gray-400 font-bold">{c.type} • {c.workers.toLocaleString()} рабочих</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-amber-700">+{c.value.toLocaleString()} тыс. ₽</span>
                            <button
                              onClick={() => privatizeFactory && privatizeFactory(c.id)}
                              className="bg-red-800 hover:bg-red-900 text-white font-bold uppercase text-[8px] py-1 px-2 border border-red-950 transition-colors"
                            >
                              Продать
                            </button>
                          </div>
                        </div>
                      ))}
                      {candidates.length === 0 && (
                        <p className="text-[10px] text-center opacity-50 italic py-4">Нет государственных предприятий, готовых к приватизации.</p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="p-3 bg-gray-50 border border-gray-100 text-[10px] text-gray-500 italic rounded">
                    🔒 Имущество комбинатов принадлежит союзному государству. Для продажи цехов акционерам необходимо легализовать приватизацию в Политбюро.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: FOREIGN TRADE */}
        <div className="ussr-card bg-white p-4 border border-yellow-905/10 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-serif font-black uppercase text-sm border-b pb-2 mb-4 flex items-center gap-2 text-yellow-950">
              <UsersIcon className="w-4 h-4 text-amber-600" /> 7. Внешняя Торговля & Пополнение Золотого Запаса
            </h3>
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-2 border border-gray-100 bg-gray-50 text-center">
                  <span className="text-[8px] font-bold text-gray-400 block uppercase">Внешнеторговый статус</span>
                  <span className="font-mono text-xs font-black text-blue-900 uppercase">
                    {state.tradeSystem === 'free' ? "🌐 Свободный рынок" : state.tradeSystem === 'limited' ? "🤝 СЭВ-Клиринг" : "🔒 Валютная Монополия Внешторга"}
                  </span>
                </div>
                <div className="p-2 border border-gray-100 bg-gray-50 text-center">
                  <span className="text-[8px] font-bold text-gray-400 block uppercase">Золотой запас СССР</span>
                  <span className="font-mono text-sm font-black text-amber-600">{(state.goldReserves || 0).toFixed(1)} тонн чистейшего золота</span>
                </div>
                <div className="p-2 border border-gray-100 bg-gray-50 text-center">
                  <span className="text-[8px] font-bold text-gray-400 block uppercase">Курс Госбанка СССР</span>
                  <span className="font-mono text-xs font-black text-slate-800">1 доллар США = {(state.exchangeRate || 0.64).toFixed(4)} руб.</span>
                </div>
              </div>

              {state.tradeSystem === 'free' ? (
                <div className="space-y-4 bg-yellow-50/15 p-4 border border-yellow-105 rounded">
                  <h4 className="font-black text-[9px] uppercase tracking-wider text-yellow-900 mb-2">Интервенции Внешторга (Пакеты поставок по {tradeAmount} ед.)</h4>
                  <div className="flex gap-2 items-center mb-1">
                    <span className="font-bold text-gray-700">Задать размер лота:</span>
                    <div className="flex gap-1.5">
                      {[100, 500, 1000].map(amt => (
                        <button
                          key={amt}
                          onClick={() => setTradeAmount(amt)}
                          className={`px-3 py-1 text-[10px] font-mono font-bold border transition-colors ${tradeAmount === amt ? 'bg-amber-100 border-amber-300 text-amber-900 font-black' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                        >
                          {amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 border-t pt-3">
                    {[
                      { key: "energy", label: "Энергоносители", unit: "кВт·ч" },
                      { key: "minerals", label: "Промышленное сырье", unit: "тонн" },
                      { key: "food", label: "Пшеница и продукты", unit: "тонн" },
                      { key: "consumer", label: "Потребительские товары", unit: "шт" },
                      { key: "military", label: "Вооружения и лицензии", unit: "ед." }
                    ].map(res => {
                      const goldPricePerUnit = basePricesInGold[res.key as keyof typeof basePricesInGold] * (1 / rate);
                      const totalGoldCost = Number((goldPricePerUnit * tradeAmount).toFixed(2));
                      const currentStock = state.resources?.[res.key] || 0;

                      return (
                        <div key={res.key} className="p-3 bg-white border border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                          <div>
                            <span className="font-black uppercase tracking-tight text-gray-800 block text-[9px]">{res.label}</span>
                            <span className="text-[8px] text-gray-500 font-bold uppercase">Склад Союза: {currentStock.toFixed(0)} • Цена за лот: {goldPricePerUnit.toFixed(4)} т. золота/ед.</span>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3">
                            <span className="font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px]">{totalGoldCost} т. золота</span>
                            <div className="flex gap-1">
                              <button
                                onClick={() => tradeResource && tradeResource(res.key, 'buy', tradeAmount)}
                                disabled={(state.goldReserves || 0) < totalGoldCost}
                                className="px-3 py-1.5 bg-green-700 hover:bg-green-800 text-white font-bold uppercase text-[8px] transition-colors disabled:opacity-40"
                              >
                                Импорт (-)
                              </button>
                              <button
                                onClick={() => tradeResource && tradeResource(res.key, 'sell', tradeAmount)}
                                disabled={currentStock < tradeAmount}
                                className="px-3 py-1.5 bg-red-800 hover:bg-red-900 text-white font-bold uppercase text-[8px] transition-colors disabled:opacity-40"
                              >
                                Экспорт (+)
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-gray-50 border border-gray-100 text-[10px] text-gray-500 italic rounded">
                  🔒 Мировые сделки и валютные операции заблокированы. Примите закон "Свободная внешняя торговля" для открытия золотовалютного рынка.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 5: GEOGRAPHIC SOVNARKHOZ AND UNEMPLOYMENT SYSTEM */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 8. Economic Councils (Sovnarkhozes) */}
          <div className="ussr-card bg-white p-4 border border-rose-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-serif font-black uppercase text-sm border-b pb-2 mb-4 flex items-center gap-2 text-rose-950">
                <Building2 className="w-4 h-4 text-rose-650" /> 8. Система Региональных Совнархозов (СНХ)
              </h3>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center bg-gray-50 p-2 border border-gray-100">
                  <span className="font-bold uppercase text-[9px] text-gray-500">Региональное планирование</span>
                  <span className={`font-mono font-black uppercase ${snx.active ? "text-rose-700" : "text-gray-500"}`}>
                    {snx.active ? "🏛️ Совнархозы (Территориальное)" : "🔒 Министерства (Отраслевое вертикальное)"}
                  </span>
                </div>

                {snx.active ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                      <div className="p-1.5 bg-rose-50/50 border border-rose-100 rounded">
                        <span className="text-[7.5px] block font-bold text-gray-500 uppercase">Эффективность</span>
                        <span className="font-mono text-xs font-bold text-rose-800">{snx.efficiency.toFixed(1)}%</span>
                      </div>
                      <div className="p-1.5 bg-rose-50/50 border border-rose-100 rounded">
                        <span className="text-[7.5px] block font-bold text-gray-500 uppercase">Всего СНХ</span>
                        <span className="font-mono text-xs font-bold text-rose-800">{snx.narkhozes?.length || 0} совн.</span>
                      </div>
                      <div className="p-1.5 bg-rose-50/50 border border-rose-100 rounded">
                        <span className="text-[7.5px] block font-bold text-gray-500 uppercase">ВСНХ Координация</span>
                        <span className="font-mono text-[8px] font-black uppercase text-rose-800">
                          {snx.coordinationCouncilActive ? "✅ Активен" : "❌ Нет"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 border-t pt-2">
                      <span className="text-[9px] font-bold text-gray-400 block uppercase">Местничество и Инструкции СНХ:</span>
                      <div className="max-h-[140px] overflow-y-auto pr-1 space-y-1.5">
                        {snx.narkhozes?.map((n: any) => (
                          <div key={n.id} className="p-2 border border-gray-100 bg-gray-50/50 rounded flex justify-between items-center text-[10px]">
                            <div>
                              <span className="font-bold text-gray-800 block text-[9.5px]">{n.name}</span>
                              <span className="text-[8px] uppercase text-gray-400 font-bold block">Председатель: {n.head}</span>
                            </div>
                            <div className="text-right flex flex-col items-end gap-1">
                              <span className="font-mono font-bold text-red-650 text-[9px]">Саботаж: {n.localismInfluence?.toFixed(0)}%</span>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => resolveSovnarkhozLocalism && resolveSovnarkhozLocalism(n.id, 1)}
                                  disabled={state.regionalBudget < 1}
                                  className="px-1.5 py-0.5 bg-red-600 hover:bg-red-700 text-white font-mono text-[8px] font-bold transition-all disabled:opacity-45"
                                  title="Подавить местничество (1 рег. бюджет)"
                                >
                                  Чистка
                                </button>
                                <button
                                  onClick={() => investInSovnarkhoz && investInSovnarkhoz(n.id, 10000)}
                                  disabled={state.budget < 10000}
                                  className="px-1.5 py-0.5 bg-rose-800 hover:bg-rose-900 text-white font-mono text-[8px] font-bold transition-all disabled:opacity-45"
                                  title="Инвестировать 10,000 тыс. руб."
                                >
                                  +Фонды
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {(!snx.narkhozes || snx.narkhozes.length === 0) && (
                          <p className="text-[9px] text-center opacity-55 italic py-1 text-gray-500">
                            Все Совнархозы пусты. Перейдите на вкладку "Совнархозы" для их формирования.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[10px] text-gray-650 leading-relaxed font-sans">
                      Экономика управляется министерствами из центра. Регионы подчинены отраслевой субординации.
                    </p>
                    {state.historicalPhase === 'thaw' ? (
                      <button
                        onClick={() => activateSovnarkhoz && activateSovnarkhoz()}
                        className="w-full bg-rose-800 hover:bg-rose-900 text-white font-bold uppercase text-[9px] py-1.5 px-3 border border-rose-950 transition-colors"
                      >
                        🚀 Объявить реформу децентрализации Совнархозов (1957)
                      </button>
                    ) : (
                      <div className="p-2.5 bg-rose-50 border border-rose-100/70 text-[9px] text-rose-800 italic rounded">
                        ⚠️ Запуск территориальной реформы требует отставки консервативного крыла и наступления политической эпохи «Оттепели».
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 9. Unemployment & Labour Balancer System */}
          <div className="ussr-card bg-white p-4 border border-teal-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-serif font-black uppercase text-sm border-b pb-2 mb-4 flex items-center gap-2 text-teal-950">
                <Briefcase className="w-4 h-4 text-teal-650" /> 9. Баланс занятости & Безработица
              </h3>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center bg-gray-50 p-2 border border-gray-100">
                  <span className="font-bold uppercase text-[9px] text-gray-500">Идеологический статус труда</span>
                  <span className={`font-mono font-black uppercase ${unemployment > 1.5 ? "text-amber-700 font-black" : "text-emerald-700"}`}>
                    {unemployment > 1.5 ? "🛑 Рыночный дрейф (Капитализм)" : "🌟 Всеобщее коммунистическое право на труд"}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-700">Зарегистрированная безработица:</span>
                    <span className="font-mono font-black text-rose-700 text-sm">{unemployment.toFixed(2)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full transition-all" style={{ width: `${Math.min(100, Math.max(2, unemployment * 10))}%` }} />
                  </div>
                  <p className="text-[10px] text-gray-650 leading-relaxed">
                    Конституция СССР гарантирует полную трудовую занятость. Внедрение самоокупаемости предприятий и свободного хозрасчёта может вызвать сокращения и вынужденные увольнения при убыточности.
                  </p>
                </div>

                <div className="p-2.5 bg-teal-50/50 border border-teal-100 text-[9.5px] text-teal-900 rounded leading-relaxed">
                  {unemployment > 2.0 ? (
                    <p className="text-red-700 font-bold">
                      ⚠️ <strong>Высокая безработица!</strong> Снижает доверие рабочего класса перед левыми идеологическими установками и отрицательно влияет на стабильность каждый ход.
                    </p>
                  ) : (
                    <p className="text-emerald-800">
                      🏢 <strong>Полная коммунистическая занятость гарантирована.</strong> Тунеядство уголовно наказуемо, социальная безопасность гарантирована государством.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTabHeader = () => (
    <div className="flex flex-wrap gap-2 md:gap-4 mb-4 border-b border-gray-200 pb-4">
      <button 
        onClick={() => setViewMode("union")} 
        className={`px-4 py-2 border text-sm font-bold uppercase transition-all duration-150 ${viewMode === "union" ? "bg-red-850 text-white border-red-950 font-black" : "opacity-60 hover:opacity-100 hover:bg-gray-100"}`}
      >
        Госплан СССР (Вся экономика)
      </button>
      <button 
        onClick={() => setViewMode("reforms")} 
        className={`px-4 py-2 border text-sm font-bold uppercase transition-all duration-150 ${viewMode === "reforms" ? "bg-amber-800 text-white border-amber-955 font-black" : "opacity-60 hover:opacity-100 hover:bg-gray-100"}`}
      >
        Управление и Реформы (15 Механик)
      </button>
      <button 
        onClick={() => setViewMode("regional")} 
        className={`px-4 py-2 border text-sm font-bold uppercase transition-all duration-150 ${viewMode === "regional" ? "bg-blue-800 text-white border-blue-900 font-black" : "opacity-60 hover:opacity-100 hover:bg-gray-100"}`}
      >
        Мой Регион
      </button>
    </div>
  );

  if (viewMode === "regional") {
    return (
      <div className="space-y-6">
        {renderTabHeader()}
        <RegionalEconomyTab 
          state={state} 
          interactWithFactory={interactWithFactory} 
          requestBudget={requestBudget} 
          constructFactory={constructFactory} 
          startNegotiation={startNegotiation}
        />
      </div>
    );
  }

  if (viewMode === "reforms") {
    return (
      <div className="max-w-5xl space-y-6 pb-12">
        {renderTabHeader()}
        {renderReformsPanel()}
      </div>
    );
  }

  const historyData = (state.budgetHistory || []).slice(-6).map(item => ({
    ...item,
    name: `${item.month}/${item.year.toString().slice(-2)}`
  }));

  const revenueData = [
    { name: "Налог с оборота", value: state.budgetBreakdown?.revenue?.turnoverTax ?? 0, fill: "#dc2626" },
    { name: "Отчисл. от прибыли", value: state.budgetBreakdown?.revenue?.profitDeductions ?? 0, fill: "#ef4444" },
    { name: "Подоходный налог", value: state.budgetBreakdown?.revenue?.incomeTax ?? 0, fill: "#b91c1c" },
    { name: "С/х налог", value: state.budgetBreakdown?.revenue?.agriTax ?? 0, fill: "#f87171" },
    { name: "Госзаймы", value: state.budgetBreakdown?.revenue?.stateLoans ?? 0, fill: "#991b1b" },
    { name: "Соцстрах", value: state.budgetBreakdown?.revenue?.socialInsurance ?? 0, fill: "#7f1d1d" },
    { name: "Прочее", value: state.budgetBreakdown?.revenue?.other ?? 0, fill: "#450a0a" },
  ];

  const expenseData = [
    { name: "Народное хозяйство", value: state.budgetBreakdown?.expenses?.economy ?? 0, fill: "#2563eb" },
    { name: "Соцкультбыт", value: state.budgetBreakdown?.expenses?.social ?? 0, fill: "#3b82f6" },
    { name: "Оборона", value: state.budgetBreakdown?.expenses?.defense ?? 0, fill: "#1e3a8a" },
    { name: "Управление", value: state.budgetBreakdown?.expenses?.admin ?? 0, fill: "#60a5fa" },
  ];

  const distributionIncomeData = [
    { name: "Союзный бюджет", value: state.budgetBreakdown?.distribution?.unionIncome ?? 0, fill: "#dc2626" },
    { name: "Рспубликанские", value: state.budgetBreakdown?.distribution?.republicIncome ?? 0, fill: "#ef4444" },
    { name: "Местные", value: state.budgetBreakdown?.distribution?.localIncome ?? 0, fill: "#f87171" }
  ];

  const distributionExpenseData = [
    { name: "Союзный бюджет", value: state.budgetBreakdown?.distribution?.unionExpenses ?? 0, fill: "#1e3a8a" },
    { name: "Рспубликанские", value: state.budgetBreakdown?.distribution?.republicExpenses ?? 0, fill: "#3b82f6" },
    { name: "Местные", value: state.budgetBreakdown?.distribution?.localExpenses ?? 0, fill: "#93c5fd" }
  ];

  const surplus = Number(((state.monthlyIncome ?? 0) - (state.monthlyExpenses ?? 0)).toFixed(1));
  const surplusSafe = isNaN(surplus) ? 0 : surplus;

  return (
    <div className="max-w-5xl space-y-8 pb-12 animate-fadeIn">
      {renderTabHeader()}

      {state.fiveYearPlan && (
        <div className="ussr-card bg-white border border-red-900 border-2">
           <h3 className="font-serif font-black uppercase text-xl border-b pb-2 mb-4 text-red-900">Госплан ({state.fiveYearPlan.startYear} - {state.fiveYearPlan.endYear})</h3>
           
           <div className="mb-4">
             <h4 className="text-sm font-bold text-gray-700 uppercase mb-2">Общесоюзные показатели</h4>
             <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { key: 'energy', label: 'Энергетика' },
                  { key: 'minerals', label: 'Сырье' },
                  { key: 'food', label: 'Продовольствие' },
                  { key: 'consumer', label: 'ТНП' },
                  { key: 'military', label: 'ВПК' }
                ].map(res => {
                    const goal = (state.fiveYearPlan!.goals as any)[res.key] || 1;
                    const prog = (state.fiveYearPlan!.progress as any)[res.key] || 0;
                    const pct = Math.min(100, (prog / goal) * 100).toFixed(1);
                    return (
                      <div key={res.key} className="bg-gray-50 border p-2 text-center">
                         <span className="text-[10px] font-black uppercase opacity-60 block mb-1">{res.label}</span>
                         <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-1">
                            <div className={`h-full ${Number(pct) >= 100 ? 'bg-green-600' : 'bg-red-600'}`} style={{ width: `${Math.min(100, Number(pct))}%` }}></div>
                         </div>
                         <span className="font-mono text-xs font-bold">{pct}%</span>
                         <div className="text-[9px] opacity-50 uppercase mt-1">{(prog/1000).toFixed(0)}k / {(goal/1000).toFixed(0)}k</div>
                      </div>
                    );
                })}
             </div>
           </div>

           {state.fiveYearPlan.regionGoals && state.fiveYearPlan.regionProgress && (
           <div>
             <h4 className="text-sm font-bold text-gray-700 uppercase mb-2">Показатели вашего региона</h4>
             <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { key: 'energy', label: 'Энергетика' },
                  { key: 'minerals', label: 'Сырье' },
                  { key: 'food', label: 'Продовольствие' },
                  { key: 'consumer', label: 'ТНП' },
                  { key: 'military', label: 'ВПК' }
                ].map(res => {
                    const goal = (state.fiveYearPlan!.regionGoals as any)[res.key] || 1;
                    const prog = (state.fiveYearPlan!.regionProgress as any)[res.key] || 0;
                    const pct = Math.min(100, (prog / goal) * 100).toFixed(1);
                    return (
                      <div key={res.key} className="bg-blue-50 border border-blue-200 p-2 text-center">
                         <span className="text-[10px] font-black uppercase opacity-60 block mb-1">{res.label}</span>
                         <div className="w-full h-1.5 bg-blue-200 rounded-full overflow-hidden mb-1">
                            <div className={`h-full ${Number(pct) >= 100 ? 'bg-blue-600' : 'bg-blue-400'}`} style={{ width: `${Math.min(100, Number(pct))}%` }}></div>
                         </div>
                         <span className="font-mono text-xs font-bold text-blue-900">{pct}%</span>
                         <div className="text-[9px] text-blue-800 opacity-70 uppercase mt-1">{(prog).toFixed(0)} / {(goal).toFixed(0)}</div>
                      </div>
                    );
                })}
             </div>
           </div>
           )}
        </div>
      )}

      {/* Top Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="ussr-card bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-100 text-red-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-widest opacity-50 flex items-center gap-1">
                Госбюджет (Млн ₽)
                <InfoTooltip title="Госбюджет" content="Отражает финансовое состояние Союза. Пополнение идет за счет налогов и экспорта нефти." />
            </h4>
          </div>
          <p className="text-3xl font-serif font-black">{((state.budget ?? 0) / 1000).toLocaleString('ru-RU', {minimumFractionDigits: 1, maximumFractionDigits: 1})} <span className="text-sm font-normal uppercase opacity-70">млн руб</span></p>
          <div className="mt-2 flex items-center gap-2">
            <span className={`text-xs font-bold ${surplusSafe >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {surplusSafe >= 0 ? "+" : ""} {(surplusSafe / 1000).toLocaleString('ru-RU', {minimumFractionDigits: 1})} млн руб / нед
            </span>
          </div>
        </div>

        <div className="ussr-card bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 text-blue-600">
              <Package className="w-5 h-5" />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-widest opacity-50 flex items-center gap-1">
                Выполнение Плана
                <InfoTooltip title="Выполнение Плана" content="Средний показатель выполнения производственных квот по всем предприятиям Союза за текущий квартал." />
            </h4>
          </div>
          <p className="text-3xl font-serif font-black">{(state.quarterlyPlanFulfillment ?? 90).toFixed(1)}%</p>
          <p className="text-[10px] mt-1 opacity-50">Госплан СССР • Текущий Квартал</p>
        </div>

        <div className="ussr-card bg-red-900 text-white border-none shadow-[4px_4px_0px_0px_rgba(127,29,29,1)]">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/10 text-white">
              <Droplets className="w-5 h-5" />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-widest opacity-70 flex items-center gap-1">
                Мировая Цена на Нефть
                <InfoTooltip title="Мировая Цена на Нефть" content="Цена за баррель на международном рынке. СССР сильно зависит от нефтедолларов для импорта технологий и продовольствия." />
            </h4>
          </div>
          <p className="text-3xl font-serif font-black">${(state.globalOilPrice ?? 0).toFixed(1)}</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase py-0.5 px-2 bg-white/20 rounded">Urals Blend</span>
          </div>
        </div>
      </div>

      <ConsumptionPanel state={state} />

      {/* Detailed Monthly Budget Analysis */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b-2 border-[var(--color-ussr-red)] pb-2">
          <Wallet className="w-6 h-6 text-[var(--color-ussr-red)]" />
          <h2 className="font-serif font-black uppercase text-2xl tracking-tighter">Детальный Анализ Госбюджета</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Revenue Detailed Section */}
          <div className="ussr-card bg-white">
            <h3 className="font-serif font-black uppercase text-lg mb-6 flex items-center gap-2 text-green-700">
                <TrendingUp className="w-5 h-5" /> Структура Доходов
            </h3>
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-full md:w-1/2 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {revenueData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} strokeWidth={2} stroke="#fff" />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '2px solid #222', borderRadius: '0', boxShadow: '4px 4px 0px rgba(0,0,0,0.1)' }}
                      itemStyle={{ fontWeight: '900', textTransform: 'uppercase', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full md:w-1/2 space-y-4">
                {revenueData.map(item => {
                  const income = state.monthlyIncome || 1;
                  const percent = ((item.value / income) * 100).toFixed(1);
                  return (
                    <div key={item.name} className="group">
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-[10px] font-black uppercase tracking-tight group-hover:text-red-600 transition-colors">{item.name}</span>
                        <span className="font-mono text-xs font-bold">{percent}% ({(item.value / 1000).toLocaleString('ru-RU')} млн)</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 border border-gray-200">
                        <div 
                          className="h-full transition-all duration-500" 
                          style={{ backgroundColor: item.fill, width: `${percent}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-8 pt-4 border-t border-dashed border-gray-200">
              <p className="text-[10px] text-gray-500 uppercase font-bold italic">
                * Налог с оборота остается ключевым источником внутреннего финансирования пятилетки.
              </p>
            </div>
          </div>

          {/* Expenses Detailed Section */}
          <div className="ussr-card bg-white">
            <h3 className="font-serif font-black uppercase text-lg mb-6 flex items-center gap-2 text-blue-700">
                <Wallet className="w-5 h-5" /> Структура Расходов
            </h3>
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-full md:w-1/2 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {expenseData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} strokeWidth={2} stroke="#fff" />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '2px solid #222', borderRadius: '0', boxShadow: '4px 4px 0px rgba(0,0,0,0.1)' }}
                      itemStyle={{ fontWeight: '900', textTransform: 'uppercase', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full md:w-1/2 space-y-4">
                {expenseData.map(item => {
                  const expenses = state.monthlyExpenses || 1;
                  const percent = ((item.value / expenses) * 100).toFixed(1);
                  return (
                    <div key={item.name} className="group">
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-[10px] font-black uppercase tracking-tight group-hover:text-blue-600 transition-colors">{item.name}</span>
                        <span className="font-mono text-xs font-bold">{percent}% ({(item.value / 1000).toLocaleString('ru-RU')} млн)</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 border border-gray-200">
                        <div 
                          className="h-full transition-all duration-500" 
                          style={{ backgroundColor: item.fill, width: `${percent}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-8 pt-4 border-t border-dashed border-gray-200">
              <p className="text-[10px] text-gray-500 uppercase font-bold italic">
                * Инвестиции в народное хозяйство приоритетны для поддержания темпов индустриализации.
              </p>
            </div>
          </div>
        </div>

        {/* Budget Distribution by Level */}
        <div className="ussr-card bg-white mt-6">
           <h3 className="font-serif font-black uppercase text-xl text-center mb-6 border-b pb-2">Распределение средств между бюджетами</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                 <h4 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-4 text-center">Доходы</h4>
                 <div className="space-y-4">
                  {distributionIncomeData.map(item => {
                    const percent = ((item.value / ((state.monthlyIncome || 1))) * 100).toFixed(1);
                    return (
                      <div key={item.name} className="group">
                        <div className="flex justify-between items-end mb-1">
                          <span className="text-[10px] font-black uppercase tracking-tight group-hover:text-red-600 transition-colors">{item.name}</span>
                          <span className="font-mono text-xs font-bold">{percent}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 border border-gray-200">
                          <div className="h-full transition-all duration-500" style={{ backgroundColor: item.fill, width: `${percent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                 </div>
              </div>

              <div>
                 <h4 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-4 text-center">Расходы</h4>
                 <div className="space-y-4">
                  {distributionExpenseData.map(item => {
                    const percent = ((item.value / ((state.monthlyExpenses || 1))) * 100).toFixed(1);
                    return (
                      <div key={item.name} className="group">
                        <div className="flex justify-between items-end mb-1">
                          <span className="text-[10px] font-black uppercase tracking-tight group-hover:text-blue-600 transition-colors">{item.name}</span>
                          <span className="font-mono text-xs font-bold">{percent}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 border border-gray-200">
                          <div className="h-full transition-all duration-500" style={{ backgroundColor: item.fill, width: `${percent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                 </div>
              </div>
           </div>
        </div>
      </div>
      
      {/* Regional Economies Section */}
      <div className="ussr-card bg-white">
        <h3 className="font-serif font-black uppercase text-sm mb-6 border-b pb-2 flex items-center gap-2">
            <Landmark className="w-4 h-4 text-[var(--color-ussr-red)]" /> Региональные Экономики (Республики СССР)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-[10px] text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 uppercase font-black text-gray-500">
                <th className="p-3 border border-gray-200">Республика</th>
                <th className="p-3 border border-gray-200">Специализация</th>
                <th className="p-3 border border-gray-200 text-right">Доход (Млн)</th>
                <th className="p-3 border border-gray-200 text-right">Расход (Млн)</th>
                <th className="p-3 border border-gray-200 text-center">План (%)</th>
                <th className="p-3 border border-gray-200 text-center">Стаб. (%)</th>
              </tr>
            </thead>
            <tbody>
              {(Object.values(state.regionalEconomies || {}) as RegionalEconomy[]).sort((a,b) => b.income - a.income).map(reg => (
                <tr key={reg.republicId} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 border border-gray-200 font-black flex items-center gap-2">
                    <div className="w-1.5 h-3 bg-[var(--color-ussr-red)]" />
                    {reg.name}
                  </td>
                  <td className="p-3 border border-gray-200 text-gray-600 italic">{reg.specialization}</td>
                  <td className="p-3 border border-gray-200 text-right font-mono font-bold text-green-700">{(reg.income / 1000).toLocaleString('ru-RU')}</td>
                  <td className="p-3 border border-gray-200 text-right font-mono font-bold text-red-700">{(reg.expenses / 1000).toLocaleString('ru-RU')}</td>
                  <td className="p-3 border border-gray-200 text-center">
                    <span className={`px-2 py-0.5 rounded-sm font-bold ${(reg.planFulfillment || 0) >= 100 ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                      {reg.planFulfillment || 0}%
                    </span>
                  </td>
                  <td className="p-3 border border-gray-200 text-center font-mono">
                    <div className="flex items-center justify-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${(reg.stability || 0) > 70 ? 'bg-green-500' : (reg.stability || 0) > 40 ? 'bg-amber-500' : 'bg-red-500'}`} />
                      {(reg.stability || 0).toFixed(0)}%
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Oblast Economies & Factories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 ussr-card bg-white">
          <h3 className="font-serif font-black uppercase text-sm mb-4 border-b pb-2 flex items-center gap-2">
              <Map className="w-4 h-4 text-blue-600" /> Областные Экономики
          </h3>
          <div className="space-y-1 max-h-[500px] overflow-y-auto pr-2">
            {Object.values(state.regionalEconomies || {}).flatMap((rep: any) => rep.oblasts || []).sort((a,b) => (b.income || 0) - (a.income || 0)).map(obl => (
              <button
                key={obl.oblastId}
                onClick={() => setSelectedOblast(obl.oblastId)}
                className={`w-full text-left p-2 text-[10px] uppercase font-bold border transition-colors ${selectedOblast === obl.oblastId ? 'bg-red-50 border-red-200' : 'hover:bg-gray-50 border-transparent'}`}
              >
                <div className="flex justify-between items-center">
                  <span>{obl.name}</span>
                  <ChevronRight className={`w-3 h-3 ${selectedOblast === obl.oblastId ? 'text-red-500' : 'opacity-20'}`} />
                </div>
                <div className="flex gap-2 mt-1 opacity-50 font-mono text-[8px]">
                  <span>💰 {obl.income.toFixed(1)}</span>
                  <span>📦 {obl.planFulfillment}%</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedOblast ? (
              <motion.div
                key={selectedOblast}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="ussr-card bg-white min-h-[500px]"
              >
                {(() => {
                  const obl = Object.values(state.regionalEconomies || {}).flatMap((rep: any) => rep.oblasts || []).find(o => o.oblastId === selectedOblast);
                  if (!obl) return null;
                  return (
                    <>
                      <div className="flex justify-between items-start border-b pb-4 mb-6">
                        <div>
                          <h2 className="font-serif font-black text-2xl uppercase tracking-tighter">{obl.name}</h2>
                          <p className="text-[10px] font-bold text-gray-500 uppercase italic">{obl.specialization}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-gray-400 uppercase block">Пром. потенциал</span>
                          <span className="text-2xl font-serif font-black">{(obl.income * 10).toFixed(0)}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="p-3 bg-gray-50 border">
                          <span className="text-[8px] font-black uppercase opacity-50 block">Валовый доход</span>
                          <span className="font-mono font-bold text-lg text-green-700">{obl.income.toFixed(2)}</span>
                        </div>
                        <div className="p-3 bg-gray-50 border">
                          <span className="text-[8px] font-black uppercase opacity-50 block">Госплан</span>
                          <span className="font-mono font-bold text-lg text-red-700">{obl.planFulfillment.toFixed(1)}%</span>
                        </div>
                        <div className="p-3 bg-gray-50 border">
                          <span className="text-[8px] font-black uppercase opacity-50 block">Районы</span>
                          <span className="font-mono font-bold text-lg text-blue-700">
                            {obl.raions?.length || 0}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {obl.raions?.map(raion => (
                          <div key={raion.raionId} className="border-t pt-4">
                            <div className="flex justify-between items-center mb-2">
                              <div>
                                <h3 className="font-black uppercase text-xs flex items-center gap-2">
                                  <MapPin className="w-3 h-3 text-red-600" /> {raion.name}
                                </h3>
                                <p className="text-[8px] opacity-50 font-bold uppercase">Доминирующий ресурс: {raion.dominantResource}</p>
                              </div>
                              <div className="text-right">
                                <span className="text-[8px] font-bold opacity-50 uppercase block">План района</span>
                                <span className={`text-xs font-mono font-bold ${raion.planFulfillment >= 100 ? 'text-green-600' : 'text-amber-600'}`}>
                                  {raion.planFulfillment.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {raion.factories.map(factory => (
                                <div key={factory.id} className="p-3 border bg-gray-50/50">
                                  <div className="flex justify-between items-start mb-1">
                                    <h4 className="text-[9px] font-black uppercase leading-tight">{factory.name}</h4>
                                    <span className="text-[7px] px-1 bg-gray-200 rounded uppercase font-bold">{factory.type}</span>
                                  </div>
                                  <div className="space-y-1">
                                    <div className="h-1 bg-gray-200">
                                      <div 
                                        className={`h-full ${factory.output >= factory.plan ? 'bg-green-600' : 'bg-red-600'}`} 
                                        style={{ width: `${Math.min(100, factory.output)}%` }} 
                                      />
                                    </div>
                                    <div className="flex justify-between text-[7px] font-mono opacity-60">
                                      <span>Эфф: {(factory.efficiency * 100).toFixed(0)}%</span>
                                      <span>{factory.workers} раб.</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            ) : (
              <div className="ussr-card bg-gray-50 border-dashed border-gray-300 flex flex-col items-center justify-center min-h-[500px] opacity-50">
                <Map className="w-16 h-16 text-gray-300 mb-4" />
                <p className="font-serif font-bold uppercase text-gray-400">Выберите область для детального осмотра</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Budget Trends */}
      <div className="ussr-card bg-white">
        <h3 className="font-serif font-black uppercase text-sm mb-6 border-b pb-2 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--color-ussr-red)]" /> Динамика Бюджета (Последние 6 мес.)
        </h3>
        <div className="h-64">
           {historyData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '2px solid #222', borderRadius: '0' }}
                    itemStyle={{ fontWeight: '900', textTransform: 'uppercase', fontSize: '10px' }}
                  />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: '900' }} />
                  <Line type="monotone" dataKey="income" name="Доходы" stroke="#16a34a" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="expenses" name="Расходы" stroke="#dc2626" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
           ) : (
             <div className="h-full flex items-center justify-center text-xs opacity-50 uppercase font-black px-8 text-center">
               Недостаточно данных для построения графика (требуется пропустить несколько месяцев)
             </div>
           )}
        </div>
      </div>

      {/* Analysis */}
      <div className="ussr-card bg-amber-50 border-amber-200">
        <h3 className="font-serif font-black uppercase text-sm mb-4 flex items-center gap-2 text-amber-900">
            <Target className="w-4 h-4" /> Аналитическая Справка Госплана
        </h3>
        <p className="text-xs text-amber-900 italic leading-relaxed">
          Текущая экономическая модель опирается на стабильность налога с оборота и прибыли предприятий. 
          {state.globalOilPrice < 20 ? " Низкие мировые цены на энергоносители создают дефицит валютных поступлений." : " Благоприятная конъюнктура на рынке нефти позволяет поддерживать инвестиции."}
          {state.planPressure > 0.5 ? " Высокое плановое давление ведет к износу фондов." : " Сбалансированные показатели способствуют стабильности."}
        </p>
      </div>

      {/* Existing Sections */}
      <div className="ussr-card bg-white">
          <div className="flex items-center justify-between mb-6 border-b pb-2">
            <h3 className="font-serif font-black uppercase text-sm">Основные Ресурсы Госплана</h3>
          </div>
          
          {(() => {
              const regId = state.regionAssignment;
              const repId = (regId && REGIONS[regId as keyof typeof REGIONS]) ? REGIONS[regId as keyof typeof REGIONS].parentRepublic : null;
              const rep = repId ? state.regionalEconomies[repId] : null;
              const obl = (regId && rep?.oblasts) ? rep.oblasts.find(o => o.oblastId === regId) : null;
              
              let myRegionName = "Центр (Союз)";
              let myResources = { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
              
              if (state.playerProfile?.currentOrgName?.includes("Райком") && regId) {
                 const raionName = state.playerProfile.currentLocationName.split(" ")[0];
                 const raion = obl?.raions?.find(r => r.name.includes(raionName) || raionName.includes(r.name));
                 if (raion) {
                    myResources = raion.resources;
                    myRegionName = `Райком ${raion.name}`;
                 } else if (obl) {
                    myResources = obl.resources;
                    myRegionName = `Обком ${obl.name}`;
                 }
              } else if (state.playerProfile?.currentOrgName?.includes("Обком") && regId) {
                 if (obl) {
                    myResources = obl.resources;
                    myRegionName = `Обком ${obl.name}`;
                 }
              } else if (state.playerProfile?.currentOrgName?.includes("ЦА") && repId) {
                 if (rep) {
                    myResources = rep.resources;
                    myRegionName = `Республика ${rep.name}`;
                 }
              } else if (regId && obl) {
                 myResources = obl.resources;
                 myRegionName = obl.name;
              } else {
                 if (rep) {
                    myResources = rep.resources;
                    myRegionName = `Республика ${rep.name}`;
                 }
              }

              const displayResources = [
                { id: "energy", name: "Энергия", union: state.resources?.energy || 0, region: myResources?.energy || 0, color: "text-orange-600", bg: "bg-orange-600", unit: "кВт·ч" },
                { id: "minerals", name: "Сырье", union: state.resources?.minerals || 0, region: myResources?.minerals || 0, color: "text-slate-600", bg: "bg-slate-600", unit: "тонн" },
                { id: "food", name: "Продовольствие", union: state.resources?.food || 0, region: myResources?.food || 0, color: "text-yellow-600", bg: "bg-yellow-600", unit: "тонн" },
                { id: "consumer", name: "Товары НН", union: state.resources?.consumer || 0, region: myResources?.consumer || 0, color: "text-blue-600", bg: "bg-blue-600", unit: "шт" },
                { id: "military", name: "Оборона", union: state.resources?.military || 0, region: myResources?.military || 0, color: "text-red-700", bg: "bg-red-700", unit: "ед" }
              ];

              return (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {displayResources.map(res => {
                      const maxVal = Math.max(res.union, 1);
                      const percent = Math.min(100, (res.region / maxVal) * 100);
                      
                      return (
                        <div 
                          key={res.id} 
                          onClick={() => setSelectedResource(res.id)}
                          className="border border-gray-100 p-3 text-center bg-gray-50/50 shadow-sm relative overflow-hidden cursor-pointer hover:bg-gray-100 hover:shadow-md transition-all group"
                        >
                            <span className="text-[10px] font-black uppercase tracking-wider block mb-2 group-hover:text-red-800 transition-colors">{res.name}</span>
                            <div className="flex flex-col gap-1 items-center mb-3">
                              <span className={`font-mono font-black text-2xl ${res.color} leading-none group-hover:scale-110 transition-transform`}>
                                {res.union.toFixed(0)}
                              </span>
                              <span className="text-[9px] uppercase font-bold opacity-40">ВСЕСОЮЗНЫЙ ИТОГ</span>
                            </div>
                            
                            <div className="flex justify-between text-[10px] items-center mb-1 font-bold">
                              <span className={`opacity-70 truncate max-w-[70px] ${myRegionName.includes("Союз") ? 'hidden' : ''}`} title={myRegionName}>{myRegionName}</span>
                              <span className="font-mono">{res.region.toFixed(0)}</span>
                            </div>
                            
                            {!myRegionName.includes("Союз") && (
                              <div className="w-full h-1.5 bg-gray-200 mt-1 rounded-full overflow-hidden">
                                  <div className={`h-full ${res.bg}`} style={{ width: `${Math.max(2, percent)}%` }} />
                              </div>
                            )}
                        </div>
                      )
                  })}
                </div>
              );
          })()}
          
          <div className="mt-8 border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-black uppercase text-sm">Подотрасли Госплана (Детализация)</h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {Object.values(RESOURCES).map(res => {
                const currentVal = state.detailedResources?.[res.id] ?? res.current;
                const dynamicColor = currentVal > res.current * 1.05 ? "text-green-700" : currentVal < res.current * 0.95 ? "text-red-700" : "text-gray-700";
                return (
                  <div 
                    key={res.id} 
                    onClick={() => setSelectedResource(res.id)}
                    className="border border-gray-200 p-2 text-center bg-gray-50/30 hover:bg-red-50 hover:border-red-200 cursor-pointer transition-all group"
                  >
                    <span className="text-[9px] font-black uppercase tracking-wider block mb-1 group-hover:text-red-800 line-clamp-2 h-6 flex items-center justify-center" title={res.name}>
                      {res.name}
                    </span>
                    <div className={`font-mono text-base font-bold ${dynamicColor} group-hover:text-red-700 transition-colors`}>
                      {currentVal.toFixed(0)}
                    </div>
                    <div className="text-[7px] uppercase font-bold opacity-50 flex items-center justify-center">
                      {res.unit}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <AnimatePresence>
            {selectedResource && (
              <ResourceDrilldown 
                state={state} 
                resourceId={selectedResource} 
                onClose={() => setSelectedResource(null)} 
              />
            )}
          </AnimatePresence>
      </div>
    </div>
  );
};

const Shield = (props: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
  </svg>
);
