import React from 'react';
import { motion } from 'framer-motion';

export default function PokemonCatchAnimation({ 
  catchState, 
  pokemonImage, 
  pokemonName,
  onCatchAttempt 
}) {
  if (catchState === 'idle') {
    return null;
  }

  if (catchState === 'throwing') {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90">
        <div className="relative flex flex-col items-center">
          {/* Pokemon being caught - shrinks into ball */}
          <motion.div
            initial={{ scale: 1, opacity: 1, y: 0 }}
            animate={{ 
              scale: [1, 1.2, 0.3, 0],
              opacity: [1, 1, 0.8, 0],
              y: [0, -20, 50, 80]
            }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute -top-20"
          >
            <img 
              src={pokemonImage} 
              className="w-40 h-40 pixelated" 
              alt={pokemonName}
            />
          </motion.div>

          {/* Pokeball */}
          <motion.img 
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png"
            className="w-24 h-24"
            initial={{ y: 300, x: -150, scale: 0.5, rotate: -360 }}
            animate={{ 
              y: [300, -50, 0, 0, 0, 0, 0],
              x: [-150, 0, 0, 0, 0, 0, 0],
              scale: [0.5, 1.2, 1, 1.1, 1, 1.1, 1],
              rotate: [-360, 0, 0, -15, 15, -15, 0]
            }}
            transition={{ 
              duration: 4, 
              times: [0, 0.15, 0.25, 0.45, 0.6, 0.75, 1],
              ease: "easeOut"
            }}
          />

          {/* Ground shadow */}
          <div className="w-24 h-6 bg-black/30 rounded-[100%] blur-sm mt-2" />

          {/* Catching text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 text-center"
          >
            <div className="text-white font-bold text-2xl animate-pulse">
              Catching...
            </div>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 3.5, delay: 0.5 }}
              className="h-1 bg-red-500 mt-3 rounded-full w-48"
            />
          </motion.div>
        </div>
      </div>
    );
  }

  if (catchState === 'caught') {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-b from-yellow-400/30 to-green-500/30">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.4 }}
          className="bg-white p-8 rounded-2xl shadow-2xl border-4 border-yellow-400 text-center"
        >
          <div className="text-5xl mb-3">🎊</div>
          <h2 className="text-3xl font-black text-yellow-600 mb-3">
            GOTCHA!
          </h2>
          <img 
            src={pokemonImage} 
            className="w-28 h-28 mx-auto pixelated mb-3"
            alt={pokemonName}
          />
          <p className="text-lg font-bold text-slate-700">
            {pokemonName} was caught!
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Added to your collection!
          </p>
        </motion.div>
      </div>
    );
  }

  if (catchState === 'escaped') {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-800 p-8 rounded-2xl shadow-2xl border-4 border-slate-600 text-center"
        >
          <div className="text-5xl mb-3">💨</div>
          <h2 className="text-2xl font-black text-slate-300 mb-3">
            Oh no!
          </h2>
          <img 
            src={pokemonImage} 
            className="w-24 h-24 mx-auto pixelated opacity-50 mb-3"
            alt={pokemonName}
          />
          <p className="text-lg font-bold text-slate-400">
            {pokemonName} escaped!
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Better luck next time...
          </p>
        </motion.div>
      </div>
    );
  }

  return null;
}