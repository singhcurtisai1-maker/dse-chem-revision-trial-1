// Expanded Evolution System with friendship, branching, and trading
import React from 'react';
import { 
  NEW_POKEMON, 
  NEW_EVOLUTION_ITEMS, 
  FRIENDSHIP_EVOLUTION_REQUIREMENTS, 
  BRANCHING_EVOLUTIONS,
  ADDITIONAL_EEVEELUTIONS,
  TRADE_EVOLUTIONS
} from './ExpandedPokemonData';

// Extended evolution chains including new Pokemon (standalone, no circular imports)
export const EXTENDED_EVOLUTION_CHAINS = {
  
  // New Gen 1 additions
  gastly: { evolvesTo: 'haunter', evolveLevel: 25, item: null },
  haunter: { evolvesTo: 'gengar', evolveLevel: 35, item: 'link_cable' },
  machop: { evolvesTo: 'machoke', evolveLevel: 28, item: null },
  machoke: { evolvesTo: 'machamp', evolveLevel: 35, item: 'link_cable' },
  magikarp: { evolvesTo: 'gyarados', evolveLevel: 20, item: null },
  dratini: { evolvesTo: 'dragonair', evolveLevel: 30, item: null },
  dragonair: { evolvesTo: 'dragonite', evolveLevel: 55, item: null },
  
  // Gen 2 starters
  cyndaquil: { evolvesTo: 'quilava', evolveLevel: 14, item: null },
  quilava: { evolvesTo: 'typhlosion', evolveLevel: 36, item: null },
  totodile: { evolvesTo: 'croconaw', evolveLevel: 18, item: null },
  croconaw: { evolvesTo: 'feraligatr', evolveLevel: 30, item: null },
  
  // Togepi line (friendship)
  togepi: { evolvesTo: 'togetic', evolveLevel: 1, item: null, method: 'friendship', friendshipReq: 220 },
  togetic: { evolvesTo: 'togekiss', evolveLevel: 1, item: 'shiny_stone' },
  
  // Electric line
  mareep: { evolvesTo: 'flaaffy', evolveLevel: 15, item: null },
  flaaffy: { evolvesTo: 'ampharos', evolveLevel: 30, item: null },
  
  // Wooper line
  wooper: { evolvesTo: 'quagsire', evolveLevel: 20, item: null },
  
  // Dark types
  murkrow: { evolvesTo: 'honchkrow', evolveLevel: 1, item: 'dusk_stone' },
  misdreavus: { evolvesTo: 'mismagius', evolveLevel: 1, item: 'dusk_stone' },
  sneasel: { evolvesTo: 'weavile', evolveLevel: 1, item: 'razor_claw', method: 'friendship_night', friendshipReq: 200 },
  
  // Normal types
  teddiursa: { evolvesTo: 'ursaring', evolveLevel: 30, item: null },
  
  // Houndour line
  houndour: { evolvesTo: 'houndoom', evolveLevel: 24, item: null },
  
  // Tyranitar line
  larvitar: { evolvesTo: 'pupitar', evolveLevel: 30, item: null },
  pupitar: { evolvesTo: 'tyranitar', evolveLevel: 55, item: null },
  
  // Ralts line (branching)
  ralts: { evolvesTo: 'kirlia', evolveLevel: 20, item: null },
  kirlia: { 
    evolvesTo: 'gardevoir', 
    evolveLevel: 30, 
    item: null,
    specialEvolutions: {
      dawn_stone: 'gallade' // Male only
    }
  },
  
  // Steel types
  aron: { evolvesTo: 'lairon', evolveLevel: 32, item: null },
  lairon: { evolvesTo: 'aggron', evolveLevel: 42, item: null },
  beldum: { evolvesTo: 'metang', evolveLevel: 20, item: null },
  metang: { evolvesTo: 'metagross', evolveLevel: 45, item: null },
  
  // Dragon types
  bagon: { evolvesTo: 'shelgon', evolveLevel: 30, item: null },
  shelgon: { evolvesTo: 'salamence', evolveLevel: 50, item: null },
  
  // Eevee (expanded with all eeveelutions)
  eevee: { 
    evolvesTo: null, 
    evolveLevel: 15, 
    specialEvolutions: {
      water_stone: 'vaporeon',
      fire_stone: 'flareon',
      thunder_stone: 'jolteon',
      leaf_stone: 'leafeon',
      ice_stone: 'glaceon',
    },
    friendshipEvolutions: {
      day: 'espeon',
      night: 'umbreon',
      fairy: 'sylveon'
    }
  },
  
  // Slowpoke branching
  slowpoke: {
    evolvesTo: 'slowbro',
    evolveLevel: 37,
    item: null,
    specialEvolutions: {
      kings_rock: 'slowking' // Trade with item
    }
  },
  
  // Poliwhirl branching
  poliwhirl: {
    evolvesTo: null,
    evolveLevel: 25,
    specialEvolutions: {
      water_stone: 'poliwrath',
      kings_rock: 'politoed' // Trade with item
    }
  },
  
  // Gloom branching
  gloom: {
    evolvesTo: null,
    evolveLevel: 21,
    specialEvolutions: {
      leaf_stone: 'vileplume',
      sun_stone: 'bellossom'
    }
  },
};

// All evolved Pokemon including new ones (standalone, no circular imports)
export const ALL_EVOLVED_POKEMON = {
  ...ADDITIONAL_EEVEELUTIONS,
  ...TRADE_EVOLUTIONS,
  
  // New evolution targets
  togekiss: {
    id: 'togekiss', name: '波克基斯 (Togekiss)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/468.png',
    unlockReq: 'Evolve Togetic', type: 'Fairy',
    stats: { hp: 42, atk: 5, def: 8, spd: 7, spatk: 10, spdef: 10 },
    ability: { name: 'Serene Grace', desc: 'Doubles secondary effect chances' }
  },
  honchkrow: {
    id: 'honchkrow', name: '烏鴉頭頭 (Honchkrow)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/430.png',
    unlockReq: 'Evolve Murkrow', type: 'Dark',
    stats: { hp: 45, atk: 10, def: 5, spd: 6, spatk: 9, spdef: 5 },
    ability: { name: 'Super Luck', desc: 'Heightened critical ratio' }
  },
  mismagius: {
    id: 'mismagius', name: '夢妖魔 (Mismagius)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/429.png',
    unlockReq: 'Evolve Misdreavus', type: 'Ghost',
    stats: { hp: 35, atk: 5, def: 5, spd: 9, spatk: 10, spdef: 10 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' }
  },
  weavile: {
    id: 'weavile', name: '瑪狃拉 (Weavile)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/461.png',
    unlockReq: 'Evolve Sneasel', type: 'Dark',
    stats: { hp: 35, atk: 10, def: 6, spd: 10, spatk: 5, spdef: 7 },
    ability: { name: 'Pressure', desc: 'Raises enemy PP usage' }
  },
  gallade: {
    id: 'gallade', name: '艾路雷朵 (Gallade)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/475.png',
    unlockReq: 'Evolve Kirlia (Male + Dawn Stone)', type: 'Fighting',
    stats: { hp: 34, atk: 10, def: 6, spd: 7, spatk: 6, spdef: 10 },
    ability: { name: 'Steadfast', desc: 'Speed rises when flinched' }
  },
  togetic: {
    id: 'togetic', name: '波克基古 (Togetic)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/176.png',
    unlockReq: 'Evolve Togepi (Friendship)', type: 'Fairy',
    stats: { hp: 28, atk: 4, def: 8, spd: 4, spatk: 7, spdef: 10 },
    ability: { name: 'Serene Grace', desc: 'Doubles secondary effect chances' }
  },
  quagsire: {
    id: 'quagsire', name: '沼王 (Quagsire)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/195.png',
    unlockReq: 'Evolve Wooper', type: 'Water',
    stats: { hp: 40, atk: 7, def: 7, spd: 3, spatk: 5, spdef: 6 },
    ability: { name: 'Water Absorb', desc: 'Heals from Water moves' }
  },
  ursaring: {
    id: 'ursaring', name: '圈圈熊 (Ursaring)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/217.png',
    unlockReq: 'Evolve Teddiursa', type: 'Normal',
    stats: { hp: 45, atk: 10, def: 6, spd: 5, spatk: 6, spdef: 6 },
    ability: { name: 'Guts', desc: 'Attack rises when statused' }
  },
  houndoom: {
    id: 'houndoom', name: '黑魯加 (Houndoom)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/229.png',
    unlockReq: 'Evolve Houndour', type: 'Fire',
    stats: { hp: 35, atk: 8, def: 4, spd: 9, spatk: 9, spdef: 7 },
    ability: { name: 'Flash Fire', desc: 'Immune to Fire, powers up own Fire' }
  },
  pupitar: {
    id: 'pupitar', name: '沙基拉斯 (Pupitar)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/247.png',
    unlockReq: 'Evolve Larvitar', type: 'Rock',
    stats: { hp: 35, atk: 7, def: 7, spd: 5, spatk: 5, spdef: 5 },
    ability: { name: 'Shed Skin', desc: 'May heal status each turn' }
  },
  tyranitar: {
    id: 'tyranitar', name: '班基拉斯 (Tyranitar)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/248.png',
    unlockReq: 'Evolve Pupitar', type: 'Rock',
    stats: { hp: 50, atk: 10, def: 9, spd: 6, spatk: 8, spdef: 8 },
    ability: { name: 'Sand Stream', desc: 'Summons sandstorm' }
  },
  kirlia: {
    id: 'kirlia', name: '奇魯莉安 (Kirlia)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/281.png',
    unlockReq: 'Evolve Ralts', type: 'Psychic',
    stats: { hp: 22, atk: 4, def: 4, spd: 5, spatk: 7, spdef: 5 },
    ability: { name: 'Synchronize', desc: 'Passes status to foe' }
  },
  gardevoir: {
    id: 'gardevoir', name: '沙奈朵 (Gardevoir)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/282.png',
    unlockReq: 'Evolve Kirlia', type: 'Psychic',
    stats: { hp: 34, atk: 6, def: 6, spd: 7, spatk: 10, spdef: 10 },
    ability: { name: 'Synchronize', desc: 'Passes status to foe' }
  },
  lairon: {
    id: 'lairon', name: '可多拉 (Lairon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/305.png',
    unlockReq: 'Evolve Aron', type: 'Steel',
    stats: { hp: 32, atk: 8, def: 10, spd: 3, spatk: 4, spdef: 4 },
    ability: { name: 'Sturdy', desc: 'Cannot be KOed in one hit' }
  },
  aggron: {
    id: 'aggron', name: '波士可多拉 (Aggron)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/306.png',
    unlockReq: 'Evolve Lairon', type: 'Steel',
    stats: { hp: 40, atk: 9, def: 10, spd: 4, spatk: 5, spdef: 5 },
    ability: { name: 'Sturdy', desc: 'Cannot be KOed in one hit' }
  },
  metang: {
    id: 'metang', name: '金屬怪 (Metang)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/375.png',
    unlockReq: 'Evolve Beldum', type: 'Steel',
    stats: { hp: 30, atk: 7, def: 9, spd: 4, spatk: 5, spdef: 7 },
    ability: { name: 'Clear Body', desc: 'Prevents stat reduction' }
  },
  metagross: {
    id: 'metagross', name: '巨金怪 (Metagross)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/376.png',
    unlockReq: 'Evolve Metang', type: 'Steel',
    stats: { hp: 40, atk: 10, def: 10, spd: 6, spatk: 8, spdef: 8 },
    ability: { name: 'Clear Body', desc: 'Prevents stat reduction' }
  },
  shelgon: {
    id: 'shelgon', name: '甲殼龍 (Shelgon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/372.png',
    unlockReq: 'Evolve Bagon', type: 'Dragon',
    stats: { hp: 32, atk: 7, def: 8, spd: 4, spatk: 5, spdef: 4 },
    ability: { name: 'Rock Head', desc: 'Prevents recoil damage' }
  },
  salamence: {
    id: 'salamence', name: '暴飛龍 (Salamence)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/373.png',
    unlockReq: 'Evolve Shelgon', type: 'Dragon',
    stats: { hp: 45, atk: 10, def: 7, spd: 9, spatk: 9, spdef: 7 },
    ability: { name: 'Intimidate', desc: 'Lowers enemy Attack' }
  },
  quilava: {
    id: 'quilava', name: '火岩鼠 (Quilava)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/156.png',
    unlockReq: 'Evolve Cyndaquil', type: 'Fire',
    stats: { hp: 28, atk: 6, def: 5, spd: 8, spatk: 8, spdef: 6 },
    ability: { name: 'Blaze', desc: 'Boosts Fire moves at low HP' }
  },
  croconaw: {
    id: 'croconaw', name: '藍鱷 (Croconaw)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/159.png',
    unlockReq: 'Evolve Totodile', type: 'Water',
    stats: { hp: 32, atk: 8, def: 7, spd: 5, spatk: 5, spdef: 6 },
    ability: { name: 'Torrent', desc: 'Boosts Water moves at low HP' }
  },
  feraligatr: {
    id: 'feraligatr', name: '大力鱷 (Feraligatr)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/160.png',
    unlockReq: 'Evolve Croconaw', type: 'Water',
    stats: { hp: 42, atk: 10, def: 8, spd: 6, spatk: 6, spdef: 7 },
    ability: { name: 'Sheer Force', desc: 'Boosts moves with extra effects' }
  },
  flaaffy: {
    id: 'flaaffy', name: '茸茸羊 (Flaaffy)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/180.png',
    unlockReq: 'Evolve Mareep', type: 'Electric',
    stats: { hp: 30, atk: 5, def: 5, spd: 4, spatk: 8, spdef: 6 },
    ability: { name: 'Static', desc: 'May paralyze on contact' }
  },
  ampharos: {
    id: 'ampharos', name: '電龍 (Ampharos)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/181.png',
    unlockReq: 'Evolve Flaaffy', type: 'Electric',
    stats: { hp: 40, atk: 6, def: 7, spd: 5, spatk: 10, spdef: 8 },
    ability: { name: 'Static', desc: 'May paralyze on contact' }
  },
  haunter: {
    id: 'haunter', name: '鬼斯通 (Haunter)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/93.png',
    unlockReq: 'Evolve Gastly', type: 'Ghost',
    stats: { hp: 22, atk: 4, def: 4, spd: 9, spatk: 10, spdef: 5 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' }
  },
  machoke: {
    id: 'machoke', name: '豪力 (Machoke)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/67.png',
    unlockReq: 'Evolve Machop', type: 'Fighting',
    stats: { hp: 35, atk: 9, def: 6, spd: 5, spatk: 4, spdef: 5 },
    ability: { name: 'Guts', desc: 'Attack rises when statused' }
  },
  dragonair: {
    id: 'dragonair', name: '哈克龍 (Dragonair)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/148.png',
    unlockReq: 'Evolve Dratini', type: 'Dragon',
    stats: { hp: 32, atk: 7, def: 6, spd: 6, spatk: 7, spdef: 6 },
    ability: { name: 'Shed Skin', desc: 'May heal status each turn' }
  },
};

// Helper function to get all available evolution paths for a Pokemon
export const getEvolutionPaths = (pokemonId, level, inventory = {}, friendship = 0) => {
  const chain = EXTENDED_EVOLUTION_CHAINS[pokemonId];
  if (!chain) return [];
  
  const paths = [];
  
  // Check standard level-up evolution
  if (chain.evolvesTo && level >= (chain.evolveLevel || 0)) {
    if (!chain.item) {
      paths.push({
        target: chain.evolvesTo,
        method: 'level',
        description: `Level up (Lv.${chain.evolveLevel})`
      });
    } else if (chain.item && inventory[chain.item] > 0) {
      paths.push({
        target: chain.evolvesTo,
        method: 'item',
        item: chain.item,
        description: `Use ${chain.item.replace('_', ' ')}`
      });
    }
  }
  
  // Check special/item evolutions
  if (chain.specialEvolutions) {
    for (const [itemId, targetId] of Object.entries(chain.specialEvolutions)) {
      if (inventory[itemId] > 0 && level >= (chain.evolveLevel || 0)) {
        paths.push({
          target: targetId,
          method: 'item',
          item: itemId,
          description: `Use ${itemId.replace('_', ' ')}`
        });
      }
    }
  }
  
  // Check friendship evolutions
  if (chain.method === 'friendship' && friendship >= (chain.friendshipReq || 220)) {
    paths.push({
      target: chain.evolvesTo,
      method: 'friendship',
      description: 'High Friendship'
    });
  }
  
  // Check friendship evolutions with time of day
  if (chain.friendshipEvolutions && friendship >= 220) {
    const hour = new Date().getHours();
    const isDay = hour >= 6 && hour < 18;
    
    if (isDay && chain.friendshipEvolutions.day) {
      paths.push({
        target: chain.friendshipEvolutions.day,
        method: 'friendship_day',
        description: 'High Friendship (Day)'
      });
    }
    if (!isDay && chain.friendshipEvolutions.night) {
      paths.push({
        target: chain.friendshipEvolutions.night,
        method: 'friendship_night',
        description: 'High Friendship (Night)'
      });
    }
    // Sylveon requires knowing a fairy move (simplified)
    if (chain.friendshipEvolutions.fairy) {
      paths.push({
        target: chain.friendshipEvolutions.fairy,
        method: 'friendship_fairy',
        description: 'High Friendship + Fairy Move'
      });
    }
  }
  
  return paths;
};

// Check if Pokemon can evolve
export const canEvolveExtended = (pokemonId, level, inventory = {}, friendship = 0) => {
  const paths = getEvolutionPaths(pokemonId, level, inventory, friendship);
  return paths.length > 0;
};

// Get evolved Pokemon data
export const getEvolvedPokemonData = (targetId) => {
  return ALL_EVOLVED_POKEMON[targetId] || null;
};

// Calculate friendship gain
export const calculateFriendshipGain = (action) => {
  const gains = {
    battle_win: 3,
    battle_loss: 1,
    level_up: 5,
    walk_together: 1,
    feed_berry: 2,
    use_vitamin: 3,
    catch: 70, // Base friendship
  };
  return gains[action] || 0;
};

// Format evolution requirements for display
export const formatEvolutionRequirements = (pokemonId) => {
  const chain = EXTENDED_EVOLUTION_CHAINS[pokemonId];
  if (!chain) return [];
  
  const requirements = [];
  
  if (chain.evolvesTo) {
    if (chain.item) {
      requirements.push({
        target: chain.evolvesTo,
        text: `Use ${chain.item.replace('_', ' ')} at Lv.${chain.evolveLevel}+`,
        type: 'item'
      });
    } else if (chain.method === 'friendship') {
      requirements.push({
        target: chain.evolvesTo,
        text: `High Friendship (${chain.friendshipReq}+)`,
        type: 'friendship'
      });
    } else {
      requirements.push({
        target: chain.evolvesTo,
        text: `Level up to Lv.${chain.evolveLevel}`,
        type: 'level'
      });
    }
  }
  
  if (chain.specialEvolutions) {
    for (const [itemId, targetId] of Object.entries(chain.specialEvolutions)) {
      requirements.push({
        target: targetId,
        text: `Use ${itemId.replace('_', ' ')}`,
        type: 'item'
      });
    }
  }
  
  if (chain.friendshipEvolutions) {
    if (chain.friendshipEvolutions.day) {
      requirements.push({
        target: chain.friendshipEvolutions.day,
        text: 'High Friendship during Day',
        type: 'friendship'
      });
    }
    if (chain.friendshipEvolutions.night) {
      requirements.push({
        target: chain.friendshipEvolutions.night,
        text: 'High Friendship during Night',
        type: 'friendship'
      });
    }
    if (chain.friendshipEvolutions.fairy) {
      requirements.push({
        target: chain.friendshipEvolutions.fairy,
        text: 'High Friendship + Fairy Move',
        type: 'friendship'
      });
    }
  }
  
  return requirements;
};

export default {
  EXTENDED_EVOLUTION_CHAINS,
  ALL_EVOLVED_POKEMON,
  getEvolutionPaths,
  canEvolveExtended,
  getEvolvedPokemonData,
  calculateFriendshipGain,
  formatEvolutionRequirements,
};