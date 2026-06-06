import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FileText, CheckCircle, Info, HelpCircle, UserCheck, AlertTriangle, TrendingUp } from "lucide-react";
import { GameState } from "../types";

interface AttestationSystemProps {
  state: GameState;
  onSubmitReport: (report: any) => void;
  onSubmitQuiz: (answers: number[]) => void;
  onFinalize: () => void;
  onSkip: () => void;
}

export const AttestationSystem: React.FC<AttestationSystemProps> = ({ 
  state, 
  onSubmitReport, 
  onSubmitQuiz, 
  onFinalize,
  onSkip
}) => {
  const { currentAttestationStep, attestationQuiz, attestationReport } = state;
  
  // Local state for the report form
  const [reportForm, setReportForm] = useState(attestationReport);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);

  const handleNextQuiz = (answerIndex: number) => {
    const newAnswers = [...quizAnswers, answerIndex];
    setQuizAnswers(newAnswers);
    if (currentQuizIndex < attestationQuiz.questions.length - 1) {
      setCurrentQuizIndex(currentQuizIndex + 1);
    } else {
      onSubmitQuiz(newAnswers);
    }
  };

  const renderReport = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-serif font-black uppercase text-[var(--color-ussr-red)]">Ежеквартальный Отчёт Партийного Контроля</h2>
        <p className="text-sm opacity-60 italic">Квартал {state.month / 3}, {state.year} год</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="ussr-card space-y-2">
          <label className="text-[10px] font-black uppercase opacity-70 flex items-center gap-2">
            <TrendingUp className="h-3 w-3" /> Плановые показатели
          </label>
          <textarea 
            className="w-full h-24 bg-gray-50 border border-gray-300 p-2 text-xs focus:border-red-500 outline-none"
            placeholder="Описание выполнения плана по региону..."
            value={reportForm.planComment}
            onChange={(e) => setReportForm({ ...reportForm, planComment: e.target.value })}
          />
        </div>
        <div className="ussr-card space-y-2">
          <label className="text-[10px] font-black uppercase opacity-70 flex items-center gap-2">
            <UserCheck className="h-3 w-3" /> Кадровая работа
          </label>
          <textarea 
            className="w-full h-24 bg-gray-50 border border-gray-300 p-2 text-xs focus:border-red-500 outline-none"
            placeholder="Назначения, взыскания, лояльность..."
            value={reportForm.cadreComment}
            onChange={(e) => setReportForm({ ...reportForm, cadreComment: e.target.value })}
          />
        </div>
        <div className="ussr-card space-y-2">
          <label className="text-[10px] font-black uppercase opacity-70 flex items-center gap-2">
            <CheckCircle className="h-3 w-3" /> Идеологическая работа
          </label>
          <textarea 
            className="w-full h-24 bg-gray-50 border border-gray-300 p-2 text-xs focus:border-red-500 outline-none"
            placeholder="Пропаганда, работа с массами..."
            value={reportForm.ideologyComment}
            onChange={(e) => setReportForm({ ...reportForm, ideologyComment: e.target.value })}
          />
        </div>
        <div className="ussr-card space-y-2">
          <label className="text-[10px] font-black uppercase opacity-70 flex items-center gap-2">
            <FileText className="h-3 w-3" /> Саморефлексия
          </label>
          <textarea 
            className="w-full h-24 bg-gray-50 border border-gray-300 p-2 text-xs focus:border-red-500 outline-none"
            placeholder="Личные выводы и партийная честность..."
            value={reportForm.reflection}
            onChange={(e) => setReportForm({ ...reportForm, reflection: e.target.value })}
          />
        </div>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={() => onSubmitReport(reportForm)}
          className="flex-1 py-4 bg-[var(--color-ussr-red)] text-white font-black uppercase tracking-widest hover:bg-red-700 transition-colors"
        >
          Перейти к проверке знаний
        </button>
        <button 
          onClick={onSkip}
          className="px-6 py-4 border-2 border-gray-300 text-gray-500 font-black uppercase tracking-widest hover:bg-gray-100 transition-colors"
          title="Пропустить без бонусов"
        >
          Пропустить
        </button>
      </div>
    </motion.div>
  );

  const renderQuiz = () => {
    const question = attestationQuiz.questions[currentQuizIndex];
    if (!question) return null;

    return (
      <motion.div 
        key={currentQuizIndex}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="max-w-2xl mx-auto space-y-8"
      >
        <div className="text-center space-y-2">
          <span className="text-[10px] font-black uppercase opacity-50">Вопрос {currentQuizIndex + 1} из {attestationQuiz.questions.length}</span>
          <h3 className="text-xl font-serif font-bold leading-tight">{question.text}</h3>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {question.options.map((opt: string, idx: number) => (
            <button 
              key={idx}
              onClick={() => handleNextQuiz(idx)}
              className="p-4 border-2 border-[var(--color-soviet-grey)] hover:border-[var(--color-ussr-red)] hover:bg-red-50 transition-all text-left font-bold text-sm flex justify-between items-center group"
            >
              <span>{opt}</span>
              <HelpCircle className="w-4 h-4 opacity-0 group-hover:opacity-40" />
            </button>
          ))}
        </div>
        
        <div className="flex justify-center gap-2">
          {attestationQuiz.questions.map((_: any, i: number) => (
            <div key={i} className={`w-12 h-1 ${i === currentQuizIndex ? 'bg-[var(--color-ussr-red)]' : i < currentQuizIndex ? 'bg-gray-400' : 'bg-gray-200'}`} />
          ))}
        </div>
      </motion.div>
    );
  };

  const renderResult = () => {
    const correctCount = attestationQuiz.questions.reduce((acc, q, i) => 
      acc + (attestationQuiz.answers[i] === q.correctIndex ? 1 : 0), 0
    );
    const score = (correctCount / attestationQuiz.questions.length) * 100;
    
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto"
      >
        <div className="bg-[#f4efe6] border-2 border-[#d3cbb3] p-12 shadow-xl relative overflow-hidden font-serif">
          {/* Decorative stamp-like element */}
          <div className="absolute -top-4 -right-4 w-32 h-32 border-4 border-red-700/20 rounded-full flex items-center justify-center rotate-12 pointer-events-none">
            <span className="text-red-700/20 font-black text-xl border-2 border-red-700/20 p-2">ЦК КПСС</span>
          </div>

          <div className="text-center mb-8 border-b-2 border-dashed border-[#d3cbb3] pb-4">
            <h2 className="text-2xl font-black uppercase tracking-tighter text-[#2a2a2a]">Рекомендательное Письмо</h2>
            <p className="text-xs opacity-60">Аттестационная комиссия {state.year} г.</p>
          </div>

          <div className="space-y-6 text-[#2a2a2a] leading-relaxed italic">
            <p>Уважаемый товарищ {state.playerProfile?.name},</p>
            <p>
              Рассмотрев результаты вашей работы за прошедший квартал, а также оценив уровень вашей теоретической подготовки ({correctCount}/{attestationQuiz.questions.length} ответов), комиссия приходит к следующим выводам.
            </p>
            <p>
              {score >= 66 ? (
                "Ваша преданность делу Ленина и глубокое понимание текущего исторического момента подтверждаются как практическими делами, так и знанием партийных основ. Вы демонстрируете качества достойного аппаратчика."
              ) : (
                "Некоторые аспекты вашей подготовки вызывают законные вопросы у товарищей по партии. Рекомендуется уделить большее внимание изучению классиков марксизма-ленинизма и текущим директивам Центра."
              )}
            </p>
            <div className="pt-8 border-t border-[#d3cbb3] flex justify-between items-end">
              <div className="text-xs space-y-1">
                <p className="font-bold">М. Суслов</p>
                <p className="opacity-60 text-[10px] uppercase">Секретарь ЦК КПСС по идеологии</p>
              </div>
              <div className="font-mono text-xs opacity-40">
                Код: NOM-{(Math.random() * 10000).toFixed(0)}
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={onFinalize}
          className="w-full mt-8 py-4 bg-black text-white font-black uppercase tracking-widest hover:bg-gray-800 transition-colors"
        >
          Принять к сведению
        </button>
      </motion.div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[rgba(255,255,255,0.98)] backdrop-blur flex items-center justify-center p-6 overflow-y-auto">
      <div className="w-full max-w-4xl py-12">
        <AnimatePresence mode="wait">
          {currentAttestationStep === "report" && renderReport()}
          {currentAttestationStep === "quiz" && renderQuiz()}
          {currentAttestationStep === "result" && renderResult()}
        </AnimatePresence>
      </div>
    </div>
  );
};

