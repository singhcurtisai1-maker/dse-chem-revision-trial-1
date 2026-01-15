// Active Ability Button Component - Allows players to use their Pokemon's special ability once per battle
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Shield, Heart, Sparkles, Wind, Flame, Droplet, Leaf, Skull, Star } from 'lucide-react';
import { ACTIVE_ABILITIES } from './ExpandedPokemonData';

const TYPE_ICONS = {
  Electric: Zap,
  Fire: Flame,
  Water: Droplet,
  Grass: Leaf,
  Psychic: Sparkles,
  Ghost: Skull,
  Normal: Star,
  Fighting: Zap,
  Poison: Skull,
  Dragon: Wind,
  Dark: Skull,
  Ice: Droplet,
  Fairy: Heart,
  Steel: Shield,
  Rock: Shield,
  Ground: Shield,
};

const TYPE_COLORS = {
  Electric: 'from-yellow-400 to-yellow-600',
  Fire: 'from-red-400 to-orange-600',
  Water: 'from-blue-400 to-blue-600',
  Grass: 'from-green-400 to-green-600',
  Psychic: 'from-pink-400 to-purple-600',
  Ghost: 'from-purple-400 to-purple-800',
  Normal: 'from-gray-400 to-gray-600',
  Fighting: 'from-red-600 to-red-800',
  Poison: 'from-purple-400 to-purple-600',
  Dragon: 'from-indigo-400 to-indigo-800',
  Dark: 'from-gray-600 to-gray-900',
  Ice: 'from-cyan-300 to-blue-500',
  Fairy: 'from-pink-300 to-pink-500',
  Steel: 'from-gray-400 to-gray-500',
  Rock: 'from-amber-600 to-amber-800',
  Ground: 'from-amber-500 to-amber-700',
};

export default function ActiveAbilityButton({ 
  abilityId, 
  isUsed, 
  onUse, 
  disabled = false,
  compact = false 
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const ability = ACTIVE_ABILITIES[abilityId];
  if (!ability) return null;
  
  const IconComponent = TYPE_ICONS[ability.type] || Star;
  const colorGradient = TYPE_COLORS[ability.type] || 'from-gray-400 to-gray-600';
  
  const handleClick = () => {
    if (isUsed || disabled || isAnimating) return;
    
    setIsAnimating(true);
    
    // Trigger ability effect
    if (onUse) {
      onUse(ability);
    }
    
    setTimeout(() => setIsAnimating(false), 1000);
  };
  
  if (compact) {
    return (
      <div className="relative">
        <motion.button
          onClick={handleClick}
          disabled={isUsed || disabled}
          className={`
            relative w-10 h-10 rounded-full border-2 
            ${isUsed 
              ? 'bg-gray-300 border-gray-400 opacity-50 cursor-not-allowed' 
              : `bg-gradient-to-br ${colorGradient} border-white/30 hover:scale-110 cursor-pointer`
            }
            transition-all duration-200 flex items-center justify-center
            shadow-lg
          `}
          whileHover={!isUsed && !disabled ? { scale: 1.1 } : {}}
          whileTap={!isUsed && !disabled ? { scale: 0.95 } : {}}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          {isAnimating ? (
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.5, 1] }}
              transition={{ duration: 0.5 }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </motion.div>
          ) : (
            <span className="text-lg">{ability.icon}</span>
          )}
          
          {isUsed && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
              <span className="text-white text-xs font-bold">✓</span>
            </div>
          )}
        </motion.button>
        
        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 pointer-events-none"
            >
              <div className="bg-slate-800 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-xl border border-slate-600">
                <div className="font-bold">{ability.name}</div>
                <div className="text-slate-300">{ability.description}</div>
                {isUsed && <div className="text-yellow-400 mt-1">Already used!</div>}
              </div>
              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
  
  return (
    <div className="relative">
      <motion.div
        className={`
          relative rounded-xl overflow-hidden
          ${isUsed 
            ? 'opacity-50 cursor-not-allowed' 
            : 'cursor-pointer hover:shadow-xl'
          }
          transition-all duration-200
        `}
        whileHover={!isUsed && !disabled ? { scale: 1.02 } : {}}
        whileTap={!isUsed && !disabled ? { scale: 0.98 } : {}}
        onClick={handleClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${colorGradient} opacity-90`} />
        
        {/* Content */}
        <div className="relative p-3 flex items-center gap-3">
          {/* Icon */}
          <div className={`
            w-12 h-12 rounded-lg bg-white/20 backdrop-blur-sm
            flex items-center justify-center
            ${isAnimating ? 'animate-pulse' : ''}
          `}>
            {isAnimating ? (
              <motion.div
                animate={{ rotate: 360, scale: [1, 1.3, 1] }}
                transition={{ duration: 0.5, repeat: 1 }}
              >
                <Sparkles className="w-6 h-6 text-white" />
              </motion.div>
            ) : (
              <span className="text-2xl">{ability.icon}</span>
            )}
          </div>
          
          {/* Text */}
          <div className="flex-1">
            <div className="font-bold text-white text-sm flex items-center gap-2">
              {ability.name}
              <span className={`
                text-[10px] px-1.5 py-0.5 rounded-full 
                ${isUsed ? 'bg-red-500/50' : 'bg-white/20'}
              `}>
                {isUsed ? 'USED' : '1/BATTLE'}
              </span>
            </div>
            <div className="text-white/80 text-xs">{ability.description}</div>
          </div>
          
          {/* Use button */}
          {!isUsed && !disabled && (
            <div className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors">
              <span className="text-white text-xs font-bold">USE</span>
            </div>
          )}
          
          {isUsed && (
            <div className="bg-black/30 px-3 py-1.5 rounded-lg">
              <span className="text-white/60 text-xs font-bold">DONE</span>
            </div>
          )}
        </div>
        
        {/* Shine effect when animating */}
        {isAnimating && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        )}
      </motion.div>
    </div>
  );
}

// Helper component to display ability effect animation in battle
export function AbilityEffectOverlay({ ability, onComplete }) {
  if (!ability) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.5 }}
      onAnimationComplete={onComplete}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="text-center">
        <motion.div
          animate={{ 
            scale: [1, 1.5, 1],
            rotate: [0, 10, -10, 0]
          }}
          transition={{ duration: 0.8, repeat: 1 }}
          className="text-8xl mb-4"
        >
          {ability.icon}
        </motion.div>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-white font-black text-3xl drop-shadow-lg"
        >
          {ability.name}!
        </motion.div>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-white/80 text-lg mt-2"
        >
          {ability.description}
        </motion.div>
      </div>
    </motion.div>
  );
}