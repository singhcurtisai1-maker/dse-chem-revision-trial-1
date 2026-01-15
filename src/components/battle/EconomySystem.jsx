// Dynamic economy calculations for coin rewards and drops

import { TOPIC_DROPS } from './Crafting';

// Base coin rewards
const BASE_REWARDS = {
  win: 50,
  loss: 10,
  campaign: 100,
  pvp: 75,
  coop: 80,
};

// Difficulty multipliers
const DIFFICULTY_MULTIPLIERS = {
  Easy: 0.8,
  Medium: 1.0,
  Hard: 1.5,
  Mixed: 1.3,
};

// Performance bonuses
const PERFORMANCE_BONUSES = {
  perfectBattle: 50,        // No mistakes
  lowMistakes: 25,          // 1-2 mistakes
  speedBonus: 30,           // Under 60 seconds (if tracked)
  streakBonus: 10,          // Per streak count (up to 5x)
  undergogBonus: 20,        // Enemy level higher than player
  firstTimeWin: 25,         // First time beating a topic
  flawlessVictory: 75,      // No mistakes + high HP remaining
};

/**
 * Calculate coin reward for a battle
 * @param {Object} params Battle parameters
 * @returns {Object} { totalCoins, breakdown }
 */
export function calculateCoinReward({
  outcome,
  gameMode = 'single',
  difficulty = 'Medium',
  mistakes = 0,
  playerLevel = 1,
  enemyLevel = 1,
  currentStreak = 0,
  hpRemaining = 0,
  maxHp = 1,
  isFirstTimeWin = false,
  battleDurationSeconds = null,
  hasLuckyEgg = false,
  hasAmuletCoin = false,
}) {
  const breakdown = [];
  let totalCoins = 0;

  if (outcome !== 'Win') {
    totalCoins = BASE_REWARDS.loss;
    breakdown.push({ label: 'Consolation', amount: BASE_REWARDS.loss });
    return { totalCoins, breakdown };
  }

  // Base reward
  let baseReward = BASE_REWARDS.win;
  if (gameMode === 'campaign') baseReward = BASE_REWARDS.campaign;
  if (gameMode === 'pvp') baseReward = BASE_REWARDS.pvp;
  if (gameMode === 'coop') baseReward = BASE_REWARDS.coop;
  
  breakdown.push({ label: 'Base Reward', amount: baseReward });
  totalCoins += baseReward;

  // Difficulty multiplier
  const diffMultiplier = DIFFICULTY_MULTIPLIERS[difficulty] || 1.0;
  if (diffMultiplier !== 1.0) {
    const diffBonus = Math.floor(baseReward * (diffMultiplier - 1));
    if (diffBonus > 0) {
      breakdown.push({ label: `${difficulty} Difficulty`, amount: diffBonus });
      totalCoins += diffBonus;
    }
  }

  // Performance bonuses
  if (mistakes === 0) {
    breakdown.push({ label: 'Perfect Battle!', amount: PERFORMANCE_BONUSES.perfectBattle });
    totalCoins += PERFORMANCE_BONUSES.perfectBattle;
    
    // Flawless victory (no mistakes + high HP)
    if (hpRemaining >= maxHp * 0.8) {
      breakdown.push({ label: 'Flawless Victory!', amount: PERFORMANCE_BONUSES.flawlessVictory });
      totalCoins += PERFORMANCE_BONUSES.flawlessVictory;
    }
  } else if (mistakes <= 2) {
    breakdown.push({ label: 'Low Mistakes', amount: PERFORMANCE_BONUSES.lowMistakes });
    totalCoins += PERFORMANCE_BONUSES.lowMistakes;
  }

  // Speed bonus (if tracked)
  if (battleDurationSeconds !== null && battleDurationSeconds < 60) {
    breakdown.push({ label: 'Speed Demon!', amount: PERFORMANCE_BONUSES.speedBonus });
    totalCoins += PERFORMANCE_BONUSES.speedBonus;
  }

  // Streak bonus (capped at 5x)
  if (currentStreak > 0) {
    const streakMultiplier = Math.min(currentStreak, 5);
    const streakBonus = PERFORMANCE_BONUSES.streakBonus * streakMultiplier;
    breakdown.push({ label: `Streak x${streakMultiplier}`, amount: streakBonus });
    totalCoins += streakBonus;
  }

  // Underdog bonus
  if (enemyLevel > playerLevel) {
    const levelDiff = Math.min(enemyLevel - playerLevel, 5);
    const undergogBonus = PERFORMANCE_BONUSES.undergogBonus * levelDiff;
    breakdown.push({ label: 'Underdog Bonus', amount: undergogBonus });
    totalCoins += undergogBonus;
  }

  // First time win bonus
  if (isFirstTimeWin) {
    breakdown.push({ label: 'First Time Win!', amount: PERFORMANCE_BONUSES.firstTimeWin });
    totalCoins += PERFORMANCE_BONUSES.firstTimeWin;
  }

  // Amulet Coin bonus (+50%)
  if (hasAmuletCoin) {
    const amuletBonus = Math.floor(totalCoins * 0.5);
    breakdown.push({ label: 'Amulet Coin (+50%)', amount: amuletBonus });
    totalCoins += amuletBonus;
  }

  return { totalCoins, breakdown };
}

/**
 * Calculate XP reward
 */
export function calculateXpReward({
  correctCount,
  outcome,
  enemyLevel = 1,
  playerLevel = 1,
  hasLuckyEgg = false,
}) {
  let xpGain = correctCount * 10;
  
  if (outcome === 'Win' && correctCount > 0) {
    xpGain += 50; // Win bonus
  }
  
  // Underdog bonus
  if (enemyLevel > playerLevel && correctCount > 0) {
    xpGain += (enemyLevel - playerLevel) * 5;
  }

  // Lucky Egg bonus (+50%)
  if (hasLuckyEgg) {
    xpGain = Math.floor(xpGain * 1.5);
  }

  return xpGain;
}

/**
 * Calculate potential drops from a battle
 * @param {string} unitName The topic/unit played
 * @param {string} outcome Win/Loss
 * @param {string} difficulty Difficulty level
 * @returns {Object[]} Array of dropped items
 */
export function calculateBattleDrops(unitName, outcome, difficulty = 'Medium') {
  const drops = [];
  
  if (outcome !== 'Win') return drops;

  // Get topic drop
  const topicDrop = TOPIC_DROPS[unitName];
  if (!topicDrop) return drops;

  // Base drop chance varies by difficulty
  let dropChance = 0.3; // 30% base
  if (difficulty === 'Easy') dropChance = 0.2;
  if (difficulty === 'Hard') dropChance = 0.5;
  if (difficulty === 'Mixed') dropChance = 0.4;

  // Roll for drop
  if (Math.random() < dropChance) {
    drops.push({
      id: topicDrop.id,
      name: topicDrop.name,
      icon: topicDrop.icon,
      count: 1,
    });
  }

  // Hard mode can drop extra
  if (difficulty === 'Hard' && Math.random() < 0.2) {
    drops.push({
      id: topicDrop.id,
      name: topicDrop.name,
      icon: topicDrop.icon,
      count: 1,
    });
  }

  // Mixed Review has chance for rainbow shard
  if (unitName === 'Mixed Review' && Math.random() < 0.4) {
    const rainbowDrop = TOPIC_DROPS['Mixed Review'];
    drops.push({
      id: rainbowDrop.id,
      name: rainbowDrop.name,
      icon: rainbowDrop.icon,
      count: 1,
    });
  }

  return drops;
}

/**
 * Merge drops into inventory
 */
export function mergeDropsIntoInventory(inventory, drops) {
  const newInventory = { ...inventory };
  for (const drop of drops) {
    newInventory[drop.id] = (newInventory[drop.id] || 0) + drop.count;
  }
  return newInventory;
}