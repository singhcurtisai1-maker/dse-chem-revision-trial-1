import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MovesMenu from "./MovesMenu";
import _ from 'lodash';
import { Users, RefreshCw, Swords, Trophy, Lock, Play, Clock, AlertTriangle, Star } from 'lucide-react';

// PVP Result Overlay with XP gains
function PVPResultOverlay({ session, player, opponent, amIHost, onPlayAgain, onLeave }) {
  const [xpAwarded, setXpAwarded] = useState(false);
  const won = session.winner === player.email;
  
  // Calculate correct answers for XP
  const myCorrectCount = Object.values(session.answers?.[player.email] || {}).filter(a => 
    typeof a === 'object' ? a.answer === session.questionSet?.[parseInt(Object.keys(session.answers?.[player.email] || {})[0])]?.correctIndex : false
  ).length;
  
  // XP calculation: base + correct answers bonus
  const baseXp = won ? 30 : 10;
  const correctBonus = myCorrectCount * 5;
  const totalXp = baseXp + correctBonus;
  
  // Award XP on mount
  useEffect(() => {
    if (xpAwarded) return;
    setXpAwarded(true);
    
    const awardXp = async () => {
      try {
        const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
        if (userRecord && userRecord.length > 0) {
          const currentXp = userRecord[0].xp || 0;
          const currentLevel = userRecord[0].level || 1;
          
          let newXp = currentXp + totalXp;
          let newLevel = currentLevel;
          
          // Level up check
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
        console.error('Failed to award PVP XP:', e);
      }
    };
    
    awardXp();
  }, []);
  
  return (
    <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
      <Card className="w-96 text-center p-6 animate-in zoom-in border-4 border-yellow-500">
        <div className="text-4xl mb-2">{won ? '🏆' : '💀'}</div>
        <h2 className="text-2xl font-black mb-1 text-slate-800">
          {won ? 'VICTORY!' : 'DEFEAT'}
        </h2>
        <p className="text-slate-500 text-sm mb-3">
          {won ? 'You defeated your opponent!' : `${opponent?.name} wins!`}
        </p>
        
        {/* XP Display */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-3 mb-3">
          <div className="flex items-center justify-center gap-2 text-blue-800 font-bold">
            <Star className="w-5 h-5 text-yellow-500" />
            <span>+{totalXp} XP</span>
          </div>
          <div className="text-xs text-blue-600 mt-1">
            {won ? 'Win bonus' : 'Participation'}: {baseXp} + Correct answers: {correctBonus}
          </div>
        </div>
        
        <div className="space-y-2">
          {amIHost ? (
            <Button onClick={onPlayAgain} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold" size="lg">
              Play Again
            </Button>
          ) : (
            <p className="text-sm text-slate-400 mb-2">Waiting for host...</p>
          )}
          <Button onClick={onLeave} variant="outline" className="w-full" size="lg">Leave Room</Button>
        </div>
      </Card>
    </div>
  );
}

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

const QUESTION_TIME_LIMIT = 60; // seconds

export default function MultiplayerGame({ player, onBack }) {
  const queryClient = useQueryClient();
  const [view, setView] = useState('lobby');
  const [sessionId, setSessionId] = useState(null);
  const [battleState, setBattleState] = useState('idle');
  const [turnFeedback, setTurnFeedback] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState('Mixed Review');
  const [hostChangeNotification, setHostChangeNotification] = useState(null);
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const timerRef = useRef(null);
  
  // Create room form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomPassword, setRoomPassword] = useState('');

  // Session polling
  const { data: session, refetch: refetchSession } = useQuery({
    queryKey: ['battleSession', sessionId],
    queryFn: async () => {
      if (!sessionId) return null;
      const res = await base44.entities.BattleSession.filter({ id: sessionId }, null, 1);
      return res[0];
    },
    enabled: !!sessionId,
    refetchInterval: 1500
  });

  // Heartbeat
  useEffect(() => {
    if (!sessionId) return;
    const timer = setInterval(async () => {
      try {
        const res = await base44.entities.BattleSession.filter({ id: sessionId }, null, 1);
        if (res && res.length > 0) {
          const currentSession = res[0];
          const myPlayer = currentSession.players.find(p => p.email === player.email);
          if (myPlayer) {
            const newPlayers = currentSession.players.map(p => 
              p.email === player.email ? { ...p, lastSeen: Date.now() } : p
            );
            await base44.entities.BattleSession.update(sessionId, { players: newPlayers });
          }
        }
      } catch(e) { console.error("Heartbeat failed", e); }
    }, 15000);
    return () => clearInterval(timer);
  }, [sessionId, player.email]);

  // Available rooms
  const { data: availableRooms, refetch: refetchRooms } = useQuery({
    queryKey: ['availableRooms'],
    queryFn: async () => {
      const rooms = await base44.entities.BattleSession.filter({ status: 'waiting' }, '-created_date', 10);
      const now = Date.now();
      
      // Filter and clean up ghost rooms
      const validRooms = [];
      for (const room of rooms) {
        if (!room.players || !Array.isArray(room.players)) continue;
        
        const activePlayers = room.players.filter(p => {
          if (!p.lastSeen) {
            // If no lastSeen, check room age (2 mins max)
            const roomTime = new Date(room.updated_date || room.created_date).getTime();
            return (now - roomTime) < 120000;
          }
          return (now - p.lastSeen) < 60000; // 60 seconds timeout
        });
        
        if (activePlayers.length === 0) {
          // Delete ghost room
          try {
            await base44.entities.BattleSession.delete(room.id);
          } catch (e) {
            console.error("Failed to delete ghost room", e);
          }
        } else {
          // Update room if players were pruned
          if (activePlayers.length !== room.players.length) {
            try {
              await base44.entities.BattleSession.update(room.id, { players: activePlayers });
              room.players = activePlayers;
            } catch (e) {
              console.error("Failed to prune ghost players", e);
            }
          }
          validRooms.push(room);
        }
      }
      
      return validRooms;
    },
    refetchInterval: 5000,
    enabled: view === 'lobby'
  });

  // Questions
  const { data: dbQuestions } = useQuery({
    queryKey: ['questions'],
    queryFn: () => base44.entities.Question.list(null, 500),
    initialData: []
  });

  // Mutations
  const createSessionMutation = useMutation({
    mutationFn: (data) => base44.entities.BattleSession.create(data),
    onSuccess: (data) => {
      setSessionId(data.id);
    }
  });

  const joinSessionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.BattleSession.update(id, data)
  });

  const updateSessionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.BattleSession.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['battleSession', sessionId]);
    }
  });

  // Derived state
  const players = session?.players || [];
  const myIndex = players.findIndex(p => p.email === player.email);
  const amIHost = session?.hostEmail === player.email;
  const opponent = players.find(p => p.email !== player.email);
  const myData = players[myIndex];

  // Current question from session (shared between both players)
  const currentQuestion = session?.currentQuestion;
  const questionIndex = session?.questionIndex || 0;
  const questionSet = session?.questionSet || [];

  // Check if I've answered this question (support both old format and new object format)
  const myAnswerRaw = session?.answers?.[player.email]?.[questionIndex];
  const opponentAnswerRaw = opponent ? session?.answers?.[opponent.email]?.[questionIndex] : null;
  const myAnswer = typeof myAnswerRaw === 'object' ? myAnswerRaw?.answer : myAnswerRaw;
  const opponentAnswer = typeof opponentAnswerRaw === 'object' ? opponentAnswerRaw?.answer : opponentAnswerRaw;
  const bothAnswered = myAnswer !== undefined && opponentAnswer !== undefined;

  // Timer effect
  useEffect(() => {
    if (view !== 'battle' || !session || session.status !== 'active') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    // Reset timer when question changes
    if (session.questionStartTime) {
      const elapsed = Math.floor((Date.now() - session.questionStartTime) / 1000);
      const remaining = Math.max(0, QUESTION_TIME_LIMIT - elapsed);
      setTimeLeft(remaining);
    }

    timerRef.current = setInterval(() => {
      if (session.questionStartTime) {
        const elapsed = Math.floor((Date.now() - session.questionStartTime) / 1000);
        const remaining = Math.max(0, QUESTION_TIME_LIMIT - elapsed);
        setTimeLeft(remaining);

        // Auto-submit wrong answer if time runs out
        if (remaining <= 0 && myAnswer === undefined) {
          handleAnswer(-1); // -1 means timeout
        }
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [view, session?.questionStartTime, session?.questionIndex, myAnswer]);

  // Process results when both answered
  useEffect(() => {
    if (!session || session.status !== 'active' || !bothAnswered) return;
    if (!amIHost) return; // Only host processes results

    const processResults = async () => {
      const correctIdx = currentQuestion?.correctIndex;
      const myCorrect = myAnswer === correctIdx;
      const oppCorrect = opponentAnswer === correctIdx;
      
      const newPlayers = [...players];
      const damage = 10;

      // Get answer times for tie-breaker
      const myAnswerData = session.answers?.[player.email]?.[questionIndex];
      const oppAnswerData = session.answers?.[opponent.email]?.[questionIndex];
      const myAnswerTime = typeof myAnswerData === 'object' ? myAnswerData.time : null;
      const oppAnswerTime = typeof oppAnswerData === 'object' ? oppAnswerData.time : null;

      // Deal damage based on answers
      if (myCorrect && !oppCorrect) {
        // I win this round, opponent takes damage
        const oppIdx = players.findIndex(p => p.email === opponent.email);
        newPlayers[oppIdx].hp = Math.max(0, newPlayers[oppIdx].hp - damage);
      } else if (!myCorrect && oppCorrect) {
        // Opponent wins, I take damage
        newPlayers[myIndex].hp = Math.max(0, newPlayers[myIndex].hp - damage);
      } else if (myCorrect && oppCorrect) {
        // Both correct - faster answer wins (tie-breaker)
        if (myAnswerTime && oppAnswerTime) {
          if (myAnswerTime < oppAnswerTime) {
            // I was faster, opponent takes damage
            const oppIdx = players.findIndex(p => p.email === opponent.email);
            newPlayers[oppIdx].hp = Math.max(0, newPlayers[oppIdx].hp - damage);
          } else {
            // Opponent was faster, I take damage
            newPlayers[myIndex].hp = Math.max(0, newPlayers[myIndex].hp - damage);
          }
        }
      }
      // If both wrong, no damage

      // Check for winner
      let status = 'active';
      let winner = null;
      const nextQIndex = questionIndex + 1;

      if (newPlayers[myIndex].hp <= 0) {
        status = 'finished';
        winner = opponent.email;
      } else if (newPlayers.find(p => p.email === opponent.email)?.hp <= 0) {
        status = 'finished';
        winner = player.email;
      } else if (nextQIndex >= questionSet.length) {
        // Out of questions - whoever has more HP wins, if same HP, last question winner wins
        status = 'finished';
        const myHp = newPlayers[myIndex].hp;
        const oppHp = newPlayers.find(p => p.email === opponent.email)?.hp || 0;
        if (myHp > oppHp) {
          winner = player.email;
        } else if (oppHp > myHp) {
          winner = opponent.email;
        } else {
          // Same HP - check who was faster on last question
          const myFinalTime = typeof myAnswerData === 'object' ? myAnswerData.time : Date.now();
          const oppFinalTime = typeof oppAnswerData === 'object' ? oppAnswerData.time : Date.now();
          winner = myFinalTime <= oppFinalTime ? player.email : opponent.email;
        }
      }

      // Prepare next question or finish
      const nextQuestion = status === 'active' ? questionSet[nextQIndex] : null;

      await base44.entities.BattleSession.update(sessionId, {
        players: newPlayers,
        status,
        winner,
        questionIndex: nextQIndex,
        currentQuestion: nextQuestion,
        questionStartTime: status === 'active' ? Date.now() : null,
        lastRoundResult: {
          myAnswer,
          opponentAnswer,
          correctIndex: correctIdx,
          timestamp: Date.now()
        },
        answers: {} // Reset answers for next question
      });
    };

    // Small delay to show both answered
    setTimeout(processResults, 1500);
  }, [bothAnswered]);

  // Handle view changes
  useEffect(() => {
    if (session) {
      if ((view === 'lobby' || view === 'waiting') && session.status === 'active') {
        setView('battle');
      }
      
      if (session.status === 'waiting' && view === 'battle') {
        setView('waiting');
        setTurnFeedback(null);
      }

      // Host change notification
      if (session.hostChanged && session.hostChanged.newHostEmail === player.email) {
        setHostChangeNotification("You are now the host of this room!");
        setTimeout(() => setHostChangeNotification(null), 3000);
      }
    }
  }, [session]);

  const generateQuestionSet = useCallback(() => {
    const topic = selectedTopic || 'Mixed Review';
    let questions = dbQuestions;
    if (topic !== 'Mixed Review') {
      questions = dbQuestions.filter(q => q.unit === topic);
    }
    if (questions.length === 0) questions = dbQuestions;
    
    // Sample 15 questions and shuffle options
    const sampled = _.sampleSize(questions, 15);
    return sampled.map(q => {
      const originalOptions = q.options || [];
      const correctOption = originalOptions[q.correctIndex];
      const shuffledOptions = _.shuffle(originalOptions);
      const newCorrectIndex = shuffledOptions.indexOf(correctOption);
      return {
        ...q,
        options: shuffledOptions,
        correctIndex: newCorrectIndex
      };
    });
  }, [dbQuestions, selectedTopic]);

  const handleCreateRoom = () => {
    if (!roomName.trim()) {
      alert("Please enter a room name!");
      return;
    }
    
    const hp = 50;
    createSessionMutation.mutate({
      hostEmail: player.email,
      roomName: roomName.trim(),
      players: [{
        email: player.email,
        name: player.gameName || player.name,
        avatar: player.avatar.id,
        hp: hp,
        maxHp: hp,
        score: 0,
        lastSeen: Date.now()
      }],
      maxPlayers: 2,
      status: 'waiting',
      password: roomPassword.trim() || null,
      selectedTopic: selectedTopic
    });
    
    setShowCreateForm(false);
    setRoomName('');
    setRoomPassword('');
    setView('waiting');
  };

  const handleJoinRoom = async (roomSummary) => {
    let freshRoom;
    try {
      const res = await base44.entities.BattleSession.filter({ id: roomSummary.id }, null, 1);
      if (!res || res.length === 0) {
        alert("Room no longer exists!");
        refetchRooms();
        return;
      }
      freshRoom = res[0];
    } catch (e) {
      console.error("Failed to fetch room", e);
      return;
    }

    if (freshRoom.password) {
      const pwd = prompt("This room is private. Enter password:");
      if (pwd !== freshRoom.password) {
        alert("Incorrect password!");
        return;
      }
    }

    // Check if room is full (2 players max)
    const activePlayers = freshRoom.players.filter(p => {
      const now = Date.now();
      if (!p.lastSeen) return true;
      return (now - p.lastSeen) < 60000;
    });

    if (activePlayers.length >= 2) {
      alert("Room is full!");
      return;
    }

    if (activePlayers.some(p => p.email === player.email)) {
      setSessionId(freshRoom.id);
      setView('waiting');
      return;
    }

    const hp = 50;
    const updatedPlayers = [...activePlayers, {
      email: player.email,
      name: player.gameName || player.name,
      avatar: player.avatar.id,
      hp: hp,
      maxHp: hp,
      score: 0,
      lastSeen: Date.now()
    }];

    setSessionId(freshRoom.id);
    setView('waiting');
    joinSessionMutation.mutate({
      id: freshRoom.id,
      data: { players: updatedPlayers }
    });
  };

  const handleStartGame = () => {
    if (players.length !== 2) {
      alert("Need exactly 2 players!");
      return;
    }
    
    const hp = 50;
    const resetPlayers = players.map(p => ({
      ...p,
      hp: hp,
      maxHp: hp,
      score: 0
    }));

    const questions = generateQuestionSet();
    
    updateSessionMutation.mutate({
      id: sessionId,
      data: { 
        status: 'active', 
        selectedTopic: selectedTopic,
        players: resetPlayers,
        winner: null,
        questionSet: questions,
        questionIndex: 0,
        currentQuestion: questions[0],
        questionStartTime: Date.now(),
        answers: {}
      }
    });
  };

  const handleReturnToRoom = async () => {
    const hp = 50;
    const resetPlayers = players.map(p => ({
      ...p,
      hp: hp,
      maxHp: hp,
      score: 0
    }));
    
    await base44.entities.BattleSession.update(sessionId, {
      status: 'waiting',
      players: resetPlayers,
      winner: null,
      questionSet: [],
      questionIndex: 0,
      currentQuestion: null,
      answers: {}
    });
    
    setView('waiting');
    setTurnFeedback(null);
    refetchSession();
  };

  const handleAnswer = async (selectedIndex) => {
    if (myAnswer !== undefined) return; // Already answered

    const newAnswers = {
      ...session.answers,
      [player.email]: {
        ...(session.answers?.[player.email] || {}),
        [questionIndex]: { answer: selectedIndex, time: Date.now() }
      }
    };

    await base44.entities.BattleSession.update(sessionId, {
      answers: newAnswers
    });
  };

  const handleLeave = async () => {
    if (!sessionId) {
      setView('lobby');
      onBack();
      return;
    }

    try {
      const res = await base44.entities.BattleSession.filter({ id: sessionId }, null, 1);
      if (res && res.length > 0) {
        const freshSession = res[0];
        const now = Date.now();
        const remainingPlayers = freshSession.players.filter(p => {
          if (p.email === player.email) return false;
          if (p.lastSeen && (now - p.lastSeen > 60000)) return false;
          return true;
        });
        
        if (remainingPlayers.length === 0) {
          await base44.entities.BattleSession.delete(sessionId);
        } else {
          let updates = { players: remainingPlayers };
          if (freshSession.hostEmail === player.email) {
            const newHost = remainingPlayers[0];
            updates.hostEmail = newHost.email;
            updates.hostChanged = { newHostEmail: newHost.email, timestamp: Date.now() };
          }
          await base44.entities.BattleSession.update(sessionId, updates);
        }
      }
    } catch (e) {
      console.error("Error during leave:", e);
    }

    setSessionId(null);
    setView('lobby');
    setTurnFeedback(null);
    setHostChangeNotification(null);
    onBack();
  };

  // Lobby View
  if (view === 'lobby') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-3xl bg-white shadow-xl border-4 border-slate-200">
          <CardHeader className="bg-slate-800 text-white">
            <CardTitle className="flex items-center gap-2"><Swords /> PVP Arena (1v1)</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {showCreateForm ? (
              <div className="space-y-4">
                <h3 className="font-bold text-lg text-center">Create PVP Room</h3>
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1">Room Name *</label>
                  <Input 
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="Enter room name..."
                    className="border-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1">Battle Topic *</label>
                  <Select value={selectedTopic} onValueChange={(val) => setSelectedTopic(val)}>
                    <SelectTrigger className="border-2 bg-white cursor-pointer">
                      <SelectValue placeholder="Select Topic">{selectedTopic}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="z-[100]" position="popper" sideOffset={5}>
                      {TOPICS.filter(t => t === "Mixed Review" || dbQuestions.some(q => q.unit === t)).map(t => (
                        <SelectItem key={t} value={t} className="cursor-pointer">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1">Password (Optional)</label>
                  <Input 
                    type="password"
                    value={roomPassword}
                    onChange={(e) => setRoomPassword(e.target.value)}
                    placeholder="Leave empty for public room"
                    className="border-2"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button variant="outline" onClick={() => setShowCreateForm(false)} className="flex-1">Cancel</Button>
                  <Button onClick={handleCreateRoom} className="flex-1 bg-green-600 hover:bg-green-700">Create Room</Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-lg">Available Rooms</h3>
                  <Button onClick={() => refetchRooms()} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2"/> Refresh
                  </Button>
                </div>
                
                <div className="grid gap-3 max-h-[300px] overflow-y-auto">
                  {availableRooms && availableRooms.length > 0 ? (
                    availableRooms.map(room => {
                      if (!room.players || !Array.isArray(room.players)) return null;
                      
                      const now = Date.now();
                      const activePlayers = room.players.filter(p => {
                        if (!p.lastSeen) return true;
                        return (now - p.lastSeen) < 60000;
                      });

                      if (activePlayers.length === 0) return null;

                      const playerCount = activePlayers.length;
                      const isFull = playerCount >= 2;
                      const host = activePlayers[0];

                      return (
                        <div key={room.id} className="border-2 border-slate-200 p-3 rounded-lg flex justify-between items-center hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${getPokemonId(host?.avatar)}.png`} className="w-10 h-10 bg-slate-100 rounded-full border border-slate-200" alt="Avatar" />
                            <div>
                              <div className="font-bold text-slate-800">{room.roomName || `${host?.name}'s Room`}</div>
                              <div className="text-xs text-slate-500 flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded-full border ${isFull ? 'bg-red-100 text-red-700 border-red-200' : 'bg-green-100 text-green-600 border-green-200'}`}>
                                  {playerCount}/2 Players
                                </span>
                                {room.password && (
                                  <span className="flex items-center text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full text-[10px] font-bold border border-orange-200">
                                    <Lock className="w-3 h-3 mr-1" /> Private
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <Button 
                            onClick={() => handleJoinRoom(room)} 
                            disabled={isFull}
                            className={isFull ? "bg-slate-300" : "bg-blue-600 hover:bg-blue-700"}
                          >
                            {isFull ? 'Full' : 'Join'}
                          </Button>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200 flex flex-col items-center gap-2">
                      <Swords className="w-8 h-8 opacity-20" />
                      <span>No active rooms. Create one!</span>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4 flex justify-between">
                  <Button variant="ghost" onClick={onBack}>Back to Menu</Button>
                  <Button onClick={() => setShowCreateForm(true)} className="bg-blue-600 hover:bg-blue-700">Create Room</Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Waiting Room
  if (view === 'waiting') {
    const isHost = session?.hostEmail === player.email || (players.length > 0 && players[0]?.email === player.email);
    
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-3xl bg-white shadow-xl border-4 border-slate-200">
          <CardHeader className="bg-slate-800 text-white">
            <CardTitle className="flex items-center gap-2">
              <Swords /> {session?.roomName || 'Waiting Room'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="text-center py-4">
              {/* Players */}
              <div className="flex justify-center gap-8 mb-6">
                {players.map((p, i) => (
                  <div key={i} className="flex flex-col items-center p-4 border-4 rounded-xl bg-slate-50 min-w-[140px]">
                    <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${getPokemonId(p.avatar)}.png`} className="w-20 h-20 mb-2" />
                    <span className="font-bold text-sm truncate max-w-full">{p.name}</span>
                    {p.email === session?.hostEmail && <span className="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded mt-1 font-bold">HOST</span>}
                  </div>
                ))}
                {players.length < 2 && (
                  <div className="flex flex-col items-center justify-center p-4 border-4 border-dashed border-slate-300 rounded-xl h-36 min-w-[140px]">
                    <Users className="w-8 h-8 text-slate-300 mb-2" />
                    <span className="text-slate-400 text-sm font-bold animate-pulse">Waiting...</span>
                  </div>
                )}
              </div>

              {/* Topic Display */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-3 mb-6 max-w-md mx-auto">
                <span className="text-sm text-blue-800">Battle Topic: <span className="font-bold">{session?.selectedTopic || selectedTopic}</span></span>
              </div>

              {hostChangeNotification && (
                <div className="bg-yellow-100 border-2 border-yellow-400 rounded-lg p-3 mb-6 animate-pulse max-w-md mx-auto">
                  <span className="text-sm font-bold text-yellow-800">🎉 {hostChangeNotification}</span>
                </div>
              )}

              <div className="flex justify-center gap-4">
                <Button variant="destructive" onClick={handleLeave}>Leave Room</Button>
                {isHost && (
                  <Button onClick={handleStartGame} className="bg-green-600 hover:bg-green-700 text-lg px-8" disabled={players.length !== 2}>
                    <Play className="w-5 h-5 mr-2" /> Start Battle ({players.length}/2)
                  </Button>
                )}
              </div>
              {!isHost && <p className="mt-4 text-slate-500 animate-pulse">Waiting for host to start...</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Battle View
  if (view === 'battle') {
    if (!session) return <div className="flex items-center justify-center h-full">Loading battle...</div>;
    
    const getSprite = (avatarId) => `https://img.pokemondb.net/sprites/black-white/anim/normal/${avatarId || 'pikachu'}.gif`;
    const hasAnswered = myAnswer !== undefined;
    const opponentHasAnswered = opponentAnswer !== undefined;

    return (
      <div className="w-full h-full flex flex-col max-w-5xl mx-auto p-2">
        {/* Header */}
        <div className="bg-slate-800 text-white p-2 rounded-t-lg flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold">Q{questionIndex + 1}/{questionSet.length}</span>
            <span className="text-slate-400">|</span>
            <span className="text-xs text-slate-300">{session.selectedTopic}</span>
          </div>
          
          {/* Timer */}
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full font-bold text-sm ${timeLeft <= 10 ? 'bg-red-500 animate-pulse' : 'bg-blue-600'}`}>
            <Clock className="w-4 h-4" />
            {timeLeft}s
          </div>
          
          <Button variant="ghost" size="sm" className="text-red-300 hover:text-red-100 h-6" onClick={handleLeave}>Exit</Button>
        </div>

        {/* Battle Arena */}
        <div className="flex-1 min-h-0 bg-gradient-to-b from-slate-100 to-slate-200 relative rounded-b-lg overflow-hidden border-x-4 border-b-4 border-slate-800 flex flex-col items-center justify-center p-4">
          
          {/* Players Display */}
          <div className="flex justify-center items-center gap-8 md:gap-16 w-full">
            {/* Me */}
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 md:w-32 md:h-32 relative">
                <img 
                  src={getSprite(player.avatar.id)} 
                  className={`w-full h-full object-contain scale-x-[-1] ${battleState === 'playerDamage' ? 'animate-pulse brightness-200' : ''}`} 
                />
              </div>
              <div className={`px-4 py-2 rounded-lg border-2 text-center min-w-[120px] ${hasAnswered ? 'bg-green-100 border-green-400' : 'bg-white border-blue-400'}`}>
                <div className="text-sm font-bold text-slate-800">YOU</div>
                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-green-500 transition-all duration-500" style={{ width: `${(myData?.hp / myData?.maxHp) * 100}%` }} />
                </div>
                <div className="text-xs font-bold mt-0.5">{myData?.hp}/{myData?.maxHp} HP</div>
                {hasAnswered && <div className="text-[10px] text-green-600 font-bold mt-1">✓ Answered</div>}
              </div>
            </div>

            {/* VS */}
            <div className="text-4xl font-black text-slate-300">VS</div>

            {/* Opponent */}
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 md:w-32 md:h-32 relative">
                <img 
                  src={getSprite(opponent?.avatar)} 
                  className={`w-full h-full object-contain ${battleState === 'enemyDamage' ? 'animate-pulse brightness-200' : ''}`} 
                />
              </div>
              <div className={`px-4 py-2 rounded-lg border-2 text-center min-w-[120px] ${opponentHasAnswered ? 'bg-green-100 border-green-400' : 'bg-white border-red-400'}`}>
                <div className="text-sm font-bold text-slate-800">{opponent?.name || 'Opponent'}</div>
                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${(opponent?.hp / opponent?.maxHp) * 100}%` }} />
                </div>
                <div className="text-xs font-bold mt-0.5">{opponent?.hp}/{opponent?.maxHp} HP</div>
                {opponentHasAnswered && <div className="text-[10px] text-green-600 font-bold mt-1">✓ Answered</div>}
              </div>
            </div>
          </div>

          {/* Time Warning */}
          {timeLeft <= 10 && timeLeft > 0 && !hasAnswered && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm animate-bounce flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Hurry! {timeLeft}s left!
            </div>
          )}

          {/* Result Overlay */}
          {session.status === 'finished' && (
            <PVPResultOverlay 
              session={session}
              player={player}
              opponent={opponent}
              amIHost={amIHost}
              onPlayAgain={handleReturnToRoom}
              onLeave={handleLeave}
            />
          )}
        </div>

        {/* Question & Controls */}
        <div className="h-[220px] mt-2 shrink-0">
          {currentQuestion && !hasAnswered ? (
            <div className="flex flex-col md:flex-row h-full gap-3">
              <div className="flex-[0.6] bg-white border-4 border-slate-700 rounded-lg p-3 flex flex-col shadow-lg overflow-y-auto">
                <div className="flex justify-between mb-1">
                  <span className="text-xs font-bold text-blue-600 uppercase">{currentQuestion.unit}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${timeLeft <= 10 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
                    <Clock className="w-3 h-3 inline mr-1" />{timeLeft}s
                  </span>
                </div>
                <p className="font-bold text-sm leading-tight" dangerouslySetInnerHTML={{ __html: currentQuestion.question }} />
              </div>
              <div className="flex-[1.4] h-full">
                <MovesMenu 
                  options={currentQuestion.options} 
                  onSelect={handleAnswer} 
                />
              </div>
            </div>
          ) : hasAnswered ? (
            <div className={`h-full border-4 rounded-lg flex flex-col items-center justify-center font-bold ${
              myAnswer === currentQuestion?.correctIndex 
                ? 'bg-green-100 border-green-300 text-green-700' 
                : 'bg-red-100 border-red-300 text-red-700'
            }`}>
              <div className="text-2xl mb-2">
                {myAnswer === currentQuestion?.correctIndex ? '✓ Correct!' : '✗ Wrong!'}
              </div>
              <div className="text-sm">
                {myAnswer === currentQuestion?.correctIndex 
                  ? 'You answered correctly!' 
                  : `Correct answer: ${String.fromCharCode(65 + (currentQuestion?.correctIndex || 0))}`
                }
              </div>
              {!bothAnswered && (
                <div className={`text-sm animate-pulse mt-2 ${myAnswer === currentQuestion?.correctIndex ? 'text-green-600' : 'text-red-600'}`}>
                  Waiting for opponent...
                </div>
              )}
            </div>
          ) : (
            <div className="h-full bg-slate-200 border-4 border-slate-300 rounded-lg flex items-center justify-center text-slate-400 font-bold">
              Loading next question...
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}

function getPokemonId(avatarId) {
  const map = {
    pikachu: 25, bulbasaur: 1, charmander: 4, squirtle: 7,
    jigglypuff: 39, eevee: 133, psyduck: 54, meowth: 52,
    vulpix: 37, growlithe: 58, poliwag: 60, lapras: 131,
    oddish: 43, chikorita: 152, magnemite: 81, jolteon: 135,
    abra: 63, mew: 151, groudon: 383, solosis: 577,
    geodude: 74, koffing: 109, voltorb: 100, onix: 95, mewtwo: 150
  };
  return map[avatarId] || 25;
}