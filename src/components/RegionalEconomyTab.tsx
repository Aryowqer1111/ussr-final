import React, { useState } from "react";
import { GameState } from "../types";
import { REGIONS } from "../constants";
import { Factory as FactoryType, TrendingUp, Settings, Users, Truck, AlertTriangle, Hammer } from "lucide-react";
import { InfoTooltip } from "./InfoTooltip";

interface RegionalEconomyTabProps {
  state: GameState;
  interactWithFactory?: (factoryId: string, actionType: "repair" | "upgrade" | "bonuses" | "propaganda" | "secure_supplies" | "reorganize") => void;
  requestBudget?: () => void;
  constructFactory?: (type: any) => void;
  startNegotiation?: (type: "minerals" | "energy" | "food" | "budget", amount: number) => void;
}

export const RegionalEconomyTab: React.FC<RegionalEconomyTabProps> = ({ state, interactWithFactory, requestBudget, constructFactory, startNegotiation }) => {
  const regId = state.regionAssignment;
  if (!regId) {
    return <div className="p-4 text-center">Вы пока не назначены в регион.</div>;
  }

  const repId = REGIONS[regId as keyof typeof REGIONS]?.parentRepublic || null;
  const rep = repId ? state.regionalEconomies[repId] : null;
  const obl = rep?.oblasts.find(o => o.oblastId === regId);
  
  // Collect all factories available to the player depending on their rank
  const myFactories: any[] = [];
  
  if (state.playerProfile?.currentOrgName?.includes("Райком") && obl) {
    const raionName = state.playerProfile.currentLocationName.split(" ")[0];
    const raion = obl.raions.find(r => r.name.includes(raionName) || raionName.includes(r.name));
    if (raion) {
      raion.factories.forEach(f => myFactories.push({...f, raionName: raion.name}));
    }
  } else if (state.playerProfile?.currentOrgName?.includes("Обком") && obl) {
    obl.raions.forEach(r => {
      r.factories.forEach(f => myFactories.push({...f, raionName: r.name}));
    });
  } else if (rep) {
    // Republic level - maybe shows all top factories, or all factories
    rep.oblasts.forEach(o => {
      o.raions.forEach(r => {
        r.factories.forEach(f => myFactories.push({...f, raionName: r.name, oblastName: o.name}));
      });
    });
  }

  let localBudget = 0;
  if (rep) {
    if (rep.republicId === regId) localBudget = rep.budget;
    rep.oblasts.forEach(o => {
      if (o.oblastId === regId) localBudget = o.budget;
      o.raions.forEach(r => {
        if (r.raionId === regId) localBudget = r.budget;
      })
    })
  }

  // Fallback if raionId was matched differently
  if (!localBudget && state.playerProfile?.currentOrgName?.includes("Райком") && obl) {
    const raionName = state.playerProfile.currentLocationName!.split(" ")[0];
    const r = obl.raions.find(rx => rx.name.includes(raionName) || raionName.includes(rx.name));
    if (r) localBudget = r.budget;
  }

  return (
    <div className="space-y-6">
      <div className="ussr-card bg-white">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-2 mb-4 gap-4">
          <h3 className="font-serif font-black uppercase text-xl">
            Экономика и Промышленность: {state.playerProfile?.currentLocationName}
          </h3>
          {requestBudget && (
            <button 
              onClick={requestBudget}
              className="px-3 py-1 bg-yellow-100 hover:bg-yellow-200 border border-yellow-800 text-yellow-900 text-[10px] font-bold uppercase"
              title="Запросить бюджетные деньги из вышестоящей инстанции"
            >
              Запросить субвенцию (-25 ПК)
            </button>
          )}
        </div>
        
        <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 border p-3">
            <span className="text-[10px] font-black uppercase opacity-60 block flex items-center gap-1">
                Предприятий в ведении
                <InfoTooltip title="Производственные мощности" content="Общее количество заводов и фабрик в вашем регионе, за которые вы несете персональную ответственность." />
            </span>
            <span className="font-mono text-xl font-bold text-red-800">{myFactories.length}</span>
          </div>
          <div className="bg-gray-50 border p-3">
            <span className="text-[10px] font-black uppercase opacity-60 block flex items-center gap-1">
                Бюджет (Млн ₽)
                <InfoTooltip title="Региональный Бюджет" content="Средства, доступные лично вам для управления регионом: ремонт заводов, премии рабочим или новое строительство." />
            </span>
            <span className="font-mono text-xl font-bold">{(localBudget / 1000).toLocaleString('ru-RU', {maximumFractionDigits: 1})}</span>
          </div>
          <div className="bg-gray-50 border p-3">
            <span className="text-[10px] font-black uppercase opacity-60 block flex items-center gap-1">
                Полит. Капитал
                <InfoTooltip title="Политическое влияние" content="Ваш 'вес' в системе. Тратится на запросы помощи у руководства или на решение проблем административными методами." />
            </span>
            <span className="font-mono text-xl font-bold text-blue-800">{state.politicalCapital.toFixed(1)} ⚖️</span>
          </div>
        </div>

        <h4 className="font-bold uppercase text-[12px] opacity-80 mb-4">Реестр предприятий</h4>
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
          {myFactories.length === 0 && <div className="text-sm opacity-50">В вашем ведении нет предприятий.</div>}
          
          {myFactories.map((f, i) => (
            <div key={i} className="border border-gray-200 bg-gray-50 p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-bold text-sm tracking-wide">
                    {f.name} <span className="opacity-50 font-normal">({f.type})</span>
                    {f.isUnderConstruction && (
                        <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-800 text-[8px] font-black uppercase rounded flex items-center gap-1 inline-flex">
                            <Hammer size={8} /> Строится: {f.constructionProgress}%
                        </span>
                    )}
                  </div>
                  <div className="text-[10px] uppercase opacity-70 mt-1">Расположение: {f.raionName} {f.oblastName ? `(${f.oblastName})` : ''}</div>
                </div>
                <div className="flex gap-4 text-right">
                  <div className="hidden sm:block">
                     <div className="text-[10px] uppercase opacity-70">Производство в мес.</div>
                     <div className="font-mono font-bold text-lg leading-none text-blue-800">
                       {f.isUnderConstruction ? "---" : `${f.output ? f.output.toFixed(1) : (f.plan * (f.efficiency || 0)).toFixed(1)} ед.`}
                     </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase opacity-70">Эффективность</div>
                    <div className={`font-mono font-bold text-lg leading-none ${(f.efficiency || 0) < 0.6 ? 'text-red-600' : 'text-green-600'}`}>
                      {f.isUnderConstruction ? "---" : `${((f.efficiency || 0) * 100).toFixed(1)}%`}
                    </div>
                  </div>
                </div>
              </div>

              {!f.isUnderConstruction ? (
                <>
                  <div className="mb-4 pt-3 border-t border-gray-200">
                    <div className="flex justify-between items-center bg-gray-100 p-2 rounded mb-2">
                        <div className="flex items-center gap-2">
                            <div className="bg-gray-300 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-gray-700">
                                {f.director?.name?.charAt(0) || "Д"}
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase text-gray-800 leading-tight">
                                    Директор: {f.director?.name || "Не назначен"}
                                </div>
                                <div className="text-[9px] uppercase opacity-70">
                                    Фракция: {f.director?.faction === 'IDEOLOGISTS' ? 'Идеологи' : f.director?.faction === 'REFORMERS' ? 'Реформаторы' : f.director?.faction === 'MIC' ? 'ВПК' : f.director?.faction === 'REGIONS' ? 'Регионалы' : 'Неизвестна'}
                                </div>
                            </div>
                        </div>
                        <div className="text-right flex gap-3">
                            <div className="flex flex-col items-end">
                                <div className="text-[9px] uppercase opacity-60">Компетентность</div>
                                <div className="flex gap-0.5">
                                   {[...Array(5)].map((_, idx) => (
                                       <div key={idx} className={`w-1.5 h-1.5 rounded-full ${idx < (f.director?.competence || 5) / 2 ? 'bg-blue-600' : 'bg-gray-300'}`} />
                                   ))}
                                </div>
                            </div>
                            <div className="flex flex-col items-end">
                                <div className="text-[9px] uppercase opacity-60">Лояльность</div>
                                <div className={`font-mono text-xs font-bold ${(f.director?.loyalty || 50) < 40 ? 'text-red-600' : 'text-green-600'}`}>
                                    {f.director?.loyalty || 50}%
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex gap-2 mb-3">
                        <div className={`text-[9px] uppercase px-2 py-0.5 rounded font-bold ${f.hasSocialPackage ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-gray-200 text-gray-500 line-through'}`}>
                            Соцпакет ППО
                        </div>
                        <div className={`text-[9px] uppercase px-2 py-0.5 rounded font-bold ${f.hasEcologyPackage ? 'bg-teal-100 text-teal-800 border border-teal-200' : 'bg-gray-200 text-gray-500 line-through'}`}>
                            Эко-фильтры
                        </div>
                        {f.shadowProduction > 10 && (
                             <div className="text-[9px] uppercase px-2 py-0.5 rounded font-bold bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                                <span>⚠️ Теневое пр-во ({f.shadowProduction}%)</span>
                             </div>
                        )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="bg-white border p-2">
                  <div className="flex items-center gap-1 text-[10px] uppercase font-bold mb-1 opacity-70">
                    <Settings className="w-3 h-3" /> Состояние станков
                  </div>
                  <div className="w-full h-1.5 bg-gray-200 mt-1 rounded-full overflow-hidden mb-1">
                    <div className={`h-full ${(f.condition || 50) < 40 ? 'bg-red-500' : 'bg-gray-700'}`} style={{ width: `${Math.min(100, f.condition || 50)}%` }} />
                  </div>
                  <div className="font-mono text-xs font-bold">{(f.condition || 50).toFixed(0)}%</div>
                </div>
                <div className="bg-white border p-2">
                  <div className="flex items-center gap-1 text-[10px] uppercase font-bold mb-1 opacity-70">
                    <Users className="w-3 h-3" /> Удовл. рабочих
                  </div>
                  <div className="w-full h-1.5 bg-gray-200 mt-1 rounded-full overflow-hidden mb-1">
                    <div className={`h-full ${(f.workerSatisfaction || 50) < 40 ? 'bg-red-500' : 'bg-green-600'}`} style={{ width: `${Math.min(100, f.workerSatisfaction || 50)}%` }} />
                  </div>
                  <div className="font-mono text-xs font-bold">{(f.workerSatisfaction || 50).toFixed(0)}%</div>
                </div>
                <div className="bg-white border p-2">
                  <div className="flex items-center gap-1 text-[10px] uppercase font-bold mb-1 opacity-70">
                    <Truck className="w-3 h-3" /> Снабжение
                  </div>
                  <div className="w-full h-1.5 bg-gray-200 mt-1 rounded-full overflow-hidden mb-1">
                    <div className={`h-full ${(f.supplyState || 50) < 40 ? 'bg-red-500' : 'bg-blue-600'}`} style={{ width: `${Math.min(100, f.supplyState || 50)}%` }} />
                  </div>
                  <div className="font-mono text-xs font-bold">{(f.supplyState || 50).toFixed(0)}%</div>
                </div>
              </div>

              {f.isModernizing && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200">
                      <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-bold uppercase text-blue-800">Процесс модернизации</span>
                          <span className="text-xs font-mono font-bold text-blue-800">{f.modernizationProgress || 0}%</span>
                      </div>
                      <div className="w-full bg-blue-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-full transition-all" style={{ width: `${f.modernizationProgress || 0}%` }}></div>
                      </div>
                      <div className="text-[9px] mt-1 opacity-70 italic text-blue-900">
                          Производственные мощности временно ограничены до завершения пусконаладочных работ.
                      </div>
                  </div>
              )}
              
              {interactWithFactory && !f.isModernizing && (
                <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 md:grid-cols-3 gap-2">
                  <button onClick={() => interactWithFactory(f.id, "repair")} className="p-2 border border-blue-900/20 hover:bg-blue-50 text-[10px] uppercase font-bold text-center transition-colors">
                    Ремонт оборудования <br/><span className="font-mono font-normal opacity-70">(-500 тыс руб)</span>
                  </button>
                  <button onClick={() => interactWithFactory(f.id, "upgrade")} className="p-2 border border-blue-900/20 hover:bg-blue-50 text-[10px] uppercase font-bold text-center transition-colors">
                    Модернизация <br/><span className="font-mono font-normal opacity-70">(-2 500 тыс руб)</span>
                  </button>
                  <button onClick={() => interactWithFactory(f.id, "bonuses")} className="p-2 border border-green-900/20 hover:bg-green-50 text-[10px] uppercase font-bold text-center transition-colors">
                    Выдача премий <br/><span className="font-mono font-normal opacity-70">(-800 тыс руб)</span>
                  </button>
                  <button onClick={() => interactWithFactory(f.id, "propaganda")} className="p-2 border border-red-900/20 hover:bg-red-50 text-[10px] uppercase font-bold text-center transition-colors">
                    Агитация <br/><span className="font-mono font-normal opacity-70">(-15 Пол. Капитал)</span>
                  </button>
                  <button onClick={() => interactWithFactory(f.id, "secure_supplies")} className="p-2 border border-yellow-900/20 hover:bg-yellow-50 text-[10px] uppercase font-bold text-center transition-colors">
                    Выбивание фондов <br/><span className="font-mono font-normal opacity-70">(-25 Пол. Капитал)</span>
                  </button>
                  <button onClick={() => interactWithFactory(f.id, "reorganize")} className="p-2 border border-gray-900/20 hover:bg-gray-100 text-[10px] uppercase font-bold text-center transition-colors">
                    Опт. логистики <br/><span className="font-mono font-normal opacity-70">(-400 тыс руб)</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="p-4 bg-amber-50 border border-amber-200 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Hammer className="animate-bounce" size={20} />
                <span className="font-serif font-black uppercase text-amber-800">Объект в стадии возведения</span>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden mb-2">
                <div className="bg-amber-600 h-full transition-all duration-500" style={{ width: `${f.constructionProgress}%` }} />
              </div>
              <p className="text-[10px] opacity-70 italic font-sans leading-tight">
                На строительной площадке ведутся активные работы. План пуска скорректирован согласно последним решениям Оргбюро.
              </p>
            </div>
          )}
        </div>
      ))}
        </div>
      </div>

      <div className="ussr-card bg-blue-50 border-blue-200">
        <h3 className="font-serif font-black uppercase text-sm mb-4 border-b border-blue-200 pb-2 flex items-center gap-2 text-blue-900">
          🏗️ Новое строительство и Развитие
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-800">Тяжелая промышленность</h4>
            <button 
              onClick={() => constructFactory?.("heavy")}
              className="ussr-button w-full text-[10px] bg-blue-800 border-blue-900"
            >
              Построить Завод
              <div className="font-mono font-normal text-[9px] mt-1 opacity-70">
                3.0 млн ₽ • 300 сырья • 80 энерг.
              </div>
            </button>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-green-800">Легкая промышленность</h4>
            <button 
              onClick={() => constructFactory?.("light")}
              className="ussr-button w-full text-[10px] bg-green-800 border-green-900"
            >
              Фабрика ТНП
              <div className="font-mono font-normal text-[9px] mt-1 opacity-70">
                1.5 млн ₽ • 150 сырья • 40 энерг.
              </div>
            </button>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-red-900">ОПК</h4>
            <button 
              onClick={() => constructFactory?.("military")}
              className="ussr-button w-full text-[10px] bg-red-900 border-red-950"
            >
              Оборонное предприятие
              <div className="font-mono font-normal text-[9px] mt-1 opacity-70">
                4.0 млн ₽ • 400 сырья • 100 энерг.
              </div>
            </button>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-yellow-800">Сельское хозяйство</h4>
            <button 
              onClick={() => constructFactory?.("agri")}
              className="ussr-button w-full text-[10px] bg-yellow-700 border-yellow-800"
            >
              Создать Агропром/Колхоз
              <div className="font-mono font-normal text-[9px] mt-1 opacity-70">
                0.8 млн ₽ • 80 сырья • 30 энерг.
              </div>
            </button>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-900">Добыча сырья</h4>
            <button 
              onClick={() => constructFactory?.("extraction")}
              className="ussr-button w-full text-[10px] bg-amber-800 border-amber-900"
            >
              Разработать месторождение
              <div className="font-mono font-normal text-[9px] mt-1 opacity-70">
                2.0 млн ₽ • 400 сырья • 60 энерг.
              </div>
            </button>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-orange-800">Энергетика</h4>
            <button 
              onClick={() => constructFactory?.("energy")}
              className="ussr-button w-full text-[10px] bg-orange-700 border-orange-800"
            >
              Построить Электростанцию
              <div className="font-mono font-normal text-[9px] mt-1 opacity-70">
                2.5 млн ₽ • 600 сырья • 0 энерг.
              </div>
            </button>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-purple-800">Химпром</h4>
            <button 
              onClick={() => constructFactory?.("chemical")}
              className="ussr-button w-full text-[10px] bg-purple-700 border-purple-800"
            >
              Создать Химкомбинат
              <div className="font-mono font-normal text-[9px] mt-1 opacity-70">
                1.8 млн ₽ • 350 сырья • 70 энерг.
              </div>
            </button>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-800">Электроника</h4>
            <button 
              onClick={() => constructFactory?.("electronics")}
              className="ussr-button w-full text-[10px] bg-indigo-700 border-indigo-800"
            >
              Завод вычислительной техники
              <div className="font-mono font-normal text-[9px] mt-1 opacity-70">
                2.2 млн ₽ • 200 сырья • 50 энерг.
              </div>
            </button>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-blue-200">
          <p className="text-[9px] text-blue-800 italic uppercase font-bold">
            * Строительство новых мощностей требует наличия ресурсов в бюджете Обкома/Горкома.
          </p>
        </div>
      </div>
    </div>
  );
};
