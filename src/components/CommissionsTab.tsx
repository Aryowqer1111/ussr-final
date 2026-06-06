import React from "react";
import { CCMember, Faction } from "../types";
import { COMMITTEES } from "../constants";
import { Users, Briefcase } from "lucide-react";

interface CommissionsTabProps {
  assignments: Record<string, string[]>;
  members: CCMember[];
}

export const CommissionsTab: React.FC<CommissionsTabProps> = ({ assignments, members }) => {
  return (
    <div className="max-w-6xl space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {COMMITTEES.map(comm => {
          const assignedIds = assignments[comm.id] || [];
          const committeeMembers = assignedIds
            .map(id => members.find(m => m.id === id))
            .filter((m): m is CCMember => !!m);
          
          const factionCount = committeeMembers.filter(m => m.faction === comm.assignedFaction).length;
          const factionHealth = (factionCount / 5) * 100;

          return (
            <div key={comm.id} className="ussr-card bg-white p-0 overflow-hidden flex flex-col">
              <div className="p-4 bg-gray-50 border-b flex justify-between items-start">
                <div>
                  <h3 className="font-serif font-black uppercase text-lg leading-tight">{comm.name}</h3>
                  <p className="text-[10px] opacity-60 mt-1 uppercase font-bold tracking-widest">{comm.description}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase opacity-50 block">Ведомственная фракция</span>
                  <span className="text-xs font-bold text-[var(--color-ussr-red)]">{comm.assignedFaction}</span>
                </div>
              </div>

              <div className="p-4 flex-1">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                      <span>Фракционный контроль</span>
                      <span className={factionHealth >= 50 ? 'text-green-600' : 'text-red-600'}>{factionHealth}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-200">
                      <div 
                        className={`h-full ${factionHealth >= 50 ? 'bg-green-600' : 'bg-red-600'}`} 
                        style={{ width: `${factionHealth}%` }} 
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase opacity-50 block">Всего членов</span>
                    <span className="font-mono font-bold text-lg">{committeeMembers.length} / 5</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {committeeMembers.map(m => (
                    <div key={m.id} className="flex items-center justify-between p-2 border border-gray-100 bg-gray-50/50 text-xs hover:bg-red-50 transition-colors">
                      <div className="flex items-center gap-2">
                        <Users className="w-3 h-3 opacity-30" />
                        <div className="flex flex-col">
                          <span className="font-bold">{m.name}</span>
                          <span className="text-[9px] opacity-50 italic -mt-0.5">{m.position}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] px-1.5 py-0.5 border rounded ${m.faction === comm.assignedFaction ? 'bg-red-100 border-red-200 text-red-800' : 'bg-gray-100 border-gray-200 opacity-60'}`}>
                          {m.faction}
                        </span>
                        <div className="w-12 h-1 bg-gray-200">
                          <div className="h-full bg-blue-600" style={{ width: `${m.loyalty}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                  {Array.from({ length: 5 - committeeMembers.length }).map((_, i) => (
                    <div key={`empty-${i}`} className="p-2 border border-dashed border-gray-200 text-[10px] text-gray-400 text-center uppercase font-bold">
                       Вакансия открыта
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-2 bg-gray-100 border-t flex justify-end gap-2">
                 <button className="text-[10px] font-bold uppercase px-2 py-1 bg-white border border-gray-300 opacity-50 cursor-not-allowed">
                    Назначить кадр
                 </button>
                 <button className="text-[10px] font-bold uppercase px-2 py-1 bg-white border border-gray-300 opacity-50 cursor-not-allowed">
                    Лоббировать
                 </button>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="bg-amber-50 border border-amber-200 p-4 rounded flex gap-4 items-start">
        <div className="bg-amber-600 text-white p-2 text-xl font-bold">!</div>
        <div className="text-xs text-amber-900 leading-relaxed">
          <h4 className="font-bold uppercase mb-1">Правила работы в Комиссиях</h4>
          <p>• Один член ЦК не может состоять более чем в 2-х комиссиях одновременно.</p>
          <p>• Эффективность комиссии зависит от лояльности и навыков её членов.</p>
          <p>• Не менее 50% членов комиссии должны принадлежать к профильной фракции для обеспечения партийного контроля.</p>
          <p>• При нарушении лимитов или контроля комиссия теряет легитимность и бонусы.</p>
        </div>
      </div>
    </div>
  );
};
