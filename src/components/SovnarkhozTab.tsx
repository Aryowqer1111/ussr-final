import React, { useState } from 'react';
import { GameState } from '../types';
import { 
  Building2, 
  AlertTriangle, 
  PlayCircle, 
  Settings, 
  Users, 
  ArrowUpRight, 
  TrendingUp, 
  Plus, 
  RotateCw, 
  UserPlus, 
  ShieldAlert, 
  Globe 
} from 'lucide-react';

interface SovnarkhozTabProps {
  state: GameState;
  activateSovnarkhoz: () => void;
  createSovnarkhoz: (name: string, regionIds: string[], head: string, specialization: string) => void;
  investInSovnarkhoz: (id: string, amount: number) => void;
  replaceSovnarkhozHead: (id: string) => void;
  addRegionToSovnarkhoz: (id: string, regionId: string) => void;
  formCoordinationCouncil: () => void;
  resolveSovnarkhozLocalism: (id: string, cost: number) => void;
}

export function SovnarkhozTab({ 
  state, 
  activateSovnarkhoz, 
  createSovnarkhoz, 
  investInSovnarkhoz, 
  replaceSovnarkhozHead,
  addRegionToSovnarkhoz,
  formCoordinationCouncil, 
  resolveSovnarkhozLocalism 
}: SovnarkhozTabProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSnxName, setNewSnxName] = useState("");
  const [newSnxHead, setNewSnxHead] = useState("");
  const [newSnxSpec, setNewSnxSpec] = useState("Тяжелая промышленность");
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'unassigned'>('all');

  const unassignedRegions = Object.values(state.regionalEconomies).filter(
    r => !state.sovNarkhozSystem.narkhozes.some(n => n.regions.includes(r.republicId))
  );

  const toggleRegion = (regId: string) => {
    setSelectedRegions(prev => 
      prev.includes(regId) ? prev.filter(r => r !== regId) : [...prev, regId]
    );
  };

  if (!state.sovNarkhozSystem.active) {
    return (
      <div className="max-w-4xl space-y-6">
        <div className="ussr-card text-center space-y-4 p-8 border-dashed border-2 border-gray-400 bg-neutral-50/50">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto" />
          <h2 className="text-xl font-serif font-black uppercase text-gray-700">Система Министерств</h2>
          <p className="text-sm text-gray-500 max-w-lg mx-auto leading-relaxed">
            В данный момент экономика СССР управляется классическими централизованными отраслевыми министерствами из Москвы. Эффективность стабильна, но бюрократия съедает часть ресурсов, а регионы лишены гибкости и инициативы.
          </p>
          <div className="pt-4">
             {state.historicalPhase === 'thaw' ? (
                <div className="space-y-4">
                  <button
                      onClick={activateSovnarkhoz}
                      className="px-6 py-3 bg-[var(--color-ussr-red)] hover:bg-red-800 text-white font-bold uppercase text-sm rounded shadow-sm flex items-center gap-2 mx-auto transition-colors"
                  >
                      <PlayCircle className="w-5 h-5" /> Провести децентрализацию: Реформа Совнархозов (1957)
                  </button>
                  <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">
                     Реформа ликвидирует министерства и передает управление предприятиями на места.
                  </p>
                </div>
             ) : (
                <div className="space-y-2">
                  <p className="text-xs font-mono bg-red-100 text-red-800 p-3 inline-block rounded border border-red-200">
                     ⚠️ Условия для начала реформы не созрели (требуется наступление эпохи Оттепели). Текущая фаза: <span className="font-bold">{state.historicalPhase}</span>
                  </p>
                </div>
             )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <header className="ussr-card flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-[var(--color-ussr-red)] gap-4">
        <div>
          <h2 className="text-2xl font-serif font-black flex items-center gap-2 uppercase tracking-wide">
            <Building2 className="text-[var(--color-ussr-red)]" /> Советы Народного Хозяйства (СНХ)
          </h2>
          <p className="text-xs font-bold text-gray-500 uppercase mt-1 tracking-wider">
            Территориальная система экономического планирования СССР
          </p>
        </div>
        <div className="flex gap-4 self-stretch md:self-auto justify-between bg-neutral-50 p-2 rounded border">
            <div className="text-right px-2">
               <span className="text-[9px] uppercase font-bold text-gray-500 block">Размер системы</span>
               <span className="font-mono text-sm font-bold text-gray-800">
                  {state.sovNarkhozSystem.narkhozes.length} Совнархозов
               </span>
            </div>
            <div className="text-right px-2 border-l border-gray-200">
               <span className="text-[9px] uppercase font-bold text-gray-500 block">Эффективность СНХ</span>
               <span className={`font-mono text-sm font-bold ${state.sovNarkhozSystem.efficiency >= 70 ? 'text-green-600' : state.sovNarkhozSystem.efficiency <= 40 ? 'text-red-600' : 'text-blue-800'}`}>
                  {state.sovNarkhozSystem.efficiency.toFixed(1)}%
               </span>
            </div>
            {state.sovNarkhozSystem.coordinationCouncilActive ? (
                <div className="text-right px-2 border-l border-gray-200">
                  <span className="text-[9px] uppercase font-bold text-gray-500 block">ВСНХ СССР</span>
                  <span className="font-mono text-xs font-bold text-green-700 flex items-center gap-1">
                     ● АКТИВЕН
                  </span>
                </div>
            ) : (
                <div className="text-right px-2 border-l border-gray-200">
                  <span className="text-[9px] uppercase font-bold text-gray-500 block">ВСНХ СССР</span>
                  <span className="font-mono text-xs font-bold text-gray-400">НЕ УЧРЕЖДЕН</span>
                </div>
            )}
        </div>
      </header>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded p-4 flex flex-col justify-between">
            <div>
               <h4 className="font-serif font-black text-xs uppercase text-blue-900 mb-1 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" /> Территориальный принцип
               </h4>
               <p className="text-[11px] text-blue-800/80 leading-relaxed">
                  Предприятия подчиняются местным Советам в регионах, а не центральным министерствам. Это дает колоссальную гибкость и снижает волокиту, но делит экономику на автономные «квартиры».
               </p>
            </div>
         </div>
         <div className="bg-gradient-to-br from-amber-50 to-white border border-amber-200 rounded p-4 flex flex-col justify-between">
            <div>
               <h4 className="font-serif font-black text-xs uppercase text-amber-900 mb-1 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" /> Угроза: Местничество
               </h4>
               <p className="text-[11px] text-amber-800/80 leading-relaxed">
                  Руководители республик и областей начинают скрывать резервы, прекращают поставки соседям и пытаются обустроить только свой край в ущерб общему государственному плану.
               </p>
            </div>
         </div>
         <div className="bg-gradient-to-br from-red-50 to-white border border-red-200 rounded p-4 flex flex-col justify-between">
            <div>
               <h4 className="font-serif font-black text-xs uppercase text-red-900 mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-red-600" /> Высший совет (ВСНХ)
               </h4>
               <p className="text-[11px] text-red-800/80 leading-relaxed">
                  Орган централизует и координирует деятельность всех СНХ, повышая еженедельную эффективность на <span className="font-bold text-green-700">+0.3%</span> и замедляет рост регионального эгоизма.
               </p>
            </div>
         </div>
      </div>

      <div className="flex border-b border-gray-200">
         <button 
           onClick={() => setActiveTab('all')}
           className={`px-4 py-2 text-xs font-bold uppercase transition-colors border-b-2 ${activeTab === 'all' ? 'border-[var(--color-ussr-red)] text-red-700 bg-white font-black' : 'border-transparent text-gray-500 hover:text-gray-700 bg-neutral-50'}`}
         >
            Все совнархозы ({state.sovNarkhozSystem.narkhozes.length})
         </button>
         <button 
           onClick={() => setActiveTab('unassigned')}
           className={`px-4 py-2 text-xs font-bold uppercase transition-colors border-b-2 flex items-center gap-1.5 ${activeTab === 'unassigned' ? 'border-[var(--color-ussr-red)] text-red-700 bg-white font-black' : 'border-transparent text-gray-500 hover:text-gray-700 bg-neutral-50'}`}
         >
            Свободные регионы 
            {unassignedRegions.length > 0 ? (
               <span className="bg-amber-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">{unassignedRegions.length}</span>
            ) : (
               <span className="text-gray-400 font-mono text-[10px]">(0)</span>
            )}
         </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4 animate-in fade-in duration-200">
           {activeTab === 'unassigned' ? (
              <div className="ussr-card p-4 space-y-4">
                 <div>
                    <h3 className="font-serif font-bold text-sm uppercase text-amber-800 flex items-center gap-2">
                       <AlertTriangle className="w-4 h-4 text-amber-600" /> Нераспределенные регионы ({unassignedRegions.length})
                    </h3>
                    <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">
                       Регионы, не присоединенные ни к одному Совнархозу, страдают от дезорганизации из-за ликвидации министерств. Их промышленный выпуск падает на <span className="text-red-600 font-bold">-15%</span>, а выполнение планов падает на <span className="text-red-600 font-bold">-8п.п.</span> еженедельно!
                    </p>
                 </div>

                 {unassignedRegions.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 border rounded border-dashed bg-gray-50">
                       🎉 Все регионы успешно распределены по Совнархозам! Потери экономики устранены.
                    </div>
                 ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                       {unassignedRegions.map(reg => (
                          <div key={reg.republicId} className="p-3 border border-red-200 bg-red-50/50 rounded flex flex-col justify-between hover:bg-red-50 transition-colors">
                             <div>
                                <span className="text-xs font-bold text-gray-800">{reg.name}</span>
                                <span className="block text-[9px] text-gray-500 mt-1 uppercase font-semibold">Профиль: {reg.specialization}</span>
                             </div>
                             <div className="mt-3 border-t pt-2 flex flex-col gap-2">
                                <span className="text-[9px] uppercase text-gray-500 font-bold block">Присоединить к СНХ:</span>
                                {state.sovNarkhozSystem.narkhozes.length === 0 ? (
                                   <span className="text-[9px] text-red-600 uppercase font-black">Сначала учредите Совнархоз</span>
                                ) : (
                                   <select 
                                      onChange={(e) => {
                                         if(e.target.value) {
                                            addRegionToSovnarkhoz(e.target.value, reg.republicId);
                                         }
                                      }}
                                      className="text-[10px] p-1.5 border bg-white rounded font-bold uppercase text-gray-800"
                                      defaultValue=""
                                   >
                                      <option value="" disabled>--- Выберите сонархоз ---</option>
                                      {state.sovNarkhozSystem.narkhozes.map(n => (
                                         <option key={n.id} value={n.id}>{n.name}</option>
                                      ))}
                                   </select>
                                )}
                             </div>
                          </div>
                       ))}
                    </div>
                 )}
              </div>
           ) : (
              // Allactive Narkhozes List
              state.sovNarkhozSystem.narkhozes.length === 0 ? (
                 <div className="p-8 text-center text-gray-500 border border-gray-200 rounded bg-gray-50/50 space-y-4">
                    <Building2 className="w-12 h-12 text-gray-300 mx-auto" />
                    <div>
                      <p className="font-bold text-sm">Нет учрежденных Совнархозов.</p>
                      <p className="text-xs max-w-sm mx-auto mt-1 text-gray-400">
                         Нажмите на кнопку справа «Создать Совнархоз», чтобы распределить советские регионы и спасти их экономику от паралича.
                      </p>
                    </div>
                 </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {state.sovNarkhozSystem.narkhozes.map(snx => (
                    <div key={snx.id} className="ussr-card p-4 relative bg-white border border-gray-200 shadow-sm rounded hover:shadow-md transition-shadow flex flex-col justify-between">
                       <div>
                          <div className="flex justify-between items-start border-b pb-2 mb-3">
                             <h3 className="font-serif font-black text-sm uppercase text-gray-800 leading-tight">
                                {snx.name}
                             </h3>
                             <span className="bg-blue-100 text-blue-800 text-[8px] font-mono px-2 py-0.5 rounded uppercase font-black tracking-wide">
                                {snx.specialization}
                             </span>
                          </div>

                          <div className="space-y-2 text-[10px] uppercase font-bold tracking-wider">
                             <div className="flex justify-between items-center text-gray-600 bg-neutral-50 p-2 rounded">
                                <span className="flex items-center gap-1">👤 Руководитель:</span>
                                <span className="text-gray-900 font-extrabold">{snx.head}</span>
                             </div>

                             <div className="flex flex-col text-gray-600 pt-1 gap-1">
                                <div className="flex justify-between items-center text-[9px] text-gray-500 uppercase font-black">
                                   <span>Подчиненные регионы ({snx.regions.length}):</span>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {snx.regions.map(rId => (
                                        <span key={rId} className="bg-gray-100 font-bold hover:bg-gray-200 text-[9px] px-2 py-0.5 rounded border border-gray-200 text-gray-800 cursor-default">
                                            {state.regionalEconomies[rId]?.name || rId}
                                        </span>
                                    ))}
                                </div>
                             </div>

                             <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-100">
                                <div className="bg-neutral-50 p-2 rounded border border-neutral-100">
                                   <span className="text-[8px] text-gray-500 block">Эффективность</span>
                                   <span className={`text-[12px] font-mono font-black ${snx.efficiency > 75 ? 'text-green-600' : snx.efficiency < 40 ? 'text-red-600' : 'text-gray-800'}`}>
                                      {snx.efficiency.toFixed(1)}%
                                   </span>
                                </div>
                                <div className="bg-neutral-50 p-2 rounded border border-neutral-100">
                                   <span className="text-[8px] text-gray-500 block">Местничество</span>
                                   <span className={`text-[12px] font-mono font-black ${snx.localismInfluence > 50 ? 'text-red-600 animate-pulse' : snx.localismInfluence > 20 ? 'text-amber-600' : 'text-green-600'}`}>
                                      {snx.localismInfluence.toFixed(1)}%
                                   </span>
                                </div>
                             </div>
                          </div>
                       </div>

                       <div className="mt-4 border-t pt-3 space-y-2">
                           <div className="grid grid-cols-2 gap-2">
                              <button 
                                onClick={() => investInSovnarkhoz(snx.id, 250000)}
                                className="bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-800 py-2 rounded text-[9px] font-bold uppercase transition-colors flex items-center justify-center gap-1.5"
                                title="Повысить эффективность СНХ, выделив государственные субсидии."
                              >
                                <TrendingUp className="w-3.5 h-3.5" /> Влить фонды
                              </button>
                              
                              <button 
                                onClick={() => replaceSovnarkhozHead(snx.id)}
                                className="bg-neutral-50 border border-gray-300 hover:bg-neutral-100 text-gray-700 py-2 rounded text-[9px] font-bold uppercase transition-colors flex items-center justify-center gap-1.5"
                                title="Смена председателя. Стоимость: 15 Политического Капитала. Сбрасывает местничество на 0%, но дезорганизует управление (-15% эффективности)."
                              >
                                <RotateCw className="w-3.5 h-3.5" /> Сменить главу
                              </button>
                           </div>

                           {snx.localismInfluence > 40 && (
                              <button 
                                onClick={() => resolveSovnarkhozLocalism(snx.id, 50000)}
                                className="w-full bg-red-100 border border-red-200 hover:bg-red-200 text-red-800 py-2 rounded text-[9px] font-black uppercase transition-colors flex items-center justify-center gap-1.5"
                                title="Жестко пресечь региональный саботаж и эгоизм. Стоимость: 50 000 руб."
                              >
                                <AlertTriangle className="w-3.5 h-3.5" /> Пресечь местничество (-40%)
                              </button>
                           )}

                           {unassignedRegions.length > 0 && (
                              <div className="pt-2 border-t border-dashed border-gray-100 flex items-center justify-between gap-2">
                                 <span className="text-[9px] font-extrabold uppercase text-gray-500">➕ Присоединить:</span>
                                 <select 
                                    onChange={(e) => {
                                       if(e.target.value) {
                                          addRegionToSovnarkhoz(snx.id, e.target.value);
                                       }
                                    }}
                                    className="text-[9px] p-1 border bg-white rounded font-bold uppercase text-gray-700 max-w-[140px]"
                                    defaultValue=""
                                 >
                                    <option value="" disabled>Регион...</option>
                                    {unassignedRegions.map(r => (
                                       <option key={r.republicId} value={r.republicId}>{r.name}</option>
                                    ))}
                                 </select>
                              </div>
                           )}
                       </div>
                    </div>
                  ))}
                </div>
              )
           )}
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-4">
           <div className="ussr-card bg-neutral-50 border border-gray-200 p-4 space-y-4 rounded shadow-sm">
              <h3 className="font-serif font-black text-xs uppercase border-b border-gray-300 pb-2 text-gray-800">Решения ЦК КПСС</h3>
              
              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full bg-white border border-gray-300 hover:bg-gray-50 font-bold p-3 rounded text-xs uppercase flex items-center justify-between shadow-xs transition-colors"
              >
                <span className="flex items-center gap-1.5 text-gray-800"><Plus className="w-4 h-4 text-red-600" /> Создать Совнархоз</span>
                <ArrowUpRight className="w-4 h-4 text-gray-400" />
              </button>

              {!state.sovNarkhozSystem.coordinationCouncilActive ? (
                  <button
                    onClick={formCoordinationCouncil}
                    disabled={state.politicalCapital < 30 || state.sovNarkhozSystem.narkhozes.length < 2}
                    className="w-full bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-900 font-bold p-3 rounded text-[10px] uppercase block transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left space-y-1"
                  >
                    <span className="block text-[11px] font-black flex items-center gap-1 justify-center border-b border-blue-200 pb-1 mb-1">
                       <Users className="w-3.5 h-3.5" /> Учредить ВСНХ СССР
                    </span>
                    <span className="block opacity-80 leading-relaxed font-semibold">
                       Супер-орган для координации планов между регионами. Обуздает эгоизм председателей.
                    </span>
                    <span className="block pt-1 font-mono text-[9px] text-blue-700">
                       Стоимость: 30 ПК. Требует: от 2 Совнархозов.
                    </span>
                  </button>
              ) : (
                  <div className="bg-green-50 border border-green-200 p-3 rounded text-[10px] text-green-800 font-semibold space-y-1">
                     <span className="block border-b border-green-200 pb-1 font-black uppercase text-center flex items-center gap-1.5 justify-center">
                        <Users className="w-3.5 h-3.5 text-green-600" /> ВСНХ СССР ДЕЙСТВУЕТ
                     </span>
                     <p className="opacity-90 leading-relaxed">
                        Высший совет народного хозяйства координирует связи между региональными СНХ, гася проявления местничества.
                     </p>
                     <span className="block text-[8px] font-mono text-green-700">
                        Эффект: +0.3% эффективности СНХ еженедельно.
                     </span>
                  </div>
              )}
           </div>

           <div className="p-4 border border-blue-200 bg-blue-50/50 rounded text-[10px] leading-relaxed text-blue-900 space-y-2">
               <p className="font-bold uppercase mb-1 flex items-center gap-1 border-b border-blue-100 pb-1 text-blue-950">
                  📕 Настольная книга аппаратчика:
               </p>
               <p>
                  <strong>Территориальная система (Совнархозы)</strong> — историческая попытка реформы Хрущёва (1957) по демонтажу жесткой сталинской министерской вертикали. 
               </p>
               <p className="text-gray-600">
                  Многократно усиливает горизонтальные хозяйственные связи внутри регионов, но разрывает единый научно-технический прогресс и межобластные поставки сырья. 
               </p>
               <p className="text-amber-800 font-bold">
                  Следите за местничеством! Ему способствуют долгие сроки работы председателей СНХ. Своевременно меняйте их.
               </p>
           </div>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[var(--color-ussr-red)] text-white p-4 border-b border-red-900 flex justify-between items-center">
               <h3 className="font-serif font-black uppercase text-sm">Учреждение Совнархоза</h3>
            </div>
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
               <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Название Совнархоза</label>
                  <input 
                     type="text" 
                     value={newSnxName}
                     onChange={(e) => setNewSnxName(e.target.value)}
                     className="w-full border p-2 text-sm bg-white font-serif uppercase rounded"
                     placeholder="Московский Областной СНХ"
                  />
               </div>
               <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">ФИО Председателя</label>
                  <input 
                     type="text" 
                     value={newSnxHead}
                     onChange={(e) => setNewSnxHead(e.target.value)}
                     className="w-full border p-2 text-sm bg-white rounded"
                     placeholder="Иванов И.И."
                  />
               </div>
               <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Основной профиль</label>
                  <select 
                     value={newSnxSpec}
                     onChange={(e) => setNewSnxSpec(e.target.value)}
                     className="w-full border p-2 text-sm bg-white rounded"
                  >
                     <option value="Тяжелая промышленность">Тяжелая промышленность</option>
                     <option value="Машиностроение">Машиностроение</option>
                     <option value="Строительство">Строительство</option>
                     <option value="Добывающая промышленность">Добывающая промышленность</option>
                     <option value="Легкая промышленность">Легкая промышленность</option>
                     <option value="Сельское хозяйство">Сельское хозяйство</option>
                  </select>
               </div>
               <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-2 border-t pt-4">Подчиненные Регионы (Выберите от 1)</label>
                  {unassignedRegions.length === 0 ? (
                      <p className="text-xs text-red-600 font-bold uppercase">Все регионы уже распределены.</p>
                  ) : (
                      <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto border p-2 rounded bg-neutral-50">
                          {unassignedRegions.map(r => (
                              <label key={r.republicId} className={`flex items-start gap-2 p-2 border rounded cursor-pointer transition-colors ${selectedRegions.includes(r.republicId) ? 'bg-[var(--color-ussr-red)] text-white border-[var(--color-ussr-red)]' : 'bg-gray-50 hover:bg-gray-100 text-gray-800'}`}>
                                  <input 
                                      type="checkbox" 
                                      className="mt-0.5"
                                      checked={selectedRegions.includes(r.republicId)}
                                      onChange={() => toggleRegion(r.republicId)}
                                  />
                                  <span className="text-[10px] font-bold leading-tight">{r.name}</span>
                              </label>
                          ))}
                      </div>
                  )}
               </div>
            </div>
            <div className="p-4 bg-gray-100 border-t flex justify-end gap-2">
               <button onClick={() => { setShowCreateModal(false); setSelectedRegions([]); }} className="px-4 py-2 border bg-white rounded text-xs font-bold hover:bg-gray-50">
                  ОТМЕНА
               </button>
               <button 
                  disabled={!newSnxName || !newSnxHead || selectedRegions.length === 0 || state.politicalCapital < 10}
                  onClick={() => {
                     createSovnarkhoz(newSnxName, selectedRegions, newSnxHead, newSnxSpec);
                     setShowCreateModal(false);
                     setNewSnxName("");
                     setNewSnxHead("");
                     setSelectedRegions([]);
                  }}
                  className="px-4 py-2 bg-[var(--color-ussr-red)] hover:bg-red-800 text-white rounded text-xs font-bold uppercase disabled:opacity-50"
                  title="Создание Совета Народного Хозяйства. Требует: 10 ПК и хотя бы 1 регион."
               >
                  Утвердить (10 ПК)
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
