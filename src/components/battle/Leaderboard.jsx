import React, { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Medal, Crown, Star, CalendarClock, Globe } from 'lucide-react';
import _ from 'lodash';

export default function Leaderboard() {
  const [timeframe, setTimeframe] = useState('daily'); // 'daily' or 'all_time'

  const { data: leaders, isLoading } = useQuery({
    queryKey: ['leaderboard', timeframe],
    queryFn: async () => {
      if (timeframe === 'all_time') {
          // Fetch all users
          const users = await base44.entities.UserPokemon.list('-level', 100);
          
          // Calculate cumulative XP: sum of XP needed for all previous levels + current XP
          const calcCumulativeXp = (level, currentXp) => {
              let total = 0;
              for (let l = 1; l < level; l++) {
                  total += l * 100; // XP needed per level
              }
              return total + (currentXp || 0);
          };
          
          // Deduplicate, filter, and calculate cumulative XP
          const seen = new Set();
          return users
              .filter(u => u.userEmail && u.userEmail !== 'mkc@bwlss.edu.hk')
              .filter(u => {
                  if (seen.has(u.userEmail)) return false;
                  seen.add(u.userEmail);
                  return true;
              })
              .map(u => ({
                  id: u.id,
                  name: u.gameName || u.userEmail?.split('@')[0] || "Unknown",
                  email: u.userEmail,
                  avatar: u.trainerOutfit || 'default_trainer',
                  cumulativeXp: calcCumulativeXp(u.level || 1, u.xp || 0),
                  level: u.level || 1,
                  badges: u.badges || []
              }))
              .sort((a, b) => b.cumulativeXp - a.cumulativeXp)
              .slice(0, 20)
              .map(u => ({ ...u, score: u.cumulativeXp }));
      } else {
          // Daily Logic (UTC+8 00:00 to 23:59:59)
          // Database stores created_date in UTC, we need to filter for records in UTC+8 date range
          const now = new Date();
          const utc8Offset = 8 * 60 * 60 * 1000;

          // Determine what "today" is in UTC+8
          const todayInUtc8 = new Date(now.getTime() + utc8Offset);
          const year = todayInUtc8.getUTCFullYear();
          const month = todayInUtc8.getUTCMonth();
          const date = todayInUtc8.getUTCDate();

          // Calculate UTC timestamps for today's range in UTC+8
          // Start: YYYY-MM-DD 00:00:00 UTC+8 = subtract 8 hours to get UTC equivalent
          const startOfDayUtc = new Date(Date.UTC(year, month, date, 0, 0, 0, 0) - utc8Offset);
          
          // End: YYYY-MM-DD 23:59:59 UTC+8 = subtract 8 hours to get UTC equivalent
          const endOfDayUtc = new Date(Date.UTC(year, month, date, 23, 59, 59, 999) - utc8Offset);

          // Fetch ALL GameResults and filter by UTC+8 date range
          const allResults = await base44.entities.GameResult.list('-created_date', 999999);
          const res = allResults.filter(r => {
              if (!r.created_date) return false;
              const recordDate = new Date(r.created_date);
              return recordDate >= startOfDayUtc && recordDate <= endOfDayUtc;
          });

          // Calculate total XP gained and wins for today (cumulative per player)
          const dailyStats = {};
          res.forEach(r => {
              if (!r.playerEmail || r.playerEmail === 'mkc@bwlss.edu.hk') return;
              
              if (!dailyStats[r.playerEmail]) {
                  dailyStats[r.playerEmail] = { xpGained: 0, wins: 0, battles: 0 };
              }
              
              dailyStats[r.playerEmail].xpGained += r.xpGained || 0;
              dailyStats[r.playerEmail].battles += 1;
              if (r.outcome === 'Win') dailyStats[r.playerEmail].wins += 1;
          });

          // Get unique players who played today
          const todayPlayers = Object.keys(dailyStats);

          // Fetch UserPokemon for all players and build leaderboard
          const allUsers = await base44.entities.UserPokemon.list('-xp', 200);
          return allUsers
              .filter(u => u.userEmail && todayPlayers.includes(u.userEmail))
              .map(u => ({
                  id: u.id,
                  name: u.gameName || u.userEmail?.split('@')[0] || "Unknown",
                  email: u.userEmail,
                  avatar: u.trainerOutfit || 'default_trainer',
                  score: dailyStats[u.userEmail]?.xpGained || 0,
                  level: u.level || 1,
                  wins: dailyStats[u.userEmail]?.wins || 0,
                  battles: dailyStats[u.userEmail]?.battles || 0
              }))
              .sort((a, b) => b.score - a.score)
              .slice(0, 20);
      }
    },
    initialData: []
  });

  const { data: userDetails } = useQuery({
      queryKey: ['userDetails', leaders],
      queryFn: async () => {
          if (timeframe === 'all_time') return {};
          const emails = leaders.map(l => l.email);
          if (emails.length === 0) return {};

          // Fetch details for daily leaders (Avatar, Level, GameName)
          const res = await base44.entities.UserPokemon.list('-updated_date', 100);
          const map = {};
          res.forEach(u => { 
              map[u.userEmail] = {
                  avatar: u.trainerOutfit,
                  level: u.level,
                  gameName: u.gameName
              }; 
          });
          return map;
      },
      enabled: timeframe === 'daily' && leaders.length > 0
  });

  const getRankIcon = (index) => {
    switch(index) {
      case 0: return <Crown className="w-6 h-6 text-yellow-500" />;
      case 1: return <Medal className="w-6 h-6 text-slate-400" />; // Silver
      case 2: return <Medal className="w-6 h-6 text-amber-700" />; // Bronze
      default: return <span className="w-6 font-bold text-center text-slate-500">{index + 1}</span>;
    }
  };

  return (
    <Card className="h-full border-4 border-slate-200 shadow-lg overflow-hidden flex flex-col">
      <CardHeader className="bg-yellow-50 border-b border-yellow-100 pb-3">
        <CardTitle className="flex flex-col md:flex-row items-center justify-between gap-2 text-yellow-800">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6" /> Leaderboard
          </div>
          <div className="flex bg-white rounded-lg p-1 border border-yellow-200 shadow-sm">
              <button 
                  onClick={() => setTimeframe('daily')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${timeframe === 'daily' ? 'bg-yellow-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                  Daily (UTC+8)
              </button>
              <button 
                  onClick={() => setTimeframe('all_time')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${timeframe === 'all_time' ? 'bg-yellow-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                  All Time
              </button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 overflow-auto flex-1">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading ranks...</div>
        ) : leaders.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
              {timeframe === 'daily' ? "No battles today yet. Be the first!" : "No players yet."}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {leaders.map((player, index) => {
              const details = (timeframe === 'daily' && userDetails) 
                  ? (userDetails[player.email] || { avatar: 'default_trainer', level: 1, gameName: null })
                  : { avatar: player.avatar, level: player.level, gameName: null };

              const displayName = (timeframe === 'daily' && details.gameName) 
                  ? details.gameName 
                  : player.name;

              return (
                <div key={index} className={`flex items-center p-4 hover:bg-slate-50 ${index < 3 ? 'bg-yellow-50/30' : ''}`}>
                  <div className="mr-4 flex-shrink-0">
                    {getRankIcon(index)}
                  </div>
                  <div className="flex-shrink-0 mr-3">
                     <img 
                        src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${details.avatar}`} 
                        alt="Avatar" 
                        className="w-10 h-10 rounded bg-white border border-slate-200"
                     />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-800 truncate">
                      {displayName}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                       <span>Level {details.level || 1} •</span>
                       <span className="flex items-center gap-1 text-yellow-600">
                          <Star className="w-3 h-3 fill-yellow-600" /> {player.score} XP {timeframe === 'daily' && '(Today)'}
                       </span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 text-right">
                     {timeframe === 'all_time' && player.badges && player.badges.length > 0 && (
                        <div className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-bold">
                          {player.badges.length} Badges
                        </div>
                     )}
                     {timeframe === 'daily' && (
                         <div className="text-xs font-bold text-green-600">
                             {player.wins} Wins
                         </div>
                     )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}