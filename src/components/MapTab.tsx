import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GameState, Faction, RegionalEconomy } from "../types";
import { REGIONS } from "../constants";
import { Users, TrendingUp, Shield, Wallet, Info, Landmark, Map } from "lucide-react";

interface MapTabProps {
  state: GameState;
}

// Geographic-style paths for USSR republics (simplified for SVG performance)
const REPUBLIC_PATHS: Record<string, { d: string, label: string, cx: number, cy: number }> = {
  "rsfsr": { 
    label: "РСФСР",
    cx: 650, cy: 180,
    d: "M 250 150 L 300 130 L 350 110 L 400 90 L 500 85 L 600 70 L 750 40 L 900 60 L 980 120 L 980 250 L 950 350 L 850 420 L 700 450 L 580 440 L 480 340 L 320 340 L 250 300 L 220 220 Z" 
  },
  "ua_ssr": { 
    label: "Украина",
    cx: 190, cy: 300,
    d: "M 150 260 L 230 260 L 250 320 L 190 350 L 140 330 Z" 
  },
  "by_ssr": { 
    label: "Белоруссия",
    cx: 180, cy: 220,
    d: "M 160 190 L 220 190 L 230 250 L 160 250 Z" 
  },
  "uz_ssr": { 
    label: "Узбекистан",
    cx: 440, cy: 450,
    d: "M 400 430 L 480 430 L 490 480 L 400 480 Z" 
  },
  "kz_ssr": { 
    label: "Казахстан",
    cx: 480, cy: 380,
    d: "M 320 340 L 580 340 L 650 420 L 350 420 Z" 
  },
  "ge_ssr": { 
    label: "Грузия",
    cx: 260, cy: 400,
    d: "M 240 390 L 280 390 L 280 410 L 240 410 Z" 
  },
  "az_ssr": { 
    label: "Азербайджан",
    cx: 310, cy: 410,
    d: "M 290 405 L 330 405 L 330 425 L 290 425 Z" 
  },
  "lt_ssr": { 
    label: "Литва",
    cx: 140, cy: 190,
    d: "M 120 180 L 160 180 L 160 210 L 120 210 Z" 
  },
  "md_ssr": { 
    label: "Молдавия",
    cx: 140, cy: 300,
    d: "M 130 290 L 160 290 L 160 320 L 130 320 Z" 
  },
  "lv_ssr": { 
    label: "Латвия",
    cx: 140, cy: 160,
    d: "M 120 150 L 160 150 L 160 175 L 120 175 Z" 
  },
  "kg_ssr": { 
    label: "Киргизия",
    cx: 520, cy: 440,
    d: "M 495 430 L 550 430 L 550 460 L 495 460 Z" 
  },
  "tj_ssr": { 
    label: "Таджикистан",
    cx: 500, cy: 480,
    d: "M 470 470 L 530 470 L 530 500 L 470 500 Z" 
  },
  "am_ssr": { 
    label: "Армения",
    cx: 280, cy: 430,
    d: "M 270 425 L 300 425 L 300 445 L 270 445 Z" 
  },
  "tm_ssr": { 
    label: "Туркмения",
    cx: 380, cy: 480,
    d: "M 340 460 L 420 460 L 420 510 L 340 510 Z" 
  },
  "ee_ssr": { 
    label: "Эстония",
    cx: 140, cy: 130,
    d: "M 120 120 L 170 120 L 170 145 L 120 145 Z" 
  },
};

const getFactionColor = (faction: Faction) => {
  switch (faction) {
    case Faction.IDEOLOGISTS: return "#dc2626"; // Red
    case Faction.REFORMERS: return "#2563eb"; // Blue
    case Faction.MIC: return "#4b5563"; // Dark Grey
    case Faction.REGIONS: return "#d97706"; // Amber
    default: return "#cbd5e1";
  }
};

export const MapTab: React.FC<MapTabProps> = ({ state }) => {
  const [hoveredRepublic, setHoveredRepublic] = useState<string | null>(null);

  const renderPolicyScales = (policy: any, title: string) => {
    if (!policy) return null;
    const scales = [
      { key: "political", label: "Власть", left: "Авторитар.", right: "Демократ." },
      { key: "economic", label: "Хозяйство", left: "Жесткий контроль", right: "НЭП" },
      { key: "social", label: "Общество", left: "Номенклат.", right: "Равенство" },
      { key: "cultural", label: "Культура", left: "Цензура", right: "Оттепель" }
    ];

    return (
      <div className="bg-slate-50 p-3 border border-slate-200 mt-4">
        <h4 className="text-[10px] font-black uppercase text-slate-800 mb-3 border-b pb-1">{title}</h4>
        <div className="space-y-3">
          {scales.map(s => {
            const val = policy[s.key] ?? 0;
            return (
              <div key={s.key} className="space-y-1">
                <div className="flex justify-between text-[9px] items-baseline font-black uppercase text-slate-700">
                  <span>{s.label}</span>
                  <span className="font-mono font-bold text-slate-900">{val >= 0 ? `+${val.toFixed(0)}` : val.toFixed(0)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[8px] text-slate-600">
                  <span className="w-11 text-right truncate opacity-80">{s.left}</span>
                  <div className="flex-1 h-1.5 bg-slate-200 rounded-sm relative border border-slate-300">
                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-400 opacity-50" />
                    <div 
                      className="absolute w-1.5 h-2 bg-blue-700 border border-white rounded-sm -translate-x-1/2 -top-[2px]" 
                      style={{ left: `${((val + 100) / 200) * 100}%` }}
                    />
                  </div>
                  <span className="w-11 truncate text-left opacity-80">{s.right}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const getDominantFaction = (republicId: string): Faction => {
    // Determine faction based on regions in REGIONS constant
    const republicRegions = Object.values(REGIONS).filter(r => r.parentRepublic === republicId);
    if (republicRegions.length === 0) return Faction.IDEOLOGISTS;

    const factionCounts: Record<string, number> = {};
    republicRegions.forEach(r => {
      factionCounts[r.defaultFaction] = (factionCounts[r.defaultFaction] || 0) + r.polInfluence;
    });

    return Object.entries(factionCounts).sort((a,b) => b[1] - a[1])[0][0] as Faction;
  };

  const selectedData = hoveredRepublic ? state.regionalEconomies[hoveredRepublic] : null;
  const dominantFaction = hoveredRepublic ? getDominantFaction(hoveredRepublic) : null;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b-2 border-[var(--color-ussr-red)] pb-4">
        <div className="flex items-center gap-3">
          <Landmark className="w-8 h-8 text-[var(--color-ussr-red)]" />
          <h2 className="font-serif font-black uppercase text-3xl tracking-tighter italic">Политическая карта СССР</h2>
        </div>
        <div className="flex items-center gap-4 text-[10px] uppercase font-black">
           {Object.values(Faction).map(f => (
             <div key={f} className="flex items-center gap-2">
               <div className="w-3 h-3 border" style={{ backgroundColor: getFactionColor(f) }} />
               {f}
             </div>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Map Area */}
        <div className="lg:col-span-3 bg-white ussr-card relative overflow-hidden h-[600px] border-4">
           {/* Grid Pattern */}
           <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#222 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
           
           <svg 
             viewBox="0 0 1000 600" 
             className="w-full h-full drop-shadow-2xl"
             preserveAspectRatio="xMidYMid meet"
           >
             {Object.entries(REPUBLIC_PATHS).map(([id, path]) => {
                const faction = getDominantFaction(id);
                const isHovered = hoveredRepublic === id;
                return (
                  <motion.path
                    key={id}
                    d={path.d}
                    fill={getFactionColor(faction)}
                    fillOpacity={isHovered ? 0.9 : 0.6}
                    stroke="#000"
                    strokeWidth={isHovered ? 3 : 1}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredRepublic(id)}
                    onMouseLeave={() => setHoveredRepublic(null)}
                    initial={{ scale: 1 }}
                    animate={{ 
                      scale: isHovered ? 1.02 : 1,
                      filter: isHovered ? "brightness(1.1)" : "brightness(1)"
                    }}
                  />
                );
             })}
             
             {/* Labels */}
             {Object.entries(REPUBLIC_PATHS).map(([id, path]) => (
               <text
                 key={`text-${id}`}
                 x={path.cx}
                 y={path.cy}
                 textAnchor="middle"
                 className="pointer-events-none font-serif font-black uppercase text-[10px] fill-white mix-blend-difference"
                 style={{ textShadow: '1px 1px 0px #000' }}
               >
                 {path.label}
               </text>
             ))}
           </svg>

           {!hoveredRepublic && (
             <div className="absolute bottom-4 left-4 bg-white/90 border-2 border-black p-3 flex items-center gap-2 animate-pulse">
                <Info className="w-4 h-4 text-blue-600" />
                <span className="text-[10px] font-black uppercase tracking-tight italic">Наведите на республику для получения разведданных</span>
             </div>
           )}
        </div>

        {/* Stats Panel */}
        <div className="lg:col-span-1 space-y-6">
          <AnimatePresence mode="wait">
            {hoveredRepublic && selectedData ? (
              <motion.div
                key={hoveredRepublic}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="ussr-card bg-white border-8 border-double border-[var(--color-soviet-grey)] p-6 space-y-6"
              >
                <div className="border-b-4 border-black pb-2 mb-4">
                  <h3 className="font-serif font-black uppercase text-xl leading-none">{selectedData.name}</h3>
                  <span className="text-[10px] font-bold uppercase opacity-60">Аналитическая сводка ЦК</span>
                </div>

                <div className="space-y-4">
                  <div className="bg-gray-100 p-2 border-l-4 border-black">
                     <span className="text-[10px] font-black uppercase opacity-60 block">Доминирующая фракция</span>
                     <div className="flex items-center gap-2 mt-1">
                        <div className="w-3 h-3" style={{ backgroundColor: getFactionColor(dominantFaction!) }} />
                        <span className="font-black uppercase text-xs">{dominantFaction}</span>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 p-2 border border-green-200">
                      <div className="flex items-center gap-1 mb-1">
                        <TrendingUp className="w-3 h-3 text-green-700" />
                        <span className="text-[8px] font-black uppercase opacity-60">Доходы</span>
                      </div>
                      <span className="font-mono font-bold text-sm">{(selectedData.income / 1000).toLocaleString('ru-RU')} Млн</span>
                    </div>
                    <div className="bg-red-50 p-2 border border-red-200">
                      <div className="flex items-center gap-1 mb-1">
                        <Wallet className="w-3 h-3 text-red-700" />
                        <span className="text-[8px] font-black uppercase opacity-60">Расходы</span>
                      </div>
                      <span className="font-mono font-bold text-sm">{(selectedData.expenses / 1000).toLocaleString('ru-RU')} Млн</span>
                    </div>
                  </div>

                  {/* Resource Production Summary */}
                  <div className="bg-blue-50/50 p-3 border border-blue-200 space-y-2">
                    <span className="text-[10px] font-black uppercase opacity-70 block border-b border-blue-200 pb-1">Производство ресурсов</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex justify-between text-[10px]">
                        <span className="opacity-70">Энергия:</span>
                        <span className="font-mono font-bold">{Math.round(selectedData.resources.energy)}</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="opacity-70">Металлы:</span>
                        <span className="font-mono font-bold">{Math.round(selectedData.resources.minerals)}</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="opacity-70">Продовольствие:</span>
                        <span className="font-mono font-bold">{Math.round(selectedData.resources.food)}</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="opacity-70">ТНП:</span>
                        <span className="font-mono font-bold">{Math.round(selectedData.resources.consumer)}</span>
                      </div>
                      <div className="flex justify-between text-[10px] col-span-2">
                        <span className="opacity-70">Военная продукция:</span>
                        <span className="font-mono font-bold">{Math.round(selectedData.resources.military)}</span>
                      </div>
                      <div className="flex justify-between text-[11px] col-span-2 pt-1 border-t border-blue-300">
                        <span className="font-black">Общая выработка:</span>
                        <span className="font-mono font-black text-blue-800">
                          {Math.round(
                            selectedData.resources.energy + 
                            selectedData.resources.minerals + 
                            selectedData.resources.food + 
                            selectedData.resources.consumer + 
                            selectedData.resources.military
                          ).toLocaleString('ru-RU')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                       <div className="flex justify-between text-[9px] font-black uppercase mb-1">
                          <span>Выполнение Плана</span>
                          <span>{selectedData.planFulfillment}%</span>
                       </div>
                       <div className="h-1.5 bg-gray-200 border border-black overflow-hidden">
                          <motion.div 
                            className={`h-full ${selectedData.planFulfillment >= 100 ? 'bg-green-600' : 'bg-red-600'}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, selectedData.planFulfillment)}%` }}
                          />
                       </div>
                    </div>

                    <div>
                       <div className="flex justify-between text-[9px] font-black uppercase mb-1">
                          <span>Политическая стабильность</span>
                          <span>{selectedData.stability.toFixed(0)}%</span>
                       </div>
                       <div className="h-1.5 bg-gray-200 border border-black overflow-hidden">
                          <motion.div 
                            className={`h-full ${selectedData.stability > 70 ? 'bg-blue-600' : selectedData.stability > 40 ? 'bg-amber-600' : 'bg-red-600'}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${selectedData.stability}%` }}
                          />
                       </div>
                    </div>
                  </div>

                  {renderPolicyScales(selectedData.statePolicy, "Текущий политический курс (Республика)")}

                  <div className="pt-4 border-t border-dashed">
                    <span className="text-[9px] font-black uppercase opacity-60 block mb-1">Специализация:</span>
                    <p className="text-[10px] font-bold italic leading-tight text-gray-700">
                       "{selectedData.specialization}"
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="ussr-card bg-white flex flex-col items-center justify-start p-6 h-full border-4">
                 <div className="border-b-4 border-black pb-2 mb-4 w-full text-left">
                   <h3 className="font-serif font-black uppercase text-xl leading-none">Союз ССР</h3>
                   <span className="text-[10px] font-bold uppercase opacity-60">Общесоюзный политический курс</span>
                 </div>
                 
                 <div className="w-full">
                    {renderPolicyScales(state.statePolicy, "Государственная Политика СССР")}
                 </div>

                 <div className="mt-8 opacity-50 flex flex-col items-center text-center">
                    <Map className="w-8 h-8 mb-2 text-gray-400" />
                    <p className="text-[9px] font-black uppercase tracking-widest leading-relaxed">
                      Выберите объект на карте<br/>для получения оперативной сводки по республике
                    </p>
                 </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
