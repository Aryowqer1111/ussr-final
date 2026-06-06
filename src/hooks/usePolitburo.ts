import React, { useState, useCallback } from 'react';
import { GameState, PolitburoAgenda, PolitburoMeetingSimulation, CCMember, PlayerProfile } from '../types';

export function usePolitburo(
  state: GameState,
  setState: React.Dispatch<React.SetStateAction<GameState>>
) {
  const [isGeneratingAgenda, setIsGeneratingAgenda] = useState(false);
  const [isSimulatingMeeting, setIsSimulatingMeeting] = useState(false);
  const [phoneCallState, setPhoneCallState] = useState<{ memberId: string | null; history: any[]; isCalling: boolean; }>({
    memberId: null,
    history: [],
    isCalling: false,
  });

  const getPolitburoMembers = useCallback(() => {
    return state.ccMembers.filter(m => 
      m.partyPosition?.includes("Политбюро") || m.partyPosition?.includes("Генеральный Секретарь") ||
      m.position?.includes("POLITBURO") // Keep for safety with old state
    );
  }, [state.ccMembers]);

  const generateAgenda = useCallback(async () => {
    setIsGeneratingAgenda(true);
    
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const possibleAgendas = [
        {
            title: "📈 Пересмотр плановых показателей Пятилетки",
            description: "Госплан докладывает о возможности корректировки плановых показателей в связи с отставанием некоторых отраслей тяжелой промышленности.",
            options: [
                "Снизить темпы роста, сбалансировать план",
                "Настоять на выполнении директив любой ценой",
                "Перенаправить ресурсы из легкой промышленности"
            ],
            eventSource: {
                choices: [
                    { text: "Снизить темпы", effects: { stability: 5, budget: 500 }, alignments: { economic: -50 } },
                    { text: "Настоять на директивах", effects: { industrial: 10, stability: -5, budget: -500 }, alignments: { economic: 50 } },
                    { text: "Перенаправить ресурсы", effects: { industrial: 5, support: -5 }, alignments: { social: -30 } }
                ]
            }
        },
        {
            title: "🌾 Аграрный вопрос на селе",
            description: "Показатели урожайности не достигли запланированных значений. Секретариат предлагает обсудить меры стимулирования колхозов.",
            options: [
                "Усилить контроль и изъятие излишков (Жесткий подход)",
                "Разрешить расширение подсобных хозяйств (Либерализация)",
                "Увеличить дотации колхозам из резервов"
            ],
            eventSource: {
                choices: [
                    { text: "Усилить контроль", effects: { food: 100, stability: -10, support: -10 }, alignments: { political: 50, economic: 50 } },
                    { text: "Расширение подсобных", effects: { food: 50, support: 10, stability: 5 }, alignments: { political: -50, economic: -50 } },
                    { text: "Увеличить дотации", effects: { food: 150, budget: -1000 }, alignments: { economic: 0 } }
                ]
            }
        },
        {
            title: "🎭 Культурная повестка: Выдача прокатных удостоверений",
            description: "Министерство культуры просит политического решения по поводу выпуска нового неоднозначного фильма, завоевавшего популярность у интеллигенции.",
            options: [
                "Запретить к показу, пленки в архив",
                "Разрешить ограниченный прокат",
                "Широкий прокат и премия создателям"
            ],
            eventSource: {
                choices: [
                    { text: "Запретить", effects: { ideology: 10, support: -5, prestige: -5 }, alignments: { cultural: 80, social: 50 } },
                    { text: "Ограниченный прокат", effects: { ideology: 0, support: 0 }, alignments: { cultural: 0 } },
                    { text: "Широкий прокат", effects: { ideology: -10, support: 10, prestige: 5 }, alignments: { cultural: -80, social: -50 } }
                ]
            }
        }
    ];

    const randomAgenda = possibleAgendas[Math.floor(Math.random() * possibleAgendas.length)];
    
    setState(prev => ({
      ...prev,
      politburoMeetingDetails: {
        ...prev.politburoMeetingDetails,
        agenda: randomAgenda,
        simulation: null,
        lastMeetingWeek: prev.week,
        lastMeetingYear: prev.year,
      }
    }));
    
    setIsGeneratingAgenda(false);
  }, [state.week, state.year, setState]);

  const simulateMeeting = useCallback(async (myPositionIndex: number | null) => {
    const agenda = state.politburoMeetingDetails?.agenda;
    if (!agenda) return;

    setIsSimulatingMeeting(true);
    
    // Process voting locally immediately
    const members = getPolitburoMembers();
    
    const opinions = members.map(m => {
        const isCandidate = m.partyPosition?.includes("Кандидат") || m.position?.includes("CANDIDATE");
        const isPlayer = m.id === state.playerProfile?.id;
        
        // Default to 0, though we will calc best matching choice
        let bestOptionIdx = 0;
        let bestScore = -9999999;
        
        if (agenda.eventSource && Array.isArray(agenda.eventSource.choices)) {
            agenda.eventSource.choices.forEach((choice: any, idx: number) => {
                let score = 0;
                if (m.views && choice.alignments) {
                    if (choice.alignments.political !== undefined) score -= Math.abs(m.views.political - choice.alignments.political);
                    if (choice.alignments.economic !== undefined) score -= Math.abs(m.views.economic - choice.alignments.economic);
                    if (choice.alignments.social !== undefined) score -= Math.abs(m.views.social - choice.alignments.social);
                    if (choice.alignments.cultural !== undefined) score -= Math.abs(m.views.cultural - choice.alignments.cultural);
                } else {
                    // Random if views not fully defined
                    score = Math.random() * 100;
                }
                
                // Add faction flavor modifier
                if (m.faction === 'reformers' && idx > 0) score += 50;
                if (m.faction === 'ideologists' && idx === 0) score += 50;
                
                if (score > bestScore) {
                    bestScore = score;
                    bestOptionIdx = idx;
                }
            });
        }
        
        let voteVal: number | null = isCandidate ? null : bestOptionIdx;
        if (isPlayer && myPositionIndex !== null) {
            voteVal = myPositionIndex;
        }

        let speech = "";
        const optionText = voteVal !== null ? (agenda.options[voteVal] || "это предложение") : "";
        
        if (isCandidate) {
            speech = `Как кандидат в члены Политбюро, я не участвую в голосовании, но категорически разделяю выработанный курс. Мы должны укреплять партийную дисциплину.`;
        } else if (isPlayer) {
            speech = `Моя позиция сформулирована.`;
        } else {
            // Generate typical soviet speech
            if (m.faction === 'hardliners' || m.faction === 'ideologists') {
                speech = `Товарищи! Мы стоим на страже завоеваний Октября. Никаких уступок быть не может! Решительно поддерживаю: ${optionText.toLowerCase()}.`;
            } else if (m.faction === 'reformers') {
                speech = `Необходимо трезво оценивать положение дел в стране. Гибкость и забота о народе требуют от нас следующего шага: ${optionText.toLowerCase()}. Иного пути нет!`;
            } else {
                speech = `Тщательно изучив все материалы, заслушав доклады комиссий, я пришел к твердому убеждению: мы должны ${optionText.toLowerCase()}. Это единственно правильное решение для Партии.`;
            }
        }

        return {
            memberId: m.id,
            speech,
            vote: voteVal
        };
    });

    const simulation: PolitburoMeetingSimulation = { opinions };

    setState(prev => ({
      ...prev,
      politburoMeetingDetails: {
        ...prev.politburoMeetingDetails,
        agenda: prev.politburoMeetingDetails?.agenda || null,
        lastMeetingWeek: prev.politburoMeetingDetails?.lastMeetingWeek || prev.week,
        lastMeetingYear: prev.politburoMeetingDetails?.lastMeetingYear || prev.year,
        simulation,
      }
    }));
    
    setIsSimulatingMeeting(false);
  }, [state.politburoMeetingDetails?.agenda, getPolitburoMembers, setState, state.playerProfile?.id]);

  const startPhoneCall = useCallback((memberId: string) => {
    setPhoneCallState({ memberId, history: [], isCalling: false });
  }, []);

  const sendPhoneMessage = useCallback(async (message: string) => {
    if (!phoneCallState.memberId) return;
    
    setPhoneCallState(prev => ({ 
      ...prev, 
      isCalling: true, 
      history: [...prev.history, { role: 'user', content: message }] 
    }));

    const member = state.ccMembers.find(m => m.id === phoneCallState.memberId);
    if (!member) return;

    try {
      const res = await fetch("/api/politburo/phone-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member,
          playerProfile: state.playerProfile,
          history: phoneCallState.history,
          message,
          agendaContext: state.politburoMeetingDetails?.agenda,
        }),
      });

      const { reply } = await res.json();
      
      setPhoneCallState(prev => ({
        ...prev,
        isCalling: false,
        history: [...prev.history, { role: 'assistant', content: reply }]
      }));
      
      // Cost of calling
      if (state.politicalCapital >= 2) {
          setState(prev => ({ ...prev, politicalCapital: Math.max(0, prev.politicalCapital - 2) }));
      }
      
    } catch (e) {
      console.error(e);
      setPhoneCallState(prev => ({ ...prev, isCalling: false, history: [...prev.history, { role: 'assistant', content: 'Связь прервалась...' }] }));
    }
  }, [phoneCallState.memberId, phoneCallState.history, state.ccMembers, state.playerProfile, state.politburoMeetingDetails?.agenda, state.politicalCapital, setState]);

  const endPhoneCall = useCallback(() => {
    setPhoneCallState({ memberId: null, history: [], isCalling: false });
  }, []);

  return {
    isGeneratingAgenda,
    generateAgenda,
    isSimulatingMeeting,
    simulateMeeting,
    getPolitburoMembers,
    phoneCallState,
    startPhoneCall,
    sendPhoneMessage,
    endPhoneCall
  };
}
