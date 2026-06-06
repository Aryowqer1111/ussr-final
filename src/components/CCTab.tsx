import React, { useMemo } from "react";
import { CCMember, Faction } from "../types";
import { Search, Filter, Crown, Users, TrendingUp, Building2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip } from "recharts";
import { COMMITTEES } from "../constants";

interface CCTabProps {
  members: CCMember[];
  committeeAssignments: Record<string, string[]>;
  onSelectMember?: (id: string) => void;
}

const FACTION_COLORS: Record<string, string> = {
  [Faction.IDEOLOGISTS]: "#dc2626", // Red-600
  [Faction.REFORMERS]: "#2563eb",   // Blue-600
  [Faction.MIC]: "#16a34a",         // Green-600
  [Faction.REGIONS]: "#844d16",      // Amber-800
};

export const CCTab: React.FC<CCTabProps> = ({ members, committeeAssignments, onSelectMember }) => {
  const [showAll, setShowAll] = React.useState(false);
  
  const factionStats = useMemo(() => {
    const stats: Record<string, { count: number; influence: number; avgLoyalty: number; avgAmbition: number }> = {};
    
    Object.values(Faction).forEach(f => {
      stats[f] = { count: 0, influence: 0, avgLoyalty: 0, avgAmbition: 0 };
    });

    members.forEach(m => {
      const influence = m.influence || 0;
      const fStats = stats[m.faction];
      if (fStats) {
        fStats.count += 1;
        fStats.influence += influence;
        fStats.avgLoyalty += m.loyalty;
        fStats.avgAmbition += m.ambition;
      }
    });

    Object.keys(stats).forEach(f => {
      const fStats = stats[f];
      if (fStats && fStats.count > 0) {
        fStats.avgLoyalty /= fStats.count;
        fStats.avgAmbition /= fStats.count;
      }
    });

    return stats;
  }, [members]);

  // Helper to calculate member influence
  const getMemberInfluence = (m: CCMember) => m.influence || 0;

  const chartData = useMemo(() => {
    return (Object.entries(factionStats) as [string, { influence: number }][]).map(([name, stats]) => ({
      name,
      value: Math.round(stats.influence),
      color: FACTION_COLORS[name]
    })).filter(d => d.value > 0);
  }, [factionStats]);

  const totalInfluence = (Object.values(factionStats) as { influence: number }[]).reduce((a, b) => a + b.influence, 0);

  const gensek = members.find(m => m.position?.includes("Генеральный Секретарь"));

  const filteredMembers = showAll ? members : members.slice(0, 30);

  return (
    <div className="max-w-6xl space-y-6 pb-20">
      {/* Header Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="ussr-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase opacity-50 block tracking-widest">Состав ЦК</span>
            <span className="font-serif font-black text-2xl">{members.length} Членов</span>
          </div>
        </div>

        <div className="ussr-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase opacity-50 block tracking-widest">Дисциплина</span>
            <span className="font-serif font-black text-2xl">
              {(members.length > 0 ? members.reduce((a, b) => a + (b.loyalty ?? 0), 0) / members.length : 0).toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="ussr-card p-6 flex items-center gap-4 bg-red-50 border-red-200">
          <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase text-red-800 block tracking-widest">Генсек</span>
            <span className="font-serif font-black text-lg text-red-900 leading-tight">
              {gensek ? gensek.name : "Вакансия..."}
            </span>
          </div>
        </div>
      </div>
      
      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="ussr-card p-6 flex flex-col">
          <h3 className="font-serif font-black uppercase text-sm mb-6 border-b pb-2 flex items-center gap-2">
            <div className="w-2 h-4 bg-red-600" />
            Распределение Сил в ЦК
          </h3>
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '2px solid #222', borderRadius: '0' }}
                  itemStyle={{ fontWeight: '900', textTransform: 'uppercase' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <span className="block text-[8px] font-black uppercase opacity-40">Мир и Труд</span>
                <span className="text-xl font-serif font-black">КПСС</span>
              </div>
            </div>
          </div>
          
          <div className="mt-4 space-y-2">
            {(Object.entries(factionStats) as [string, { influence: number, count: number }][]).map(([name, stats]) => {
              if (!stats) return null;
              return (
                <div key={name} className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2" style={{ backgroundColor: FACTION_COLORS[name] }} />
                    <span className="font-black uppercase">{name}</span>
                  </div>
                  <div className="flex gap-4">
                    <span className="opacity-50">Влияние: {(totalInfluence > 0 ? (stats.influence / totalInfluence) * 100 : 0).toFixed(1)}%</span>
                    <span className="font-bold">{stats.count} чел.</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ussr-card p-6">
          <h3 className="font-serif font-black uppercase text-sm mb-6 border-b pb-2 flex items-center gap-2">
            <div className="w-2 h-4 bg-blue-600" />
            Баланс Влияния (Гистограмма)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30, top: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false}
                  width={100}
                  tick={{ fontSize: 10, fontWeight: '900', textTransform: 'uppercase' }}
                />
                <RechartsTooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                  contentStyle={{ backgroundColor: '#fff', border: '2px solid #222', borderRadius: '0' }}
                  itemStyle={{ fontWeight: '900', textTransform: 'uppercase' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-8 p-4 bg-amber-50 border border-amber-200 text-[10px] italic leading-tight text-amber-900">
            * Гистограмма отображает абсолютные значения аппаратного веса каждой фракции в структуре Центрального Комитета.
          </div>
        </div>
      </div>
      
      {/* Ministries/Committees Section */}
      <div className="ussr-card p-6">
        <h3 className="font-serif font-black uppercase text-sm mb-6 border-b pb-2 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-red-600" /> Ключевые Комиссии и Аппаратные Лидеры
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMMITTEES.map(comm => {
            const memberIds = committeeAssignments[comm.id] || [];
            const committeeMembers = members.filter(m => memberIds.includes(m.id));
            // Find leader (highest influence)
            const leader = committeeMembers.sort((a,b) => getMemberInfluence(b) - getMemberInfluence(a))[0];
            return (
              <div key={comm.id} className="p-4 border bg-gray-50 flex flex-col justify-between">
                <div>
                   <h4 className="text-sm font-black uppercase text-gray-900 border-b mb-2 pb-1">{comm.name}</h4>
                   {leader ? (
                     <div className="text-xs font-bold text-red-700">{leader.name}</div>
                   ) : (
                     <div className="text-xs font-bold text-gray-400">Вакансия</div>
                   )}
                </div>
                <div className="text-[10px] space-y-1 mt-2 opacity-70">
                    <div>Членов: {memberIds.length}</div>
                    {leader && <div>Влияние: {getMemberInfluence(leader).toFixed(1)}</div>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main List Table */}
      <div className="ussr-card p-0 overflow-hidden">
        <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-serif font-black uppercase text-xs tracking-widest">
              Реестр Высшего Командного Состава ({members.length})
            </h3>
            <div className="flex gap-2">
                <button 
                  className="ussr-button bg-black text-white px-3 py-1 text-[10px]"
                  onClick={() => setShowAll(!showAll)}
                >
                  {showAll ? "Скрыть список" : "Показать всех"}
                </button>
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
                    <input className="ussr-input pl-9 py-1 text-xs" placeholder="Поиск по ФИО..." />
                </div>
            </div>
        </div>
        
    <table className="w-full text-left border-collapse">
            <thead className="bg-white border-b border-gray-200">
                <tr>
                    <th className="px-4 py-3 text-[10px] uppercase font-black">ФИО</th>
                    <th className="px-4 py-3 text-[10px] uppercase font-black">Ведомство / Регион</th>
                    <th className="px-4 py-3 text-[10px] uppercase font-black">Партийная должность</th>
                    <th className="px-4 py-3 text-[10px] uppercase font-black">Админ. должность</th>
                    <th className="px-4 py-3 text-[10px] uppercase font-black">Фракция</th>
                    <th className="px-4 py-3 text-[10px] uppercase font-black">Влияние</th>
                    <th className="px-4 py-3 text-[10px] uppercase font-black text-center">Лояльность</th>
                    <th className="px-4 py-3 text-[10px] uppercase font-black text-center">Амбиции</th>
                    <th className="px-4 py-3 text-[10px] uppercase font-black text-right">Навыки</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {filteredMembers.map(m => {
                    const isGensek = m.partyPosition?.includes("Генеральный Секретарь") || m.position?.includes("Генеральный Секретарь");
                    return (
                        <tr 
                          key={m.id} 
                          onClick={() => onSelectMember?.(m.id)}
                          className={`hover:bg-red-50 transition-colors group cursor-pointer ${isGensek ? 'bg-red-50/50' : ''}`}
                        >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                {(isGensek || m.partyPosition?.includes("Член Политбюро")) && <Crown className="w-4 h-4 text-red-600" />}
                                <span className={`font-bold text-sm tracking-tight ${isGensek ? 'text-red-900 underline decoration-red-300 underline-offset-4' : ''}`}>
                                  {m.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-[10px] opacity-80 font-bold uppercase">{m.regionName || "—"}</td>
                            <td className="px-4 py-3 text-[10px] opacity-70 font-bold uppercase text-red-800">{m.partyPosition || m.position}</td>
                            <td className="px-4 py-3 text-[10px] opacity-70 font-bold uppercase text-blue-800">{m.adminPosition || "—"}</td>
                            <td className="px-4 py-3 text-[10px]">
                                <span 
                                  className="px-2 py-0.5 border font-black uppercase tracking-tighter"
                                  style={{ color: FACTION_COLORS[m.faction], borderColor: FACTION_COLORS[m.faction], backgroundColor: `${FACTION_COLORS[m.faction]}10` }}
                                >
                                    {m.faction}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-sm font-mono font-bold text-red-800">{m.influence?.toFixed(0) || "—"}</td>
                            <td className="px-4 py-3 text-center">
                                <div className="w-16 h-2 bg-gray-100 mx-auto border border-gray-200">
                                    <div className="h-full bg-blue-600" style={{ width: `${m.loyalty}%` }} />
                                </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                                <div className="w-16 h-2 bg-gray-100 mx-auto border border-gray-200">
                                    <div className="h-full bg-red-600" style={{ width: `${m.ambition}%` }} />
                                </div>
                            </td>
                            <td className="px-4 py-3 text-right">
                                 <div className="flex justify-end gap-1">
                                    {Object.values(m.skills).map((s: number, i) => (
                                        <div key={i} title="Skill level" className="w-3 h-3 border border-gray-300 bg-white flex items-center justify-center">
                                            <div className="w-full bg-gray-900" style={{ height: `${s * 10}%`, alignSelf: 'flex-end' }} />
                                        </div>
                                    ))}
                                 </div>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
        
        <div className="p-4 bg-gray-50 border-t flex justify-center">
            <span className="text-[10px] font-black uppercase opacity-50 tracking-widest italic">
              Архив ЦК • {showAll ? `Отображено ${members.length} из ${members.length} делегатов` : `Отображено 30 из ${members.length} делегатов`}
            </span>
        </div>
      </div>
    </div>
  );
};
