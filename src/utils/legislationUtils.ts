import { GameState, Law, PlayerProfile, PartyRankId, AdminRankId } from "../types";

export function canProposeLaw(player: PlayerProfile | undefined | null, level: Law['level'], regionId?: string): boolean {
  if (!player) return false;
  
  const adminRank = player.adminRank;
  const partyRank = player.partyRank;
  const playerRegion = player.currentOrgName || ""; 

  switch (level) {
    case 'union':
      return partyRank === PartyRankId.POLITBURO_MEMBER ||
             partyRank === PartyRankId.FACTION_LEADER ||
             partyRank === PartyRankId.GEN_SEC ||
             adminRank === AdminRankId.CAT_2; 
    case 'republic':
      if (!regionId) return false;
      return adminRank === AdminRankId.CAT_2 ||
             adminRank === AdminRankId.CLERK_REPUBLIC ||
             (adminRank === AdminRankId.CAT_3 && playerRegion.includes(regionId));
    case 'oblast':
      if (!regionId) return false;
      return adminRank === AdminRankId.CAT_3 ||
             adminRank === AdminRankId.CLERK_OBKOM ||
             (adminRank === AdminRankId.CAT_4 && playerRegion.includes(regionId));
    case 'raion':
      if (!regionId) return false;
      return adminRank === AdminRankId.CAT_4 ||
             adminRank === AdminRankId.CLERK_RAIKOM;
    default:
      return false;
  }
}

export function getLawsForRegion(state: GameState, regionId: string, level: Law['level']): Law[] {
  const unionLaws = state.legislation.laws.filter(l => l.level === 'union' && l.isActive);
  if (level === 'union') return unionLaws;

  // Since we only have a flat regionId at the moment, we'll simplify.
  // In a real app we'd map raion -> oblast -> republic -> union.
  // We'll just return laws specific to this region combined with higher active ones.
  const republicLaws = state.legislation.laws.filter(l => l.level === 'republic' && l.regionId === regionId && l.isActive);
  if (level === 'republic') return [...unionLaws, ...republicLaws];

  const oblastLaws = state.legislation.laws.filter(l => l.level === 'oblast' && l.regionId === regionId && l.isActive);
  if (level === 'oblast') return [...unionLaws, ...republicLaws, ...oblastLaws];

  const raionLaws = state.legislation.laws.filter(l => l.level === 'raion' && l.regionId === regionId && l.isActive);
  return [...unionLaws, ...republicLaws, ...oblastLaws, ...raionLaws];
}

export function isFeatureEnabled(state: GameState, featureId: string, regionId?: string): boolean {
  // Check active laws to see if unlocked and not disabled
  let unlocked = false;
  let disabled = false;

  const relevantLaws = regionId 
    ? getLawsForRegion(state, regionId, 'raion') // Check ALL inheriting laws
    : state.legislation.laws.filter(l => l.isActive && (!l.regionId || l.regionId === regionId));

  for (const law of relevantLaws) {
    if (law.gameMechanicsChanges?.unlocksFeatures?.includes(featureId)) {
      unlocked = true;
    }
    if (law.gameMechanicsChanges?.disablesFeatures?.includes(featureId)) {
      disabled = true;
    }
  }

  // A feature might be enabled by default, but for now we assume if it's explicitly disabled, it's disabled.
  // If it's explicitly unlocked, it's enabled. Otherwise false (or handle defaults locally where needed).
  if (disabled) return false;
  return unlocked;
}

export function getGlobalMultiplier(state: GameState, multiplierKey: string, regionId?: string): number {
  let multiplier = 1.0;

  const relevantLaws = regionId 
    ? getLawsForRegion(state, regionId, 'raion') 
    : state.legislation.laws.filter(l => l.isActive && (!l.regionId || l.regionId === regionId));

  for (const law of relevantLaws) {
    if (law.gameMechanicsChanges?.globalMultipliers?.[multiplierKey]) {
      multiplier *= law.gameMechanicsChanges.globalMultipliers[multiplierKey];
    }
  }

  return multiplier;
}
