import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from 'framer-motion';
import { Zap, Shield, Heart, Wind, Brain, Flame, Droplet, Leaf, X, Trophy, Star } from 'lucide-react';

// Training drills by Pokemon type
const TRAINING_DRILLS = {
  Electric: {
    name: "Speed Surge",
    icon: Zap,
    color: "yellow",
    description: "React quickly! Tap the lightning bolts before they disappear.",
    statBoost: "spd",
    game: "reaction"
  },
  Rock: {
    name: "Iron Defense",
    icon: Shield,
    color: "amber",
    description: "Hold your ground! Don't let the attacks break through.",
    statBoost: "def",
    game: "defense"
  },
  Fire: {
    name: "Flame Burst",
    icon: Flame,
    color: "red",
    description: "Build up heat! Tap rapidly to charge your fire attack.",
    statBoost: "atk",
    game: "mashing"
  },
  Water: {
    name: "Tidal Wave",
    icon: Droplet,
    color: "blue",
    description: "Ride the wave! Match the rhythm to build momentum.",
    statBoost: "spatk",
    game: "rhythm"
  },
  Grass: {
    name: "Nature's Blessing",
    icon: Leaf,
    color: "green",
    description: "Absorb sunlight! Hold to charge, release at the right moment.",
    statBoost: "hp",
    game: "timing"
  },
  Psychic: {
    name: "Mind Focus",
    icon: Brain,
    color: "purple",
    description: "Concentrate! Remember the pattern and repeat it.",
    statBoost: "spatk",
    game: "memory"
  },
  Normal: {
    name: "Endurance Run",
    icon: Heart,
    color: "pink",
    description: "Keep going! Tap to maintain your stamina.",
    statBoost: "hp",
    game: "mashing"
  },
  Fighting: {
    name: "Power Strike",
    icon: Zap,
    color: "orange",
    description: "Time your punch! Hit at the perfect moment for max damage.",
    statBoost: "atk",
    game: "timing"
  },
  Ghost: {
    name: "Shadow Dance",
    icon: Wind,
    color: "indigo",
    description: "Evade attacks! Dodge at the right moment.",
    statBoost: "spd",
    game: "reaction"
  },
  Dragon: {
    name: "Dragon's Roar",
    icon: Flame,
    color: "violet",
    description: "Charge your power! Hold and release at max.",
    statBoost: "atk",
    game: "timing"
  },
  Dark: {
    name: "Shadow Strike",
    icon: Shield,
    color: "slate",
    description: "Strike from the shadows! Time your attack perfectly.",
    statBoost: "atk",
    game: "timing"
  },
  Fairy: {
    name: "Starlight",
    icon: Star,
    color: "pink",
    description: "Catch the stars! Collect as many as you can.",
    statBoost: "spdef",
    game: "reaction"
  },
  Bug: {
    name: "Swarm Rush",
    icon: Wind,
    color: "lime",
    description: "Move fast! Tap rapidly to outrun the swarm.",
    statBoost: "spd",
    game: "mashing"
  },
  Poison: {
    name: "Toxic Brew",
    icon: Droplet,
    color: "purple",
    description: "Mix the potion! Follow the sequence correctly.",
    statBoost: "spatk",
    game: "memory"
  },
  Ground: {
    name: "Earthquake",
    icon: Shield,
    color: "amber",
    description: "Brace yourself! Hold steady against the tremors.",
    statBoost: "def",
    game: "defense"
  }
};

// Default drill for types not listed
const DEFAULT_DRILL = {
  name: "Basic Training",
  icon: Heart,
  color: "slate",
  description: "Standard training to improve overall stats.",
  statBoost: "hp",
  game: "mashing"
};

// Mini-game components
function ReactionGame({ onComplete, color }) {
  const [targets, setTargets] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [gameOver, setGameOver] = useState(false);
  const onCompleteRef = React.useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (timeLeft <= 0 && !gameOver) {
      setGameOver(true);
      onCompleteRef.current(score);
      return;
    }
    if (gameOver) return;
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, gameOver, score]);

  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      const id = Date.now();
      setTargets(prev => [...prev, { id, x: Math.random() * 80 + 10, y: Math.random() * 60 + 20 }]);
      setTimeout(() => {
        setTargets(prev => prev.filter(t => t.id !== id));
      }, 1500);
    }, 800);
    return () => clearInterval(interval);
  }, [gameOver]);

  const hitTarget = (id) => {
    setTargets(prev => prev.filter(t => t.id !== id));
    setScore(s => s + 1);
  };

  return (
    <div className="relative w-full h-48 bg-slate-900 rounded-lg overflow-hidden">
      <div className="absolute top-2 left-2 text-white font-bold">Time: {timeLeft}s</div>
      <div className="absolute top-2 right-2 text-white font-bold">Score: {score}</div>
      {targets.map(t => (
        <motion.button
          key={t.id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          onClick={() => hitTarget(t.id)}
          className={`absolute w-10 h-10 rounded-full bg-${color}-500 shadow-lg flex items-center justify-center`}
          style={{ left: `${t.x}%`, top: `${t.y}%` }}
        >
          <Zap className="w-6 h-6 text-white" />
        </motion.button>
      ))}
    </div>
  );
}

function MashingGame({ onComplete, color }) {
  const [count, setCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(8);
  const [gameOver, setGameOver] = useState(false);
  const onCompleteRef = React.useRef(onComplete);
  const countRef = React.useRef(count);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    countRef.current = count;
  }, [count]);

  useEffect(() => {
    if (timeLeft <= 0 && !gameOver) {
      setGameOver(true);
      onCompleteRef.current(countRef.current);
      return;
    }
    if (gameOver) return;
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, gameOver]);

  return (
    <div className="relative w-full h-48 bg-slate-900 rounded-lg overflow-hidden flex flex-col items-center justify-center">
      <div className="absolute top-2 left-2 text-white font-bold">Time: {timeLeft}s</div>
      <div className="text-4xl font-black text-white mb-4">{count}</div>
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => !gameOver && setCount(c => c + 1)}
        disabled={gameOver}
        className={`w-24 h-24 rounded-full bg-${color}-500 shadow-xl flex items-center justify-center`}
      >
        <Flame className="w-12 h-12 text-white" />
      </motion.button>
      <div className="text-white text-sm mt-2">TAP FAST!</div>
    </div>
  );
}

function TimingGame({ onComplete, color }) {
  const [power, setPower] = useState(0);
  const [direction, setDirection] = useState(1);
  const [released, setReleased] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (released) return;
    const interval = setInterval(() => {
      setPower(p => {
        const next = p + direction * 2;
        if (next >= 100) { setDirection(-1); return 100; }
        if (next <= 0) { setDirection(1); return 0; }
        return next;
      });
    }, 30);
    return () => clearInterval(interval);
  }, [direction, released]);

  const release = () => {
    if (released) return;
    setReleased(true);
    // Score based on how close to 100
    const finalScore = power >= 90 ? 10 : power >= 70 ? 7 : power >= 50 ? 5 : 3;
    setScore(finalScore);
    setTimeout(() => onComplete(finalScore), 1500);
  };

  return (
    <div className="relative w-full h-48 bg-slate-900 rounded-lg overflow-hidden flex flex-col items-center justify-center p-4">
      <div className="text-white font-bold mb-2">
        {released ? `Power: ${power}%` : "Hold and release at MAX!"}
      </div>
      <div className="w-full h-8 bg-slate-700 rounded-full overflow-hidden mb-4">
        <motion.div 
          className={`h-full bg-gradient-to-r from-${color}-400 to-${color}-600`}
          style={{ width: `${power}%` }}
        />
      </div>
      {power >= 90 && !released && (
        <div className="absolute top-2 right-2 text-yellow-400 font-bold animate-pulse">PERFECT!</div>
      )}
      <Button 
        onMouseDown={() => {}}
        onMouseUp={release}
        onTouchEnd={release}
        disabled={released}
        className={`bg-${color}-500 hover:bg-${color}-600 text-white font-bold px-8 py-4`}
      >
        {released ? `Score: ${score}` : "HOLD & RELEASE"}
      </Button>
    </div>
  );
}

function MemoryGame({ onComplete, color }) {
  const [sequence, setSequence] = useState([]);
  const [playerSequence, setPlayerSequence] = useState([]);
  const [showingSequence, setShowingSequence] = useState(true);
  const [currentShow, setCurrentShow] = useState(-1);
  const [round, setRound] = useState(1);
  const [gameOver, setGameOver] = useState(false);

  const colors = ['red', 'blue', 'green', 'yellow'];

  useEffect(() => {
    // Generate initial sequence
    const newSeq = Array(3).fill(0).map(() => Math.floor(Math.random() * 4));
    setSequence(newSeq);
    showSequence(newSeq);
  }, []);

  const showSequence = async (seq) => {
    setShowingSequence(true);
    for (let i = 0; i < seq.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      setCurrentShow(seq[i]);
      await new Promise(r => setTimeout(r, 400));
      setCurrentShow(-1);
    }
    setShowingSequence(false);
  };

  const handlePress = (idx) => {
    if (showingSequence || gameOver) return;
    const newPlayerSeq = [...playerSequence, idx];
    setPlayerSequence(newPlayerSeq);

    if (sequence[newPlayerSeq.length - 1] !== idx) {
      setGameOver(true);
      onComplete(round - 1);
      return;
    }

    if (newPlayerSeq.length === sequence.length) {
      // Won this round
      if (round >= 3) {
        setGameOver(true);
        onComplete(10);
        return;
      }
      // Next round
      const newSeq = [...sequence, Math.floor(Math.random() * 4)];
      setSequence(newSeq);
      setPlayerSequence([]);
      setRound(r => r + 1);
      setTimeout(() => showSequence(newSeq), 500);
    }
  };

  return (
    <div className="relative w-full h-48 bg-slate-900 rounded-lg overflow-hidden flex flex-col items-center justify-center p-4">
      <div className="absolute top-2 left-2 text-white font-bold">Round: {round}/3</div>
      <div className="text-white text-sm mb-3">
        {showingSequence ? "Watch the pattern..." : "Repeat the pattern!"}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {colors.map((c, i) => (
          <motion.button
            key={i}
            animate={{ scale: currentShow === i ? 1.2 : 1, opacity: currentShow === i ? 1 : 0.6 }}
            onClick={() => handlePress(i)}
            disabled={showingSequence}
            className={`w-12 h-12 rounded-lg bg-${c}-500`}
          />
        ))}
      </div>
    </div>
  );
}

function DefenseGame({ onComplete, color }) {
  const [hp, setHp] = useState(100);
  const [holding, setHolding] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [gameOver, setGameOver] = useState(false);
  const onCompleteRef = React.useRef(onComplete);
  const hpRef = React.useRef(hp);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    hpRef.current = hp;
  }, [hp]);

  useEffect(() => {
    if ((timeLeft <= 0 || hp <= 0) && !gameOver) {
      setGameOver(true);
      onCompleteRef.current(hpRef.current > 0 ? Math.ceil(hpRef.current / 10) : 0);
      return;
    }
    if (gameOver) return;
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, hp, gameOver]);

  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      // Attacks come periodically
      const damage = holding ? 2 : 10;
      setHp(h => Math.max(0, h - damage));
    }, 500);
    return () => clearInterval(interval);
  }, [holding, gameOver]);

  return (
    <div className="relative w-full h-48 bg-slate-900 rounded-lg overflow-hidden flex flex-col items-center justify-center">
      <div className="absolute top-2 left-2 text-white font-bold">Time: {timeLeft}s</div>
      <div className="w-3/4 h-6 bg-slate-700 rounded-full overflow-hidden mb-4">
        <div 
          className="h-full bg-green-500 transition-all"
          style={{ width: `${hp}%` }}
        />
      </div>
      <div className="text-white mb-2">HP: {hp}%</div>
      <Button
        onMouseDown={() => setHolding(true)}
        onMouseUp={() => setHolding(false)}
        onMouseLeave={() => setHolding(false)}
        onTouchStart={() => setHolding(true)}
        onTouchEnd={() => setHolding(false)}
        className={`${holding ? 'bg-blue-600 scale-110' : 'bg-slate-600'} transition-all`}
      >
        <Shield className="w-8 h-8" />
        {holding ? " DEFENDING!" : " HOLD TO DEFEND"}
      </Button>
    </div>
  );
}

export default function TrainingGym({ pokemon, pokemonProgress, onComplete, onClose }) {
  const [gameState, setGameState] = useState('intro'); // intro, playing, result
  const [finalScore, setFinalScore] = useState(0);
  
  const drill = TRAINING_DRILLS[pokemon.type] || DEFAULT_DRILL;
  const DrillIcon = drill.icon;
  const colorClass = drill.color;

  const handleGameComplete = useCallback((score) => {
    setFinalScore(score);
    setGameState('result');
  }, []);

  const handleClaimReward = () => {
    // Calculate rewards based on score
    const xpReward = finalScore * 5;
    const statBoost = finalScore >= 8 ? 1 : 0; // Only boost stat if score is high enough
    
    onComplete({
      xp: xpReward,
      statBoost: statBoost > 0 ? { stat: drill.statBoost, amount: statBoost } : null
    });
  };

  const renderGame = () => {
    switch (drill.game) {
      case 'reaction':
        return <ReactionGame onComplete={handleGameComplete} color={colorClass} />;
      case 'mashing':
        return <MashingGame onComplete={handleGameComplete} color={colorClass} />;
      case 'timing':
        return <TimingGame onComplete={handleGameComplete} color={colorClass} />;
      case 'memory':
        return <MemoryGame onComplete={handleGameComplete} color={colorClass} />;
      case 'defense':
        return <DefenseGame onComplete={handleGameComplete} color={colorClass} />;
      default:
        return <MashingGame onComplete={handleGameComplete} color={colorClass} />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <Card className="w-full max-w-md bg-slate-800 border-4 border-slate-600 text-white">
        <CardHeader className={`bg-${colorClass}-600 border-b-4 border-slate-600`}>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <DrillIcon className="w-6 h-6" />
              {drill.name}
            </CardTitle>
            <Button size="sm" variant="ghost" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {gameState === 'intro' && (
            <div className="text-center space-y-4">
              <img src={pokemon.img} className="w-24 h-24 mx-auto pixelated" alt={pokemon.name} />
              <h3 className="text-xl font-bold">{pokemon.name}</h3>
              <p className="text-slate-300">{drill.description}</p>
              <div className="bg-slate-700 p-3 rounded-lg">
                <div className="text-sm text-slate-400">Rewards:</div>
                <div className="flex justify-center gap-4 mt-2">
                  <div className="text-center">
                    <div className="text-yellow-400 font-bold">+XP</div>
                    <div className="text-xs text-slate-400">Based on score</div>
                  </div>
                  <div className="text-center">
                    <div className="text-green-400 font-bold">+{drill.statBoost.toUpperCase()}</div>
                    <div className="text-xs text-slate-400">If score ≥ 8</div>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => setGameState('playing')}
                className={`w-full bg-${colorClass}-500 hover:bg-${colorClass}-600`}
              >
                Start Training!
              </Button>
            </div>
          )}

          {gameState === 'playing' && renderGame()}

          {gameState === 'result' && (
            <div className="text-center space-y-4">
              <Trophy className={`w-16 h-16 mx-auto ${finalScore >= 8 ? 'text-yellow-400' : 'text-slate-400'}`} />
              <h3 className="text-2xl font-bold">
                {finalScore >= 8 ? 'Excellent!' : finalScore >= 5 ? 'Good Job!' : 'Keep Trying!'}
              </h3>
              <div className="text-4xl font-black text-yellow-400">{finalScore}</div>
              <div className="bg-slate-700 p-3 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>XP Earned:</span>
                  <span className="text-yellow-400 font-bold">+{finalScore * 5}</span>
                </div>
                {finalScore >= 8 && (
                  <div className="flex justify-between">
                    <span>{drill.statBoost.toUpperCase()} Boost:</span>
                    <span className="text-green-400 font-bold">+1</span>
                  </div>
                )}
              </div>
              <Button 
                onClick={handleClaimReward}
                className="w-full bg-green-500 hover:bg-green-600"
              >
                Claim Rewards
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}