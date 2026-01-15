import React, { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, Target, Flame, Star, Award, Package, 
  ArrowLeft, Shirt, Palette, ChevronRight, Lock,
  CheckCircle, XCircle, TrendingUp, Calendar, Bell, BarChart3
} from 'lucide-react';
import { format } from 'date-fns';
import { AVATARS, OUTFITS, AURAS, ITEMS } from '../components/battle/GameConstants';
import { BADGES } from '../components/battle/BadgesList';
import { EVOLVED_POKEMON } from '../components/battle/EvolutionData';
import StudyReminders from '../components/profile/StudyReminders';
import LearningDashboard from '../components/profile/LearningDashboard';

const CAMPAIGN_ORDER = [
  "Topic 1 - Planet Earth",
  "Topic 2 - Microscopic World (I)",
  "Topic 3 - Metals",
  "Topic 4 - Acids and Bases",
  "Topic 5 - Fossil Fuels and Carbon Compounds",
  "Topic 6 - Microscopic World (II)",
  "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis",
  "Topic 8 - Chemical Reactions and Energy",
  "Topic 9 - Rate of Reaction",
  "Topic 10 - Chemical Equilibrium",
  "Topic 11 - Chemistry of Carbon Compounds",
  "Topic 12 - Patterns in the Chemical World"
];

const getXpForNextLevel = (lvl) => Math.floor(100 * Math.pow(lvl, 1.5));

export default function StudentProfile() {
  const [activeTab, setActiveTab] = useState('overview');
  
  // Get user email from localStorage
  const userEmail = localStorage.getItem('chembattle_player_email');
  
  // Fetch user data
  const { data: userData, isLoading: loadingUser, refetch: refetchUser } = useQuery({
    queryKey: ['profileUser', userEmail],
    queryFn: async () => {
      if (!userEmail) return null;
      const res = await base44.entities.UserPokemon.filter({ userEmail }, '-created_date', 1);
      return res[0] || null;
    },
    enabled: !!userEmail
  });

  // Fetch game results
  const { data: gameResults, isLoading: loadingResults } = useQuery({
    queryKey: ['profileResults', userEmail],
    queryFn: () => base44.entities.GameResult.filter({ playerEmail: userEmail }, '-created_date', 500),
    enabled: !!userEmail,
    initialData: []
  });

  // Calculate stats
  const totalGames = gameResults.length;
  const wins = gameResults.filter(r => r.outcome === 'Win').length;
  const losses = totalGames - wins;
  const winRate = totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : 0;
  const totalXp = gameResults.reduce((sum, r) => sum + (r.xpGained || 0), 0);
  const avgMistakes = totalGames > 0 ? (gameResults.reduce((sum, r) => sum + (r.mistakeCount || 0), 0) / totalGames).toFixed(1) : 0;

  // Campaign progress
  const completedTopics = CAMPAIGN_ORDER.filter(topic => 
    gameResults.some(r => r.unitChosen === topic && r.outcome === 'Win')
  );
  const campaignProgress = (completedTopics.length / CAMPAIGN_ORDER.length) * 100;

  // Topic performance
  const topicStats = CAMPAIGN_ORDER.map(topic => {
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
      await base44.entities.UserPokemon.update(userData.id, { [field]: value });
      refetchUser();
    } catch (e) {
      console.error('Failed to save:', e);
    }
  };

  if (!userEmail) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🔒</div>
            <h2 className="text-xl font-bold mb-2">Not Logged In</h2>
            <p className="text-slate-500 mb-4">Please login to view your profile.</p>
            <Button onClick={() => window.location.href = '/ChemistryBattle'}>
              Go to Game
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loadingUser || loadingResults) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  const currentAvatar = AVATARS.find(a => a.id === localStorage.getItem('chembattle_player_avatar')) || AVATARS[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" onClick={() => window.location.href = '/ChemistryBattle'}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Game
          </Button>
          <h1 className="text-2xl font-bold text-slate-800">Student Profile</h1>
          <div></div>
        </div>

        {/* Profile Header Card */}
        <Card className="mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-white/20 rounded-xl p-2 backdrop-blur">
                <img src={currentAvatar.img} className="w-full h-full object-contain pixelated" alt="Avatar" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold">{userData?.gameName || userData?.realName || 'Trainer'}</h2>
                <p className="text-white/70 text-sm">{userEmail}</p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="bg-white/20 rounded-full px-3 py-1 text-sm font-bold">
                    Level {userData?.level || 1}
                  </div>
                  <div className="flex items-center gap-1">
                    <Flame className="w-4 h-4 text-orange-300" />
                    <span className="text-sm">Streak: {userData?.currentStreak || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-300" />
                    <span className="text-sm">Best: {userData?.bestStreak || 0}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black">{userData?.coins || 0}</div>
                <div className="text-white/70 text-sm">Coins</div>
              </div>
            </div>
            {/* XP Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span>XP Progress</span>
                <span>{userData?.xp || 0} / {getXpForNextLevel(userData?.level || 1)}</span>
              </div>
              <div className="h-3 bg-white/20 rounded-full overflow-hidden">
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
          <TabsList className="bg-white border mb-6">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Overview
            </TabsTrigger>
            <TabsTrigger value="learning" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" /> Learning Dashboard
            </TabsTrigger>
            <TabsTrigger value="campaign" className="flex items-center gap-2">
              <Target className="w-4 h-4" /> Campaign
            </TabsTrigger>
            <TabsTrigger value="customize" className="flex items-center gap-2">
              <Shirt className="w-4 h-4" /> Customize
            </TabsTrigger>
            <TabsTrigger value="collection" className="flex items-center gap-2">
              <Package className="w-4 h-4" /> Collection
            </TabsTrigger>
            <TabsTrigger value="reminders" className="flex items-center gap-2">
              <Bell className="w-4 h-4" /> Reminders
            </TabsTrigger>
          </TabsList>

          {/* Learning Dashboard Tab */}
          <TabsContent value="learning">
            <LearningDashboard gameResults={gameResults} />
          </TabsContent>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4 text-center">
                  <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                  <div className="text-3xl font-black text-slate-800">{wins}</div>
                  <div className="text-sm text-slate-500">Total Wins</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Target className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <div className="text-3xl font-black text-slate-800">{totalGames}</div>
                  <div className="text-sm text-slate-500">Games Played</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <div className="text-3xl font-black text-green-600">{winRate}%</div>
                  <div className="text-sm text-slate-500">Win Rate</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Star className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                  <div className="text-3xl font-black text-slate-800">{totalXp}</div>
                  <div className="text-sm text-slate-500">Total XP Earned</div>
                </CardContent>
              </Card>
            </div>

            {/* Badges Section */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" /> Badges ({(userData?.badges || []).length}/{Object.keys(BADGES).length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                  {Object.values(BADGES).map(badge => {
                    const earned = (userData?.badges || []).includes(badge.id);
                    return (
                      <div 
                        key={badge.id}
                        className={`p-3 rounded-lg text-center transition-all ${earned ? 'bg-yellow-50 border-2 border-yellow-300' : 'bg-slate-100 opacity-50'}`}
                        title={`${badge.name}: ${badge.description}`}
                      >
                        <div className="text-2xl mb-1">{badge.icon}</div>
                        <div className="text-[10px] font-bold truncate">{badge.name}</div>
                        {!earned && <Lock className="w-3 h-3 mx-auto mt-1 text-slate-400" />}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Recent Games */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" /> Recent Games
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {gameResults.slice(0, 10).map((game, idx) => (
                    <div key={game.id || idx} className={`flex items-center justify-between p-3 rounded-lg ${game.outcome === 'Win' ? 'bg-green-50' : 'bg-red-50'}`}>
                      <div className="flex items-center gap-3">
                        {game.outcome === 'Win' ? <CheckCircle className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
                        <div>
                          <div className="font-medium text-sm">{game.unitChosen}</div>
                          <div className="text-xs text-slate-500">
                            {game.created_date ? format(new Date(new Date(game.created_date).getTime() + 8 * 60 * 60 * 1000), 'MMM dd, HH:mm') : '-'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold text-sm ${game.outcome === 'Win' ? 'text-green-600' : 'text-red-600'}`}>
                          {game.outcome}
                        </div>
                        <div className="text-xs text-slate-500">+{game.xpGained || 0} XP</div>
                      </div>
                    </div>
                  ))}
                  {gameResults.length === 0 && (
                    <div className="text-center py-8 text-slate-400">No games played yet</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Campaign Tab */}
          <TabsContent value="campaign">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Campaign Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-1">
                    <Progress value={campaignProgress} className="h-4" />
                  </div>
                  <div className="text-lg font-bold">{completedTopics.length}/{CAMPAIGN_ORDER.length}</div>
                </div>
                <p className="text-sm text-slate-500">
                  Complete all 12 topics to unlock special rewards!
                </p>
              </CardContent>
            </Card>

            <div className="grid gap-3">
              {topicStats.map((stat, idx) => (
                <Card key={stat.topic} className={stat.completed ? 'border-green-200 bg-green-50/50' : ''}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${stat.completed ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                          {stat.completed ? <CheckCircle className="w-5 h-5" /> : idx + 1}
                        </div>
                        <div>
                          <div className="font-medium">{stat.topic}</div>
                          <div className="text-xs text-slate-500">
                            {stat.games} games • {stat.wins} wins • {stat.winRate}% win rate
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-300" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Customize Tab */}
          <TabsContent value="customize">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Trainer Outfit */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shirt className="w-5 h-5" /> Trainer Outfit
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-3">
                    {OUTFITS.map(outfit => {
                      const unlocked = (userData?.unlockedOutfits || ['default_trainer']).includes(outfit.id);
                      const selected = userData?.trainerOutfit === outfit.id;
                      return (
                        <button
                          key={outfit.id}
                          disabled={!unlocked}
                          onClick={() => handleSaveCustomization('trainerOutfit', outfit.id)}
                          className={`p-3 rounded-lg border-2 transition-all ${selected ? 'border-blue-500 bg-blue-50' : unlocked ? 'border-slate-200 hover:border-blue-300' : 'border-slate-100 opacity-50'}`}
                        >
                          <img 
                            src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${outfit.seed}`}
                            className="w-12 h-12 mx-auto mb-2"
                            alt={outfit.name}
                          />
                          <div className="text-xs font-medium truncate">{outfit.name}</div>
                          {!unlocked && <Lock className="w-3 h-3 mx-auto mt-1 text-slate-400" />}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Aura */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="w-5 h-5" /> Aura Effect
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-3">
                    {AURAS.map(aura => {
                      const unlocked = (userData?.unlockedAuras || ['none']).includes(aura.id);
                      const selected = userData?.aura === aura.id;
                      return (
                        <button
                          key={aura.id}
                          disabled={!unlocked}
                          onClick={() => handleSaveCustomization('aura', aura.id)}
                          className={`p-3 rounded-lg border-2 transition-all ${selected ? 'border-blue-500 bg-blue-50' : unlocked ? 'border-slate-200 hover:border-blue-300' : 'border-slate-100 opacity-50'}`}
                        >
                          <div 
                            className="w-12 h-12 mx-auto mb-2 rounded-full"
                            style={{ 
                              backgroundColor: aura.color || '#f1f5f9',
                              boxShadow: aura.color ? `0 0 20px ${aura.color}` : 'none'
                            }}
                          />
                          <div className="text-xs font-medium truncate">{aura.name}</div>
                          {!unlocked && <Lock className="w-3 h-3 mx-auto mt-1 text-slate-400" />}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Partner Pokemon */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Partner Pokémon</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-6 md:grid-cols-10 gap-2">
                    {AVATARS.slice(0, 20).map(avatar => {
                      const unlocked = (userData?.unlockedAvatars || ['pikachu']).includes(avatar.id);
                      const selected = localStorage.getItem('chembattle_player_avatar') === avatar.id;
                      return (
                        <button
                          key={avatar.id}
                          disabled={!unlocked}
                          onClick={() => {
                            if (unlocked) {
                              localStorage.setItem('chembattle_player_avatar', avatar.id);
                              window.location.reload();
                            }
                          }}
                          className={`p-2 rounded-lg border-2 transition-all ${selected ? 'border-yellow-500 bg-yellow-50' : unlocked ? 'border-slate-200 hover:border-yellow-300' : 'border-slate-100 opacity-40'}`}
                        >
                          <img src={avatar.img} className="w-10 h-10 mx-auto pixelated" alt={avatar.name} />
                          {!unlocked && <Lock className="w-3 h-3 mx-auto mt-1 text-slate-400" />}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Collection Tab */}
          <TabsContent value="collection">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Inventory */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5" /> Inventory
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    {Object.entries(userData?.inventory || {}).length === 0 ? (
                      <div className="text-center py-8 text-slate-400">No items yet</div>
                    ) : (
                      Object.entries(userData?.inventory || {}).map(([itemId, count]) => {
                        const item = ITEMS[itemId];
                        if (!item || count <= 0) return null;
                        return (
                          <div key={itemId} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{item.icon}</span>
                              <div>
                                <div className="font-medium">{item.name}</div>
                                <div className="text-xs text-slate-500">{item.description}</div>
                              </div>
                            </div>
                            <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold">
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
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5" /> Pokémon Collection ({(userData?.unlockedAvatars || ['pikachu']).length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-5 gap-2 max-h-[400px] overflow-y-auto">
                    {(userData?.unlockedAvatars || ['pikachu']).map(avatarId => {
                      const avatar = AVATARS.find(a => a.id === avatarId) || EVOLVED_POKEMON[avatarId];
                      if (!avatar) return null;
                      const progress = userData?.pokemonProgress?.[avatarId];
                      return (
                        <div key={avatarId} className="p-2 bg-slate-50 rounded-lg text-center">
                          <img src={avatar.img} className="w-12 h-12 mx-auto pixelated" alt={avatar.name} />
                          <div className="text-[10px] font-medium truncate mt-1">{avatar.name?.split(' ')[0]}</div>
                          {progress && (
                            <div className="text-[10px] text-purple-600 font-bold">Lv.{progress.level}</div>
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
    </div>
  );
}