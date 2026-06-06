import React, { useState } from 'react';
import { GameState, PartyRankId } from '../types';
import { usePolitburo } from '../hooks/usePolitburo';
import { Users, Phone, CheckCircle, FileText, Loader2, Globe, Clock, PackageCheck, PackageX } from 'lucide-react';

interface PolitburoTabProps {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  fulfillComeconRequest: (reqId: string) => void;
  rejectComeconRequest: (reqId: string) => void;
}

export const PolitburoTab: React.FC<PolitburoTabProps> = ({ state, setState, fulfillComeconRequest, rejectComeconRequest }) => {
  const { 
    isGeneratingAgenda, generateAgenda, 
    isSimulatingMeeting, simulateMeeting, 
    getPolitburoMembers, 
    phoneCallState, startPhoneCall, sendPhoneMessage, endPhoneCall 
  } = usePolitburo(state, setState);

  const [activeTab, setActiveTab] = useState<'meeting' | 'composition' | 'foreign'>('meeting');
  const [myVote, setMyVote] = useState<number | null>(null);
  const [chatMessage, setChatMessage] = useState("");

  const members = getPolitburoMembers();
  const meetingDetails = state.politburoMeetingDetails;

  const handleCloseMeeting = () => {
      if (meetingDetails?.simulation && meetingDetails?.agenda) {
          const voteCounts: Record<number, number> = {};
          
          if (meetingDetails.simulation.opinions && Array.isArray(meetingDetails.simulation.opinions)) {
              meetingDetails.simulation.opinions.forEach(op => {
                  if (op.vote !== null) {
                      const voteIdx = op.vote; // It's 0-indexed now
                      const member = members.find(m => m.id === op.memberId);
                      const weight = member ? (member.influence || 100) : 100;
                      voteCounts[voteIdx] = (voteCounts[voteIdx] || 0) + weight;
                  }
              });
          } else if (Array.isArray(meetingDetails.simulation)) {
              // Backward compatibility if simulation was an array
              (meetingDetails.simulation as any).forEach((op: any) => {
                  if (op.vote !== null) {
                      const voteIdx = op.vote; // It's 0-indexed now
                      const member = members.find(m => m.id === op.memberId);
                      const weight = member ? (member.influence || 100) : 100;
                      voteCounts[voteIdx] = (voteCounts[voteIdx] || 0) + weight;
                  }
              });
          }

          if (myVote !== null && state.playerProfile?.partyRank === PartyRankId.POLITBURO_MEMBER) {
              const myWeight = state.playerProfile.influence || 100;
              voteCounts[myVote] = (voteCounts[myVote] || 0) + myWeight;
          }

          let winningVoteIdx = 0;
          let maxVotes = -1;
          Object.keys(voteCounts).forEach(v => {
              const numV = parseInt(v);
              if (voteCounts[numV] > maxVotes) {
                  maxVotes = voteCounts[numV];
                  winningVoteIdx = numV;
              }
          });

          const winningOptionText = meetingDetails.agenda.options[winningVoteIdx] || "Не определено";
          const eventSource = meetingDetails.agenda.eventSource;
          
          setState(prev => {
              let newState = { ...prev };
              newState.logs = [
                  `🏛️ Политбюро закрыло заседание. Принято решение: "${winningOptionText}"`,
                  ...newState.logs
              ];

              if (eventSource && eventSource.choices && eventSource.choices[winningVoteIdx] && eventSource.choices[winningVoteIdx].effects) {
                  const effects = eventSource.choices[winningVoteIdx].effects;
                  newState.logs = [`✅ Эффекты решения применены.`, ...newState.logs];
                  Object.keys(effects).forEach(key => {
                      if (typeof effects[key] === 'number') {
                          (newState as any)[key] = ((newState as any)[key] || 0) + effects[key];
                      }
                  });
              }

              newState.politburoMeetingDetails = {
                  ...newState.politburoMeetingDetails,
                  agenda: null,
                  simulation: null
              } as any;

              return newState;
          });
      } else {
          setState(prev => ({ ...prev, politburoMeetingDetails: { ...prev.politburoMeetingDetails, agenda: null, simulation: null } as any }));
      }
      setMyVote(null);
  };

  const isEligibleToEnter = state.playerProfile?.partyRank === PartyRankId.POLITBURO_MEMBER || state.playerProfile?.partyRank === PartyRankId.POLITBURO_CANDIDATE;

  if (!isEligibleToEnter) {
    return (
      <div className="p-8 text-center text-gray-500">
        <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <h2 className="text-2xl font-bold mb-2">Доступ закрыт</h2>
        <p>Заседания Политбюро ЦК КПСС проходят в закрытом режиме. У вас нет соответствующего допуска (требуется ранг Члена или Кандидата в члены Политбюро).</p>
      </div>
    );
  }

  // Active phone call UI
  if (phoneCallState.memberId) {
    const aiMember = members.find(m => m.id === phoneCallState.memberId);
    return (
      <div className="p-6 h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold font-serif text-gray-900 flex items-center gap-2">
            <Phone className="w-6 h-6 text-red-700" />
            Секретная линия: {aiMember?.name}
          </h2>
          <button onClick={endPhoneCall} className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
            Положить трубку
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto bg-gray-50 border border-gray-200 rounded p-4 mb-4 space-y-4">
          {phoneCallState.history.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] rounded p-3 ${msg.role === 'user' ? 'bg-blue-100 text-blue-900' : 'bg-gray-200 text-gray-800'}`}>
                <p className="text-sm font-bold mb-1">{msg.role === 'user' ? 'Вы' : aiMember?.name}</p>
                <p>{msg.content}</p>
              </div>
            </div>
          ))}
          {phoneCallState.isCalling && (
            <div className="flex justify-start">
              <div className="bg-gray-200 text-gray-800 rounded p-3 italic text-sm">Печатает...</div>
            </div>
          )}
        </div>
        
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 border p-2 rounded"
            placeholder="Что вы хотите сказать?"
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            disabled={phoneCallState.isCalling}
            onKeyDown={(e) => {
               if (e.key === 'Enter') {
                  sendPhoneMessage(chatMessage);
                  setChatMessage("");
               }
            }}
          />
          <button 
            className="px-6 py-2 bg-red-700 text-white rounded hover:bg-red-800 disabled:opacity-50"
            disabled={phoneCallState.isCalling || !chatMessage.trim()}
            onClick={() => {
               sendPhoneMessage(chatMessage);
               setChatMessage("");
            }}
          >
            Отправить
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold font-serif text-gray-900 mb-1">Политбюро ЦК КПСС</h1>
          <p className="text-xs text-gray-600 uppercase font-black tracking-widest">Высший орган политического руководства СССР</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded border border-gray-200">
          <button 
            onClick={() => setActiveTab('meeting')}
            className={`px-4 py-2 text-xs font-black uppercase transition-all ${activeTab === 'meeting' ? 'bg-white shadow text-red-700' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Заседание
          </button>
          <button 
            onClick={() => setActiveTab('composition')}
            className={`px-4 py-2 text-xs font-black uppercase transition-all ${activeTab === 'composition' ? 'bg-white shadow text-red-700' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Состав Политбюро
          </button>
          <button 
            onClick={() => setActiveTab('foreign')}
            className={`px-4 py-2 text-xs font-black uppercase transition-all flex items-center gap-1 ${activeTab === 'foreign' ? 'bg-white shadow text-blue-800' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Globe className="w-3.5 h-3.5" /> Внешние связи (СЭВ)
            {state.foreignRelations.activeRequests.length > 0 && (
                <span className="ml-1 bg-red-600 text-white text-[9px] px-1.5 py-0.5 rounded-full">{state.foreignRelations.activeRequests.length}</span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'meeting' ? (
        <>
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold font-serif text-gray-900">Текущие вопросы</h2>
              <p className="text-sm text-gray-500">Принятие стратегических решений в масштабе всего Союза.</p>
            </div>
            <div>
              {!meetingDetails?.agenda ? (
                <button
                  onClick={generateAgenda}
                  disabled={isGeneratingAgenda}
                  className="flex items-center gap-2 px-4 py-2 bg-red-700 text-white rounded hover:bg-red-800 disabled:opacity-50"
                >
                  {isGeneratingAgenda ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                  {isGeneratingAgenda ? "Подготовка документов..." : "Сформировать повестку"}
                </button>
              ) : !meetingDetails.simulation ? (
                <button
                  onClick={() => simulateMeeting(myVote)}
                  disabled={isSimulatingMeeting || (state.playerProfile?.partyRank === PartyRankId.POLITBURO_MEMBER && myVote === null)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-800 disabled:opacity-50"
                >
                  {isSimulatingMeeting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                  {isSimulatingMeeting ? "Идет обсуждение..." : "Начать заседание и голосование"}
                </button>
              ) : (
                <button
                  onClick={handleCloseMeeting}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                >
                  Закрыть заседание
                </button>
              )}
            </div>
          </div>

          {meetingDetails?.agenda && (
            <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
              <div className="bg-red-50 border-b border-red-100 p-4">
                <h2 className="text-xl font-bold text-red-900">Повестка дня: {meetingDetails.agenda.title}</h2>
              </div>
              <div className="p-4">
                <p className="text-gray-800 mb-4">{meetingDetails.agenda.description}</p>
                <h3 className="font-semibold mb-2">Варианты решений:</h3>
                <ul className="space-y-2">
                  {(meetingDetails.agenda.options || []).map((opt, i) => (
                    <li key={i} className="flex items-center gap-3">
                      {state.playerProfile?.partyRank === PartyRankId.POLITBURO_MEMBER && !meetingDetails.simulation && (
                        <input type="radio" name="myVote" checked={myVote === i} onChange={() => setMyVote(i)} />
                      )}
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {meetingDetails?.simulation && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold font-serif text-gray-900">Стенограмма заседания</h2>
              <div className="grid grid-cols-1 gap-4">
                {(Array.isArray(meetingDetails.simulation) ? meetingDetails.simulation : (meetingDetails.simulation.opinions || [])).map((op: any, i: number) => {
                  const member = members.find(m => m.id === op.memberId);
                  const isCandidate = member?.partyPosition?.includes("Кандидат") || member?.position?.includes("CANDIDATE");
                  const voteText = op.vote !== null ? `Голосует за вариант ${op.vote + 1}` : "Голос совещательный (Кандидат)";
                  
                  return (
                    <div key={i} className="bg-white p-4 rounded shadow border border-gray-200">
                      <div className="flex justify-between items-start">
                        <p className="font-bold text-gray-900">{member?.name || "Неизвестно"} <span className="text-gray-500 font-normal text-sm">({member?.faction})</span></p>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${op.vote !== null ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'}`}>
                          {voteText}
                        </span>
                      </div>
                      <p className="text-gray-700 mt-2 mb-2 italic">"{op.speech}"</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      ) : activeTab === 'composition' ? (
        <div className="space-y-6">
          <div className="bg-red-50 p-4 border border-red-200 rounded text-red-900">
            <h3 className="font-serif font-black uppercase text-sm mb-2">Вертикаль власти</h3>
            <p className="text-xs opacity-80 leading-relaxed">
              В данном списке представлены лица, принимающие ключевые решения в государстве. 
              Статус Члена Политбюро дает право решающего голоса, Кандидата — совещательного.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.sort((a,b) => (b.influence || 0) - (a.influence || 0)).map(member => (
              <div key={member.id} className="ussr-card bg-white p-6 flex flex-col justify-between border-t-4 border-t-red-600">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-serif font-black text-lg text-gray-900 leading-tight">{member.name}</h3>
                    <span className="text-[10px] font-black bg-red-100 text-red-800 px-2 py-0.5 rounded ml-2 whitespace-nowrap">
                       {member.influence?.toFixed(0)} ВЛ
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div>
                      <span className="block text-[8px] font-black uppercase text-gray-400">Партийный статус</span>
                      <span className="text-xs font-bold text-red-800 uppercase">{member.partyPosition || "Член Политбюро"}</span>
                    </div>
                    <div>
                      <span className="block text-[8px] font-black uppercase text-gray-400">Государственный пост</span>
                      <span className="text-xs font-bold text-gray-700 uppercase">{member.adminPosition || "Секретарь ЦК"}</span>
                    </div>
                    {member.regionName && (
                       <div>
                         <span className="block text-[8px] font-black uppercase text-gray-400">База поддержки</span>
                         <span className="text-xs font-bold text-gray-600 uppercase">{member.regionName}</span>
                       </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-2 py-0.5 bg-gray-100 text-[10px] font-black uppercase rounded text-gray-600">{member.faction}</span>
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                       <div className="h-full bg-red-600" style={{ width: `${member.loyalty}%` }} />
                    </div>
                  </div>
                </div>
                
                <button
                   onClick={() => startPhoneCall(member.id)}
                   className="mt-2 w-full flex items-center justify-center gap-2 p-2 bg-gray-900 text-white text-[10px] font-black uppercase hover:bg-red-700 transition-colors"
                >
                  <Phone className="w-3 h-3" />
                  Установить связь (2 ПК)
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-blue-50 p-4 border border-blue-200 rounded text-blue-900 flex justify-between items-center">
            <div>
              <h3 className="font-serif font-black uppercase text-sm mb-2">Совет Экономической Взаимопомощи (СЭВ)</h3>
              <p className="text-xs opacity-80 leading-relaxed max-w-xl">
                Решение вопросов по обеспечению государств соцлагеря в Восточной Европе и мире. 
                Союзники запрашивают поддержку — её выполнение повысит наш престиж на международной арене и Ваш политический вес внутри партии.
              </p>
            </div>
            <div className="text-right pl-4 border-l border-blue-200">
               <span className="block text-[9px] font-black uppercase tracking-wider text-blue-700 mb-1">Международный престиж</span>
               <span className={`text-2xl font-mono font-bold ${state.foreignRelations.internationalPrestige > 70 ? 'text-green-600' : state.foreignRelations.internationalPrestige < 30 ? 'text-red-600' : 'text-blue-800'}`}>
                 {state.foreignRelations.internationalPrestige.toFixed(0)}
               </span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.foreignRelations.activeRequests.length === 0 ? (
               <div className="col-span-full p-8 text-center border-2 border-dashed border-gray-300 rounded text-gray-500">
                  <Globe className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="font-bold">Нет активных запросов по линии СЭВ.</p>
                  <p className="text-xs">Зарубежные министерства пока справляются своими силами.</p>
               </div>
            ) : (
               state.foreignRelations.activeRequests.map(req => (
                  <div key={req.id} className="bg-white border border-gray-200 shadow-sm rounded overflow-hidden">
                     <div className="bg-gradient-to-r from-gray-100 to-white px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                        <h4 className="font-bold text-sm text-gray-800">{req.title}</h4>
                        <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                           <Clock className="w-3 h-3" /> Осталось {req.expiresInWeeks} нед.
                        </span>
                     </div>
                     <div className="p-4 space-y-3">
                        <p className="text-[11px] text-gray-700 leading-relaxed">{req.description}</p>
                        <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                           <span className="bg-neutral-100 px-2 py-1 rounded text-neutral-800">
                              Требуется: <span className="font-bold">{req.amount}</span> {req.resource}
                           </span>
                           <span className="bg-blue-50 px-2 py-1 rounded text-blue-800 border border-blue-100">
                              Награда: +{req.prestigeReward} Престижа, +{req.politicalCapitalReward} ПК
                           </span>
                        </div>
                     </div>
                     <div className="flex border-t border-gray-100 text-[10px] uppercase font-bold">
                        <button 
                           onClick={() => fulfillComeconRequest(req.id)}
                           disabled={!state.detailedResources || (state.detailedResources[req.resource] || 0) < req.amount}
                           className="flex-1 py-3 flex items-center justify-center gap-1 bg-green-50 text-green-700 hover:bg-green-100 disabled:opacity-50 transition-colors"
                        >
                           <PackageCheck className="w-3.5 h-3.5" /> Удовлетворить
                        </button>
                        <button 
                           onClick={() => rejectComeconRequest(req.id)}
                           className="flex-1 py-3 flex items-center justify-center gap-1 bg-red-50 text-red-700 hover:bg-red-100 transition-colors border-l border-white"
                        >
                           <PackageX className="w-3.5 h-3.5" /> Отказать
                        </button>
                     </div>
                  </div>
               ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
