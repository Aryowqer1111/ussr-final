import React from "react";
import { GameState } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface NegotiationModalProps {
  state: GameState;
  onResolve: (offerId: string | null) => void;
}

export const NegotiationModal: React.FC<NegotiationModalProps> = ({ state, onResolve }) => {
  const negotiation = state.activeNegotiation;
  if (!negotiation || !negotiation.isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="ussr-card max-w-lg w-full bg-slate-100 border-4 border-slate-400"
        >
          <div className="border-b-2 border-slate-400 pb-4 mb-6">
            <h2 className="text-2xl font-serif font-black uppercase text-slate-800 flex items-center gap-3">
              🤝 Переговоры с вышестоящим органом
            </h2>
            <p className="text-[10px] font-mono mt-1 opacity-70 uppercase tracking-widest">
              Спецсвязь • Линия «ВЧ» • Запрос ресурсов
            </p>
          </div>

          <div className="bg-white p-4 border-2 border-slate-300 rounded mb-6 italic text-sm text-slate-700">
            «Товарищ {state.playerProfile?.name}, Центр получил ваш запрос на 
            <span className="font-bold text-blue-900 mx-1">{negotiation.amount} {negotiation.resourceType}</span>. 
            Мы готовы рассмотреть выделение фондов, но Партия ждет от вас встречных шагов. 
            Каковы ваши предложения?»
          </div>

          <div className="space-y-3">
            {negotiation.offers.map((offer) => {
              const canAffordCap = !offer.cost.politicalCapital || state.politicalCapital >= offer.cost.politicalCapital;
              const canAffordRep = !offer.cost.reputation || (state.playerProfile?.reputation || 0) >= offer.cost.reputation;
              const canAfford = canAffordCap && canAffordRep;

              return (
                <button
                  key={offer.id}
                  disabled={!canAfford}
                  onClick={() => onResolve(offer.id)}
                  className={`w-full p-4 border-2 text-left transition-all flex justify-between items-center group
                    ${canAfford 
                      ? 'border-slate-400 hover:border-red-600 hover:bg-slate-50' 
                      : 'border-slate-200 opacity-50 cursor-not-allowed'
                    }`}
                >
                  <div>
                    <span className="font-bold text-sm block group-hover:text-red-700">{offer.text}</span>
                    <div className="text-[10px] uppercase font-mono mt-1 flex gap-3 text-slate-500">
                      {offer.cost.politicalCapital && <span>Стоимость: {offer.cost.politicalCapital} КП</span>}
                      {offer.cost.reputation && <span>Стоимость: {offer.cost.reputation} Реп.</span>}
                      {offer.cost.planPromise && <span>Обязательство: +{offer.cost.planPromise}% к плану</span>}
                    </div>
                  </div>
                  <span className="text-slate-300 group-hover:text-red-600">→</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-300 flex justify-end">
            <button 
              onClick={() => onResolve(null)}
              className="px-6 py-2 text-[10px] font-black uppercase text-slate-500 hover:text-slate-800"
            >
              [ Отменить запрос ]
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
