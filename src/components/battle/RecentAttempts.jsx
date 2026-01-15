import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from 'date-fns';
import { Trophy, Skull, Sparkles } from 'lucide-react';
import { AVATARS } from './GameConstants';
import { EVOLVED_POKEMON } from './EvolutionData';

export default function RecentAttempts({ attempts = [] }) {
    const recentTen = attempts.slice(0, 10);

    if (recentTen.length === 0) {
        return (
            <Card className="bg-white border-2 border-slate-200 h-full">
                <CardHeader className="py-2 px-3">
                    <CardTitle className="text-xs text-slate-700 font-mono uppercase font-bold">Recent Battles</CardTitle>
                </CardHeader>
                <CardContent className="p-3">
                    <div className="text-center text-slate-500 text-xs py-4">
                        No battles yet. Start your first challenge!
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="bg-white border-2 border-slate-200 h-full flex flex-col overflow-hidden">
            <CardHeader className="py-2 px-3 flex-shrink-0">
                <CardTitle className="text-xs text-slate-700 font-mono uppercase flex items-center gap-1 font-bold">
                    <Sparkles className="w-3 h-3 text-yellow-500" /> Recent Battles
                </CardTitle>
            </CardHeader>
            <CardContent className="p-2 space-y-1 flex-1 overflow-y-auto">
                {recentTen.map((attempt, idx) => {
                    const isWin = attempt.outcome === 'Win';
                    // Try to find the avatar used (stored in attempt or default to pikachu)
                    const avatarId = attempt.avatarUsed || 'pikachu';
                    let avatar = AVATARS.find(a => a.id === avatarId);
                    // Check evolved Pokemon if not found in base avatars
                    if (!avatar && EVOLVED_POKEMON[avatarId]) {
                        avatar = EVOLVED_POKEMON[avatarId];
                    }
                    if (!avatar) avatar = AVATARS[0];
                    
                    return (
                        <div 
                            key={attempt.id || idx}
                            className={`flex items-center gap-1.5 p-1.5 rounded-lg border ${
                                isWin 
                                    ? 'bg-green-50 border-green-200' 
                                    : 'bg-red-50 border-red-200'
                            }`}
                        >
                            {/* Pokemon Avatar */}
                            <div className="w-7 h-7 bg-slate-100 rounded p-0.5 flex-shrink-0">
                                <img 
                                    src={avatar.img} 
                                    alt={avatar.name}
                                    className="w-full h-full object-contain pixelated"
                                />
                            </div>
                            
                            {/* Details */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1">
                                    {isWin ? (
                                        <Trophy className="w-2.5 h-2.5 text-yellow-500" />
                                    ) : (
                                        <Skull className="w-2.5 h-2.5 text-red-500" />
                                    )}
                                    <span className={`text-[10px] font-bold truncate ${isWin ? 'text-green-600' : 'text-red-600'}`}>
                                        {isWin ? 'WIN' : 'LOSS'}
                                    </span>
                                </div>
                                <div className="text-[9px] text-slate-500 truncate">
                                    {attempt.unitChosen?.split(' - ')[0] || 'Unknown'}
                                </div>
                            </div>

                            {/* XP */}
                            <div className="text-right flex-shrink-0">
                                <div className="text-[10px] font-bold text-yellow-600">
                                    +{attempt.xpGained || 0} XP
                                </div>
                                <div className="text-[8px] text-slate-400">
                                    {attempt.created_date 
                                        ? format(new Date(new Date(attempt.created_date).getTime() + 8 * 60 * 60 * 1000), 'MM/dd') 
                                        : '-'
                                    }
                                </div>
                            </div>
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}