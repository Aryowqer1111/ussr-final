import { GameState, PartyAgent, AgentGoal, AgentGoalType, AgentAction, AgentActionResult, AgentDeal, CareerEvent, AdminRankId, PartyRankId } from "../types";

export function updateAgent(agent: PartyAgent, gameState: GameState): PartyAgent {
    let updatedAgent = { ...agent };
    
    // Only active agents gets complex goals. Lowly agents focus on survival
    const isVIP = agent.adminRank === AdminRankId.CAT_1 || agent.adminRank === AdminRankId.CAT_2 || agent.partyRank === PartyRankId.POLITBURO_MEMBER || agent.partyRank === PartyRankId.POLITBURO_CANDIDATE;
    if (!isVIP && Math.random() < 0.5) {
        return updatedAgent; // Skip complex updates for lowly agents randomly to save CPU
    }
    
    if (!updatedAgent.currentGoal) {
        updatedAgent.currentGoal = chooseGoal(updatedAgent, gameState);
    } else {
        const isCompleted = checkGoalCompletion(updatedAgent, updatedAgent.currentGoal, gameState);
        if (isCompleted) {
            updatedAgent.currentGoal.status = 'succeeded';
            updatedAgent.currentGoal = chooseGoal(updatedAgent, gameState);
        } else if (updatedAgent.currentGoal.deadlineWeek && gameState.week + gameState.month * 4 + gameState.year * 52 >= updatedAgent.currentGoal.deadlineWeek) {
            updatedAgent.currentGoal.status = 'failed';
            updatedAgent.currentGoal = chooseGoal(updatedAgent, gameState);
        }
    }

    return updatedAgent;
}

export function getPendingActions(agent: PartyAgent, currentWeekAbsolute: number): AgentAction[] {
    const actions: AgentAction[] = [];
    if (currentWeekAbsolute - agent.lastActionWeek > (agent.ambition > 70 ? 2 : 4)) {
        // Time to do something
        if (agent.currentGoal) {
            actions.push({
                type: 'pursue_goal',
                params: { goalType: agent.currentGoal.type, targetId: agent.currentGoal.targetId },
                scheduledWeek: currentWeekAbsolute,
                status: 'pending'
            });
        }
    }
    return actions;
}

export function executeAction(agent: PartyAgent, action: AgentAction, gameState: GameState): AgentActionResult {
    const result: AgentActionResult = {
        success: false,
    };
    
    // Very dummy execution for now
    if (action.type === 'pursue_goal') {
        const goalType = action.params.goalType;
        if (goalType === 'promotion') {
            if (Math.random() > 0.5) {
                result.success = true;
                if (!result.eventForAgent) result.eventForAgent = {};
                result.eventForAgent.type = "PROMOTION_ACTION_SUCCESS";
            }
        }
        else if (goalType === 'gain_alliance' && Math.random() < 0.02) {
             result.eventForPlayer = {
                   id: `agent_all_${agent.id}_${Date.now()}`,
                   title: "Предложение поддержки",
                   description: `${agent.name} предлагает вам свою поддержку в обмен на протекцию.`,
                   choices: [
                       { text: "Согласиться (+10 Влияние, -5 ПК)", effects: { influence: 10, politicalCapital: -5 } },
                       { text: "Отказать", effects: {} }
                   ]
               };
        }
        else if (goalType === 'destroy_rival' && action.params.targetId === gameState.playerProfile?.id) {
           // Interacting with player
           result.eventForPlayer = {
               id: `agent_evt_${agent.id}_${Date.now()}`,
               title: "Конфликт с коллегой",
               description: `${agent.name} (${agent.currentOrg}) плетет интриги против вас.`,
               choices: [
                   { text: "Проигнорировать", effects: {} },
                   { text: "Написать жесткий ответ (-10 лояльности, +10 очков)", effects: { loyalty: -10, score: 10 } }
               ]
           };
        } else if (goalType === 'gain_resources') {
            // interact with player if player is actually their superior
            // Simplified check: only 5% chance and player must be rank_1, 2, 3
            const adminRankStr = gameState.playerProfile?.adminRank || "";
            const isSuperior = adminRankStr === 'admin_cat_1' || adminRankStr === 'admin_cat_2' || adminRankStr === 'admin_cat_3';
            if (isSuperior && Math.random() < 0.05) { // Throttle messages
               result.eventForPlayer = {
                   id: `agent_req_${agent.id}_${Date.now()}`,
                   title: "Просьба о помощи",
                   description: `${agent.name} из ${agent.currentOrg} просит дополнительные фонды.`,
                   choices: [
                       { text: "Выделить фонды (-500 Бюджет, +10 Репутация)", effects: { budget: -500, reputation: 10 } },
                       { text: "Отказать", effects: { reputation: -5 } }
                   ]
               };
            }
        }
    }
    
    return result;
}

export function chooseGoal(agent: PartyAgent, gameState: GameState): AgentGoal {
    // Return a dummy goal based on ambition
    let type: AgentGoalType = 'survival';
    if (agent.ambition > 80) type = 'promotion';
    else if (agent.ambition > 60) type = 'increase_influence';
    else if (agent.ambition > 40) type = 'gain_resources';
    else if (agent.ambition > 20) type = 'improve_region';

    // check if rival exists
    const rivals = Object.keys(agent.relationships).filter(k => agent.relationships[k] < -30);
    let targetId;
    if (rivals.length > 0 && Math.random() > 0.5) {
        type = 'destroy_rival';
        targetId = rivals[Math.floor(Math.random() * rivals.length)];
    }

    const currentWeekAbsolute = gameState.week + gameState.month * 4 + gameState.year * 52;

    return {
        type,
        targetId,
        priority: agent.ambition,
        deadlineWeek: currentWeekAbsolute + 12 + Math.floor(Math.random() * 24),
        status: 'active'
    };
}

export function checkGoalCompletion(agent: PartyAgent, goal: AgentGoal, gameState: GameState): boolean {
    if (goal.type === 'promotion' && agent.careerProgress >= 100) return true;
    return false; // Very hard to succeed in this dummy logic
}

export function updateCareerProgress(agent: PartyAgent, gameState: GameState): number {
    let progress = agent.careerProgress;
    // Passively gain progress based on average skills competence proxy
    const competenceProxy = (agent.skills.diplomacy + agent.skills.intrigue + agent.skills.industrial) / 3;
    progress += competenceProxy / 100;
    
    // If agent is a regional leader, add progress if region is doing well (dummy logic here)
    if (agent.adminRank.includes('cat_') && agent.currentRegionId) {
       // Need to look into regional economy...
       progress += 0.5;
    }
    
    return Math.min(100, Math.max(0, progress));
}
