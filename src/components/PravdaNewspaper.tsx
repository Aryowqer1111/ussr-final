import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { CareerEvent } from "../types";

interface PravdaNewspaperProps {
  event: CareerEvent;
  onClose: () => void;
  year: number;
}

export const PravdaNewspaper: React.FC<PravdaNewspaperProps> = ({ event, onClose, year }) => {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.1, rotate: -45, y: 100 }}
          animate={{ scale: 1, rotate: 0, y: 0 }}
          transition={{ type: "spring", damping: 15, stiffness: 60 }}
          className="relative max-w-2xl w-full bg-[#f4f1ea] shadow-2xl overflow-hidden border-8 border-[#333] font-serif text-[#1a1a1a]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Paper Texture Overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://www.transparenttextures.com/patterns/old-paper.png')]" />

          {/* Header */}
          <div className="p-4 border-b-4 border-[#333] relative">
            <div className="flex justify-between items-center text-[10px] mb-1 font-sans font-bold uppercase tracking-widest text-[#333]">
              <span>Пролетарии всех стран, соединяйтесь!</span>
            </div>
            
            <div className="flex justify-center items-center gap-4 py-2">
              <div className="w-12 h-12 flex-shrink-0 grayscale opacity-80">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Order_of_Lenin_Type_6.svg/640px-Order_of_Lenin_Type_6.svg.png" alt="Order of Lenin" className="w-full h-full object-contain" />
              </div>
              
              <h1 className="text-7xl md:text-8xl font-black text-[#cc0000] tracking-tight text-center leading-none select-none">
                ПРАВДА
              </h1>

              <div className="w-12 h-12 flex-shrink-0 grayscale opacity-80">
                 <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Soviet_Order_of_the_Oct._Revolution.png/640px-Soviet_Order_of_the_Oct._Revolution.png" alt="Order of October Revolution" className="w-full h-full object-contain" />
              </div>
            </div>

            <div className="flex justify-between items-center mt-2 border-t border-[#333] pt-1 text-[12px] font-bold">
              <div className="flex gap-4">
                <span>Газета основана 5 мая 1912 года В. И. ЛЕНИНЫМ</span>
              </div>
              <div className="flex gap-4">
                <span>№ {Math.floor(Math.random() * 300) + 10000}</span>
                <span>{year} год</span>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="p-8 space-y-6">
            <div className="text-center font-bold text-3xl md:text-4xl leading-tight border-b-2 border-dashed border-[#999] stroke-black pb-4">
              {event.title}
            </div>

            <div className="columns-1 md:columns-2 gap-8 text-lg leading-relaxed text-justify hyphens-auto">
              <div className="first-letter:text-5xl first-letter:font-bold first-letter:text-[#cc0000] first-letter:mr-2 first-letter:float-left">
                {event.description}
              </div>
            </div>

            {event.historicalContext && (
              <div className="mt-8 pt-4 border-t border-[#999] text-sm italic text-[#555] bg-white/30 p-4 rounded">
                <span className="font-bold not-italic block mb-1">Справка:</span>
                {event.historicalContext}
              </div>
            )}
          </div>

          {/* Footer Stats / Price */}
          <div className="bg-[#333] text-[#f4f1ea] p-2 flex justify-between items-center text-[10px] px-8">
            <span className="uppercase font-bold">Центральный орган Коммунистической Партии Советского Союза</span>
            <span className="font-bold">Цена 2 коп.</span>
          </div>

          {/* Button to Close */}
          <div className="flex justify-center p-6 bg-[#f4f1ea]">
            <button
              onClick={onClose}
              className="px-8 py-2 bg-[#cc0000] text-white font-bold hover:bg-[#990000] transition-colors shadow-lg active:scale-95"
            >
              ПРИНЯТЬ К СВЕДЕНИЮ
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
