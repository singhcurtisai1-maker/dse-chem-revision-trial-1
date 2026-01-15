import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, ArrowRight, Sparkles, Beaker, Target, Zap, Lock, Info, Star } from 'lucide-react';
import { ITEMS } from './GameConstants';

// Topic-specific drop items
export const TOPIC_DROPS = {
  'Topic 1 - Planet Earth': { id: 'earth_shard', name: 'Earth Shard', icon: '🌍', description: 'Fragment from planet Earth lessons' },
  'Topic 2 - Microscopic World (I)': { id: 'micro_lens', name: 'Micro Lens', icon: '🔬', description: 'Magnifying crystal' },
  'Topic 3 - Metals': { id: 'metal_ore', name: 'Metal Ore', icon: '⚙️', description: 'Raw metallic material' },
  'Topic 4 - Acids and Bases': { id: 'acid_vial', name: 'Acid Vial', icon: '🧪', description: 'Concentrated solution' },
  'Topic 5 - Fossil Fuels and Carbon Compounds': { id: 'carbon_dust', name: 'Carbon Dust', icon: '⚫', description: 'Pure carbon particles' },
  'Topic 6 - Microscopic World (II)': { id: 'quantum_bit', name: 'Quantum Bit', icon: '⚛️', description: 'Subatomic essence' },
  'Topic 7 - Redox Reactions, Chemical Cells and Electrolysis': { id: 'electron_spark', name: 'Electron Spark', icon: '⚡', description: 'Captured electrical energy' },
  'Topic 8 - Chemical Reactions and Energy': { id: 'energy_crystal', name: 'Energy Crystal', icon: '💎', description: 'Concentrated energy' },
  'Topic 9 - Rate of Reaction': { id: 'catalyst_powder', name: 'Catalyst Powder', icon: '✨', description: 'Speed enhancer' },
  'Topic 10 - Chemical Equilibrium': { id: 'balance_stone', name: 'Balance Stone', icon: '⚖️', description: 'Perfect equilibrium' },
  'Topic 11 - Chemistry of Carbon Compounds': { id: 'organic_essence', name: 'Organic Essence', icon: '🌿', description: 'Living chemistry' },
  'Topic 12 - Patterns in the Chemical World': { id: 'pattern_core', name: 'Pattern Core', icon: '🔮', description: 'Periodic wisdom' },
  'Mixed Review': { id: 'rainbow_shard', name: 'Rainbow Shard', icon: '🌈', description: 'Mixed knowledge essence' },
};

// Expanded recipes with topic drops
const RECIPES = {
  basic: [
    {
      result: 'super_potion',
      ingredients: { 'potion': 2 },
      cost: 0,
      description: 'Combine two potions into a stronger one'
    },
    {
      result: 'calcium',
      ingredients: { 'potion': 1, 'hint_lens': 1 },
      cost: 10,
      description: 'Boost attack power temporarily'
    },
    {
      result: 'paralysis_powder',
      ingredients: { 'hint_lens': 1, 'potion': 1 },
      cost: 10,
      description: 'May paralyze the enemy'
    },
    {
      result: 'great_ball',
      ingredients: { 'pokeball': 2 },
      cost: 50,
      description: 'Better catch rate than Poké Ball'
    },
    {
      result: 'ultra_ball',
      ingredients: { 'great_ball': 2 },
      cost: 100,
      description: 'Even better catch rate'
    },
  ],
  advanced: [
    {
      result: 'master_ball',
      ingredients: { 'ultra_ball': 3, 'rainbow_shard': 1 },
      cost: 500,
      description: '100% catch rate! Requires Mixed Review drop',
      unlockHint: 'Win Mixed Review battles for Rainbow Shards'
    },
    {
      result: 'fire_stone',
      ingredients: { 'energy_crystal': 2, 'carbon_dust': 1 },
      cost: 100,
      description: 'Evolves Fire-type Pokemon',
      unlockHint: 'Drops from Topic 5 & 8'
    },
    {
      result: 'water_stone',
      ingredients: { 'acid_vial': 2, 'micro_lens': 1 },
      cost: 100,
      description: 'Evolves Water-type Pokemon',
      unlockHint: 'Drops from Topic 2 & 4'
    },
    {
      result: 'thunder_stone',
      ingredients: { 'electron_spark': 2, 'quantum_bit': 1 },
      cost: 100,
      description: 'Evolves Electric-type Pokemon',
      unlockHint: 'Drops from Topic 6 & 7'
    },
    {
      result: 'leaf_stone',
      ingredients: { 'organic_essence': 2, 'earth_shard': 1 },
      cost: 100,
      description: 'Evolves Grass-type Pokemon',
      unlockHint: 'Drops from Topic 1 & 11'
    },
    {
      result: 'moon_stone',
      ingredients: { 'pattern_core': 1, 'balance_stone': 1 },
      cost: 150,
      description: 'Evolves certain Pokemon',
      unlockHint: 'Drops from Topic 10 & 12'
    },
    {
      result: 'link_cable',
      ingredients: { 'metal_ore': 2, 'electron_spark': 1, 'catalyst_powder': 1 },
      cost: 200,
      description: 'Evolves trade evolution Pokemon',
      unlockHint: 'Drops from Topic 3, 7 & 9'
    },
  ],
  special: [
    {
      id: 'lucky_egg',
      name: 'Lucky Egg',
      icon: '🥚',
      ingredients: { 'rainbow_shard': 2, 'energy_crystal': 1 },
      cost: 100,
      description: '+50% XP for next 3 battles',
      type: 'boost'
    },
    {
      id: 'amulet_coin',
      name: 'Amulet Coin', 
      icon: '🪙',
      ingredients: { 'metal_ore': 2, 'pattern_core': 1 },
      cost: 100,
      description: '+50% coins for next 3 battles',
      type: 'boost'
    },
    {
      id: 'max_revive',
      name: 'Max Revive',
      icon: '💎',
      ingredients: { 'super_potion': 2, 'balance_stone': 1, 'organic_essence': 1 },
      cost: 150,
      description: 'Fully restore HP in battle',
      type: 'battle'
    },
    {
      id: 'focus_sash',
      name: 'Focus Sash',
      icon: '🎗️',
      ingredients: { 'catalyst_powder': 2, 'quantum_bit': 1 },
      cost: 200,
      description: 'Survive one fatal hit with 1 HP',
      type: 'battle'
    },
  ],
  legendary: [
    {
      id: 'exp_all',
      name: 'Exp. All',
      icon: '📡',
      ingredients: { 'rainbow_shard': 3, 'quantum_bit': 2, 'pattern_core': 2 },
      cost: 500,
      description: 'All Pokemon gain XP from battles (permanent)',
      type: 'permanent'
    },
    {
      id: 'shiny_charm',
      name: 'Shiny Charm',
      icon: '✨',
      ingredients: { 'rainbow_shard': 5, 'energy_crystal': 3, 'balance_stone': 2 },
      cost: 1000,
      description: 'Increases rare drop chance by 25%',
      type: 'permanent'
    },
    {
      id: 'professors_letter',
      name: "Professor's Letter",
      icon: '📜',
      ingredients: { 'earth_shard': 1, 'micro_lens': 1, 'metal_ore': 1, 'acid_vial': 1, 'carbon_dust': 1, 'quantum_bit': 1 },
      cost: 300,
      description: 'Unlocks secret shop discounts',
      type: 'permanent'
    },
    {
      id: 'mega_stone',
      name: 'Mega Stone',
      icon: '🔮',
      ingredients: { 'rainbow_shard': 4, 'energy_crystal': 2, 'catalyst_powder': 2, 'electron_spark': 2 },
      cost: 800,
      description: 'Boost Pokemon stats by 20% in battle',
      type: 'battle'
    },
    {
      id: 'golden_pokeball',
      name: 'Golden Poké Ball',
      icon: '🏆',
      ingredients: { 'master_ball': 1, 'rainbow_shard': 3, 'metal_ore': 3 },
      cost: 1500,
      description: '100% catch + grants bonus XP to caught Pokemon',
      type: 'catch'
    },
  ]
};

export default function Crafting({ inventory, coins = 0, onCraft, onLeave }) {
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');

  const canCraft = (recipe) => {
    for (const [ingId, count] of Object.entries(recipe.ingredients)) {
      if ((inventory[ingId] || 0) < count) return false;
    }
    return true;
  };

  const hasAnyIngredient = (recipe) => {
    return Object.keys(recipe.ingredients).some(ingId => (inventory[ingId] || 0) > 0);
  };

  const getIngredientInfo = (ingId) => {
    // Check if it's a topic drop
    const topicDrop = Object.values(TOPIC_DROPS).find(d => d.id === ingId);
    if (topicDrop) return topicDrop;
    // Otherwise it's a regular item
    return ITEMS[ingId];
  };

  const RecipeCard = ({ recipe, isSpecial = false }) => {
    const resultItem = isSpecial ? recipe : ITEMS[recipe.result];
    const craftable = canCraft(recipe);
    const hasPartial = hasAnyIngredient(recipe);
    
    return (
      <div 
        onClick={() => setSelectedRecipe({ ...recipe, isSpecial })}
        className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
          selectedRecipe?.result === recipe.result || selectedRecipe?.id === recipe.id
            ? 'border-purple-500 bg-purple-50' 
            : craftable 
              ? 'border-green-300 bg-green-50 hover:bg-green-100' 
              : hasPartial
                ? 'border-yellow-300 bg-yellow-50 hover:bg-yellow-100'
                : 'border-slate-200 hover:bg-slate-50'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{isSpecial ? recipe.icon : resultItem?.icon}</span>
            <div>
              <span className="font-bold text-slate-700">{isSpecial ? recipe.name : resultItem?.name}</span>
              <div className="text-[10px] text-slate-500">{recipe.description}</div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {craftable && (
              <Badge className="bg-green-500 text-white text-[10px]">Ready!</Badge>
            )}
            {!craftable && hasPartial && (
              <Badge variant="outline" className="text-yellow-600 border-yellow-400 text-[10px]">Partial</Badge>
            )}
            {recipe.cost > 0 && (
              <span className="text-[10px] text-yellow-600 font-bold">+{recipe.cost} coins</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto h-full py-4 flex flex-col overflow-hidden">
      <Card className="border-4 border-slate-700 bg-white shadow-xl flex-1 flex flex-col overflow-hidden">
        <CardHeader className="bg-slate-800 text-white border-b-4 border-slate-700 flex flex-row justify-between items-center shrink-0 py-3">
          <CardTitle className="flex items-center gap-2 text-xl">
            <FlaskConical className="w-5 h-5" /> Chemistry Lab
          </CardTitle>
          <Button variant="ghost" className="text-slate-300 hover:text-white" onClick={onLeave}>
            Exit
          </Button>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-hidden flex flex-col min-h-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
            <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 shrink-0">
              <TabsList className="grid w-full grid-cols-5 h-8">
                <TabsTrigger value="basic" className="flex items-center gap-1 text-[10px] px-1 py-1 h-7">
                  <Beaker className="w-3 h-3" /> Basic
                </TabsTrigger>
                <TabsTrigger value="advanced" className="flex items-center gap-1 text-[10px] px-1 py-1 h-7">
                  <Zap className="w-3 h-3" /> Adv.
                </TabsTrigger>
                <TabsTrigger value="special" className="flex items-center gap-1 text-[10px] px-1 py-1 h-7">
                  <Sparkles className="w-3 h-3" /> Spec.
                </TabsTrigger>
                <TabsTrigger value="legendary" className="flex items-center gap-1 text-[10px] px-1 py-1 h-7">
                  <Star className="w-3 h-3" /> Leg.
                </TabsTrigger>
                <TabsTrigger value="materials" className="flex items-center gap-1 text-[10px] px-1 py-1 h-7">
                  <Target className="w-3 h-3" /> Mat.
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 p-4 min-h-0 overflow-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full min-h-[400px]">
                {/* Recipe List */}
                <div className="overflow-y-auto pr-2 min-h-0 max-h-full">
                  <TabsContent value="basic" className="mt-0">
                    <div className="space-y-2 pb-4">
                      <h3 className="font-bold text-slate-700 text-sm mb-2 sticky top-0 bg-white py-1 z-10">Basic Recipes</h3>
                      {RECIPES.basic.map((recipe, idx) => (
                        <RecipeCard key={idx} recipe={recipe} />
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="advanced" className="mt-0">
                    <div className="space-y-2 pb-4">
                      <h3 className="font-bold text-slate-700 text-sm mb-1 sticky top-0 bg-white py-1 z-10">Advanced Recipes</h3>
                      <p className="text-[10px] text-slate-500 mb-2">Requires topic drops from battles!</p>
                      {RECIPES.advanced.map((recipe, idx) => (
                        <RecipeCard key={idx} recipe={recipe} />
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="special" className="mt-0">
                    <div className="space-y-2 pb-4">
                      <h3 className="font-bold text-slate-700 text-sm mb-1 sticky top-0 bg-white py-1 z-10">Special Items</h3>
                      <p className="text-[10px] text-slate-500 mb-2">Powerful consumables!</p>
                      {RECIPES.special.map((recipe, idx) => (
                        <RecipeCard key={idx} recipe={recipe} isSpecial={true} />
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="legendary" className="mt-0">
                    <div className="space-y-2 pb-4">
                      <h3 className="font-bold text-yellow-700 text-sm mb-1 sticky top-0 bg-white py-1 z-10">⭐ Legendary Recipes</h3>
                      <p className="text-[10px] text-slate-500 mb-2">Ultimate items requiring rare materials!</p>
                      {RECIPES.legendary.map((recipe, idx) => (
                        <RecipeCard key={idx} recipe={recipe} isSpecial={true} />
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="materials" className="mt-0">
                    <div className="space-y-2 pb-4">
                      <h3 className="font-bold text-slate-700 text-sm mb-1 sticky top-0 bg-white py-1 z-10">Your Materials</h3>
                      <p className="text-[10px] text-slate-500 mb-2">Win battles to earn topic drops!</p>
                      <div className="grid gap-2">
                        {Object.entries(TOPIC_DROPS).map(([topic, drop]) => {
                          const count = inventory[drop.id] || 0;
                          return (
                            <div key={drop.id} className={`flex items-center justify-between p-2 rounded border ${count > 0 ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                              <div className="flex items-center gap-2">
                                <span className="text-lg">{drop.icon}</span>
                                <div>
                                  <div className="font-bold text-xs">{drop.name}</div>
                                  <div className="text-[8px] text-slate-500">{topic.split(' - ')[0]}</div>
                                </div>
                              </div>
                              <Badge className={`text-[10px] ${count > 0 ? 'bg-green-500' : 'bg-slate-300'}`}>
                                x{count}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </TabsContent>
                </div>

                {/* Crafting Area */}
                <div className="bg-slate-100 rounded-xl p-4 border-2 border-slate-300 flex flex-col items-center justify-center text-center overflow-y-auto min-h-[300px]">
                  {selectedRecipe ? (
                    <div className="space-y-4 w-full">
                      <div className="flex justify-center items-center gap-3 flex-wrap">
                        {/* Ingredients */}
                        <div className="flex flex-col gap-1">
                          {Object.entries(selectedRecipe.ingredients).map(([id, count]) => {
                            const ingInfo = getIngredientInfo(id);
                            const owned = inventory[id] || 0;
                            const hasEnough = owned >= count;
                            return (
                              <div key={id} className={`flex items-center gap-1 text-xs font-bold ${hasEnough ? 'text-slate-700' : 'text-red-500'}`}>
                                <span>{ingInfo?.icon} {ingInfo?.name}</span>
                                <span>x{count}</span>
                                <span className={`text-[10px] ${hasEnough ? 'text-green-600' : 'text-red-400'}`}>
                                  ({owned}/{count})
                                </span>
                              </div>
                            );
                          })}
                          {selectedRecipe.cost > 0 && (
                            <div className={`flex items-center gap-1 text-xs font-bold ${coins >= selectedRecipe.cost ? 'text-yellow-600' : 'text-red-500'}`}>
                              <span>💰 Coins</span>
                              <span>x{selectedRecipe.cost}</span>
                            </div>
                          )}
                        </div>
                        
                        <ArrowRight className="text-slate-400 w-4 h-4" />
                        
                        {/* Result */}
                        <div className="flex flex-col items-center">
                          <span className="text-3xl mb-1">
                            {selectedRecipe.isSpecial ? selectedRecipe.icon : ITEMS[selectedRecipe.result]?.icon}
                          </span>
                          <span className="font-black text-purple-700 text-sm">
                            {selectedRecipe.isSpecial ? selectedRecipe.name : ITEMS[selectedRecipe.result]?.name}
                          </span>
                        </div>
                      </div>

                      {selectedRecipe.unlockHint && !canCraft(selectedRecipe) && (
                        <div className="flex items-center gap-2 text-[10px] text-amber-600 bg-amber-50 p-2 rounded">
                          <Info className="w-3 h-3" />
                          {selectedRecipe.unlockHint}
                        </div>
                      )}

                      <Button 
                        onClick={() => {
                          onCraft(selectedRecipe);
                          setSelectedRecipe(null);
                        }}
                        disabled={!canCraft(selectedRecipe) || (selectedRecipe.cost > 0 && coins < selectedRecipe.cost)}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Sparkles className="mr-2 w-4 h-4" /> Combine!
                      </Button>
                    </div>
                  ) : (
                    <div className="text-slate-400">
                      <FlaskConical className="w-12 h-12 mx-auto mb-2 opacity-20" />
                      <p className="text-sm">Select a recipe to start experimenting</p>
                      <p className="text-xs mt-1">Win battles to earn materials!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}