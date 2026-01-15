import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Lock, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from 'framer-motion';
import { EVOLVED_POKEMON } from './EvolutionData';

// Helper to find avatar by ID (checks both AVATARS and EVOLVED_POKEMON)
const findAvatarById = (id, avatars) => {
    if (!id) return avatars[0];
    
    const baseAvatar = avatars.find(a => a.id === id);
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
    
    return avatars[0]; // Default to first avatar
};

export default function PartnerSelection({ 
    player, 
    setPlayer, 
    avatars, 
    isAvatarUnlocked, 
    onBack, 
    getXpForNextLevel, 
    getStatsAtLevel 
}) {
    const [selectedId, setSelectedId] = useState(player.avatar?.id || 'pikachu');
    const selectedAvatar = findAvatarById(selectedId, avatars);
    
    const handleConfirm = () => {
        setPlayer(prev => ({ ...prev, avatar: selectedAvatar }));
        // Save selected avatar to localStorage
        localStorage.setItem('chembattle_player_avatar', selectedId);
        onBack();
    };

    // Get progress for selected
    const progress = player.pokemonProgress?.[selectedId] || { level: 1, xp: 0 };
    const pokemonLevel = progress.level || 1;
    const currentStats = getStatsAtLevel ? getStatsAtLevel(selectedAvatar.stats, pokemonLevel) : selectedAvatar.stats;
    const isUnlocked = isAvatarUnlocked(selectedAvatar);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full overflow-hidden">
            {/* Left: Pokemon Grid */}
            <Card className="md:col-span-2 bg-white border-4 border-slate-800 flex flex-col shadow-xl overflow-hidden">
                <CardHeader className="bg-red-600 text-white border-b-4 border-slate-800 py-3 shrink-0 flex flex-row justify-between items-center">
                    <CardTitle className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-400 border-2 border-white animate-pulse" />
                        Choose Your Partner
                    </CardTitle>
                    <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-white/80 hover:text-white hover:bg-white/20"
                        onClick={onBack}
                    >
                        ← Back
                    </Button>
                </CardHeader>
                <CardContent className="p-4 flex-1 overflow-hidden flex flex-col">
                    <div className="flex-1 overflow-y-auto pr-2" style={{ maxHeight: 'calc(100% - 20px)' }}>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 pb-4">
                            {/* Base avatars */}
                            {avatars.map((avatar, index) => {
                                const unlocked = isAvatarUnlocked(avatar);
                                const pProgress = player.pokemonProgress?.[avatar.id] || { level: 1, xp: 0 };
                                return (
                                    <motion.button
                                        key={avatar.id}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setSelectedId(avatar.id)}
                                        className={`aspect-square rounded-lg border-2 p-2 flex flex-col items-center justify-center relative transition-colors ${
                                            selectedId === avatar.id ? 'bg-blue-100 border-blue-500 ring-2 ring-blue-400' : 'bg-slate-100 border-slate-300 hover:border-slate-400'
                                        }`}
                                    >
                                        {unlocked ? (
                                            <>
                                                <img 
                                                    src={avatar.img} 
                                                    alt={avatar.name} 
                                                    className="w-full h-full object-contain pixelated"
                                                />
                                                <div className="absolute bottom-1 right-1 text-[9px] font-bold bg-slate-800 text-white px-1 rounded">Lv.{pProgress.level}</div>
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
                            {/* Evolved Pokemon that player has unlocked */}
                            {(player.unlockedAvatars || [])
                                .filter(id => EVOLVED_POKEMON[id])
                                .map((evolvedId, index) => {
                                    const evolvedData = EVOLVED_POKEMON[evolvedId];
                                    const pProgress = player.pokemonProgress?.[evolvedId] || { level: 1, xp: 0 };
                                    return (
                                        <motion.button
                                            key={evolvedId}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setSelectedId(evolvedId)}
                                            className={`aspect-square rounded-lg border-2 p-2 flex flex-col items-center justify-center relative transition-colors ${
                                                selectedId === evolvedId ? 'bg-purple-100 border-purple-500 ring-2 ring-purple-400' : 'bg-purple-50 border-purple-200 hover:border-purple-400'
                                            }`}
                                        >
                                            <img 
                                                src={evolvedData.img} 
                                                alt={evolvedData.name} 
                                                className="w-full h-full object-contain pixelated"
                                            />
                                            <div className="absolute bottom-1 right-1 text-[9px] font-bold bg-purple-800 text-white px-1 rounded">Lv.{pProgress.level}</div>
                                            <div className="absolute top-1 left-1 text-[10px] font-mono text-purple-400">
                                                ★
                                            </div>
                                        </motion.button>
                                    );
                                })}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Right: Details Panel */}
            <Card className="bg-slate-800 text-white border-4 border-slate-600 shadow-xl overflow-hidden flex flex-col">
                <CardContent className="p-4 flex-1 flex flex-col items-center text-center overflow-y-auto">
                    {selectedAvatar && (
                        <>
                            <div className="w-full aspect-square bg-slate-700 rounded-lg border-4 border-slate-600 mb-4 p-4 flex items-center justify-center relative overflow-hidden shrink-0">
                                {isUnlocked ? (
                                    <motion.img 
                                        initial={{ scale: 0, rotate: -180 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        key={selectedId}
                                        src={selectedAvatar.img} 
                                        className="w-full h-full object-contain pixelated"
                                    />
                                ) : (
                                    <Lock className="w-16 h-16 text-slate-500" />
                                )}
                            </div>
                            
                            <h2 className="text-xl font-bold mb-1">{selectedAvatar.name}</h2>
                            <div className="text-slate-400 text-xs font-mono mb-4">
                                {selectedAvatar.type} Type
                            </div>

                            {isUnlocked ? (
                                <div className="w-full space-y-3 text-left bg-slate-700/50 p-3 rounded-lg text-sm">
                                    <div className="flex justify-between items-center border-b border-slate-600 pb-2 mb-2">
                                        <span className="text-xs text-slate-400 font-bold uppercase">Current Level</span>
                                        <span className="text-lg font-black text-yellow-400">{progress.level}</span>
                                    </div>

                                    <div>
                                        <span className="text-slate-400 text-xs uppercase block">Ability</span>
                                        <span className="font-bold text-yellow-400">{selectedAvatar.ability?.name}</span>
                                        <p className="text-xs text-slate-300">{selectedAvatar.ability?.desc}</p>
                                    </div>
                                    <div className="space-y-2 pt-2 border-t border-slate-600">
                                        <div>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-slate-400">HP</span>
                                                <span className="font-mono text-white">{currentStats?.hp}</span>
                                            </div>
                                            <div className="h-2 bg-slate-600 rounded-full overflow-hidden">
                                                <div className="h-full bg-green-500 rounded-full" style={{ width: `${Math.min(100, (currentStats?.hp / 100) * 100)}%` }} />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-slate-400">ATK</span>
                                                <span className="font-mono text-white">{currentStats?.atk}</span>
                                            </div>
                                            <div className="h-2 bg-slate-600 rounded-full overflow-hidden">
                                                <div className="h-full bg-red-500 rounded-full" style={{ width: `${Math.min(100, (currentStats?.atk / 20) * 100)}%` }} />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-slate-400">DEF</span>
                                                <span className="font-mono text-white">{currentStats?.def}</span>
                                            </div>
                                            <div className="h-2 bg-slate-600 rounded-full overflow-hidden">
                                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, (currentStats?.def / 20) * 100)}%` }} />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-slate-400">SPD</span>
                                                <span className="font-mono text-white">{currentStats?.spd}</span>
                                            </div>
                                            <div className="h-2 bg-slate-600 rounded-full overflow-hidden">
                                                <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${Math.min(100, (currentStats?.spd / 20) * 100)}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Select Button */}
                                    <div className="pt-3 border-t border-slate-600">
                                        <Button 
                                            onClick={handleConfirm}
                                            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold"
                                        >
                                            I Choose You!
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-auto mb-auto text-slate-400 italic flex flex-col items-center gap-2">
                                    <Info />
                                    <p>Unlock requirement:</p>
                                    <p className="font-bold text-yellow-500">{selectedAvatar.unlockReq}</p>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}