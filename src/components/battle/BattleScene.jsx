import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BattleScene({ 
  player, 
  enemy, 
  playerHealth, 
  enemyHealth, 
  playerMaxHealth, 
  enemyMaxHealth,
  battleState, // 'idle', 'playerAttack', 'enemyAttack', 'playerDamage', 'enemyDamage', 'itemUse'
  playerStatus = [], // ['attack_boost']
  enemyStatus = [],   // ['paralysis']
  difficulty = 'Medium',
  className = "",
  playerAura = "none",
  trainerImage = null,
  actionText = null,
  playerStats = null, // { atk, def, spd, spatk, spdef }
  enemyStats = null,  // { atk, def, spd }
  itemAnimation = null // { type: 'heal' | 'boost' | 'status', icon: '🧪' }
}) {
  if (!player.level) player.level = 1;
  if (!enemy.level) enemy.level = 5;
  // Animation Speed Multiplier
  const speed = difficulty === 'Easy' ? 1.5 : (difficulty === 'Hard' ? 0.6 : 1);

  const HealEffect = ({ isPlayer }) => (
    <motion.div
      initial={{ opacity: 0, y: 0, scale: 0.5 }}
      animate={{ opacity: [0, 1, 0], y: -50, scale: 1.5 }}
      transition={{ duration: 1.5, times: [0, 0.5, 1] }}
      className={`absolute z-30 flex flex-col items-center ${isPlayer ? 'bottom-20 left-20' : 'top-6 right-20'}`}
    >
       <div className="text-green-500 font-bold text-4xl drop-shadow-md">++HP</div>
       <div className="text-green-400 text-6xl">✨</div>
    </motion.div>
  );

  const ItemUseEffect = ({ itemType, icon }) => {
    if (itemType === 'heal') {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.5, 1.5, 0], y: [0, -30, -30, -60] }}
          transition={{ duration: 2, times: [0, 0.2, 0.7, 1] }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center"
        >
          <div className="text-8xl">{icon || '🧪'}</div>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ delay: 0.5, duration: 1 }}
            className="text-green-400 font-bold text-4xl mt-4 drop-shadow-lg"
          >
            +HP!
          </motion.div>
          {/* Sparkle effects */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{ 
                opacity: [0, 1, 0], 
                x: Math.cos(i * 45 * Math.PI / 180) * 100,
                y: Math.sin(i * 45 * Math.PI / 180) * 100
              }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="absolute text-3xl text-green-300"
            >
              ✨
            </motion.div>
          ))}
        </motion.div>
      );
    }
    
    if (itemType === 'boost') {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.5, 1.5, 0] }}
          transition={{ duration: 1.5, times: [0, 0.2, 0.7, 1] }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center"
        >
          <div className="text-8xl">{icon || '💊'}</div>
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: [0, 1, 0], y: [-10, -50] }}
            transition={{ delay: 0.3, duration: 1 }}
            className="text-orange-500 font-bold text-4xl drop-shadow-lg"
          >
            ATK UP!
          </motion.div>
          {/* Arrow effects going up */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 1, 0], y: -120 }}
              transition={{ delay: 0.2 + i * 0.2, duration: 0.8 }}
              className="absolute text-4xl text-orange-400"
              style={{ left: `calc(50% + ${(i - 1) * 50}px)` }}
            >
              ⬆️
            </motion.div>
          ))}
        </motion.div>
      );
    }
    
    if (itemType === 'status') {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.5, 1.5, 0] }}
          transition={{ duration: 1.5, times: [0, 0.2, 0.7, 1] }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center"
        >
          <div className="text-8xl">{icon || '✨'}</div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ delay: 0.3, duration: 1 }}
            className="text-yellow-500 font-bold text-3xl drop-shadow-lg"
          >
            STATUS!
          </motion.div>
          {/* Lightning effects */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0] }}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.6 }}
              className="absolute text-4xl"
              style={{ 
                left: `calc(50% + ${Math.cos(i * 60 * Math.PI / 180) * 80}px)`,
                top: `calc(50% + ${Math.sin(i * 60 * Math.PI / 180) * 80}px)`
              }}
            >
              ⚡
            </motion.div>
          ))}
        </motion.div>
      );
    }
    
    if (itemType === 'hint') {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.2, 1.2, 0] }}
          transition={{ duration: 1.5, times: [0, 0.2, 0.7, 1] }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center"
        >
          <motion.div 
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: 2 }}
            className="text-8xl"
          >
            {icon || '🔍'}
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ delay: 0.3, duration: 1 }}
            className="text-blue-500 font-bold text-3xl drop-shadow-lg"
          >
            HINT!
          </motion.div>
        </motion.div>
      );
    }
    
    return null;
  };

  const StatusEffect = ({ type }) => {
      if (type === 'paralysis') return (
          <div className="absolute inset-0 pointer-events-none z-20">
              <motion.div 
                  animate={{ opacity: [0, 1, 0], scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.2, repeatDelay: 0.5 }}
                  className="absolute -top-4 right-0 text-4xl text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]"
              >⚡</motion.div>
              <motion.div 
                  animate={{ opacity: [0, 1, 0], scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.3, repeatDelay: 0.3 }}
                  className="absolute top-1/2 -left-4 text-4xl text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]"
              >⚡</motion.div>
          </div>
      );
      if (type === 'poison') return (
          <div className="absolute inset-0 pointer-events-none z-20">
              {[...Array(3)].map((_, i) => (
                  <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: [0, 1, 0], y: -40 }}
                      transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.5 }}
                      className="absolute bottom-0 left-1/2 text-2xl text-purple-500 font-bold"
                      style={{ marginLeft: (i - 1) * 20 }}
                  >☠️</motion.div>
              ))}
          </div>
      );
      return null;
  };

  const ImpactEffect = () => (
      <motion.div
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: [0.5, 2], opacity: [1, 0] }}
          transition={{ duration: 0.3 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none"
      >
          <div className="w-32 h-32 bg-white/50 rounded-full blur-xl" />
          <div className="absolute inset-0 flex items-center justify-center text-8xl">💥</div>
      </motion.div>
  );

  return (
    <div className={`relative w-full bg-gradient-to-b from-sky-200 to-emerald-100 rounded-xl overflow-hidden border-4 border-slate-700 shadow-2xl font-mono ${className || "h-[400px] md:h-[500px]"}`}>
      {/* Background Elements */}
      <div className="absolute bottom-0 w-full h-1/3 bg-emerald-300/50 skew-y-[-5deg] origin-bottom-right transform translate-y-10" />
      
      {/* Enemy Status (Bottom Right) */}
      <div className="absolute bottom-6 right-6 z-20 bg-white/90 border-2 border-slate-700 rounded-lg p-3 shadow-lg min-w-[200px]">
        <div className="flex justify-between items-baseline mb-1">
          <span className="font-bold text-slate-800 text-lg">{enemy.name}</span>
          <span className="text-xs text-slate-500">Lv.{enemy.level || 5}</span>
        </div>
        <div className="w-full h-4 bg-slate-200 rounded-full border border-slate-400 overflow-hidden">
          <motion.div 
            className="h-full bg-rose-500"
            initial={{ width: '100%' }}
            animate={{ width: `${(enemyHealth / enemyMaxHealth) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="text-right text-xs mt-1 text-slate-600 font-bold flex justify-end items-center gap-1">
          {enemyStatus.includes('paralysis') && <span title="Paralyzed" className="text-lg animate-pulse">⚡</span>}
          {enemyHealth}/{enemyMaxHealth} HP
        </div>
        {/* Enemy Stats */}
        {enemyStats && (
          <div className="mt-1 pt-1 border-t border-slate-200 grid grid-cols-3 gap-1 text-[9px]">
            <div className="text-center">
              <span className="text-red-500 font-bold">ATK</span>
              <div className="font-mono text-slate-600">{enemyStats.atk}</div>
            </div>
            <div className="text-center">
              <span className="text-blue-500 font-bold">DEF</span>
              <div className="font-mono text-slate-600">{enemyStats.def}</div>
            </div>
            <div className="text-center">
              <span className="text-green-500 font-bold">SPD</span>
              <div className="font-mono text-slate-600">{enemyStats.spd}</div>
            </div>
          </div>
        )}
      </div>

      {/* Enemy Sprite (Top Right) - Moved lower */}
      <div className="absolute top-12 md:top-10 right-14 z-10">
        <div className="relative">
            {enemyStatus.map(s => <StatusEffect key={s} type={s} />)}
            {battleState === 'enemyDamage' && <ImpactEffect />}

            <motion.img 
              src={enemy.image} 
              alt={enemy.name}
              style={{ imageRendering: 'pixelated' }}
              className="w-28 h-28 md:w-36 md:h-36 object-contain drop-shadow-xl relative z-10"
              animate={
                battleState === 'enemyAttack' ? { x: [-20, -180, 0], y: [0, 60, 0], rotate: [0, -15, 0], scale: [1, 1.3, 1] } :
                battleState === 'enemyDamage' ? { x: [0, 15, -15, 10, -10, 0], filter: ["brightness(1)", "brightness(5) hue-rotate(-50deg) saturate(2)", "brightness(1)"] } :
                battleState === 'enemyHeal' ? { y: [0, -15, 0], filter: ["brightness(1)", "brightness(1.5) sepia(1) hue-rotate(90deg)", "brightness(1)"] } :
                {}
              }
              transition={
                battleState === 'enemyAttack' ? { duration: 0.4 * speed, ease: "backInOut" } :
                battleState === 'enemyDamage' ? { duration: 0.4 * speed } :
                battleState === 'enemyHeal' ? { duration: 1.5 } :
                { duration: 0 }
              }
            />
        </div>
        {/* Platform Shadow */}
        <div className="w-36 h-10 bg-slate-900/20 rounded-[100%] absolute -bottom-2 left-1/2 -translate-x-1/2 blur-sm" />
      </div>

      {/* Player Sprite (Bottom Left) */}
      <div className="absolute bottom-8 left-14 z-10">
        <div className="relative">
            {playerStatus.map(s => <StatusEffect key={s} type={s} />)}
            {battleState === 'playerDamage' && <ImpactEffect />}

            <motion.img 
              src={player.image} 
              alt={player.name}
              className="w-28 h-28 md:w-36 md:h-36 object-contain drop-shadow-xl pixelated rendering-pixelated scale-x-[-1] relative z-10" // Flip player to face right
              animate={
                battleState === 'playerAttack' ? { x: [0, 200, 0], y: [0, -80, 0], rotate: [0, 15, 0], scale: [1, 1.4, 1] } :
                battleState === 'playerDamage' ? { x: [0, -15, 15, -10, 10, 0], filter: ["brightness(1)", "brightness(5) hue-rotate(-50deg) saturate(2)", "brightness(1)"] } :
                battleState === 'playerHeal' ? { y: [0, -15, 0], filter: ["brightness(1)", "brightness(1.5) sepia(1) hue-rotate(90deg)", "brightness(1)"] } :
                {}
              }
              style={{
                filter: playerAura !== 'none' ? `drop-shadow(0 0 15px ${playerAura})` : undefined
              }}
              transition={
                battleState === 'playerAttack' ? { duration: 0.4 * speed, ease: "backInOut" } :
                battleState === 'playerDamage' ? { duration: 0.4 * speed } :
                battleState === 'playerHeal' ? { duration: 1.5 } :
                { duration: 0 }
              }
            />
        </div>
        {/* Platform Shadow */}
        <div className="w-36 h-10 bg-slate-900/20 rounded-[100%] absolute -bottom-2 left-1/2 -translate-x-1/2 blur-sm" />
      </div>

      {/* Player Status (Top Left) */}
      <div className="absolute top-6 left-6 z-20 bg-white/90 border-2 border-slate-700 rounded-lg p-3 shadow-lg min-w-[220px]">
        <div className="flex justify-between items-baseline mb-1">
          <div className="flex items-center gap-2">
            {trainerImage && (
               <img src={trainerImage} alt="Trainer" className="w-8 h-8 rounded-full border border-slate-300 bg-slate-100" />
            )}
            <span className="font-bold text-slate-800 text-lg">{player.name}</span>
          </div>
          <span className="text-xs text-slate-500">Lv.{player.level || 1}</span>
        </div>
        <div className="w-full h-4 bg-slate-200 rounded-full border border-slate-400 overflow-hidden">
          <motion.div 
            className="h-full bg-emerald-500"
            initial={{ width: '100%' }}
            animate={{ width: `${(playerHealth / playerMaxHealth) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="text-right text-sm mt-1 text-slate-700 font-bold flex justify-end items-center gap-1">
          {playerStatus.includes('attack_boost') && <span title="Attack Up" className="text-lg animate-bounce">💪</span>}
          {playerHealth}/{playerMaxHealth} HP
        </div>
        {/* Player Stats */}
        {playerStats && (
          <div className="mt-1 pt-1 border-t border-slate-200 grid grid-cols-3 gap-1 text-[9px]">
            <div className="text-center">
              <span className="text-red-500 font-bold">ATK</span>
              <div className="font-mono text-slate-600">{playerStats.atk}</div>
            </div>
            <div className="text-center">
              <span className="text-blue-500 font-bold">DEF</span>
              <div className="font-mono text-slate-600">{playerStats.def}</div>
            </div>
            <div className="text-center">
              <span className="text-green-500 font-bold">SPD</span>
              <div className="font-mono text-slate-600">{playerStats.spd}</div>
            </div>
          </div>
        )}
      </div>
      
      {/* Attack Effects */}
      <AnimatePresence>
        {battleState === 'playerAttack' && (
          <motion.div 
            initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
            animate={{ scale: [0, 1.5, 2], opacity: [0, 1, 0] }}
            transition={{ duration: 0.4, times: [0, 0.5, 1] }}
            className="absolute top-16 right-24 z-30"
          >
            <div className="text-6xl filter drop-shadow-lg">💥</div>
          </motion.div>
        )}
        {battleState === 'enemyAttack' && (
          <motion.div 
            initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
            animate={{ scale: [0, 1.5, 2], opacity: [0, 1, 0] }}
            transition={{ duration: 0.4, times: [0, 0.5, 1] }}
            className="absolute bottom-16 left-24 z-30"
          >
            <div className="text-6xl filter drop-shadow-lg">💥</div>
          </motion.div>
        )}
        {battleState === 'playerHeal' && <HealEffect isPlayer={true} />}
        {battleState === 'enemyHeal' && <HealEffect isPlayer={false} />}
        {itemAnimation && <ItemUseEffect itemType={itemAnimation.type} icon={itemAnimation.icon} />}
      </AnimatePresence>

      {/* Action Text - Pixel Style Dialog */}
      <AnimatePresence>
        {actionText && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="absolute inset-0 flex items-center justify-center z-50"
          >
            <div className="relative">
              {/* Pixel border frame */}
              <div className="bg-white border-4 border-slate-800 rounded-lg p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] min-w-[280px] max-w-[400px]">
                {/* Inner border for pixel effect */}
                <div className="absolute inset-1 border-2 border-slate-300 rounded pointer-events-none" />
                
                {/* Corner decorations */}
                <div className="absolute -top-1 -left-1 w-3 h-3 bg-slate-800" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-slate-800" />
                <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-slate-800" />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-slate-800" />
                
                {/* Text content */}
                <p className="text-slate-800 font-bold text-sm md:text-base text-center whitespace-pre-line leading-relaxed font-mono">
                  {actionText}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>
  );
}