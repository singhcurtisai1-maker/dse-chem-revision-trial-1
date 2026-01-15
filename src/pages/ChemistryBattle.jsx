import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

import BattleScene from "../components/battle/BattleScene";
import DialogueBox from "../components/battle/DialogueBox";
import MovesMenu from "../components/battle/MovesMenu";
import Shop from "../components/battle/Shop";
import Crafting from "../components/battle/Crafting";
import PartnerSelection from "../components/battle/PartnerSelection";
import AITutor from "../components/ai/AITutor";
import FlashcardGenerator from "../components/ai/FlashcardGenerator";
import Leaderboard from "../components/battle/Leaderboard";
import BadgesList, { BADGES } from "../components/battle/BadgesList";
import MultiplayerGame from "../components/battle/MultiplayerGame";
import CoopGame from "../components/battle/CoopGame";
import Pokedex from "../components/battle/Pokedex";
import PokemonCatchAnimation from "../components/battle/PokemonCatchAnimation";
import TrainingGym from "../components/battle/TrainingGym";
import LoginScreen from "../components/battle/LoginScreen";
import RecentAttempts from "../components/battle/RecentAttempts";
import TrainerInfoBox from "../components/battle/TrainerInfoBox";
import ProfileTab from "@/components/profile/ProfileTab";
import { canEvolve, getEvolution, getRequiredItem, EVOLVED_POKEMON } from "../components/battle/EvolutionData";
import { updateQuestionMastery, getQuestionsForReview, getTotalReviewCount, getReviewCountsByUnit } from "../components/battle/SpacedRepetition";
import { calculateCoinReward, calculateXpReward, calculateBattleDrops, mergeDropsIntoInventory } from "../components/battle/EconomySystem";
import DailyLoginBonus, { getDailyLoginReward, checkStreakMilestone, shouldShowDailyBonus, calculateNewStreak } from "../components/battle/DailyLoginBonus";

// Helper to find avatar by ID (checks both AVATARS and EVOLVED_POKEMON)
const findAvatarById = (id) => {
  if (!id) return AVATARS[0];
  
  const baseAvatar = AVATARS.find(a => a.id === id);
  if (baseAvatar) return baseAvatar;
  
  const evolvedPokemon = EVOLVED_POKEMON[id];
  if (evolvedPokemon) {
    return {
      id: evolvedPokemon.id,
      name: evolvedPokemon.name,
      img: evolvedPokemon.img,
      type: evolvedPokemon.type,
      stats: evolvedPokemon.stats || { hp: 20, atk: 5, def: 5, spd: 5, spatk: 5, spdef: 5 },
      ability: evolvedPokemon.ability,
      unlockReq: evolvedPokemon.unlockReq
    };
  }
  
  return AVATARS[0]; // Default to Pikachu
};
import _ from 'lodash';
import { Trophy, User, History, BarChart, ShoppingBag, Backpack, Coins, FlaskConical, LogOut, Home, Sparkles, Brain, Shirt, Palette, RefreshCw, Users, Flame, Swords, BookOpen, CircleDot, Pencil, Clock, RotateCcw } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ITEMS, OUTFITS, AURAS, SPRITES, AVATARS } from "../components/battle/GameConstants";

// Auto-size question text component
function AutoSizeQuestion({ question }) {
  const containerRef = React.useRef(null);
  const textRef = React.useRef(null);
  const [fontSize, setFontSize] = React.useState(16);

  React.useEffect(() => {
    if (!containerRef.current || !textRef.current || !question) return;
    
    setFontSize(16);
    
    requestAnimationFrame(() => {
      if (!containerRef.current || !textRef.current) return;
      
      const container = containerRef.current;
      const text = textRef.current;
      
      let currentSize = 16;
      const minSize = 10;
      
      while (currentSize > minSize) {
        text.style.fontSize = `${currentSize}px`;
        
        if (text.scrollHeight <= container.clientHeight) {
          break;
        }
        currentSize -= 1;
      }
      
      setFontSize(currentSize);
    });
  }, [question]);

  return (
    <div ref={containerRef} className="flex-1 overflow-hidden min-h-0">
      <p 
        ref={textRef}
        className="font-bold leading-tight"
        style={{ fontSize: `${fontSize}px` }}
        dangerouslySetInnerHTML={{ __html: question }}
      />
    </div>
  );
}

// Topic List
const TOPICS = [
  "Topic 1 - Planet Earth",
  "Topic 2 - Microscopic World (I)",
  "Topic 3 - Metals",
  "Topic 4 - Acids and Bases",
  "Topic 5 - Fossil Fuels and Carbon Compounds",
  "Topic 6 - Microscopic World (II)",
  "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis",
  "Topic 8 - Chemical Reactions and Energy",
  "Topic 9 - Rate of Reaction",
  "Topic 10 - Chemical Equilibrium",
  "Topic 11 - Chemistry of Carbon Compounds",
  "Topic 12 - Patterns in the Chemical World",
  "Elective 1 - Industrial Chemistry",
  "Elective 3 - Analytical Chemistry",
  "Mixed Review"
];

// Extract clear enemy names from the Unit Title (Traditional Chinese)
const ENEMY_NAMES = {
  "Topic 1 - Planet Earth": "固拉多 (Groudon)",
  "Topic 2 - Microscopic World (I)": "單卵細胞球 (Solosis)",
  "Topic 3 - Metals": "小拳石 (Geodude)",
  "Topic 4 - Acids and Bases": "臭泥 (Muk)",
  "Topic 5 - Fossil Fuels and Carbon Compounds": "化石翼龍 (Aerodactyl)",
  "Topic 6 - Microscopic World (II)": "霹靂蛋 (Voltorb)",
  "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis": "小磁怪 (Magnemite)",
  "Topic 8 - Chemical Reactions and Energy": "火暴獸 (Typhlosion)",
  "Topic 9 - Rate of Reaction": "閃電鳥 (Zapdos)",
  "Topic 10 - Chemical Equilibrium": "天秤偶 (Baltoy)",
  "Topic 11 - Chemistry of Carbon Compounds": "瓦斯彈 (Koffing)",
  "Topic 12 - Patterns in the Chemical World": "大岩蛇 (Onix)",
  "Elective 1 - Industrial Chemistry": "巨鉗螳螂 (Scizor)",
  "Elective 3 - Analytical Chemistry": "胡地 (Alakazam)",
  "Mixed Review": "超夢夢 (Mewtwo)",
  "Review Session": "引夢貘人 (Hypno)"
};

// Map Unit to Catchable Avatar ID - must match the enemy sprite for each topic
const UNIT_CATCH_MAP = {
  "Topic 1 - Planet Earth": "groudon",
  "Topic 2 - Microscopic World (I)": "solosis",
  "Topic 3 - Metals": "geodude",
  "Topic 4 - Acids and Bases": "muk",
  "Topic 5 - Fossil Fuels and Carbon Compounds": "aerodactyl",
  "Topic 6 - Microscopic World (II)": "voltorb",
  "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis": "magnemite",
  "Topic 8 - Chemical Reactions and Energy": "typhlosion",
  "Topic 9 - Rate of Reaction": "zapdos",
  "Topic 10 - Chemical Equilibrium": "baltoy",
  "Topic 11 - Chemistry of Carbon Compounds": "koffing",
  "Topic 12 - Patterns in the Chemical World": "onix",
  "Elective 1 - Industrial Chemistry": "scizor",
  "Elective 3 - Analytical Chemistry": "alakazam",
  "Mixed Review": "mewtwo"
};

const CAMPAIGN_ORDER_FULL = [
  "Topic 1 - Planet Earth",
  "Topic 2 - Microscopic World (I)",
  "Topic 3 - Metals",
  "Topic 4 - Acids and Bases",
  "Topic 5 - Fossil Fuels and Carbon Compounds",
  "Topic 6 - Microscopic World (II)",
  "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis",
  "Topic 8 - Chemical Reactions and Energy",
  "Topic 9 - Rate of Reaction",
  "Topic 10 - Chemical Equilibrium",
  "Topic 11 - Chemistry of Carbon Compounds",
  "Topic 12 - Patterns in the Chemical World"
];

// Allowed email domains
const ALLOWED_EMAIL_DOMAINS = ['@bwlss.edu.hk', '@gmail.com', '@hotmail.com', '@yahoo.com', '@yahoo.com.hk'];

const isEmailDomainValid = (email) => {
  if (!email) return false;
  const lowerEmail = email.toLowerCase();
  return ALLOWED_EMAIL_DOMAINS.some(domain => lowerEmail.endsWith(domain));
};

// Local Storage Keys
const STORAGE_KEYS = {
  PLAYER_NAME: 'chembattle_player_name',
  PLAYER_EMAIL: 'chembattle_player_email',
  PLAYER_AVATAR: 'chembattle_player_avatar',
  TRAINER_OUTFIT: 'chembattle_trainer_outfit',
  AURA: 'chembattle_aura',
  DIFFICULTY: 'chembattle_difficulty',
  CAMPAIGN_INDEX: 'chembattle_campaign_index',
};

// Load saved data from localStorage
const loadFromLocalStorage = () => {
  try {
    return {
      name: localStorage.getItem(STORAGE_KEYS.PLAYER_NAME) || '',
      email: localStorage.getItem(STORAGE_KEYS.PLAYER_EMAIL) || '',
      avatarId: localStorage.getItem(STORAGE_KEYS.PLAYER_AVATAR) || 'pikachu',
      trainerOutfit: localStorage.getItem(STORAGE_KEYS.TRAINER_OUTFIT) || 'default_trainer',
      aura: localStorage.getItem(STORAGE_KEYS.AURA) || 'none',
      difficulty: localStorage.getItem(STORAGE_KEYS.DIFFICULTY) || 'Medium',
      campaignIndex: parseInt(localStorage.getItem(STORAGE_KEYS.CAMPAIGN_INDEX) || '0', 10),
    };
  } catch (e) {
    console.error('Failed to load from localStorage:', e);
    return null;
  }
};

// Save data to localStorage
const saveToLocalStorage = (data) => {
  try {
    if (data.name) localStorage.setItem(STORAGE_KEYS.PLAYER_NAME, data.name);
    if (data.email) localStorage.setItem(STORAGE_KEYS.PLAYER_EMAIL, data.email);
    if (data.avatarId) localStorage.setItem(STORAGE_KEYS.PLAYER_AVATAR, data.avatarId);
    if (data.trainerOutfit) localStorage.setItem(STORAGE_KEYS.TRAINER_OUTFIT, data.trainerOutfit);
    if (data.aura) localStorage.setItem(STORAGE_KEYS.AURA, data.aura);
    if (data.difficulty) localStorage.setItem(STORAGE_KEYS.DIFFICULTY, data.difficulty);
    if (typeof data.campaignIndex === 'number') localStorage.setItem(STORAGE_KEYS.CAMPAIGN_INDEX, data.campaignIndex.toString());
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
};

// CSS for inline images in questions - respect saved width/style attributes
const questionImageStyles = `
  .question-content img,
  .option-content img {
    display: inline-block !important;
    vertical-align: middle;
    margin: 2px 4px;
    height: auto !important;
  }
  .question-content p {
    display: block;
    margin-bottom: 0.5em;
  }
  .option-content p {
    display: block;
    margin-bottom: 0.25em;
  }
  .question-content,
  .option-content {
    white-space: pre-wrap;
  }
  .question-content br,
  .option-content br {
    display: block;
    content: "";
    margin-top: 0.5em;
  }
  .question-content table,
  .option-content table {
    border-collapse: collapse;
    margin: 8px 0;
    display: table;
  }
  .question-content td,
  .question-content th,
  .option-content td,
  .option-content th {
    border: 1px solid #000;
    padding: 4px 8px;
  }
`;

export default function ChemistryBattlePage() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    
    // Inactivity tracking
    const [showInactivityWarning, setShowInactivityWarning] = useState(false);
    const [timeUntilLogout, setTimeUntilLogout] = useState(300); // 5 minutes in seconds
    const lastActivityRef = React.useRef(Date.now());
    const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes
    const WARNING_BEFORE = 5 * 60 * 1000; // 5 minutes before
    const [activeTab, setActiveTab] = useState("game");
    const [gameState, setGameState] = useState('menu'); // menu, shop, intro, battle, turnResult, win, lose, multiplayer
    const [gameMode, setGameMode] = useState('single'); // single, campaign, practice
    const [campaignIndex, setCampaignIndex] = useState(() => {
      const saved = localStorage.getItem(STORAGE_KEYS.CAMPAIGN_INDEX);
      return saved ? parseInt(saved, 10) : 0;
    });
    const [campaignXpTotal, setCampaignXpTotal] = useState(0);
    const [shuffledCampaignTopics, setShuffledCampaignTopics] = useState([]);
    const [difficulty, setDifficulty] = useState(() => {
      return localStorage.getItem(STORAGE_KEYS.DIFFICULTY) || 'Medium';
    });

    // Player state starts empty - will be populated by checkExistingLogin or handleLogin
    const [player, setPlayer] = useState({ 
      name: '', 
      email: '', 
      gameName: '',
      avatar: AVATARS[0], 
      hp: 5, 
      maxHp: 5,
      coins: 0,
      inventory: {},
      trainerOutfit: 'default_trainer',
      aura: 'none',
      unlockedAvatars: ['pikachu'],
      pokemonProgress: {},
      unlockedOutfits: ['default_trainer'],
      unlockedAuras: ['none'],
      level: 1,
      xp: 0,
      correctQuestionIds: [],
      questionMastery: {},
      badges: [],
      currentStreak: 0,
      bestStreak: 0
      });
  const [enemy, setEnemy] = useState({ unit: '', name: '', image: '', hp: 10, maxHp: 10, difficulty: 'Medium', level: 5 });
  const [xpGained, setXpGained] = useState(0);
  const [pokemonXpGained, setPokemonXpGained] = useState(0);
  const [challengeSet, setChallengeSet] = useState(null);
  const [leveledUp, setLeveledUp] = useState(false);
  const [newBadges, setNewBadges] = useState([]); // To track badges earned in current session/game

  // Fetch user's class and allowed topics
  const { data: userClass } = useQuery({
    queryKey: ['userClass', player.email],
    queryFn: async () => {
      if (!player.email) return null;
      const classes = await base44.entities.Class.list(null, 100);
      return classes.find(c => c.students && c.students.includes(player.email));
    },
    enabled: !!player.email && isLoggedIn,
  });

  const { data: allowedTopics = [] } = useQuery({
    queryKey: ['allowedTopics', userClass?.id],
    queryFn: async () => {
      if (!userClass?.id) return [];
      const accessRecords = await base44.entities.TopicAccess.filter({ classId: userClass.id }, null, 500);
      return accessRecords.filter(a => a.enabled).map(a => a.topic);
    },
    enabled: !!userClass?.id,
  });

  // Fetch DB Questions - cache for longer since questions rarely change
  const { data: dbQuestions = [], isLoading: isLoadingQuestions } = useQuery({
      queryKey: ['questions'],
      queryFn: async () => {
        const questions = await base44.entities.Question.list(null, 500);
        console.log('Loaded questions:', questions?.length);
        return questions || [];
      },
      staleTime: 30 * 60 * 1000, // 30 minutes
      cacheTime: 60 * 60 * 1000, // 1 hour
  });

  // Fetch Past Paper Questions
  const { data: pastPaperQuestions = [] } = useQuery({
      queryKey: ['pastPaperQuestions'],
      queryFn: async () => {
        const questions = await base44.entities.PastPaperQuestion.list(null, 500);
        console.log('Loaded past paper questions:', questions?.length);
        return questions || [];
      },
      staleTime: 30 * 60 * 1000,
      cacheTime: 60 * 60 * 1000,
  });

  const allQuestions = React.useMemo(() => [...(dbQuestions || []), ...(pastPaperQuestions || [])], [dbQuestions, pastPaperQuestions]);

  // Filter campaign order to only include topics that have questions
  const CAMPAIGN_ORDER = React.useMemo(() => {
    if (!allQuestions || allQuestions.length === 0) return CAMPAIGN_ORDER_FULL;
    return CAMPAIGN_ORDER_FULL.filter(topic => allQuestions.some(q => q.unit === topic));
  }, [allQuestions]);

  // Leveling Logic
  const getXpForNextLevel = (lvl) => Math.floor(100 * Math.pow(lvl, 1.5));
  const getPokemonXpForNextLevel = (lvl) => Math.floor(50 * Math.pow(lvl, 1.3)); // Easier than player
  const POKEMON_MAX_LEVEL = 50;

  const getStatsAtLevel = (baseStats, lvl) => {
         const defaultStats = { hp: 20, atk: 5, def: 5, spd: 5, spatk: 5, spdef: 5 };
         if (!baseStats) return defaultStats;
         return {
            hp: (baseStats.hp || defaultStats.hp) + (lvl - 1) * 2,
            atk: Math.floor((baseStats.atk || defaultStats.atk) * (1 + lvl * 0.05)),
            def: Math.floor((baseStats.def || defaultStats.def) * (1 + lvl * 0.05)),
            spd: Math.floor((baseStats.spd || defaultStats.spd) * (1 + lvl * 0.05)),
            spatk: Math.floor((baseStats.spatk || defaultStats.spatk) * (1 + lvl * 0.05)),
            spdef: Math.floor((baseStats.spdef || defaultStats.spdef) * (1 + lvl * 0.05))
         };
      };
  
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [maxAttempts, setMaxAttempts] = useState(15);
  const [turnFeedback, setTurnFeedback] = useState('');
  const [mistakes, setMistakes] = useState(0);
  const [showInventory, setShowInventory] = useState(false);
  const [removedOptions, setRemovedOptions] = useState([]); // For hint lens
  const [questionLog, setQuestionLog] = useState([]); // Log of answered questions
  const [battleStartTime, setBattleStartTime] = useState(null); // Track battle start time
  const [battleTime, setBattleTime] = useState(0); // Current battle time in seconds
  
  // Combat Status State
  const [playerStatus, setPlayerStatus] = useState([]); // ['attack_boost']
  const [enemyStatus, setEnemyStatus] = useState([]);   // ['paralysis']

  // Catch State
  const [catchOpportunity, setCatchOpportunity] = useState(null); // ID of Pokemon
  const [catchState, setCatchState] = useState('idle'); // idle, throwing, caught, escaped
  const [catchAttempts, setCatchAttempts] = useState(1); // Base 1 attempt per battle
  const [catchBonus, setCatchBonus] = useState(0); // Bonus catch rate from items

  // Training State
  const [trainingPokemon, setTrainingPokemon] = useState(null);
          const [showEvolution, setShowEvolution] = useState(null);
          const [evolutionItem, setEvolutionItem] = useState(null);
          const [showUsernameDialog, setShowUsernameDialog] = useState(false);
          const [newUsername, setNewUsername] = useState('');
          const [showTeacherDialog, setShowTeacherDialog] = useState(false);
          const [showMissingInfoDialog, setShowMissingInfoDialog] = useState(false);
          const [missingInfoRealName, setMissingInfoRealName] = useState('');
          const [missingInfoGameName, setMissingInfoGameName] = useState('');
          const [teacherPassword, setTeacherPassword] = useState('');
          const [teacherPasswordError, setTeacherPasswordError] = useState('');
          const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
          const [duplicateAccounts, setDuplicateAccounts] = useState([]);
          const [pendingLoginEmail, setPendingLoginEmail] = useState('');
          const [showDailyBonus, setShowDailyBonus] = useState(false);
          const [dailyBonusReward, setDailyBonusReward] = useState(null);
          const [dailyBonusMilestone, setDailyBonusMilestone] = useState(null);
          const [playerLoginStreak, setPlayerLoginStreak] = useState(0);
          const [showPushMessage, setShowPushMessage] = useState(false);
          const [currentPushMessage, setCurrentPushMessage] = useState(null);

  // Handle Evolution with item consumption and level reset
  const handleEvolution = async (pokemon, itemUsed) => {
    const evolvedId = getEvolution(pokemon.id, itemUsed);
    if (!evolvedId) return;

    // Check if item is required and consume it
    if (itemUsed) {
      const newInventory = { ...player.inventory };
      if (newInventory[itemUsed] && newInventory[itemUsed] > 0) {
        newInventory[itemUsed] -= 1;
        if (newInventory[itemUsed] <= 0) delete newInventory[itemUsed];
        setPlayer(p => ({ ...p, inventory: newInventory }));

        // Save inventory to DB
        const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
        if (userRecord && userRecord.length > 0) {
          await base44.entities.UserPokemon.update(userRecord[0].id, { inventory: newInventory });
        }
      }
    }

    setEvolutionItem(itemUsed);
    setShowEvolution(pokemon);
  };

  // Visual state
  const [battleAnimation, setBattleAnimation] = useState('idle'); // idle, playerAttack, enemyAttack
  const [itemAnimation, setItemAnimation] = useState(null); // { type: 'heal', icon: '🧪' }
  
  // My Progress Data - refetch on login
  const { data: myResults = [], refetch: refetchMyResults, isLoading: isLoadingResults } = useQuery({
    queryKey: ['myGameResults', player.email, isLoggedIn],
    queryFn: async () => {
      if (!player.email) return [];
      const results = await base44.entities.GameResult.filter({ playerEmail: player.email }, '-created_date', 100);
      return results || [];
    },
    enabled: !!player.email && isLoggedIn,
    staleTime: 0, // Always refetch
    refetchOnMount: true,
  });

  // Unlocked Pokemon Data & Inventory - only used for isAvatarUnlocked check
  // Disable automatic refetch to prevent overwriting local state
  const { data: userPokemon, refetch: refetchUserPokemon } = useQuery({
    queryKey: ['userPokemon', player.email],
    queryFn: async () => {
       const res = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
       return res[0] || { unlockedAvatars: ['pikachu'], coins: 0, inventory: {}, pokemonProgress: {} };
    },
    enabled: !!player.email && isLoggedIn,
    initialData: { unlockedAvatars: ['pikachu'], coins: 0, inventory: {}, pokemonProgress: {} },
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    staleTime: Infinity
  });

  // Fetch Challenge Sets - cache to speed up transitions
  const { data: publishedChallenges } = useQuery({
      queryKey: ['publishedChallenges'],
      queryFn: () => base44.entities.ChallengeSet.filter({ status: 'published' }, '-created_date', 20),
      initialData: [],
      staleTime: 10 * 60 * 1000, // 10 minutes
      cacheTime: 30 * 60 * 1000, // 30 minutes
  });

  // Fetch Update Logs from database
  const { data: updateLogs = [], isLoading: isLoadingUpdateLogs } = useQuery({
      queryKey: ['updateLogs'],
      queryFn: () => base44.entities.UpdateLog.list('-order', 50),
      staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch active push messages
  const { data: pushMessages = [] } = useQuery({
      queryKey: ['activePushMessages'],
      queryFn: () => base44.entities.PushMessage.filter({ isActive: true }, '-created_date', 10),
      staleTime: 60 * 1000, // 1 minute
      enabled: isLoggedIn && !!player.email,
  });

  // Check for unseen push messages after login - only run once per login session
  const hasShownPushMessage = useRef(false);
  useEffect(() => {
    if (!isLoggedIn || !player.email || pushMessages.length === 0) return;
    if (hasShownPushMessage.current) return; // Already shown this session
    
    // Find the first active message that the user hasn't seen
    // Use case-insensitive email comparison
    const playerEmailLower = player.email.toLowerCase();
    const unseenMessage = pushMessages.find(msg => {
      if (!msg.isActive) return false;
      const seenByLower = (msg.seenBy || []).map(e => e.toLowerCase());
      return !seenByLower.includes(playerEmailLower);
    });
    
    if (unseenMessage) {
      hasShownPushMessage.current = true;
      setCurrentPushMessage(unseenMessage);
      setShowPushMessage(true);
    }
  }, [isLoggedIn, player.email, pushMessages]);

  // Handle closing push message and marking as seen
  const handleClosePushMessage = async () => {
    if (currentPushMessage && player.email) {
      try {
        // Use lowercase email to ensure consistency
        const playerEmailLower = player.email.toLowerCase();
        const existingSeenBy = (currentPushMessage.seenBy || []).map(e => e.toLowerCase());
        
        // Only add if not already in the list (case-insensitive check)
        if (!existingSeenBy.includes(playerEmailLower)) {
          const updatedSeenBy = [...(currentPushMessage.seenBy || []), player.email];
          await base44.entities.PushMessage.update(currentPushMessage.id, { seenBy: updatedSeenBy });
        }
      } catch (e) {
        console.error('Failed to mark message as seen:', e);
      }
    }
    setShowPushMessage(false);
    setCurrentPushMessage(null);
  };

  // NOTE: We no longer sync from userPokemon query to player state automatically.
  // Player state is loaded directly in handleLogin and checkExistingLogin.
  // This prevents the query refetch from overwriting local state after battles.

  // Auto-save player profile to localStorage when it changes (only when logged in)
  useEffect(() => {
    if (isLoggedIn && player.email) {
      saveToLocalStorage({
        name: player.name,
        email: player.email,
        avatarId: player.avatar?.id,
        trainerOutfit: player.trainerOutfit,
        aura: player.aura,
      });
    }
  }, [isLoggedIn, player.name, player.email, player.avatar?.id, player.trainerOutfit, player.aura]);

  // Handle selecting account from duplicates
  const handleSelectAccount = async (selectedAccount) => {
    try {
      // Delete all other accounts for this email
      const allAccounts = await base44.entities.UserPokemon.filter({ userEmail: pendingLoginEmail }, '-created_date', 100);
      for (const acc of allAccounts) {
        if (acc.id !== selectedAccount.id) {
          await base44.entities.UserPokemon.delete(acc.id);
        }
      }
      
      // Now login with the selected account
      setShowDuplicateDialog(false);
      setDuplicateAccounts([]);
      
      const userData = selectedAccount;
      const savedAvatarId = localStorage.getItem(STORAGE_KEYS.PLAYER_AVATAR) || 'pikachu';
      
      // Calculate level from game results
      const gameResults = await base44.entities.GameResult.filter({ playerEmail: pendingLoginEmail }, '-datePlayed', 500);
      let totalXpFromResults = gameResults.reduce((sum, r) => sum + (r.xpGained || 0), 0);
      let calculatedLevel = 1;
      let calculatedXp = totalXpFromResults;
      
      while (true) {
        const req = Math.floor(100 * Math.pow(calculatedLevel, 1.5));
        if (calculatedXp >= req) {
          calculatedXp -= req;
          calculatedLevel++;
        } else {
          break;
        }
      }
      
      const finalLevel = Math.max(userData.level || 1, calculatedLevel);
      const finalXp = finalLevel === calculatedLevel ? calculatedXp : (userData.xp || 0);
      
      let lastUsedAvatarId = localStorage.getItem(STORAGE_KEYS.PLAYER_AVATAR);
      if (!lastUsedAvatarId || lastUsedAvatarId === 'pikachu') {
        const recentBattle = gameResults.find(r => r.avatarUsed && r.avatarUsed !== 'pikachu');
        if (recentBattle?.avatarUsed) {
          lastUsedAvatarId = recentBattle.avatarUsed;
          localStorage.setItem(STORAGE_KEYS.PLAYER_AVATAR, lastUsedAvatarId);
        }
      }
      
      const avatarToUse = lastUsedAvatarId ? findAvatarById(lastUsedAvatarId) : AVATARS[0];
      
      setPlayer({
        email: pendingLoginEmail,
        name: userData.realName || pendingLoginEmail,
        gameName: userData.gameName || '',
        coins: userData.coins || 0,
        inventory: userData.inventory || {},
        trainerOutfit: userData.trainerOutfit || 'default_trainer',
        aura: userData.aura || 'none',
        unlockedAvatars: userData.unlockedAvatars || ['pikachu'],
        unlockedOutfits: userData.unlockedOutfits || ['default_trainer'],
        unlockedAuras: userData.unlockedAuras || ['none'],
        level: finalLevel,
        xp: finalXp,
        correctQuestionIds: userData.correctQuestionIds || [],
        badges: userData.badges || [],
        currentStreak: userData.currentStreak || 0,
        bestStreak: userData.bestStreak || 0,
        pokemonProgress: userData.pokemonProgress || {},
        avatar: avatarToUse,
        hp: 5,
        maxHp: 5
      });
      
      saveToLocalStorage({ email: pendingLoginEmail, name: userData.realName });
      setIsLoggedIn(true);
      setPendingLoginEmail('');
    } catch (err) {
      console.error("Error selecting account:", err);
      alert("Failed to select account. Please try again.");
    }
  };

  // Handle login
  const handleLogin = async (loginData) => {
    console.log("handleLogin called with:", loginData.email, "isNewUser:", loginData.isNewUser);
    
    // Prevent multiple simultaneous login attempts
    if (isLoggingIn) {
      console.log("Already logging in, skipping...");
      return;
    }
    
    // Mark as checked to prevent auto-login from interfering
    hasCheckedLogin.current = true;
    autoLoginAborted.current = true;
    setIsLoggingIn(true);
    
    try {
      // Check if user exists - get ALL records for this email
      const existingUsers = await base44.entities.UserPokemon.filter({ userEmail: loginData.email }, '-created_date', 100);
      console.log("Found existing users:", existingUsers?.length || 0);

      if (existingUsers && existingUsers.length > 1) {
        // Multiple accounts found - auto-select the one with highest level/most progress
        console.log("Multiple accounts found, auto-selecting best one...");
        const bestAccount = existingUsers.reduce((best, current) => {
          const bestScore = (best.level || 1) * 1000 + (best.xp || 0) + (best.coins || 0);
          const currentScore = (current.level || 1) * 1000 + (current.xp || 0) + (current.coins || 0);
          return currentScore > bestScore ? current : best;
        }, existingUsers[0]);
        
        // Delete all other accounts
        for (const acc of existingUsers) {
          if (acc.id !== bestAccount.id) {
            try {
              await base44.entities.UserPokemon.delete(acc.id);
            } catch (e) {
              console.error("Failed to delete duplicate:", e);
            }
          }
        }
        
        // Continue with the best account as if it was the only one
        existingUsers.length = 0;
        existingUsers.push(bestAccount);
      }
      
      if (existingUsers && existingUsers.length >= 1) {
        // Existing user - load their data (FULL REPLACE, not merge)
        const userData = existingUsers[0];
        const savedAvatarId = localStorage.getItem(STORAGE_KEYS.PLAYER_AVATAR) || 'pikachu';
                      const savedAvatar = findAvatarById(savedAvatarId);

                      // Calculate level and XP from GameResult records (more reliable)
                      const gameResults = await base44.entities.GameResult.filter({ playerEmail: loginData.email }, '-created_date', 500);
        let totalXpFromResults = gameResults.reduce((sum, r) => sum + (r.xpGained || 0), 0);
        let calculatedLevel = 1;
        let calculatedXp = totalXpFromResults;
        
        // Level up calculation
        while (true) {
          const req = Math.floor(100 * Math.pow(calculatedLevel, 1.5));
          if (calculatedXp >= req) {
            calculatedXp -= req;
            calculatedLevel++;
          } else {
            break;
          }
        }
        
        // Use calculated values if they're higher than stored (fixes reset issues)
        const finalLevel = Math.max(userData.level || 1, calculatedLevel);
        const finalXp = finalLevel === calculatedLevel ? calculatedXp : (userData.xp || 0);
        
        // Load last used avatar from most recent battle (gameResults is already sorted by -datePlayed)
        // The first entry is the most recent battle
        const mostRecentBattle = gameResults[0];
        let lastUsedAvatarId = mostRecentBattle?.avatarUsed || localStorage.getItem(STORAGE_KEYS.PLAYER_AVATAR) || 'pikachu';

        // Verify the avatar is unlocked before using it
        const unlockedAvatars = userData.unlockedAvatars || ['pikachu'];
        if (lastUsedAvatarId && !unlockedAvatars.includes(lastUsedAvatarId) && !EVOLVED_POKEMON[lastUsedAvatarId]) {
          // Avatar not unlocked, fall back to pikachu or first unlocked
          lastUsedAvatarId = unlockedAvatars[0] || 'pikachu';
        }
        
        // Save to localStorage for consistency
        localStorage.setItem(STORAGE_KEYS.PLAYER_AVATAR, lastUsedAvatarId);

        const avatarToUse = findAvatarById(lastUsedAvatarId);

        // Prepare player data
        const playerData = {
          email: loginData.email,
          name: userData.realName || loginData.email,
          gameName: userData.gameName || '',
          coins: userData.coins || 0,
          inventory: userData.inventory || {},
          trainerOutfit: userData.trainerOutfit || 'default_trainer',
          aura: userData.aura || 'none',
          unlockedAvatars: userData.unlockedAvatars || ['pikachu'],
          unlockedOutfits: userData.unlockedOutfits || ['default_trainer'],
          unlockedAuras: userData.unlockedAuras || ['none'],
          level: finalLevel,
          xp: finalXp,
          correctQuestionIds: userData.correctQuestionIds || [],
          questionMastery: userData.questionMastery || {},
          badges: userData.badges || [],
          currentStreak: userData.currentStreak || 0,
          bestStreak: userData.bestStreak || 0,
          pokemonProgress: userData.pokemonProgress || {},
          avatar: avatarToUse,
          hp: 5,
          maxHp: 5
        };

                        // Also update the UserPokemon record if calculated is higher
                        if (calculatedLevel > (userData.level || 1)) {
                          await base44.entities.UserPokemon.update(userData.id, { level: finalLevel, xp: finalXp });
                        }

                        saveToLocalStorage({ email: loginData.email, name: userData.realName });
                        console.log("Login successful, setting isLoggedIn to true");
                        
                        // Set player data and login status together
                        setPlayer(playerData);
                        setIsLoggedIn(true);
                        setIsLoggingIn(false);

                        // Check for daily login bonus
                        if (shouldShowDailyBonus(userData.lastLoginDate)) {
                          const newStreak = calculateNewStreak(userData.lastLoginDate, userData.loginStreak || 0);
                          setPlayerLoginStreak(newStreak);
                          const reward = getDailyLoginReward(newStreak);
                          const milestone = checkStreakMilestone(newStreak);
                          setDailyBonusReward(reward);
                          setDailyBonusMilestone(milestone);
                          setShowDailyBonus(true);
                        }

                        // Check if user is missing real name or game name
                        const isMissingRealName = !userData.realName || userData.realName.trim() === '' || userData.realName.trim() === '-';
                        const isMissingGameName = !userData.gameName || userData.gameName.trim() === '' || userData.gameName.trim() === '-';

                        if (isMissingRealName || isMissingGameName) {
                          setMissingInfoRealName(isMissingRealName ? '' : userData.realName);
                          setMissingInfoGameName(isMissingGameName ? '' : userData.gameName);
                          setShowMissingInfoDialog(true);
                        }
                        return;
      } else if (loginData.isNewUser) {
        // New user registration - the email check already happened above (existingUsers)
        // If we reach here, we know there are no existing users
        // New user - create record
        await base44.entities.UserPokemon.create({
          userEmail: loginData.email,
          realName: loginData.realName,
          gameName: loginData.gameName,
          coins: 0,
          level: 1,
          xp: 0,
          unlockedAvatars: ['pikachu'],
          unlockedOutfits: ['default_trainer'],
          unlockedAuras: ['none'],
          inventory: {},
          badges: [],
          currentStreak: 0,
          bestStreak: 0,
          pokemonProgress: {}
        });
        
        const newPlayerData = {
          email: loginData.email,
          name: loginData.realName,  // Real name
          gameName: loginData.gameName,  // In-game name
          level: 1,
          xp: 0,
          coins: 0,
          inventory: {},
          trainerOutfit: 'default_trainer',
          aura: 'none',
          unlockedAvatars: ['pikachu'],
          unlockedOutfits: ['default_trainer'],
          unlockedAuras: ['none'],
          correctQuestionIds: [],
          badges: [],
          currentStreak: 0,
          bestStreak: 0,
          pokemonProgress: {},
          avatar: AVATARS[0],
          hp: 5,
          maxHp: 5
        };
        
        saveToLocalStorage({ email: loginData.email, name: loginData.realName });
        console.log("New user created, setting isLoggedIn to true");
        
        // Set both player data and login status together
        setPlayer(newPlayerData);
        setIsLoggedIn(true);
        setIsLoggingIn(false);
      } else {
        // User tried to login but doesn't exist
        setIsLoggingIn(false);
        if (loginData.setError) {
          loginData.setError("Account not found. Please click 'Register' to create an account.");
        } else {
          alert("Account not found. Please register first.");
        }
        return; // Important: return here to prevent finally from running after setError
      }
    } catch (err) {
      console.error("Login error:", err);
      setIsLoggingIn(false);
      if (loginData.setError) {
        loginData.setError("Login failed. Please try again.");
      } else {
        alert("Login failed. Please try again.");
      }
    }
  };

  // Inactivity timer effect
  useEffect(() => {
    if (!isLoggedIn) return;

    const resetActivity = () => {
      lastActivityRef.current = Date.now();
      if (showInactivityWarning) {
        setShowInactivityWarning(false);
        setTimeUntilLogout(300);
      }
    };

    // Listen for user activity
    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => window.addEventListener(event, resetActivity));

    // Check inactivity every second
    const interval = setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      const timeLeft = INACTIVITY_TIMEOUT - elapsed;

      if (timeLeft <= 0) {
        // Force logout - clear all data
        localStorage.removeItem(STORAGE_KEYS.PLAYER_EMAIL);
        localStorage.removeItem(STORAGE_KEYS.PLAYER_NAME);
        localStorage.removeItem(STORAGE_KEYS.PLAYER_AVATAR);
        localStorage.removeItem(STORAGE_KEYS.TRAINER_OUTFIT);
        localStorage.removeItem(STORAGE_KEYS.AURA);
        setIsLoggedIn(false);
        setIsLoggingIn(false);
        setPlayer({ 
          name: '', 
          email: '', 
          gameName: '',
          avatar: AVATARS[0], 
          hp: 5, 
          maxHp: 5,
          coins: 0,
          inventory: {},
          trainerOutfit: 'default_trainer',
          aura: 'none',
          unlockedAvatars: ['pikachu'],
          pokemonProgress: {},
          unlockedOutfits: ['default_trainer'],
          unlockedAuras: ['none'],
          level: 1,
          xp: 0,
          correctQuestionIds: [],
          questionMastery: {},
          badges: [],
          currentStreak: 0,
          bestStreak: 0
        });
        // Reset hasCheckedLogin so auto-login can work again on next page load
        hasCheckedLogin.current = false;
        setShowInactivityWarning(false);
        setGameState('menu');
      } else if (timeLeft <= WARNING_BEFORE && !showInactivityWarning) {
        // Show warning
        setShowInactivityWarning(true);
        setTimeUntilLogout(Math.ceil(timeLeft / 1000));
      } else if (showInactivityWarning) {
        // Update countdown
        setTimeUntilLogout(Math.ceil(timeLeft / 1000));
      }
    }, 1000);

    return () => {
      events.forEach(event => window.removeEventListener(event, resetActivity));
      clearInterval(interval);
    };
  }, [isLoggedIn, showInactivityWarning]);

  // Update lastActiveDate periodically while user is in the game
  useEffect(() => {
    if (!isLoggedIn || !player.email) return;
    
    const updateActiveStatus = async () => {
      try {
        const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
        if (userRecord && userRecord.length > 0) {
          await base44.entities.UserPokemon.update(userRecord[0].id, { 
            lastActiveDate: new Date().toISOString() 
          });
        }
      } catch (e) {
        console.error("Failed to update active status:", e);
      }
    };
    
    // Update immediately on login
    updateActiveStatus();
    
    // Then update every 30 seconds
    const interval = setInterval(updateActiveStatus, 30000);
    
    return () => clearInterval(interval);
  }, [isLoggedIn, player.email]);

  // Check if already logged in on mount - runs only once
  const hasCheckedLogin = useRef(false);
  const autoLoginAborted = useRef(false);
  useEffect(() => {
    // Skip if already checked (prevents double-check on mount)
    if (hasCheckedLogin.current) return;
    
    // Mark as checked immediately to prevent any re-runs
    hasCheckedLogin.current = true;
    
    const checkExistingLogin = async () => {
      const saved = loadFromLocalStorage();
      if (!saved?.email) {
        // No saved email, nothing to do
        setIsLoggingIn(false);
        return;
      }
      
      console.log("Auto-login attempt for:", saved.email);
      
      try {
        // Set logging in state at the start
        setIsLoggingIn(true);
        
        const existingUsers = await base44.entities.UserPokemon.filter({ userEmail: saved.email }, '-created_date', 1);
        
        // Check if manual login happened while we were fetching
        if (autoLoginAborted.current) {
          console.log("Auto-login aborted - manual login in progress");
          return;
        }
        
        if (existingUsers && existingUsers.length > 0) {
          const userData = existingUsers[0];
          
          // Calculate level and XP from GameResult records (more reliable)
          const gameResults = await base44.entities.GameResult.filter({ playerEmail: saved.email }, '-created_date', 500);
          let totalXpFromResults = gameResults.reduce((sum, r) => sum + (r.xpGained || 0), 0);
          let calculatedLevel = 1;
          let calculatedXp = totalXpFromResults;
          
          // Level up calculation
          while (true) {
            const req = Math.floor(100 * Math.pow(calculatedLevel, 1.5));
            if (calculatedXp >= req) {
              calculatedXp -= req;
              calculatedLevel++;
            } else {
              break;
            }
          }
          
          // Use calculated values if they're higher than stored
          const finalLevel = Math.max(userData.level || 1, calculatedLevel);
          const finalXp = finalLevel === calculatedLevel ? calculatedXp : (userData.xp || 0);
          
          // Load last used avatar from most recent battle (gameResults is already sorted by -datePlayed)
          // The first entry is the most recent battle
          const mostRecentBattle = gameResults[0];
          let lastUsedAvatarId = mostRecentBattle?.avatarUsed || localStorage.getItem(STORAGE_KEYS.PLAYER_AVATAR) || 'pikachu';

          // Verify the avatar is unlocked before using it
          const unlockedAvatars = userData.unlockedAvatars || ['pikachu'];
          if (lastUsedAvatarId && !unlockedAvatars.includes(lastUsedAvatarId) && !EVOLVED_POKEMON[lastUsedAvatarId]) {
            // Avatar not unlocked, fall back to pikachu or first unlocked
            lastUsedAvatarId = unlockedAvatars[0] || 'pikachu';
          }
          
          // Save to localStorage for consistency
          localStorage.setItem(STORAGE_KEYS.PLAYER_AVATAR, lastUsedAvatarId);

          const avatarToUse = findAvatarById(lastUsedAvatarId);

          // Prepare player data
          const playerData = {
            email: saved.email,
            name: userData.realName || saved.name,
            gameName: userData.gameName || '',
            coins: userData.coins || 0,
            inventory: userData.inventory || {},
            trainerOutfit: userData.trainerOutfit || 'default_trainer',
            aura: userData.aura || 'none',
            unlockedAvatars: userData.unlockedAvatars || ['pikachu'],
            unlockedOutfits: userData.unlockedOutfits || ['default_trainer'],
            unlockedAuras: userData.unlockedAuras || ['none'],
            level: finalLevel,
            xp: finalXp,
            correctQuestionIds: userData.correctQuestionIds || [],
            questionMastery: userData.questionMastery || {},
            badges: userData.badges || [],
            currentStreak: userData.currentStreak || 0,
            bestStreak: userData.bestStreak || 0,
            pokemonProgress: userData.pokemonProgress || {},
            avatar: avatarToUse,
            hp: 5,
            maxHp: 5
          };

          // Also update the UserPokemon record if calculated is higher
          if (calculatedLevel > (userData.level || 1)) {
            await base44.entities.UserPokemon.update(userData.id, { level: finalLevel, xp: finalXp });
          }

          // Set both player data AND login status in a single batch
          setPlayer(playerData);
          setIsLoggedIn(true);
          setIsLoggingIn(false);
          
          console.log("Auto-login successful for:", saved.email);
          
          // Check for daily login bonus
          if (shouldShowDailyBonus(userData.lastLoginDate)) {
            const newStreak = calculateNewStreak(userData.lastLoginDate, userData.loginStreak || 0);
            setPlayerLoginStreak(newStreak);
            const reward = getDailyLoginReward(newStreak);
            const milestone = checkStreakMilestone(newStreak);
            setDailyBonusReward(reward);
            setDailyBonusMilestone(milestone);
            setShowDailyBonus(true);
          }
          
          // Check if user is missing real name or game name
          const isMissingRealName = !userData.realName || userData.realName.trim() === '' || userData.realName.trim() === '-';
          const isMissingGameName = !userData.gameName || userData.gameName.trim() === '' || userData.gameName.trim() === '-';
          
          if (isMissingRealName || isMissingGameName) {
            setMissingInfoRealName(isMissingRealName ? '' : userData.realName);
            setMissingInfoGameName(isMissingGameName ? '' : userData.gameName);
            setShowMissingInfoDialog(true);
          }
        } else {
          // User not found in database - clear localStorage and show login screen
          console.log("User not found in database, clearing localStorage");
          localStorage.removeItem(STORAGE_KEYS.PLAYER_EMAIL);
          localStorage.removeItem(STORAGE_KEYS.PLAYER_NAME);
          setIsLoggingIn(false);
        }
      } catch (err) {
        console.error("Auto-login error:", err);
        localStorage.removeItem(STORAGE_KEYS.PLAYER_EMAIL);
        localStorage.removeItem(STORAGE_KEYS.PLAYER_NAME);
        setIsLoggingIn(false);
      }
    };
    
    checkExistingLogin();
  }, []); // Empty dependency array - only run once on mount

  // Battle timer effect
  useEffect(() => {
    if (!battleStartTime) return;
    
    const interval = setInterval(() => {
      setBattleTime(Math.floor((Date.now() - battleStartTime) / 1000));
    }, 1000);
    
    return () => clearInterval(interval);
  }, [battleStartTime]);

  // Auto-save difficulty
  useEffect(() => {
    saveToLocalStorage({ difficulty });
  }, [difficulty]);

  // Auto-save campaign progress
  useEffect(() => {
    if (gameMode === 'campaign') {
      saveToLocalStorage({ campaignIndex });
    }
  }, [campaignIndex, gameMode]);
  
  // Calculated Unlocks based on history (Sync logic)
  const totalWins = myResults.filter(r => r.outcome === 'Win').length;
  const campaignWins = myResults.filter(r => r.outcome === 'Win' && r.unitChosen === 'Campaign Final').length;
  
  const isAvatarUnlocked = (av) => {
            // Admin has all pokemon unlocked
            if (player.email === 'mkc@bwlss.edu.hk') return true;

            if (av.id === 'pikachu') return true;
            // Check both userPokemon and player state for unlocked avatars (includes evolved)
            if (userPokemon.unlockedAvatars?.includes(av.id)) return true;
            if (player.unlockedAvatars?.includes(av.id)) return true;
    
    // Helper for topic wins
    const topicWins = (topic) => myResults.some(r => r.outcome === 'Win' && r.unitChosen === topic);
    
    // Win count based unlocks
    if (av.id === 'bulbasaur' && totalWins >= 1) return true;
    if (av.id === 'charmander' && totalWins >= 3) return true;
    if (av.id === 'squirtle' && totalWins >= 5) return true;
    if (av.id === 'jigglypuff' && totalWins >= 10) return true;
    if (av.id === 'vulpix' && totalWins >= 15) return true;
    if (av.id === 'chikorita' && totalWins >= 20) return true;
    if (av.id === 'jolteon' && totalWins >= 25) return true;
    if (av.id === 'gengar' && totalWins >= 30) return true;
    if (av.id === 'snorlax' && totalWins >= 35) return true;
    if (av.id === 'gyarados' && totalWins >= 40) return true;
    if (av.id === 'ninetales' && totalWins >= 45) return true;
    if (av.id === 'dragonite' && totalWins >= 50) return true;
    if (av.id === 'electabuzz' && totalWins >= 55) return true;
    if (av.id === 'magmar' && totalWins >= 60) return true;
    if (av.id === 'chansey' && totalWins >= 65) return true;
    if (av.id === 'clefairy' && totalWins >= 70) return true;
    
    // Campaign Checks
    if (av.id === 'eevee' && campaignWins >= 1) return true;
    if (av.id === 'ditto' && campaignWins >= 1) return true;
    if (av.id === 'mew' && campaignWins >= 1) return true;

    // Topic specific unlocks
    if (av.id === 'poliwag' && topicWins("Topic 1 - Planet Earth")) return true;
    if (av.id === 'lapras' && topicWins("Topic 2 - Microscopic World (I)")) return true;
    if (av.id === 'machamp' && topicWins("Topic 3 - Metals")) return true;
    if (av.id === 'vaporeon' && topicWins("Topic 4 - Acids and Bases")) return true;
    if (av.id === 'flareon' && topicWins("Topic 5 - Fossil Fuels and Carbon Compounds")) return true;
    if (av.id === 'psyduck' && topicWins("Topic 6 - Microscopic World (II)")) return true;
    if (av.id === 'growlithe' && topicWins("Topic 7 - Redox Reactions, Chemical Cells and Electrolysis")) return true;
    if (av.id === 'arcanine' && topicWins("Topic 8 - Chemical Reactions and Energy")) return true;
    if (av.id === 'slowpoke' && topicWins("Topic 9 - Rate of Reaction")) return true;
    if (av.id === 'alakazam' && topicWins("Topic 10 - Chemical Equilibrium")) return true;
    if (av.id === 'espeon' && topicWins("Topic 11 - Chemistry of Carbon Compounds")) return true;
    if (av.id === 'umbreon' && topicWins("Topic 12 - Patterns in the Chemical World")) return true;
    if (av.id === 'scyther' && topicWins("Elective 1 - Industrial Chemistry")) return true;
    if (av.id === 'porygon' && topicWins("Elective 3 - Analytical Chemistry")) return true;
    
    // Abra unlock
    if (av.id === 'abra' && topicWins("Mixed Review")) return true;

    return false;
  };



  const handleStartGame = (mode = 'single') => {
    let startUnit = enemy.unit;

    // Set game mode FIRST before any logic
    setGameMode(mode);

    if (mode === 'campaign') {
      setCampaignIndex(0);
      setCampaignXpTotal(0);
      
      // Filter campaign topics based on user's allowed topics (same logic as single mode)
      let availableTopics = [...CAMPAIGN_ORDER_FULL];
      
      // Admin can see all topics
      if (player.email !== 'mkc@bwlss.edu.hk') {
        // If user has a class, only show topics enabled for that class
        if (userClass && allowedTopics.length > 0) {
          availableTopics = availableTopics.filter(t => allowedTopics.includes(t));
        }
      }
      
      // Filter to only topics with questions
      availableTopics = availableTopics.filter(t => allQuestions.some(q => q.unit === t));
      
      if (availableTopics.length === 0) {
        alert("No questions available for campaign yet!");
        return;
      }
      
      setShuffledCampaignTopics(availableTopics);
      startUnit = availableTopics[0];
    } else if (mode === 'challenge') {
       // handled by caller
    } else if (mode === 'review') {
       // Review mode uses spaced repetition questions
       startUnit = 'Review Session';
    } else {
       if (!player.name.trim() || !player.email.trim() || !enemy.unit) {
        alert("Please fill in your Name, Email and choose a Unit!");
        return;
      }
    }
    
    if (!player.name.trim() || !player.email.trim()) {
        alert("Please fill in your Name and Email!");
        return;
    }

    // Validate email domain
    if (!isEmailDomainValid(player.email)) {
        alert("⚠️ Invalid email domain!\n\nAllowed domains:\n• @bwlss.edu.hk\n• @gmail.com\n• @hotmail.com\n• @yahoo.com\n• @yahoo.com.hk");
        return;
    }

    // Save profile settings before starting
    base44.entities.UserPokemon.filter({ userEmail: player.email }, null, 1).then(res => {
        if (res && res.length > 0) {
            base44.entities.UserPokemon.update(res[0].id, {
                trainerOutfit: player.trainerOutfit,
                aura: player.aura
            });
        } else {
             // Create if not exists (handled in endGame usually, but safe to do here if we want)
             // For now we just update if exists, otherwise endGame handles creation
        }
    });

    startBattle(startUnit, mode);
  };

  const startBattle = (unitName, currentMode) => {
    // Use the passed mode directly, not the state variable which may not be updated yet
    const mode = currentMode;
    
    console.log("startBattle called:", { unitName, mode, questionsCount: allQuestions?.length });
    
    // Wait for questions to be loaded
    if (!allQuestions || allQuestions.length === 0) {
      console.log("Questions not loaded yet, retrying...");
      setTimeout(() => startBattle(unitName, currentMode), 500);
      return;
    }
    
    // Prepare questions
    // Determine max attempts first to sample enough questions
    const tempBaseHp = difficulty === 'Easy' ? 8 : (difficulty === 'Hard' || difficulty === 'Mixed' ? 15 : 10);
    const reqQuestions = 5 + tempBaseHp;

    let questions = [];

    // Get correctly answered question IDs (these won't be asked again until all topic questions are used)
    // Questions answered WRONG go to review mode but can still appear in future battles
    // Questions answered CORRECTLY are excluded until the topic pool is exhausted
    let correctlyAnsweredIds = [...(player.correctQuestionIds || [])];

    if (mode === 'challenge' && challengeSet) {
       // Challenge Mode
       questions = allQuestions.filter(q => challengeSet.questionIds.includes(q.id));
       if (questions.length === 0) {
          // Fallback if IDs don't match (deleted questions?)
          questions = _.sampleSize(allQuestions, 10);
       }
    } else if (mode === 'review') {
       // Review Mode - get questions due for spaced repetition review
       const reviewQuestions = getQuestionsForReview(player.questionMastery || {}, allQuestions);
       questions = reviewQuestions.slice(0, reqQuestions);
       
       if (questions.length === 0) {
         alert("No questions due for review! Keep playing to build up your review queue.");
         setGameState('menu');
         return;
       }
    } else if (unitName === "Mixed Review") {
        // Mixed Review: filter by allowed topics first (same logic as single mode)
        let topicFilteredQuestions = [...allQuestions];
        
        // Admin can see all topics
        if (player.email !== 'mkc@bwlss.edu.hk') {
          // If user has a class, only include questions from allowed topics
          if (userClass && allowedTopics.length > 0) {
            topicFilteredQuestions = allQuestions.filter(q => allowedTopics.includes(q.unit));
          }
        }
        
        // Then filter out correctly answered questions
        let availableQuestions = topicFilteredQuestions.filter(q => !correctlyAnsweredIds.includes(q.id));

        // If ALL questions have been correctly answered, reset the list
        if (availableQuestions.length === 0) {
          correctlyAnsweredIds = [];
          availableQuestions = [...topicFilteredQuestions];
          // Update player state to clear correctly answered IDs
          setPlayer(p => ({ ...p, correctQuestionIds: [] }));
        }

        questions = _.sampleSize(availableQuestions, Math.min(reqQuestions, availableQuestions.length));
    } else {
      // Filter questions for THIS specific unit only
      const unitQuestions = allQuestions.filter(q => q.unit === unitName);

      // Filter out correctly answered questions for this unit
      // Only correctly answered questions are excluded - wrong answers can appear again
      let availableQuestions = unitQuestions.filter(q => !correctlyAnsweredIds.includes(q.id));

      // If ALL unit questions have been correctly answered, reset for this unit
      if (availableQuestions.length === 0) {
        // Remove this unit's question IDs from correctlyAnsweredIds to unlock them
        const unitQuestionIds = unitQuestions.map(q => q.id);
        correctlyAnsweredIds = correctlyAnsweredIds.filter(id => !unitQuestionIds.includes(id));

        // Now all unit questions are available again
        availableQuestions = [...unitQuestions];
        
        // Update player state to reflect the reset
        setPlayer(p => ({ ...p, correctQuestionIds: correctlyAnsweredIds }));
      }

      // Randomly sample from available questions - NO DUPLICATES within a single battle
      questions = _.sampleSize(availableQuestions, Math.min(reqQuestions, availableQuestions.length));
    }
    
    // Update Player State with correctly answered IDs (will be updated after battle in endGame)
    setPlayer(p => ({ ...p, correctQuestionIds: correctlyAnsweredIds }));

    // Shuffle the order of questions randomly
    questions = _.shuffle(questions);

    // Randomize Options for each question (except statement-based questions)
    questions = questions.map(q => {
      const originalOptions = q.options || [];
      if (originalOptions.length === 0) return q;

      const correctIndex = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
      const correctOption = originalOptions[correctIndex];

      // Check if question or options contain statement references like "(1)", "(2)", "I only", "II only", etc.
      const statementPattern = /\(1\)|\(2\)|\(3\)|\(I\)|Statement I|Statement II|Statement III|^I only|^II only|^III only|^I and II|^II and III|^I and III|^I, II and III|^\(1\) and \(2\)|^\(2\) and \(3\)|^\(1\) and \(3\)|^\(1\), \(2\) and \(3\)/i;
      
      const hasStatementInQuestion = statementPattern.test(q.question || '');
      const hasStatementInOptions = originalOptions.some(opt => statementPattern.test(opt || ''));

      // Don't shuffle if it's a statement-based question
      if (hasStatementInQuestion || hasStatementInOptions) {
        return q;
      }

      const shuffledOptions = _.shuffle(originalOptions);
      const newCorrectIndex = shuffledOptions.indexOf(correctOption);

      // Update explanation to match new option order
      let updatedExplanation = q.explanation || '';
      if (updatedExplanation) {
        const optionLabels = ['A', 'B', 'C', 'D'];
        // Create a mapping from old position to new position
        // e.g., if original option 0 is now at position 2, map A -> C
        const oldToNewLabel = {};
        originalOptions.forEach((opt, oldIndex) => {
          const newIndex = shuffledOptions.indexOf(opt);
          if (newIndex !== -1) {
            oldToNewLabel[optionLabels[oldIndex]] = optionLabels[newIndex];
          }
        });

        // Replace option references in explanation
        // Match patterns like "Option (A)", "Option A", "(A)", "選項(A)", "選項 (A)", "選項A"
        updatedExplanation = updatedExplanation.replace(
          /(Option\s*\(?|選項\s*\(?|^\s*\(?)([ABCD])(\)?)/gi,
          (match, prefix, letter, suffix) => {
            const upperLetter = letter.toUpperCase();
            const newLetter = oldToNewLabel[upperLetter] || upperLetter;
            return prefix + newLetter + suffix;
          }
        );
      }

      return {
        ...q,
        options: shuffledOptions,
        correctIndex: newCorrectIndex,
        explanation: updatedExplanation
      };
    });

    setCurrentQuestions(questions);
    setCurrentQIndex(0);
    setMistakes(0);
    setRemovedOptions([]); // Reset removed options
    setQuestionLog([]); // Reset question log
    setPlayerStatus([]);
    setEnemyStatus([]);
    setCatchState('idle');
    setCatchOpportunity(null);
    setCatchAttempts(1); // Reset to base 1 attempt
    setCatchBonus(0); // Reset catch bonus
    setShowInventory(false);
    setBattleStartTime(Date.now()); // Start timer
    setBattleTime(0);

    // Determine Pokemon Level
    const currentPokemonData = player.pokemonProgress[player.avatar?.id] || { level: 1, xp: 0 };
    const effectiveLevel = currentPokemonData.level;

    // Calculate Enemy Level based on Pokemon level (not player level)
    const enemyLevel = Math.max(1, effectiveLevel);

    // Player Stats at Current POKEMON Level (not player level)
    const pStats = getStatsAtLevel(player.avatar?.stats, effectiveLevel);
    setPlayer(p => ({ ...p, hp: pStats.hp, maxHp: pStats.hp })); 

    // Enemy Stats (Base stats assumption + scaling)
    let baseEnemyHp = 20 + (enemyLevel - 1) * 2;
    if (difficulty === 'Easy') baseEnemyHp = Math.floor(baseEnemyHp * 0.8);
    if (difficulty === 'Hard') baseEnemyHp = Math.floor(baseEnemyHp * 1.5);

    // No turn limit - battle continues until one side is defeated

    setEnemy(e => ({ 
      ...e, 
      unit: unitName,
      hp: baseEnemyHp, 
      maxHp: baseEnemyHp,
      level: enemyLevel,
      difficulty: difficulty,
      image: SPRITES.enemy[unitName] || SPRITES.enemy["Mixed Review"],
      name: ENEMY_NAMES[unitName] || 'Boss'
    }));
    
    setGameState('tutorial');
    };

  const handleAnswer = (selectedIndex) => {
    const currentQ = currentQuestions[currentQIndex];
    const isCorrect = selectedIndex === currentQ.correctIndex;

    const explanation = currentQ.explanation;
    const correctOption = currentQ.options[currentQ.correctIndex];

    const playerName = player.avatar?.name?.split(' ')[0] || player.gameName || 'Player';
    const enemyName = enemy.name?.split(' ')[0] || '敵人';

    // Log this question
    setQuestionLog(prev => [...prev, {
      questionText: currentQ.question,
      options: currentQ.options,
      correctIndex: currentQ.correctIndex,
      selectedIndex: selectedIndex,
      isCorrect: isCorrect
    }]);

    // First: Hide the question overlay and show battle scene
    setGameState('animating');

    if (isCorrect) {
      // Calculate Damage using Stats at Pokemon Level (not player level)
      const pokemonLevel = player.pokemonProgress[player.avatar?.id]?.level || 1;
      const pStats = getStatsAtLevel(player.avatar?.stats, pokemonLevel);
      let baseDmg = 3 + Math.floor(pStats.atk / 2);
      
      // Crit Chance (Speed * 0.5 + Pokemon Level %)
      const isCrit = Math.random() * 100 < (pStats.spd * 0.5 + pokemonLevel);
      if (isCrit) baseDmg = Math.floor(baseDmg * 1.5);

      if (playerStatus.includes('attack_boost')) {
        baseDmg = Math.floor(baseDmg * 1.5); 
        setPlayerStatus(prev => prev.filter(s => s !== 'attack_boost'));
      }

      const damage = Math.max(1, baseDmg);
      const actionDesc = `${playerName}對${enemyName}造成${damage}點傷害！${isCrit ? '（會心一擊！）' : ''}`;

      // Delay before attack animation
      setTimeout(() => {
        setBattleAnimation('playerAttack');
        
        setTimeout(() => {
          setBattleAnimation('enemyDamage');
          setEnemy(prev => ({ ...prev, hp: Math.max(0, prev.hp - damage) }));
          
          setTimeout(() => {
            setBattleAnimation('idle');
            setTurnFeedback({ 
              isCorrect: true, 
              explanation: explanation,
              actionDesc: actionDesc
            });
            setGameState('turnResult');
          }, 500);
        }, 500);
      }, 300);

    } else {
      // ENEMY TURN LOGIC
      let enemyCanMove = true;
      let statusMsg = "";

      if (enemyStatus.includes('paralysis')) {
        if (Math.random() > 0.5) {
            enemyCanMove = false;
            statusMsg = `${enemyName}因麻痺無法行動！`;
        } else {
            statusMsg = `${enemyName}掙脫了麻痺！`;
        }
      }

      if (enemyCanMove) {
        const enemyAtk = 5 + Math.floor(enemy.level * 0.5); 
        let baseEnemyDmg = enemyAtk;

        if (enemy.difficulty === 'Hard') baseEnemyDmg = Math.floor(enemyAtk * 1.3);
        if (enemy.difficulty === 'Easy') baseEnemyDmg = Math.max(2, Math.floor(enemyAtk * 0.7));

        // Use Pokemon level for defense calculation
        const pokemonLevel = player.pokemonProgress[player.avatar?.id]?.level || 1;
        const pStats = getStatsAtLevel(player.avatar?.stats, pokemonLevel);
        const reduction = Math.floor(pStats.def / 2);
        let damage = Math.max(1, baseEnemyDmg - reduction);

        const isLowHp = enemy.hp < (enemy.maxHp * 0.3);

        if (enemy.difficulty === 'Hard' && isLowHp && Math.random() > 0.5) {
          // ENEMY HEAL
          const healAmount = 5;
          const healDesc = `${enemyName}使用了自我再生，恢復了${healAmount}點HP！`;

          setTimeout(() => {
            setBattleAnimation('enemyHeal');
            setEnemy(prev => ({ ...prev, hp: Math.min(prev.maxHp, prev.hp + healAmount) }));

            setTimeout(() => {
              const attackDesc = `${enemyName}對${playerName}造成${damage}點傷害！`;
              setBattleAnimation('enemyAttack');
              setTimeout(() => {
                setBattleAnimation('playerDamage');
                setPlayer(prev => ({ ...prev, hp: Math.max(0, prev.hp - damage) }));
                setMistakes(prev => prev + 1);

                setTimeout(() => {
                  setBattleAnimation('idle');
                  setTurnFeedback({
                     isCorrect: false,
                     correctOption: correctOption,
                     explanation: explanation,
                     actionDesc: `${healDesc}\n${attackDesc}`
                  });
                  setGameState('turnResult');
                }, 500);
              }, 500);
            }, 1000);
          }, 300);
          return;
        }

        const actionDesc = `${enemyName}對${playerName}造成${damage}點傷害！`;

        setTimeout(() => {
          setBattleAnimation('enemyAttack');
          setTimeout(() => {
            setBattleAnimation('playerDamage');
            setPlayer(prev => ({ ...prev, hp: Math.max(0, prev.hp - damage) }));
            setMistakes(prev => prev + 1);

            setTimeout(() => {
              setBattleAnimation('idle');
              setTurnFeedback({
                 isCorrect: false,
                 correctOption: correctOption,
                 explanation: explanation,
                 actionDesc: statusMsg ? `${statusMsg}\n${actionDesc}` : actionDesc
              });
              setGameState('turnResult');
            }, 500);
          }, 500);
        }, 300);

      } else {
        // Enemy skipped turn
        setMistakes(prev => prev + 1);
        setTimeout(() => {
          setTurnFeedback({
             isCorrect: false,
             correctOption: correctOption,
             explanation: explanation,
             actionDesc: statusMsg
          });
          setGameState('turnResult');
        }, 500);
      }
    }
  };

  const handleSurrender = async () => {
    if (window.confirm("Are you sure you want to exit? This will count as a defeat.")) {
        await endGame('Loss');
    }
  };

  const handleNextTurn = async () => {
    // Priority 1: Check if battle should end based on HP
    // Enemy must be defeated (HP <= 0) for player to win
    // Player HP <= 0 means player loses (except in practice mode)
    
    // Priority 1: Enemy Dead? Player wins!
    if (enemy.hp <= 0) {
      await endGame('Win');
      return;
    }

    // Priority 2: Player Dead? Player loses!
    if (gameMode !== 'practice' && player.hp <= 0) {
      await endGame('Loss');
      return;
    }

    // Ran out of questions - check if player performed well enough to win
    if (currentQIndex >= currentQuestions.length - 1) {
       if (gameMode === 'practice') {
         await endGame('Practice Complete');
         return;
       }
       
       // If player has more HP remaining than enemy (relative to max), player wins
       const playerHpPercent = player.hp / player.maxHp;
       const enemyHpPercent = enemy.hp / enemy.maxHp;
       
       if (playerHpPercent > enemyHpPercent) {
         // Player dealt more damage overall - they win
         await endGame('Win');
         return;
       }
       
       // Otherwise player loses
       await endGame('Loss');
       return;
    }

    setCurrentQIndex(prev => prev + 1);
    setRemovedOptions([]); // Clear removed options for next question
    setGameState('battle');
  };

  // Track battle drops for display
  const [battleDrops, setBattleDrops] = useState([]);
  const [coinBreakdown, setCoinBreakdown] = useState([]);

  const endGame = async (result) => {
    setGameState(result === 'Win' ? 'win' : 'lose');
    
    // Calculate total time used
    const totalSeconds = battleStartTime ? Math.floor((Date.now() - battleStartTime) / 1000) : 0;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const timeUsed = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Check if first time win for this topic
    const isFirstTimeWin = result === 'Win' && !myResults.some(r => r.unitChosen === enemy.unit && r.outcome === 'Win');
    
    // Check for boost items
    const hasAmuletCoin = player.inventory?.amulet_coin > 0;
    const hasLuckyEgg = player.inventory?.lucky_egg > 0;
    
    // Calculate dynamic coin reward
    const { totalCoins: coinReward, breakdown } = calculateCoinReward({
      outcome: result,
      gameMode,
      difficulty,
      mistakes,
      playerLevel: player.level,
      enemyLevel: enemy.level,
      currentStreak: player.currentStreak || 0,
      hpRemaining: player.hp,
      maxHp: player.maxHp,
      isFirstTimeWin,
      hasAmuletCoin,
    });
    
    setCoinBreakdown(breakdown);

    if (result === 'Win') {
      // Check for Catch Opportunity
      const catchableId = UNIT_CATCH_MAP[enemy.unit];
      if (catchableId && !(player.unlockedAvatars || []).includes(catchableId)) {
          setCatchOpportunity(catchableId);
      } else {
          setCatchOpportunity(null);
      }
      
      // Calculate battle drops
      const drops = calculateBattleDrops(enemy.unit, result, difficulty);
      setBattleDrops(drops);
    } else {
      setCatchOpportunity(null);
      setBattleDrops([]);
    }

    // Calculate XP with boost items
    const correctCount = questionLog.filter(q => q.isCorrect).length;
    const xpGain = calculateXpReward({
      correctCount,
      outcome: result,
      enemyLevel: enemy.level,
      playerLevel: player.level,
      hasLuckyEgg,
    });

    setXpGained(xpGain);

    // --- Pokemon XP Logic ---
    let pokemonXpGain = Math.floor(xpGain * 1.5); // Pokemon get 1.5x XP?
    setPokemonXpGained(pokemonXpGain);

    const currentPokeData = player.pokemonProgress[player.avatar?.id] || { level: 1, xp: 0 };
    let newPokeXp = currentPokeData.xp + pokemonXpGain;
    let newPokeLevel = currentPokeData.level;
    let pokeLeveledUp = false;

    // Max level check (cannot exceed player level) - BUT player level might have just increased below
    // We will re-check after player level calc.

    // Streak Calculation
    let newCurrentStreak = player.currentStreak || 0;
    if (result === 'Win') {
       newCurrentStreak += 1;
    } else {
       newCurrentStreak = 0;
    }
    let newBestStreak = Math.max(player.bestStreak || 0, newCurrentStreak);

    // Level Up Logic (Player)
    let newXp = (player.xp || 0) + xpGain;
    let newLevel = player.level;
    let didLevelUp = false;

    while (true) {
        const req = getXpForNextLevel(newLevel);
        if (newXp >= req) {
            newXp -= req;
            newLevel++;
            didLevelUp = true;
        } else {
            break;
        }
    }
    setLeveledUp(didLevelUp);

    // Level Up Logic (Pokemon) - now that we know new player level
    // Pokemon max level is 50
    while (true) {
        const req = getPokemonXpForNextLevel(newPokeLevel);

        // Check if Pokemon can level up
        if (newPokeXp >= req) {
            // Pokemon can only level up if it would still be <= player level AND <= max level
            if (newPokeLevel + 1 <= newLevel && newPokeLevel + 1 <= POKEMON_MAX_LEVEL) {
                newPokeXp -= req;
                newPokeLevel++;
                pokeLeveledUp = true;
            } else {
                // Pokemon is at player level or max level, cap XP at max for this level
                const maxXpAtLevel = req - 1;
                newPokeXp = Math.min(newPokeXp, maxXpAtLevel);
                break;
            }
        } else {
            // Not enough XP to level up, but check if already at player level or max level
            if (newPokeLevel >= newLevel || newPokeLevel >= POKEMON_MAX_LEVEL) {
                // Cap XP at max for this level
                const maxXpAtLevel = req - 1;
                newPokeXp = Math.min(newPokeXp, maxXpAtLevel);
            }
            break;
        }
    }

    // Update Pokemon Progress Map
    const newPokemonProgress = {
       ...player.pokemonProgress,
       [player.avatar?.id || 'pikachu']: { level: newPokeLevel, xp: newPokeXp }
    };

    // Badge Logic
    let earnedBadges = [...(player.badges || [])];
    let newlyEarned = [];

    const awardBadge = (id) => {
       if (!earnedBadges.includes(id)) {
          earnedBadges.push(id);
          newlyEarned.push(BADGES[id]);
       }
    };

    // Calculate total wins for badge checks
    const totalWinsForBadges = myResults.filter(r => r.outcome === 'Win').length + (result === 'Win' ? 1 : 0);
    
    if (result === 'Win') {
       awardBadge('first_win');
       
       // Win count badges
       if (totalWinsForBadges >= 10) awardBadge('wins_10');
       if (totalWinsForBadges >= 25) awardBadge('wins_25');
       if (totalWinsForBadges >= 50) awardBadge('wins_50');
       if (totalWinsForBadges >= 100) awardBadge('wins_100');
       
       // Streak badges
       if (newCurrentStreak >= 3) awardBadge('streak_3');
       if (newCurrentStreak >= 5) awardBadge('streak_5');
       if (newCurrentStreak >= 10) awardBadge('streak_10');
       
       // Performance badges
       if (player.hp === 1) {
         awardBadge('survivor');
         awardBadge('comeback_king');
       }
       if (mistakes === 0) awardBadge('perfect_battle');
       
       // Campaign badge
       if (gameMode === 'campaign' && campaignIndex >= CAMPAIGN_ORDER.length - 1) awardBadge('unit_master');
       
       // Topic mastery badges - check win rates
       const topicWinRates = {};
       const updatedResults = [...myResults, { unitChosen: enemy.unit, outcome: 'Win' }];
       CAMPAIGN_ORDER_FULL.forEach(topic => {
         const topicGames = updatedResults.filter(r => r.unitChosen === topic);
         const topicWins = topicGames.filter(r => r.outcome === 'Win').length;
         if (topicGames.length >= 3) {
           topicWinRates[topic] = (topicWins / topicGames.length) * 100;
         }
       });
       const masteredTopics = Object.values(topicWinRates).filter(rate => rate >= 80).length;
       if (masteredTopics >= 3) awardBadge('topic_expert_3');
       if (masteredTopics >= 6) awardBadge('topic_expert_6');
       if (masteredTopics >= 12) awardBadge('topic_expert_12');
    }

    // Collection badges
    const unlockedCount = player.unlockedAvatars?.length || 0;
    if (unlockedCount >= 5) awardBadge('collector_5');
    if (unlockedCount >= 10) awardBadge('collector_10');
    if (unlockedCount >= 20) awardBadge('collector_20');
    
    // Wealth badges
    const newCoins = (player.coins || 0) + coinReward;
    if (newCoins >= 1000) awardBadge('rich_1000');
    if (newCoins >= 5000) awardBadge('rich_5000');
    
    // Level badges
    if (newLevel >= 10) awardBadge('scholar_10');
    if (newLevel >= 25) awardBadge('scholar_25');
    if (newLevel >= 50) awardBadge('scholar_50');
    
    // Item hoarder badge
    const totalItems = Object.values(player.inventory || {}).reduce((a, b) => a + b, 0);
    if (totalItems >= 50) awardBadge('item_hoarder');
    
    // Catch master badge - count unlocked catchable pokemon
    const catchablePokemon = Object.values(UNIT_CATCH_MAP);
    const caughtCount = catchablePokemon.filter(id => player.unlockedAvatars?.includes(id)).length;
    if (caughtCount >= 10) awardBadge('catch_master');

    setNewBadges(newlyEarned);

    // Merge battle drops into inventory
    let updatedInventory = { ...player.inventory };
    if (battleDrops.length > 0) {
      updatedInventory = mergeDropsIntoInventory(updatedInventory, battleDrops);
    }
    
    // Consume boost items if used
    if (hasAmuletCoin && result === 'Win') {
      updatedInventory.amulet_coin = (updatedInventory.amulet_coin || 1) - 1;
      if (updatedInventory.amulet_coin <= 0) delete updatedInventory.amulet_coin;
    }
    if (hasLuckyEgg && result === 'Win') {
      updatedInventory.lucky_egg = (updatedInventory.lucky_egg || 1) - 1;
      if (updatedInventory.lucky_egg <= 0) delete updatedInventory.lucky_egg;
    }

    // Update Player State locally immediately
    setPlayer(p => ({ 
        ...p, 
        coins: newCoins, 
        inventory: updatedInventory,
        level: newLevel, 
        xp: newXp, 
        badges: earnedBadges,
        currentStreak: newCurrentStreak,
        bestStreak: newBestStreak,
        pokemonProgress: newPokemonProgress
    }));

    // Also update the selected avatar's progress in pokemonProgress for display
    const avatarId = player.avatar?.id;
    if (avatarId && newPokemonProgress[avatarId]) {
        // This is already set above in newPokemonProgress
    }

    try {
      const isCampaignFinal = gameMode === 'campaign' && campaignIndex >= CAMPAIGN_ORDER.length - 1;
      
      // 1. Record Game Result
      await base44.entities.GameResult.create({
        playerName: player.name,
        playerEmail: player.email,
        unitChosen: isCampaignFinal ? 'Campaign Final' : enemy.unit,
        mistakeCount: mistakes,
        outcome: result,
        xpGained: xpGain,
        questionLog: questionLog,
        avatarUsed: player.avatar?.id || 'pikachu',
        timeUsed: timeUsed
      });
      refetchMyResults();

      // 2. Update User Data (Coins, Inventory, Unlocks)
      // We need to find the existing record first or create one
      const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
      
      if (userRecord && userRecord.length > 0) {
        // Merge unlocked avatars from DB, local player state, and current avatar
        const mergedUnlockedAvatars = _.union(
            userRecord[0].unlockedAvatars || [],
            player.unlockedAvatars || [],
            [player.avatar?.id || 'pikachu']
        );
        await base44.entities.UserPokemon.update(userRecord[0].id, {
            coins: newCoins,
            level: newLevel,
            xp: newXp,
            inventory: updatedInventory,
            unlockedAvatars: mergedUnlockedAvatars,
            badges: earnedBadges,
            currentStreak: newCurrentStreak,
            bestStreak: newBestStreak,
            pokemonProgress: newPokemonProgress
        });
        } else {
        await base44.entities.UserPokemon.create({
            userEmail: player.email,
            coins: newCoins,
            level: newLevel,
            xp: newXp,
            inventory: updatedInventory,
            unlockedAvatars: _.union(['pikachu'], player.unlockedAvatars || [], [player.avatar?.id || 'pikachu']),
            badges: earnedBadges,
            currentStreak: newCurrentStreak,
            bestStreak: newBestStreak,
            pokemonProgress: newPokemonProgress
        });
        }
      // Update question mastery based on this battle using spaced repetition
      const newQuestionMastery = { ...player.questionMastery };
      const newlyCorrectIds = [];
      
      for (const log of questionLog) {
        const matchedQ = allQuestions.find(aq => aq.question === log.questionText);
        if (matchedQ?.id) {
          const currentMastery = newQuestionMastery[matchedQ.id];
          newQuestionMastery[matchedQ.id] = updateQuestionMastery(currentMastery, log.isCorrect);
          if (log.isCorrect) {
            newlyCorrectIds.push(matchedQ.id);
          }
        }
      }
      
      const updatedCorrectIds = [...new Set([...(player.correctQuestionIds || []), ...newlyCorrectIds])];
      setPlayer(p => ({ ...p, correctQuestionIds: updatedCorrectIds, questionMastery: newQuestionMastery }));
      
      // Save to DB
      if (userRecord && userRecord.length > 0) {
        await base44.entities.UserPokemon.update(userRecord[0].id, { 
          correctQuestionIds: updatedCorrectIds,
          questionMastery: newQuestionMastery
        });
      }

    } catch (err) {
      console.error(err);
    }
  };

  const handleBuyItem = async (item, type) => {
    const newCoins = player.coins - item.price;
    let updates = { coins: newCoins };
    let localUpdates = { coins: newCoins };

    if (type === 'item') {
       const newInventory = { ...player.inventory };
       newInventory[item.id] = (newInventory[item.id] || 0) + 1;
       updates.inventory = newInventory;
       localUpdates.inventory = newInventory;
    } else if (type === 'outfit') {
       const newOutfits = _.union(player.unlockedOutfits || [], [item.id]);
       updates.unlockedOutfits = newOutfits;
       localUpdates.unlockedOutfits = newOutfits;
    } else if (type === 'aura') {
       const newAuras = _.union(player.unlockedAuras || [], [item.id]);
       updates.unlockedAuras = newAuras;
       localUpdates.unlockedAuras = newAuras;
    }

    setPlayer(p => ({ ...p, ...localUpdates }));

    // Persist immediately
    try {
        const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
        if (userRecord && userRecord.length > 0) {
            await base44.entities.UserPokemon.update(userRecord[0].id, updates);
        }
    } catch (e) {
        console.error("Failed to save purchase", e);
    }
  };

  const handleChangeUsername = async () => {
          if (!newUsername.trim()) return;
          if (player.coins < 500) {
            alert("Not enough coins! You need 500 coins to change your username.");
            return;
          }
          
          const newCoins = player.coins - 500;
          const oldGameName = player.gameName;
          setPlayer(p => ({ ...p, gameName: newUsername.trim(), coins: newCoins }));
          
          try {
            // Get all records for this email and clean up duplicates
            const allUserRecords = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 100);
            
            if (allUserRecords && allUserRecords.length > 0) {
              // Update the most recent record
              await base44.entities.UserPokemon.update(allUserRecords[0].id, { 
                gameName: newUsername.trim(),
                coins: newCoins
              });
              
              // Delete any duplicate/old records for the same user
              if (allUserRecords.length > 1) {
                for (let i = 1; i < allUserRecords.length; i++) {
                  await base44.entities.UserPokemon.delete(allUserRecords[i].id);
                }
              }
            }
          } catch (e) {
            console.error("Failed to update username", e);
          }
          
          setShowUsernameDialog(false);
          setNewUsername('');
        };

        const handleCraftItem = async (recipe) => {
    // Check ingredients (double check)
    for (const [ingId, count] of Object.entries(recipe.ingredients)) {
      if ((player.inventory[ingId] || 0) < count) return;
    }

    // Check coins if recipe has cost
    if (recipe.cost && recipe.cost > 0 && player.coins < recipe.cost) return;

    // Consume ingredients
    const newInventory = { ...player.inventory };
    for (const [ingId, count] of Object.entries(recipe.ingredients)) {
      newInventory[ingId] -= count;
      if (newInventory[ingId] <= 0) delete newInventory[ingId];
    }

    // Add result - handle special recipes that define their own id
    const resultId = recipe.isSpecial ? recipe.id : recipe.result;
    newInventory[resultId] = (newInventory[resultId] || 0) + 1;

    // Deduct coins if needed
    const newCoins = recipe.cost ? player.coins - recipe.cost : player.coins;

    setPlayer(p => ({ ...p, inventory: newInventory, coins: newCoins }));

    // Persist
    try {
        const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
        if (userRecord && userRecord.length > 0) {
            await base44.entities.UserPokemon.update(userRecord[0].id, {
                inventory: newInventory,
                coins: newCoins
            });
        }
    } catch (e) {
        console.error("Failed to save craft", e);
    }
  };

  const handleUseItem = (itemId) => {
    const item = ITEMS[itemId];
    if (!item || !player.inventory[itemId] || player.inventory[itemId] <= 0) return;

    // Helpers for items
    const helpers = {
        removeWrongOption: () => {
            const currentQ = currentQuestions[currentQIndex];
            const wrongIndices = currentQ.options
                .map((_, i) => i)
                .filter(i => i !== currentQ.correctIndex && !removedOptions.includes(i));
            
            if (wrongIndices.length > 0) {
                const toRemove = _.sample(wrongIndices);
                setRemovedOptions(prev => [...prev, toRemove]);
            }
        },
        applyStatus: (target, status) => {
            if (target === 'player') {
                setPlayerStatus(prev => [...prev, status]);
            } else {
                setEnemyStatus(prev => [...prev, status]);
            }
        }
    };

    const message = item.effect(player, setPlayer, gameState, helpers);
    
    // Consume item
    const newInventory = { ...player.inventory };
    newInventory[itemId] -= 1;
    if (newInventory[itemId] <= 0) delete newInventory[itemId];
    
    setPlayer(p => ({ ...p, inventory: newInventory }));
    setShowInventory(false);

    // Trigger item-specific animation, then return to battle (player still needs to answer)
    if (itemId === 'potion' || itemId === 'super_potion') {
        setItemAnimation({ type: 'heal', icon: item.icon });
        setBattleAnimation('playerHeal');
        setTimeout(() => {
            setBattleAnimation('idle');
            setItemAnimation(null);
            // Stay in battle state - player still needs to answer the question
        }, 2000);
    } else if (itemId === 'calcium') {
        setItemAnimation({ type: 'boost', icon: item.icon });
        setTimeout(() => {
            setItemAnimation(null);
        }, 1500);
    } else if (itemId === 'paralysis_powder') {
        setItemAnimation({ type: 'status', icon: item.icon });
        setTimeout(() => {
            setItemAnimation(null);
        }, 1500);
    } else if (itemId === 'hint_lens') {
        setItemAnimation({ type: 'hint', icon: item.icon });
        setTimeout(() => {
            setItemAnimation(null);
        }, 1500);
    }
    // Player remains in battle state and must still answer the question
  };

  const continueCampaign = () => {
    const nextIndex = campaignIndex + 1;
    
    // Add current battle's XP to campaign total
    setCampaignXpTotal(prev => prev + xpGained);
    
    if (nextIndex < shuffledCampaignTopics.length) {
      setCampaignIndex(nextIndex);
      startBattle(shuffledCampaignTopics[nextIndex], gameMode);
    } else {
      // Add final battle XP before showing campaign win
      setCampaignXpTotal(prev => prev + xpGained);
      setGameState('campaignWin');
    }
  };



  // Show login screen if not logged in
  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} isLoading={isLoggingIn} />;
  }

  // Format time for display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen w-full bg-zinc-900 flex items-center justify-center p-2 md:p-4 font-sans overflow-hidden">
      <style>{questionImageStyles}</style>
      <div 
        className="w-full max-w-[1400px] h-[calc(100vh-2rem)] md:h-[calc(100vh-4rem)] max-h-[788px] bg-slate-100 text-slate-800 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] relative overflow-hidden flex flex-col shadow-2xl rounded-xl border-4 border-zinc-800 ring-4 ring-black/50"
      >

        <div className="absolute top-1 right-2 z-[60] text-[10px] text-white/50 font-mono font-bold pointer-events-none">{updateLogs?.[0]?.version || 'V. 1.1.6'}</div>

        {/* Teacher Password Dialog */}
                      <Dialog open={showTeacherDialog} onOpenChange={setShowTeacherDialog}>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              🔐 Teacher Dashboard Access
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <Input
                              type="password"
                              placeholder="Enter password"
                              value={teacherPassword}
                              onChange={(e) => {
                                setTeacherPassword(e.target.value);
                                setTeacherPasswordError('');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  if (teacherPassword === 'Sabrina070928') {
                                                              window.location.href = '/TeacherDashboard?auth=true';
                                                            } else {
                                                              setTeacherPasswordError('Incorrect password');
                                                            }
                                }
                              }}
                            />
                            {teacherPasswordError && (
                              <p className="text-red-500 text-sm">{teacherPasswordError}</p>
                            )}
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setShowTeacherDialog(false)}>
                              Cancel
                            </Button>
                            <Button 
                              onClick={() => {
                                if (teacherPassword === 'Sabrina070928') {
                                                          window.location.href = '/TeacherDashboard?auth=true';
                                                        } else {
                                                          setTeacherPasswordError('Incorrect password');
                                                        }
                              }}
                              className="bg-blue-500 hover:bg-blue-600"
                            >
                              Enter
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

                      {/* Duplicate Accounts Dialog */}
                      <Dialog open={showDuplicateDialog} onOpenChange={() => {}}>
                        <DialogContent className="sm:max-w-lg" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              ⚠️ Multiple Accounts Found
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <p className="text-sm text-slate-600">
                              We found multiple accounts registered with <span className="font-bold">{pendingLoginEmail}</span>. 
                              Please select which account you want to keep. The other accounts will be deleted.
                            </p>
                            <div className="space-y-2 max-h-[300px] overflow-y-auto">
                              {duplicateAccounts.map((acc, idx) => (
                                <div 
                                  key={acc.id} 
                                  className="border-2 border-slate-200 rounded-lg p-3 hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-colors"
                                  onClick={() => handleSelectAccount(acc)}
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <div className="font-bold text-slate-800">
                                        {acc.gameName || acc.realName || `Account ${idx + 1}`}
                                      </div>
                                      <div className="text-xs text-slate-500">
                                        Real Name: {acc.realName || '-'}
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <div className="text-sm font-bold text-yellow-600">
                                        Lv.{acc.level || 1}
                                      </div>
                                      <div className="text-xs text-slate-500">
                                        {acc.coins || 0} coins
                                      </div>
                                    </div>
                                  </div>
                                  <div className="mt-2 flex gap-2 text-xs text-slate-400">
                                    <span>Badges: {(acc.badges || []).length}</span>
                                    <span>•</span>
                                    <span>Pokemon: {(acc.unlockedAvatars || []).length}</span>
                                    <span>•</span>
                                    <span>Created: {acc.created_date ? new Date(acc.created_date).toLocaleDateString() : '-'}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {/* Missing Info Dialog */}
                      <Dialog open={showMissingInfoDialog} onOpenChange={(open) => {
                        // Don't allow closing without completing
                        if (!open && (!missingInfoRealName.trim() || !missingInfoGameName.trim())) {
                          return;
                        }
                        setShowMissingInfoDialog(open);
                      }}>
                        <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              ⚠️ Complete Your Profile
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <p className="text-sm text-slate-600">
                              Please fill in your missing information to continue playing.
                            </p>
                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-1">Real Name (真實姓名)</label>
                              <Input
                                placeholder="Enter your real name"
                                value={missingInfoRealName}
                                onChange={(e) => setMissingInfoRealName(e.target.value)}
                                maxLength={50}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-1">Username (遊戲名稱)</label>
                              <Input
                                placeholder="Enter your username"
                                value={missingInfoGameName}
                                onChange={(e) => setMissingInfoGameName(e.target.value)}
                                maxLength={20}
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button 
                              onClick={async () => {
                                if (!missingInfoRealName.trim() || !missingInfoGameName.trim()) {
                                  alert('Please fill in both fields.');
                                  return;
                                }
                                
                                // Update player state
                                setPlayer(p => ({ 
                                  ...p, 
                                  name: missingInfoRealName.trim(),
                                  gameName: missingInfoGameName.trim()
                                }));
                                
                                // Update database
                                try {
                                  const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
                                  if (userRecord && userRecord.length > 0) {
                                    await base44.entities.UserPokemon.update(userRecord[0].id, { 
                                      realName: missingInfoRealName.trim(),
                                      gameName: missingInfoGameName.trim()
                                    });
                                  }
                                } catch (e) {
                                  console.error("Failed to update profile", e);
                                }
                                
                                setShowMissingInfoDialog(false);
                              }}
                              disabled={!missingInfoRealName.trim() || !missingInfoGameName.trim()}
                              className="w-full bg-green-500 hover:bg-green-600"
                            >
                              Save & Continue
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

                      {/* Username Change Dialog */}
                      <Dialog open={showUsernameDialog} onOpenChange={setShowUsernameDialog}>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <Pencil className="w-5 h-5" /> Change Username
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-slate-600">Cost:</span>
                              <span className="font-bold text-yellow-600 flex items-center gap-1">
                                <Coins className="w-4 h-4" /> 500 coins
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-slate-600">Your coins:</span>
                              <span className={`font-bold ${player.coins >= 500 ? 'text-green-600' : 'text-red-600'}`}>
                                {player.coins}
                              </span>
                            </div>
                            <Input
                              placeholder="Enter new username"
                              value={newUsername}
                              onChange={(e) => setNewUsername(e.target.value)}
                              maxLength={20}
                            />
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setShowUsernameDialog(false)}>
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleChangeUsername}
                              disabled={!newUsername.trim() || player.coins < 500}
                              className="bg-yellow-500 hover:bg-yellow-600 text-black"
                            >
                              Change (500 coins)
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

                      {/* Push Message Dialog */}
                      {showPushMessage && currentPushMessage && (
                        <div className="fixed inset-0 z-[200] bg-black/70 flex items-center justify-center backdrop-blur-sm p-4">
                          <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-white rounded-xl border-4 border-blue-500 p-6 max-w-md w-full shadow-2xl"
                          >
                            <div className="text-center mb-4">
                              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                                <span className="text-3xl">📢</span>
                              </div>
                              <h2 className="text-xl font-black text-slate-800">{currentPushMessage.title}</h2>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4 mb-4 max-h-[200px] overflow-y-auto">
                              {currentPushMessage.content.includes('• ') ? (
                                <ul className="list-disc list-inside text-slate-600 space-y-1">
                                  {currentPushMessage.content.split('\n• ').map((point, idx) => (
                                    <li key={idx}>{point.replace(/^• /, '')}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-slate-600 whitespace-pre-wrap">{currentPushMessage.content}</p>
                              )}
                            </div>
                            <Button 
                              onClick={handleClosePushMessage}
                              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3"
                            >
                              Got it!
                            </Button>
                          </motion.div>
                        </div>
                      )}

                      {/* Daily Login Bonus */}
                      <DailyLoginBonus
                        isOpen={showDailyBonus}
                        onClose={() => setShowDailyBonus(false)}
                        loginStreak={playerLoginStreak}
                        reward={dailyBonusReward}
                        streakMilestone={dailyBonusMilestone}
                        zIndex={100}
                        onClaim={async (reward, milestone) => {
                          // Calculate total rewards
                          let bonusCoins = reward?.coins || 0;
                          let bonusItems = { ...(reward?.items || {}) };
                          
                          if (milestone) {
                            bonusCoins += milestone.coins || 0;
                            for (const [item, count] of Object.entries(milestone.items || {})) {
                              bonusItems[item] = (bonusItems[item] || 0) + count;
                            }
                          }
                          
                          // Update player state
                          const newInventory = { ...player.inventory };
                          for (const [item, count] of Object.entries(bonusItems)) {
                            newInventory[item] = (newInventory[item] || 0) + count;
                          }
                          
                          setPlayer(p => ({
                            ...p,
                            coins: p.coins + bonusCoins,
                            inventory: newInventory
                          }));
                          
                          // Save to database
                          try {
                            const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
                            if (userRecord && userRecord.length > 0) {
                              await base44.entities.UserPokemon.update(userRecord[0].id, {
                                coins: (userRecord[0].coins || 0) + bonusCoins,
                                inventory: newInventory,
                                lastLoginDate: new Date().toISOString(),
                                loginStreak: playerLoginStreak
                              });
                            }
                          } catch (e) {
                            console.error("Failed to save daily bonus", e);
                          }
                        }}
                      />

                      {/* Inactivity Warning Modal */}
                      {showInactivityWarning && (
          <div className="fixed inset-0 z-[200] bg-black/70 flex items-center justify-center backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-xl border-4 border-red-500 p-6 max-w-md mx-4 text-center shadow-2xl"
            >
              <div className="text-5xl mb-4">⚠️</div>
              <h2 className="text-2xl font-black text-red-600 mb-2">Inactivity Warning</h2>
              <p className="text-slate-600 mb-4">
                You will be logged out due to inactivity.
              </p>
              <div className="text-5xl font-mono font-black text-red-600 mb-4 tabular-nums">
                {formatTime(timeUntilLogout)}
              </div>
              <p className="text-sm text-slate-500 mb-4">
                Move your mouse or press any key to stay logged in.
              </p>
              <Button 
                onClick={() => {
                  lastActivityRef.current = Date.now();
                  setShowInactivityWarning(false);
                  setTimeUntilLogout(300);
                }}
                className="bg-green-500 hover:bg-green-600 text-white font-bold px-8 py-3"
              >
                I'm Still Here!
              </Button>
            </motion.div>
          </div>
        )}

        <header className="bg-slate-800 text-white p-3 shadow-md z-50 flex-shrink-0">
          <div className="max-w-full mx-auto flex justify-between items-center px-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg overflow-hidden shadow">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6929558f9d3e9526e600231f/cba8a7b27_Appicon.png" 
                alt="Chemistry Battle"
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-base md:text-lg font-bold font-mono tracking-wider whitespace-nowrap">BWLSS DSE Chem Revision</h1>
          </div>
          <nav className="flex gap-2 md:gap-4 text-[10px] md:text-xs font-bold items-center flex-wrap justify-end">
            <button onClick={() => setActiveTab('game')} className={`${activeTab === 'game' ? 'text-yellow-400' : 'text-slate-400 hover:text-white'}`}>
              遊戲 (Game)
            </button>
            <button onClick={() => setActiveTab('progress')} className={`${activeTab === 'progress' ? 'text-yellow-400' : 'text-slate-400 hover:text-white'}`}>
              進度 (Progress)
            </button>
            <button onClick={() => setActiveTab('pokedex')} className={`${activeTab === 'pokedex' ? 'text-yellow-400' : 'text-slate-400 hover:text-white'}`}>
              圖鑑 (Pokedex)
            </button>
            <button onClick={() => setActiveTab('study')} className={`${activeTab === 'study' ? 'text-yellow-400' : 'text-slate-400 hover:text-white'}`}>
                                AI 工具 (AI Tools)
                              </button>
                              <button onClick={() => setActiveTab('profile')} className={`${activeTab === 'profile' ? 'text-yellow-400' : 'text-slate-400 hover:text-white'}`}>
                                個人檔案 (Profile)
                              </button>
            <a href="https://forms.gle/NfP24edWABAAuJds5" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white flex items-center gap-1 bg-slate-700/50 px-2 py-1 rounded whitespace-nowrap">
              <span>🐛 Bugs</span>
            </a>
            {player.email === 'mkc@bwlss.edu.hk' && (
                                            <button 
                                              onClick={() => {
                                                setTeacherPassword('');
                                                setTeacherPasswordError('');
                                                setShowTeacherDialog(true);
                                              }} 
                                              className="text-slate-400 hover:text-white whitespace-nowrap"
                                            >
                                              老師 (Teacher)
                                            </button>
                                          )}
            <button 
              onClick={() => {
                // Clear all localStorage
                localStorage.removeItem(STORAGE_KEYS.PLAYER_EMAIL);
                localStorage.removeItem(STORAGE_KEYS.PLAYER_NAME);
                localStorage.removeItem(STORAGE_KEYS.PLAYER_AVATAR);
                localStorage.removeItem(STORAGE_KEYS.TRAINER_OUTFIT);
                localStorage.removeItem(STORAGE_KEYS.AURA);
                // Reset state completely
                setIsLoggedIn(false);
                setIsLoggingIn(false);
                setPlayer({ 
                  name: '', 
                  email: '', 
                  gameName: '',
                  avatar: AVATARS[0], 
                  hp: 5, 
                  maxHp: 5,
                  coins: 0,
                  inventory: {},
                  trainerOutfit: 'default_trainer',
                  aura: 'none',
                  unlockedAvatars: ['pikachu'],
                  pokemonProgress: {},
                  unlockedOutfits: ['default_trainer'],
                  unlockedAuras: ['none'],
                  level: 1,
                  xp: 0,
                  correctQuestionIds: [],
                  questionMastery: {},
                  badges: [],
                  currentStreak: 0,
                  bestStreak: 0
                });
                // Reset hasCheckedLogin so auto-login can work again on next page load
                hasCheckedLogin.current = false;
                setGameState('menu');
              }} 
              className="text-slate-400 hover:text-red-400 whitespace-nowrap flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" /> 登出 (Logout)
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 overflow-hidden w-full max-w-6xl mx-auto p-4 h-full flex flex-col">
        
        {activeTab === 'study' && (
          <div className="w-full h-full grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="h-full overflow-hidden">
               <AITutor gameResults={myResults} questionMastery={player.questionMastery} />
            </div>
            <div className="h-full overflow-hidden">
               <FlashcardGenerator />
            </div>
          </div>
        )}

        {activeTab === 'pokedex' && (
          <div className="w-full h-full overflow-hidden">
             <Pokedex 
                unlockedAvatars={[
                  ...AVATARS.filter(av => isAvatarUnlocked(av)).map(av => av.id),
                  ...(player.unlockedAvatars || []).filter(id => EVOLVED_POKEMON[id])
                ]} 
                pokemonProgress={player.pokemonProgress}
                inventory={player.inventory}
                onEvolve={(pokemon, itemUsed) => handleEvolution(pokemon, itemUsed)}
              />
          </div>
        )}

        {/* Training Gym Overlay */}
        {trainingPokemon && (
          <TrainingGym
            pokemon={trainingPokemon}
            pokemonProgress={player.pokemonProgress}
            onComplete={async (rewards) => {
              // Apply rewards
              const pokemonId = trainingPokemon.id;
              const currentProgress = player.pokemonProgress[pokemonId] || { level: 1, xp: 0 };
              let newXp = currentProgress.xp + rewards.xp;
              let newLevel = currentProgress.level;
              
              // Check for level up
              while (newXp >= getPokemonXpForNextLevel(newLevel) && newLevel < player.level) {
                newXp -= getPokemonXpForNextLevel(newLevel);
                newLevel++;
              }
              
              const newProgress = {
                ...player.pokemonProgress,
                [pokemonId]: { level: newLevel, xp: newXp }
              };
              
              setPlayer(p => ({ ...p, pokemonProgress: newProgress }));
              
              // Save to DB
              const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
              if (userRecord && userRecord.length > 0) {
                await base44.entities.UserPokemon.update(userRecord[0].id, { pokemonProgress: newProgress });
              }
              
              setTrainingPokemon(null);
            }}
            onClose={() => setTrainingPokemon(null)}
          />
        )}

        {/* Evolution Animation */}
        {showEvolution && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
            style={{ background: 'radial-gradient(ellipse at center, #1a1a2e 0%, #000000 100%)' }}
          >
            {/* Animated stars background */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(50)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-white rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1.5, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                  }}
                />
              ))}
            </div>

            {/* Energy rings */}
            <motion.div
              className="absolute w-64 h-64 border-4 border-cyan-400/50 rounded-full"
              animate={{ scale: [1, 2, 1], opacity: [0.5, 0, 0.5], rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              className="absolute w-48 h-48 border-4 border-purple-400/50 rounded-full"
              animate={{ scale: [1.5, 1, 1.5], opacity: [0.3, 0.8, 0.3], rotate: -360 }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              className="absolute w-80 h-80 border-2 border-yellow-400/30 rounded-full"
              animate={{ scale: [0.8, 1.5, 0.8], opacity: [0.2, 0.5, 0.2], rotate: 180 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />

            <div className="text-center relative z-10">
              {/* Original Pokemon with glow effect */}
              <motion.div
                animate={{ 
                  scale: [1, 1.3, 1.1, 1.4, 0],
                  filter: ['brightness(1)', 'brightness(2)', 'brightness(3)', 'brightness(5)', 'brightness(10)'],
                  y: [0, -10, 0, -20, 0]
                }}
                transition={{ duration: 4, times: [0, 0.3, 0.5, 0.8, 1] }}
                className="mb-4 relative"
              >
                {/* Glowing aura behind Pokemon */}
                <motion.div
                  className="absolute inset-0 blur-xl"
                  animate={{
                    background: [
                      'radial-gradient(circle, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 100%)',
                      'radial-gradient(circle, rgba(100,200,255,0.8) 0%, rgba(255,100,255,0.5) 50%, rgba(255,255,100,0) 100%)',
                      'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 100%)',
                    ]
                  }}
                  transition={{ duration: 4 }}
                  style={{ width: '200px', height: '200px', marginLeft: '-36px', marginTop: '-36px' }}
                />
                <img src={showEvolution.img} className="w-32 h-32 mx-auto pixelated relative z-10" />

                {/* Sparkles around Pokemon */}
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-3 h-3 bg-yellow-300"
                    style={{
                      left: '50%',
                      top: '50%',
                      clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
                    }}
                    animate={{
                      x: [0, Math.cos(i * 45 * Math.PI / 180) * 80],
                      y: [0, Math.sin(i * 45 * Math.PI / 180) * 80],
                      opacity: [0, 1, 0],
                      scale: [0, 1.5, 0],
                    }}
                    transition={{ duration: 2, delay: 1.5, repeat: 1 }}
                  />
                ))}
              </motion.div>

              {/* Evolution text with dramatic reveal */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mb-8"
              >
                <motion.span
                  className="text-3xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                  animate={{ 
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{ backgroundSize: '200% 200%' }}
                >
                  What's happening?!
                </motion.span>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                  className="text-white text-xl mt-2"
                >
                  {showEvolution.name.split(' ')[0]} is evolving!
                </motion.p>
              </motion.div>

              {/* Evolved Pokemon reveal */}
              <motion.div
                initial={{ scale: 0, opacity: 0, rotateY: 180 }}
                animate={{ scale: 1, opacity: 1, rotateY: 0 }}
                transition={{ delay: 4, duration: 1, type: "spring", bounce: 0.5 }}
              >
                {/* Evolved Pokemon with rainbow glow */}
                <motion.div
                  className="relative inline-block"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <motion.div
                    className="absolute inset-0 blur-2xl opacity-80"
                    animate={{
                      background: [
                        'radial-gradient(circle, rgba(255,215,0,0.8) 0%, rgba(255,100,100,0.4) 50%, transparent 70%)',
                        'radial-gradient(circle, rgba(100,255,218,0.8) 0%, rgba(138,43,226,0.4) 50%, transparent 70%)',
                        'radial-gradient(circle, rgba(255,215,0,0.8) 0%, rgba(255,100,100,0.4) 50%, transparent 70%)',
                      ]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                    style={{ width: '250px', height: '250px', marginLeft: '-55px', marginTop: '-55px' }}
                  />
                  <img 
                    src={EVOLVED_POKEMON[getEvolution(showEvolution.id, evolutionItem)]?.img || showEvolution.img} 
                    className="w-40 h-40 mx-auto pixelated relative z-10 drop-shadow-[0_0_40px_rgba(255,255,255,0.8)]" 
                  />
                </motion.div>

                {/* Congratulations text with shimmer */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 5 }}
                  className="mt-6"
                >
                  <motion.div
                    className="text-2xl font-black mb-2"
                    animate={{
                      color: ['#ffd700', '#ff6b6b', '#4ecdc4', '#a855f7', '#ffd700'],
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    🎉 Congratulations! 🎉
                  </motion.div>
                  <p className="text-xl text-white">
                    Your <span className="text-cyan-400 font-bold">{showEvolution.name.split(' ')[0]}</span> evolved into
                  </p>
                  <motion.p
                    className="text-3xl font-black text-yellow-400 mt-2"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    {EVOLVED_POKEMON[getEvolution(showEvolution.id, evolutionItem)]?.name || 'a new form'}!
                  </motion.p>
                  <p className="text-slate-400 text-sm mt-3">
                    ✨ The evolved Pokémon starts at Level 1 with enhanced base stats! ✨
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 5.5 }}
                >
                  <Button 
                    onClick={async () => {
                      const evolvedId = getEvolution(showEvolution.id, evolutionItem);
                      if (evolvedId) {
                        const newUnlocks = _.union(player.unlockedAvatars, [evolvedId]);
                        // Only set evolved Pokemon to level 1, keep original Pokemon's progress unchanged
                        const newPokemonProgress = {
                          ...player.pokemonProgress,
                          [evolvedId]: { level: 1, xp: 0 }
                        };
                        const evolvedPokemonData = EVOLVED_POKEMON[evolvedId];
                        const newAvatar = evolvedPokemonData ? {
                          id: evolvedPokemonData.id,
                          name: evolvedPokemonData.name,
                          img: evolvedPokemonData.img,
                          type: evolvedPokemonData.type,
                          stats: evolvedPokemonData.stats,
                          ability: evolvedPokemonData.ability,
                          unlockReq: evolvedPokemonData.unlockReq
                        } : player.avatar;

                        setPlayer(p => ({ 
                          ...p, 
                          unlockedAvatars: newUnlocks,
                          pokemonProgress: newPokemonProgress,
                          avatar: newAvatar
                        }));
                        saveToLocalStorage({ avatarId: evolvedId });
                        const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
                        if (userRecord && userRecord.length > 0) {
                          await base44.entities.UserPokemon.update(userRecord[0].id, { 
                            unlockedAvatars: newUnlocks,
                            pokemonProgress: newPokemonProgress
                          });
                        }
                      }
                      setShowEvolution(null);
                      setEvolutionItem(null);
                    }}
                    className="mt-6 bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-400 hover:from-yellow-500 hover:via-orange-600 hover:to-yellow-500 text-black font-black px-10 py-4 text-lg rounded-full shadow-lg shadow-yellow-500/50 border-2 border-yellow-300"
                  >
                    ⭐ Awesome! ⭐
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {activeTab === 'profile' && (
          <ProfileTab 
            player={player}
            setPlayer={setPlayer}
            myResults={myResults}
            refetchUser={refetchUserPokemon}
            getXpForNextLevel={getXpForNextLevel}
            AVATARS={AVATARS}
            EVOLVED_POKEMON={EVOLVED_POKEMON}
            OUTFITS={OUTFITS}
            AURAS={AURAS}
            ITEMS={ITEMS}
            BADGES={BADGES}
            CAMPAIGN_ORDER_FULL={CAMPAIGN_ORDER_FULL}
          />
        )}

        {activeTab === 'progress' && (
          <div className="w-full h-full grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden">
            {/* Left: Badges & Stats */}
            <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
               <div className="flex-shrink-0 grid grid-cols-3 gap-4">
                  <Card className="bg-blue-50 border-blue-200">
                     <div className="p-4 text-center">
                        <div className="text-xs text-blue-600 font-bold uppercase">Level</div>
                        <div className="text-3xl font-black text-blue-800">{player.level}</div>
                     </div>
                  </Card>
                  <Card className="bg-yellow-50 border-yellow-200">
                     <div className="p-4 text-center">
                        <div className="text-xs text-yellow-600 font-bold uppercase">Streak</div>
                        <div className="text-3xl font-black text-yellow-800 flex items-center justify-center gap-1">
                           <Flame className={`w-6 h-6 ${player.currentStreak > 2 ? 'text-orange-500 animate-pulse' : 'text-slate-300'}`} />
                           {player.currentStreak || 0}
                        </div>
                     </div>
                  </Card>
                  <Card className="bg-purple-50 border-purple-200">
                     <div className="p-4 text-center">
                        <div className="text-xs text-purple-600 font-bold uppercase">Badges</div>
                        <div className="text-3xl font-black text-purple-800">{(player.badges || []).length}</div>
                     </div>
                  </Card>
               </div>

               <div className="flex-1 min-h-0">
                  <BadgesList earnedBadges={player.badges} />
               </div>
            </div>

            {/* Right: Leaderboard */}
            <div className="h-full overflow-hidden">
               <Leaderboard />
            </div>
          </div>
        )}

        {activeTab === 'game' && (
          <>
            {/* MENU */}
            {gameState === 'menu' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full h-full flex items-center justify-center">
                <Card className="border-4 border-slate-300 shadow-xl bg-white rounded-xl overflow-hidden w-full h-full flex flex-col">
                  <div className="bg-slate-800 p-2 text-center border-b-4 border-slate-300 shrink-0">
                    <h2 className="text-lg md:text-xl font-bold text-white font-mono">化學對戰 (Chem Battle)</h2>
                  </div>
                  <div className="flex-1 min-h-0 p-2 md:p-4 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-y-auto">
                    {/* Left Column: Profile & Settings */}
                    <div className="flex flex-col h-full gap-3 overflow-hidden">
                        {/* Merged Trainer + Pokemon Info Box */}
                        <div className="bg-white border-4 border-slate-800 rounded-lg p-3 shadow-lg">
                            <div className="flex items-center gap-3">
                                {/* Pokemon Avatar - Clickable */}
                                <button 
                                    onClick={() => setGameState('partner_select')}
                                    className="w-16 h-16 bg-slate-100 rounded-lg border-2 border-slate-300 p-1 flex-shrink-0 hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group relative"
                                    title="Click to switch partner"
                                >
                                    <img 
                                        src={player.avatar?.img} 
                                        alt="Partner"
                                        className="w-full h-full object-contain pixelated"
                                    />
                                    <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/10 rounded-lg flex items-center justify-center">
                                        <Users className="w-4 h-4 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </button>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                                                                  <span className="font-black text-slate-800 text-sm truncate">{player.gameName || 'Player'}</span>
                                                                                  <button 
                                                                                    onClick={() => {
                                                                                      setNewUsername(player.gameName || '');
                                                                                      setShowUsernameDialog(true);
                                                                                    }}
                                                                                    className="p-0.5 hover:bg-slate-200 rounded transition-colors"
                                                                                    title="Change username (500 coins)"
                                                                                  >
                                                                                    <Pencil className="w-3 h-3 text-slate-400 hover:text-slate-600" />
                                                                                  </button>
                                                                                  <div className="bg-yellow-400 text-slate-900 text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0">
                                                                                      Lv.{player.level}
                                                                                  </div>
                                                                              </div>
                                    <div className="text-[10px] text-slate-400 truncate" title={player.email}>
                                          {player.email}
                                      </div>

                                    {/* Pokemon Info with XP Bar */}
                                    <div className="mt-1 bg-slate-50 rounded p-1.5 border border-slate-200">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <span className="text-[10px] text-slate-600 font-bold truncate">
                                                {player.avatar?.name?.split(' ')[0]}
                                            </span>
                                            <span className={`text-[10px] font-bold ${(player.pokemonProgress[player.avatar?.id]?.level || 1) >= POKEMON_MAX_LEVEL ? 'text-yellow-500' : 'text-purple-600'}`}>
                                                {(player.pokemonProgress[player.avatar?.id]?.level || 1) >= POKEMON_MAX_LEVEL ? 'Lv. MAX' : `Lv.${player.pokemonProgress[player.avatar?.id]?.level || 1}`}
                                            </span>
                                        </div>
                                        {(player.pokemonProgress[player.avatar?.id]?.level || 1) < POKEMON_MAX_LEVEL ? (
                                            <div className="flex items-center gap-1">
                                                <span className="text-[8px] text-slate-400 font-mono">EXP</span>
                                                <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                                                    <div 
                                                        className="h-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all duration-500"
                                                        style={{ width: `${Math.min(100, ((player.pokemonProgress[player.avatar?.id]?.xp || 0) / getPokemonXpForNextLevel(player.pokemonProgress[player.avatar?.id]?.level || 1)) * 100)}%` }}
                                                    />
                                                </div>
                                                <span className="text-[8px] text-slate-400 font-mono">
                                                    {player.pokemonProgress[player.avatar?.id]?.xp || 0}/{getPokemonXpForNextLevel(player.pokemonProgress[player.avatar?.id]?.level || 1)}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="text-[8px] text-yellow-600 font-bold text-center">✨ MAX LEVEL REACHED ✨</div>
                                        )}
                                    </div>

                                    {/* Player XP Bar */}
                                    <div className="space-y-0.5 mt-1">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[9px] text-slate-400 font-mono">Trainer EXP</span>
                                            <span className="text-[9px] text-slate-400 font-mono">
                                                {player.xp}/{getXpForNextLevel(player.level)}
                                            </span>
                                        </div>
                                        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                                            <div 
                                                className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-500"
                                                style={{ width: `${Math.min(100, (player.xp / getXpForNextLevel(player.level)) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Customization Section */}
                        <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2 rounded-lg border-2 border-slate-100">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                                <Shirt className="w-3 h-3" /> Trainer Outfit
                            </label>
                            <Select value={player.trainerOutfit} onValueChange={(val) => setPlayer({...player, trainerOutfit: val})}>
                                <SelectTrigger className="h-8 text-xs bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {OUTFITS.filter(o => (player.unlockedOutfits || ['default_trainer']).includes(o.id)).map(o => (
                                        <SelectItem key={o.id} value={o.id}>
                                            <div className="flex items-center gap-2">
                                                <img src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${o.seed}`} className="w-4 h-4" alt={o.name} />
                                                {o.name}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                                <Palette className="w-3 h-3" /> Aura
                            </label>
                            <Select value={player.aura} onValueChange={(val) => setPlayer({...player, aura: val})}>
                                <SelectTrigger className="h-8 text-xs bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {AURAS.filter(a => (player.unlockedAuras || ['none']).includes(a.id)).map(a => (
                                        <SelectItem key={a.id} value={a.id}>
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color, border: a.id === 'none' ? '1px solid #ccc' : 'none' }} />
                                                {a.name}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Update Log */}
                        <div className="flex-1 min-h-0 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg border-2 border-slate-200 p-3 flex flex-col overflow-hidden">
                            <div className="text-xs font-bold text-slate-600 mb-2 flex items-center gap-1">
                                📋 Update Log
                            </div>
                            <div className="flex-1 overflow-y-auto text-[10px] text-slate-600 space-y-2 pr-1">
                                {/* Dynamic logs from database */}
                                {updateLogs.map((log) => (
                                    <div key={log.id}>
                                        <div className="font-bold text-slate-800">
                                            {log.version} {log.date && <span className="text-slate-400 font-normal">({log.date})</span>}
                                        </div>
                                        <ul className="list-disc list-inside ml-1 space-y-0.5">
                                            {(log.changes || []).map((change, idx) => (
                                                <li key={idx}>{change}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                                {/* Fallback static logs for older versions */}
                                <div>
                                    <div className="font-bold text-slate-800">V. 1.0.6</div>
                                    <ul className="list-disc list-inside ml-1 space-y-0.5">
                                        <li>The maximum level of pokemon is lv. 50</li>
                                        <li>Evolved Pokemon now appear in Pokedex</li>
                                        <li>Evolved forms start at Lv.1 with improved base stats</li>
                                        <li>Fixed the presented name of pokemons</li>
                                    </ul>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800">V. 1.0.5</div>
                                    <ul className="list-disc list-inside ml-1 space-y-0.5">
                                        <li>Battle stats now use Pokemon level instead of trainer level</li>
                                        <li>Pokemon HP, ATK, DEF now scale with Pokemon's own level</li>
                                        <li>Fixed level display in battle scene</li>
                                        <li>All timestamps now display in UTC+8 timezone</li>
                                    </ul>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800">V. 1.0.4</div>
                                    <ul className="list-disc list-inside ml-1 space-y-0.5">
                                        <li>New Co-op Mode: Team up with friends to defeat powerful bosses</li>
                                        <li>Team combo bonus for both correct answers</li>
                                        <li>In-game chat for team communication</li>
                                        <li>Fixed XP/Level persistence after logout</li>
                                        <li>Recent Battles now shows up to 10 records</li>
                                        <li>Username displayed instead of real name in battles</li>
                                    </ul>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800">V. 1.0.3</div>
                                    <ul className="list-disc list-inside ml-1 space-y-0.5">
                                        <li>Fixed player/Pokemon progress not persisting after updates</li>
                                        <li>Fixed XP and level display on main menu after battles</li>
                                        <li>Teacher dashboard now shows latest attempts first</li>
                                    </ul>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800">V. 1.0.2</div>
                                    <ul className="list-disc list-inside ml-1 space-y-0.5">
                                        <li>Fixed campaign mode question loading</li>
                                        <li>Fixed Pokemon XP gain and level up logic</li>
                                        <li>Added encounter screen before battle</li>
                                    </ul>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800">V. 1.0.1</div>
                                    <ul className="list-disc list-inside ml-1 space-y-0.5">
                                        <li>PVP: Topic selection moved to room creation</li>
                                        <li>PVP: Only topics with questions available</li>
                                        <li>Added update log panel</li>
                                    </ul>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800">V. 1.0.0</div>
                                    <ul className="list-disc list-inside ml-1 space-y-0.5">
                                        <li>PVP 1v1 battles with shared questions</li>
                                        <li>60-second question timer</li>
                                        <li>Player stats card with win/loss ratio</li>
                                        <li>Ghost room cleanup improvements</li>
                                    </ul>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800">V. 0.8 (Beta)</div>
                                    <ul className="list-disc list-inside ml-1 space-y-0.5">
                                        <li>Initial PVP mode implementation</li>
                                        <li>Pokemon evolution system</li>
                                        <li>Training gym mini-games</li>
                                        <li>Badge achievements</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        </div>

                    {/* Middle Column: Game Settings */}
                    <div className="flex flex-col h-full gap-3">
                        <div className="flex items-center gap-2 pb-1 border-b-2 border-slate-100 flex-shrink-0">
                          <Sparkles className="w-4 h-4 text-slate-500" />
                          <h3 className="font-bold text-base text-slate-700">戰鬥設定 (Battle Settings)</h3>
                        </div>

                        <div className="flex-shrink-0">
                          <label className="block text-xs font-bold text-slate-500 mb-1">難度 (Difficulty)</label>
                          <div className="flex gap-2">
                              {['Easy', 'Medium', 'Hard', 'Mixed'].map(d => (
                              <button
                                  key={d}
                                  onClick={() => setDifficulty(d)}
                                  className={`flex-1 py-2 text-xs rounded-lg font-bold border-2 transition-colors ${difficulty === d ? 
                                  (d === 'Easy' ? 'bg-green-100 border-green-500 text-green-700' : 
                                  d === 'Hard' ? 'bg-red-100 border-red-500 text-red-700' : 
                                  d === 'Mixed' ? 'bg-purple-100 border-purple-500 text-purple-700' :
                                  'bg-blue-100 border-blue-500 text-blue-700') 
                                  : 'bg-white border-slate-200 text-slate-400'}`}
                              >
                                  {d}
                              </button>
                              ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col bg-slate-50 rounded-lg p-3 border-2 border-slate-100 gap-2">
                                <label className="block text-sm font-bold text-slate-600">單次挑戰 - 課題 (Single)</label>
                                <Select value={enemy.unit || ""} onValueChange={(val) => setEnemy({...enemy, unit: val})}>
                                    <SelectTrigger className="border-2 border-slate-200 h-9 text-[10px] bg-white">
                                    <SelectValue placeholder="Select Topic" />
                                    </SelectTrigger>
                                    <SelectContent position="popper" className="max-h-[300px]" sideOffset={5}>
                                        {TOPICS.filter(t => {
                                          // Always allow Mixed Review
                                          if (t === "Mixed Review") return true;
                                          
                                          // Admin can see all topics
                                          if (player.email === 'mkc@bwlss.edu.hk') {
                                            return allQuestions.some(q => q.unit === t);
                                          }
                                          
                                          // If user has a class, only show topics enabled for that class
                                          if (userClass && allowedTopics.length > 0) {
                                            return allowedTopics.includes(t) && allQuestions.some(q => q.unit === t);
                                          }
                                          
                                          // If no class assigned, show all topics (default behavior)
                                          return allQuestions.some(q => q.unit === t);
                                        }).map(t => (
                                            <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                              <Button 
                                  className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-2 text-xs rounded-lg border-b-4 border-rose-700 active:border-b-0 active:translate-y-1 transition-all disabled:bg-slate-300 disabled:border-slate-400"
                                  onClick={() => handleStartGame('single')}
                                  disabled={!player.name.trim() || !player.email.trim() || !enemy.unit}
                              >
                                  單場開始 (Start)
                              </Button>
                          </div>

                          <div className="flex flex-col bg-purple-50 rounded-lg p-3 border-2 border-purple-100 gap-2">
                              <label className="block text-sm font-bold text-purple-700">戰役模式 (Campaign)</label>
                              <Button 
                                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 text-xs rounded-lg border-b-4 border-purple-800 active:border-b-0 active:translate-y-1 transition-all disabled:bg-slate-300 disabled:border-slate-400"
                                  onClick={() => handleStartGame('campaign')}
                                  disabled={!player.name.trim() || !player.email.trim()}
                              >
                                  連續挑戰 (Start)
                              </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 flex-shrink-0">
                          <Button 
                              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 text-sm rounded-lg border-b-4 border-blue-700 active:border-b-0 active:translate-y-1 transition-all disabled:bg-slate-300 disabled:border-slate-400 flex items-center justify-center gap-2"
                              onClick={() => setGameState('multiplayer')}
                              disabled={!player.name.trim() || !player.email.trim()}
                          >
                              <Swords className="w-4 h-4" /> PVP
                          </Button>
                          <Button 
                              className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 text-sm rounded-lg border-b-4 border-green-700 active:border-b-0 active:translate-y-1 transition-all disabled:bg-slate-300 disabled:border-slate-400 flex items-center justify-center gap-2"
                              onClick={() => setGameState('coop')}
                              disabled={!player.name.trim() || !player.email.trim()}
                          >
                              <Users className="w-4 h-4" /> Co-op
                          </Button>
                        </div>

                        {publishedChallenges.length > 0 && (
                        <div className="bg-yellow-50 p-2 rounded border border-yellow-200 flex-shrink-0">
                            <label className="block text-xs font-bold text-yellow-700 mb-1">🔥 Special Challenges</label>
                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {publishedChallenges.map(c => (
                                    <Button 
                                        key={c.id}
                                        size="sm"
                                        className="whitespace-nowrap text-[10px] h-7 bg-yellow-400 hover:bg-yellow-500 text-slate-900"
                                        onClick={() => {
                                            setChallengeSet(c);
                                            setEnemy(prev => ({ ...prev, unit: c.title, name: c.title }));
                                            handleStartGame('challenge');
                                        }}
                                    >
                                        {c.title}
                                    </Button>
                                ))}
                            </div>
                        </div>
                        )}

                        <div className="pt-2 border-t-2 border-slate-100 grid grid-cols-2 gap-3 flex-shrink-0">
                           <Button 
                              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 rounded-lg border-b-4 border-green-700 active:border-b-0 active:translate-y-1 transition-all disabled:bg-slate-300 disabled:border-slate-400 text-xs"
                              onClick={() => handleStartGame('practice')}
                              disabled={!player.name.trim() || !player.email.trim() || !enemy.unit}
                           >
                             開始練習 (Practice)
                           </Button>
                           {getTotalReviewCount(player.questionMastery || {}) > 0 && (
                             <Button 
                                className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 rounded-lg border-b-4 border-purple-700 active:border-b-0 active:translate-y-1 transition-all text-xs flex items-center justify-center gap-1"
                                onClick={() => handleStartGame('review')}
                                disabled={!player.name.trim() || !player.email.trim()}
                             >
                               <RotateCcw className="w-3 h-3" /> Review ({getTotalReviewCount(player.questionMastery || {})})
                             </Button>
                           )}
                           <div className="flex gap-2">
                              <Button 
                                  className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-2 rounded-lg border-b-4 border-yellow-600 active:border-b-0 active:translate-y-1 transition-all disabled:bg-slate-300 disabled:border-slate-400 flex items-center justify-center gap-1 text-xs"
                                  onClick={() => setGameState('shop')}
                                  disabled={!player.name.trim() || !player.email.trim()}
                              >
                              <ShoppingBag className="w-3 h-3" /> {player.coins || 0}
                              </Button>
                              <Button 
                                  className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-3 rounded-lg border-b-4 border-indigo-700 active:border-b-0 active:translate-y-1"
                                  onClick={() => setGameState('crafting')}
                                  disabled={!player.name.trim() || !player.email.trim()}
                                  title="Lab / Crafting"
                              >
                              <FlaskConical className="w-3 h-3" />
                              </Button>
                           </div>
                        </div>
                    </div>

                        {/* Right Column: Recent Battles */}
                        <div className="flex flex-col h-full overflow-hidden">
                        {isLoadingResults ? (
                          <div className="text-center text-slate-500 py-4">Loading battles...</div>
                        ) : (
                          <RecentAttempts attempts={myResults || []} />
                        )}
                        </div>
                        </div>
                        </Card>
                        </motion.div>
                        )}

            {/* PARTNER SELECT */}
            {gameState === 'partner_select' && (
                <PartnerSelection 
                    player={player}
                    setPlayer={setPlayer}
                    avatars={AVATARS}
                    isAvatarUnlocked={isAvatarUnlocked}
                    onBack={() => setGameState('menu')}
                    getXpForNextLevel={getXpForNextLevel}
                    getStatsAtLevel={getStatsAtLevel}
                />
            )}

            {/* SHOP */}
            {gameState === 'shop' && (
                <Shop 
                    coins={player.coins} 
                    inventory={player.inventory}
                    unlockedOutfits={player.unlockedOutfits}
                    unlockedAuras={player.unlockedAuras}
                    onBuy={handleBuyItem}
                    onLeave={() => setGameState('menu')}
                />
            )}

            {/* CRAFTING */}
            {gameState === 'crafting' && (
                <Crafting 
                    inventory={player.inventory}
                    coins={player.coins}
                    onCraft={handleCraftItem}
                    onLeave={() => setGameState('menu')}
                />
            )}

            {/* MULTIPLAYER */}
            {gameState === 'multiplayer' && (
                <MultiplayerGame 
                    player={player}
                    onBack={() => setGameState('menu')}
                />
            )}

            {/* CO-OP MODE */}
            {gameState === 'coop' && (
                <CoopGame 
                    player={player}
                    onBack={() => setGameState('menu')}
                />
            )}

            {/* TUTORIAL / INTRO */}
            {gameState === 'tutorial' && (
              <div className="max-w-3xl mx-auto h-full flex items-center justify-center px-4 py-2">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }} 
                  animate={{ scale: 1, opacity: 1 }} 
                  className="bg-white border-4 border-slate-800 p-4 rounded-xl shadow-2xl relative max-h-full overflow-y-auto scrollbar-thin"
                >
                   <div className="absolute -top-4 -left-4 w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-slate-800 z-10">
                      <span className="text-2xl">🎓</span>
                   </div>
                   
                   <h2 className="text-2xl font-black text-slate-800 mb-1">Chem Battle Prep</h2>
                   <p className="text-slate-500 font-bold text-sm mb-2">Exam Revision Simulator</p>

                   {/* Topic Info */}
                   <div className="bg-purple-100 border-2 border-purple-300 rounded-lg p-3 mb-4">
                      <p className="text-sm font-bold text-purple-800">
                        📚 Topic: <span className="text-purple-600">{enemy.unit || 'Unknown'}</span>
                      </p>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left mb-4">
                      <div className="bg-blue-50 p-3 rounded-lg border-2 border-blue-100">
                          <h3 className="font-bold text-blue-800 mb-1 flex items-center gap-2 text-sm">
                            <Brain className="w-3 h-3" /> Purpose
                          </h3>
                          <p className="text-xs text-blue-700">
                            This game helps you revise Chemistry topics for your DSE exams. 
                            Defeating enemies proves you have mastered the unit!
                          </p>
                      </div>
                      <div className="bg-green-50 p-3 rounded-lg border-2 border-green-100">
                          <h3 className="font-bold text-green-800 mb-1 flex items-center gap-2 text-sm">
                            <Trophy className="w-3 h-3" /> Goal
                          </h3>
                          <p className="text-xs text-green-700">
                             Answer correctly to attack. Reduce the enemy HP to 0 to win. 
                             Collect coins to buy items that help in difficult battles.
                          </p>
                      </div>
                   </div>

                   <div className="bg-slate-100 p-3 rounded-lg border-2 border-slate-200 mb-4 text-left">
                      <h3 className="font-bold text-slate-700 mb-2 text-sm">How to Play:</h3>
                      <ul className="space-y-1 text-xs text-slate-600 font-medium">
                        <li className="flex items-start gap-2">
                          <span className="bg-slate-700 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">1</span>
                          Select the correct answer to deal damage.
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="bg-slate-700 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">2</span>
                          Incorrect answers will hurt your HP.
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="bg-slate-700 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">3</span>
                          Use <span className="font-bold text-orange-500">Items</span> if you are unsure or need health.
                        </li>
                      </ul>
                   </div>

                   <div className="flex gap-3">
                     <Button 
                        onClick={() => setGameState('menu')} 
                        variant="outline"
                        className="flex-1 border-2 border-slate-400 text-slate-600 font-bold py-3 rounded-lg text-base"
                     >
                        ← Return
                     </Button>
                     <Button 
                        onClick={() => setGameState('intro')} 
                        className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg text-base shadow-lg transform transition hover:scale-[1.02]"
                     >
                        I'm Ready! Start Battle ►
                     </Button>
                   </div>
                </motion.div>
              </div>
            )}

            {/* INTRO */}
            {gameState === 'intro' && (
              <div className="max-w-2xl mx-auto mt-12 text-center">
                <motion.div 
                  initial={{ scale: 0 }} 
                  animate={{ scale: 1 }} 
                  className="bg-white border-4 border-slate-800 p-8 rounded-lg shadow-2xl"
                >
                  <h2 className="text-2xl font-bold mb-4">野生的 {enemy.name} 出現了！</h2>
                  <div className="flex justify-center gap-8 items-center my-8">
                    <motion.img 
                      src={player.avatar.img} 
                      className="w-32 h-32 pixelated scale-x-[-1]"
                      initial={{ x: -100, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                    />
                    <span className="text-4xl font-black text-slate-300">VS</span>
                    <motion.img 
                      src={enemy.image} 
                      className="w-32 h-32 pixelated"
                      initial={{ x: 100, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                    />
                  </div>
                  <Button onClick={() => setGameState('battle')} className="bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold px-8 py-4 rounded-full text-xl">
                    就決定是你了！{player.avatar.name.split(' ')[0]}！
                  </Button>
                </motion.div>
              </div>
            )}

            {/* ENCOUNTER - Show battlefield with encounter message */}
            {gameState === 'encounter' && (
              <div className="max-w-5xl mx-auto w-full h-full flex flex-col gap-2 relative">
                <BattleScene 
                  player={{ name: player.gameName || 'Player', image: player.avatar.img, level: player.pokemonProgress[player.avatar?.id]?.level || 1 }}
                  enemy={{ name: enemy.name, image: enemy.image }}
                  playerHealth={player.hp}
                  enemyHealth={enemy.hp}
                  playerMaxHealth={player.maxHp}
                  enemyMaxHealth={enemy.maxHp}
                  battleState="idle"
                  playerStatus={[]}
                  enemyStatus={[]}
                  difficulty={enemy.difficulty}
                  className="flex-grow min-h-0"
                  playerAura={player.aura}
                  trainerImage={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${OUTFITS.find(o => o.id === player.trainerOutfit)?.seed || player.trainerOutfit}`}
                />
                <div className="h-[120px] flex-shrink-0">
                  <button 
                    onClick={() => setGameState('battle')}
                    className="bg-white border-4 border-slate-800 rounded-xl p-4 h-full w-full flex items-center justify-between shadow-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <p className="text-xl font-bold text-slate-800">
                      遇到了野生的 {enemy.name}！
                    </p>
                    <span className="animate-bounce text-slate-400">▼</span>
                  </button>
                </div>
              </div>
            )}

            {/* BATTLE */}
            {(gameState === 'battle' || gameState === 'turnResult' || gameState === 'animating') && (
              <div className="max-w-5xl mx-auto w-full h-full flex flex-col gap-2 relative">
                {/* Battle Scene takes flexible height */}
                <BattleScene 
                  player={{ name: player.gameName || 'Player', image: player.avatar.img, level: player.pokemonProgress[player.avatar?.id]?.level || 1 }}
                  enemy={{ name: enemy.name, image: enemy.image, level: enemy.level }}
                  playerHealth={player.hp}
                  enemyHealth={enemy.hp}
                  playerMaxHealth={player.maxHp}
                  enemyMaxHealth={enemy.maxHp}
                  battleState={battleAnimation}
                  playerStatus={playerStatus}
                  enemyStatus={enemyStatus}
                  difficulty={enemy.difficulty}
                  className="flex-grow min-h-0"
                  playerAura={player.aura}
                  trainerImage={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${OUTFITS.find(o => o.id === player.trainerOutfit)?.seed || player.trainerOutfit}`}
                  actionText={gameState === 'turnResult' ? turnFeedback?.actionDesc : null}
                  playerStats={(() => {
                    const pokemonLevel = player.pokemonProgress[player.avatar?.id]?.level || 1;
                    return getStatsAtLevel(player.avatar?.stats, pokemonLevel);
                  })()}
                  enemyStats={{
                    atk: 5 + Math.floor(enemy.level * 0.5),
                    def: 4 + Math.floor(enemy.level * 0.3),
                    spd: 5 + Math.floor(enemy.level * 0.2)
                  }}
                  itemAnimation={itemAnimation}
                  />
                
                {/* Fullscreen Question Overlay during battle */}
                {gameState === 'battle' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 z-40 flex flex-col p-4 bg-slate-900/90 backdrop-blur-sm rounded-lg"
                  >
                    {/* Question Area */}
                    <div className="flex-1 bg-white border-4 border-slate-700 rounded-lg p-4 flex flex-col shadow-lg overflow-hidden mb-4">
                      <div className="flex justify-between items-start mb-2 flex-shrink-0">
                          <div className="flex items-center gap-2">
                            <div className="px-2 py-0.5 bg-slate-200 rounded text-[10px] font-bold text-slate-600 uppercase">
                              {currentQuestions[currentQIndex]?.difficulty || 'Normal'}
                            </div>
                            <div className="px-2 py-0.5 bg-slate-800 text-white rounded text-[10px] font-bold font-mono flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {Math.floor(battleTime / 3600).toString().padStart(2, '0')}:{Math.floor((battleTime % 3600) / 60).toString().padStart(2, '0')}:{(battleTime % 60).toString().padStart(2, '0')}
                            </div>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              className="h-5 px-2 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold"
                              onClick={handleSurrender}
                            >
                              <Home className="w-3 h-3 mr-1" /> Surrender
                            </Button>
                          </div>
                          <div className="text-xs text-slate-400">Q{currentQIndex + 1}/{currentQuestions.length}</div>
                      </div>
                      <div className="flex-1 overflow-y-auto">
                        <div 
                          className="font-bold text-base md:text-lg leading-relaxed question-content"
                          dangerouslySetInnerHTML={{ __html: currentQuestions[currentQIndex]?.question || '' }}
                        />
                      </div>
                    </div>

                    {/* Answer Options */}
                    <div className="flex-shrink-0">
                      {!showInventory ? (
                          <>
                              <div className="mb-3">
                                <MovesMenu 
                                  options={currentQuestions[currentQIndex]?.options || []} 
                                  onSelect={handleAnswer} 
                                  removedIndices={removedOptions}
                                />
                              </div>
                              <Button 
                                  onClick={() => setShowInventory(true)}
                                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold border-b-4 border-orange-700 active:border-b-0 active:translate-y-1 h-10"
                              >
                                  <Backpack className="mr-2 w-4 h-4" /> Bag ({Object.values(player.inventory || {}).filter(v => v > 0).reduce((a,b)=>a+b, 0)})
                              </Button>
                          </>
                      ) : (
                          <div className="bg-slate-100 border-4 border-slate-700 rounded-lg p-3 max-h-[200px] overflow-y-auto">
                              <div className="flex justify-between items-center mb-2">
                                  <h3 className="font-bold text-slate-700">Your Bag</h3>
                                  <Button size="sm" variant="ghost" onClick={() => setShowInventory(false)}>Close</Button>
                              </div>
                              {Object.keys(player.inventory).filter(itemId => ITEMS[itemId]).length === 0 ? (
                                  <div className="text-center text-slate-400 py-4">Empty - No usable items</div>
                              ) : (
                                  <div className="grid gap-2">
                                      {Object.keys(player.inventory).filter(itemId => ITEMS[itemId] && ITEMS[itemId].type === 'battle').map(itemId => (
                                          <div key={itemId} className="bg-white border-2 border-slate-200 rounded p-2 flex justify-between items-center">
                                              <div className="flex items-center gap-2">
                                                  <span className="text-2xl">{ITEMS[itemId].icon}</span>
                                                  <div>
                                                      <div className="font-bold text-sm">{ITEMS[itemId].name}</div>
                                                      <div className="text-[10px] text-blue-600">{ITEMS[itemId].description}</div>
                                                      <div className="text-xs text-slate-400">x{player.inventory[itemId]}</div>
                                                  </div>
                                              </div>
                                              <Button size="sm" onClick={() => handleUseItem(itemId)}>Use</Button>
                                          </div>
                                      ))}
                                      {Object.keys(player.inventory).filter(itemId => ITEMS[itemId] && ITEMS[itemId].type === 'battle').length === 0 && (
                                          <div className="text-center text-slate-400 py-2 text-sm">No battle items available</div>
                                      )}
                                  </div>
                              )}
                          </div>
                      )}
                    </div>
                  </motion.div>
                )}
                
                {/* Explanation Panel at bottom during turnResult */}
                {gameState === 'turnResult' && (
                  <div className="h-[200px] flex-shrink-0">
                    <DialogueBox 
                      text={turnFeedback} 
                      onNext={handleNextTurn}
                    />
                  </div>
                )}
              </div>
            )}

            {/* END SCREEN */}
            {(gameState === 'win' || gameState === 'lose') && (
              <div className="w-full h-full flex items-center justify-center p-2 md:p-4 relative overflow-hidden">
                {/* Simple Background */}
                {gameState === 'win' ? (
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-yellow-100 to-orange-100" />
                ) : (
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-slate-800 to-purple-900" />
                )}

                <Card className={`border-4 shadow-2xl p-3 md:p-4 rounded-xl w-full max-w-6xl relative z-10 backdrop-blur-md ${gameState === 'win' ? 'bg-white/90 border-yellow-300' : 'bg-slate-800/90 border-slate-600 text-white'}`}>
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }} 
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: "spring", bounce: 0.4 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center"
                  >
                    {/* Left Column: Result & Stats */}
                    <div className="text-center md:text-left space-y-2">
                      <div className="flex flex-row items-center gap-3">
                          <div className="text-4xl">
                              {gameState === 'win' ? '🏆' : '💀'}
                          </div>
                          <div>
                              <h2 className="text-3xl font-black text-slate-800 leading-tight">
                                  {gameState === 'win' ? 'Victory!' : 'Defeated...'}
                              </h2>
                          </div>
                      </div>

                      <p className="text-sm text-slate-600 font-bold">
                        {gameState === 'win' 
                          ? `Excellent work, ${player.gameName || 'Trainer'}! You defeated ${enemy.name}!`
                                                          : `Don't give up, ${player.gameName || 'Trainer'}. Review ${enemy.unit} and try again!`
                        }
                      </p>

                      <div className="bg-slate-100/80 p-2 rounded-xl border-2 border-slate-200 grid grid-cols-3 gap-2">
                        <div className="text-center p-1">
                          <div className="text-slate-500 text-[9px] uppercase font-bold">Mistakes</div>
                          <div className="font-black text-xl text-rose-500">{mistakes}</div>
                        </div>
                        <div className="text-center p-1 border-l-2 border-slate-200">
                          <div className="text-slate-500 text-[9px] uppercase font-bold">EXP Gained</div>
                          <div className="font-black text-xl text-blue-600">+{xpGained}</div>
                        </div>
                         <div className="text-center p-1 border-l-2 border-slate-200">
                           <div className="text-slate-500 text-[9px] uppercase font-bold">Level</div>
                           <div className="font-black text-xl text-purple-600">
                               {player.level}
                               {leveledUp && <span className="text-[10px] block text-yellow-500 animate-bounce">LEVEL UP!</span>}
                           </div>
                         </div>
                         
                         {/* Coin Breakdown */}
                         {coinBreakdown.length > 0 && (
                           <div className="col-span-3 mt-1 p-1.5 bg-yellow-50 rounded-lg border border-yellow-200">
                             <div className="text-[10px] font-bold text-yellow-800 mb-0.5">💰 Coins</div>
                             <div className="grid grid-cols-3 gap-1 text-[9px]">
                               {coinBreakdown.slice(0, 6).map((item, idx) => (
                                 <div key={idx} className="flex justify-between">
                                   <span className="text-slate-600 truncate">{item.label}</span>
                                   <span className="font-bold text-yellow-700">+{item.amount}</span>
                                 </div>
                               ))}
                             </div>
                           </div>
                         )}
                         
                         {/* Battle Drops & Pokemon XP in one row */}
                         <div className="col-span-3 mt-1 grid grid-cols-2 gap-1">
                           {/* Battle Drops */}
                           {battleDrops.length > 0 && (
                             <div className="p-1.5 bg-purple-50 rounded-lg border border-purple-200">
                               <div className="text-[10px] font-bold text-purple-800 mb-0.5">✨ Drops</div>
                               <div className="flex gap-1 flex-wrap">
                                 {battleDrops.map((drop, idx) => (
                                   <div key={idx} className="flex items-center gap-0.5 bg-white px-1 py-0.5 rounded border border-purple-200">
                                     <span className="text-sm">{drop.icon}</span>
                                     <span className="text-[9px] text-purple-600">x{drop.count}</span>
                                   </div>
                                 ))}
                               </div>
                             </div>
                           )}

                           {/* Pokemon XP */}
                           <div className={`p-1.5 bg-blue-50 rounded-lg border border-blue-100 flex items-center gap-2 ${battleDrops.length === 0 ? 'col-span-2' : ''}`}>
                              <img src={player.avatar?.img} className="w-8 h-8" />
                              <div>
                                  <div className="font-bold text-[10px]">{player.avatar?.name?.split(' ')[0] || 'Pokemon'}</div>
                                  <div className="text-[9px] text-slate-500">
                                      Lv.{player.pokemonProgress[player.avatar?.id]?.level || 1} (+{pokemonXpGained} XP)
                                  </div>
                              </div>
                           </div>
                         </div>

                         {newBadges.length > 0 && (
                           <div className="col-span-3 mt-1 p-1.5 bg-yellow-100 rounded-lg border border-yellow-300 animate-pulse">
                              <div className="text-[10px] text-yellow-800 font-bold text-center">NEW BADGE!</div>
                              <div className="flex justify-center gap-1">
                                 {newBadges.map((b, i) => (
                                    <span key={i} title={b.name} className="text-lg">{b.icon}</span>
                                 ))}
                              </div>
                           </div>
                         )}
                      </div>
                      </div>

                    {/* Right Column: Analysis & Actions */}
                    <div className="flex flex-col gap-2 h-full justify-center">
                      {/* Feedback Section */}
                      <div className="p-3 bg-yellow-50 border-2 border-yellow-200 rounded-xl text-slate-700 shadow-sm">
                        <h4 className="font-bold text-sm text-yellow-800 mb-1 flex items-center gap-1">
                          {gameState === 'win' ? <><Sparkles className="w-4 h-4"/> Analysis</> : <><Brain className="w-4 h-4"/> Study Tips</>}
                        </h4>
                        {gameState === 'win' ? (
                          <p className="text-xs leading-relaxed">
                            Great job mastering <b>{enemy.unit}</b>! 
                            {gameMode === 'single' && (
                               <> Why not challenge the next unit?</>
                            )}
                          </p>
                        ) : (
                          <p className="text-xs leading-relaxed">
                            It seems you struggled with <b>{enemy.unit}</b>. 
                            Review your notes and try <b>Practice Mode</b>!
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        {/* Catch Section */}
                        {gameState === 'win' && catchOpportunity && !(player.unlockedAvatars || []).includes(catchOpportunity) && (
                           <div className="p-2 bg-red-50 rounded-lg border-2 border-red-200 flex flex-col gap-1">
                              <div className="font-bold text-red-800 flex items-center gap-1 text-xs">
                                 <CircleDot className="animate-ping w-2 h-2 text-red-500" />
                                 野生的 {AVATARS.find(a => a.id === catchOpportunity)?.name || catchOpportunity} 出現了！
                              </div>
                              <div className="text-[10px] text-slate-600 flex items-center justify-between">
                                <span>嘗試: <span className="font-bold text-red-600">{catchAttempts}</span></span>
                                <span>捕捉率: <span className="font-bold text-blue-600">{Math.min(100, 30 + (catchAttempts * 5) + catchBonus)}%</span></span>
                              </div>
                              
                              {catchState === 'idle' && catchAttempts > 0 ? (
                                <div className="space-y-1">
                                  <Button 
                                     onClick={async () => {
                                         const currentAttemptNumber = catchAttempts;
                                         setCatchAttempts(prev => prev - 1);
                                         setCatchState('throwing');
                                         await new Promise(r => setTimeout(r, 5500));
                                         const attemptBonus = currentAttemptNumber * 5;
                                         const successRate = Math.min(100, 30 + attemptBonus + catchBonus);
                                         if (Math.random() * 100 < successRate) {
                                             setCatchState('caught');
                                             const newUnlocks = _.union(player.unlockedAvatars || [], [catchOpportunity]);
                                             setPlayer(p => ({ ...p, unlockedAvatars: newUnlocks }));
                                             base44.entities.UserPokemon.filter({ userEmail: player.email }, null, 1).then(res => {
                                                 if (res && res.length > 0) {
                                                      base44.entities.UserPokemon.update(res[0].id, { unlockedAvatars: newUnlocks });
                                                 }
                                             });
                                         } else {
                                             setCatchState('escaped');
                                         }
                                     }}
                                     className="w-full bg-red-500 hover:bg-red-600 text-white font-bold text-xs py-1.5"
                                     >
                                     🔴 投擲精靈球！
                                  </Button>
                                  <div className="flex gap-1 flex-wrap">
                                    {Object.values(ITEMS).filter(item => item.type === 'catch' || item.type === 'catch_boost').map(item => {
                                      const count = player.inventory[item.id] || 0;
                                      if (count <= 0) return null;
                                      return (
                                        <Button
                                          key={item.id}
                                          size="sm"
                                          variant="outline"
                                          className="text-[10px] h-6 px-1.5"
                                          onClick={() => {
                                            const newInventory = { ...player.inventory };
                                            newInventory[item.id] = (newInventory[item.id] || 0) - 1;
                                            if (newInventory[item.id] <= 0) delete newInventory[item.id];
                                            setPlayer(p => ({ ...p, inventory: newInventory }));
                                            if (item.type === 'catch') {
                                              setCatchAttempts(prev => prev + (item.extraAttempts || 1));
                                              setCatchBonus(prev => prev + (item.catchBonus || 0));
                                            } else if (item.type === 'catch_boost') {
                                              setCatchBonus(prev => prev + (item.catchBonus || 0));
                                            }
                                          }}
                                        >
                                          {item.icon} x{count}
                                        </Button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ) : catchState === 'idle' && catchAttempts <= 0 ? (
                                <div className="text-center text-slate-500 font-bold text-[10px] py-1">
                                  沒有機會了...使用道具！
                                  <div className="flex gap-1 mt-1 justify-center">
                                    {Object.values(ITEMS).filter(item => item.type === 'catch').map(item => {
                                      const count = player.inventory[item.id] || 0;
                                      if (count <= 0) return null;
                                      return (
                                        <Button
                                          key={item.id}
                                          size="sm"
                                          variant="outline"
                                          className="text-[10px] h-6 px-1.5"
                                          onClick={() => {
                                            const newInventory = { ...player.inventory };
                                            newInventory[item.id] = (newInventory[item.id] || 0) - 1;
                                            if (newInventory[item.id] <= 0) delete newInventory[item.id];
                                            setPlayer(p => ({ ...p, inventory: newInventory }));
                                            setCatchAttempts(prev => prev + (item.extraAttempts || 1));
                                            setCatchBonus(prev => prev + (item.catchBonus || 0));
                                          }}
                                        >
                                          {item.icon} x{count}
                                        </Button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ) : (catchState === 'caught' || catchState === 'escaped') ? (
                                <div className={`text-center font-bold text-xs ${catchState === 'caught' ? 'text-green-600' : 'text-slate-500'}`}>
                                  {catchState === 'caught' 
                                    ? `成功捕獲！` 
                                    : catchAttempts > 0 ? '逃跑了...' : '逃跑了...'}
                                  {catchState === 'escaped' && catchAttempts > 0 && (
                                    <Button 
                                      onClick={() => setCatchState('idle')}
                                      size="sm"
                                      className="mt-1 w-full bg-orange-500 hover:bg-orange-600 text-xs"
                                    >
                                      再試 ({catchAttempts})
                                    </Button>
                                  )}
                                </div>
                              ) : null}
                           </div>
                        )}
                        
                        {/* Pokemon Catch Animation Overlay */}
                        {catchOpportunity && (catchState === 'throwing' || catchState === 'caught' || catchState === 'escaped') && (
                          <div className="fixed inset-0 z-[100]">
                            <PokemonCatchAnimation 
                              catchState={catchState}
                              pokemonImage={AVATARS.find(a => a.id === catchOpportunity)?.img || SPRITES.player[catchOpportunity]}
                              pokemonName={AVATARS.find(a => a.id === catchOpportunity)?.name || catchOpportunity}
                            />
                            {(catchState === 'caught' || catchState === 'escaped') && (
                              <Button 
                                onClick={() => setCatchState('idle')}
                                className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[110] bg-white text-black font-bold px-8 py-3"
                              >
                                Continue
                              </Button>
                            )}
                          </div>
                        )}

                        {gameState === 'win' && gameMode === 'campaign' && campaignIndex < shuffledCampaignTopics.length - 1 && (
                          <div className="space-y-2">
                            {/* Campaign Progress Info */}
                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-2 text-center">
                              <div className="text-xs font-bold text-purple-700">Campaign</div>
                              <div className="text-[10px] text-purple-600">
                                Stage {campaignIndex + 1} / {shuffledCampaignTopics.length} • Total XP: {campaignXpTotal + xpGained}
                              </div>
                            </div>
                            <Button 
                              onClick={continueCampaign}
                              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold text-sm py-3 rounded-lg shadow-lg border-b-2 border-green-700 active:border-b-0 active:translate-y-0.5 transition-all animate-pulse"
                            >
                               Next Level ►
                            </Button>
                          </div>
                        )}

                        {gameState === 'lose' && (
                          <Button 
                            onClick={() => {
                              setGameMode('practice');
                              startBattle(enemy.unit);
                            }}
                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm py-3 rounded-lg shadow-lg border-b-2 border-emerald-700 active:border-b-0 active:translate-y-0.5 transition-all"
                          >
                             Enter Practice Mode
                          </Button>
                        )}

                        {/* Show campaign complete message if it's the last stage */}
                        {gameState === 'win' && gameMode === 'campaign' && campaignIndex >= shuffledCampaignTopics.length - 1 && (
                          <div className="bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-300 rounded-lg p-3 text-center mb-2">
                            <div className="text-lg font-black text-yellow-800">🎉 Campaign Complete! 🎉</div>
                            <div className="text-sm font-bold text-yellow-700">Total XP Earned: {campaignXpTotal + xpGained}</div>
                          </div>
                        )}
                        <Button 
                          onClick={() => setGameState('menu')}
                          className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm py-3 rounded-lg shadow-lg border-b-2 border-sky-700 active:border-b-0 active:translate-y-0.5 transition-all"
                        >
                           Main Menu
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                </Card>
              </div>
            )}
          </>
        )}

      </main>
      </div>
      </div>
      );
      }