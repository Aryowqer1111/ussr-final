import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InfoTooltipProps {
  title: string;
  content: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ title, content }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-block ml-1 align-middle">
      <button 
        type="button"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onClick={() => setIsOpen(!isOpen)}
        className="text-white/40 hover:text-[var(--color-ussr-red)] transition-colors"
      >
        <HelpCircle size={14} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 5 }}
            className="absolute z-[100] w-64 p-3 bg-[#1a1a1a] border border-[var(--color-soviet-grey)] shadow-2xl rounded text-left left-1/2 -translate-x-1/2 bottom-full mb-2 pointer-events-none"
          >
            <h4 className="text-[10px] font-black uppercase text-[var(--color-ussr-red)] mb-1 border-b border-white/10 pb-1 flex items-center gap-2">
              <span className="text-sm">?</span> {title}
            </h4>
            <p className="text-[11px] text-white/80 leading-relaxed font-sans italic">
              {content}
            </p>
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-[#1a1a1a]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
