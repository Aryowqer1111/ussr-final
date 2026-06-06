import React, { useState, useMemo } from "react";
import { GameState, RegionalEconomy } from "../types";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { motion } from "motion/react";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { RESOURCES } from "../resources";
import { REGIONS } from "../constants";

interface ResourceDrilldownProps {
  state: GameState;
  resourceId: string;
  onClose: () => void;
}

const RESOURCE_SUBCATEGORIES: Record<string, {name: string, pct: number, color: string}[]> = {
  energy: [
    { name: "Уголь", pct: 40, color: "#451a03" },
    { name: "Нефть", pct: 35, color: "#7c2d12" },
    { name: "Газ", pct: 15, color: "#c2410c" },
    { name: "Электричество", pct: 10, color: "#f97316" }
  ],
  minerals: [
    { name: "Сталь", pct: 45, color: "#334155" },
    { name: "Железо", pct: 30, color: "#475569" },
    { name: "Алюминий", pct: 15, color: "#94a3b8" },
    { name: "Медь", pct: 10, color: "#b45309" }
  ],
  food: [
    { name: "Пшеница", pct: 50, color: "#ca8a04" },
    { name: "Мясо", pct: 25, color: "#b91c1c" },
    { name: "Молоко", pct: 15, color: "#fef08a" },
    { name: "Овощи", pct: 10, color: "#15803d" }
  ],
  consumer: [
    { name: "Одежда", pct: 40, color: "#2563eb" },
    { name: "Обувь", pct: 30, color: "#1d4ed8" },
    { name: "Мебель", pct: 20, color: "#b45309" },
    { name: "Быт. техника", pct: 10, color: "#64748b" }
  ],
  military: [
    { name: "Танки", pct: 35, color: "#166534" },
    { name: "Авиация", pct: 30, color: "#0c4a6e" },
    { name: "Стрелковое", pct: 20, color: "#3f3f46" },
    { name: "Артиллерия", pct: 15, color: "#713f12" }
  ]
};

const RESOURCE_NAMES: Record<string, string> = {
  energy: "Энергия",
  minerals: "Сырье",
  food: "Продовольствие",
  consumer: "Товары Народного Потребления",
  military: "ОПК (Оборона)"
};

const resourceToType: Record<string, string> = {
  steel: "minerals", machinery: "minerals", machine_tools: "minerals", vehicles_civil: "minerals", transport_capacity: "minerals",
  electricity: "energy",
  extraction: "minerals", coal: "minerals", oil: "energy", gas: "energy", copper: "minerals", aluminum: "minerals", gold: "minerals", uranium: "minerals", timber: "minerals", shale_oil: "energy",
  agri: "food", grain: "food", cotton: "food", meat: "food", fish: "food", sugar: "food",
  chemical: "minerals", chemicals: "minerals", rubber: "minerals",
  electronics: "consumer",
  textiles: "consumer"
};

export const ResourceDrilldown: React.FC<ResourceDrilldownProps> = ({ state, resourceId, onClose }) => {
  const [drillLevel, setDrillLevel] = useState<"republics" | "oblasts" | "raions">("republics");
  const [selectedRepublic, setSelectedRepublic] = useState<string | null>(null);
  const [selectedOblast, setSelectedOblast] = useState<string | null>(null);

  const isDetailedResource = !!RESOURCES[resourceId];
  const resourceName = isDetailedResource ? RESOURCES[resourceId].name : (RESOURCE_NAMES[resourceId] || resourceId);
  const subcategories = RESOURCE_SUBCATEGORIES[resourceId] || [];
  
  // Calculate specific resource logic
  const calculateDetailedValue = (regionData: any, level: 'rep' | 'obl' | 'rai') => {
    if (!isDetailedResource) {
      return (regionData.resources as any)?.[resourceId] || 0;
    }
    const genericType = resourceToType[resourceId];
    if (!genericType) return 0;
    
    // Fallback specific logic based on REGIONS definitions
    let multiplier = 0;
    if (level === 'obl' && REGIONS[regionData.oblastId]) {
       const obs = REGIONS[regionData.oblastId];
       if (obs.resources.includes(resourceId)) multiplier = 1;
    } else if (level === 'rai') {
       if (regionData.dominantResource === genericType) multiplier = 0.5;
    } else if (level === 'rep') {
       // Just sum up all oblasts
       let sum = 0;
       (regionData.oblasts || []).forEach((o: any) => {
          if (REGIONS[o.oblastId]?.resources.includes(resourceId)) {
             sum += (o.resources as any)?.[genericType] || 0;
          }
       });
       return sum;
    }

    if (multiplier > 0) {
      return ((regionData.resources as any)?.[genericType] || 0) * multiplier;
    }
    return 0;
  };

  const resourceTotal = isDetailedResource ? (state.detailedResources?.[resourceId] || RESOURCES[resourceId].current) : ((state.resources as any)?.[resourceId] || 1);

  const chartData = useMemo(() => {
    if (drillLevel === "republics") {
      return Object.values(state.regionalEconomies).map((r: any) => ({
        name: r.name,
        id: r.republicId,
        value: calculateDetailedValue(r, 'rep')
      })).sort((a: any, b: any) => b.value - a.value);
    } else if (drillLevel === "oblasts" && selectedRepublic) {
      const rep = state.regionalEconomies[selectedRepublic];
      if (!rep) return [];
      return (rep.oblasts || []).map((o: any) => ({
        name: o.name,
        id: o.oblastId,
        value: calculateDetailedValue(o, 'obl')
      })).sort((a: any, b: any) => b.value - a.value);
    } else if (drillLevel === "raions" && selectedOblast) {
      const rep = state.regionalEconomies[selectedRepublic!];
      const obl = (rep?.oblasts || []).find((o: any) => o.oblastId === selectedOblast);
      if (!obl) return [];
      return (obl.raions || []).map((r: any) => ({
        name: r.name,
        id: r.raionId,
        value: calculateDetailedValue(r, 'rai')
      })).sort((a: any, b: any) => b.value - a.value);
    }
    return [];
  }, [state, drillLevel, selectedRepublic, selectedOblast, resourceId]);

  const COLORS = ["#b91c1c", "#c2410c", "#ca8a04", "#15803d", "#0369a1", "#4338ca", "#6d28d9", "#be185d", "#374151", "#78350f", "#3f6212", "#0f766e", "#1d4ed8", "#a21caf"];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="ussr-card bg-gray-50 border-2 border-red-900/20 mt-4 p-4 relative">
      <button onClick={onClose} className="absolute top-4 right-4 opacity-50 hover:opacity-100 text-[10px] bg-red-100 text-red-900 px-2 py-1 rounded font-bold uppercase transition-all flex items-center gap-1">
        Закрыть
      </button>

      <h3 className="font-serif font-black uppercase text-xl mb-4 pr-16">{resourceName}</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-2">
        {subcategories.length > 0 && (
          <div className="col-span-1 border border-gray-200 bg-white p-3 shadow-inner">
            <h4 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-3 border-b border-gray-100 pb-1">Подотрасли Госплана</h4>
            <div className="space-y-3">
              {subcategories.map((sub, i) => {
                const amount = (resourceTotal * (sub.pct / 100)).toFixed(0);
                return (
                  <div key={i}>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: sub.color }} />
                        {sub.name}
                      </span>
                      <span className="font-mono">{amount}</span>
                    </div>
                    <div className="w-full h-1 bg-gray-100 mt-1">
                      <div className="h-full opacity-80" style={{ width: `${sub.pct}%`, backgroundColor: sub.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className={`${subcategories.length > 0 ? 'col-span-2' : 'col-span-3'} border border-gray-200 bg-white p-3 shadow-inner`}>
           <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
             <button 
               onClick={() => { setDrillLevel("republics"); setSelectedRepublic(null); setSelectedOblast(null); }}
               className={`text-[10px] font-black uppercase tracking-widest transition-colors ${drillLevel === "republics" ? "text-red-700" : "opacity-50 hover:opacity-100"}`}
             >
               ССР
             </button>
             {selectedRepublic && (
               <>
                 <ChevronRight className="w-3 h-3 opacity-30" />
                 <button 
                   onClick={() => { setDrillLevel("oblasts"); setSelectedOblast(null); }}
                   className={`text-[10px] font-black uppercase tracking-widest transition-colors ${drillLevel === "oblasts" ? "text-red-700 truncate max-w-[100px]" : "opacity-50 hover:opacity-100 truncate max-w-[100px]"}`}
                   title={(state.regionalEconomies as any)[selectedRepublic]?.name}
                 >
                   {(state.regionalEconomies as any)[selectedRepublic]?.name}
                 </button>
               </>
             )}
             {selectedOblast && selectedRepublic && (
               <>
                 <ChevronRight className="w-3 h-3 opacity-30" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-red-700 truncate max-w-[100px]">
                   Адм. единицы (#{(state.regionalEconomies as any)[selectedRepublic]?.oblasts?.find((o:any)=>o.oblastId === selectedOblast)?.name})
                 </span>
               </>
             )}
           </div>

           <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 5 }} onClick={(e: any) => {
                  if (e && e.activePayload && e.activePayload.length > 0) {
                    const dataObj = e.activePayload[0].payload;
                    if (drillLevel === "republics") {
                      setSelectedRepublic(dataObj.id);
                      setDrillLevel("oblasts");
                    } else if (drillLevel === "oblasts") {
                      setSelectedOblast(dataObj.id);
                      setDrillLevel("raions");
                    }
                  }
                }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fontFamily: 'monospace' }} stroke="#9ca3af" tickFormatter={(v) => v.substring(0, 8) + '.'} />
                  <YAxis tick={{ fontSize: 9, fontFamily: 'monospace' }} stroke="#9ca3af" width={40} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', fontSize: '11px', fontFamily: 'monospace', fontWeight: 'bold' }} 
                    formatter={(value: any) => [`${Number(value).toFixed(0)}`, "Производство"]}
                  />
                  <Bar dataKey="value" cursor="pointer">
                    {chartData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="text-center mt-2 text-[9px] opacity-40 uppercase font-black tracking-widest">
                {drillLevel !== "raions" ? "Нажмите на столбец для детализации" : "Детализация Райкомов"}
              </div>
           </div>
        </div>
      </div>
    </motion.div>
  );
};
