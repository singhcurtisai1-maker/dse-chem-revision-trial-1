// Pokemon evolution chains and level requirements
// item: null = level up evolution, otherwise needs specific item
// Extended with friendship, branching, and new evolution methods

export const EVOLUTION_CHAINS = {
  // Pikachu line - needs Thunder Stone
  pikachu: { evolvesTo: 'raichu', evolveLevel: 15, item: 'thunder_stone' },

  // Bulbasaur line
  bulbasaur: { evolvesTo: 'ivysaur', evolveLevel: 16, item: null },
  ivysaur: { evolvesTo: 'venusaur', evolveLevel: 32, item: null },
  
  // Charmander line
  charmander: { evolvesTo: 'charmeleon', evolveLevel: 16, item: null },
  charmeleon: { evolvesTo: 'charizard', evolveLevel: 36, item: null },
  
  // Squirtle line
  squirtle: { evolvesTo: 'wartortle', evolveLevel: 16, item: null },
  wartortle: { evolvesTo: 'blastoise', evolveLevel: 36, item: null },
  
  // Eevee evolutions - needs specific stones + friendship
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
  
  // Abra line
  abra: { evolvesTo: 'kadabra', evolveLevel: 16, item: null },
  kadabra: { evolvesTo: 'alakazam', evolveLevel: 30, item: 'link_cable' },
  
  // Geodude line
  geodude: { evolvesTo: 'graveler', evolveLevel: 25, item: null },
  graveler: { evolvesTo: 'golem', evolveLevel: 35, item: 'link_cable' },
  
  // Magnemite line  
  magnemite: { evolvesTo: 'magneton', evolveLevel: 30, item: null },
  
  // Voltorb line
  voltorb: { evolvesTo: 'electrode', evolveLevel: 30, item: null },
  
  // Koffing line
  koffing: { evolvesTo: 'weezing', evolveLevel: 35, item: null },
  
  // Growlithe -> Arcanine (Fire Stone)
  growlithe: { evolvesTo: 'arcanine', evolveLevel: 20, item: 'fire_stone' },
  
  // Vulpix -> Ninetales (Fire Stone)
  vulpix: { evolvesTo: 'ninetales', evolveLevel: 20, item: 'fire_stone' },
  
  // Poliwag line
  poliwag: { evolvesTo: 'poliwhirl', evolveLevel: 25, item: null },
  poliwhirl: { evolvesTo: 'poliwrath', evolveLevel: 30, item: 'water_stone' },
  
  // Oddish line
  oddish: { evolvesTo: 'gloom', evolveLevel: 21, item: null },
  gloom: { evolvesTo: 'vileplume', evolveLevel: 30, item: 'leaf_stone' },
  
  // Psyduck line
  psyduck: { evolvesTo: 'golduck', evolveLevel: 33, item: null },
  
  // Meowth line
  meowth: { evolvesTo: 'persian', evolveLevel: 28, item: null },
  
  // Slowpoke line
  slowpoke: { evolvesTo: 'slowbro', evolveLevel: 37, item: null },
  
  // Chikorita line
  chikorita: { evolvesTo: 'bayleef', evolveLevel: 16, item: null },
  bayleef: { evolvesTo: 'meganium', evolveLevel: 32, item: null },
  
  // Clefairy line - Moon Stone
  clefairy: { evolvesTo: 'clefable', evolveLevel: 15, item: 'moon_stone' },
  
  // Jigglypuff line - Moon Stone
  jigglypuff: { evolvesTo: 'wigglytuff', evolveLevel: 15, item: 'moon_stone' },
  
  // Gastly line (for Gengar)
  gastly: { evolvesTo: 'haunter', evolveLevel: 25, item: null },
  haunter: { evolvesTo: 'gengar', evolveLevel: 35, item: 'link_cable' },
  
  // Machop line (for Machamp)
  machop: { evolvesTo: 'machoke', evolveLevel: 28, item: null },
  machoke: { evolvesTo: 'machamp', evolveLevel: 35, item: 'link_cable' },
  
  // Magikarp line (for Gyarados)
  magikarp: { evolvesTo: 'gyarados', evolveLevel: 20, item: null },
  
  // Dratini line (for Dragonite)
  dratini: { evolvesTo: 'dragonair', evolveLevel: 30, item: null },
  dragonair: { evolvesTo: 'dragonite', evolveLevel: 55, item: null },
  
  // Scyther evolution
  scyther: { evolvesTo: 'scizor', evolveLevel: 30, item: 'metal_coat' },
  
  // Electabuzz evolution
  electabuzz: { evolvesTo: 'electivire', evolveLevel: 35, item: 'electirizer' },
  
  // Magmar evolution
  magmar: { evolvesTo: 'magmortar', evolveLevel: 35, item: 'magmarizer' },
  
  // Chansey evolution
  chansey: { evolvesTo: 'blissey', evolveLevel: 30, item: null },
  
  // Porygon line
  porygon: { evolvesTo: 'porygon2', evolveLevel: 25, item: 'upgrade' },
  porygon2: { evolvesTo: 'porygonz', evolveLevel: 40, item: 'dubious_disc' },
  
  // Onix evolution
  onix: { evolvesTo: 'steelix', evolveLevel: 30, item: 'metal_coat' },
  
  // Togepi line (friendship)
  togepi: { evolvesTo: 'togetic', evolveLevel: 1, item: null, method: 'friendship', friendshipReq: 220 },
  togetic: { evolvesTo: 'togekiss', evolveLevel: 1, item: 'shiny_stone' },
  
  // Gen 2 starters
  cyndaquil: { evolvesTo: 'quilava', evolveLevel: 14, item: null },
  quilava: { evolvesTo: 'typhlosion', evolveLevel: 36, item: null },
  totodile: { evolvesTo: 'croconaw', evolveLevel: 18, item: null },
  croconaw: { evolvesTo: 'feraligatr', evolveLevel: 30, item: null },
  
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
      dawn_stone: 'gallade'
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
};

// Evolution items
export const EVOLUTION_ITEMS = {
  fire_stone: { id: 'fire_stone', name: 'Fire Stone', icon: '🔥', price: 500, description: 'Evolves Fire-type Pokemon' },
  water_stone: { id: 'water_stone', name: 'Water Stone', icon: '💧', price: 500, description: 'Evolves Water-type Pokemon' },
  thunder_stone: { id: 'thunder_stone', name: 'Thunder Stone', icon: '⚡', price: 500, description: 'Evolves Electric-type Pokemon' },
  leaf_stone: { id: 'leaf_stone', name: 'Leaf Stone', icon: '🍃', price: 500, description: 'Evolves Grass-type Pokemon' },
  moon_stone: { id: 'moon_stone', name: 'Moon Stone', icon: '🌙', price: 500, description: 'Evolves certain Pokemon' },
  link_cable: { id: 'link_cable', name: 'Link Cable', icon: '🔗', price: 800, description: 'Evolves trade evolution Pokemon' },
  metal_coat: { id: 'metal_coat', name: 'Metal Coat', icon: '🛡️', price: 600, description: 'Evolves Steel-type Pokemon' },
  upgrade: { id: 'upgrade', name: 'Upgrade', icon: '💾', price: 700, description: 'Evolves Porygon' },
  dubious_disc: { id: 'dubious_disc', name: 'Dubious Disc', icon: '💿', price: 900, description: 'Evolves Porygon2' },
  electirizer: { id: 'electirizer', name: 'Electirizer', icon: '🔌', price: 800, description: 'Evolves Electabuzz' },
  magmarizer: { id: 'magmarizer', name: 'Magmarizer', icon: '🌋', price: 800, description: 'Evolves Magmar' },
};

// New evolved Pokemon data to add to AVATARS
export const EVOLVED_POKEMON = {
  // Pikachu evolution
  raichu: {
    id: 'raichu', name: '雷超 (Raichu)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/26.png',
    unlockReq: 'Evolve Pikachu', type: 'Electric',
    stats: { hp: 30, atk: 8, def: 5, spd: 10, spatk: 8, spdef: 7 },
    ability: { name: 'Static', desc: 'Chance to paralyze on contact' }
  },
  // Bulbasaur line
  ivysaur: {
    id: 'ivysaur', name: '奇異草 (Ivysaur)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/2.png',
    unlockReq: 'Evolve Bulbasaur', type: 'Grass',
    stats: { hp: 30, atk: 6, def: 6, spd: 5, spatk: 8, spdef: 8 },
    ability: { name: 'Overgrow', desc: 'Boosts Grass moves at low HP' }
  },
  venusaur: {
    id: 'venusaur', name: '奇異花 (Venusaur)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/3.png',
    unlockReq: 'Evolve Ivysaur', type: 'Grass',
    stats: { hp: 40, atk: 8, def: 8, spd: 7, spatk: 10, spdef: 10 },
    ability: { name: 'Overgrow', desc: 'Boosts Grass moves at low HP' }
  },
  // Charmander line
  charmeleon: {
    id: 'charmeleon', name: '火恐龍 (Charmeleon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/5.png',
    unlockReq: 'Evolve Charmander', type: 'Fire',
    stats: { hp: 28, atk: 8, def: 4, spd: 8, spatk: 8, spdef: 5 },
    ability: { name: 'Blaze', desc: 'Boosts Fire moves at low HP' }
  },
  charizard: {
    id: 'charizard', name: '噴火龍 (Charizard)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/6.png',
    unlockReq: 'Evolve Charmeleon', type: 'Fire',
    stats: { hp: 38, atk: 9, def: 7, spd: 10, spatk: 10, spdef: 8 },
    ability: { name: 'Blaze', desc: 'Boosts Fire moves at low HP' }
  },
  // Squirtle line
  wartortle: {
    id: 'wartortle', name: '卡美龜 (Wartortle)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/8.png',
    unlockReq: 'Evolve Squirtle', type: 'Water',
    stats: { hp: 32, atk: 6, def: 8, spd: 4, spatk: 6, spdef: 8 },
    ability: { name: 'Torrent', desc: 'Boosts Water moves at low HP' }
  },
  blastoise: {
    id: 'blastoise', name: '水箭龜 (Blastoise)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/9.png',
    unlockReq: 'Evolve Wartortle', type: 'Water',
    stats: { hp: 44, atk: 8, def: 10, spd: 6, spatk: 8, spdef: 10 },
    ability: { name: 'Torrent', desc: 'Boosts Water moves at low HP' }
  },
  // Abra line
  kadabra: {
    id: 'kadabra', name: '勇基拉 (Kadabra)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/64.png',
    unlockReq: 'Evolve Abra', type: 'Psychic',
    stats: { hp: 20, atk: 4, def: 3, spd: 10, spatk: 10, spdef: 7 },
    ability: { name: 'Synchronize', desc: 'Passes status to foe' }
  },
  // Geodude line
  graveler: {
    id: 'graveler', name: '隆隆石 (Graveler)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/75.png',
    unlockReq: 'Evolve Geodude', type: 'Rock',
    stats: { hp: 30, atk: 8, def: 10, spd: 3, spatk: 4, spdef: 4 },
    ability: { name: 'Sturdy', desc: 'Cannot be KOed in one hit' }
  },
  golem: {
    id: 'golem', name: '隆隆岩 (Golem)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/76.png',
    unlockReq: 'Evolve Graveler', type: 'Rock',
    stats: { hp: 40, atk: 10, def: 10, spd: 4, spatk: 5, spdef: 6 },
    ability: { name: 'Sturdy', desc: 'Cannot be KOed in one hit' }
  },
  // Magnemite line
  magneton: {
    id: 'magneton', name: '三合一磁怪 (Magneton)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/82.png',
    unlockReq: 'Evolve Magnemite', type: 'Electric',
    stats: { hp: 25, atk: 5, def: 8, spd: 6, spatk: 10, spdef: 7 },
    ability: { name: 'Magnet Pull', desc: 'Traps Steel-type foes' }
  },
  // Voltorb line
  electrode: {
    id: 'electrode', name: '頑皮彈 (Electrode)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/101.png',
    unlockReq: 'Evolve Voltorb', type: 'Electric',
    stats: { hp: 30, atk: 5, def: 6, spd: 10, spatk: 7, spdef: 7 },
    ability: { name: 'Static', desc: 'Chance to paralyze on contact' }
  },
  // Koffing line
  weezing: {
    id: 'weezing', name: '雙彈瓦斯 (Weezing)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/110.png',
    unlockReq: 'Evolve Koffing', type: 'Poison',
    stats: { hp: 35, atk: 6, def: 10, spd: 4, spatk: 7, spdef: 6 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' }
  },
  // Poliwag line
  poliwhirl: {
    id: 'poliwhirl', name: '蚊香蛙 (Poliwhirl)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/61.png',
    unlockReq: 'Evolve Poliwag', type: 'Water',
    stats: { hp: 30, atk: 6, def: 6, spd: 8, spatk: 5, spdef: 5 },
    ability: { name: 'Water Absorb', desc: 'Restores HP if hit by Water' }
  },
  poliwrath: {
    id: 'poliwrath', name: '蚊香泳士 (Poliwrath)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/62.png',
    unlockReq: 'Evolve Poliwhirl', type: 'Water',
    stats: { hp: 40, atk: 8, def: 8, spd: 6, spatk: 6, spdef: 8 },
    ability: { name: 'Water Absorb', desc: 'Restores HP if hit by Water' }
  },
  // Oddish line
  gloom: {
    id: 'gloom', name: '臭臭花 (Gloom)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/44.png',
    unlockReq: 'Evolve Oddish', type: 'Grass',
    stats: { hp: 30, atk: 6, def: 7, spd: 4, spatk: 8, spdef: 8 },
    ability: { name: 'Chlorophyll', desc: 'Boosts Speed in sun' }
  },
  vileplume: {
    id: 'vileplume', name: '霸王花 (Vileplume)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/45.png',
    unlockReq: 'Evolve Gloom', type: 'Grass',
    stats: { hp: 38, atk: 7, def: 8, spd: 5, spatk: 10, spdef: 9 },
    ability: { name: 'Chlorophyll', desc: 'Boosts Speed in sun' }
  },
  // Psyduck line
  golduck: {
    id: 'golduck', name: '哥達鴨 (Golduck)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/55.png',
    unlockReq: 'Evolve Psyduck', type: 'Water',
    stats: { hp: 35, atk: 7, def: 6, spd: 8, spatk: 9, spdef: 7 },
    ability: { name: 'Damp', desc: 'Prevents explosion moves' }
  },
  // Meowth line
  persian: {
    id: 'persian', name: '貓老大 (Persian)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/53.png',
    unlockReq: 'Evolve Meowth', type: 'Normal',
    stats: { hp: 30, atk: 7, def: 5, spd: 10, spatk: 6, spdef: 6 },
    ability: { name: 'Pickup', desc: 'Chance to find items after battle' }
  },
  // Slowpoke line
  slowbro: {
    id: 'slowbro', name: '呆殼獸 (Slowbro)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/80.png',
    unlockReq: 'Evolve Slowpoke', type: 'Water',
    stats: { hp: 45, atk: 8, def: 9, spd: 2, spatk: 8, spdef: 7 },
    ability: { name: 'Regenerator', desc: 'Heals HP on switch out' }
  },
  // Chikorita line
  bayleef: {
    id: 'bayleef', name: '月桂葉 (Bayleef)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/153.png',
    unlockReq: 'Evolve Chikorita', type: 'Grass',
    stats: { hp: 30, atk: 6, def: 8, spd: 6, spatk: 6, spdef: 8 },
    ability: { name: 'Overgrow', desc: 'Boosts Grass moves at low HP' }
  },
  meganium: {
    id: 'meganium', name: '大菊花 (Meganium)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/154.png',
    unlockReq: 'Evolve Bayleef', type: 'Grass',
    stats: { hp: 40, atk: 8, def: 10, spd: 7, spatk: 8, spdef: 10 },
    ability: { name: 'Overgrow', desc: 'Boosts Grass moves at low HP' }
  },
  // Clefairy evolution
  clefable: {
    id: 'clefable', name: '皮可西 (Clefable)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/36.png',
    unlockReq: 'Evolve Clefairy', type: 'Fairy',
    stats: { hp: 45, atk: 7, def: 7, spd: 5, spatk: 8, spdef: 9 },
    ability: { name: 'Magic Guard', desc: 'Immune to indirect damage' }
  },
  // Jigglypuff evolution
  wigglytuff: {
    id: 'wigglytuff', name: '波波球 (Wigglytuff)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/40.png',
    unlockReq: 'Evolve Jigglypuff', type: 'Normal',
    stats: { hp: 55, atk: 5, def: 4, spd: 4, spatk: 7, spdef: 5 },
    ability: { name: 'Cute Charm', desc: 'Chance to charm enemy on contact' }
  },
  // Chansey evolution
  blissey: {
    id: 'blissey', name: '幸福蛋 (Blissey)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/242.png',
    unlockReq: 'Evolve Chansey', type: 'Normal',
    stats: { hp: 90, atk: 2, def: 2, spd: 5, spatk: 6, spdef: 10 },
    ability: { name: 'Natural Cure', desc: 'Heals status on switch' }
  },
  // Scyther evolution
  scizor: {
    id: 'scizor', name: '巨鉗螳螂 (Scizor)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/212.png',
    unlockReq: 'Evolve Scyther', type: 'Bug',
    stats: { hp: 35, atk: 10, def: 9, spd: 6, spatk: 5, spdef: 7 },
    ability: { name: 'Technician', desc: 'Boosts weak moves' }
  },
  // Onix evolution
  steelix: {
    id: 'steelix', name: '大鋼蛇 (Steelix)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/208.png',
    unlockReq: 'Evolve Onix', type: 'Steel',
    stats: { hp: 45, atk: 7, def: 10, spd: 3, spatk: 4, spdef: 6 },
    ability: { name: 'Rock Head', desc: 'Protects against recoil damage' }
  },
  // Electabuzz evolution
  electivire: {
    id: 'electivire', name: '電擊魔獸 (Electivire)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/466.png',
    unlockReq: 'Evolve Electabuzz', type: 'Electric',
    stats: { hp: 40, atk: 10, def: 6, spd: 8, spatk: 8, spdef: 7 },
    ability: { name: 'Motor Drive', desc: 'Boosts Speed when hit by Electric' }
  },
  // Magmar evolution
  magmortar: {
    id: 'magmortar', name: '鴨嘴炎獸 (Magmortar)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/467.png',
    unlockReq: 'Evolve Magmar', type: 'Fire',
    stats: { hp: 40, atk: 8, def: 6, spd: 7, spatk: 10, spdef: 8 },
    ability: { name: 'Flame Body', desc: 'May burn on contact' }
  },
  // Porygon line
  porygon2: {
    id: 'porygon2', name: '立方獸2 (Porygon2)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/233.png',
    unlockReq: 'Evolve Porygon', type: 'Normal',
    stats: { hp: 40, atk: 6, def: 8, spd: 5, spatk: 9, spdef: 8 },
    ability: { name: 'Download', desc: 'Boosts Attack or Sp.Atk' }
  },
  porygonz: {
    id: 'porygonz', name: '立方獸Z (Porygon-Z)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/474.png',
    unlockReq: 'Evolve Porygon2', type: 'Normal',
    stats: { hp: 40, atk: 7, def: 6, spd: 8, spatk: 10, spdef: 7 },
    ability: { name: 'Adaptability', desc: 'Boosts same-type moves' }
  },
  // Additional Eeveelutions
  leafeon: {
    id: 'leafeon', name: '葉伊貝 (Leafeon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/470.png',
    unlockReq: 'Evolve Eevee (Leaf Stone)', type: 'Grass',
    stats: { hp: 35, atk: 9, def: 10, spd: 8, spatk: 5, spdef: 6 },
    ability: { name: 'Leaf Guard', desc: 'Prevents status in sun' }
  },
  glaceon: {
    id: 'glaceon', name: '冰伊貝 (Glaceon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/471.png',
    unlockReq: 'Evolve Eevee (Ice Stone)', type: 'Ice',
    stats: { hp: 35, atk: 5, def: 9, spd: 6, spatk: 10, spdef: 8 },
    ability: { name: 'Snow Cloak', desc: 'Raises evasion in hail' }
  },
  sylveon: {
    id: 'sylveon', name: '仙伊貝 (Sylveon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/700.png',
    unlockReq: 'Evolve Eevee (Friendship + Fairy)', type: 'Fairy',
    stats: { hp: 45, atk: 6, def: 6, spd: 5, spatk: 9, spdef: 10 },
    ability: { name: 'Pixilate', desc: 'Normal moves become Fairy' }
  },
  // Gen 2 evolved forms
  togekiss: {
    id: 'togekiss', name: '波克基斯 (Togekiss)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/468.png',
    unlockReq: 'Evolve Togetic', type: 'Fairy',
    stats: { hp: 42, atk: 5, def: 8, spd: 7, spatk: 10, spdef: 10 },
    ability: { name: 'Serene Grace', desc: 'Doubles secondary effect chances' }
  },
  togetic: {
    id: 'togetic', name: '波克基古 (Togetic)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/176.png',
    unlockReq: 'Evolve Togepi (Friendship)', type: 'Fairy',
    stats: { hp: 28, atk: 4, def: 8, spd: 4, spatk: 7, spdef: 10 },
    ability: { name: 'Serene Grace', desc: 'Doubles secondary effect chances' }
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
  quagsire: {
    id: 'quagsire', name: '沼王 (Quagsire)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/195.png',
    unlockReq: 'Evolve Wooper', type: 'Water',
    stats: { hp: 40, atk: 7, def: 7, spd: 3, spatk: 5, spdef: 6 },
    ability: { name: 'Water Absorb', desc: 'Heals from Water moves' }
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
  gallade: {
    id: 'gallade', name: '艾路雷朵 (Gallade)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/475.png',
    unlockReq: 'Evolve Kirlia (Male + Dawn Stone)', type: 'Fighting',
    stats: { hp: 34, atk: 10, def: 6, spd: 7, spatk: 6, spdef: 10 },
    ability: { name: 'Steadfast', desc: 'Speed rises when flinched' }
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

export const canEvolve = (pokemonId, level, inventory = {}, friendship = 0) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
  if (!chain) return false;
  
  // Check for friendship evolutions
  if (chain.method === 'friendship' && friendship >= (chain.friendshipReq || 220)) {
    return true;
  }
  
  // Check for friendship + time of day evolutions (e.g., Eevee -> Espeon/Umbreon)
  if (chain.friendshipEvolutions && friendship >= 220) {
    return true;
  }
  
  // Check for special evolutions (like Eevee)
  if (chain.specialEvolutions) {
    if (level < (chain.evolveLevel || 1)) return false;
    // Check if player has any of the required stones
    for (const itemId of Object.keys(chain.specialEvolutions)) {
      if (inventory[itemId] && inventory[itemId] > 0) return true;
    }
    return false;
  }
  
  if (!chain.evolvesTo || !chain.evolveLevel) return false;
  if (level < chain.evolveLevel) return false;
  
  // Check if item is required
  if (chain.item) {
    return inventory[chain.item] && inventory[chain.item] > 0;
  }
  
  return true;
};

export const getEvolution = (pokemonId, itemUsed = null) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
  if (!chain) return null;
  
  // Handle special evolutions
  if (chain.specialEvolutions && itemUsed) {
    return chain.specialEvolutions[itemUsed] || null;
  }
  
  return chain.evolvesTo;
};

export const getEvolveLevel = (pokemonId) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
  if (!chain) return null;
  return chain.evolveLevel;
};

export const getRequiredItem = (pokemonId) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
  if (!chain) return null;
  
  // For special evolutions, return list of possible items
  if (chain.specialEvolutions) {
    return Object.keys(chain.specialEvolutions);
  }
  
  return chain.item;
};

export const getSpecialEvolutions = (pokemonId) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
  if (!chain || !chain.specialEvolutions) return null;
  return chain.specialEvolutions;
};

// Get friendship evolutions for a Pokemon
export const getFriendshipEvolutions = (pokemonId) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
  if (!chain || !chain.friendshipEvolutions) return null;
  return chain.friendshipEvolutions;
};

// Check if Pokemon can evolve via friendship
export const canEvolveByFriendship = (pokemonId, friendship) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
  if (!chain) return false;
  
  // Direct friendship evolution
  if (chain.method === 'friendship') {
    return friendship >= (chain.friendshipReq || 220);
  }
  
  // Friendship + time of day
  if (chain.friendshipEvolutions && friendship >= 220) {
    return true;
  }
  
  return false;
};

// Get evolution target based on current conditions
export const getEvolutionTarget = (pokemonId, itemUsed = null, friendship = 0, timeOfDay = null) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
  if (!chain) return null;
  
  // Handle friendship evolutions with time of day (like Eevee)
  if (chain.friendshipEvolutions && friendship >= 220 && timeOfDay) {
    return chain.friendshipEvolutions[timeOfDay] || null;
  }
  
  // Handle special item evolutions
  if (chain.specialEvolutions && itemUsed) {
    return chain.specialEvolutions[itemUsed] || null;
  }
  
  // Handle direct friendship evolution
  if (chain.method === 'friendship' && friendship >= (chain.friendshipReq || 220)) {
    return chain.evolvesTo;
  }
  
  return chain.evolvesTo;
};

// Calculate current time of day for evolution purposes
export const getTimeOfDay = () => {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 18) return 'day';
  return 'night';
};

// Helper function to get all available evolution paths for a Pokemon
export const getEvolutionPaths = (pokemonId, level, inventory = {}, friendship = 0) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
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

// Format evolution requirements for display
export const formatEvolutionRequirements = (pokemonId) => {
  const chain = EVOLUTION_CHAINS[pokemonId];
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