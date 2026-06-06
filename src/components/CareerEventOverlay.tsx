import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Info, AlertTriangle, Star, ShieldAlert, Users, TrendingUp, Check } from "lucide-react";
import { CareerEvent } from "../types";

interface CareerEventOverlayProps {
  event: CareerEvent;
  onAcknowledge: (choiceIndex?: number) => void;
  currentPoliticalCapital: number;
}

export const CareerEventOverlay: React.FC<CareerEventOverlayProps> = ({ 
  event, 
  onAcknowledge,
  currentPoliticalCapital
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isAwaitingAcknowledge, setIsAwaitingAcknowledge] = useState(false);

  const handleChoice = (idx?: number) => {
    if (isAwaitingAcknowledge) return;
    
    setIsAwaitingAcknowledge(true);
    setSelectedIndex(idx !== undefined ? idx : null);
    
    // Brief delay for visual feedback
    setTimeout(() => {
      onAcknowledge(idx);
    }, 450);
  };

  const getIcon = () => {
    if (event.id.includes("HIST")) return <Star className="w-8 h-8 text-amber-500" />;
    if (event.id.includes("VACANCY")) return <Users className="w-8 h-8 text-blue-500" />;
    if (event.id.includes("SABOTAGE")) return <ShieldAlert className="w-8 h-8 text-red-500" />;
    if (event.id.includes("PURGE")) return <AlertTriangle className="w-8 h-8 text-red-600" />;
    return <Info className="w-8 h-8 text-gray-500" />;
  };

  const renderEffects = (effects: CareerEvent["effects"]) => {
    if (!effects) return null;
    return Object.entries(effects).map(([key, val]) => (
      <div key={key} className="flex justify-between items-center p-2 bg-gray-50 text-[10px] uppercase font-bold">
        <span>{key === 'score' ? 'Полит. Вес' : 
               key === 'reputation' ? 'Репутация' : 
               key === 'scandalRisk' ? 'Риск Скандала' :
               key === 'loyalty' ? 'Лояльность' :
               key === 'support' ? 'Поддержка' :
               key === 'stability' ? 'Стабильность' :
               key === 'budget' ? 'Бюджет' :
               key === 'politicalCapital' ? 'Полит-Капитал' : 
               key === 'ideology' ? 'Идеология' :
               key === 'security' ? 'Безопасность' :
               key === 'prestige' ? 'Престиж' : key}:</span>
        <span className={val! > 0 ? "text-green-600" : val! < 0 ? "text-red-600" : "text-gray-400"}>
          {val! > 0 ? `+${val}` : val === 0 ? "0" : val}
        </span>
      </div>
    ));
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-white shadow-2xl border-4 border-double border-[var(--color-ussr-red)] overflow-hidden"
      >
        <div className="bg-[var(--color-ussr-red)] p-4 flex items-center justify-between">
          <h2 className="text-white font-serif font-black uppercase tracking-tight text-lg leading-none">Чрезвычайное Уведомление</h2>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/60 font-black uppercase">ПК: {currentPoliticalCapital}</span>
            <div className="w-8 h-8 bg-white/20 rounded flex items-center justify-center">
               <AlertTriangle className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="flex gap-6 items-start">
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg shrink-0">
              {getIcon()}
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-serif font-black text-gray-900 leading-tight">{event.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed font-medium">
                {event.description}
              </p>
            </div>
          </div>

          {event.choices ? (
            <div className="space-y-3">
              {event.choices.map((choice, idx) => {
                const disabled = (choice.requires && (choice.requires.politicalCapital || 0) > currentPoliticalCapital) || isAwaitingAcknowledge;
                const isSelected = selectedIndex === idx;

                return (
                  <button 
                    key={idx}
                    disabled={disabled}
                    onClick={() => handleChoice(idx)}
                    className={`w-full group text-left transition-all border-2 rounded relative overflow-hidden ${
                      isSelected ? 'border-green-500 bg-green-50 scale-[1.01] shadow-md' :
                      disabled && !isAwaitingAcknowledge ? 'opacity-40 grayscale cursor-not-allowed border-gray-100 bg-gray-50' : 
                      isAwaitingAcknowledge ? 'opacity-70 cursor-wait border-gray-200' :
                      'border-gray-200 hover:border-[var(--color-ussr-red)] hover:bg-red-50'
                    }`}
                  >
                    {isSelected && (
                      <motion.div 
                        initial={{ x: -100 }}
                        animate={{ x: 0 }}
                        className="absolute top-0 right-0 p-2 text-green-600"
                      >
                        <Check className="w-6 h-6" />
                      </motion.div>
                    )}
                    <div className="p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <span className={`font-black uppercase tracking-tight text-sm transition-colors ${isSelected ? 'text-green-900' : 'text-gray-900'}`}>{choice.text}</span>
                        {choice.requires && !isSelected && (
                          <span className="text-[10px] font-black uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Нужно ПК: {choice.requires.politicalCapital}</span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        {renderEffects(choice.effects)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="pt-4 border-t border-gray-100">
                <div className="text-[10px] font-black uppercase opacity-40 mb-3 tracking-widest">Последствия Директивы:</div>
                <div className="grid grid-cols-2 gap-2">
                  {renderEffects(event.effects)}
                </div>
              </div>

              <button 
                onClick={() => handleChoice()}
                disabled={isAwaitingAcknowledge}
                className={`w-full py-4 text-white font-black uppercase tracking-widest transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2 ${
                  isAwaitingAcknowledge ? 'bg-green-600 cursor-wait' : 'bg-black hover:bg-gray-800'
                }`}
              >
                {isAwaitingAcknowledge ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Принято</span>
                  </>
                ) : (
                  <span>Принять к исполнению</span>
                )}
              </button>
            </>
          )}

          {event.historicalContext && (
            <div className="p-4 bg-amber-50 border-l-4 border-amber-400">
              <div className="flex gap-2 items-center mb-1">
                <Info className="w-3 h-3 text-amber-700" />
                <span className="text-[10px] font-black uppercase text-amber-800">Историческая Справка</span>
              </div>
              <p className="text-[10px] text-amber-900/70 italic leading-snug">
                {event.historicalContext}
              </p>
            </div>
          )}
        </div>
        
        <div className="h-2 bg-gradient-to-r from-red-800 via-red-600 to-red-800" />
      </motion.div>
    </div>
  );
};
