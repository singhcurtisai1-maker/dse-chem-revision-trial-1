import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion } from 'framer-motion';
import { Gift, Calendar, Coins, Star, Flame, Trophy } from 'lucide-react';

// Daily login rewards - 7 day cycle
const DAILY_REWARDS = [
  { day: 1, coins: 50, items: {}, label: '50 Coins', icon: '💰' },
  { day: 2, coins: 75, items: { 'potion': 1 }, label: '75 Coins + Potion', icon: '🧪' },
  { day: 3, coins: 100, items: {}, label: '100 Coins', icon: '💰' },
  { day: 4, coins: 100, items: { 'pokeball': 2 }, label: '100 Coins + 2 Poké Balls', icon: '🔴' },
  { day: 5, coins: 150, items: { 'hint_lens': 1 }, label: '150 Coins + Hint Lens', icon: '🔍' },
  { day: 6, coins: 200, items: { 'great_ball': 1 }, label: '200 Coins + Great Ball', icon: '🔵' },
  { day: 7, coins: 500, items: { 'super_potion': 2, 'ultra_ball': 1 }, label: '500 Coins + Bonus Items!', icon: '🎁' },
];

// Streak milestones for bonus rewards
const STREAK_MILESTONES = {
  7: { coins: 300, items: { 'rainbow_shard': 1 }, label: '1 Week Streak!' },
  14: { coins: 500, items: { 'lucky_egg': 1 }, label: '2 Week Streak!' },
  30: { coins: 1000, items: { 'master_ball': 1 }, label: '1 Month Streak!' },
};

export function getDailyLoginReward(loginStreak) {
  const dayIndex = ((loginStreak - 1) % 7);
  return DAILY_REWARDS[dayIndex];
}

export function checkStreakMilestone(loginStreak) {
  return STREAK_MILESTONES[loginStreak] || null;
}

export function shouldShowDailyBonus(lastLoginDate) {
  if (!lastLoginDate) return true;
  
  const now = new Date();
  const last = new Date(lastLoginDate);
  
  // Reset time to midnight for comparison
  now.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);
  
  return now > last;
}

export function calculateNewStreak(lastLoginDate, currentStreak = 0) {
  if (!lastLoginDate) return 1;
  
  const now = new Date();
  const last = new Date(lastLoginDate);
  
  // Reset time to midnight
  now.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);
  
  const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    // Same day - no change
    return currentStreak;
  } else if (diffDays === 1) {
    // Consecutive day - increment streak
    return currentStreak + 1;
  } else {
    // Streak broken - reset to 1
    return 1;
  }
}

export default function DailyLoginBonus({ 
  isOpen, 
  onClose, 
  loginStreak = 1, 
  reward,
  streakMilestone,
  onClaim,
  zIndex = 50
}) {
  const [claimed, setClaimed] = useState(false);
  const [showMilestone, setShowMilestone] = useState(false);

  const handleClaim = () => {
    setClaimed(true);
    onClaim(reward, streakMilestone);
    
    if (streakMilestone) {
      setTimeout(() => setShowMilestone(true), 500);
    } else {
      setTimeout(() => onClose(), 1500);
    }
  };

  const handleMilestoneClose = () => {
    setShowMilestone(false);
    onClose();
  };

  return (
    <>
      <Dialog open={isOpen && !showMilestone} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md overflow-hidden" style={{ zIndex: zIndex }}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl">
              <Gift className="w-6 h-6 text-yellow-500" /> Daily Login Bonus!
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            {/* Streak Display */}
            <div className="flex items-center justify-center gap-2 mb-4 bg-orange-50 p-3 rounded-lg border border-orange-200">
              <Flame className="w-5 h-5 text-orange-500" />
              <span className="font-bold text-orange-700">Login Streak: {loginStreak} days</span>
              {loginStreak >= 7 && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
            </div>

            {/* Week Progress */}
            <div className="grid grid-cols-7 gap-1 mb-6">
              {DAILY_REWARDS.map((r, idx) => {
                const currentDayInCycle = ((loginStreak - 1) % 7);
                const isToday = idx === currentDayInCycle;
                const isPast = idx < currentDayInCycle;
                
                return (
                  <div 
                    key={idx}
                    className={`text-center p-2 rounded-lg border-2 transition-all ${
                      isToday 
                        ? 'border-yellow-400 bg-yellow-100 scale-110 shadow-lg' 
                        : isPast 
                          ? 'border-green-300 bg-green-50' 
                          : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="text-lg">{r.icon}</div>
                    <div className="text-[10px] font-bold text-slate-600">Day {r.day}</div>
                    {isPast && <div className="text-green-500 text-xs">✓</div>}
                  </div>
                );
              })}
            </div>

            {/* Today's Reward */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gradient-to-br from-yellow-100 to-orange-100 p-6 rounded-xl border-2 border-yellow-300 text-center"
            >
              <div className="text-5xl mb-3">{reward?.icon}</div>
              <div className="font-black text-xl text-slate-800 mb-2">Today's Reward</div>
              <div className="text-slate-600 font-bold">{reward?.label}</div>
              
              {/* Breakdown */}
              <div className="mt-4 flex justify-center gap-4">
                <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full shadow">
                  <Coins className="w-4 h-4 text-yellow-500" />
                  <span className="font-bold text-yellow-700">+{reward?.coins}</span>
                </div>
                {reward?.items && Object.keys(reward.items).length > 0 && (
                  <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full shadow">
                    <Gift className="w-4 h-4 text-purple-500" />
                    <span className="font-bold text-purple-700">+{Object.values(reward.items).reduce((a, b) => a + b, 0)} items</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Claim Button */}
            <Button
              onClick={handleClaim}
              disabled={claimed}
              className={`w-full mt-6 py-6 text-lg font-bold rounded-xl transition-all ${
                claimed 
                  ? 'bg-green-500 text-white' 
                  : 'bg-yellow-500 hover:bg-yellow-600 text-black border-b-4 border-yellow-700 active:border-b-0 active:translate-y-1'
              }`}
            >
              {claimed ? '✓ Claimed!' : 'Claim Reward!'}
            </Button>

            {/* Next milestone hint */}
            {!streakMilestone && (
              <div className="mt-4 text-center text-xs text-slate-500">
                {loginStreak < 7 && `${7 - loginStreak} more days until weekly bonus!`}
                {loginStreak >= 7 && loginStreak < 14 && `${14 - loginStreak} more days until 2-week bonus!`}
                {loginStreak >= 14 && loginStreak < 30 && `${30 - loginStreak} more days until monthly bonus!`}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Streak Milestone Dialog */}
      <Dialog open={showMilestone} onOpenChange={handleMilestoneClose}>
        <DialogContent className="sm:max-w-md" style={{ zIndex: zIndex }}>
          <div className="text-center py-6">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="text-7xl mb-4"
            >
              🏆
            </motion.div>
            <h2 className="text-3xl font-black text-yellow-600 mb-2">{streakMilestone?.label}</h2>
            <p className="text-slate-600 mb-6">Amazing dedication! Here's your bonus reward:</p>
            
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 p-4 rounded-xl border-2 border-purple-300">
              <div className="flex justify-center gap-4">
                <div className="flex items-center gap-1 bg-white px-4 py-2 rounded-full shadow">
                  <Coins className="w-5 h-5 text-yellow-500" />
                  <span className="font-black text-yellow-700">+{streakMilestone?.coins}</span>
                </div>
                {streakMilestone?.items && Object.entries(streakMilestone.items).map(([item, count]) => (
                  <div key={item} className="flex items-center gap-1 bg-white px-4 py-2 rounded-full shadow">
                    <span className="font-black text-purple-700">{count}x {item.replace('_', ' ')}</span>
                  </div>
                ))}
              </div>
            </div>

            <Button
              onClick={handleMilestoneClose}
              className="mt-6 bg-purple-600 hover:bg-purple-700 text-white font-bold px-8 py-3"
            >
              Awesome!
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}