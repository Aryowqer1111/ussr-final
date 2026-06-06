import React from "react";
import { CCMember, Employee, Faction } from "../types";
import { X, User, Shield, Briefcase, Activity, Target, Zap, Heart } from "lucide-react";

interface MemberDossierProps {
  member: CCMember | Employee;
  onClose: () => void;
}

export const MemberDossier: React.FC<MemberDossierProps> = ({ member, onClose }) => {
  const isCC = (m: any): m is CCMember => "partyPosition" in m;

  const renderSkill = (label: string, value: number, icon: React.ReactNode) => (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center text-[10px] uppercase font-bold opacity-60">
        <span className="flex items-center gap-1">{icon} {label}</span>
        <span>{value} / 10</span>
      </div>
      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full bg-red-600" style={{ width: `${value * 10}%` }} />
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="ussr-card bg-[#f8f6f2] max-w-2xl w-full border-4 border-double border-gray-400 shadow-2xl relative overflow-hidden">
        {/* Soviet Header */}
        <div className="absolute top-0 left-0 right-0 h-12 bg-red-900 flex items-center justify-between px-6">
          <span className="text-white font-serif font-black tracking-widest text-sm uppercase">Личное дело № {member.id.substring(0, 8)}...</span>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="pt-16 p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Column: Photo & Base Info */}
            <div className="col-span-1 flex flex-col items-center">
              <div className="w-full aspect-[3/4] bg-gray-300 border-2 border-gray-400 p-1 mb-4">
                 <div className="w-full h-full bg-gray-200 flex items-center justify-center grayscale opacity-80 border border-gray-300">
                    <User className="w-20 h-20 text-gray-400" />
                 </div>
              </div>
              <div className="w-full space-y-2">
                <div className="text-center">
                  <h3 className="font-serif font-black text-xl leading-tight">{member.name}</h3>
                  <p className="text-[10px] font-bold uppercase opacity-50">{member.ethnicity}, {member.age} ЛЕТ</p>
                </div>
                <div className="pt-4 border-t border-gray-200">
                   <div className="flex flex-col gap-3">
                      <div>
                        <p className="text-[9px] font-black uppercase opacity-40">Партийная фракция</p>
                        <p className="text-xs font-bold text-red-900">{isCC(member) ? member.faction : (member as any).faction || Faction.IDEOLOGISTS}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase opacity-40">Влияние (Ресурс)</p>
                        <p className="text-xs font-mono font-bold text-blue-900">{member.influence?.toFixed(0)}</p>
                      </div>
                   </div>
                </div>
              </div>
            </div>

            {/* Right Column: Detailed Stats */}
            <div className="col-span-2 space-y-6">
              <div>
                <h4 className="text-xs font-black uppercase border-b-2 border-red-900 mb-3 flex items-center gap-2">
                  <Shield className="w-3 h-3" /> Служебное положение
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[9px] font-black uppercase opacity-40">Должность в ЦК</p>
                    <p className="text-[11px] font-bold leading-tight">{isCC(member) ? member.partyPosition : "Рядовой член КПСС"}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase opacity-40">Адм. Должность</p>
                    <p className="text-[11px] font-bold leading-tight">{isCC(member) ? member.adminPosition : (member as any).role || "Спец. сотрудник"}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase opacity-40">Организация</p>
                    <p className="text-[11px] font-bold leading-tight">{isCC(member) ? "Центральный Аппарат" : (member as any).orgName || "Обком"}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase opacity-40">Регион кураторства</p>
                    <p className="text-[11px] font-bold leading-tight">{member.regionName}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase border-b-2 border-gray-400 mb-3 flex items-center gap-2">
                  <Target className="w-3 h-3" /> Профессиональные навыки
                </h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {renderSkill("Военное дело", member.skills.military, <Shield className="w-3 h-3" />)}
                  {renderSkill("Интриги", member.skills.intrigue, <Activity className="w-3 h-3" />)}
                  {renderSkill("Дипломатия", member.skills.diplomacy, <Target className="w-3 h-3" />)}
                  {renderSkill("Хозяйство", member.skills.industrial, <Zap className="w-3 h-3" />)}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase border-b-2 border-gray-400 mb-3 flex items-center gap-2">
                  <Heart className="w-3 h-3" /> Политический профиль
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div className="space-y-3">
                      <div className="flex flex-col gap-1">
                         <div className="flex justify-between text-[10px] items-baseline">
                            <span className="font-bold opacity-50 uppercase">Лояльность Генсеку</span>
                            <span className="font-mono font-bold text-blue-800">{isCC(member) ? (member as any).loyalty || 50 : 50}%</span>
                         </div>
                         <div className="h-1 bg-gray-200">
                            <div className="h-full bg-blue-600" style={{ width: `${isCC(member) ? (member as any).loyalty || 50 : 50}%` }} />
                         </div>
                      </div>
                      <div className="flex flex-col gap-1">
                         <div className="flex justify-between text-[10px] items-baseline">
                            <span className="font-bold opacity-50 uppercase">Амбиции</span>
                            <span className="font-mono font-bold text-red-800">{isCC(member) ? (member as any).ambition || 50 : 50}%</span>
                         </div>
                         <div className="h-1 bg-gray-200">
                            <div className="h-full bg-red-600" style={{ width: `${isCC(member) ? (member as any).ambition || 50 : 50}%` }} />
                         </div>
                      </div>
                      <div className="flex flex-col gap-1">
                         <div className="flex justify-between text-[10px] items-baseline">
                            <span className="font-bold opacity-50 uppercase">Идеологическая стойкость</span>
                            <span className="font-mono font-bold text-green-800">{isCC(member) ? (member as any).ideology || 50 : (member as any).views?.political || 50}%</span>
                         </div>
                         <div className="h-1 bg-gray-200">
                            <div className="h-full bg-green-600" style={{ width: `${isCC(member) ? (member as any).ideology || 50 : (member as any).views?.political || 50}%` }} />
                         </div>
                      </div>
                   </div>

                   {/* Four state policy scales */}
                   <div className="space-y-2 pt-1 border-t sm:border-t-0 sm:border-l sm:pl-4 border-gray-200">
                     {(() => {
                        const views = (() => {
                          if (member.views) return member.views;
                          // Fallback based on faction for worldbuilding
                          const faction = (member as any).faction || "ideologists";
                          if (faction === "reformers") {
                            return { political: 40, economic: 50, social: 30, cultural: 60 };
                          } else if (faction === "hardliners") {
                            return { political: -70, economic: -60, social: -10, cultural: -80 };
                          } else {
                            return { political: -20, economic: -35, social: 70, cultural: -15 };
                          }
                        })();

                        const scales = [
                          { key: "political", label: "Власть", left: "Авторитар.", right: "Демократ." },
                          { key: "economic", label: "Хозяйство", left: "Госплан", right: "Рынок" },
                          { key: "social", label: "Общество", left: "Номенклат.", right: "Равенство" },
                          { key: "cultural", label: "Культура", left: "Цензура", right: "Оттепель" }
                        ];

                        return scales.map(s => {
                          const val = (views as any)[s.key] ?? 0;
                          return (
                            <div key={s.key} className="space-y-0.5">
                              <div className="flex justify-between text-[9px] items-baseline font-black uppercase text-gray-700">
                                 <span>{s.label}</span>
                                 <span className="font-mono font-bold text-red-900">{val >= 0 ? `+${val.toFixed(0)}` : val.toFixed(0)}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-[8px] text-gray-500">
                                 <span className="w-11 text-right truncate opacity-80">{s.left}</span>
                                 <div className="flex-1 h-1.5 bg-gray-200 rounded-sm relative border border-gray-300">
                                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gray-400 opacity-50" />
                                    <div 
                                       className="absolute w-1.5 h-2 bg-red-700 border border-white rounded-sm -translate-x-1/2 -top-[2px]" 
                                       style={{ left: `${((val + 100) / 200) * 100}%` }}
                                    />
                                 </div>
                                 <span className="w-11 truncate text-left opacity-80">{s.right}</span>
                              </div>
                            </div>
                          );
                        });
                     })()}
                   </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-dashed border-gray-300">
            <p className="text-[9px] uppercase font-bold opacity-30 text-center tracking-[0.2em]">
              Строго секретно • Экземпляр №1 • Учетный отдел ЦК КПСС
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
