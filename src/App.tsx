/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  History,
  Users,
  Briefcase,
  TrendingUp,
  Shield,
  MapPin,
  Settings,
  FileText,
  ChevronRight,
  RefreshCcw,
  Calendar,
  Map,
  Repeat,
  AlertCircle,
  Building2,
  Book,
  Flag,
} from "lucide-react";
import { useGameState } from "./hooks/useGameState";
import { CharacterCreation } from "./components/CharacterCreation";
import { AttestationSystem } from "./components/AttestationSystem";
import { CareerEventOverlay } from "./components/CareerEventOverlay";
import { PravdaNewspaper } from "./components/PravdaNewspaper";
import { EconomyTab } from "./components/EconomyTab";
import { CCTab } from "./components/CCTab";
import { ObkomTab } from "./components/ObkomTab";
import { BarterTab } from "./components/BarterTab";
import { SovnarkhozTab } from "./components/SovnarkhozTab";
import { LegislationTab } from "./components/LegislationTab";
import { IdeologyTab } from "./components/IdeologyTab";
import { AwardsPanel } from "./components/AwardsPanel";
import { CommissionsTab } from "./components/CommissionsTab";
import { MapTab } from "./components/MapTab";
import { PolitburoTab } from "./components/PolitburoTab";
import { NegotiationModal } from "./components/NegotiationModal";
import { ConstructionModal } from "./components/ConstructionModal";
import { CallCenterModal } from "./components/CallCenterModal";
import { InfoTooltip } from "./components/InfoTooltip";
import { MemberDossier } from "./components/MemberDossier";
import { PolitburoPromptOverlay } from "./components/PolitburoPromptOverlay";
import { AgentEventNotification } from "./components/AgentEventNotification";
import { PARTY_TIERS, ADMIN_TIERS, REGIONS } from "./constants";
import { PartyRankId, AdminRankId, Factory } from "./types";

export default function App() {
  const {
    state,
    createCharacter,
    nextMonth,
    resetGame,
    handleTelephoneRight,
    resolvePlenum,
    resolvePetition,
    submitAttestationReport,
    submitAttestationQuiz,
    finalizeAttestation,
    acknowledgeCareerEvent,
    resolvePolitburoSkippedMeeting,
    participateInPolitburoMeeting,
    skipAttestation,
    interactWithFactory,
    initiateBarterDeal,
    togglePartyControlParticipation,
    requestBudget,
    toggleCallCenter,
    constructFactory,
    performCareerAction,
    startNegotiation,
    resolveNegotiation,
    activateSovnarkhoz,
    createSovnarkhoz,
    investInSovnarkhoz,
    replaceSovnarkhozHead,
    addRegionToSovnarkhoz,
    formCoordinationCouncil,
    resolveSovnarkhozLocalism,
    fulfillComeconRequest,
    rejectComeconRequest,
    enactLaw,
    repealLaw,
    startIdeologicalCampaign,
    stopIdeologicalCampaign,
    devAddPromotion,
    devTriggerEvent,
    devPromoteToPolitburo,
    resolveConstructionDecision,
    setState,
    investInOgas,
    adjustPriceControls,
    createCooperative,
    privatizeFactory,
    tradeResource,
  } = useGameState();
  const [activeTab, setActiveTab] = useState("agenda");
  const [devMode, setDevMode] = useState(false);

  if (!state.playerProfile) {
    return <CharacterCreation onCreate={createCharacter} />;
  }

  const currentPartyTier =
    PARTY_TIERS.find((t) => t.id === state.playerProfile?.partyRank) ||
    PARTY_TIERS[0];
  const currentAdminTier =
    ADMIN_TIERS.find((t) => t.id === state.playerProfile?.adminRank) ||
    ADMIN_TIERS[0];
  const nextPartyTier =
    PARTY_TIERS[PARTY_TIERS.indexOf(currentPartyTier) + 1] || null;
  const currentRegion = state.regionAssignment
    ? REGIONS[state.regionAssignment as keyof typeof REGIONS]
    : null;

  const tabs = [
    { id: "agenda", label: "📜 Повестка", icon: FileText },
    { id: "cc", label: "🏛 ЦК КПСС", icon: Users },
    { id: "commissions", label: "⚙️ Комиссии", icon: Settings },
    { id: "politburo", label: "🏛 Политбюро", icon: Briefcase },
    { id: "legislation", label: "⚖️ Законы", icon: Book },
    { id: "ideology", label: "🚩 Идеология", icon: Flag },
    { id: "economy", label: "📊 Экономика", icon: TrendingUp },
    { id: "map", label: "🗺 Карта СССР", icon: Map },
    { id: "career", label: "👤 Карьера", icon: Shield },
    { id: "regions", label: "🏬 Партийная работа", icon: MapPin },
    { id: "barter", label: "🤝 Бартер", icon: Repeat },
    { id: "sovnarkhoz", label: "🏗 Совнархозы", icon: Building2 },
    { id: "logs", label: "📜 Журнал", icon: History },
  ];

  return (
    <div className="flex h-screen bg-[var(--color-soviet-light)] text-[var(--color-soviet-grey)] font-sans overflow-hidden">
      {/* Attestation Overlay */}
      {state.attestationPending && (
        <AttestationSystem
          state={state}
          onSubmitReport={submitAttestationReport}
          onSubmitQuiz={submitAttestationQuiz}
          onFinalize={finalizeAttestation}
          onSkip={skipAttestation}
        />
      )}

      {/* Negotiation Mini-Game */}
      {state.activeNegotiation?.isOpen && (
        <NegotiationModal
          state={state}
          onResolve={resolveNegotiation}
        />
      )}

      {state.activeConstructionProject && (
        <ConstructionModal 
            project={state.activeConstructionProject} 
            onResolve={resolveConstructionDecision}
        />
      )}

      {state.selectedMemberId && (() => {
          const m = state.ccMembers.find(m => m.id === state.selectedMemberId) || 
                  state.employees.find(e => e.id === state.selectedMemberId);
          return m ? <MemberDossier member={m} onClose={() => setState(prev => ({ ...prev, selectedMemberId: null }))} /> : null;
      })()}

      {state.isCallCenterOpen && (
        <CallCenterModal 
          onClose={toggleCallCenter}
          startNegotiation={startNegotiation}
          politicalCapital={state.politicalCapital}
        />
      )}

      {state.activeCareerEvent && (
        state.activeCareerEvent.year ? (
          <PravdaNewspaper
            event={state.activeCareerEvent}
            onClose={acknowledgeCareerEvent}
            year={state.activeCareerEvent.year || state.year}
          />
        ) : (
          <CareerEventOverlay
            event={state.activeCareerEvent}
            onAcknowledge={acknowledgeCareerEvent}
            currentPoliticalCapital={state.politicalCapital}
          />
        )
      )}

      {state.activePolitburoPrompt && (
        <PolitburoPromptOverlay
          state={state}
          onParticipate={() => {
            participateInPolitburoMeeting();
            setActiveTab("politburo");
          }}
          onSkipAndResolve={(winningOptionText, winningVoteIdx) => {
            resolvePolitburoSkippedMeeting(winningOptionText, winningVoteIdx);
          }}
        />
      )}

      {/* Sidebar */}
      <aside className="w-64 border-r border-[var(--color-soviet-grey)] bg-white p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-8 border-b-2 border-[var(--color-ussr-red)] pb-4 relative">
          <div className="bg-[var(--color-ussr-red)] p-1">
            <span className="text-white font-bold text-xl">☭</span>
          </div>
          <h1
            className="font-serif font-black text-xl tracking-tighter uppercase relative group cursor-pointer"
            onClick={() => setDevMode(!devMode)}
          >
            СССР: Политбюро
            <span className="absolute -top-4 -right-8 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 italic transition-opacity">
              dev
            </span>
          </h1>
        </div>

        <div className="space-y-4 mb-auto">
          <div className="flex flex-col gap-1 boder-t pt-4 border-gray-100">
             <span className="text-[10px] font-bold uppercase opacity-50 flex items-center gap-1">
               <Map className="w-3 h-3" /> Текущий регион 
               <InfoTooltip title="Ваша локация" content="Регион, в котором вы сейчас работаете. Местные производственные мощности влияют на вашу личную эффективность и репутацию." />
             </span>
             <span className="text-xs font-bold uppercase leading-tight">
                {state.playerProfile?.currentLocationName || "Центр"}
             </span>
             <span className="text-[9px] mt-1 text-[var(--color-ussr-red)] font-black uppercase">
                {state.playerProfile?.currentOrgName || "ЦК КПСС"}
             </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase opacity-50 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Дата
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-xl font-bold">
                {String(state.month).padStart(2, "0")}.{state.year}
              </span>
              <span className="text-xs font-black uppercase text-[var(--color-ussr-red)]">
                н{state.week}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase opacity-50">
                ⚖️ Стаб.
              </span>
              <span className="font-mono font-bold text-blue-800">
                {(state.stability ?? 0).toFixed(1)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase opacity-50">
                💰 Бюджет ГОСПЛАН
              </span>
              <span className="font-mono font-bold text-green-700">
                {((state.budget ?? 0) / 1000).toLocaleString('ru-RU', {maximumFractionDigits: 0})} млн ₽
              </span>
            </div>
          </div>

          <div className="flex flex-col border-t border-gray-100 pt-2">
            <span className="text-[10px] font-bold uppercase opacity-50">
              🏦 Бюджет Региона
            </span>
            <span className="font-mono font-bold text-blue-700">
              {((state.regionalBudget ?? 0) / 1000).toLocaleString('ru-RU', {maximumFractionDigits: 0})} млн ₽
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase opacity-50">
              ❤️ Поддержка
            </span>
            <span className="font-mono font-bold text-[var(--color-ussr-red)]">
              {(state.support ?? 0).toFixed(1)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-2">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase opacity-50">
                🏛 Капитал
              </span>
              <span className="font-mono font-bold text-amber-600">
                {(state.politicalCapital ?? 0).toFixed(1)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase opacity-50">
                🚨 КГБ
              </span>
              <span className="font-mono font-bold text-red-600">
                {(state.kgbAttention ?? 0).toFixed(1)}
              </span>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-gray-100 grid grid-cols-2 gap-x-2 gap-y-1">
            <span className="col-span-2 text-[10px] font-bold uppercase opacity-50 mb-1">📦 Ресурсы Региона (Прирост)</span>
            {(() => {
              const regId = state.regionAssignment;
              const repId = (regId && REGIONS[regId as keyof typeof REGIONS]) ? REGIONS[regId as keyof typeof REGIONS].parentRepublic : null;
              const rep = repId ? state.regionalEconomies[repId] : null;
              const obl = (regId && rep?.oblasts) ? rep.oblasts.find(o => o.oblastId === regId) : null;
              const regionalResources = (obl && obl.resources) ? obl.resources : (rep && rep.resources) ? rep.resources : { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
              const growth = state.regionalResourceGrowth || { energy: 0, minerals: 0, food: 0, consumer: 0, military: 0 };
              
              return (
                <>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold opacity-60 uppercase">Энергия</span>
                    <span className="font-mono text-[11px] font-bold text-orange-700">
                      {regionalResources?.energy?.toFixed(0) || 0} <span className="opacity-50 text-[9px]">({growth.energy >= 0 ? "+" : ""}{growth.energy.toFixed(0)})</span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold opacity-60 uppercase">Сырье</span>
                    <span className="font-mono text-[11px] font-bold text-slate-700">
                      {regionalResources?.minerals?.toFixed(0) || 0} <span className="opacity-50 text-[9px]">({growth.minerals >= 0 ? "+" : ""}{growth.minerals.toFixed(0)})</span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold opacity-60 uppercase">Пища</span>
                    <span className="font-mono text-[11px] font-bold text-yellow-700">
                      {regionalResources?.food?.toFixed(0) || 0} <span className="opacity-50 text-[9px]">({growth.food >= 0 ? "+" : ""}{growth.food.toFixed(0)})</span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold opacity-60 uppercase">Товары</span>
                    <span className="font-mono text-[11px] font-bold text-blue-700">
                      {regionalResources?.consumer?.toFixed(0) || 0} <span className="opacity-50 text-[9px]">({growth.consumer >= 0 ? "+" : ""}{growth.consumer.toFixed(0)})</span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold opacity-60 uppercase">Оборона</span>
                    <span className="font-mono text-[11px] font-bold text-red-900">
                      {regionalResources?.military?.toFixed(0) || 0} <span className="opacity-50 text-[9px]">({growth.military >= 0 ? "+" : ""}{growth.military.toFixed(0)})</span>
                    </span>
                  </div>
                </>
              );
            })()}
          </div>

          <button
            onClick={nextMonth}
            className="ussr-button w-full flex items-center justify-center gap-2 group"
          >
            ⏭ СЛЕД. НЕДЕЛЯ
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="mt-8 pt-4 border-t border-dashed border-gray-300">
          <button
            onClick={resetGame}
            className="text-[10px] uppercase font-bold text-gray-400 hover:text-red-600 flex items-center gap-1 transition-colors"
          >
            <RefreshCcw className="w-3 h-3" /> Сбросить симуляцию
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header Stats */}
        <header className="border-b border-[var(--color-soviet-grey)] bg-white px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase opacity-50 block">
                Партийная Вертикаль
              </span>
              <span className="font-serif font-black text-xs text-[var(--color-ussr-red)] uppercase tracking-tight">
                {currentPartyTier.name}
              </span>
              <span className="text-[8px] font-bold opacity-40 uppercase">
                Категория {currentPartyTier.category}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase opacity-50 block">
                Админ. Вертикаль
              </span>
              <span className="font-serif font-bold text-xs uppercase tracking-tight">
                {currentAdminTier.name}
              </span>
              <span className="text-[8px] font-bold opacity-40 uppercase">
                Категория {currentAdminTier.category}
              </span>
            </div>
            <div className="hidden lg:block border-l pl-8">
              <span className="text-[10px] font-bold uppercase opacity-50 block">
                Текущий регион
              </span>
              <span className="font-bold text-sm tracking-tight">
                {currentRegion?.name || "Центральный Аппарат"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase opacity-50 block">
                Политический Вес (Score)
              </span>
              <span className="font-mono font-bold text-xl">
                {Math.floor(state.score)}
              </span>
            </div>
          </div>
        </header>

        {devMode && (
          <div className="bg-yellow-100 border-b border-yellow-300 p-2 flex items-center justify-between shadow-inner text-xs font-mono">
            <div className="font-bold text-yellow-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> DEVELOPER MODE
            </div>
            <div className="flex gap-2">
              <button
                onClick={devTriggerEvent}
                className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 font-bold"
              >
                + СЛУЧАЙНОЕ СОБЫТИЕ
              </button>
              <button
                onClick={devAddPromotion}
                className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 font-bold"
              >
                +25% ПОВЫШЕНИЕ (-&gt; {state.playerProfile.promotionProgress}%)
              </button>
              <button
                onClick={devPromoteToPolitburo}
                className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 font-bold"
              >
                В ПОЛИТБЮРО
              </button>
            </div>
          </div>
        )}

        {/* Tabs Bar */}
        <nav className="flex border-b border-[var(--color-soviet-grey)] bg-[#f0eff0]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-xs font-bold uppercase tracking-tight flex items-center gap-2 border-r border-[var(--color-soviet-grey)] transition-colors ${
                activeTab === tab.id
                  ? "bg-white border-b-2 border-b-[var(--color-ussr-red)]"
                  : "hover:bg-gray-100"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#eee]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "agenda" && (
                <div className="max-w-4xl space-y-6">
                  <h2 className="text-2xl font-serif font-bold border-b-2 border-[var(--color-soviet-grey)] pb-2 flex items-center gap-2">
                    <FileText className="text-[var(--color-ussr-red)]" />{" "}
                    Текущая Повестка
                  </h2>
                  <div className="ussr-card">
                    <div className="bg-red-50 p-4 border-l-4 border-red-600 mb-4">
                      <h3 className="font-bold text-red-800 uppercase text-xs">
                        ❗ Аттестация и Продвижение
                      </h3>
                      <p className="text-[10px] opacity-80 mt-1 uppercase font-bold tracking-tight">
                        Для перехода на следующий партийный ранг (
                        {nextPartyTier?.name || "ВЫСШИЙ"}) необходимо:
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {[
                          {
                            label: "Выполнение Плана",
                            val: 90,
                            current: 95,
                            icon: TrendingUp,
                          },
                          {
                            label: "Лояльность фракции",
                            val: 65,
                            current: state.playerProfile?.loyalty || 0,
                            icon: Users,
                          },
                          {
                            label: "Репутация в Аппарате",
                            val: 60,
                            current: state.playerProfile?.reputation || 0,
                            icon: Shield,
                          },
                          {
                            label: "Партийная поддержка",
                            val: 55,
                            current: state.support,
                            icon: MapPin,
                          },
                          {
                            label: "Админ. категория",
                            val:
                              nextPartyTier?.id === PartyRankId.POLITBURO_MEMBER
                                ? 2
                                : nextPartyTier?.id ===
                                    PartyRankId.POLITBURO_CANDIDATE
                                  ? 3
                                  : 4,
                            current: currentAdminTier.category,
                            icon: Briefcase,
                            isCategory: true,
                          },
                        ].map((req, i) => {
                          const isOk = req.isCategory
                            ? req.current <= req.val
                            : req.current >= req.val;
                          return (
                            <div
                              key={i}
                              className="flex items-center justify-between p-2 border bg-gray-50 text-[10px]"
                            >
                              <div className="flex items-center gap-2">
                                <req.icon
                                  className={`w-3 h-3 ${isOk ? "text-green-600" : "text-red-600"}`}
                                />
                                <span className="font-bold uppercase">
                                  {req.label}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="opacity-50">
                                  {req.isCategory
                                    ? `Кат. ≤ ${req.val}`
                                    : `Мин: ${req.val}%`}
                                </span>
                                <span
                                  className={`font-mono font-bold ${isOk ? "text-green-700" : "text-red-700"}`}
                                >
                                  {isOk ? "✅" : "❌"}{" "}
                                  {req.isCategory
                                    ? `Кат. ${req.current}`
                                    : `${Math.floor(req.current)}%`}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <p className="opacity-80 text-xs font-bold uppercase tracking-widest border-b pb-1">
                        Прогресс политического веса (Score):
                      </p>
                      <div className="w-full h-6 bg-gray-200 border border-[var(--color-soviet-grey)] relative overflow-hidden">
                        <motion.div
                          className="h-full bg-[var(--color-ussr-red)]"
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.min(100, (state.score / (nextPartyTier?.scoreThreshold || state.score)) * 100)}%`,
                          }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold uppercase mix-blend-difference text-white">
                          {Math.floor(state.score)} /{" "}
                          {nextPartyTier?.scoreThreshold || "MAX"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="ussr-card">
                      <h3 className="font-bold border-b mb-2">
                        Глобальные Директивы
                      </h3>
                      <ul className="text-sm space-y-2 italic">
                        <li>• Укрепление дисциплины на местах</li>
                        <li>• Рост производства товаров группы Б</li>
                        <li>• Борьба с космополитизмом</li>
                      </ul>
                    </div>
                    <div className="ussr-card">
                      <h3 className="font-bold border-b mb-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-[var(--color-ussr-red)]" />
                        Региональные отчеты
                      </h3>
                      <div className="space-y-3">
                        {(() => {
                          const regId = state.regionAssignment;
                          if (!regId) return <p className="text-xs opacity-50 italic">Назначение не получено...</p>;
                          
                          const factoriesUnderConstruction: Factory[] = [];
                          const alerts: Array<{ text: string, level: 'warn' | 'crit' }> = [];

                          // Find factories in player's region
                          const repId = (regId && REGIONS[regId as keyof typeof REGIONS]) ? REGIONS[regId as keyof typeof REGIONS].parentRepublic : null;
                          const rep = repId ? state.regionalEconomies[repId] : null;
                          const obl = (regId && rep?.oblasts) ? rep.oblasts.find(o => o.oblastId === regId) : null;
                          
                          const targetRegions = obl ? [obl] : rep ? rep.oblasts : [];
                          
                          targetRegions.forEach((o: any) => {
                            if (o.stability < 50) alerts.push({ text: `Критическая нестабильность в обл. ${o.name} (${o.stability.toFixed(0)}%)`, level: 'crit' });
                            else if (o.stability < 65) alerts.push({ text: `Брожение в обл. ${o.name}`, level: 'warn' });
                            
                            if (o.planFulfillment < 85) alerts.push({ text: `План в обл. ${o.name} под угрозой (${o.planFulfillment.toFixed(1)}%)`, level: 'crit' });

                            o.raions.forEach((r: any) => {
                              r.factories.forEach((f: Factory) => {
                                if (f.isUnderConstruction) factoriesUnderConstruction.push(f);
                              });
                            });
                          });

                          return (
                            <>
                              {alerts.length > 0 && (
                                <div className="space-y-1">
                                  {alerts.map((alert, idx) => (
                                    <div key={idx} className={`p-1 px-2 text-[9px] font-bold border-l-2 flex items-center gap-2 ${alert.level === 'crit' ? 'bg-red-50 border-red-600 text-red-700' : 'bg-amber-50 border-amber-500 text-amber-700'}`}>
                                      <AlertCircle className="w-2.5 h-2.5" />
                                      {alert.text}
                                    </div>
                                  ))}
                                </div>
                              )}

                              {factoriesUnderConstruction.length > 0 ? (
                                <div className="space-y-2">
                                  <p className="text-[9px] font-bold uppercase opacity-50">Строящиеся объекты:</p>
                                  {factoriesUnderConstruction.map(f => (
                                    <div key={f.id} className="p-2 bg-gray-50 border border-gray-100 text-[10px]">
                                      <div className="flex justify-between mb-1">
                                        <span className="font-bold">{f.name}</span>
                                        <span className="font-mono">{f.constructionProgress?.toFixed(0)}%</span>
                                      </div>
                                      <div className="w-full h-1 bg-gray-200">
                                        <div className="h-full bg-blue-600" style={{ width: `${f.constructionProgress}%` }} />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs opacity-60">
                                  Статистика поступает с задержкой в 1 месяц. Новых строек не зафиксировано.
                                </p>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "logs" && (
                <div className="max-w-6xl space-y-4">
                  <h2 className="text-2xl font-serif font-bold flex items-center gap-2 mb-2">
                    <History /> Журнал событий и Аппаратные донесения
                  </h2>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Column: System Logs */}
                    <div className="lg:col-span-5 space-y-3">
                      <h3 className="text-xs uppercase font-extrabold text-gray-500 tracking-wider">📜 Хроника системы</h3>
                      <div className="ussr-card bg-black text-green-500 font-mono text-xs leading-relaxed max-h-[70vh] overflow-y-auto p-4 shadow-none border-green-900 border-2">
                        {state.logs.map((log, i) => (
                          <div
                            key={i}
                            className="mb-2 border-b border-green-900/10 pb-1"
                          >
                            <span className="opacity-50 mr-1.5">
                              [{state.year}.{state.month}]
                            </span>
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right Column: Live Agent Notifications */}
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs uppercase font-extrabold text-gray-500 tracking-wider flex items-center gap-2">
                          🕶️ Аппаратные донесения ({state.agentNotifications?.filter(n => n.status === 'unread').length || 0} новых)
                        </h3>
                        {state.agentNotifications?.some(n => n.status === 'unread') && (
                          <button
                            onClick={() => {
                              setState(prev => ({
                                ...prev,
                                agentNotifications: (prev.agentNotifications || []).map(n => ({ ...n, status: 'read' as const }))
                              }))
                            }}
                            className="text-[10px] text-red-600 font-extrabold uppercase tracking-tight hover:underline cursor-pointer"
                          >
                            Отметить все как прочитанные
                          </button>
                        )}
                      </div>
                      
                      <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                        {state.agentNotifications && state.agentNotifications.length > 0 ? (
                          state.agentNotifications.map((notif) => (
                            <AgentEventNotification
                              key={notif.id}
                              notification={notif}
                              onMarkAsRead={(id) => {
                                setState(prev => ({
                                  ...prev,
                                  agentNotifications: (prev.agentNotifications || []).map(n => n.id === id ? { ...n, status: 'read' as const } : n)
                                }));
                              }}
                              onFocusAgent={(agentId) => {
                                setState(prev => ({
                                  ...prev,
                                  selectedMemberId: agentId
                                }));
                                setActiveTab("cc");
                              }}
                            />
                          ))
                        ) : (
                          <div className="p-8 border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center text-center">
                            <span className="text-3xl mb-2">🕶️</span>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-tight">Доклады и рапорты отсутствуют</p>
                            <p className="text-[10px] text-gray-400 max-w-xs mt-1">Остальные члены ЦК и региональные секретари пока не проводили крупных или заметных инициатив за этот период.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "economy" && (
                <EconomyTab 
                  state={state} 
                  interactWithFactory={interactWithFactory}
                  requestBudget={requestBudget} 
                  constructFactory={constructFactory}
                  startNegotiation={startNegotiation}
                  investInOgas={investInOgas}
                  adjustPriceControls={adjustPriceControls}
                  createCooperative={createCooperative}
                  privatizeFactory={privatizeFactory}
                  tradeResource={tradeResource}
                  activateSovnarkhoz={activateSovnarkhoz}
                  investInSovnarkhoz={investInSovnarkhoz}
                  replaceSovnarkhozHead={replaceSovnarkhozHead}
                  resolveSovnarkhozLocalism={resolveSovnarkhozLocalism}
                />
              )}
              {activeTab === "map" && <MapTab state={state} />}
              {activeTab === "politburo" && (
                <PolitburoTab 
                  state={state} 
                  setState={setState} 
                  fulfillComeconRequest={fulfillComeconRequest} 
                  rejectComeconRequest={rejectComeconRequest} 
                />
              )}
              {activeTab === "cc" && (
                <CCTab
                  members={state.ccMembers}
                  committeeAssignments={state.committeeAssignments}
                  onSelectMember={(id) => setState(prev => ({ ...prev, selectedMemberId: id }))}
                />
              )}
              {activeTab === "commissions" && (
                <CommissionsTab
                  assignments={state.committeeAssignments}
                  members={state.ccMembers}
                />
              )}
              {activeTab === "regions" && (
                <ObkomTab
                  state={state}
                  onTelephone={toggleCallCenter}
                  onResolvePlenum={resolvePlenum}
                  onResolvePetition={resolvePetition}
                  startNegotiation={startNegotiation}
                  onSelectMember={(id) => setState(prev => ({ ...prev, selectedMemberId: id }))}
                />
              )}
              {activeTab === "barter" && (
                <BarterTab
                  state={state}
                  initiateBarterDeal={initiateBarterDeal}
                />
              )}
              {activeTab === "sovnarkhoz" && (
                <SovnarkhozTab
                  state={state}
                  activateSovnarkhoz={activateSovnarkhoz}
                  createSovnarkhoz={createSovnarkhoz}
                  investInSovnarkhoz={investInSovnarkhoz}
                  replaceSovnarkhozHead={replaceSovnarkhozHead}
                  addRegionToSovnarkhoz={addRegionToSovnarkhoz}
                  formCoordinationCouncil={formCoordinationCouncil}
                  resolveSovnarkhozLocalism={resolveSovnarkhozLocalism}
                />
              )}
              {activeTab === "legislation" && (
                <LegislationTab
                  state={state}
                  enactLaw={enactLaw}
                  repealLaw={repealLaw}
                />
              )}
              {activeTab === "ideology" && (
                <IdeologyTab 
                  state={state}
                  startIdeologicalCampaign={startIdeologicalCampaign}
                  stopIdeologicalCampaign={stopIdeologicalCampaign}
                />
              )}

              {activeTab === "career" && (
                <div className="max-w-4xl space-y-6">
                  <h2 className="text-2xl font-serif font-bold flex items-center gap-2">
                    <Shield className="text-[var(--color-ussr-red)]" /> Личное
                    Дело: {state.playerProfile?.name}
                  </h2>
                  <div className="ussr-card">
                    <h3 className="font-bold uppercase text-xs border-b mb-4">
                      Настройки партийного контроля
                    </h3>
                    <button
                      onClick={togglePartyControlParticipation}
                      className={`px-4 py-2 text-xs font-bold uppercase rounded ${state.playerProfile?.participateInControls ? "bg-red-600 text-white" : "bg-gray-200 text-gray-800"}`}
                    >
                      {state.playerProfile?.participateInControls
                        ? "Участвую в отчетах (вкл)"
                        : "Не участвовать в отчетах (откл)"}
                    </button>
                    <p className="text-[10px] opacity-70 mt-2">
                      Отключение отчетов избавит от проверок знаний, но снизит
                      политическое влияние.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="ussr-card p-4">
                      <h3 className="font-bold uppercase text-xs border-b mb-4">
                        Партийная Вертикаль
                      </h3>
                      <div className="space-y-2">
                        <button
                          onClick={() =>
                            performCareerAction("party", "strengthen_ties")
                          }
                          className="w-full text-left p-2 border hover:bg-gray-100 text-[10px] font-bold"
                        >
                          Укрепление связей (15 CP)
                        </button>
                        <button
                          onClick={() =>
                            performCareerAction("party", "promote_activist")
                          }
                          className="w-full text-left p-2 border hover:bg-gray-100 text-[10px] font-bold"
                        >
                          Выдвижение активиста (30 CP)
                        </button>
                        <button
                          onClick={() =>
                            performCareerAction("party", "informal_climb")
                          }
                          className="w-full text-left p-2 border hover:bg-gray-100 text-[10px] font-bold text-red-700"
                        >
                          Неформальный подъём (-5 ЛОЯЛЬНОСТЬ)
                        </button>
                      </div>
                    </div>
                    <div className="ussr-card p-4">
                      <h3 className="font-bold uppercase text-xs border-b mb-4">
                        Административная Вертикаль
                      </h3>
                      <div className="space-y-2">
                        <button
                          onClick={() =>
                            performCareerAction("admin", "report_to_center")
                          }
                          className="w-full text-left p-2 border hover:bg-gray-100 text-[10px] font-bold"
                        >
                          Отчётность в Центр (10 CP)
                        </button>
                        <button
                          onClick={() =>
                            performCareerAction("admin", "lobby_interests")
                          }
                          className="w-full text-left p-2 border hover:bg-gray-100 text-[10px] font-bold"
                        >
                          Лоббизм интересов (25 CP)
                        </button>
                        <button
                          onClick={() =>
                            performCareerAction("admin", "shadow_influence")
                          }
                          className="w-full text-left p-2 border hover:bg-gray-100 text-[10px] font-bold text-red-700"
                        >
                          Теневое влияние (-10 РЕПУТАЦИЯ)
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    <div className="col-span-1 ussr-card flex flex-col items-center">
                      <div className="w-32 h-40 bg-gray-300 border-2 border-[var(--color-soviet-grey)] mb-4 flex items-center justify-center overflow-hidden">
                        <Users className="w-20 h-20 text-gray-400" />
                      </div>
                      <span className="text-[10px] font-bold uppercase opacity-50">
                        Учетная карточка
                      </span>
                      <span className="font-mono text-lg font-bold">
                        № {state.playerProfile?.id}
                      </span>
                    </div>

                    <div className="col-span-2 space-y-4">
                      <div className="ussr-card grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase opacity-50 block">
                            Национальность
                          </span>
                          <span className="font-bold">
                            {state.playerProfile?.ethnicity}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase opacity-50 block">
                            Возраст
                          </span>
                          <span className="font-bold">
                            {state.playerProfile?.age} лет
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase opacity-50 block">
                            Фракция
                          </span>
                          <span className="font-bold text-[var(--color-ussr-red)]">
                            {state.playerProfile?.faction}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase opacity-50 block">
                            Архетип
                          </span>
                          <span className="font-bold">
                            {state.playerProfile?.archetype}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase opacity-50 block">
                            Сфера деятельности
                          </span>
                          <span className="font-bold text-[var(--color-ussr-red)]">
                            {state.playerProfile?.specialization}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase opacity-50 block">
                            Здоровье
                          </span>
                          <span className="font-bold">
                            {state.playerProfile?.health}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase opacity-50 block">
                            Влияние (Ресурс)
                          </span>
                          <span className="font-bold text-blue-800">
                            {state.playerProfile?.influence?.toFixed(0)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase opacity-50 block">
                            Связи (Номенклатура)
                          </span>
                          <span className="font-bold">
                            {state.playerProfile?.nomenklatura.length} чел.
                          </span>
                        </div>
                      </div>

                      <div className="ussr-card space-y-4">
                        <h3 className="font-bold uppercase text-xs border-b">
                          Психологический профиль
                        </h3>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                              <span>Прогресс повышения</span>
                              <span>
                                {state.playerProfile?.promotionProgress}%
                              </span>
                            </div>
                            <div className="h-2 bg-gray-200 border border-gray-400">
                              <div
                                className="h-full bg-green-600"
                                style={{
                                  width: `${state.playerProfile?.promotionProgress}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                              <span>Лояльность Генсеку</span>
                              <span>{state.playerProfile?.loyalty}%</span>
                            </div>
                            <div className="h-2 bg-gray-200 border border-gray-400">
                              <div
                                className="h-full bg-blue-600"
                                style={{
                                  width: `${state.playerProfile?.loyalty}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                              <span>Амбиции</span>
                              <span>{state.playerProfile?.ambition}%</span>
                            </div>
                            <div className="h-2 bg-gray-200 border border-gray-400">
                              <div
                                className="h-full bg-red-600"
                                style={{
                                  width: `${state.playerProfile?.ambition}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                              <span>Репутация в Аппарате</span>
                              <span>{state.playerProfile?.reputation}%</span>
                            </div>
                            <div className="h-2 bg-gray-200 border border-gray-400">
                              <div
                                className="h-full bg-[var(--color-ussr-gold)]"
                                style={{
                                  width: `${state.playerProfile?.reputation}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                              <span>Риск Скандала (КГБ)</span>
                              <span>
                                {(
                                  (state.playerProfile?.scandalRisk || 0) * 100
                                ).toFixed(1)}
                                %
                              </span>
                            </div>
                            <div className="h-2 bg-gray-200 border border-gray-400">
                              <div
                                className="h-full bg-orange-600"
                                style={{
                                  width: `${(state.playerProfile?.scandalRisk || 0) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Achievements and Medals System */}
                      <AwardsPanel awards={state.awards || []} />

                      {/* Attestation and Recommendations */}
                      <div className="grid grid-cols-2 gap-6">
                        <div className="ussr-card space-y-3">
                          <div className="flex justify-between items-center border-b pb-1">
                            <h3 className="font-bold uppercase text-xs">
                              📜 История Аттестаций
                            </h3>
                            <span className="text-[9px] opacity-50 uppercase">
                              Посл. 8 кварталов
                            </span>
                          </div>
                          <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                            {state.attestationReports.length === 0 ? (
                              <p className="text-[10px] italic opacity-50">
                                Отчетов пока нет...
                              </p>
                            ) : (
                              state.attestationReports.map((rep, i) => (
                                <div
                                  key={i}
                                  className="p-2 bg-gray-50 border border-gray-200 text-[10px] flex justify-between items-start"
                                >
                                  <div>
                                    <span className="font-bold text-[var(--color-ussr-red)] mr-2">
                                      {rep.grade}
                                    </span>
                                    {rep.text}
                                  </div>
                                  <span className="opacity-40 whitespace-nowrap font-mono">
                                    {rep.quarter}кв {rep.year}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        <div className="ussr-card space-y-3">
                          <div className="flex justify-between items-center border-b pb-1">
                            <h3 className="font-bold uppercase text-xs">
                              📜 Рекомендательные письма
                            </h3>
                            <Briefcase className="w-3 h-3 opacity-30" />
                          </div>
                          <div className="space-y-2">
                            {state.recommendations.length === 0 ? (
                              <p className="text-[10px] italic opacity-50">
                                Писем поддержки нет...
                              </p>
                            ) : (
                              state.recommendations.map((rec, i) => (
                                <div
                                  key={i}
                                  className="p-3 bg-amber-50 border border-amber-200 text-[10px] relative overflow-hidden group"
                                >
                                  <div className="absolute top-0 right-0 p-1 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <FileText className="w-8 h-8 rotate-12" />
                                  </div>
                                  <p className="font-bold text-amber-900 uppercase mb-1">
                                    {rec.from}
                                  </p>
                                  <p className="italic opacity-70 mb-1">
                                    "{rec.reason}"
                                  </p>
                                  <div className="flex justify-between items-center mt-2 pt-1 border-t border-amber-200/50">
                                    <span className="text-[8px] uppercase">
                                      Директива поддержки
                                    </span>
                                    <span className="font-mono font-black">
                                      +{rec.power} Pwr
                                    </span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Removing duplicate politburo placeholder as it is handled by PolitburoTab */}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
