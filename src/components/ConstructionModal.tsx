import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ConstructionProject } from '../types';

interface ConstructionModalProps {
  project: ConstructionProject;
  onResolve: (choiceIndex: number) => void;
}

export const ConstructionModal: React.FC<ConstructionModalProps> = ({ project, onResolve }) => {
  const currentDecision = project.decisions[project.step];

  if (!currentDecision) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-xl w-full ussr-card overflow-hidden"
      >
        <div className="bg-[var(--color-ussr-red)] text-white p-4 flex justify-between items-center">
            <div>
                 <h2 className="text-xl font-black uppercase tracking-tighter">Строительство: Шаг {project.step + 1} из {project.decisions.length}</h2>
                 <p className="text-[10px] opacity-70 uppercase font-mono">Проект завода: {project.factoryType}</p>
            </div>
            <div className="text-right">
                <div className="text-xs font-bold">Качество: {(project.accumulatedQuality * 100).toFixed(0)}%</div>
                <div className="text-xs font-bold">Скорость: {(project.accumulatedSpeed * 100).toFixed(0)}%</div>
            </div>
        </div>

        <div className="p-6 space-y-6">
            <div>
                <h3 className="text-2xl font-serif font-black mb-2 text-[var(--color-ussr-red)]">{currentDecision.title}</h3>
                <p className="text-sm font-sans leading-relaxed text-white/90 italic">"{currentDecision.description}"</p>
            </div>

            <div className="space-y-3">
                {currentDecision.choices.map((choice, idx) => (
                    <button
                        key={idx}
                        onClick={() => onResolve(idx)}
                        className="w-full text-left p-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[var(--color-ussr-red)] transition-all group relative overflow-hidden"
                    >
                        <div className="font-bold mb-1 text-lg">{choice.text}</div>
                        <div className="flex gap-4 text-[10px] uppercase font-black opacity-60">
                            <span className={choice.qualityMod > 1 ? "text-green-400" : choice.qualityMod < 1 ? "text-red-400" : ""}>
                                Качество: {choice.qualityMod > 1 ? "+" : ""}{((choice.qualityMod - 1) * 100).toFixed(0)}%
                            </span>
                            <span className={choice.speedMod > 1 ? "text-green-400" : choice.speedMod < 1 ? "text-red-400" : ""}>
                                Скорость: {choice.speedMod > 1 ? "+" : ""}{((choice.speedMod - 1) * 100).toFixed(0)}%
                            </span>
                            <span className={choice.costMod > 1 ? "text-red-400" : choice.costMod < 1 ? "text-green-400" : ""}>
                                Стоимость: {choice.costMod > 1 ? "+" : ""}{((choice.costMod - 1) * 100).toFixed(0)}%
                            </span>
                        </div>
                        <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 text-[var(--color-ussr-red)] transition-opacity">
                            Принять →
                        </div>
                    </button>
                ))}
            </div>
        </div>
        
        <div className="bg-black/40 p-3 text-center border-t border-white/5">
            <p className="text-[9px] uppercase opacity-40 font-mono">Архитектурно-планировочное управление СССР</p>
        </div>
      </motion.div>
    </div>
  );
};
