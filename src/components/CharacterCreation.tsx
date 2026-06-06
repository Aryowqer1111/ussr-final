import React, { useState } from "react";
import { Faction, Archetype, AdminRankId, Specialization, PartyRankId } from "../types";
import { ETHNICITIES, REGIONS, ADMIN_TIERS } from "../constants";
import { generateRealisticName } from "../nameGenerator";

interface CharacterCreationProps {
  onCreate: (profile: any, regionId: string, specialization: Specialization, skills: any) => void;
}

export const CharacterCreation: React.FC<CharacterCreationProps> = ({ onCreate }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    patronymic: "",
    ethnicity: "russian",
    age: 35,
    faction: Faction.IDEOLOGISTS,
    archetype: Archetype.GENERALIST,
    specialization: Specialization.AGRI,
    region: "rsfsr_msk",
    skills: { military: 6, intrigue: 6, diplomacy: 6, industrial: 7 }
  });

  const generateName = () => {
    const full = generateRealisticName(formData.ethnicity);
    const [last, first, pat] = full.split(" ");
    setFormData(prev => ({ ...prev, lastName: last, firstName: first, patronymic: pat }));
  };

  const availableRegions = React.useMemo(() => {
    const all = Object.values(REGIONS);
    const capitals = [
      "ua_kiev", "by_minsk", "uz_tashkent", "kz_alma", "ge_tbilisi", 
      "az_baku", "lt_vilnius", "md_kishinev", "lv_riga", "kg_frunze", 
      "tj_dushanbe", "am_yerevan", "tm_ashgabat", "ee_tallinn"
    ];

    if (formData.initialAdminRole === AdminRankId.CLERK_REPUBLIC) {
      return all.filter(r => capitals.includes(r.id));
    }
    if (formData.initialAdminRole === AdminRankId.CLERK_CENTRAL) {
      return all.filter(r => capitals.includes(r.id) || r.id === "rsfsr_msk");
    }
    return all;
  }, [formData.initialAdminRole]);

  React.useEffect(() => {
     if (!availableRegions.map(r => r.id).includes(formData.region)) {
        setFormData(prev => ({ ...prev, region: availableRegions[0]?.id || "rsfsr_msk" }));
     }
  }, [availableRegions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName) return;

    const selectedRegion = REGIONS[formData.region as keyof typeof REGIONS] || availableRegions[0] || Object.values(REGIONS)[0];

    onCreate({
      id: `PLAYER_${Math.floor(Math.random() * 900) + 100}`,
      name: `${formData.lastName} ${formData.firstName} ${formData.patronymic}`,
      ethnicity: formData.ethnicity,
      age: formData.age,
      faction: formData.faction,
      archetype: formData.archetype,
      specialization: formData.specialization,
      promotionProgress: 0,
    }, selectedRegion.id, formData.specialization, formData.skills);
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <div className="ussr-card relative">
        <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none select-none rotate-12">
          <div className="border-4 border-[var(--color-ussr-red)] p-2 text-3xl font-black text-[var(--color-ussr-red)] uppercase tracking-tighter">
            Секретно
          </div>
        </div>

        <div className="flex justify-between items-end mb-8 border-b-2 border-double border-[var(--color-soviet-grey)] pb-4">
          <div>
            <h1 className="text-3xl font-serif font-black text-[var(--color-ussr-red)] mb-1 uppercase tracking-tighter">
              Личное Дело №{Math.floor(Math.random() * 9000) + 1000}
            </h1>
            <p className="opacity-70 font-mono text-[10px] uppercase tracking-widest font-bold">
              Центральный Комитет КПСС • Учёт Кадров
            </p>
          </div>
          <button 
            type="button" 
            onClick={generateName}
            className="text-[10px] font-black uppercase text-[var(--color-ussr-red)] hover:underline opacity-60 hover:opacity-100 transition-opacity"
          >
            [ Автозаполнение ]
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase mb-1">Фамилия</label>
              <input 
                className="ussr-input" 
                value={formData.lastName} 
                onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Иванов" 
              />
            </div>
            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase mb-1">Имя</label>
              <input 
                className="ussr-input" 
                value={formData.firstName} 
                onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="Иван" 
              />
            </div>
          </div>
          
          <div className="flex flex-col">
            <label className="text-xs font-bold uppercase mb-1">Отчество</label>
            <input 
              className="ussr-input" 
              value={formData.patronymic} 
              onChange={e => setFormData({ ...formData, patronymic: e.target.value })}
              placeholder="Иванович" 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase mb-1">Национальность</label>
              <select 
                className="ussr-input" 
                value={formData.ethnicity}
                onChange={e => setFormData({ ...formData, ethnicity: e.target.value })}
              >
                {ETHNICITIES.map(eth => (
                  <option key={eth.id} value={eth.id}>{eth.name}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase mb-1">Возраст</label>
              <input 
                type="number" 
                className="ussr-input" 
                value={formData.age}
                onChange={e => setFormData({ ...formData, age: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase mb-1">Фракция</label>
              <select 
                className="ussr-input" 
                value={formData.faction}
                onChange={e => setFormData({ ...formData, faction: e.target.value as Faction })}
              >
                {Object.values(Faction).map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase mb-1">Архетип</label>
              <select 
                className="ussr-input" 
                value={formData.archetype}
                onChange={e => setFormData({ ...formData, archetype: e.target.value as Archetype })}
              >
                {Object.values(Archetype).map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex flex-col">
            <label className="text-xs font-bold uppercase mb-1">Сфера деятельности</label>
            <select 
              className="ussr-input" 
              value={formData.specialization}
              onChange={e => setFormData({ ...formData, specialization: e.target.value as Specialization })}
            >
              {Object.values(Specialization).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
               <label className="text-xs font-bold uppercase">Навыки (25 очков)</label>
               {Object.entries(formData.skills).map(([key, val]) => (
                  <div key={key} className="flex gap-2 items-center">
                    <span className="w-16 text-[8px] uppercase font-bold">{key}</span>
                    <input type="number" className="ussr-input w-12" value={val} onChange={e => {
                      const newSkills = {...formData.skills, [key]: parseInt(e.target.value) || 0};
                      const total = (Object.values(newSkills) as number[]).reduce((a, b) => a + b, 0);
                      if(total <= 25) setFormData({...formData, skills: newSkills});
                    }}/>
                  </div>
               ))}
               <button type="button" className="text-[9px] uppercase font-bold underline" onClick={() => {
                 setFormData({...formData, skills: { military: 5, intrigue: 5, diplomacy: 5, industrial: 10 }});
               }}>Сброс</button>
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase mb-1">Регион назначения</label>
              <select 
                className="ussr-input" 
                value={formData.region}
                onChange={e => setFormData({ ...formData, region: e.target.value })}
              >
                {availableRegions.map(r => (
                  <option key={r.id} value={r.id}>{r.name} ({r.parentRepublic.toUpperCase()})</option>
                ))}
              </select>
              <p className="text-[10px] mt-1 opacity-60 italic">
                Ресурсы: {REGIONS[formData.region as keyof typeof REGIONS]?.resources.join(", ") || "..."}
              </p>
            </div>
          </div>

          <button type="submit" className="ussr-button w-full mt-4 flex items-center justify-center gap-3 py-4 group">
            <span className="text-xl">☭</span>
            <span>Вступить в Партию</span>
            <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
          </button>
        </form>
      </div>
    </div>
  );
};
