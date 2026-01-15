import React from 'react';

export const ITEMS = {
  potion: {
    id: 'potion',
    name: 'Potion',
    description: 'Restores 2 HP',
    price: 50,
    icon: '🧪',
    type: 'battle',
    effect: (player, setPlayer) => {
      setPlayer(p => ({ ...p, hp: Math.min(p.maxHp, p.hp + 2) }));
      return "Used Potion! Recovered 2 HP.";
    }
  },
  super_potion: {
    id: 'super_potion',
    name: 'Super Potion',
    description: 'Restores 5 HP',
    price: 100,
    icon: '🍷',
    type: 'battle',
    effect: (player, setPlayer) => {
      setPlayer(p => ({ ...p, hp: Math.min(p.maxHp, p.hp + 5) }));
      return "Used Super Potion! Recovered 5 HP.";
    }
  },
  hint_lens: {
    id: 'hint_lens',
    name: 'Hint Lens',
    description: 'Removes 1 wrong option',
    price: 75,
    icon: '🔍',
    type: 'battle',
    effect: (player, setPlayer, gameState, helpers) => {
        if (helpers && helpers.removeWrongOption) {
            helpers.removeWrongOption();
            return "Used Hint Lens! A wrong option was removed.";
        }
        return "It had no effect...";
    }
  },
  paralysis_powder: {
    id: 'paralysis_powder',
    name: 'Stun Spore',
    description: 'Enemy might miss next attack',
    price: 50,
    icon: '✨',
    type: 'battle',
    effect: (player, setPlayer, gameState, helpers) => {
       if (helpers && helpers.applyStatus) {
           helpers.applyStatus('enemy', 'paralysis');
           return "Threw Stun Spore! Enemy is paralyzed!";
       }
       return "No effect.";
    }
  },
  calcium: {
    id: 'calcium',
    name: 'Calcium',
    description: 'Next attack deals 2x damage',
    price: 60,
    icon: '💊',
    type: 'battle',
    effect: (player, setPlayer, gameState, helpers) => {
        if (helpers && helpers.applyStatus) {
            helpers.applyStatus('player', 'attack_boost');
            return "Used Calcium! Attack power rose sharply!";
        }
        return "No effect.";
    }
  },
  // Catch Items
  pokeball: {
    id: 'pokeball',
    name: 'Poké Ball',
    description: '+1 catch attempt (30% base rate)',
    price: 100,
    icon: '🔴',
    type: 'catch',
    catchBonus: 0,
    extraAttempts: 1
  },
  great_ball: {
    id: 'great_ball',
    name: 'Great Ball',
    description: '+1 catch attempt (50% base rate)',
    price: 200,
    icon: '🔵',
    type: 'catch',
    catchBonus: 20,
    extraAttempts: 1
  },
  ultra_ball: {
    id: 'ultra_ball',
    name: 'Ultra Ball',
    description: '+1 catch attempt (70% base rate)',
    price: 400,
    icon: '🟡',
    type: 'catch',
    catchBonus: 40,
    extraAttempts: 1
  },
  master_ball: {
    id: 'master_ball',
    name: 'Master Ball',
    description: '100% catch rate guaranteed!',
    price: 2000,
    icon: '🟣',
    type: 'catch',
    catchBonus: 70,
    extraAttempts: 1
  },
  lure: {
    id: 'lure',
    name: 'Lure',
    description: '+15% catch rate for all attempts',
    price: 80,
    icon: '🎣',
    type: 'catch_boost',
    catchBonus: 15
  },
  golden_razz: {
    id: 'golden_razz',
    name: 'Golden Razz Berry',
    description: '+25% catch rate for all attempts',
    price: 150,
    icon: '🍇',
    type: 'catch_boost',
    catchBonus: 25
  },
  // Evolution Items
  fire_stone: {
    id: 'fire_stone',
    name: 'Fire Stone',
    description: 'Evolves Fire-type Pokemon (Vulpix, Growlithe, Eevee)',
    price: 500,
    icon: '🔥',
    type: 'evolution'
  },
  water_stone: {
    id: 'water_stone',
    name: 'Water Stone',
    description: 'Evolves Water-type Pokemon (Poliwhirl, Eevee)',
    price: 500,
    icon: '💧',
    type: 'evolution'
  },
  thunder_stone: {
    id: 'thunder_stone',
    name: 'Thunder Stone',
    description: 'Evolves Electric-type Pokemon (Pikachu, Eevee)',
    price: 500,
    icon: '⚡',
    type: 'evolution'
  },
  leaf_stone: {
    id: 'leaf_stone',
    name: 'Leaf Stone',
    description: 'Evolves Grass-type Pokemon (Gloom)',
    price: 500,
    icon: '🍃',
    type: 'evolution'
  },
  moon_stone: {
    id: 'moon_stone',
    name: 'Moon Stone',
    description: 'Evolves certain Pokemon (Clefairy, Jigglypuff)',
    price: 500,
    icon: '🌙',
    type: 'evolution'
  },
  link_cable: {
    id: 'link_cable',
    name: 'Link Cable',
    description: 'Evolves trade evolution Pokemon (Kadabra, Graveler, Haunter, Machoke)',
    price: 800,
    icon: '🔗',
    type: 'evolution'
  },
  metal_coat: {
    id: 'metal_coat',
    name: 'Metal Coat',
    description: 'Evolves Steel-type Pokemon (Scyther, Onix)',
    price: 600,
    icon: '🛡️',
    type: 'evolution'
  },
  upgrade: {
    id: 'upgrade',
    name: 'Upgrade',
    description: 'Evolves Porygon',
    price: 700,
    icon: '💾',
    type: 'evolution'
  },
  dubious_disc: {
    id: 'dubious_disc',
    name: 'Dubious Disc',
    description: 'Evolves Porygon2',
    price: 900,
    icon: '💿',
    type: 'evolution'
  },
  electirizer: {
    id: 'electirizer',
    name: 'Electirizer',
    description: 'Evolves Electabuzz',
    price: 800,
    icon: '🔌',
    type: 'evolution'
  },
  magmarizer: {
    id: 'magmarizer',
    name: 'Magmarizer',
    description: 'Evolves Magmar',
    price: 800,
    icon: '🌋',
    type: 'evolution'
  },
  // New evolution items
  shiny_stone: {
    id: 'shiny_stone',
    name: 'Shiny Stone',
    description: 'Evolves Togetic, Roselia, Minccino',
    price: 500,
    icon: '💎',
    type: 'evolution'
  },
  dusk_stone: {
    id: 'dusk_stone',
    name: 'Dusk Stone',
    description: 'Evolves Murkrow, Misdreavus, Lampent',
    price: 500,
    icon: '🌑',
    type: 'evolution'
  },
  dawn_stone: {
    id: 'dawn_stone',
    name: 'Dawn Stone',
    description: 'Evolves male Kirlia, female Snorunt',
    price: 500,
    icon: '🌅',
    type: 'evolution'
  },
  razor_claw: {
    id: 'razor_claw',
    name: 'Razor Claw',
    description: 'Evolves Sneasel at night with high friendship',
    price: 600,
    icon: '🦴',
    type: 'evolution'
  },
  ice_stone: {
    id: 'ice_stone',
    name: 'Ice Stone',
    description: 'Evolves Eevee to Glaceon, Alolan Vulpix/Sandshrew',
    price: 500,
    icon: '❄️',
    type: 'evolution'
  },
  sun_stone: {
    id: 'sun_stone',
    name: 'Sun Stone',
    description: 'Evolves Gloom to Bellossom, Sunkern, others',
    price: 500,
    icon: '☀️',
    type: 'evolution'
  },
  kings_rock: {
    id: 'kings_rock',
    name: "King's Rock",
    description: 'Evolves Slowpoke to Slowking, Poliwhirl to Politoed when traded',
    price: 700,
    icon: '👑',
    type: 'evolution'
  },
  // Friendship items
  soothe_bell: {
    id: 'soothe_bell',
    name: 'Soothe Bell',
    description: 'Pokemon holding this gains 50% more friendship',
    price: 300,
    icon: '🔔',
    type: 'held'
  },
  friendship_berry: {
    id: 'friendship_berry',
    name: 'Friendship Berry',
    description: 'Instantly gain 30 friendship points',
    price: 150,
    icon: '🫐',
    type: 'consumable',
    effect: (player, setPlayer, pokemon) => {
      return { friendshipGain: 30 };
    }
  }
};

export const OUTFITS = [
  { id: 'default_trainer', name: '新手訓練員', seed: 'trainer1', price: 0, description: '標準訓練員裝備。' },
  { id: 'red_cap', name: '王牌訓練員', seed: 'Ash', price: 500, description: '為了成為最強的人！' },
  { id: 'blue_ace', name: '帥氣訓練員', seed: 'Blue', price: 500, description: '再見啦！' },
  { id: 'lass', name: '淑女', seed: 'Misty', price: 300, description: '可愛又堅定。' },
  { id: 'hiker', name: '登山客', seed: 'Brock', price: 300, description: '熱愛岩石系。' },
  { id: 'scientist', name: '科學家', seed: 'Oak', price: 800, description: '真正的化學大師。' },
  { id: 'gentleman', name: '紳士', seed: 'Giovanni', price: 1000, description: '優雅又危險。' },
  { id: 'black_belt', name: '空手道王', seed: 'Bruno', price: 600, description: '自律又強壯。' },
];

export const AURAS = [
  { id: 'none', name: 'None', color: 'transparent', price: 0, description: 'No aura.' },
  { id: '#ef4444', name: 'Rage (Red)', color: '#ef4444', price: 200, description: 'Fiery aura of determination.' },
  { id: '#3b82f6', name: 'Calm (Blue)', color: '#3b82f6', price: 200, description: 'Cool and calculated.' },
  { id: '#22c55e', name: 'Nature (Green)', color: '#22c55e', price: 200, description: 'One with nature.' },
  { id: '#eab308', name: 'Power (Gold)', color: '#eab308', price: 500, description: 'Radiating pure energy.' },
  { id: '#a855f7', name: 'Mystic (Purple)', color: '#a855f7', price: 500, description: 'Mysterious and magical.' },
  { id: '#ffffff', name: 'Divine (White)', color: '#ffffff', price: 1000, description: 'Blinding light of perfection.' },
  { id: '#000000', name: 'Shadow (Black)', color: '#000000', price: 1000, description: 'Darkness consumes all.' },
];

export const SPRITES = {
  player: {
    pikachu: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
    bulbasaur: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png",
    charmander: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png",
    squirtle: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png",
    jigglypuff: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/39.png",
    eevee: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/133.png",
    psyduck: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/54.png",
    meowth: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/52.png",
    vulpix: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/37.png",
    growlithe: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/58.png",
    poliwag: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/60.png",
    lapras: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/131.png",
    oddish: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/43.png",
    chikorita: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/152.png",
    magnemite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/81.png",
    jolteon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/135.png",
    abra: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/63.png",
    mew: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/151.png",
    // New Pokemon
    gengar: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/94.png",
    snorlax: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/143.png",
    dragonite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/149.png",
    alakazam: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/65.png",
    machamp: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/68.png",
    gyarados: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/130.png",
    arcanine: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/59.png",
    ninetales: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/38.png",
    vaporeon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/134.png",
    flareon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/136.png",
    espeon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/196.png",
    umbreon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/197.png",
    scyther: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/123.png",
    electabuzz: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/125.png",
    magmar: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/126.png",
    ditto: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/132.png",
    porygon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/137.png",
    chansey: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/113.png",
    clefairy: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/35.png",
    slowpoke: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/79.png",
    // New expanded Pokemon
    gastly: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/92.png",
    haunter: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/93.png",
    machop: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/66.png",
    machoke: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/67.png",
    magikarp: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/129.png",
    dratini: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/147.png",
    dragonair: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/148.png",
    cyndaquil: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/155.png",
    quilava: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/156.png",
    totodile: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/158.png",
    croconaw: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/159.png",
    feraligatr: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/160.png",
    togepi: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/175.png",
    togetic: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/176.png",
    togekiss: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/468.png",
    mareep: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/179.png",
    flaaffy: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/180.png",
    ampharos: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/181.png",
    wooper: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/194.png",
    quagsire: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/195.png",
    murkrow: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/198.png",
    honchkrow: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/430.png",
    misdreavus: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/200.png",
    mismagius: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/429.png",
    sneasel: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/215.png",
    weavile: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/461.png",
    teddiursa: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/216.png",
    ursaring: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/217.png",
    houndour: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/228.png",
    houndoom: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/229.png",
    larvitar: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/246.png",
    pupitar: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/247.png",
    tyranitar: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/248.png",
    ralts: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/280.png",
    kirlia: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/281.png",
    gardevoir: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/282.png",
    gallade: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/475.png",
    aron: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/304.png",
    lairon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/305.png",
    aggron: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/306.png",
    beldum: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/374.png",
    metang: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/375.png",
    metagross: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/376.png",
    bagon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/371.png",
    shelgon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/372.png",
    salamence: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/373.png",
    articuno: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/144.png",
    moltres: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/146.png",
    lugia: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/249.png",
    ho_oh: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/250.png",
    celebi: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/251.png",
    rayquaza: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/384.png",
    leafeon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/470.png",
    glaceon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/471.png",
    sylveon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/700.png",
    // Enemies
    groudon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/383.png",
    solosis: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/577.png",
    voltorb: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/100.png",
    geodude: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/74.png",
    koffing: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/109.png",
    onix: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/95.png",
    mewtwo: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/150.png",
    hypno: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/97.png",
    // Additional catchable enemies
    muk: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/89.png",
    aerodactyl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/142.png",
    typhlosion: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/157.png",
    zapdos: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/145.png",
    baltoy: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/343.png",
    scizor: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/212.png"
  },
  enemy: {
    "Topic 1 - Planet Earth": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/383.png", // Groudon 固拉多
    "Topic 2 - Microscopic World (I)": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/577.png", // Solosis 單卵細胞球
    "Topic 3 - Metals": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/74.png", // Geodude 小拳石
    "Topic 4 - Acids and Bases": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/89.png", // Muk 臭泥
    "Topic 5 - Fossil Fuels and Carbon Compounds": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/142.png", // Aerodactyl 化石翼龍
    "Topic 6 - Microscopic World (II)": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/100.png", // Voltorb 霹靂蛋
    "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/81.png", // Magnemite 小磁怪
    "Topic 8 - Chemical Reactions and Energy": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/157.png", // Typhlosion 火暴獸
    "Topic 9 - Rate of Reaction": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/145.png", // Zapdos 閃電鳥
    "Topic 10 - Chemical Equilibrium": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/343.png", // Baltoy 天秤偶
    "Topic 11 - Chemistry of Carbon Compounds": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/109.png", // Koffing 瓦斯彈
    "Topic 12 - Patterns in the Chemical World": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/95.png", // Onix 大岩蛇
    "Elective 1 - Industrial Chemistry": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/212.png", // Scizor 巨鉗螳螂
    "Elective 3 - Analytical Chemistry": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/65.png", // Alakazam 胡地
    "Mixed Review": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/150.png", // Mewtwo 超夢夢
    "Review Session": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/97.png" // Hypno 引夢貘人
  }
};

// Import expanded Pokemon data
import { NEW_POKEMON, ACTIVE_ABILITIES } from './ExpandedPokemonData';

export const AVATARS = [
  { 
    id: 'pikachu', name: '比卡超 (Pikachu)', img: SPRITES.player.pikachu, unlockReq: 'Free',
    type: 'Electric', stats: { hp: 20, atk: 6, def: 3, spd: 9, spatk: 5, spdef: 4 },
    ability: { name: 'Static', desc: 'Chance to paralyze enemy when attacked' },
    activeAbility: 'thunderbolt'
  },
  { 
    id: 'bulbasaur', name: '奇異種子 (Bulbasaur)', img: SPRITES.player.bulbasaur, unlockReq: 'Win 1 Battle',
    type: 'Grass', stats: { hp: 25, atk: 5, def: 5, spd: 4, spatk: 7, spdef: 7 },
    ability: { name: 'Overgrow', desc: 'Boosts Grass moves at low HP' },
    activeAbility: 'solar_beam'
  },
  { 
    id: 'charmander', name: '小火龍 (Charmander)', img: SPRITES.player.charmander, unlockReq: 'Win 3 Battles',
    type: 'Fire', stats: { hp: 20, atk: 7, def: 3, spd: 7, spatk: 6, spdef: 4 },
    ability: { name: 'Blaze', desc: 'Boosts Fire moves at low HP' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'squirtle', name: '車厘龜 (Squirtle)', img: SPRITES.player.squirtle, unlockReq: 'Win 5 Battles',
    type: 'Water', stats: { hp: 25, atk: 5, def: 7, spd: 3, spatk: 5, spdef: 6 },
    ability: { name: 'Torrent', desc: 'Boosts Water moves at low HP' },
    activeAbility: 'hydro_pump'
  },
  { 
    id: 'jigglypuff', name: '波波球 (Jigglypuff)', img: SPRITES.player.jigglypuff, unlockReq: 'Win 10 Battles',
    type: 'Normal', stats: { hp: 40, atk: 3, def: 2, spd: 2, spatk: 4, spdef: 3 },
    ability: { name: 'Cute Charm', desc: 'Chance to charm enemy on contact' },
    activeAbility: 'double_team'
  },
  { 
    id: 'eevee', name: '伊貝 (Eevee)', img: SPRITES.player.eevee, unlockReq: 'Complete Campaign',
    type: 'Normal', stats: { hp: 25, atk: 6, def: 5, spd: 6, spatk: 5, spdef: 7 },
    ability: { name: 'Adaptability', desc: 'Boosts moves of the same type' },
    activeAbility: 'protect'
  },
  { 
    id: 'psyduck', name: '傻鴨 (Psyduck)', img: SPRITES.player.psyduck, unlockReq: 'Win Topic 6',
    type: 'Water', stats: { hp: 25, atk: 5, def: 5, spd: 6, spatk: 7, spdef: 5 },
    ability: { name: 'Damp', desc: 'Prevents explosion moves' },
    activeAbility: 'confuse_ray'
  },
  { 
    id: 'meowth', name: '喵喵怪 (Meowth)', img: SPRITES.player.meowth, unlockReq: 'Win Topic 7',
    type: 'Normal', stats: { hp: 20, atk: 5, def: 4, spd: 9, spatk: 4, spdef: 4 },
    ability: { name: 'Pickup', desc: 'Chance to find items after battle' },
    activeAbility: 'double_team'
  },
  { 
    id: 'vulpix', name: '六尾 (Vulpix)', img: SPRITES.player.vulpix, unlockReq: 'Win 15 Battles',
    type: 'Fire', stats: { hp: 20, atk: 4, def: 4, spd: 7, spatk: 5, spdef: 7 },
    ability: { name: 'Flash Fire', desc: 'Immune to Fire moves' },
    activeAbility: 'will_o_wisp'
  },
  { 
    id: 'growlithe', name: '護主犬 (Growlithe)', img: SPRITES.player.growlithe, unlockReq: 'Win Topic 7',
    type: 'Fire', stats: { hp: 25, atk: 7, def: 5, spd: 6, spatk: 7, spdef: 5 },
    ability: { name: 'Intimidate', desc: 'Lowers enemy Attack' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'poliwag', name: '蚊香蝌蚪 (Poliwag)', img: SPRITES.player.poliwag, unlockReq: 'Win Topic 1',
    type: 'Water', stats: { hp: 20, atk: 5, def: 4, spd: 9, spatk: 4, spdef: 4 },
    ability: { name: 'Water Absorb', desc: 'Restores HP if hit by Water' },
    activeAbility: 'hydro_pump'
  },
  { 
    id: 'lapras', name: '拉普拉斯 (Lapras)', img: SPRITES.player.lapras, unlockReq: 'Win Topic 2',
    type: 'Water', stats: { hp: 45, atk: 7, def: 7, spd: 5, spatk: 7, spdef: 8 },
    ability: { name: 'Shell Armor', desc: 'Protects against critical hits' },
    activeAbility: 'recover'
  },
  { 
    id: 'oddish', name: '行路草 (Oddish)', img: SPRITES.player.oddish, unlockReq: 'Win Topic 9',
    type: 'Grass', stats: { hp: 25, atk: 5, def: 6, spd: 3, spatk: 8, spdef: 7 },
    ability: { name: 'Chlorophyll', desc: 'Boosts Speed in sun' },
    activeAbility: 'toxic'
  },
  { 
    id: 'chikorita', name: '菊草葉 (Chikorita)', img: SPRITES.player.chikorita, unlockReq: 'Win 20 Battles',
    type: 'Grass', stats: { hp: 25, atk: 5, def: 7, spd: 5, spatk: 5, spdef: 7 },
    ability: { name: 'Overgrow', desc: 'Boosts Grass moves at low HP' },
    activeAbility: 'light_screen'
  },
  { 
    id: 'magnemite', name: '小磁怪 (Magnemite)', img: SPRITES.player.magnemite, unlockReq: 'Win Topic 6',
    type: 'Electric', stats: { hp: 15, atk: 4, def: 7, spd: 5, spatk: 10, spdef: 6 },
    ability: { name: 'Magnet Pull', desc: 'Traps Steel-type foes' },
    activeAbility: 'thunder_wave'
  },
  { 
    id: 'jolteon', name: '雷伊貝 (Jolteon)', img: SPRITES.player.jolteon, unlockReq: 'Win 25 Battles',
    type: 'Electric', stats: { hp: 25, atk: 7, def: 6, spd: 10, spatk: 10, spdef: 10 },
    ability: { name: 'Volt Absorb', desc: 'Restores HP if hit by Electric' },
    activeAbility: 'thunderbolt'
  },
  { 
    id: 'abra', name: '凱西 (Abra)', img: SPRITES.player.abra, unlockReq: 'Win Mixed Review',
    type: 'Psychic', stats: { hp: 15, atk: 2, def: 2, spd: 9, spatk: 10, spdef: 6 },
    ability: { name: 'Synchronize', desc: 'Passes status problems to foe' },
    activeAbility: 'psychic_blast'
  },
  { 
    id: 'mew', name: '夢幻 (Mew)', img: SPRITES.player.mew, unlockReq: 'Complete Campaign Hard',
    type: 'Psychic', stats: { hp: 40, atk: 10, def: 10, spd: 10, spatk: 10, spdef: 10 },
    ability: { name: 'Synchronize', desc: 'Passes status problems to foe' },
    activeAbility: 'metronome'
  },
  // New Pokemon (20 more)
  { 
    id: 'gengar', name: '耿鬼 (Gengar)', img: SPRITES.player.gengar, unlockReq: 'Win 30 Battles',
    type: 'Ghost', stats: { hp: 30, atk: 7, def: 5, spd: 10, spatk: 10, spdef: 6 },
    ability: { name: 'Cursed Body', desc: 'May disable enemy moves' },
    activeAbility: 'shadow_ball'
  },
  { 
    id: 'snorlax', name: '卡比獸 (Snorlax)', img: SPRITES.player.snorlax, unlockReq: 'Win 35 Battles',
    type: 'Normal', stats: { hp: 60, atk: 8, def: 6, spd: 2, spatk: 6, spdef: 8 },
    ability: { name: 'Thick Fat', desc: 'Reduces Fire/Ice damage' },
    activeAbility: 'rest'
  },
  { 
    id: 'dragonite', name: '啟暴龍 (Dragonite)', img: SPRITES.player.dragonite, unlockReq: 'Win 50 Battles',
    type: 'Dragon', stats: { hp: 45, atk: 10, def: 8, spd: 7, spatk: 9, spdef: 8 },
    ability: { name: 'Multiscale', desc: 'Halves damage at full HP' },
    activeAbility: 'dragon_pulse'
  },
  { 
    id: 'alakazam', name: '胡地 (Alakazam)', img: SPRITES.player.alakazam, unlockReq: 'Win Topic 10',
    type: 'Psychic', stats: { hp: 25, atk: 4, def: 4, spd: 10, spatk: 10, spdef: 8 },
    ability: { name: 'Magic Guard', desc: 'Immune to indirect damage' },
    activeAbility: 'psychic_blast'
  },
  { 
    id: 'machamp', name: '怪力 (Machamp)', img: SPRITES.player.machamp, unlockReq: 'Win Topic 3',
    type: 'Fighting', stats: { hp: 40, atk: 10, def: 7, spd: 5, spatk: 5, spdef: 7 },
    ability: { name: 'No Guard', desc: 'All moves always hit' },
    activeAbility: 'close_combat'
  },
  { 
    id: 'gyarados', name: '暴鯉龍 (Gyarados)', img: SPRITES.player.gyarados, unlockReq: 'Win 40 Battles',
    type: 'Water', stats: { hp: 45, atk: 10, def: 6, spd: 7, spatk: 5, spdef: 8 },
    ability: { name: 'Intimidate', desc: 'Lowers enemy Attack' },
    activeAbility: 'hydro_pump'
  },
  { 
    id: 'arcanine', name: '風速狗 (Arcanine)', img: SPRITES.player.arcanine, unlockReq: 'Win Topic 8',
    type: 'Fire', stats: { hp: 40, atk: 9, def: 7, spd: 8, spatk: 8, spdef: 7 },
    ability: { name: 'Flash Fire', desc: 'Immune to Fire, boosts own Fire' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'ninetales', name: '九尾 (Ninetales)', img: SPRITES.player.ninetales, unlockReq: 'Win 45 Battles',
    type: 'Fire', stats: { hp: 35, atk: 6, def: 6, spd: 9, spatk: 7, spdef: 8 },
    ability: { name: 'Drought', desc: 'Summons harsh sunlight' },
    activeAbility: 'will_o_wisp'
  },
  { 
    id: 'vaporeon', name: '水伊貝 (Vaporeon)', img: SPRITES.player.vaporeon, unlockReq: 'Win Topic 4',
    type: 'Water', stats: { hp: 55, atk: 6, def: 5, spd: 6, spatk: 9, spdef: 8 },
    ability: { name: 'Water Absorb', desc: 'Restores HP if hit by Water' },
    activeAbility: 'recover'
  },
  { 
    id: 'flareon', name: '火伊貝 (Flareon)', img: SPRITES.player.flareon, unlockReq: 'Win Topic 5',
    type: 'Fire', stats: { hp: 35, atk: 10, def: 5, spd: 6, spatk: 8, spdef: 9 },
    ability: { name: 'Flash Fire', desc: 'Immune to Fire moves' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'espeon', name: '太陽伊貝 (Espeon)', img: SPRITES.player.espeon, unlockReq: 'Win Topic 11',
    type: 'Psychic', stats: { hp: 35, atk: 6, def: 5, spd: 9, spatk: 10, spdef: 8 },
    ability: { name: 'Magic Bounce', desc: 'Reflects status moves' },
    activeAbility: 'psychic_blast'
  },
  { 
    id: 'umbreon', name: '月伊貝 (Umbreon)', img: SPRITES.player.umbreon, unlockReq: 'Win Topic 12',
    type: 'Dark', stats: { hp: 45, atk: 6, def: 9, spd: 6, spatk: 5, spdef: 10 },
    ability: { name: 'Synchronize', desc: 'Passes status to foe' },
    activeAbility: 'toxic'
  },
  { 
    id: 'scyther', name: '飛天螳螂 (Scyther)', img: SPRITES.player.scyther, unlockReq: 'Win Elective 1',
    type: 'Bug', stats: { hp: 35, atk: 9, def: 7, spd: 10, spatk: 4, spdef: 7 },
    ability: { name: 'Technician', desc: 'Boosts weak moves' },
    activeAbility: 'swords_dance'
  },
  { 
    id: 'electabuzz', name: '電擊獸 (Electabuzz)', img: SPRITES.player.electabuzz, unlockReq: 'Win 55 Battles',
    type: 'Electric', stats: { hp: 35, atk: 7, def: 5, spd: 9, spatk: 8, spdef: 7 },
    ability: { name: 'Static', desc: 'Chance to paralyze on contact' },
    activeAbility: 'thunderbolt'
  },
  { 
    id: 'magmar', name: '鴨嘴火龍 (Magmar)', img: SPRITES.player.magmar, unlockReq: 'Win 60 Battles',
    type: 'Fire', stats: { hp: 35, atk: 7, def: 5, spd: 8, spatk: 9, spdef: 7 },
    ability: { name: 'Flame Body', desc: 'May burn on contact' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'ditto', name: '百變怪 (Ditto)', img: SPRITES.player.ditto, unlockReq: 'Complete Campaign',
    type: 'Normal', stats: { hp: 25, atk: 5, def: 5, spd: 5, spatk: 5, spdef: 5 },
    ability: { name: 'Imposter', desc: 'Transforms into opponent' },
    activeAbility: 'transform'
  },
  { 
    id: 'porygon', name: '立方獸 (Porygon)', img: SPRITES.player.porygon, unlockReq: 'Win Elective 3',
    type: 'Normal', stats: { hp: 35, atk: 5, def: 6, spd: 4, spatk: 8, spdef: 7 },
    ability: { name: 'Download', desc: 'Boosts Attack or Sp.Atk' },
    activeAbility: 'agility'
  },
  { 
    id: 'chansey', name: '吉利蛋 (Chansey)', img: SPRITES.player.chansey, unlockReq: 'Win 65 Battles',
    type: 'Normal', stats: { hp: 70, atk: 2, def: 2, spd: 4, spatk: 4, spdef: 10 },
    ability: { name: 'Natural Cure', desc: 'Heals status on switch' },
    activeAbility: 'recover',
    friendshipEvolution: true
  },
  { 
    id: 'clefairy', name: '皮皮 (Clefairy)', img: SPRITES.player.clefairy, unlockReq: 'Win 70 Battles',
    type: 'Fairy', stats: { hp: 35, atk: 5, def: 5, spd: 4, spatk: 6, spdef: 7 },
    ability: { name: 'Magic Guard', desc: 'Immune to indirect damage' },
    activeAbility: 'metronome'
  },
  { 
    id: 'slowpoke', name: '呆呆獸 (Slowpoke)', img: SPRITES.player.slowpoke, unlockReq: 'Win Topic 9',
    type: 'Water', stats: { hp: 40, atk: 7, def: 7, spd: 1, spatk: 5, spdef: 5 },
    ability: { name: 'Regenerator', desc: 'Heals HP on switch out' },
    activeAbility: 'calm_mind'
  },
  // Enemies as Catchable Avatars
  { 
    id: 'groudon', name: '固拉多 (Groudon)', img: SPRITES.player.groudon, unlockReq: 'Catch in Topic 1',
    type: 'Ground', stats: { hp: 50, atk: 9, def: 8, spd: 5, spatk: 6, spdef: 6 },
    ability: { name: 'Drought', desc: 'Summons harsh sunlight' },
    activeAbility: 'swords_dance'
  },
  { 
    id: 'solosis', name: '單卵細胞球 (Solosis)', img: SPRITES.player.solosis, unlockReq: 'Catch in Topic 2',
    type: 'Psychic', stats: { hp: 20, atk: 3, def: 3, spd: 2, spatk: 8, spdef: 4 },
    ability: { name: 'Magic Guard', desc: 'Protects against indirect damage' },
    activeAbility: 'psychic_blast'
  },
  { 
    id: 'voltorb', name: '霹靂蛋 (Voltorb)', img: SPRITES.player.voltorb, unlockReq: 'Catch in Topic 6',
    type: 'Electric', stats: { hp: 20, atk: 3, def: 4, spd: 8, spatk: 5, spdef: 4 },
    ability: { name: 'Static', desc: 'Chance to paralyze on contact' },
    activeAbility: 'thunder_wave'
  },
  { 
    id: 'geodude', name: '小拳石 (Geodude)', img: SPRITES.player.geodude, unlockReq: 'Catch in Topic 3',
    type: 'Rock', stats: { hp: 25, atk: 6, def: 8, spd: 2, spatk: 3, spdef: 3 },
    ability: { name: 'Sturdy', desc: 'Cannot be KOed in one hit' },
    activeAbility: 'protect'
  },
  { 
    id: 'koffing', name: '瓦斯彈 (Koffing)', img: SPRITES.player.koffing, unlockReq: 'Catch in Topic 11',
    type: 'Poison', stats: { hp: 25, atk: 5, def: 7, spd: 3, spatk: 5, spdef: 4 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' },
    activeAbility: 'toxic'
  },
  { 
    id: 'onix', name: '大岩蛇 (Onix)', img: SPRITES.player.onix, unlockReq: 'Catch in Topic 12',
    type: 'Rock', stats: { hp: 40, atk: 5, def: 10, spd: 5, spatk: 2, spdef: 4 },
    ability: { name: 'Rock Head', desc: 'Protects against recoil damage' },
    activeAbility: 'protect'
  },
  { 
    id: 'mewtwo', name: '超夢夢 (Mewtwo)', img: SPRITES.player.mewtwo, unlockReq: 'Catch in Mixed Review',
    type: 'Psychic', stats: { hp: 50, atk: 10, def: 7, spd: 10, spatk: 10, spdef: 7 },
    ability: { name: 'Pressure', desc: 'Raises enemy PP usage' },
    activeAbility: 'psychic_blast'
  },
  // Additional catchable enemies
  { 
    id: 'muk', name: '臭泥 (Muk)', img: SPRITES.player.muk, unlockReq: 'Catch in Topic 4',
    type: 'Poison', stats: { hp: 50, atk: 8, def: 6, spd: 4, spatk: 6, spdef: 8 },
    ability: { name: 'Stench', desc: 'May cause flinching' },
    activeAbility: 'toxic'
  },
  { 
    id: 'aerodactyl', name: '化石翼龍 (Aerodactyl)', img: SPRITES.player.aerodactyl, unlockReq: 'Catch in Topic 5',
    type: 'Rock', stats: { hp: 40, atk: 9, def: 6, spd: 10, spatk: 5, spdef: 6 },
    ability: { name: 'Rock Head', desc: 'Protects against recoil' },
    activeAbility: 'agility'
  },
  { 
    id: 'typhlosion', name: '火暴獸 (Typhlosion)', img: SPRITES.player.typhlosion, unlockReq: 'Catch in Topic 8',
    type: 'Fire', stats: { hp: 40, atk: 7, def: 6, spd: 8, spatk: 9, spdef: 7 },
    ability: { name: 'Blaze', desc: 'Boosts Fire moves at low HP' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'zapdos', name: '閃電鳥 (Zapdos)', img: SPRITES.player.zapdos, unlockReq: 'Catch in Topic 9',
    type: 'Electric', stats: { hp: 45, atk: 8, def: 7, spd: 9, spatk: 10, spdef: 8 },
    ability: { name: 'Pressure', desc: 'Raises enemy PP usage' },
    activeAbility: 'thunderbolt'
  },
  { 
    id: 'baltoy', name: '天秤偶 (Baltoy)', img: SPRITES.player.baltoy, unlockReq: 'Catch in Topic 10',
    type: 'Ground', stats: { hp: 25, atk: 4, def: 6, spd: 5, spatk: 4, spdef: 6 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' },
    activeAbility: 'calm_mind'
  },
  { 
    id: 'scizor', name: '巨鉗螳螂 (Scizor)', img: SPRITES.player.scizor, unlockReq: 'Catch in Elective 1',
    type: 'Bug', stats: { hp: 35, atk: 10, def: 8, spd: 6, spatk: 5, spdef: 7 },
    ability: { name: 'Technician', desc: 'Boosts weak moves' },
    activeAbility: 'swords_dance'
  },
  // Add all NEW_POKEMON from expanded data
  ...NEW_POKEMON
];

// Export active abilities for use in battles
export { ACTIVE_ABILITIES };