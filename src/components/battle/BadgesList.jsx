import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, Lock } from 'lucide-react';

export const BADGES = {
  // Victory Badges
  "first_win": { id: "first_win", name: "First Victory", description: "Win your first battle", icon: "🏆" },
  "wins_10": { id: "wins_10", name: "Rising Star", description: "Win 10 battles", icon: "⭐" },
  "wins_25": { id: "wins_25", name: "Battle Veteran", description: "Win 25 battles", icon: "🎖️" },
  "wins_50": { id: "wins_50", name: "Champion", description: "Win 50 battles", icon: "🏅" },
  "wins_100": { id: "wins_100", name: "Grandmaster", description: "Win 100 battles", icon: "👑" },
  
  // Streak Badges
  "streak_3": { id: "streak_3", name: "On Fire", description: "Win 3 battles in a row", icon: "🔥" },
  "streak_5": { id: "streak_5", name: "Unstoppable", description: "Win 5 battles in a row", icon: "⚡" },
  "streak_10": { id: "streak_10", name: "Legendary", description: "Win 10 battles in a row", icon: "💫" },
  
  // Collection Badges
  "collector_5": { id: "collector_5", name: "Collector", description: "Unlock 5 avatars", icon: "🦄" },
  "collector_10": { id: "collector_10", name: "Pokemon Trainer", description: "Unlock 10 avatars", icon: "🎯" },
  "collector_20": { id: "collector_20", name: "Pokemon Master", description: "Unlock 20 avatars", icon: "🌟" },
  
  // Wealth Badges
  "rich_1000": { id: "rich_1000", name: "Tycoon", description: "Accumulate 1000 coins", icon: "💰" },
  "rich_5000": { id: "rich_5000", name: "Millionaire", description: "Accumulate 5000 coins", icon: "💎" },
  
  // Level Badges
  "scholar_10": { id: "scholar_10", name: "Scholar", description: "Reach Level 10", icon: "🎓" },
  "scholar_25": { id: "scholar_25", name: "Professor", description: "Reach Level 25", icon: "📚" },
  "scholar_50": { id: "scholar_50", name: "Chemistry Genius", description: "Reach Level 50", icon: "🧪" },
  
  // Campaign Badges
  "unit_master": { id: "unit_master", name: "Unit Master", description: "Complete the Campaign", icon: "🌍" },
  
  // Performance Badges
  "survivor": { id: "survivor", name: "Survivor", description: "Win with 1 HP remaining", icon: "❤️‍🩹" },
  "perfect_battle": { id: "perfect_battle", name: "Perfect", description: "Win a battle without mistakes", icon: "💯" },
  "speed_demon": { id: "speed_demon", name: "Speed Demon", description: "Win a battle under 60 seconds", icon: "⏱️" },
  
  // Topic Mastery Badges
  "topic_expert_3": { id: "topic_expert_3", name: "Topic Expert", description: "Master 3 different topics (80%+ win rate)", icon: "📖" },
  "topic_expert_6": { id: "topic_expert_6", name: "Multi-Subject Pro", description: "Master 6 different topics", icon: "📕" },
  "topic_expert_12": { id: "topic_expert_12", name: "Chemistry Prodigy", description: "Master all 12 topics", icon: "🔬" },
  
  // Consistency Badges
  "daily_player": { id: "daily_player", name: "Daily Player", description: "Play 7 days in a row", icon: "📅" },
  "dedicated": { id: "dedicated", name: "Dedicated", description: "Play 30 days total", icon: "🗓️" },
  
  // Special Badges
  "comeback_king": { id: "comeback_king", name: "Comeback King", description: "Win after being at 1 HP", icon: "🦸" },
  "catch_master": { id: "catch_master", name: "Catch Master", description: "Catch 10 wild Pokemon", icon: "🎣" },
  "item_hoarder": { id: "item_hoarder", name: "Item Hoarder", description: "Own 50 items total", icon: "🎒" }
};

export default function BadgesList({ earnedBadges = [] }) {
  return (
    <Card className="h-full border-4 border-slate-200 shadow-lg flex flex-col">
      <CardHeader className="bg-purple-50 border-b border-purple-100 pb-3">
        <CardTitle className="flex items-center gap-2 text-purple-800">
          <Award className="w-6 h-6" /> Badges & Achievements
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 overflow-y-auto flex-1">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.entries(BADGES).map(([id, badge]) => {
            const isUnlocked = earnedBadges.includes(id);
            return (
              <div 
                key={id} 
                className={`relative p-3 rounded-xl border-2 flex flex-col items-center text-center transition-all ${
                  isUnlocked 
                    ? 'bg-white border-purple-200 shadow-sm' 
                    : 'bg-slate-50 border-slate-200 opacity-60 grayscale'
                }`}
              >
                <div className="text-4xl mb-2 transition-transform hover:scale-110 cursor-default">
                  {isUnlocked ? badge.icon : <Lock className="w-8 h-8 text-slate-300 p-1" />}
                </div>
                <div className={`font-bold text-sm mb-1 ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>
                  {badge.name}
                </div>
                <div className="text-[10px] text-slate-500 leading-tight">
                  {badge.desc}
                </div>
                {isUnlocked && (
                  <div className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}