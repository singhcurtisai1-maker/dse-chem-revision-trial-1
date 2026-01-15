import React, { useState } from 'react';
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, Target, Flame, Star, Award, Package, 
  Shirt, Palette, ChevronRight, Lock,
  CheckCircle, XCircle, TrendingUp, Calendar, Bell, BarChart3
} from 'lucide-react';
import { format } from 'date-fns';
import StudyReminders from './StudyReminders';
import LearningDashboard from './LearningDashboard';

export default function ProfileTab({ 
  player, 
  setPlayer, 
  myResults, 
  refetchUser,
  getXpForNextLevel,
  AVATARS,
  EVOLVED_POKEMON,
  OUTFITS,
  AURAS,
  ITEMS,
  BADGES,
  CAMPAIGN_ORDER_FULL
}) {
  const [activeTab, setActiveTab] = useState('overview');

  const userData = player;
  const gameResults = myResults || [];

  // Calculate stats
  const totalGames = gameResults.length;
  const wins = gameResults.filter(r => r.outcome === 'Win').length;
  const winRate = totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : 0;
  
  // Calculate cumulative XP (sum of XP from all previous levels + current XP)
  const calcCumulativeXp = (level, currentXp) => {
    let total = 0;
    for (let l = 1; l < level; l++) {
      total += l * 100; // XP needed per level
    }
    return total + (currentXp || 0);
  };
  const totalXp = calcCumulativeXp(userData?.level || 1, userData?.xp || 0);

  // Campaign progress
  const completedTopics = CAMPAIGN_ORDER_FULL.filter(topic => 
    gameResults.some(r => r.unitChosen === topic && r.outcome === 'Win')
  );
  const campaignProgress = (completedTopics.length / CAMPAIGN_ORDER_FULL.length) * 100;

  // Topic performance
  const topicStats = CAMPAIGN_ORDER_FULL.map(topic => {
    const topicGames = gameResults.filter(r => r.unitChosen === topic);
    const topicWins = topicGames.filter(r => r.outcome === 'Win').length;
    return {
      topic,
      games: topicGames.length,
      wins: topicWins,
      winRate: topicGames.length > 0 ? ((topicWins / topicGames.length) * 100).toFixed(0) : 0,
      completed: topicWins > 0
    };
  });

  // Handle customization save
  const handleSaveCustomization = async (field, value) => {
    if (!userData) return;
    try {
      setPlayer(p => ({ ...p, [field]: value }));
      const userRecord = await base44.entities.UserPokemon.filter({ userEmail: player.email }, '-created_date', 1);
      if (userRecord && userRecord.length > 0) {
        await base44.entities.UserPokemon.update(userRecord[0].id, { [field]: value });
      }
    } catch (e) {
      console.error('Failed to save:', e);
    }
  };

  const currentAvatar = AVATARS.find(a => a.id === player.avatar?.id) || AVATARS[0];

  return (
    <div className="w-full h-full overflow-auto p-2">
      {/* Profile Header Card */}
      <Card className="mb-4 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-xl p-1.5 backdrop-blur flex-shrink-0">
              <img src={currentAvatar.img} className="w-full h-full object-contain pixelated" alt="Avatar" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold truncate">{userData?.gameName || userData?.name || 'Trainer'}</h2>
              <p className="text-white/70 text-xs truncate">{player.email}</p>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <div className="bg-white/20 rounded-full px-2 py-0.5 text-xs font-bold">
                  Level {userData?.level || 1}
                </div>
                <div className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-300" />
                  <span className="text-xs">Streak: {userData?.currentStreak || 0}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-300" />
                  <span className="text-xs">Best: {userData?.bestStreak || 0}</span>
                </div>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-2xl font-black">{userData?.coins || 0}</div>
              <div className="text-white/70 text-xs">Coins</div>
            </div>
          </div>
          {/* XP Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs mb-1">
              <span>XP Progress</span>
              <span>{userData?.xp || 0} / {getXpForNextLevel(userData?.level || 1)}</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-yellow-400 transition-all"
                style={{ width: `${((userData?.xp || 0) / getXpForNextLevel(userData?.level || 1)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white border mb-4 flex-wrap h-auto">
          <TabsTrigger value="overview" className="flex items-center gap-1 text-xs">
            <TrendingUp className="w-3 h-3" /> Overview
          </TabsTrigger>
          <TabsTrigger value="learning" className="flex items-center gap-1 text-xs">
            <BarChart3 className="w-3 h-3" /> Learning
          </TabsTrigger>
          <TabsTrigger value="campaign" className="flex items-center gap-1 text-xs">
            <Target className="w-3 h-3" /> Campaign
          </TabsTrigger>
          <TabsTrigger value="customize" className="flex items-center gap-1 text-xs">
            <Shirt className="w-3 h-3" /> Customize
          </TabsTrigger>
          <TabsTrigger value="collection" className="flex items-center gap-1 text-xs">
            <Package className="w-3 h-3" /> Collection
          </TabsTrigger>
          <TabsTrigger value="reminders" className="flex items-center gap-1 text-xs">
            <Bell className="w-3 h-3" /> Reminders
          </TabsTrigger>
        </TabsList>

        {/* Learning Dashboard Tab */}
        <TabsContent value="learning">
          <LearningDashboard gameResults={gameResults} />
        </TabsContent>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <Card>
              <CardContent className="p-3 text-center">
                <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
                <div className="text-2xl font-black text-slate-800">{wins}</div>
                <div className="text-xs text-slate-500">Total Wins</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <Target className="w-6 h-6 text-blue-500 mx-auto mb-1" />
                <div className="text-2xl font-black text-slate-800">{totalGames}</div>
                <div className="text-xs text-slate-500">Games Played</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <TrendingUp className="w-6 h-6 text-green-500 mx-auto mb-1" />
                <div className="text-2xl font-black text-green-600">{winRate}%</div>
                <div className="text-xs text-slate-500">Win Rate</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <Star className="w-6 h-6 text-purple-500 mx-auto mb-1" />
                <div className="text-2xl font-black text-slate-800">{totalXp}</div>
                <div className="text-xs text-slate-500">Total XP</div>
              </CardContent>
            </Card>
          </div>

          {/* Badges Section */}
          <Card>
            <CardHeader className="py-2 px-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Award className="w-4 h-4" /> Badges ({(userData?.badges || []).length}/{Object.keys(BADGES).length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {Object.values(BADGES).map(badge => {
                  const earned = (userData?.badges || []).includes(badge.id);
                  return (
                    <div 
                      key={badge.id}
                      className={`p-2 rounded-lg text-center transition-all ${earned ? 'bg-yellow-50 border border-yellow-300' : 'bg-slate-100 opacity-50'}`}
                      title={`${badge.name}: ${badge.description}`}
                    >
                      <div className="text-lg mb-0.5">{badge.icon}</div>
                      <div className="text-[8px] font-bold truncate">{badge.name}</div>
                      {!earned && <Lock className="w-2 h-2 mx-auto text-slate-400" />}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Recent Games */}
          <Card>
            <CardHeader className="py-2 px-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4" /> Recent Games
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {gameResults.slice(0, 10).map((game, idx) => (
                  <div key={game.id || idx} className={`flex items-center justify-between p-2 rounded-lg ${game.outcome === 'Win' ? 'bg-green-50' : 'bg-red-50'}`}>
                    <div className="flex items-center gap-2">
                      {game.outcome === 'Win' ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-500" />}
                      <div>
                        <div className="font-medium text-xs">{game.unitChosen}</div>
                        <div className="text-[10px] text-slate-500">
                          {game.created_date ? format(new Date(new Date(game.created_date).getTime() + 8 * 60 * 60 * 1000), 'MMM dd, HH:mm') : '-'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold text-xs ${game.outcome === 'Win' ? 'text-green-600' : 'text-red-600'}`}>
                        {game.outcome}
                      </div>
                      <div className="text-[10px] text-slate-500">+{game.xpGained || 0} XP</div>
                    </div>
                  </div>
                ))}
                {gameResults.length === 0 && (
                  <div className="text-center py-4 text-slate-400 text-sm">No games played yet</div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Campaign Tab */}
        <TabsContent value="campaign" className="space-y-3">
          <Card>
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-sm">Campaign Progress</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex-1">
                  <Progress value={campaignProgress} className="h-3" />
                </div>
                <div className="text-sm font-bold">{completedTopics.length}/{CAMPAIGN_ORDER_FULL.length}</div>
              </div>
              <p className="text-xs text-slate-500">
                Complete all 12 topics to unlock special rewards!
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-2 max-h-[300px] overflow-y-auto">
            {topicStats.map((stat, idx) => (
              <Card key={stat.topic} className={`${stat.completed ? 'border-green-200 bg-green-50/50' : ''}`}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${stat.completed ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                        {stat.completed ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div>
                        <div className="font-medium text-xs">{stat.topic}</div>
                        <div className="text-[10px] text-slate-500">
                          {stat.games} games • {stat.wins} wins • {stat.winRate}%
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Customize Tab */}
        <TabsContent value="customize" className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Trainer Outfit */}
            <Card>
              <CardHeader className="py-2 px-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Shirt className="w-4 h-4" /> Trainer Outfit
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <div className="grid grid-cols-4 gap-2">
                  {OUTFITS.map(outfit => {
                    const unlocked = (userData?.unlockedOutfits || ['default_trainer']).includes(outfit.id);
                    const selected = userData?.trainerOutfit === outfit.id;
                    return (
                      <button
                        key={outfit.id}
                        disabled={!unlocked}
                        onClick={() => handleSaveCustomization('trainerOutfit', outfit.id)}
                        className={`p-2 rounded-lg border-2 transition-all ${selected ? 'border-blue-500 bg-blue-50' : unlocked ? 'border-slate-200 hover:border-blue-300' : 'border-slate-100 opacity-50'}`}
                      >
                        <img 
                          src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${outfit.seed}`}
                          className="w-8 h-8 mx-auto"
                          alt={outfit.name}
                        />
                        <div className="text-[8px] font-medium truncate mt-1">{outfit.name}</div>
                        {!unlocked && <Lock className="w-2 h-2 mx-auto text-slate-400" />}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Aura */}
            <Card>
              <CardHeader className="py-2 px-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Palette className="w-4 h-4" /> Aura Effect
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <div className="grid grid-cols-4 gap-2">
                  {AURAS.map(aura => {
                    const unlocked = (userData?.unlockedAuras || ['none']).includes(aura.id);
                    const selected = userData?.aura === aura.id;
                    return (
                      <button
                        key={aura.id}
                        disabled={!unlocked}
                        onClick={() => handleSaveCustomization('aura', aura.id)}
                        className={`p-2 rounded-lg border-2 transition-all ${selected ? 'border-blue-500 bg-blue-50' : unlocked ? 'border-slate-200 hover:border-blue-300' : 'border-slate-100 opacity-50'}`}
                      >
                        <div 
                          className="w-8 h-8 mx-auto rounded-full"
                          style={{ 
                            backgroundColor: aura.color || '#f1f5f9',
                            boxShadow: aura.color ? `0 0 15px ${aura.color}` : 'none'
                          }}
                        />
                        <div className="text-[8px] font-medium truncate mt-1">{aura.name}</div>
                        {!unlocked && <Lock className="w-2 h-2 mx-auto text-slate-400" />}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Partner Pokemon */}
            <Card className="md:col-span-2">
              <CardHeader className="py-2 px-3">
                <CardTitle className="text-sm">Partner Pokémon</CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <div className="grid grid-cols-8 md:grid-cols-12 gap-1.5 max-h-[150px] overflow-y-auto">
                  {AVATARS.slice(0, 24).map(avatar => {
                    const unlocked = (userData?.unlockedAvatars || ['pikachu']).includes(avatar.id);
                    const selected = player.avatar?.id === avatar.id;
                    return (
                      <button
                        key={avatar.id}
                        disabled={!unlocked}
                        onClick={() => {
                          if (unlocked) {
                            localStorage.setItem('chembattle_player_avatar', avatar.id);
                            setPlayer(p => ({ ...p, avatar }));
                          }
                        }}
                        className={`p-1 rounded-lg border-2 transition-all ${selected ? 'border-yellow-500 bg-yellow-50' : unlocked ? 'border-slate-200 hover:border-yellow-300' : 'border-slate-100 opacity-40'}`}
                      >
                        <img src={avatar.img} className="w-7 h-7 mx-auto pixelated" alt={avatar.name} />
                        {!unlocked && <Lock className="w-2 h-2 mx-auto text-slate-400" />}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Collection Tab */}
        <TabsContent value="collection" className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Inventory */}
            <Card>
              <CardHeader className="py-2 px-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Package className="w-4 h-4" /> Inventory
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <div className="grid gap-1.5 max-h-[200px] overflow-y-auto">
                  {Object.entries(userData?.inventory || {}).length === 0 ? (
                    <div className="text-center py-4 text-slate-400 text-sm">No items yet</div>
                  ) : (
                    Object.entries(userData?.inventory || {}).map(([itemId, count]) => {
                      const item = ITEMS[itemId];
                      if (!item || count <= 0) return null;
                      return (
                        <div key={itemId} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{item.icon}</span>
                            <div>
                              <div className="font-medium text-xs">{item.name}</div>
                              <div className="text-[10px] text-slate-500 truncate max-w-[120px]">{item.description}</div>
                            </div>
                          </div>
                          <div className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold text-xs">
                            x{count}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Unlocked Pokemon */}
            <Card>
              <CardHeader className="py-2 px-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4" /> Pokémon ({(userData?.unlockedAvatars || ['pikachu']).length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <div className="grid grid-cols-6 gap-1.5 max-h-[200px] overflow-y-auto">
                  {(userData?.unlockedAvatars || ['pikachu']).map(avatarId => {
                    const avatar = AVATARS.find(a => a.id === avatarId) || EVOLVED_POKEMON[avatarId];
                    if (!avatar) return null;
                    const progress = userData?.pokemonProgress?.[avatarId];
                    return (
                      <div key={avatarId} className="p-1.5 bg-slate-50 rounded-lg text-center">
                        <img src={avatar.img} className="w-8 h-8 mx-auto pixelated" alt={avatar.name} />
                        <div className="text-[8px] font-medium truncate">{avatar.name?.split(' ')[0]}</div>
                        {progress && (
                          <div className="text-[8px] text-purple-600 font-bold">Lv.{progress.level}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Reminders Tab */}
        <TabsContent value="reminders">
          <StudyReminders 
            userData={userData} 
            gameResults={gameResults}
            onUpdate={refetchUser}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}