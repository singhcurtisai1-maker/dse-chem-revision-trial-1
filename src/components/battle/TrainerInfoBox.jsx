import React from 'react';
import { Sparkles } from 'lucide-react';

export default function TrainerInfoBox({ gameName, level, xp, xpForNextLevel, avatar }) {
    const xpPercent = xpForNextLevel > 0 ? Math.min(100, (xp / xpForNextLevel) * 100) : 0;

    return (
        <div className="bg-white border-4 border-slate-800 rounded-lg p-3 shadow-lg relative overflow-hidden">
            {/* Pokemon-style dialog box pattern */}
            <div className="absolute inset-0 opacity-5 pointer-events-none">
                <div className="w-full h-full" style={{ 
                    backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, #000 2px, #000 4px)',
                    backgroundSize: '4px 4px'
                }} />
            </div>

            <div className="relative z-10 flex items-center gap-3">
                {/* Avatar */}
                <div className="w-14 h-14 bg-slate-100 rounded-lg border-2 border-slate-300 p-1 flex-shrink-0">
                    <img 
                        src={avatar?.img || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png'} 
                        alt="Partner"
                        className="w-full h-full object-contain pixelated"
                    />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="font-black text-slate-800 text-sm truncate">{gameName || 'Trainer'}</span>
                        <div className="bg-yellow-400 text-slate-900 text-[10px] font-bold px-1.5 py-0.5 rounded">
                            Lv.{level}
                        </div>
                    </div>
                    
                    {/* XP Bar */}
                    <div className="space-y-0.5">
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                                <Sparkles className="w-2.5 h-2.5 text-yellow-500" /> EXP
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                                {xp}/{xpForNextLevel}
                            </span>
                        </div>
                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                            <div 
                                className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-500"
                                style={{ width: `${xpPercent}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}