import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from 'framer-motion';
import { Users, ArrowLeft, Plus, RefreshCw, Lock, Send, MessageCircle, Shield, Swords, Heart, Zap, Crown, Flag } from 'lucide-react';
import _ from 'lodash';
import BattleScene from './BattleScene';
import MovesMenu from './MovesMenu';
import { AVATARS, SPRITES, ITEMS } from './GameConstants';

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
  "Mixed Review"
];

// Boss abilities that trigger based on HP thresholds or turn count
const BOSS_ABILITIES = {
  earthquake: { name: 'Earthquake', icon: '🌋', description: 'Deals 15 damage to ALL players!', damage: 15, aoe: true },
  rage: { name: 'Rage', icon: '😤', description: 'Boss attack power increased!', buffDamage: 10 },
  poison_cloud: { name: 'Poison Cloud', icon: '☠️', description: 'Poisons both players! -5 HP per turn', dot: 5, duration: 3 },
  heal: { name: 'Regenerate', icon: '💚', description: 'Boss recovers 20 HP!', heal: 20 },
  thunder: { name: 'Thunder Storm', icon: '⚡', description: 'Random player takes 25 damage!', damage: 25, randomTarget: true },
  confuse: { name: 'Confusion', icon: '😵', description: 'Time reduced by 10 seconds next turn!', reduceTime: 10 },
};

const BOSS_DATA = {
  "Topic 1 - Planet Earth": { 
    name: "Mega Groudon", hp: 150, level: 15, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/383.png",
    abilities: [
      { trigger: 'hp', threshold: 0.5, ability: 'earthquake' },
      { trigger: 'hp', threshold: 0.25, ability: 'rage' }
    ]
  },
  "Topic 2 - Microscopic World (I)": { 
    name: "Mega Reuniclus", hp: 140, level: 14, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/579.png",
    abilities: [
      { trigger: 'turn', threshold: 5, ability: 'poison_cloud' },
      { trigger: 'hp', threshold: 0.3, ability: 'heal' }
    ]
  },
  "Topic 3 - Metals": { 
    name: "Mega Steelix", hp: 180, level: 18, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/208.png",
    abilities: [
      { trigger: 'hp', threshold: 0.6, ability: 'earthquake' },
      { trigger: 'hp', threshold: 0.3, ability: 'rage' }
    ]
  },
  "Topic 4 - Acids and Bases": { 
    name: "Mega Muk", hp: 160, level: 16, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/89.png",
    abilities: [
      { trigger: 'turn', threshold: 3, ability: 'poison_cloud' },
      { trigger: 'hp', threshold: 0.4, ability: 'heal' }
    ]
  },
  "Topic 5 - Fossil Fuels and Carbon Compounds": { 
    name: "Mega Aerodactyl", hp: 155, level: 15, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/142.png",
    abilities: [
      { trigger: 'turn', threshold: 4, ability: 'thunder' },
      { trigger: 'hp', threshold: 0.25, ability: 'rage' }
    ]
  },
  "Topic 6 - Microscopic World (II)": { 
    name: "Mega Electrode", hp: 145, level: 14, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/101.png",
    abilities: [
      { trigger: 'turn', threshold: 3, ability: 'thunder' },
      { trigger: 'hp', threshold: 0.3, ability: 'confuse' }
    ]
  },
  "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis": { 
    name: "Mega Magnezone", hp: 170, level: 17, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/462.png",
    abilities: [
      { trigger: 'turn', threshold: 4, ability: 'thunder' },
      { trigger: 'hp', threshold: 0.4, ability: 'rage' }
    ]
  },
  "Topic 8 - Chemical Reactions and Energy": { 
    name: "Mega Typhlosion", hp: 165, level: 16, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/157.png",
    abilities: [
      { trigger: 'hp', threshold: 0.5, ability: 'earthquake' },
      { trigger: 'hp', threshold: 0.2, ability: 'rage' }
    ]
  },
  "Topic 9 - Rate of Reaction": { 
    name: "Mega Zapdos", hp: 175, level: 18, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/145.png",
    abilities: [
      { trigger: 'turn', threshold: 2, ability: 'thunder' },
      { trigger: 'hp', threshold: 0.3, ability: 'confuse' }
    ]
  },
  "Topic 10 - Chemical Equilibrium": { 
    name: "Mega Claydol", hp: 160, level: 16, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/344.png",
    abilities: [
      { trigger: 'turn', threshold: 5, ability: 'heal' },
      { trigger: 'hp', threshold: 0.3, ability: 'confuse' }
    ]
  },
  "Topic 11 - Chemistry of Carbon Compounds": { 
    name: "Mega Weezing", hp: 155, level: 15, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/110.png",
    abilities: [
      { trigger: 'turn', threshold: 2, ability: 'poison_cloud' },
      { trigger: 'hp', threshold: 0.4, ability: 'heal' }
    ]
  },
  "Topic 12 - Patterns in the Chemical World": { 
    name: "Mega Steelix", hp: 185, level: 19, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/208.png",
    abilities: [
      { trigger: 'hp', threshold: 0.5, ability: 'earthquake' },
      { trigger: 'hp', threshold: 0.25, ability: 'rage' }
    ]
  },
  "Mixed Review": { 
    name: "Mega Mewtwo", hp: 250, level: 25, 
    image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/150.png",
    abilities: [
      { trigger: 'turn', threshold: 3, ability: 'confuse' },
      { trigger: 'hp', threshold: 0.5, ability: 'thunder' },
      { trigger: 'hp', threshold: 0.25, ability: 'rage' }
    ]
  }
};

// Team roles for coordinated play
const TEAM_ROLES = {
  attacker: { name: 'Attacker', icon: '⚔️', description: 'Deal 1.5x damage when correct', damageMultiplier: 1.5, defenseMultiplier: 0.8 },
  defender: { name: 'Defender', icon: '🛡️', description: 'Take 50% less damage, deal normal damage', damageMultiplier: 1.0, defenseMultiplier: 0.5 },
  balanced: { name: 'Balanced', icon: '⚖️', description: 'Normal damage and defense', damageMultiplier: 1.0, defenseMultiplier: 1.0 },
};

const QUESTION_TIME = 45;

export default function CoopGame({ player, onBack }) {
  const queryClient = useQueryClient();
  const [gamePhase, setGamePhase] = useState('lobby'); // lobby, waiting, battle, result
  const [selectedTopic, setSelectedTopic] = useState('');
  const [roomName, setRoomName] = useState('');
  const [password, setPassword] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [battleAnimation, setBattleAnimation] = useState('idle');
  const [actionText, setActionText] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [showChat, setShowChat] = useState(true);
  const chatEndRef = useRef(null);
  const [selectedRole, setSelectedRole] = useState('balanced');
  const [bossAbilityTriggered, setBossAbilityTriggered] = useState(null);
  const [teamComboStreak, setTeamComboStreak] = useState(0);

  // Session polling using react-query (like PVP)
  const { data: currentSession, refetch: refetchSession } = useQuery({
    queryKey: ['coopSession', sessionId],
    queryFn: async () => {
      if (!sessionId) return null;
      const res = await base44.entities.BattleSession.filter({ id: sessionId }, null, 1);
      return res[0] || null;
    },
    enabled: !!sessionId,
    refetchInterval: 1500
  });

  // Sync chat messages from session
  useEffect(() => {
    if (currentSession?.chatLog) {
      setChatMessages(currentSession.chatLog);
    }
  }, [currentSession?.chatLog]);

  // Handle view changes based on session status
  useEffect(() => {
    if (currentSession) {
      if (currentSession.status === 'active' && gamePhase === 'waiting') {
        setGamePhase('battle');
        setTimeLeft(QUESTION_TIME);
      }
      if (currentSession.status === 'finished' && gamePhase !== 'result') {
        setGamePhase('result');
      }
    }
  }, [currentSession?.status, gamePhase]);

  // Fetch available coop rooms
  const { data: coopRooms, refetch: refetchRooms } = useQuery({
    queryKey: ['coopRooms'],
    queryFn: async () => {
      const rooms = await base44.entities.BattleSession.filter({ status: 'waiting' }, '-created_date', 20);
      return rooms.filter(r => r.roomName?.startsWith('COOP_'));
    },
    refetchInterval: gamePhase === 'lobby' ? 3000 : false,
    initialData: []
  });

  // Fetch questions
  const { data: allQuestions } = useQuery({
    queryKey: ['questions'],
    queryFn: () => base44.entities.Question.list(null, 500),
    initialData: []
  });

  // Available topics (only those with questions)
  const availableTopics = TOPICS.filter(t => 
    t === "Mixed Review" || allQuestions.some(q => q.unit === t)
  );

  // Create room mutation
  const createRoomMutation = useMutation({
    mutationFn: async (data) => {
      const questions = data.topic === "Mixed Review" 
        ? _.sampleSize(allQuestions, 20)
        : _.sampleSize(allQuestions.filter(q => q.unit === data.topic), 20);
      
      const boss = BOSS_DATA[data.topic] || BOSS_DATA["Mixed Review"];
      
      return base44.entities.BattleSession.create({
        hostEmail: player.email,
        roomName: `COOP_${data.roomName}`,
        selectedTopic: data.topic,
        players: [{
          email: player.email,
          name: player.gameName || player.name,
          avatar: player.avatar?.id || 'pikachu',
          hp: 100,
          maxHp: 100,
          ready: false
        }],
        maxPlayers: 2,
        password: data.password || '',
        status: 'waiting',
        questionSet: questions.map(q => ({
          id: q.id,
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation
        })),
        questionIndex: 0,
        answers: {},
        chatLog: [],
        bossHp: boss.hp,
        bossMaxHp: boss.hp,
        bossName: boss.name,
        bossLevel: boss.level,
        bossImage: boss.image,
        bossAbilities: boss.abilities || [],
        triggeredAbilities: [],
        teamDamageBonus: 0,
        teamComboStreak: 0,
        bossRageActive: false,
        poisonTurnsLeft: 0,
        timeReduction: 0,
        playerRoles: {}
      });
    },
    onSuccess: (session) => {
      setSessionId(session.id);
      setGamePhase('waiting');
    }
  });

  // Join room mutation
  const joinRoomMutation = useMutation({
    mutationFn: async ({ roomId, password }) => {
      const room = await base44.entities.BattleSession.filter({ id: roomId }, null, 1);
      if (!room || room.length === 0) throw new Error('Room not found');
      
      const session = room[0];
      if (session.password && session.password !== password) {
        throw new Error('Incorrect password');
      }
      if (session.players.length >= 2) {
        throw new Error('Room is full');
      }
      
      const updatedPlayers = [...session.players, {
        email: player.email,
        name: player.gameName || player.name,
        avatar: player.avatar?.id || 'pikachu',
        hp: 100,
        maxHp: 100,
        ready: false
      }];
      
      await base44.entities.BattleSession.update(roomId, { players: updatedPlayers });
      return { ...session, id: roomId, players: updatedPlayers };
    },
    onSuccess: (session) => {
      setSessionId(session.id);
      setGamePhase('waiting');
    },
    onError: (err) => {
      alert(err.message);
    }
  });

  // Update session mutation
  const updateSessionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.BattleSession.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['coopSession', sessionId]);
    }
  });

  // Timer for questions - includes time reduction from boss abilities
  useEffect(() => {
    if (gamePhase !== 'battle' || !currentSession) return;
    
    const timeReduction = currentSession.timeReduction || 0;
    const effectiveTime = Math.max(15, QUESTION_TIME - timeReduction);
    
    // Reset time when question changes
    if (selectedAnswer === null) {
      setTimeLeft(effectiveTime);
    }
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Time's up - auto submit wrong answer
          if (selectedAnswer === null) {
            handleAnswer(-1);
          }
          return effectiveTime;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gamePhase, currentSession?.questionIndex, currentSession?.timeReduction]);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleCreateRoom = () => {
    if (!roomName.trim() || !selectedTopic) {
      alert('Please enter room name and select a topic');
      return;
    }
    createRoomMutation.mutate({ roomName: roomName.trim(), topic: selectedTopic, password });
  };

  const handleJoinRoom = (room) => {
    if (room.password) {
      const pwd = prompt('Enter room password:');
      if (!pwd) return;
      joinRoomMutation.mutate({ roomId: room.id, password: pwd });
    } else {
      joinRoomMutation.mutate({ roomId: room.id, password: '' });
    }
  };

  // Host starts the game (like PVP)
  const handleStartGame = async () => {
    if (!currentSession || !sessionId) return;
    
    // Re-fetch the latest session
    const sessions = await base44.entities.BattleSession.filter({ id: sessionId }, null, 1);
    if (!sessions || sessions.length === 0) return;
    
    const freshSession = sessions[0];
    
    // Check we have 2 players
    if (freshSession.players.length !== 2) {
      alert('Need 2 players to start!');
      return;
    }
    
    // Start the game
    await base44.entities.BattleSession.update(sessionId, { 
      status: 'active',
      questionStartTime: Date.now()
    });
    
    // Refetch session to get updated data
    refetchSession();
  };

  const handleAnswer = async (answerIndex) => {
    if (!currentSession || !sessionId || selectedAnswer !== null) return;
    
    setSelectedAnswer(answerIndex);
    
    const currentQ = currentSession.questionSet[currentSession.questionIndex];
    const isCorrect = answerIndex === currentQ?.correctIndex;
    const qIndex = currentSession.questionIndex;
    
    // Update answers in session
    const newAnswers = {
      ...currentSession.answers,
      [player.email]: {
        ...(currentSession.answers?.[player.email] || {}),
        [qIndex]: { answer: answerIndex, correct: isCorrect, time: Date.now() }
      }
    };
    
    await updateSessionMutation.mutateAsync({
      id: sessionId,
      data: { answers: newAnswers }
    });
  };



  // Track if we're currently processing to avoid double processing
  const processingRef = useRef(false);
  const lastProcessedQRef = useRef(-1);

  // Effect to process results when both players have answered
  useEffect(() => {
    if (gamePhase !== 'battle' || !currentSession || !sessionId) return;
    if (processingRef.current) return; // Already processing
    
    const qIndex = currentSession.questionIndex;
    const p1Email = currentSession.players[0]?.email;
    const p2Email = currentSession.players[1]?.email;
    
    if (!p1Email || !p2Email) return;
    
    const p1Answer = currentSession.answers?.[p1Email]?.[qIndex];
    const p2Answer = currentSession.answers?.[p2Email]?.[qIndex];
    
    // Only process if both answered
    if (!p1Answer || !p2Answer) return;
    
    // Check if this is the host - only host processes results to avoid race condition
    const isHost = currentSession.hostEmail === player.email;
    if (!isHost) return;
    
    // Prevent double processing - check if we already processed this question
    if (lastProcessedQRef.current === qIndex) return;
    
    processingRef.current = true;
    lastProcessedQRef.current = qIndex;
    
    // Process results
    const processResults = async () => {
      try {
        const bossData = BOSS_DATA[currentSession.selectedTopic] || BOSS_DATA["Mixed Review"];
        const playerRoles = currentSession.playerRoles || {};
        
        // Get player roles (default to balanced)
        const p1Role = TEAM_ROLES[playerRoles[p1Email] || 'balanced'];
        const p2Role = TEAM_ROLES[playerRoles[p2Email] || 'balanced'];
        
        // Calculate team damage to boss with role multipliers
        let baseDamage = 15;
        let teamDamage = 0;
        if (p1Answer.correct) teamDamage += Math.floor(baseDamage * p1Role.damageMultiplier);
        if (p2Answer.correct) teamDamage += Math.floor(baseDamage * p2Role.damageMultiplier);
        
        // Team combo streak system
        let newComboStreak = currentSession.teamComboStreak || 0;
        let comboBonus = 0;
        
        if (p1Answer.correct && p2Answer.correct) {
          newComboStreak += 1;
          // Escalating combo bonus: 10, 15, 20, 25... capped at 30
          comboBonus = Math.min(30, 10 + (newComboStreak - 1) * 5);
          teamDamage += comboBonus;
          setActionText(`🔥 TEAM COMBO x${newComboStreak}! +${comboBonus} Damage!`);
          setTeamComboStreak(newComboStreak);
        } else {
          // Break the combo if not both correct
          newComboStreak = 0;
          setTeamComboStreak(0);
        }
        
        // Calculate boss attack damage (base + rage bonus)
        let bossBaseDamage = 20;
        if (currentSession.bossRageActive) {
          bossBaseDamage += 10;
        }
        
        // Apply poison damage if active
        let poisonDamage = 0;
        if (currentSession.poisonTurnsLeft > 0) {
          poisonDamage = 5;
        }
        
        // Boss attacks players who got wrong, with role defense
        let updatedPlayers = currentSession.players.map(p => {
          const ans = currentSession.answers?.[p.email]?.[qIndex];
          const role = TEAM_ROLES[playerRoles[p.email] || 'balanced'];
          let newHp = p.hp;
          
          // Take damage if wrong
          if (!ans?.correct) {
            const damage = Math.floor(bossBaseDamage * role.defenseMultiplier);
            newHp = Math.max(0, newHp - damage);
          }
          
          // Apply poison damage
          if (poisonDamage > 0) {
            newHp = Math.max(0, newHp - poisonDamage);
          }
          
          return { ...p, hp: newHp };
        });
        
        let newBossHp = Math.max(0, currentSession.bossHp - teamDamage);
        const bossHpPercent = newBossHp / currentSession.bossMaxHp;
        const nextQIndex = qIndex + 1;
        
        // Check for boss ability triggers
        let abilityTriggered = null;
        let newTriggeredAbilities = [...(currentSession.triggeredAbilities || [])];
        let newBossRageActive = currentSession.bossRageActive || false;
        let newPoisonTurnsLeft = Math.max(0, (currentSession.poisonTurnsLeft || 0) - 1);
        let newTimeReduction = 0; // Reset time reduction each turn
        
        for (const abilityConfig of (bossData.abilities || [])) {
          const abilityId = `${abilityConfig.trigger}_${abilityConfig.threshold}_${abilityConfig.ability}`;
          
          // Skip if already triggered
          if (newTriggeredAbilities.includes(abilityId)) continue;
          
          let shouldTrigger = false;
          if (abilityConfig.trigger === 'hp' && bossHpPercent <= abilityConfig.threshold) {
            shouldTrigger = true;
          } else if (abilityConfig.trigger === 'turn' && nextQIndex >= abilityConfig.threshold && nextQIndex % abilityConfig.threshold === 0) {
            // Turn-based abilities can trigger multiple times
            shouldTrigger = true;
          }
          
          if (shouldTrigger) {
            const ability = BOSS_ABILITIES[abilityConfig.ability];
            if (ability) {
              abilityTriggered = ability;
              
              // Only mark HP-based abilities as permanently triggered
              if (abilityConfig.trigger === 'hp') {
                newTriggeredAbilities.push(abilityId);
              }
              
              // Apply ability effects
              if (ability.aoe && ability.damage) {
                // AOE damage to all players
                updatedPlayers = updatedPlayers.map(p => ({
                  ...p,
                  hp: Math.max(0, p.hp - ability.damage)
                }));
              }
              
              if (ability.randomTarget && ability.damage) {
                // Random target damage
                const targetIdx = Math.floor(Math.random() * updatedPlayers.length);
                updatedPlayers[targetIdx] = {
                  ...updatedPlayers[targetIdx],
                  hp: Math.max(0, updatedPlayers[targetIdx].hp - ability.damage)
                };
              }
              
              if (ability.heal) {
                newBossHp = Math.min(currentSession.bossMaxHp, newBossHp + ability.heal);
              }
              
              if (ability.buffDamage) {
                newBossRageActive = true;
              }
              
              if (ability.dot) {
                newPoisonTurnsLeft = ability.duration || 3;
              }
              
              if (ability.reduceTime) {
                newTimeReduction = ability.reduceTime;
              }
              
              setBossAbilityTriggered(ability);
              break; // Only trigger one ability per turn
            }
          }
        }
        
        const teamDefeated = updatedPlayers.every(p => p.hp <= 0);
        const playersGotHurt = updatedPlayers.some(p => p.hp < currentSession.players.find(sp => sp.email === p.email)?.hp);
        
        // Show damage feedback
        if (teamDamage > 0 && !p1Answer.correct && !p2Answer.correct) {
          setActionText(`Both missed! Boss attacks!`);
        } else if (teamDamage > 0) {
          setActionText(`Team dealt ${teamDamage} damage!`);
        }
        
        // Animate - player attack first
        if (teamDamage > 0) {
          setBattleAnimation('playerAttack');
          await new Promise(resolve => setTimeout(resolve, 400));
          setBattleAnimation('enemyDamage');
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // Then enemy attack if players got hurt
        if (playersGotHurt) {
          setBattleAnimation('enemyAttack');
          await new Promise(resolve => setTimeout(resolve, 400));
          setBattleAnimation('playerDamage');
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // Show boss ability if triggered
        if (abilityTriggered) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
        
        setBattleAnimation('idle');
        setActionText(null);
        setBossAbilityTriggered(null);
        
        const isFinished = newBossHp <= 0 || teamDefeated || nextQIndex >= currentSession.questionSet.length;
        
        // Track correct answers for XP calculation
        const p1CorrectCount = Object.values(currentSession.answers?.[p1Email] || {}).filter(a => a.correct).length + (p1Answer.correct ? 1 : 0);
        const p2CorrectCount = Object.values(currentSession.answers?.[p2Email] || {}).filter(a => a.correct).length + (p2Answer.correct ? 1 : 0);
        
        console.log('Co-op: Updating session with new bossHp:', newBossHp, 'nextQIndex:', nextQIndex, 'isFinished:', isFinished);
        
        await base44.entities.BattleSession.update(sessionId, {
          bossHp: newBossHp,
          players: updatedPlayers,
          questionIndex: nextQIndex,
          answers: {}, // Clear answers for next question
          status: isFinished ? 'finished' : 'active',
          winner: newBossHp <= 0 ? 'team' : (teamDefeated || nextQIndex >= currentSession.questionSet.length) ? 'boss' : null,
          p1CorrectCount: p1CorrectCount,
          p2CorrectCount: p2CorrectCount,
          teamComboStreak: newComboStreak,
          triggeredAbilities: newTriggeredAbilities,
          bossRageActive: newBossRageActive,
          poisonTurnsLeft: newPoisonTurnsLeft,
          timeReduction: newTimeReduction
        });
        
        // Reset local state for next question
        const effectiveTime = Math.max(15, QUESTION_TIME - newTimeReduction);
        setTimeLeft(effectiveTime);
        setSelectedAnswer(null);
        
        // Refetch to get updated session
        refetchSession();
      } finally {
        processingRef.current = false;
      }
    };
    
    // Process immediately
    processResults();
  }, [currentSession?.answers, gamePhase, sessionId, player.email]);
  
  // Reset processing flag and local answer when question changes (for non-host)
  useEffect(() => {
    // Only reset if we're not the host (host resets in processResults)
    if (currentSession?.hostEmail !== player.email) {
      processingRef.current = false;
      setSelectedAnswer(null);
    }
  }, [currentSession?.questionIndex]);

  const sendChatMessage = async () => {
    if (!chatInput.trim() || !currentSession || !sessionId) return;
    
    const newMessage = {
      sender: player.gameName || player.name,
      email: player.email,
      text: chatInput.trim(),
      time: Date.now()
    };
    
    const updatedChat = [...(currentSession.chatLog || []), newMessage];
    await updateSessionMutation.mutateAsync({
      id: sessionId,
      data: { chatLog: updatedChat }
    });
    
    setChatInput('');
  };

  const handleLeave = async () => {
    if (sessionId) {
      try {
        // Re-fetch the latest session to get accurate player count
        const sessions = await base44.entities.BattleSession.filter({ id: sessionId }, null, 1);
        if (sessions && sessions.length > 0) {
          const freshSession = sessions[0];
          const updatedPlayers = freshSession.players.filter(p => p.email !== player.email);
          
          if (updatedPlayers.length === 0) {
            // Last player leaving - delete the room
            await base44.entities.BattleSession.delete(sessionId);
          } else {
            // Still players remaining - update the room
            await base44.entities.BattleSession.update(sessionId, {
              players: updatedPlayers,
              hostEmail: updatedPlayers[0]?.email
            });
          }
        }
      } catch (e) {
        console.error('Leave error:', e);
        // If session doesn't exist anymore, just continue
      }
    }
    
    setSessionId(null);
    setGamePhase('lobby');
  };

  const handleSurrender = async () => {
    if (!sessionId || !currentSession) return;
    
    if (!confirm('Are you sure you want to surrender? Your team will lose!')) return;
    
    await base44.entities.BattleSession.update(sessionId, {
      status: 'finished',
      winner: 'boss'
    });
    
    refetchSession();
  };

  const getPartnerInfo = () => {
    if (!currentSession) return null;
    return currentSession.players.find(p => p.email !== player.email);
  };

  const getMyInfo = () => {
    if (!currentSession) return null;
    return currentSession.players.find(p => p.email === player.email);
  };

  // Chat Component
  const ChatPanel = () => (
    <div className={`${showChat ? 'w-64' : 'w-10'} transition-all duration-300 bg-slate-800 rounded-lg border-2 border-slate-600 flex flex-col h-full`}>
      <div 
        className="p-2 border-b border-slate-600 flex items-center justify-between cursor-pointer"
        onClick={() => setShowChat(!showChat)}
      >
        <MessageCircle className="w-4 h-4 text-white" />
        {showChat && <span className="text-white text-xs font-bold">Team Chat</span>}
      </div>
      
      {showChat && (
        <>
          <div className="flex-1 overflow-y-auto p-2 space-y-1 min-h-0">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`text-xs p-1.5 rounded ${msg.email === player.email ? 'bg-blue-600 text-white ml-4' : 'bg-slate-600 text-white mr-4'}`}>
                <div className="font-bold text-[10px] opacity-70">{msg.sender}</div>
                <div>{msg.text}</div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          
          <div className="p-2 border-t border-slate-600 flex gap-1">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') {
                  e.preventDefault();
                  sendChatMessage();
                }
              }}
              placeholder="Type..."
              className="flex-1 h-7 text-xs bg-slate-700 border border-slate-500 text-white rounded px-2 focus:outline-none focus:border-blue-400"
            />
            <Button size="sm" onClick={sendChatMessage} className="h-7 w-7 p-0 bg-blue-500">
              <Send className="w-3 h-3" />
            </Button>
          </div>
        </>
      )}
    </div>
  );

  // Lobby View
  if (gamePhase === 'lobby') {
    return (
      <div className="w-full h-full flex flex-col p-4 overflow-hidden">
        <div className="flex items-center gap-4 mb-4 flex-shrink-0">
          <Button variant="ghost" onClick={onBack} className="text-slate-600">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <Users className="w-6 h-6 text-green-500" /> Co-op Mode
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0 overflow-hidden">
          {/* Create Room */}
          <Card className="border-2 border-green-200 bg-green-50 flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Plus className="w-5 h-5" /> Create Team Room
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 flex-1">
              <div>
                <label className="text-xs font-bold text-slate-500">Room Name</label>
                <Input
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="My Team Room"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Boss Topic</label>
                <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select topic..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTopics.map(t => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Password (Optional)</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave empty for public"
                  className="mt-1"
                />
              </div>
              <Button 
                onClick={handleCreateRoom}
                disabled={createRoomMutation.isPending}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold"
              >
                {createRoomMutation.isPending ? 'Creating...' : 'Create Room'}
              </Button>
            </CardContent>
          </Card>

          {/* Join Room */}
          <Card className="border-2 border-blue-200 bg-blue-50 flex flex-col overflow-hidden">
            <CardHeader className="pb-2 flex-shrink-0">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-5 h-5" /> Join Team
                </CardTitle>
                <Button size="sm" variant="ghost" onClick={() => refetchRooms()}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              {coopRooms.length === 0 ? (
                <div className="text-center text-slate-400 py-8">
                  No rooms available. Create one!
                </div>
              ) : (
                <div className="space-y-2">
                  {coopRooms.map(room => (
                    <div key={room.id} className="bg-white border-2 border-slate-200 rounded-lg p-3 flex justify-between items-center">
                      <div>
                        <div className="font-bold text-sm flex items-center gap-1">
                          {room.password && <Lock className="w-3 h-3 text-yellow-500" />}
                          {room.roomName.replace('COOP_', '')}
                        </div>
                        <div className="text-xs text-slate-500">
                          {room.selectedTopic} • {room.players?.length || 0}/2 players
                        </div>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => handleJoinRoom(room)}
                        disabled={joinRoomMutation.isPending}
                        className="bg-blue-500 hover:bg-blue-600"
                      >
                        Join
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Info Box */}
        <div className="mt-4 p-3 bg-yellow-50 border-2 border-yellow-200 rounded-lg flex-shrink-0">
          <div className="text-sm font-bold text-yellow-800 mb-1">🤝 Co-op Mode Info</div>
          <div className="text-xs text-yellow-700 space-y-1">
            <p>• Team up to defeat powerful bosses with unique abilities!</p>
            <p>• <span className="font-bold">Roles:</span> ⚔️ Attacker (1.5x damage), 🛡️ Defender (50% less damage), ⚖️ Balanced</p>
            <p>• <span className="font-bold">Combo Streak:</span> Consecutive correct answers from both players deal escalating bonus damage!</p>
            <p>• <span className="font-bold">Boss Abilities:</span> Watch out for 🌋 Earthquake, ☠️ Poison, ⚡ Thunder, and more!</p>
          </div>
        </div>
      </div>
    );
  }

  // Waiting Room
  if (gamePhase === 'waiting') {
    const partner = getPartnerInfo();
    const myInfo = getMyInfo();
    const isHost = currentSession?.hostEmail === player.email;
    
    return (
      <div className="w-full h-full flex p-4 gap-4 overflow-hidden">
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center gap-4 mb-4 flex-shrink-0">
            <Button variant="ghost" onClick={handleLeave} className="text-slate-600">
              <ArrowLeft className="w-4 h-4 mr-1" /> Leave
            </Button>
            <h2 className="text-xl font-bold">
              Room: {currentSession?.roomName?.replace('COOP_', '')}
            </h2>
          </div>

          <Card className="flex-1 border-4 border-slate-300 min-h-0 overflow-hidden">
            <CardContent className="p-6 h-full overflow-y-auto">
              <div className="flex flex-col items-center justify-center min-h-full">
              <div className="text-lg font-bold text-slate-600 mb-4">
                Topic: {currentSession?.selectedTopic}
              </div>
              
              {/* Boss Preview */}
              <div className="bg-red-50 border-4 border-red-300 rounded-xl p-4 mb-6 text-center">
                <div className="text-xs text-red-600 font-bold uppercase mb-1">Boss</div>
                <img 
                  src={currentSession?.bossImage || BOSS_DATA[currentSession?.selectedTopic]?.image || BOSS_DATA["Mixed Review"].image} 
                  className="w-24 h-24 mx-auto" 
                  style={{ imageRendering: 'pixelated' }}
                />
                <div className="font-black text-red-800 mt-2">
                  {currentSession?.bossName || BOSS_DATA[currentSession?.selectedTopic]?.name || 'Boss'}
                </div>
                <div className="text-sm text-red-600">
                  Lv.{currentSession?.bossLevel || BOSS_DATA[currentSession?.selectedTopic]?.level || 10} • HP: {currentSession?.bossMaxHp || BOSS_DATA[currentSession?.selectedTopic]?.hp || 100}
                </div>
              </div>

              {/* Team Display */}
              <div className="flex gap-8 items-center mb-6">
                {/* Player 1 (You) */}
                <div className="text-center p-4 rounded-xl border-4 bg-slate-50 border-slate-300">
                  <img 
                    src={AVATARS.find(a => a.id === myInfo?.avatar)?.img || AVATARS[0].img}
                    className="w-20 h-20 mx-auto pixelated"
                  />
                  <div className="font-bold mt-2">{myInfo?.name} (You)</div>
                  {isHost && <div className="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded mt-1 font-bold">HOST</div>}
                </div>

                <div className="text-4xl font-black text-slate-300">+</div>

                {/* Player 2 (Partner) */}
                {partner ? (
                  <div className="text-center p-4 rounded-xl border-4 bg-slate-50 border-slate-300">
                    <img 
                      src={AVATARS.find(a => a.id === partner?.avatar)?.img || AVATARS[0].img}
                      className="w-20 h-20 mx-auto pixelated"
                    />
                    <div className="font-bold mt-2">{partner?.name}</div>
                  </div>
                ) : (
                  <div className="text-center p-4 rounded-xl border-4 border-dashed border-slate-300 bg-slate-50 w-32">
                    <div className="w-20 h-20 mx-auto bg-slate-200 rounded-full flex items-center justify-center">
                      <Users className="w-10 h-10 text-slate-400" />
                    </div>
                    <div className="font-bold mt-2 text-slate-400">Waiting...</div>
                  </div>
                )}
              </div>

              {/* Role Selection */}
              {partner && (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-4 w-full max-w-md">
                  <div className="text-sm font-bold text-blue-800 mb-2 text-center">Choose Your Role</div>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(TEAM_ROLES).map(([roleId, role]) => (
                      <button
                        key={roleId}
                        onClick={async () => {
                          setSelectedRole(roleId);
                          if (currentSession) {
                            const newRoles = { ...(currentSession.playerRoles || {}), [player.email]: roleId };
                            await updateSessionMutation.mutateAsync({
                              id: sessionId,
                              data: { playerRoles: newRoles }
                            });
                          }
                        }}
                        className={`p-2 rounded-lg border-2 transition-all ${
                          (currentSession?.playerRoles?.[player.email] || selectedRole) === roleId 
                            ? 'border-blue-500 bg-blue-100' 
                            : 'border-slate-200 bg-white hover:border-blue-300'
                        }`}
                      >
                        <div className="text-2xl mb-1">{role.icon}</div>
                        <div className="text-xs font-bold">{role.name}</div>
                        <div className="text-[8px] text-slate-500">{role.description}</div>
                      </button>
                    ))}
                  </div>
                  {currentSession?.playerRoles?.[partner?.email] && (
                    <div className="mt-2 text-center text-xs text-blue-600">
                      {partner?.name} chose: {TEAM_ROLES[currentSession.playerRoles[partner.email]]?.icon} {TEAM_ROLES[currentSession.playerRoles[partner.email]]?.name}
                    </div>
                  )}
                </div>
              )}

              {/* Boss Abilities Preview */}
              {currentSession?.bossAbilities?.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-2 mb-4 max-w-md">
                  <div className="text-xs font-bold text-red-700 mb-1">⚠️ Boss Abilities</div>
                  <div className="flex gap-2 flex-wrap justify-center">
                    {currentSession.bossAbilities.map((ab, idx) => {
                      const ability = BOSS_ABILITIES[ab.ability];
                      return (
                        <div key={idx} className="text-[10px] bg-white px-2 py-1 rounded border border-red-200 flex items-center gap-1">
                          <span>{ability?.icon}</span>
                          <span className="text-red-600">{ability?.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Start button for host when 2 players */}
              {isHost && partner && (
                <Button 
                  onClick={handleStartGame}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold px-8 py-4 text-lg"
                >
                  Start Battle!
                </Button>
              )}
              
              {!isHost && partner && (
                <div className="text-slate-500 font-bold animate-pulse">
                  Waiting for host to start...
                </div>
              )}

              {!partner && (
                <div className="text-slate-500 font-bold animate-pulse">
                  Waiting for a teammate to join...
                </div>
              )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Panel */}
        <ChatPanel />
      </div>
    );
  }

  // Battle Phase
  if (gamePhase === 'battle' && currentSession) {
    const questionSet = currentSession.questionSet || [];
    const questionIndex = currentSession.questionIndex || 0;
    const currentQ = questionSet[questionIndex];
    const partner = getPartnerInfo();
    const myInfo = getMyInfo();
    const myAnswer = currentSession.answers?.[player.email]?.[questionIndex];
    const partnerAnswer = currentSession.answers?.[partner?.email]?.[questionIndex];
    
    // Get boss data from session or fallback to BOSS_DATA
    const bossImage = currentSession.bossImage || BOSS_DATA[currentSession.selectedTopic]?.image || BOSS_DATA["Mixed Review"].image;
    const bossName = currentSession.bossName || BOSS_DATA[currentSession.selectedTopic]?.name || "Boss";
    const bossLevel = currentSession.bossLevel || BOSS_DATA[currentSession.selectedTopic]?.level || 10;
    const bossHp = currentSession.bossHp ?? 100;
    const bossMaxHp = currentSession.bossMaxHp ?? 100;

    if (!currentQ || questionSet.length === 0) {
      return <div className="p-8 text-center">Loading question...</div>;
    }

    // Determine if we should show battle scene or question overlay
    const showQuestionOverlay = selectedAnswer === null;

    return (
      <div className="w-full h-full flex flex-col p-2 gap-2 overflow-hidden relative">
        {/* Battle Scene - Always visible */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Top: Team HP Bars */}
          <div className="flex gap-4 mb-2 flex-shrink-0">
            {/* Your HP */}
            <div className="flex-1 bg-white border-2 border-slate-300 rounded-lg p-2">
              <div className="flex items-center gap-2 mb-1">
                <img src={AVATARS.find(a => a.id === myInfo?.avatar)?.img} className="w-6 h-6 pixelated" />
                <span className="font-bold text-sm">{myInfo?.name} (You)</span>
                {myAnswer && <span className={`text-xs ${myAnswer.correct ? 'text-green-500' : 'text-red-500'}`}>
                  {myAnswer.correct ? '✓' : '✗'}
                </span>}
              </div>
              <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all" 
                  style={{ width: `${(myInfo?.hp / myInfo?.maxHp) * 100}%` }}
                />
              </div>
              <div className="text-xs text-right text-slate-500">{myInfo?.hp}/{myInfo?.maxHp}</div>
            </div>

            {/* Partner HP */}
            <div className="flex-1 bg-white border-2 border-slate-300 rounded-lg p-2">
              <div className="flex items-center gap-2 mb-1">
                <img src={AVATARS.find(a => a.id === partner?.avatar)?.img} className="w-6 h-6 pixelated" />
                <span className="font-bold text-sm">{partner?.name}</span>
                {partnerAnswer && <span className={`text-xs ${partnerAnswer.correct ? 'text-green-500' : 'text-red-500'}`}>
                  {partnerAnswer.correct ? '✓' : '✗'}
                </span>}
              </div>
              <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all" 
                  style={{ width: `${(partner?.hp / partner?.maxHp) * 100}%` }}
                />
              </div>
              <div className="text-xs text-right text-slate-500">{partner?.hp}/{partner?.maxHp}</div>
            </div>
          </div>

          {/* Battle Arena */}
          <div className="relative bg-gradient-to-b from-purple-900 via-slate-800 to-slate-700 rounded-xl flex-1 min-h-[250px] overflow-hidden">
            <div className="absolute top-2 left-2 z-20">
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={handleSurrender}
                className="text-red-300 hover:text-red-100 hover:bg-red-900/50 h-7 px-2 text-xs"
              >
                <Flag className="w-3 h-3 mr-1" /> Surrender
              </Button>
            </div>
            <div className="absolute top-2 right-2 bg-black/50 px-2 py-1 rounded text-white text-xs font-bold z-20">
              ⏱️ {timeLeft}s
            </div>

            {/* Boss HP Bar - Top Right */}
            <div className="absolute top-12 right-4 bg-white/90 border-2 border-slate-700 rounded-lg p-2 shadow-lg min-w-[160px] z-10">
              <div className="flex justify-between items-baseline mb-1">
                <span className="font-bold text-slate-800 text-sm">{bossName}</span>
                <span className="text-[10px] text-slate-500">Lv.{bossLevel}</span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full border border-slate-400 overflow-hidden">
                <motion.div 
                  className="h-full bg-red-500"
                  animate={{ width: `${(bossHp / bossMaxHp) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <div className="text-right text-[10px] mt-0.5 text-slate-600 font-bold">{bossHp}/{bossMaxHp} HP</div>
            </div>

            {/* Boss Sprite - Moved lower */}
            <div className="absolute top-20 right-12">
              <motion.img 
                src={bossImage}
                className="w-28 h-28 md:w-36 md:h-36"
                style={{ imageRendering: 'pixelated' }}
                animate={
                  battleAnimation === 'enemyDamage' ? { x: [0, 15, -15, 10, -10, 0], filter: ['brightness(1)', 'brightness(5)', 'brightness(1)'] } :
                  battleAnimation === 'enemyAttack' ? { scale: [1, 1.3, 1], x: [0, -30, 0] } :
                  { y: [0, -8, 0] }
                }
                transition={battleAnimation === 'idle' ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : { duration: 0.4 }}
              />
              <div className="w-32 h-8 bg-black/20 rounded-[100%] absolute -bottom-2 left-1/2 -translate-x-1/2 blur-sm" />
            </div>

            {/* Player Sprites - Bottom Left */}
            <div className="absolute bottom-4 left-4 flex gap-4">
              {/* Your Pokemon */}
              <div className="flex flex-col items-center">
                <motion.img 
                  src={`https://img.pokemondb.net/sprites/black-white/anim/back-normal/${myInfo?.avatar || 'pikachu'}.gif`}
                  className="w-20 h-20 md:w-28 md:h-28"
                  style={{ imageRendering: 'pixelated' }}
                  animate={
                    battleAnimation === 'playerAttack' ? { x: [0, 30, 0], scale: [1, 1.2, 1] } :
                    battleAnimation === 'playerDamage' ? { x: [0, -10, 10, -5, 5, 0], filter: ['brightness(1)', 'brightness(3)', 'brightness(1)'] } :
                    { y: [0, -5, 0] }
                  }
                  transition={battleAnimation === 'idle' ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" } : { duration: 0.4 }}
                />
                <div className="w-20 h-4 bg-black/20 rounded-[100%] blur-sm" />
              </div>

              {/* Partner Pokemon */}
              <div className="flex flex-col items-center">
                <motion.img 
                  src={`https://img.pokemondb.net/sprites/black-white/anim/back-normal/${partner?.avatar || 'pikachu'}.gif`}
                  className="w-20 h-20 md:w-28 md:h-28"
                  style={{ imageRendering: 'pixelated' }}
                  animate={
                    battleAnimation === 'playerAttack' ? { x: [0, 30, 0], scale: [1, 1.2, 1] } :
                    battleAnimation === 'playerDamage' ? { x: [0, -10, 10, -5, 5, 0], filter: ['brightness(1)', 'brightness(3)', 'brightness(1)'] } :
                    { y: [0, -5, 0] }
                  }
                  transition={battleAnimation === 'idle' ? { repeat: Infinity, duration: 1.5, ease: "easeInOut", delay: 0.2 } : { duration: 0.4, delay: 0.1 }}
                />
                <div className="w-20 h-4 bg-black/20 rounded-[100%] blur-sm" />
              </div>
            </div>

            {actionText && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl z-30"
              >
                <div className="text-yellow-400 font-black text-2xl drop-shadow-lg">{actionText}</div>
              </motion.div>
            )}

            {/* Boss Ability Triggered Overlay */}
            {bossAbilityTriggered && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-red-900/80 rounded-xl z-35"
              >
                <div className="text-center p-4">
                  <motion.div 
                    animate={{ scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 0.5, repeat: 2 }}
                    className="text-6xl mb-2"
                  >
                    {bossAbilityTriggered.icon}
                  </motion.div>
                  <div className="text-white font-black text-2xl">{bossAbilityTriggered.name}!</div>
                  <div className="text-red-200 text-sm">{bossAbilityTriggered.description}</div>
                </div>
              </motion.div>
            )}

            {/* Status Effects Display */}
            <div className="absolute top-12 left-4 z-20 space-y-1">
              {currentSession?.bossRageActive && (
                <div className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  😤 Boss Enraged
                </div>
              )}
              {currentSession?.poisonTurnsLeft > 0 && (
                <div className="bg-purple-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  ☠️ Poisoned ({currentSession.poisonTurnsLeft})
                </div>
              )}
              {currentSession?.timeReduction > 0 && (
                <div className="bg-yellow-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  😵 Confused (-{currentSession.timeReduction}s)
                </div>
              )}
              {teamComboStreak > 0 && (
                <div className="bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 animate-pulse">
                  🔥 Combo x{teamComboStreak}
                </div>
              )}
            </div>

            {/* Waiting for partner overlay */}
            {selectedAnswer !== null && !partnerAnswer && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl z-30">
                <div className="text-center">
                  <div className="text-white font-bold text-xl mb-2">Answer Submitted!</div>
                  <div className="text-slate-300 animate-pulse">Waiting for {partner?.name}...</div>
                </div>
              </div>
            )}

            {/* Processing results overlay - only show briefly before animations */}
            {selectedAnswer !== null && partnerAnswer && battleAnimation === 'idle' && !actionText && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl z-30">
                <div className="text-center">
                  <div className="text-yellow-400 font-bold text-xl animate-pulse">Processing results...</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Fullscreen Question Overlay - Like Single Mode */}
        {showQuestionOverlay && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex flex-col p-4 bg-slate-900/95 backdrop-blur-sm rounded-lg"
          >
            {/* Header with timer and question count */}
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-white font-bold">Q{questionIndex + 1}/{questionSet.length}</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-400 text-sm">{currentSession.selectedTopic}</span>
              </div>
              <div className={`px-3 py-1 rounded-full font-bold text-sm ${timeLeft <= 10 ? 'bg-red-500 animate-pulse' : 'bg-blue-600'} text-white`}>
                ⏱️ {timeLeft}s
              </div>
            </div>

            {/* Question Area */}
            <div className="flex-1 bg-white border-4 border-slate-700 rounded-lg p-4 flex flex-col shadow-lg overflow-hidden mb-4">
              <div className="flex justify-between items-start mb-2 flex-shrink-0">
                <div className="px-2 py-0.5 bg-slate-200 rounded text-[10px] font-bold text-slate-600 uppercase">
                  Co-op Battle
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                <div 
                  className="font-bold text-base md:text-lg leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: currentQ.question || '' }}
                />
              </div>
            </div>

            {/* Answer Options */}
            <div className="flex-shrink-0">
              <MovesMenu 
                options={currentQ.options || []}
                onSelect={handleAnswer}
                removedIndices={[]}
              />
            </div>

            {/* Team status at bottom */}
            <div className="mt-3 flex gap-2 justify-center flex-shrink-0 flex-wrap">
              <div className="bg-slate-800 px-3 py-1 rounded-full flex items-center gap-2">
                <span className="text-lg">{TEAM_ROLES[currentSession?.playerRoles?.[player.email] || 'balanced']?.icon}</span>
                <img src={AVATARS.find(a => a.id === myInfo?.avatar)?.img} className="w-5 h-5 pixelated" />
                <span className="text-white text-xs font-bold">{myInfo?.hp}/{myInfo?.maxHp} HP</span>
              </div>
              <div className="bg-slate-800 px-3 py-1 rounded-full flex items-center gap-2">
                <span className="text-lg">{TEAM_ROLES[currentSession?.playerRoles?.[partner?.email] || 'balanced']?.icon}</span>
                <img src={AVATARS.find(a => a.id === partner?.avatar)?.img} className="w-5 h-5 pixelated" />
                <span className="text-white text-xs font-bold">{partner?.hp}/{partner?.maxHp} HP</span>
              </div>
              <div className="bg-red-900 px-3 py-1 rounded-full flex items-center gap-2">
                <span className="text-red-300 text-xs font-bold">Boss: {bossHp}/{bossMaxHp}</span>
                {currentSession?.bossRageActive && <span className="text-yellow-400">😤</span>}
              </div>
              {(currentSession?.teamComboStreak || 0) > 0 && (
                <div className="bg-orange-600 px-3 py-1 rounded-full flex items-center gap-1">
                  <span className="text-white text-xs font-bold">🔥 x{currentSession.teamComboStreak}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  // Result Phase
  if (gamePhase === 'result' && currentSession) {
    const won = currentSession.winner === 'team';

    // Calculate XP based on correct answers
    const myInfo = getMyInfo();
    const myCorrectCount = currentSession.p1CorrectCount && currentSession.players[0]?.email === player.email 
      ? currentSession.p1CorrectCount 
      : currentSession.p2CorrectCount || 0;

    const baseXp = won ? 40 : 15;
    const correctBonus = myCorrectCount * 5;
    const totalXp = baseXp + correctBonus;

    // Award XP effect
    const [xpAwarded, setXpAwarded] = useState(false);
    useEffect(() => {
      if (xpAwarded || gamePhase !== 'result') return;
      setXpAwarded(true);

      const awardXp = async () => {
        try {
          const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
          if (userRecord && userRecord.length > 0) {
            const currentXp = userRecord[0].xp || 0;
            const currentLevel = userRecord[0].level || 1;

            let newXp = currentXp + totalXp;
            let newLevel = currentLevel;

            while (true) {
              const req = Math.floor(100 * Math.pow(newLevel, 1.5));
              if (newXp >= req) {
                newXp -= req;
                newLevel++;
              } else {
                break;
              }
            }

            await base44.entities.UserPokemon.update(userRecord[0].id, {
              xp: newXp,
              level: newLevel
            });
          }
        } catch (e) {
          console.error('Failed to award Co-op XP:', e);
        }
      };

      awardXp();
    }, [gamePhase]);

    return (
      <div className="w-full h-full flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`max-w-lg w-full p-8 rounded-2xl border-4 text-center ${won ? 'bg-yellow-50 border-yellow-400' : 'bg-slate-800 border-slate-600'}`}
        >
          <div className="text-6xl mb-4">{won ? '🏆' : '💀'}</div>
          <h2 className={`text-4xl font-black mb-2 ${won ? 'text-yellow-800' : 'text-white'}`}>
            {won ? 'Victory!' : 'Defeated...'}
          </h2>
          <p className={`text-lg mb-4 ${won ? 'text-yellow-700' : 'text-slate-400'}`}>
            {won 
              ? `Your team defeated ${currentSession.bossName}!`
              : `${currentSession.bossName} was too powerful...`
            }
          </p>

          {/* XP Display */}
          <div className={`p-3 rounded-lg mb-4 ${won ? 'bg-blue-100 border-2 border-blue-200' : 'bg-slate-600'}`}>
            <div className={`flex items-center justify-center gap-2 font-bold ${won ? 'text-blue-800' : 'text-blue-300'}`}>
              <Zap className="w-5 h-5 text-yellow-500" />
              <span>+{totalXp} XP</span>
            </div>
            <div className={`text-xs mt-1 ${won ? 'text-blue-600' : 'text-slate-400'}`}>
              {won ? 'Win bonus' : 'Participation'}: {baseXp} + Correct answers: {correctBonus}
            </div>
          </div>

          <div className={`p-4 rounded-lg mb-6 ${won ? 'bg-yellow-100' : 'bg-slate-700'}`}>
            <div className="grid grid-cols-2 gap-4 text-center">
              {currentSession.players.map((p, i) => (
                <div key={i}>
                  <img 
                    src={AVATARS.find(a => a.id === p.avatar)?.img}
                    className="w-12 h-12 mx-auto pixelated mb-1"
                  />
                  <div className={`font-bold text-sm ${won ? 'text-slate-800' : 'text-white'}`}>{p.name}</div>
                  <div className={`text-xs ${won ? 'text-slate-600' : 'text-slate-400'}`}>
                    {p.hp > 0 ? `${p.hp} HP left` : 'KO'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Button 
            onClick={handleLeave}
            className={`w-full font-bold py-4 text-lg ${won ? 'bg-yellow-500 hover:bg-yellow-600 text-black' : 'bg-slate-600 hover:bg-slate-500 text-white'}`}
          >
            Return to Lobby
          </Button>
        </motion.div>
      </div>
    );
  }

  return null;
}