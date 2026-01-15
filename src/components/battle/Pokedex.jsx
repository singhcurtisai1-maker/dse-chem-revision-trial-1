import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AVATARS, ITEMS, ACTIVE_ABILITIES } from './GameConstants';
import { Lock, Info, Sparkles, Brain, ArrowUp, Heart, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { canEvolve, getEvolution, getEvolveLevel, getRequiredItem, getSpecialEvolutions, EVOLVED_POKEMON, EVOLUTION_ITEMS, getFriendshipEvolutions, canEvolveByFriendship, getTimeOfDay } from './EvolutionData';

const POKEMON_MAX_LEVEL = 50;

// Calculate stats at a given level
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

export default function Pokedex({ unlockedAvatars = [], pokemonProgress = {}, onEvolve, inventory = {}, pokemonFriendship = {} }) {
  // Helper to get proper Pokemon data (with improved stats for evolved forms)
  const getPokemonData = (pokemon) => {
    // Evolved Pokemon already have improved base stats in EVOLVED_POKEMON
    if (EVOLVED_POKEMON[pokemon.id]) {
      return {
        ...pokemon,
        stats: EVOLVED_POKEMON[pokemon.id].stats || pokemon.stats
      };
    }
    return pokemon;
  };
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Combine base AVATARS with ALL evolved Pokemon (show locked ones too)
  const allPokemon = React.useMemo(() => {
    const basePokemon = [...AVATARS];
    
    // Add ALL evolved Pokemon to the list (they'll show as locked if not unlocked)
    Object.values(EVOLVED_POKEMON).forEach(evo => {
      if (!AVATARS.find(a => a.id === evo.id)) {
        basePokemon.push(evo);
      }
    });
    
    return basePokemon;
  }, []);

  const handleAiAnalyze = async () => {
      setAiLoading(true);
      try {
          // Mock AI Analysis
          await new Promise(r => setTimeout(r, 1500));

          const unlockedCount = unlockedAvatars.length;
          const totalPokemon = AVATARS.length + Object.keys(EVOLVED_POKEMON).length;
          const highestLevel = Object.values(pokemonProgress).reduce((max, p) => Math.max(max, p.level), 1);
          
          const suggestions = [
              {
                  title: "Collection Status",
                  content: `You have collected ${unlockedCount} out of ${totalPokemon} Pokemon. Great progress!`
              },
              {
                  title: "Training Goal",
                  content: `Your strongest Pokemon is Level ${highestLevel}. Try to get a team of 3 to Level ${highestLevel + 2} for the next gym.`
              },
              {
                  title: "Type Coverage",
                  content: "Consider catching a Grass type to handle Water enemies efficiently."
              }
          ];
          setAiSuggestion(suggestions);
      } catch(e) {
          console.error(e);
      } finally {
          setAiLoading(false);
      }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full overflow-hidden">
      {/* List */}
      <Card className="md:col-span-2 bg-white border-4 border-slate-800 flex flex-col shadow-xl overflow-hidden">
        <CardHeader className="bg-red-600 text-white border-b-4 border-slate-800 py-3 shrink-0 flex flex-row justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-400 border-2 border-white animate-pulse" />
            Pokédex
          </CardTitle>
          <Button 
            size="sm" 
            variant="secondary" 
            className="h-7 text-xs bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-sm"
            onClick={handleAiAnalyze}
            disabled={aiLoading}
          >
            {aiLoading ? "Analyzing..." : <><Sparkles className="w-3 h-3 mr-1"/> AI Coach</>}
          </Button>
        </CardHeader>
        <CardContent className="p-4 flex-1 overflow-hidden flex flex-col">
           {aiSuggestion && (
                 <div className="mb-4 bg-purple-50 border border-purple-200 rounded-lg p-3 animate-in slide-in-from-top-5 shrink-0">
                     <h4 className="text-purple-800 font-bold text-xs mb-2 flex items-center gap-1"><Brain className="w-3 h-3"/> AI Analysis</h4>
                     <div className="space-y-2">
                         {aiSuggestion.map((s, i) => (
                             <div key={i}>
                                 <div className="text-[10px] font-bold text-slate-700">{s.title}</div>
                                 <div className="text-[10px] text-slate-600">{s.content}</div>
                             </div>
                         ))}
                     </div>
                 </div>
             )}

          <div className="flex-1 overflow-y-auto pr-2" style={{ maxHeight: 'calc(100% - 20px)' }}>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 pb-4">
              {allPokemon.map((avatar, index) => {
                const isUnlocked = unlockedAvatars?.includes(avatar.id) || false;
                const progress = pokemonProgress?.[avatar.id] || { level: 1, xp: 0 };
                const isEvolved = EVOLVED_POKEMON[avatar.id] !== undefined;
                return (
                  <motion.button
                    key={avatar.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedPokemon(avatar)}
                    className={`aspect-square rounded-lg border-2 p-2 flex flex-col items-center justify-center relative transition-colors ${
                      selectedPokemon?.id === avatar.id ? 'bg-blue-100 border-blue-500 ring-2 ring-blue-400' : 
                      isEvolved && isUnlocked ? 'bg-purple-50 border-purple-300 hover:border-purple-400' :
                      'bg-slate-100 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {isUnlocked ? (
                      <>
                      <img 
                        src={avatar.img} 
                        alt={avatar.name} 
                        className="w-full h-full object-contain pixelated"
                      />
                      <div className={`absolute bottom-1 right-1 text-[9px] font-bold px-1 rounded ${progress.level >= POKEMON_MAX_LEVEL ? 'bg-yellow-500 text-black' : 'bg-slate-800 text-white'}`}>
                        {progress.level >= POKEMON_MAX_LEVEL ? 'MAX' : `Lv.${progress.level}`}
                      </div>
                      {isEvolved && (
                        <div className="absolute top-1 right-1 text-[8px] font-bold bg-purple-500 text-white px-1 rounded">EVO</div>
                      )}
                      </>
                    ) : (
                      <div className="text-slate-300">
                        <Lock className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute top-1 left-1 text-[10px] font-mono text-slate-400">
                      #{index + 1}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details */}
      <Card className="bg-slate-800 text-white border-4 border-slate-600 shadow-xl overflow-hidden flex flex-col">
        <CardContent className="p-4 flex-1 flex flex-col items-center text-center overflow-y-auto">
          {selectedPokemon ? (
            <>
              <div className="w-full aspect-square bg-slate-700 rounded-lg border-4 border-slate-600 mb-4 p-4 flex items-center justify-center relative overflow-hidden shrink-0">
                {unlockedAvatars.includes(selectedPokemon.id) ? (
                   <motion.img 
                     initial={{ scale: 0, rotate: -180 }}
                     animate={{ scale: 1, rotate: 0 }}
                     src={selectedPokemon.img} 
                     className="w-full h-full object-contain pixelated"
                   />
                ) : (
                   <Lock className="w-16 h-16 text-slate-500" />
                )}
              </div>
              
              <h2 className="text-xl font-bold mb-1">{selectedPokemon.name}</h2>
              <div className="text-slate-400 text-xs font-mono mb-4">
                {selectedPokemon.type} Type
              </div>

              {unlockedAvatars?.includes(selectedPokemon.id) ? (
                    <div className="w-full space-y-3 text-left bg-slate-700/50 p-3 rounded-lg text-sm">
                       <div className="flex justify-between items-center border-b border-slate-600 pb-2 mb-2">
                          <span className="text-xs text-slate-400 font-bold uppercase">Current Level</span>
                          <span className={`text-lg font-black ${(pokemonProgress?.[selectedPokemon.id]?.level || 1) >= POKEMON_MAX_LEVEL ? 'text-yellow-300' : 'text-yellow-400'}`}>
                            {(pokemonProgress?.[selectedPokemon.id]?.level || 1) >= POKEMON_MAX_LEVEL ? 'MAX' : (pokemonProgress?.[selectedPokemon.id]?.level || 1)}
                          </span>
                       </div>

                      {/* Show note for evolved Pokemon */}
                      {EVOLVED_POKEMON[selectedPokemon.id] && (
                        <div className="bg-purple-600/30 p-2 rounded text-xs text-purple-200 mb-2">
                          ⬆️ Evolved form - starts at Lv.1 with improved base stats!
                        </div>
                      )}

                      <div>
                        <span className="text-slate-400 text-xs uppercase block">Passive Ability</span>
                        <span className="font-bold text-yellow-400">{selectedPokemon.ability?.name}</span>
                        <p className="text-xs text-slate-300">{selectedPokemon.ability?.desc}</p>
                      </div>
                      
                      {/* Active Ability */}
                      {selectedPokemon.activeAbility && ACTIVE_ABILITIES[selectedPokemon.activeAbility] && (
                        <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 p-2 rounded border border-purple-500/30">
                          <span className="text-slate-400 text-xs uppercase block">Active Ability (1/Battle)</span>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-lg">{ACTIVE_ABILITIES[selectedPokemon.activeAbility].icon}</span>
                            <div>
                              <span className="font-bold text-purple-300">{ACTIVE_ABILITIES[selectedPokemon.activeAbility].name}</span>
                              <p className="text-xs text-slate-300">{ACTIVE_ABILITIES[selectedPokemon.activeAbility].description}</p>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Friendship Level */}
                      {pokemonFriendship[selectedPokemon.id] !== undefined && (
                        <div className="bg-pink-900/30 p-2 rounded border border-pink-500/30">
                          <span className="text-slate-400 text-xs uppercase block flex items-center gap-1">
                            <Heart className="w-3 h-3 text-pink-400" /> Friendship
                          </span>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-pink-400 to-pink-600 transition-all"
                                style={{ width: `${Math.min(100, (pokemonFriendship[selectedPokemon.id] / 255) * 100)}%` }}
                              />
                            </div>
                            <span className="text-pink-300 text-xs font-bold">{pokemonFriendship[selectedPokemon.id]}/255</span>
                          </div>
                          {pokemonFriendship[selectedPokemon.id] >= 220 && (
                            <p className="text-xs text-pink-300 mt-1">💕 Max friendship reached!</p>
                          )}
                        </div>
                      )}
                      {(() => {
                        const pokemonLevel = pokemonProgress?.[selectedPokemon.id]?.level || 1;
                        const baseStats = getPokemonData(selectedPokemon).stats;
                        const currentStats = getStatsAtLevel(baseStats, pokemonLevel);
                        return (
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-600">
                            <div>
                              <span className="text-slate-400 text-xs">HP</span>
                              <div className="font-mono">{currentStats.hp} <span className="text-[9px] text-slate-500">(base: {baseStats?.hp || 20})</span></div>
                            </div>
                            <div>
                              <span className="text-slate-400 text-xs">ATK</span>
                              <div className="font-mono">{currentStats.atk} <span className="text-[9px] text-slate-500">(base: {baseStats?.atk || 5})</span></div>
                            </div>
                            <div>
                              <span className="text-slate-400 text-xs">DEF</span>
                              <div className="font-mono">{currentStats.def} <span className="text-[9px] text-slate-500">(base: {baseStats?.def || 5})</span></div>
                            </div>
                            <div>
                              <span className="text-slate-400 text-xs">SPD</span>
                              <div className="font-mono">{currentStats.spd} <span className="text-[9px] text-slate-500">(base: {baseStats?.spd || 5})</span></div>
                            </div>
                          </div>
                        );
                      })()}
                  
                  {/* Evolution Buttons */}
                  <div className="pt-3 border-t border-slate-600 space-y-2">
                    {/* Evolution Section */}
                    {(() => {
                      const currentLevel = pokemonProgress[selectedPokemon.id]?.level || 1;
                      const friendship = pokemonFriendship[selectedPokemon.id] || 0;
                      const evolveLevel = getEvolveLevel(selectedPokemon.id);
                      const requiredItem = getRequiredItem(selectedPokemon.id);
                      const specialEvos = getSpecialEvolutions(selectedPokemon.id);
                      const friendshipEvos = getFriendshipEvolutions(selectedPokemon.id);
                      const canEvolveNow = canEvolve(selectedPokemon.id, currentLevel, inventory, friendship);
                      const canFriendshipEvolve = canEvolveByFriendship(selectedPokemon.id, friendship);
                      const timeOfDay = getTimeOfDay();
                      
                      if (!evolveLevel && !friendshipEvos) return null;
                      
                      // Show friendship evolution options
                      if (friendshipEvos && friendship >= 220) {
                        const availableFriendshipEvos = [];
                        if (timeOfDay === 'day' && friendshipEvos.day && !unlockedAvatars?.includes(friendshipEvos.day)) {
                          availableFriendshipEvos.push({ id: friendshipEvos.day, method: 'day', label: 'Evolve (Day)' });
                        }
                        if (timeOfDay === 'night' && friendshipEvos.night && !unlockedAvatars?.includes(friendshipEvos.night)) {
                          availableFriendshipEvos.push({ id: friendshipEvos.night, method: 'night', label: 'Evolve (Night)' });
                        }
                        if (friendshipEvos.fairy && !unlockedAvatars?.includes(friendshipEvos.fairy)) {
                          availableFriendshipEvos.push({ id: friendshipEvos.fairy, method: 'fairy', label: 'Evolve (Fairy Move)' });
                        }
                        
                        if (availableFriendshipEvos.length > 0) {
                          return (
                            <div className="space-y-1">
                              <div className="text-xs text-center text-pink-400 flex items-center justify-center gap-1">
                                <Heart className="w-3 h-3" /> Friendship evolution available!
                              </div>
                              {availableFriendshipEvos.map(evo => (
                                <Button 
                                  key={evo.id}
                                  onClick={() => onEvolve(selectedPokemon, null, evo.method)}
                                  className="w-full bg-pink-500 hover:bg-pink-600 text-white text-xs"
                                  size="sm"
                                >
                                  <Heart className="w-3 h-3 mr-1" /> 
                                  {evo.label} → {EVOLVED_POKEMON[evo.id]?.name?.split(' ')[0] || evo.id}
                                </Button>
                              ))}
                            </div>
                          );
                        }
                      }
                      
                      // Show friendship requirement if not met
                      if (friendshipEvos && friendship < 220) {
                        return (
                          <div className="text-xs text-center bg-pink-900/30 p-2 rounded border border-pink-500/30">
                            <Heart className="w-4 h-4 inline text-pink-400 mr-1" />
                            Evolves with high friendship ({friendship}/220)
                            <div className="text-pink-300 mt-1">
                              {friendshipEvos.day && `Day: ${EVOLVED_POKEMON[friendshipEvos.day]?.name?.split(' ')[0] || friendshipEvos.day}`}
                              {friendshipEvos.day && friendshipEvos.night && ' | '}
                              {friendshipEvos.night && `Night: ${EVOLVED_POKEMON[friendshipEvos.night]?.name?.split(' ')[0] || friendshipEvos.night}`}
                            </div>
                          </div>
                        );
                      }
                      
                      // Check if evolved form is already unlocked
                      const evolvedId = getEvolution(selectedPokemon.id, requiredItem);
                      const alreadyEvolved = evolvedId && unlockedAvatars?.includes(evolvedId);
                      
                      // For special evolutions, check if ALL evolved forms are unlocked
                      let allSpecialEvosUnlocked = false;
                      let unlockedSpecialEvos = [];
                      if (specialEvos) {
                        unlockedSpecialEvos = Object.entries(specialEvos).filter(([_, evoId]) => 
                          unlockedAvatars?.includes(evoId)
                        );
                        allSpecialEvosUnlocked = unlockedSpecialEvos.length === Object.keys(specialEvos).length;
                      }
                      
                      // If already evolved (regular evolution)
                      if (alreadyEvolved && !specialEvos) {
                        return (
                          <div className="text-xs text-center text-green-400 bg-green-900/30 p-2 rounded border border-green-500/30">
                            ✓ Already evolved to {EVOLVED_POKEMON[evolvedId]?.name?.split(' ')[0] || evolvedId}
                          </div>
                        );
                      }
                      
                      // Not high enough level
                      if (currentLevel < evolveLevel) {
                        return (
                          <div className="text-xs text-center text-slate-400 bg-slate-700 p-2 rounded">
                            Evolves at Lv.{evolveLevel}
                            {requiredItem && !Array.isArray(requiredItem) && (
                              <span className="block text-yellow-400 mt-1">
                                Requires: {ITEMS[requiredItem]?.icon} {ITEMS[requiredItem]?.name}
                              </span>
                            )}
                            {specialEvos && (
                              <span className="block text-purple-400 mt-1">
                                Multiple evolutions available!
                              </span>
                            )}
                          </div>
                        );
                      }
                      
                      // High enough level - check items
                      if (specialEvos) {
                        // Show already unlocked evolutions
                        if (unlockedSpecialEvos.length > 0) {
                          const unlockedNames = unlockedSpecialEvos.map(([_, evoId]) => 
                            EVOLVED_POKEMON[evoId]?.name?.split(' ')[0] || evoId
                          ).join(', ');
                          
                          // If all are unlocked
                          if (allSpecialEvosUnlocked) {
                            return (
                              <div className="text-xs text-center text-green-400 bg-green-900/30 p-2 rounded border border-green-500/30">
                                ✓ All evolutions unlocked: {unlockedNames}
                              </div>
                            );
                          }
                        }
                        
                        // Filter out already unlocked evolutions
                        const remainingEvos = Object.entries(specialEvos).filter(([_, evoId]) => 
                          !unlockedAvatars?.includes(evoId)
                        );
                        
                        // Special evolutions (like Eevee) - only show unevolved forms
                        const availableEvos = remainingEvos.filter(([itemId]) => 
                          inventory[itemId] && inventory[itemId] > 0
                        );
                        
                        if (availableEvos.length === 0 && remainingEvos.length > 0) {
                          return (
                            <div className="text-xs text-center bg-slate-700 p-2 rounded">
                              {unlockedSpecialEvos.length > 0 && (
                                <div className="text-green-400 mb-1">
                                  ✓ Unlocked: {unlockedSpecialEvos.map(([_, evoId]) => 
                                    EVOLVED_POKEMON[evoId]?.name?.split(' ')[0]
                                  ).join(', ')}
                                </div>
                              )}
                              <div className="text-yellow-400">
                                More evolutions available! Need:
                              </div>
                              <div className="flex flex-wrap gap-1 justify-center mt-1">
                                {remainingEvos.map(([itemId]) => (
                                  <span key={itemId} className="bg-slate-600 px-1 rounded">
                                    {ITEMS[itemId]?.icon} {ITEMS[itemId]?.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        
                        if (availableEvos.length > 0) {
                          return (
                            <div className="space-y-1">
                              {unlockedSpecialEvos.length > 0 && (
                                <div className="text-xs text-center text-green-400">
                                  ✓ Unlocked: {unlockedSpecialEvos.map(([_, evoId]) => 
                                    EVOLVED_POKEMON[evoId]?.name?.split(' ')[0]
                                  ).join(', ')}
                                </div>
                              )}
                              <div className="text-xs text-center text-green-400">Choose evolution:</div>
                              {availableEvos.map(([itemId, evoId]) => (
                                <Button 
                                  key={itemId}
                                  onClick={() => onEvolve(selectedPokemon, itemId)}
                                  className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs"
                                  size="sm"
                                >
                                  <ArrowUp className="w-3 h-3 mr-1" /> 
                                  {ITEMS[itemId]?.icon} → {EVOLVED_POKEMON[evoId]?.name?.split(' ')[0] || evoId}
                                </Button>
                              ))}
                            </div>
                          );
                        }
                        
                        return null;
                      }
                      
                      // Regular evolution
                      if (requiredItem && !Array.isArray(requiredItem)) {
                        const hasItem = inventory[requiredItem] && inventory[requiredItem] > 0;
                        if (!hasItem) {
                          return (
                            <div className="text-xs text-center text-yellow-400 bg-slate-700 p-2 rounded">
                              Ready to evolve! Need: {ITEMS[requiredItem]?.icon} {ITEMS[requiredItem]?.name}
                            </div>
                          );
                        }
                      }
                      
                      // Can evolve!
                      if (canEvolveNow && onEvolve) {
                        return (
                          <Button 
                            onClick={() => onEvolve(selectedPokemon, requiredItem)}
                            className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs animate-pulse"
                            size="sm"
                          >
                            <ArrowUp className="w-3 h-3 mr-1" /> 
                            Evolve! {requiredItem && ITEMS[requiredItem] && `(Use ${ITEMS[requiredItem]?.icon})`}
                          </Button>
                        );
                      }
                      
                      return null;
                    })()}
                  </div>
                </div>
              ) : (
                <div className="mt-auto mb-auto text-slate-400 italic flex flex-col items-center gap-2">
                  <Info />
                  <p>Unlock requirement:</p>
                  <p className="font-bold text-yellow-500">{selectedPokemon.unlockReq}</p>

                  {/* Show base stats preview for locked Pokemon */}
                  <div className="w-full mt-4 p-3 bg-slate-700/30 rounded-lg">
                    <div className="text-xs text-slate-500 mb-2 text-center">Base Stats Preview</div>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div>
                        <span className="text-slate-500 text-xs">HP</span>
                        <div className="font-mono text-slate-400">{getPokemonData(selectedPokemon).stats?.hp || '?'}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-xs">ATK</span>
                        <div className="font-mono text-slate-400">{getPokemonData(selectedPokemon).stats?.atk || '?'}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-xs">DEF</span>
                        <div className="font-mono text-slate-400">{getPokemonData(selectedPokemon).stats?.def || '?'}</div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-xs">SPD</span>
                        <div className="font-mono text-slate-400">{getPokemonData(selectedPokemon).stats?.spd || '?'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 italic">
              Select a Pokémon to view details
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}