import React, { useState, useMemo } from "react";
import { GameState, Specialization } from "../types";
import { ADMIN_TIERS, REGIONS } from "../constants";
import { Phone, AlertCircle, MessageSquare, Landmark, UserCheck } from "lucide-react";

interface ObkomTabProps {
  state: GameState;
  onTelephone: () => void;
  onResolvePlenum: (success: boolean) => void;
  onResolvePetition: (id: string, action: 'fulfill' | 'ignore' | 'reject') => void;
  startNegotiation: (type: "minerals" | "energy" | "food" | "budget" | "falsify_plan", amount: number) => void;
  onSelectMember?: (id: string) => void;
}

export const ObkomTab: React.FC<ObkomTabProps> = ({ state, onTelephone, onResolvePlenum, onResolvePetition, startNegotiation, onSelectMember }) => {
  const orgNames = useMemo(() => {
     const namesSet = new Set<string>();
     (state.employees || []).forEach(e => {
       if (e.orgName) namesSet.add(e.orgName);
     });
     const sortedNames = Array.from(namesSet).sort();
     
     // Move player's current org to the top
     const playerOrg = state.playerProfile?.currentOrgName;
     if (playerOrg && namesSet.has(playerOrg)) {
         return [playerOrg, ...sortedNames.filter(n => n !== playerOrg)];
     }
     return sortedNames;
  }, [state.employees, state.playerProfile?.currentOrgName]);

  // Priority to player's current org name
  const defaultOrg = useMemo(() => {
      const playerOrg = state.playerProfile?.currentOrgName;
      if (playerOrg) return playerOrg;

      let regionName = "";
      if (state.regionAssignment && REGIONS[state.regionAssignment]) {
          regionName = REGIONS[state.regionAssignment].name;
      }
      const regionMatch = regionName ? orgNames.find(n => n.includes(regionName)) : null;
      return regionMatch || orgNames[0] || "";
  }, [state.regionAssignment, state.playerProfile?.currentOrgName, orgNames]);

  const [selectedOrgName, setSelectedOrgName] = useState<string>(defaultOrg);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSpecialization, setFilterSpecialization] = useState("Все");
  const [filterRank, setFilterRank] = useState("Все");

  const specializations = useMemo(() => ["Все", ...Object.values(Specialization)], []);
  const ranks = useMemo(() => ["Все", ...ADMIN_TIERS.map(t => t.name)], []);

  // When defaultOrg changes if it was empty initially
  React.useEffect(() => {
     if (!selectedOrgName && defaultOrg) {
         setSelectedOrgName(defaultOrg);
     }
  }, [defaultOrg, selectedOrgName]);

  const visibleEmployees = useMemo(() => {
      return (state.employees || []).filter(e => {
        const matchesOrg = e.orgName === selectedOrgName;
        const matchesSearch = e.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSpec = filterSpecialization === "Все" || e.specialization === filterSpecialization;
        const matchesRank = filterRank === "Все" || (ADMIN_TIERS.find(t => t.id === e.rank)?.name || e.rank) === filterRank;
        
        return matchesOrg && matchesSearch && matchesSpec && matchesRank;
      });
  }, [state.employees, selectedOrgName, searchTerm, filterSpecialization, filterRank]);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="ussr-card p-6">
          <h3 className="font-serif font-black uppercase text-xl mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
               <UserCheck className="text-[var(--color-ussr-red)]" /> Сотрудники
            </div>
            {orgNames.length > 0 && (
                <select 
                    value={selectedOrgName} 
                    onChange={e => setSelectedOrgName(e.target.value)}
                    className="text-xs p-1 border border-gray-300 rounded uppercase font-bold max-w-[200px]"
                >
                   {orgNames.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
            )}
          </h3>
          
          <div className="flex gap-2 mb-4">
              <input 
                type="text"
                placeholder="Поиск по ФИО..."
                className="text-xs p-2 border border-gray-300 rounded w-full"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              <select className="text-xs p-1 border border-gray-300 rounded" value={filterSpecialization} onChange={e => setFilterSpecialization(e.target.value)}>
                {specializations.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select className="text-xs p-1 border border-gray-300 rounded" value={filterRank} onChange={e => setFilterRank(e.target.value)}>
                {ranks.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
          </div>

          <div className="max-h-[300px] overflow-y-auto space-y-2">
            {visibleEmployees.length === 0 && <p className="text-sm opacity-50 italic">Нет сотрудников в выбранном аппарате...</p>}
            {visibleEmployees.map(e => (
              <div 
                key={e.id} 
                onClick={() => onSelectMember?.(e.id)}
                className="p-2 border bg-gray-50 text-[10px] space-y-1 hover:bg-red-50 transition-colors cursor-pointer group"
              >
                <div className="flex justify-between font-bold">
                    <span>{e.name} <span className="opacity-50 ml-1">[{e.faction}]</span></span>
                    <span className="text-right">{e.role}</span>
                 </div>
                 <div className="flex justify-between opacity-70">
                    <span className="text-[var(--color-ussr-red)] font-bold">Сфера: {e.specialization}</span>
                    <span className="font-bold text-red-900 uppercase tracking-tighter">Влияние: {e.influence?.toFixed(0)}</span>
                 </div>
                 <div className="flex justify-between opacity-70">
                    <span>Возраст: {e.age}</span>
                    <span>Ранг: {ADMIN_TIERS.find(t => t.id === e.rank)?.name || e.rank}</span>
                 </div>
                 <div className="flex gap-2 text-[9px] mt-1">
                    <span>Воен: {e.skills.military}</span>
                    <span>Интр: {e.skills.intrigue}</span>
                    <span>Дип: {e.skills.diplomacy}</span>
                    <span>Инд: {e.skills.industrial}</span>
                 </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6">
          <div className="ussr-card">
            <h3 className="font-serif font-black uppercase text-xl mb-4 flex items-center gap-2">
              <Phone className="text-[var(--color-ussr-red)]" /> Телефонное право
            </h3>
            <p className="text-sm opacity-70 mb-6 italic">Прямой звонок министру или куратору фракции в ЦК: бонус к плану, но рост риска коррупции.</p>
            <button 
              onClick={onTelephone}
              disabled={state.politicalCapital < 25}
              className={`ussr-button w-full flex items-center justify-center gap-2 font-bold ${state.politicalCapital < 25 ? 'opacity-50 grayscale' : 'bg-red-700 hover:bg-red-800'}`}
            >
              📞 ПОЗВОНИТЬ В ЦЕНТР (25 CP)
            </button>
          </div>
          <div className="ussr-card">
            <h3 className="font-serif font-black uppercase text-xl mb-4 flex items-center gap-2">
              <Landmark className="text-[var(--color-ussr-red)]" /> Пленум Обкома
            </h3>
            <div className="bg-blue-50 p-4 border-l-4 border-blue-600 mb-4">
               <p className="text-xs font-bold uppercase mb-1">Счетчик Пленума</p>
               <div className="flex gap-1">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                      <div key={i} className={`h-2 flex-1 border border-blue-200 ${i <= state.plenumMonthsCounter ? 'bg-blue-600' : 'bg-white'}`} />
                  ))}
               </div>
               <p className="text-xs opacity-60 mt-2">
                 {state.isRegionalPlenumOpen ? "ПЛЕНУМ СОЗВАН" : `До следующего созыва: ${6 - state.plenumMonthsCounter} месяца.`}
               </p>
            </div>
            <button 
              onClick={() => onResolvePlenum(Math.random() < (state.stability / 100))}
              disabled={!state.isRegionalPlenumOpen}
              className={`ussr-button w-full ${!state.isRegionalPlenumOpen ? 'opacity-50 grayscale cursor-not-allowed' : 'bg-blue-800'}`}
            >
              🏛 ПРОВЕСТИ ПЛЕНУМ
            </button>
          </div>
        </div>
      </div>

      <div className="ussr-card">
        <h3 className="font-serif font-black uppercase text-xl mb-6 flex items-center gap-2">
            <MessageSquare className="text-[var(--color-ussr-red)]" /> Жалобы и Петиции
        </h3>
        <div className="space-y-4">
            {state.petitions.length === 0 && <p className="text-sm opacity-50 italic">Нет активных жалоб...</p>}
            {state.petitions.map(p => (
              <div key={p.id} className="border border-gray-200 p-4 bg-gray-50 flex justify-between items-center shadow-sm">
                  <div>
                      <h4 className="font-bold flex items-center gap-2 text-gray-800"><AlertCircle className="w-4 h-4 text-orange-500" /> {p.source}</h4>
                      <p className="text-sm opacity-70 mt-1">{p.text}</p>
                  </div>
                  <div className="flex gap-2">
                      <button onClick={() => onResolvePetition(p.id, 'fulfill')} className="ussr-button text-[10px] py-1 px-3 bg-red-800 hover:bg-red-900">ИСПОЛНИТЬ</button>
                      <button onClick={() => onResolvePetition(p.id, 'ignore')} className="ussr-button text-[10px] py-1 px-3 bg-gray-600 hover:bg-gray-700">ИГНОРИРОВАТЬ</button>
                      <button onClick={() => onResolvePetition(p.id, 'reject')} className="ussr-button text-[10px] py-1 px-3 bg-black hover:bg-gray-900">ОТКАЗАТЬ</button>
                  </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
