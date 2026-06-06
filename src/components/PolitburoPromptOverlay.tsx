import React, { useState, useEffect } from "react";
import { GameState, CCMember, PartyRankId } from "../types";
import { REGIONS } from "../constants";
import { Users, Check, AlertCircle, TrendingUp, BarChart2, ShieldAlert } from "lucide-react";

interface PolitburoPromptOverlayProps {
  state: GameState;
  onParticipate: () => void;
  onSkipAndResolve: (winningOptionText: string, winningVoteIdx: number, voteCountsDetails: Array<{option: string, votes: number, percentage: number}>) => void;
}

export const PolitburoPromptOverlay: React.FC<PolitburoPromptOverlayProps> = ({
  state,
  onParticipate,
  onSkipAndResolve
}) => {
  const prompt = state.activePolitburoPrompt;
  const [showResults, setShowResults] = useState(false);
  const [winningOption, setWinningOption] = useState("");
  const [winningIdx, setWinningIdx] = useState(0);
  const [voteBreakdown, setVoteBreakdown] = useState<Array<{option: string, votes: number, percentage: number}>>([]);
  const [simulatedOpinions, setSimulatedOpinions] = useState<any[]>([]);

  if (!prompt) return null;

  const agenda = prompt.agenda;
  const isEligibleToEnter =
    state.playerProfile?.partyRank === PartyRankId.POLITBURO_MEMBER ||
    state.playerProfile?.partyRank === PartyRankId.POLITBURO_CANDIDATE;

  const handleSkip = () => {
    // Collect all Politburo members
    const members = state.ccMembers.filter(
      (m: CCMember) =>
        m.partyPosition?.includes("Политбюро") ||
        m.partyPosition?.includes("Генеральный Секретарь") ||
        m.position?.includes("POLITBURO")
    );

    const voteCounts: Record<number, number> = {};
    const opinions = members.map(m => {
      const isCandidate =
        m.partyPosition?.includes("Кандидат") ||
        m.position?.includes("CANDIDATE");
      const isPlayer = m.id === state.playerProfile?.id;

      let bestOptionIdx = 0;
      let bestScore = -9999999;

      if (agenda.eventSource && Array.isArray(agenda.eventSource.choices)) {
        agenda.eventSource.choices.forEach((choice: any, idx: number) => {
          let score = 0;
          if (m.views && choice.alignments) {
            if (choice.alignments.political !== undefined)
              score -= Math.abs(m.views.political - choice.alignments.political);
            if (choice.alignments.economic !== undefined)
              score -= Math.abs(m.views.economic - choice.alignments.economic);
            if (choice.alignments.social !== undefined)
              score -= Math.abs(m.views.social - choice.alignments.social);
            if (choice.alignments.cultural !== undefined)
              score -= Math.abs(m.views.cultural - choice.alignments.cultural);
          } else {
            score = Math.random() * 100;
          }

          if (m.faction === "reformers" && idx > 0) score += 50;
          if (m.faction === "ideologists" && idx === 0) score += 50;

          if (score > bestScore) {
            bestScore = score;
            bestOptionIdx = idx;
          }
        });
      }

      const voteVal = isCandidate ? null : bestOptionIdx;
      if (voteVal !== null) {
        const weight = m.influence || 100;
        voteCounts[voteVal] = (voteCounts[voteVal] || 0) + weight;
      }

      return {
        member: m,
        vote: voteVal
      };
    });

    // Add player default random or midpoint vote if player doesn't select
    if (!isCandidateField(state.playerProfile?.partyRank) && isEligibleToEnter) {
      const playerWeight = state.playerProfile?.influence || 100;
      // Synthesize best fit for player viewpoints
      let bestPlayerIdx = 0;
      let bestPlayerScore = -99999;
      if (agenda.eventSource && Array.isArray(agenda.eventSource.choices)) {
        agenda.eventSource.choices.forEach((choice: any, idx: number) => {
          let score = 0;
          const pViews = state.playerProfile?.views || { political: 0, economic: 0, social: 0, cultural: 0 };
          if (choice.alignments) {
            if (choice.alignments.political !== undefined) score -= Math.abs(pViews.political - choice.alignments.political);
            if (choice.alignments.economic !== undefined) score -= Math.abs(pViews.economic - choice.alignments.economic);
            if (choice.alignments.social !== undefined) score -= Math.abs(pViews.social - choice.alignments.social);
            if (choice.alignments.cultural !== undefined) score -= Math.abs(pViews.cultural - choice.alignments.cultural);
          }
          if (score > bestPlayerScore) {
            bestPlayerScore = score;
            bestPlayerIdx = idx;
          }
        });
      }
      voteCounts[bestPlayerIdx] = (voteCounts[bestPlayerIdx] || 0) + playerWeight;
    }

    // Determine winner
    let winnerIdx = 0;
    let maxVotes = -1;
    let totalVotesSum = 0;

    agenda.options.forEach((opt: string, idx: number) => {
      const votes = voteCounts[idx] || 0;
      totalVotesSum += votes;
    });

    if (totalVotesSum === 0) totalVotesSum = 1;

    const breakdown = agenda.options.map((opt: string, idx: number) => {
      const votes = voteCounts[idx] || 0;
      const pct = Math.round((votes / totalVotesSum) * 100);
      return {
        option: opt,
        votes,
        percentage: pct
      };
    });

    breakdown.forEach((b: any, idx: number) => {
      if (b.votes > maxVotes) {
        maxVotes = b.votes;
        winnerIdx = idx;
      }
    });

    setWinningIdx(winnerIdx);
    setWinningOption(agenda.options[winnerIdx] || "Не определено");
    setVoteBreakdown(breakdown);
    setSimulatedOpinions(opinions);
    setShowResults(true);
  };

  const isCandidateField = (rank: any) => {
    return rank === PartyRankId.POLITBURO_CANDIDATE;
  };

  const handleCloseResults = () => {
    onSkipAndResolve(winningOption, winningIdx, voteBreakdown);
  };

  const currentOptionEffects = agenda.eventSource?.choices?.[winningIdx]?.effects || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-xl border-[3px] border-[var(--color-ussr-red)] bg-white shadow-2xl overflow-hidden rounded-md">
        
        {/* Soviet header */}
        <div className="bg-[var(--color-ussr-red)] text-white px-6 py-4 flex items-center gap-3 border-b-2 border-amber-500">
          <span className="text-2xl font-serif">☭</span>
          <div>
            <h3 className="font-serif font-black uppercase text-base tracking-wider">
              ЦК КПСС: Экстренное заседание
            </h3>
            <p className="text-[9px] uppercase tracking-widest font-bold opacity-80">
              Повестка дня Политбюро ЦК КПСС
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {!showResults ? (
            <>
              {/* Info panel */}
              <div className="border border-gray-200 bg-slate-50 p-4 rounded text-gray-700">
                <div className="text-xs uppercase tracking-wide font-black text-red-800 mb-1 flex items-center gap-1">
                  <AlertCircle size={14} /> Внеочередной созыв
                </div>
                <h4 className="font-serif font-bold text-lg text-gray-900 border-b pb-2 mb-2">
                  {agenda.title}
                </h4>
                <p className="text-sm font-sans leading-relaxed">
                  {agenda.description}
                </p>
              </div>

              {!isEligibleToEnter && (
                <div className="border-l-4 border-yellow-500 bg-yellow-50 p-3 text-xs text-yellow-800 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase block mb-1">Ограничение по допуску</span>
                    Поскольку вы ещё не являетесь Членом или Кандидатом в члены Политбюро, вы не имеете права голоса на этом заседании. Пропускание голосования выберет наиболее гармонирующий с ЦК курс.
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleSkip}
                  className="flex-1 py-3 px-4 border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-black uppercase leading-none transition-colors duration-150"
                >
                  Пропустить голосование
                </button>
                {isEligibleToEnter && (
                  <button
                    onClick={onParticipate}
                    className="flex-1 py-3 px-4 bg-[var(--color-ussr-red)] hover:bg-[#d02424] text-white text-xs font-black uppercase leading-none border-2 border-transparent hover:border-amber-400 transition-colors duration-150 shadow shadow-red-900/30 flex items-center justify-center gap-1"
                  >
                    Принять личное участие &rarr;
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4">
                <div className="text-center pb-2 border-b">
                  <div className="text-[10px] font-black uppercase tracking-widest text-[var(--color-ussr-red)]">
                    Результаты Голосования Политбюро
                  </div>
                  <h4 className="font-serif font-black uppercase text-xl text-gray-900 mt-1">
                    {agenda.title}
                  </h4>
                </div>

                {/* Vote bars diagram */}
                <div className="space-y-3">
                  {voteBreakdown.map((b, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-sans">
                        <span className={`font-semibold ${idx === winningIdx ? "text-green-700 font-bold" : "text-gray-600"}`}>
                          {idx + 1}. {b.option}
                        </span>
                        <span className="font-mono font-bold">{b.percentage}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-3 border overflow-hidden rounded-sm relative">
                        <div
                          className={`h-full transition-all duration-500 ${
                            idx === winningIdx ? "bg-green-600" : "bg-slate-400"
                          }`}
                          style={{ width: `${b.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Decision Banner */}
                <div className="bg-green-50 border border-green-200 p-4 rounded">
                  <div className="text-[10px] font-black uppercase tracking-widest text-green-700 mb-1 flex items-center gap-1">
                    <Check size={12} /> Принятое решение по повестке
                  </div>
                  <div className="font-serif text-sm font-bold text-gray-900">{winningOption}</div>
                  
                  {/* Applied effects */}
                  {Object.keys(currentOptionEffects).length > 0 && (
                    <div className="mt-3 pt-3 border-t border-green-200">
                      <div className="text-[9px] uppercase font-bold text-green-800 tracking-wider mb-2">
                        Полученные государственные бонусы:
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {Object.keys(currentOptionEffects).map(k => {
                          const val = currentOptionEffects[k];
                          if (!val) return null;
                          const kNormalized: Record<string, string> = {
                              stability: "Общественная Стабильность",
                              budget: "Бюджетные резервы",
                              support: "Поддержка населения",
                              politicalCapital: "Политический капитал",
                              ideology: "Идеологическая прочность",
                              security: "Государственная безопасность",
                              prestige: "Престиж СССР",
                              industrial: "Промышленный потенциал"
                          };
                          const propName = kNormalized[k] || k;
                          return (
                            <div key={k} className="flex gap-1 font-mono">
                              <span className="text-gray-600">{propName}:</span>
                              <span className={`font-bold ${val >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                {val >= 0 ? `+${val}` : val}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm button */}
                <button
                  onClick={handleCloseResults}
                  className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-900 text-white text-xs font-black uppercase transition-colors"
                >
                  Принять результаты и продолжить
                </button>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
