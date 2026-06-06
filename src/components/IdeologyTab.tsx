import React, { useState } from "react";
import { GameState } from "../types";
import { IDEOLOGICAL_CAMPAIGNS } from "../data/ideologicalCampaigns";
import { Shield, TrendingUp, AlertTriangle, PlayCircle, StopCircle, Info } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

interface IdeologyTabProps {
  state: GameState;
  startIdeologicalCampaign: (templateId: string, intensity: number) => void;
  stopIdeologicalCampaign: (templateId: string) => void;
}

export const IdeologyTab: React.FC<IdeologyTabProps> = ({ state, startIdeologicalCampaign, stopIdeologicalCampaign }) => {
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<number>(0.5);

  const formatGroupName = (group: string) => {
    switch (group) {
      case 'workers': return 'Рабочие';
      case 'peasants': return 'Крестьяне';
      case 'intelligentsia': return 'Интеллигенция';
      case 'youth': return 'Молодёжь';
      case 'partyNomenklatura': return 'Партноменклатура';
      default: return group;
    }
  };

  const getSliderTitles = (slider: string) => {
    switch (slider) {
      case 'censorship': return ['Гласность', 'Цензура'];
      case 'avantgarde': return ['Авангард', 'Соцреализм'];
      case 'internationalism': return ['Интернационализм', 'Национализм'];
      case 'atheism': return ['Атеизм', 'Религия'];
      case 'industrialization': return ['Индустриализация', 'Экология'];
      default: return ['', ''];
    }
  };

  const currentActiveCampaigns = state.activeCampaigns;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold flex items-center gap-2">
          <TrendingUp className="text-[var(--color-ussr-red)]" /> Идеология и Общество
        </h2>
        <div className="bg-gray-100 px-4 py-2 rounded font-mono text-sm border flex gap-4">
           <span>Рейтинг идеологии: <strong>{state.ideologyRating}</strong></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sliders Panel */}
        <div className="bg-white p-6 rounded shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold mb-6 font-serif border-b pb-2">Политические координаты</h3>
          <div className="space-y-6">
            {(Object.keys(state.ideologyState) as Array<keyof typeof state.ideologyState>).map(slider => {
              const [leftLabel, rightLabel] = getSliderTitles(slider as string);
              const val = state.ideologyState[slider];
              return (
                <div key={slider} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-gray-500 uppercase">
                    <span>{leftLabel}</span>
                    <span>{rightLabel}</span>
                  </div>
                  <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden flex items-center">
                    <div className="absolute left-1/2 w-0.5 h-full bg-gray-400 z-10" />
                    <div 
                      className={`h-full ${val < 0 ? 'bg-blue-500' : 'bg-red-500'} absolute transition-all`}
                      style={{
                        width: `${Math.abs(val) / 2}%`,
                        left: val < 0 ? `${50 - (Math.abs(val) / 2)}%` : '50%'
                      }}
                    />
                  </div>
                  <div className="text-center text-xs text-gray-400 font-mono">
                    [{val > 0 ? '+' : ''}{val.toFixed(1)}]
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Social Mood Chart */}
        <div className="bg-white p-6 rounded shadow-sm border border-gray-200 flex flex-col">
          <h3 className="text-lg font-bold mb-4 font-serif border-b pb-2">Настроения сословий</h3>
          <div className="flex-1 min-h-[250px]">
            {state.socialMoodHistory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={state.socialMoodHistory} margin={{ top: 5, right: 30, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" tick={{fontSize: 10}} />
                    <YAxis domain={[-100, 100]} tick={{fontSize: 10}} />
                    <RechartsTooltip />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Line type="monotone" dataKey="workers" name="Рабочие" stroke="#ef4444" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="peasants" name="Крестьяне" stroke="#eab308" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="intelligentsia" name="Интеллигенция" stroke="#3b82f6" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="youth" name="Молодёжь" stroke="#10b981" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="partyNomenklatura" name="Партноменклатура" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
            ) : (
                <div className="flex items-center justify-center h-full text-xs text-gray-400">График формируется...</div>
            )}
          </div>
        </div>
      </div>

      {/* Active Campaigns Panel */}
      <div className="bg-white p-6 rounded shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold mb-4 font-serif border-b pb-2">Активные кампании</h3>
          {currentActiveCampaigns.length === 0 ? (
              <p className="text-sm text-gray-500 italic">В данный момент активных идеологических кампаний нет.</p>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {currentActiveCampaigns.map(camp => (
                      <div key={camp.templateId} className="border border-green-200 bg-green-50 p-4 rounded flex flex-col justify-between">
                          <div>
                              <h4 className="font-bold text-gray-800 flex items-center gap-2">
                                  <PlayCircle className="w-4 h-4 text-green-600" />
                                  {camp.name}
                              </h4>
                              <p className="text-xs text-gray-600 mt-1">Осталось недель: <strong className="font-mono">{camp.weeksRemaining}</strong></p>
                              <p className="text-xs text-gray-600">Интенсивность: <strong className="font-mono">{Math.round(camp.intensity * 100)}%</strong></p>
                          </div>
                          <button 
                            onClick={() => stopIdeologicalCampaign(camp.templateId)}
                            className="mt-4 px-3 py-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold rounded flex items-center justify-center gap-1 transition-colors"
                          >
                             <StopCircle className="w-3 h-3" /> Остановить
                          </button>
                      </div>
                  ))}
              </div>
          )}
      </div>

      {/* Available Campaigns Panel */}
      <div className="bg-white p-6 rounded shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold mb-4 font-serif border-b pb-2">Доступные кампании</h3>
          <div className="space-y-4">
              {IDEOLOGICAL_CAMPAIGNS.map(camp => {
                  const isActive = currentActiveCampaigns.some(c => c.templateId === camp.id);
                  const isSelected = selectedCampaign === camp.id;

                  return (
                      <div key={camp.id} className={`border p-4 rounded transition-all ${isActive ? 'bg-gray-50 border-gray-300 opacity-60' : isSelected ? 'border-[var(--color-ussr-red)] bg-red-50' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                          <div className="flex justify-between items-start cursor-pointer" onClick={() => !isActive && setSelectedCampaign(isSelected ? null : camp.id)}>
                              <div>
                                 <h4 className="font-bold text-gray-900">{camp.name}</h4>
                                 <p className="text-xs text-gray-600 mt-1">Цель: {camp.target}</p>
                              </div>
                              <div className="text-right text-xs font-mono">
                                 <div className="text-gray-500">{camp.durationWeeks} недель</div>
                                 <div className="text-red-600 mt-1">{camp.costPerWeek.politicalCapital} ПК / нед.</div>
                                 <div className="text-gray-600">{(camp.costPerWeek.budget / 1000).toFixed(0)}k руб / нед.</div>
                              </div>
                          </div>

                          {isSelected && !isActive && (
                              <div className="mt-4 pt-4 border-t border-gray-200">
                                  <div className="grid grid-cols-2 gap-4 text-xs mb-4">
                                      <div>
                                          <strong className="text-gray-700">Влияние на ползунки:</strong>
                                          <ul className="list-disc pl-4 mt-1 text-gray-600">
                                              {camp.effectSliders.map((eff, idx) => (
                                                  <li key={idx}>
                                                      {getSliderTitles(eff.sliderName).join('/')} 
                                                      <span className="font-mono font-bold ml-1">
                                                          ({eff.deltaPerWeek > 0 ? '+' : ''}{eff.deltaPerWeek})
                                                      </span>
                                                  </li>
                                              ))}
                                          </ul>
                                      </div>
                                      <div>
                                          <strong className="text-gray-700">Влияние на настроения:</strong>
                                          <ul className="list-disc pl-4 mt-1 text-gray-600">
                                              {camp.effectMoods.map((eff, idx) => (
                                                  <li key={idx}>
                                                      {formatGroupName(eff.groupName)}
                                                      <span className={`font-mono font-bold ml-1 ${eff.deltaPerWeek > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                          ({eff.deltaPerWeek > 0 ? '+' : ''}{eff.deltaPerWeek})
                                                      </span>
                                                  </li>
                                              ))}
                                          </ul>
                                      </div>
                                  </div>

                                  <div className="flex items-center gap-4 bg-white p-3 rounded border">
                                      <div className="flex-1">
                                          <label className="text-xs font-bold text-gray-700 mb-1 block">Интенсивность кампании ({Math.round(intensity * 100)}%)</label>
                                          <input 
                                             type="range" 
                                             min="0.1" 
                                             max="1" 
                                             step="0.1" 
                                             value={intensity} 
                                             onChange={(e) => setIntensity(parseFloat(e.target.value))}
                                             className="w-full accent-[var(--color-ussr-red)]"
                                          />
                                      </div>
                                      {state.pendingProposals.campaigns.some(c => c.templateId === camp.id && c.status === 'pending') ? (
                                           <span className="px-4 py-2 text-orange-600 bg-orange-50 border border-orange-200 text-xs font-bold rounded">На рассмотрении</span>
                                      ) : (
                                          <button 
                                             onClick={() => {
                                                 startIdeologicalCampaign(camp.id, intensity);
                                                 setSelectedCampaign(null);
                                             }}
                                             className="px-4 py-2 bg-[var(--color-ussr-red)] text-white text-xs uppercase font-bold rounded shadow hover:bg-red-800 transition-colors whitespace-nowrap"
                                          >
                                              {camp.scope === 'union' && !["politburo_member", "faction_leader", "gen_sec"].includes(state.playerProfile?.partyRank || "") ? "Предложить Политбюро" : "Запустить"}
                                          </button>
                                      )}
                                  </div>
                              </div>
                          )}
                      </div>
                  );
              })}
          </div>
      </div>
    </div>
  );
};
