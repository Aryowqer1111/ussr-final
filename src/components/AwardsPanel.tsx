import React from 'react';
import { PlayerAward } from '../types';
import { Award, Calendar, Landmark, ShieldAlert } from 'lucide-react';

interface AwardsPanelProps {
  awards: PlayerAward[];
}

export function AwardsPanel({ awards }: AwardsPanelProps) {
  const allPossibleAwards = [
    {
      id: "medal_labor_valour",
      title: "Медаль «За трудовую доблесть»",
      emoji: "🎖️",
      description: "За самоотверженный творческий труд, перевыполнение норм и планов, повышение производительности труда.",
      flavorText: "«Труд в СССР есть дело чести, дело славы, дело доблести и геройства!»",
      requirement: "Бюджет региона >= 300 000 руб. и высокая Стабильность (>= 85%)"
    },
    {
      id: "order_friendship",
      title: "Орден Дружбы Народов",
      emoji: "🤝",
      description: "За заслуги в укреплении межнационального и экономического содружества социалистических республик.",
      flavorText: "«Взаимная координация и плановый обмен способствуют сплочению советских людей.»",
      requirement: "Успешное выполнение как минимум 5 бартерных сделок по снабжению"
    },
    {
      id: "order_badge_honor",
      title: "Орден «Знак Почета»",
      emoji: "🎖️",
      description: "За высокие показатели в производстве, научно-исследовательской и общественно-культурной деятельности.",
      flavorText: "«Ударными темпами двигайте вперед плановое снабжение и партийную работу!»",
      requirement: "Поддержка населения >= 90% и высокая Репутация аппарата (>= 85%)"
    },
    {
      id: "order_labor",
      title: "Орден Трудового Красного Знамени",
      emoji: "🚩",
      description: "За большие трудовые заслуги перед Советским государством и обществом в области промышленности и строительства.",
      flavorText: "«Славный рабочий класс и крестьянство выполняют великие планы партии вопреки любым трудностям.»",
      requirement: "Стабильность >= 92% и выполнение квартального плана >= 110%"
    },
    {
      id: "order_lenin",
      title: "Орден Ленина",
      emoji: "🏅",
      description: "Высшая государственная награда Союза ССР за исключительные достижения в руководстве, планировании и народном строительстве.",
      flavorText: "«Ленин — жил, Ленин — жив, Ленин — будет жить!»",
      requirement: "Выполнение Пятилетки на 110%+ и набор Политического Веса >= 4500"
    },
    {
      id: "hero_labor",
      title: "Золотая Звезда «Герой Социалистического Труда»",
      emoji: "⭐",
      description: "Высшая степень отличия за исключительные трудовые заслуги, выразившиеся в новаторстве и перевыполнении планов.",
      flavorText: "«Героям Социалистического Труда — слава и всенародный почет в веках!»",
      requirement: "Прорывное перевыполнение плана (>= 125%) и набор Политического Веса >= 7000"
    }
  ];

  return (
    <div className="ussr-card space-y-4 relative overflow-hidden bg-neutral-50/50 border border-red-200/50">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-600 rounded-full opacity-5 pointer-events-none" />
      <div className="flex justify-between items-center border-b border-red-700/20 pb-2">
        <h3 className="font-serif font-black text-sm uppercase text-red-800 tracking-wide flex items-center gap-2">
          <Award className="w-5 h-5 text-red-700 animate-pulse" /> Наградной отдел Верховного Совета СССР
        </h3>
        <span className="font-mono text-xs font-bold text-red-700 px-2 py-0.5 bg-red-100 rounded">
          {awards.length} из 6 орденов
        </span>
      </div>

      {awards.length === 0 ? (
        <div className="p-6 text-center border-2 border-dashed border-gray-300 bg-white space-y-3">
          <ShieldAlert className="w-10 h-10 text-gray-400 mx-auto" />
          <p className="text-xs uppercase font-bold text-gray-500">Государственных наград не вручено</p>
          <p className="text-[10px] text-gray-600 max-w-md mx-auto leading-relaxed">
            Показывайте выдающиеся результаты при управлении регионом, перевыполняйте квартальные нормы, расширяйте бартерное снабжение и сохраняйте стабильность на вверенной вам территории, чтобы быть удостоенным великих наград Союза ССР.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {awards.map((award) => (
            <div
              key={award.id}
              className="relative p-4 bg-white border border-yellow-700/30 rounded shadow-sm hover:shadow transition-all group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-yellow-500/5 to-transparent rounded-bl pointer-events-none" />
              <div className="flex items-start gap-3">
                <div className="text-3xl bg-amber-50 rounded p-1.5 border border-amber-200 shadow-inner select-none transition-transform group-hover:scale-110 duration-200">
                  {award.emoji}
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-black text-xs text-red-900 group-hover:text-red-700 transition-colors uppercase leading-tight">
                    {award.title}
                  </h4>
                  <p className="text-[9px] font-medium text-gray-600 leading-relaxed">
                    {award.description}
                  </p>
                </div>
              </div>

              {/* Flavor Quote */}
              <div className="mt-3 p-2 bg-neutral-50 border-l-2 border-yellow-600 rounded-r text-[9px] italic text-neutral-600">
                {award.flavorText}
              </div>

              {/* Metadata & Perks */}
              <div className="mt-3 flex justify-between items-center pt-2 border-t border-gray-100 text-[8px] uppercase tracking-wider">
                <span className="font-mono flex items-center gap-1 text-gray-500">
                  <Calendar className="w-3 h-3 text-red-700/60" /> нед {award.awardedAtWeek}, {award.awardedAtMonth}/{award.awardedAtYear} гг.
                </span>
                <span className="font-bold text-[#b45309] bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/50">
                  {award.bonusText}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Available Awards list / locked preview */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
          <Landmark className="w-3.5 h-3.5 text-neutral-400" /> Справочник государственных наград (Условия вручения)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {allPossibleAwards.map((item) => {
            const isEarned = awards.some(a => a.id === item.id);
            return (
              <div
                key={item.id}
                className={`p-2 border rounded text-[9px] flex flex-col justify-between transition-colors ${
                  isEarned
                    ? 'bg-green-50/70 border-green-300 text-green-900'
                    : 'bg-gray-100/50 border-gray-200 text-gray-500 opacity-60 hover:opacity-80'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <span>{item.emoji}</span>
                  <span className="truncate max-w-[120px]">{item.title}</span>
                </div>
                <p className="text-[8px] opacity-80 leading-normal line-clamp-2">
                  {isEarned ? "🏅 Награда вручена" : `Требование: ${item.requirement}`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
