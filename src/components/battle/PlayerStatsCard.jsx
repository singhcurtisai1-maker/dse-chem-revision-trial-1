import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Target, Flame, BookOpen, BarChart } from 'lucide-react';

export default function PlayerStatsCard({ results = [], playerEmail }) {
  // Calculate stats
  const wins = results.filter(r => r.outcome === 'Win').length;
  const losses = results.filter(r => r.outcome === 'Loss').length;
  const totalGames = wins + losses;
  const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
  
  // Average XP per game
  const avgXp = totalGames > 0 
    ? Math.round(results.reduce((sum, r) => sum + (r.xpGained || 0), 0) / totalGames)
    : 0;
  
  // Favorite topics (top 3)
  const topicCounts = {};
  results.forEach(r => {
    if (r.unitChosen) {
      topicCounts[r.unitChosen] = (topicCounts[r.unitChosen] || 0) + 1;
    }
  });
  const favoriteTopics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([topic, count]) => ({ topic, count }));

  return (
    <Card className="bg-white border-2 border-slate-200 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <BarChart className="w-4 h-4" /> Player Statistics
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        {/* Win/Loss Ratio */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-green-50 border border-green-200 rounded-lg p-2">
            <Trophy className="w-5 h-5 text-green-600 mx-auto mb-1" />
            <div className="text-xl font-black text-green-700">{wins}</div>
            <div className="text-[10px] text-green-600 font-bold uppercase">Wins</div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-2">
            <Target className="w-5 h-5 text-red-600 mx-auto mb-1" />
            <div className="text-xl font-black text-red-700">{losses}</div>
            <div className="text-[10px] text-red-600 font-bold uppercase">Losses</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
            <Flame className="w-5 h-5 text-blue-600 mx-auto mb-1" />
            <div className="text-xl font-black text-blue-700">{winRate}%</div>
            <div className="text-[10px] text-blue-600 font-bold uppercase">Win Rate</div>
          </div>
        </div>

        {/* Average Score */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
          <div className="text-sm text-yellow-700 font-bold">Average XP per Game</div>
          <div className="text-2xl font-black text-yellow-600">{avgXp}</div>
        </div>

        {/* Favorite Topics */}
        {favoriteTopics.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="text-xs text-slate-600 font-bold uppercase mb-2 flex items-center gap-1">
              <BookOpen className="w-3 h-3" /> Favorite Topics
            </div>
            <div className="space-y-1">
              {favoriteTopics.map((t, i) => (
                <div key={i} className="flex justify-between items-center text-sm">
                  <span className="truncate text-slate-700">{t.topic.replace('Topic ', 'T').replace(' - ', ': ')}</span>
                  <span className="text-slate-500 font-bold text-xs">{t.count} plays</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}