import React from 'react';
import { GameState } from '../types';
import { motion } from 'framer-motion';

export const ConsumptionPanel: React.FC<{ state: GameState }> = ({ state }) => {
  const consumption = state.consumption || {
    populationDeficit: { food: 0, consumer: 0, energy: 0 },
    enterpriseDeficit: { energy: 0, minerals: 0, populationEffects: { migration: 0, localProtests: false, massUnrest: false } },
    norms: { popFood: 0, popConsumer: 0, popEnergy: 0, indEnergy: 0, indMinerals: 0 }
  };
  const { populationDeficit, enterpriseDeficit, norms } = consumption;
  const safeNorms = norms || { popFood: 0, popConsumer: 0, popEnergy: 0, indEnergy: 0, indMinerals: 0 };

  const getColor = (def: number) => {
    if (def === 0) return 'text-green-600';
    if (def <= 30) return 'text-yellow-600';
    return 'text-red-500';
  };

  const getStatus = (def: number) => {
    if (def === 0) return "Обеспечено";
    if (def <= 10) return "Легкая нехватка";
    if (def <= 30) return "Дефицит";
    return "Критическая нехватка";
  };

  const getHint = (resource: string, deficit: number) => {
    if (deficit === 0) return "Поставки в норме. Стабильность растет.";
    switch(resource) {
      case 'food': return "Критично: увеличивайте число колхозов или закупайте зерно в капстранах (раздел Ресурсы).";
      case 'consumer': return "Дефицит промтоваров: стройте заводы легкой промышленности и химкомбинаты в районах.";
      case 'energy': return "Энергокризис: необходимы новые ТЭС, ГЭС или АЭС. Проверьте баланс в региональной вкладке.";
      case 'minerals': return "Сырьевой голод: расширяйте добычу ископаемых в спец. районах (Сибирь, Кузбасс).";
      default: return "";
    }
  };

  // Helper to show Union (Regional) values
  // Assuming regional share is roughly 10% of union for visualization
  const formatNorm = (val: number) => `${val.toFixed(0)} (${(val * 0.1).toFixed(0)})`;

  return (
    <div className="bg-white/80 p-4 rounded border-2 border-[var(--color-ussr-red)] shadow-lg space-y-4 font-serif text-sm">
      <h3 className="text-xl font-bold uppercase text-[var(--color-ussr-red)] text-center border-b-2 border-dashed pb-2">
        Сводка ГОССНАБа: Потребление ресурсов
      </h3>
      
      <div className="grid grid-cols-2 gap-4">
        {/* Population */}
        <div className="space-y-2 border border-gray-300 p-2 rounded">
          <h4 className="font-bold border-b border-gray-300 pb-1 flex justify-between">
            <span>Снабжение Населения</span>
            <span className="text-[10px] text-gray-500">Союз (Регион)</span>
          </h4>
          <ul className="space-y-2">
            <li className="flex flex-col">
              <div className="flex justify-between">
                <span>Продовольствие:</span>
                <span className={`font-bold ${getColor(populationDeficit.food)}`}>{populationDeficit.food.toFixed(1)}%</span>
              </div>
              <div className="text-[10px] text-gray-600 italic">Цель: {formatNorm(safeNorms.popFood)} ед/мес. {getHint('food', populationDeficit.food)}</div>
            </li>
            <li className="flex flex-col">
              <div className="flex justify-between">
                <span>Промтовары:</span>
                <span className={`font-bold ${getColor(populationDeficit.consumer)}`}>{populationDeficit.consumer.toFixed(1)}%</span>
              </div>
              <div className="text-[10px] text-gray-600 italic">Цель: {formatNorm(safeNorms.popConsumer)} ед/мес. {getHint('consumer', populationDeficit.consumer)}</div>
            </li>
            <li className="flex flex-col">
              <div className="flex justify-between">
                <span>ЖКХ (Энергия):</span>
                <span className={`font-bold ${getColor(populationDeficit.energy)}`}>{populationDeficit.energy.toFixed(1)}%</span>
              </div>
              <div className="text-[10px] text-gray-600 italic">Цель: {formatNorm(safeNorms.popEnergy)} ед/мес. {getHint('energy', populationDeficit.energy)}</div>
            </li>
          </ul>
        </div>

        {/* Enterprise */}
        <div className="space-y-2 border border-gray-300 p-2 rounded">
          <h4 className="font-bold border-b border-gray-300 pb-1 flex justify-between">
            <span>Фонды Предприятий</span>
            <span className="text-[10px] text-gray-500">Союз (Регион)</span>
          </h4>
          <ul className="space-y-2">
            <li className="flex flex-col">
              <div className="flex justify-between">
                <span>Энергоснабжение:</span>
                <span className={`font-bold ${getColor(enterpriseDeficit.energy)}`}>{enterpriseDeficit.energy.toFixed(1)}%</span>
              </div>
              <div className="text-[10px] text-gray-600 italic">Цель: {formatNorm(safeNorms.indEnergy)} ед/мес. {getHint('energy', enterpriseDeficit.energy)}</div>
            </li>
            <li className="flex flex-col">
              <div className="flex justify-between">
                <span>Сырье (Минералы):</span>
                <span className={`font-bold ${getColor(enterpriseDeficit.minerals)}`}>{enterpriseDeficit.minerals.toFixed(1)}%</span>
              </div>
              <div className="text-[10px] text-gray-600 italic">Цель: {formatNorm(safeNorms.indMinerals)} ед/мес. {getHint('minerals', enterpriseDeficit.minerals)}</div>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-gray-100 p-2 text-xs italic space-y-1 border-l-2 border-gray-400">
        <p>Отток молодежи: {enterpriseDeficit.populationEffects.migration}</p>
        <p>Локальные забастовки: {enterpriseDeficit.populationEffects.localProtests ? <span className="text-red-500">Зафиксировано</span> : <span className="text-green-600">Нет</span>}</p>
        <p>Массовые волнения: {enterpriseDeficit.populationEffects.massUnrest ? <span className="text-red-600 font-bold">Угроза строю!</span> : <span className="text-green-600">Контролируемо</span>}</p>
      </div>

      <p className="text-[10px] text-gray-500 text-center uppercase tracking-wider">
        Показатели обновляются Госпланом ежемесячно
      </p>
    </div>
  );
};
