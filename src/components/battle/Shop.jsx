import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Coins, Shirt, Sparkles, Beaker, Target, ArrowUp, Clock, Star, Zap } from 'lucide-react';
import { ITEMS, OUTFITS, AURAS } from './GameConstants';

// Limited time offers that rotate daily
const DAILY_DEALS = [
  { itemId: 'super_potion', discount: 30, originalPrice: 100 },
  { itemId: 'great_ball', discount: 25, originalPrice: 200 },
  { itemId: 'hint_lens', discount: 20, originalPrice: 75 },
  { itemId: 'calcium', discount: 35, originalPrice: 60 },
  { itemId: 'ultra_ball', discount: 20, originalPrice: 400 },
  { itemId: 'golden_razz', discount: 30, originalPrice: 150 },
  { itemId: 'fire_stone', discount: 15, originalPrice: 500 },
  { itemId: 'thunder_stone', discount: 15, originalPrice: 500 },
  { itemId: 'link_cable', discount: 20, originalPrice: 800 },
];

// Rare items only available sometimes
const RARE_ROTATING_ITEMS = [
  { id: 'lucky_egg', name: 'Lucky Egg', description: '+50% XP for next battle', price: 300, icon: '🥚', type: 'boost' },
  { id: 'amulet_coin', name: 'Amulet Coin', description: '+50% coins for next 3 battles', price: 250, icon: '🪙', type: 'boost' },
  { id: 'exp_share', name: 'Exp. Share', description: 'Pokemon gains XP even when not in battle (1 use)', price: 400, icon: '📦', type: 'boost' },
  { id: 'rare_candy', name: 'Rare Candy', description: 'Instantly level up a Pokemon by 1', price: 500, icon: '🍬', type: 'evolution' },
  { id: 'max_revive', name: 'Max Revive', description: 'Fully restore HP in battle (one-time)', price: 350, icon: '💎', type: 'battle' },
  { id: 'focus_sash', name: 'Focus Sash', description: 'Survive one fatal hit with 1 HP', price: 400, icon: '🎗️', type: 'battle' },
];

// Special weekend events
const WEEKEND_EVENTS = [
  { 
    id: 'fire_festival', 
    name: '🔥 Fire Festival', 
    items: [
      { id: 'fire_stone', price: 300, originalPrice: 500 },
      { id: 'magmarizer', price: 500, originalPrice: 800 },
    ],
    banner: 'bg-gradient-to-r from-orange-500 to-red-500'
  },
  { 
    id: 'water_week', 
    name: '💧 Water Week', 
    items: [
      { id: 'water_stone', price: 300, originalPrice: 500 },
      { id: 'super_potion', price: 60, originalPrice: 100 },
    ],
    banner: 'bg-gradient-to-r from-blue-500 to-cyan-500'
  },
  { 
    id: 'thunder_storm', 
    name: '⚡ Thunder Storm', 
    items: [
      { id: 'thunder_stone', price: 300, originalPrice: 500 },
      { id: 'electirizer', price: 500, originalPrice: 800 },
    ],
    banner: 'bg-gradient-to-r from-yellow-500 to-amber-500'
  },
  { 
    id: 'evolution_extravaganza', 
    name: '🌟 Evolution Extravaganza', 
    items: [
      { id: 'link_cable', price: 500, originalPrice: 800 },
      { id: 'moon_stone', price: 300, originalPrice: 500 },
      { id: 'leaf_stone', price: 300, originalPrice: 500 },
    ],
    banner: 'bg-gradient-to-r from-purple-500 to-pink-500'
  },
  { 
    id: 'catch_carnival', 
    name: '🎯 Catch Carnival', 
    items: [
      { id: 'ultra_ball', price: 250, originalPrice: 400 },
      { id: 'master_ball', price: 1500, originalPrice: 2000 },
      { id: 'golden_razz', price: 100, originalPrice: 150 },
    ],
    banner: 'bg-gradient-to-r from-red-500 to-rose-500'
  },
];

// Get current weekend event (if it's weekend)
const getWeekendEvent = () => {
  const now = new Date();
  const dayOfWeek = now.getDay();
  
  // Only show on weekends (Saturday = 6, Sunday = 0)
  if (dayOfWeek !== 0 && dayOfWeek !== 6) return null;
  
  // Rotate events based on week of year
  const weekOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24 * 7));
  const eventIndex = weekOfYear % WEEKEND_EVENTS.length;
  
  return WEEKEND_EVENTS[eventIndex];
};

// Get today's rotating items based on date
const getTodaysDeals = () => {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  
  // Rotate through deals - show 3 per day
  const dealIndices = [
    dayOfYear % DAILY_DEALS.length,
    (dayOfYear + 3) % DAILY_DEALS.length,
    (dayOfYear + 6) % DAILY_DEALS.length,
  ];
  
  return dealIndices.map(i => DAILY_DEALS[i]);
};

const getTodaysRareItems = () => {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  
  // Show 2 rare items per day
  const rareIndices = [
    dayOfYear % RARE_ROTATING_ITEMS.length,
    (dayOfYear + 2) % RARE_ROTATING_ITEMS.length,
  ];
  
  return rareIndices.map(i => RARE_ROTATING_ITEMS[i]);
};

const getTimeUntilReset = () => {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const diff = tomorrow - now;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};

export default function Shop({ coins, inventory, unlockedOutfits = [], unlockedAuras = [], onBuy, onLeave }) {
  const [activeTab, setActiveTab] = useState("deals");
  
  const todaysDeals = useMemo(() => getTodaysDeals(), []);
  const todaysRareItems = useMemo(() => getTodaysRareItems(), []);
  const timeUntilReset = useMemo(() => getTimeUntilReset(), []);
  const weekendEvent = useMemo(() => getWeekendEvent(), []);

  const ItemCard = ({ item, isOwned, type, discount = 0, isRare = false }) => {
    const finalPrice = discount > 0 ? Math.floor(item.price * (1 - discount / 100)) : item.price;
    
    return (
      <div className={`border-2 rounded-lg p-3 flex justify-between items-center hover:bg-slate-50 transition-colors ${isRare ? 'border-purple-300 bg-purple-50/50' : 'border-slate-200'}`}>
        <div className="flex items-center gap-3">
          {type === 'outfit' ? (
              <img 
                  src={`https://api.dicebear.com/9.x/pixel-art/svg?seed=${item.seed}`} 
                  alt={item.name}
                  className="w-10 h-10 rounded border bg-white flex-shrink-0" 
              />
          ) : type === 'aura' ? (
              <div className="w-10 h-10 rounded-full border-2 flex items-center justify-center flex-shrink-0" style={{ borderColor: item.color, boxShadow: `0 0 8px ${item.color}` }}>
                  <div className="w-6 h-6 rounded-full" style={{ backgroundColor: item.color, opacity: 0.5 }} />
              </div>
          ) : (
              <div className="text-2xl w-10 h-10 flex items-center justify-center flex-shrink-0">{item.icon}</div>
          )}
          
          <div className="min-w-0">
            <div className="font-bold text-sm truncate flex items-center gap-1">
              {item.name}
              {isRare && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
            </div>
            <div className="text-[10px] text-slate-500 line-clamp-1">{item.description}</div>
            <div className="flex items-center gap-2">
              {discount > 0 ? (
                <>
                  <span className="text-slate-400 line-through text-[10px]">{item.price}</span>
                  <span className="text-green-600 font-bold flex items-center gap-1 text-xs">
                    <Coins className="w-3 h-3" /> {finalPrice}
                  </span>
                  <Badge className="bg-red-500 text-white text-[8px] px-1 py-0">-{discount}%</Badge>
                </>
              ) : isOwned ? (
                <span className="text-green-600 font-bold text-xs">Owned</span>
              ) : (
                <span className="text-yellow-600 font-bold flex items-center gap-1 text-xs">
                  <Coins className="w-3 h-3" /> {finalPrice}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0 ml-2">
          {type === 'item' && (
              <div className="text-[10px] font-bold text-slate-400">
                  x{inventory[item.id] || 0}
              </div>
          )}
          <Button 
            size="sm"
            onClick={() => onBuy({ ...item, price: finalPrice }, type)}
            disabled={isOwned || coins < finalPrice}
            className={`${
                isOwned 
                  ? 'bg-slate-100 text-slate-400' 
                  : coins >= finalPrice 
                      ? discount > 0 ? 'bg-green-500 hover:bg-green-600 text-white animate-pulse' : 'bg-green-500 hover:bg-green-600 text-white'
                      : 'bg-slate-300 text-white'
            } font-bold text-xs h-7 px-3`}
          >
            {isOwned ? 'Owned' : 'Buy'}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4 overflow-y-auto">
      <Card className="border-4 border-slate-700 bg-white shadow-xl w-full max-w-4xl flex flex-col max-h-full">
        <CardHeader className="bg-slate-800 text-white border-b-4 border-slate-700 flex flex-row justify-between items-center shrink-0">
          <CardTitle className="flex items-center gap-2 text-2xl">
            <ShoppingBag /> PokéMart
          </CardTitle>
          <div className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-full border border-yellow-500 text-yellow-400 font-mono font-bold">
            <Coins className="w-5 h-5" /> {coins}
          </div>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-hidden flex flex-col min-h-0">
            <Tabs defaultValue="deals" value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
                <div className="p-4 bg-slate-100 border-b border-slate-200 shrink-0">
                    <TabsList className="grid w-full grid-cols-6">
                        <TabsTrigger value="deals" className="flex items-center gap-1 text-xs"><Zap className="w-3 h-3" /> Deals</TabsTrigger>
                        <TabsTrigger value="battle" className="flex items-center gap-1 text-xs"><Beaker className="w-3 h-3" /> Battle</TabsTrigger>
                        <TabsTrigger value="catch" className="flex items-center gap-1 text-xs"><Target className="w-3 h-3" /> Catch</TabsTrigger>
                        <TabsTrigger value="evolution" className="flex items-center gap-1 text-xs"><ArrowUp className="w-3 h-3" /> Evolve</TabsTrigger>
                        <TabsTrigger value="outfits" className="flex items-center gap-1 text-xs"><Shirt className="w-3 h-3" /> Outfits</TabsTrigger>
                        <TabsTrigger value="auras" className="flex items-center gap-1 text-xs"><Sparkles className="w-3 h-3" /> Auras</TabsTrigger>
                    </TabsList>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 min-h-0">
                    {/* Daily Deals Tab */}
                    <TabsContent value="deals" className="mt-0 space-y-6">
                        {/* Weekend Event Banner */}
                        {weekendEvent && (
                            <div className={`${weekendEvent.banner} p-4 rounded-xl text-white shadow-lg`}>
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-black text-xl">{weekendEvent.name}</h3>
                                    <Badge className="bg-white/20 text-white border-white/30">Weekend Only!</Badge>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {weekendEvent.items.map((eventItem, idx) => {
                                        const item = ITEMS[eventItem.id];
                                        if (!item) return null;
                                        const discount = Math.round((1 - eventItem.price / eventItem.originalPrice) * 100);
                                        return (
                                            <div key={idx} className="bg-white/10 backdrop-blur rounded-lg p-3 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl">{item.icon}</span>
                                                    <div>
                                                        <div className="font-bold text-sm">{item.name}</div>
                                                        <div className="flex items-center gap-2 text-xs">
                                                            <span className="line-through opacity-60">{eventItem.originalPrice}</span>
                                                            <span className="font-bold">{eventItem.price}</span>
                                                            <Badge className="bg-green-500 text-[10px]">-{discount}%</Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                                <Button 
                                                    size="sm"
                                                    onClick={() => onBuy({ ...item, price: eventItem.price }, 'item')}
                                                    disabled={coins < eventItem.price}
                                                    className="bg-white text-slate-800 hover:bg-slate-100 font-bold"
                                                >
                                                    Buy
                                                </Button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-lg text-slate-700 flex items-center gap-2">
                                <Zap className="w-5 h-5 text-yellow-500" /> Today's Special Deals
                            </h3>
                            <div className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                <Clock className="w-3 h-3" /> Resets in {timeUntilReset}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {todaysDeals.map((deal, idx) => {
                                const item = ITEMS[deal.itemId];
                                if (!item) return null;
                                return (
                                    <ItemCard 
                                        key={idx} 
                                        item={{ ...item, price: deal.originalPrice }} 
                                        type="item" 
                                        isOwned={false}
                                        discount={deal.discount}
                                    />
                                );
                            })}
                        </div>

                        <div className="border-t pt-4">
                            <h3 className="font-bold text-lg text-purple-700 flex items-center gap-2 mb-4">
                                <Star className="w-5 h-5 text-purple-500 fill-purple-500" /> Rare Items (Limited Stock)
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {todaysRareItems.map((item, idx) => (
                                    <ItemCard 
                                        key={idx} 
                                        item={item} 
                                        type="item" 
                                        isOwned={false}
                                        isRare={true}
                                    />
                                ))}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="battle" className="mt-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.values(ITEMS).filter(item => item.type === 'battle').map(item => (
                            <ItemCard 
                                key={item.id} 
                                item={item} 
                                type="item" 
                                isOwned={false}
                            />
                        ))}
                    </TabsContent>
                    <TabsContent value="catch" className="mt-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.values(ITEMS).filter(item => item.type === 'catch' || item.type === 'catch_boost').map(item => (
                            <ItemCard 
                                key={item.id} 
                                item={item} 
                                type="item" 
                                isOwned={false}
                            />
                        ))}
                    </TabsContent>
                    <TabsContent value="evolution" className="mt-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.values(ITEMS).filter(item => item.type === 'evolution').map(item => (
                            <ItemCard 
                                key={item.id} 
                                item={item} 
                                type="item" 
                                isOwned={false}
                            />
                        ))}
                    </TabsContent>
                    <TabsContent value="outfits" className="mt-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {OUTFITS.map(item => (
                            <ItemCard 
                                key={item.id} 
                                item={item} 
                                type="outfit" 
                                isOwned={unlockedOutfits.includes(item.id)}
                            />
                        ))}
                    </TabsContent>
                    <TabsContent value="auras" className="mt-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {AURAS.map(item => (
                            <ItemCard 
                                key={item.id} 
                                item={item} 
                                type="aura" 
                                isOwned={unlockedAuras.includes(item.id)}
                            />
                        ))}
                    </TabsContent>
                </div>
            </Tabs>
          
          <div className="p-4 border-t border-slate-200 flex justify-center bg-slate-50">
            <Button onClick={onLeave} variant="outline" className="border-2 border-slate-400 text-slate-600 font-bold px-8">
              Close Shop
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}