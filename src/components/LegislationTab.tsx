import React, { useState, useMemo } from 'react';
import { GameState, Law, LawCategory, LegislationLevel } from '../types';
import { Book, Gavel, Scale, AlertTriangle, Shield, CheckCircle2, ChevronRight, Coins } from 'lucide-react';

interface LegislationTabProps {
  state: GameState;
  enactLaw: (lawId: string, targetRegionId?: string) => void;
  repealLaw: (lawId: string, targetRegionId?: string) => void;
}

const CATEGORY_NAMES: Record<LawCategory, string> = {
  political: "Политика",
  economic: "Экономика",
  social: "Социальная сфера",
  criminal: "Уголовное право",
  labor: "Трудовое право",
  financial: "Финансы и Налоги",
  administrative: "Госуправление"
};

const CATEGORY_ICONS: Record<LawCategory, React.ReactNode> = {
  political: <Scale className="w-4 h-4 text-purple-600" />,
  economic: <Book className="w-4 h-4 text-emerald-600" />,
  social: <Users className="w-4 h-4 text-blue-600" />,
  criminal: <Shield className="w-4 h-4 text-red-600" />,
  labor: <Settings className="w-4 h-4 text-amber-600" />,
  financial: <Coins className="w-4 h-4 text-yellow-600" />,
  administrative: <Building2 className="w-4 h-4 text-gray-600" />
};

import { Users, Settings, Building2 } from 'lucide-react';
import { getLawsForRegion, canProposeLaw } from '../utils/legislationUtils';

export function LegislationTab({ state, enactLaw, repealLaw }: LegislationTabProps) {
  const [activeCategory, setActiveCategory] = useState<LawCategory>("political");
  const [activeLevel, setActiveLevel] = useState<LegislationLevel>("union");
  const [selectedRegionId, setSelectedRegionId] = useState<string>("rsfsr");

  const regionOptions = useMemo(() => {
    if (activeLevel === 'republic') return Object.keys(state.regionalEconomies);
    if (activeLevel === 'oblast') return Object.keys(state.regionalEconomies).flatMap(req => Object.keys(state.regionalEconomies[req].oblasts || {}));
    if (activeLevel === 'raion') return []; // Raions if available
    return [];
  }, [activeLevel, state.regionalEconomies]);

  // If the active level changes and old selection isn't valid, pick the first
  React.useEffect(() => {
    if (activeLevel !== 'union' && (!selectedRegionId || !regionOptions.includes(selectedRegionId))) {
      setSelectedRegionId(regionOptions[0] || "");
    }
  }, [activeLevel, regionOptions, selectedRegionId]);

  // Collect laws to display for the current level
  const filteredLaws = useMemo(() => {
    // For legislation tab, if we are browsing 'union', we show ALL union laws available to enact.
    // If we are browsing 'republic', we should ideally show templates of republic laws that can be enacted, OR
    // we show union laws that are active + available republic laws for that region.
    // Let's keep it simple: show templates + active overlays
    return state.legislation.laws.filter(l => l.categoryId === activeCategory && l.level === activeLevel && (!l.regionId || l.regionId === selectedRegionId));
  }, [state.legislation.laws, activeCategory, activeLevel, selectedRegionId]);

  return (
    <div className="max-w-4xl space-y-6">
      <header className="ussr-card p-6 border-b-4 border-[var(--color-ussr-red)] flex justify-between items-center shadow-md">
        <div>
           <h2 className="text-3xl font-serif font-black uppercase tracking-wider text-gray-900 flex items-center gap-3">
              <Gavel className="w-8 h-8 text-[var(--color-ussr-red)]" /> Верховный Совет
           </h2>
           <p className="text-gray-500 font-bold mt-1 max-w-xl leading-relaxed">
             Формирование законодательной базы Союза. Законы определяют базовые правила игры, структуру экономики и жизни общества. С их помощью вы можете проводить глубокие реформы.
           </p>
        </div>
        <div className="bg-red-50 p-4 rounded border border-red-200 text-right min-w-[200px]">
           <span className="block text-[10px] uppercase font-bold text-red-800">Политический капитал</span>
           <span className="block font-mono text-3xl font-black text-red-600 border-b border-red-200 pb-1 mb-1">
             {state.politicalCapital.toFixed(0)} <span className="text-lg">ПК</span>
           </span>
           <span className="block text-[10px] text-gray-500">Для проведения законов</span>
        </div>
      </header>

      {/* Level Selection (Tabs) */}
      <div className="flex border-b border-gray-300">
         {(['union', 'republic', 'oblast', 'raion'] as LegislationLevel[]).map(level => {
            const labels = { union: "Всесоюзный", republic: "Республиканский", oblast: "Областной", raion: "Районный" };
            return (
              <button 
                key={level}
                onClick={() => setActiveLevel(level)}
                className={`px-6 py-3 font-bold uppercase transition-colors text-sm border-b-2 flex items-center gap-2 ${activeLevel === level ? 'border-[var(--color-ussr-red)] text-red-800 bg-white' : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
              >
                {labels[level]}
              </button>
            )
         })}
      </div>

      {activeLevel !== 'union' && regionOptions.length > 0 && (
         <div className="bg-gray-100 p-4 rounded border border-gray-300 flex items-center gap-4">
            <span className="font-bold text-gray-700">Выберите регион:</span>
            <select
               className="border border-gray-300 p-2 rounded bg-white min-w-[200px]"
               value={selectedRegionId}
               onChange={e => setSelectedRegionId(e.target.value)}
            >
               {regionOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
         </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {/* Categories Sidebar */}
         <div className="md:col-span-1 space-y-1">
            {(Object.keys(CATEGORY_NAMES) as LawCategory[]).map(cat => (
               <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`w-full flex justify-between items-center px-4 py-3 text-sm font-bold border rounded transition-all ${
                     activeCategory === cat 
                     ? 'bg-neutral-800 text-white border-neutral-900 shadow-inner' 
                     : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
               >
                  <span className="flex items-center gap-2">
                     {CATEGORY_ICONS[cat]} {CATEGORY_NAMES[cat]}
                  </span>
                  {activeCategory === cat && <ChevronRight className="w-4 h-4 opacity-50" />}
               </button>
            ))}
         </div>

         {/* Laws List */}
         <div className="md:col-span-3 space-y-4">
            
            {activeLevel !== 'union' ? (
                <div className="p-8 text-center bg-gray-50 border border-dashed rounded text-gray-400">
                   <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                   <p className="font-bold">Местное законодательство пока недоступно.</p>
                   <p className="text-sm">В текущей версии игры проработан только Всесоюзный уровень законодательства.</p>
                </div>
            ) : filteredLaws.length === 0 ? (
                <div className="p-8 text-center bg-gray-50 border border-dashed rounded text-gray-400">
                    Нет доступных законов в этой категории.
                </div>
            ) : (
                <div className="space-y-8">
                   {Object.entries(
                     filteredLaws.reduce((acc, law) => {
                       const key = law.subCategory || "Общие";
                       if (!acc[key]) acc[key] = [];
                       acc[key].push(law);
                       return acc;
                     }, {} as Record<string, Law[]>)
                   ).map(([subCat, laws]) => (
                     <div key={subCat} className="space-y-4">
                       <h3 className="text-xl font-bold border-b border-gray-300 pb-2 text-gray-800">{subCat}</h3>
                       <div className="grid grid-cols-1 gap-4">
                         {(laws as Law[]).map(law => (
                           <div key={law.id} className={`p-5 rounded border transition-all ${law.isActive ? 'bg-green-50/30 border-green-300 shadow-sm' : 'bg-white border-gray-300 hover:border-gray-400'}`}>
                              <div className="flex justify-between items-start mb-2">
                                 <div className="flex gap-2 items-center">
                                    {law.isActive ? (
                                       <span className="bg-green-100 text-green-800 border border-green-200 text-[10px] uppercase font-black px-2 py-0.5 rounded flex items-center gap-1">
                                          <CheckCircle2 className="w-3 h-3" /> ДЕЙСТВУЕТ
                                       </span>
                                    ) : (
                                       <span className="bg-gray-100 text-gray-500 border border-gray-200 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                                          ПРОЕКТ
                                       </span>
                                    )}
                                 </div>
                                 <div className="text-right flex flex-col items-end gap-1">
                                    {law.costToEnact.politicalCapital && (
                                       <span className="text-[10px] font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                                          {law.costToEnact.politicalCapital} ПК
                                       </span>
                                    )}
                                    {law.costToEnact.budget && (
                                       <span className="text-[10px] font-mono font-bold text-gray-600 bg-gray-50 px-2 py-0.5 rounded border border-gray-200">
                                          {law.costToEnact.budget.toLocaleString()} руб.
                                       </span>
                                    )}
                                 </div>
                              </div>

                              <h4 className="text-lg font-serif font-black text-gray-900 mb-2">{law.title}</h4>
                              <p className="text-sm text-gray-600 leading-relaxed mb-4">{law.description}</p>
                              
                              <div className="bg-neutral-50 p-3 rounded border border-neutral-200 text-xs text-gray-700 font-medium mb-4 flex flex-col gap-1">
                                  <div className="flex items-start gap-2">
                                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                    <span>{law.effectsDescription}</span>
                                  </div>
                                  {law.requires && (
                                    <div className="mt-2 pt-2 border-t border-neutral-200 text-neutral-500">
                                      <strong>Условия: </strong>
                                      {[
                                        law.requires.stabilityMin && `Стаб ≥ ${law.requires.stabilityMin}`,
                                        law.requires.stabilityMax && `Стаб ≤ ${law.requires.stabilityMax}`,
                                        law.requires.supportMin && `Поддержка ≥ ${law.requires.supportMin}`,
                                        law.requires.supportMax && `Поддержка ≤ ${law.requires.supportMax}`,
                                        law.requires.ideologyMin && `Идеология ≥ ${law.requires.ideologyMin}`,
                                        law.requires.ideologyMax && `Идеология ≤ ${law.requires.ideologyMax}`,
                                        law.requires.securityMin && `МГБ ≥ ${law.requires.securityMin}`,
                                        ...(law.requires.socialMood?.map(sm => `Настроение (${sm.group}) ${sm.minValue !== undefined ? '≥ ' + sm.minValue : ''} ${sm.maxValue !== undefined ? '≤ ' + sm.maxValue : ''}`) || []),
                                        ...(law.requires.campaigns?.map(c => `Кампания (${c.campaignId}) ≥ ${c.minWeeksActive} нед.`) || []),
                                        ...(law.requires.ideologySliders?.map(s => `Ползунок (${s.slider}) ${s.minValue !== undefined ? '≥ ' + s.minValue : ''} ${s.maxValue !== undefined ? '≤ ' + s.maxValue : ''}`) || []),
                                      ].filter(Boolean).join(', ')}
                                    </div>
                                  )}
                                  {law.gameMechanicsChanges && (
                                    <div className="mt-2 pt-2 border-t border-neutral-200">
                                      <strong className="text-gray-800">Меняет правила:</strong>
                                      <ul className="list-disc pl-4 mt-1 text-gray-600">
                                        {law.gameMechanicsChanges.unlocksFeatures?.map(f => <li key={f}>Открывает: <span className="font-mono">{f}</span></li>)}
                                        {law.gameMechanicsChanges.disablesFeatures?.map(f => <li key={f}>Закрывает: <span className="font-mono">{f}</span></li>)}
                                        {law.gameMechanicsChanges.globalMultipliers && Object.entries(law.gameMechanicsChanges.globalMultipliers).map(([k, v]) => (
                                          <li key={k}>Модификатор <span className="font-mono">{k}</span>: x{v}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                              </div>

                              <div className="flex justify-end pt-3 border-t border-gray-100">
                                 {state.pendingProposals.laws.some(p => p.lawId === law.id && p.status === 'pending') ? (
                                    <span className="px-6 py-2 text-xs font-bold uppercase text-orange-600 border border-orange-200 bg-orange-50 rounded">На рассмотрении</span>
                                 ) : law.isActive ? (
                                    <button 
                                       onClick={() => repealLaw(law.id, activeLevel !== 'union' ? selectedRegionId : undefined)}
                                       disabled={state.politicalCapital < Math.floor((law.costToEnact.politicalCapital || 0) / 2)}
                                       className="px-4 py-2 text-xs font-bold uppercase text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                                    >
                                       Отменить закон ({Math.floor((law.costToEnact.politicalCapital || 0) / 2)} ПК)
                                    </button>
                                 ) : (
                                    <button 
                                       onClick={() => enactLaw(law.id, activeLevel !== 'union' ? selectedRegionId : undefined)}
                                       disabled={
                                          (law.costToEnact.politicalCapital ? state.politicalCapital < law.costToEnact.politicalCapital : false) ||
                                          (law.costToEnact.budget ? state.budget < law.costToEnact.budget : false)
                                       }
                                       className="px-6 py-2 text-xs font-bold uppercase bg-[var(--color-ussr-red)] hover:bg-red-800 text-white rounded shadow-sm transition-colors disabled:opacity-50"
                                    >
                                       {!canProposeLaw(state.playerProfile, activeLevel, selectedRegionId) 
                                        ? "Нет полномочий" 
                                        : (activeLevel === 'union' && !["politburo_member", "faction_leader", "gen_sec"].includes(state.playerProfile?.partyRank || "")) 
                                            ? "Предложить Политбюро" 
                                            : "Принять закон"}
                                    </button>
                                 )}
                              </div>
                           </div>
                         ))}
                       </div>
                     </div>
                   ))}
                </div>
            )}

         </div>
      </div>
    </div>
  );
}
