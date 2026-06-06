import React from "react";
import { motion } from "motion/react";
import { Phone, FileText, Zap, Box, ShoppingCart, DollarSign, X } from "lucide-react";

interface CallCenterModalProps {
  onClose: () => void;
  startNegotiation: (type: "minerals" | "energy" | "food" | "budget" | "falsify_plan", amount: number) => void;
  politicalCapital: number;
}

export const CallCenterModal: React.FC<CallCenterModalProps> = ({ onClose, startNegotiation, politicalCapital }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="ussr-card bg-white w-full max-w-lg relative z-[101] overflow-hidden"
      >
        <div className="bg-red-800 p-4 text-white flex justify-between items-center border-b-4 border-red-950">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1 rounded-full shadow-inner">
               <Phone className="text-red-800 w-5 h-5" />
            </div>
            <h2 className="font-serif font-black uppercase text-xl leading-none">Звонок в Центр</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-red-700 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-gray-100 p-3 border-l-4 border-gray-400">
             <p className="text-[10px] font-bold uppercase opacity-70 mb-1">Доступные ресурсы влияния</p>
             <div className="flex justify-between items-center font-mono font-bold text-sm">
                <span>Политический капитал:</span>
                <span className="text-blue-800">{politicalCapital.toFixed(1)} CP</span>
             </div>
          </div>

          <p className="text-xs italic opacity-70 font-sans leading-relaxed">
            Прямая связь с Госпланом и Совмином позволяет "выбить" дополнительные фонды или скорректировать статистику. 
            Однако помните: каждое обращение укрепляет вашу зависимость от Центра или стоит личного влияния.
          </p>

          <div className="space-y-2">
            <button 
              onClick={() => { startNegotiation("falsify_plan", 0); onClose(); }}
              className="w-full flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors group"
            >
              <FileText className="text-amber-700 w-5 h-5" />
              <div className="text-left">
                <div className="text-[11px] font-black uppercase text-amber-900 group-hover:underline">Подделать отчет (Приписка 2-4%)</div>
                <div className="text-[9px] opacity-60">Запуск переговоров с инспектором</div>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => { startNegotiation("energy", 250); onClose(); }}
                className="flex items-center gap-2 p-2 border hover:bg-gray-50 text-[10px] uppercase font-bold"
              >
                <Zap className="w-4 h-4 text-orange-600" />
                Запросить лимиты топлива
              </button>
              <button 
                onClick={() => { startNegotiation("minerals", 500); onClose(); }}
                className="flex items-center gap-2 p-2 border hover:bg-gray-50 text-[10px] uppercase font-bold"
              >
                <Box className="w-4 h-4 text-slate-600" />
                Запросить фонды сырья
              </button>
              <button 
                onClick={() => { startNegotiation("food", 400); onClose(); }}
                className="flex items-center gap-2 p-2 border hover:bg-gray-50 text-[10px] uppercase font-bold"
              >
                <ShoppingCart className="w-4 h-4 text-green-600" />
                Запросить продовольствие
              </button>
              <button 
                onClick={() => { startNegotiation("budget", 50); onClose(); }}
                className="flex items-center gap-2 p-2 border hover:bg-gray-50 text-[10px] uppercase font-bold"
              >
                <DollarSign className="w-4 h-4 text-gold-700" />
                Запросить капвложения
              </button>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-4 border-t flex justify-center italic text-[9px] opacity-50 uppercase font-bold tracking-widest">
           Министерство Связи СССР • Спецкоммутатор №1
        </div>
      </motion.div>
    </div>
  );
};
