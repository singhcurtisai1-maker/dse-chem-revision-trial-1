// Expanded Pokemon Data with new Pokemon, abilities, and evolution methods
import React from 'react';

// Active Abilities - Can be triggered once per battle
export const ACTIVE_ABILITIES = {
  // Offensive abilities
  thunderbolt: { id: 'thunderbolt', name: 'Thunderbolt', icon: '⚡', type: 'Electric', description: 'Deal 3 extra damage this turn', effect: 'damage', value: 3, cooldown: 0 },
  flamethrower: { id: 'flamethrower', name: 'Flamethrower', icon: '🔥', type: 'Fire', description: 'Deal 4 extra damage this turn', effect: 'damage', value: 4, cooldown: 0 },
  hydro_pump: { id: 'hydro_pump', name: 'Hydro Pump', icon: '💧', type: 'Water', description: 'Deal 4 extra damage this turn', effect: 'damage', value: 4, cooldown: 0 },
  solar_beam: { id: 'solar_beam', name: 'Solar Beam', icon: '☀️', type: 'Grass', description: 'Deal 5 extra damage this turn', effect: 'damage', value: 5, cooldown: 0 },
  psychic_blast: { id: 'psychic_blast', name: 'Psychic', icon: '🔮', type: 'Psychic', description: 'Deal 4 extra damage this turn', effect: 'damage', value: 4, cooldown: 0 },
  shadow_ball: { id: 'shadow_ball', name: 'Shadow Ball', icon: '👻', type: 'Ghost', description: 'Deal 3 extra damage + may lower enemy defense', effect: 'damage_debuff', value: 3, cooldown: 0 },
  dragon_pulse: { id: 'dragon_pulse', name: 'Dragon Pulse', icon: '🐉', type: 'Dragon', description: 'Deal 5 extra damage this turn', effect: 'damage', value: 5, cooldown: 0 },
  close_combat: { id: 'close_combat', name: 'Close Combat', icon: '👊', type: 'Fighting', description: 'Deal 5 damage but lower your defense', effect: 'damage_self_debuff', value: 5, cooldown: 0 },
  
  // Defensive abilities
  protect: { id: 'protect', name: 'Protect', icon: '🛡️', type: 'Normal', description: 'Block all damage this turn', effect: 'shield', value: 999, cooldown: 0 },
  recover: { id: 'recover', name: 'Recover', icon: '💚', type: 'Normal', description: 'Restore 5 HP', effect: 'heal', value: 5, cooldown: 0 },
  rest: { id: 'rest', name: 'Rest', icon: '😴', type: 'Psychic', description: 'Restore all HP but sleep 2 turns', effect: 'full_heal_sleep', value: 0, cooldown: 0 },
  light_screen: { id: 'light_screen', name: 'Light Screen', icon: '✨', type: 'Psychic', description: 'Reduce damage by 50% for 3 turns', effect: 'damage_reduction', value: 50, duration: 3, cooldown: 0 },
  
  // Status abilities
  thunder_wave: { id: 'thunder_wave', name: 'Thunder Wave', icon: '⚡', type: 'Electric', description: 'Paralyze enemy (may skip turn)', effect: 'paralyze', value: 0, cooldown: 0 },
  toxic: { id: 'toxic', name: 'Toxic', icon: '☠️', type: 'Poison', description: 'Badly poison enemy (increasing damage)', effect: 'poison', value: 2, cooldown: 0 },
  will_o_wisp: { id: 'will_o_wisp', name: 'Will-O-Wisp', icon: '🔥', type: 'Fire', description: 'Burn enemy (halves attack)', effect: 'burn', value: 0, cooldown: 0 },
  confuse_ray: { id: 'confuse_ray', name: 'Confuse Ray', icon: '😵', type: 'Ghost', description: 'Confuse enemy (may hurt itself)', effect: 'confuse', value: 0, cooldown: 0 },
  
  // Utility abilities
  double_team: { id: 'double_team', name: 'Double Team', icon: '👥', type: 'Normal', description: 'Boost evasion by 25%', effect: 'evasion', value: 25, cooldown: 0 },
  swords_dance: { id: 'swords_dance', name: 'Swords Dance', icon: '⚔️', type: 'Normal', description: 'Sharply raise attack', effect: 'attack_boost', value: 2, cooldown: 0 },
  calm_mind: { id: 'calm_mind', name: 'Calm Mind', icon: '🧘', type: 'Psychic', description: 'Raise Sp.Atk and Sp.Def', effect: 'spa_spd_boost', value: 1, cooldown: 0 },
  agility: { id: 'agility', name: 'Agility', icon: '💨', type: 'Psychic', description: '+5 seconds answer time this turn', effect: 'time_boost', value: 5, cooldown: 0 },
  
  // Special abilities
  transform: { id: 'transform', name: 'Transform', icon: '🎭', type: 'Normal', description: 'Copy enemy stats', effect: 'copy_stats', value: 0, cooldown: 0 },
  destiny_bond: { id: 'destiny_bond', name: 'Destiny Bond', icon: '💀', type: 'Ghost', description: 'If you faint, so does enemy', effect: 'mutual_faint', value: 0, cooldown: 0 },
  perish_song: { id: 'perish_song', name: 'Perish Song', icon: '🎵', type: 'Normal', description: 'Both faint in 3 turns', effect: 'countdown_faint', value: 3, cooldown: 0 },
  metronome: { id: 'metronome', name: 'Metronome', icon: '👆', type: 'Normal', description: 'Use a random ability', effect: 'random_ability', value: 0, cooldown: 0 },
};

// New Pokemon with expanded roster
export const NEW_POKEMON = [
  // Gen 1 Additions
  { 
    id: 'gastly', name: '鬼斯 (Gastly)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/92.png',
    unlockReq: 'Win 12 Battles', type: 'Ghost',
    stats: { hp: 15, atk: 3, def: 3, spd: 8, spatk: 8, spdef: 3 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' },
    activeAbility: 'shadow_ball'
  },
  { 
    id: 'haunter', name: '鬼斯通 (Haunter)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/93.png',
    unlockReq: 'Evolve Gastly', type: 'Ghost',
    stats: { hp: 22, atk: 4, def: 4, spd: 9, spatk: 10, spdef: 5 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' },
    activeAbility: 'confuse_ray'
  },
  { 
    id: 'machop', name: '腕力 (Machop)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/66.png',
    unlockReq: 'Win Topic 3', type: 'Fighting',
    stats: { hp: 25, atk: 7, def: 4, spd: 4, spatk: 3, spdef: 4 },
    ability: { name: 'Guts', desc: 'Attack rises when statused' },
    activeAbility: 'close_combat'
  },
  { 
    id: 'machoke', name: '豪力 (Machoke)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/67.png',
    unlockReq: 'Evolve Machop', type: 'Fighting',
    stats: { hp: 35, atk: 9, def: 6, spd: 5, spatk: 4, spdef: 5 },
    ability: { name: 'Guts', desc: 'Attack rises when statused' },
    activeAbility: 'close_combat'
  },
  { 
    id: 'magikarp', name: '鯉魚王 (Magikarp)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/129.png',
    unlockReq: 'Win 5 Battles', type: 'Water',
    stats: { hp: 10, atk: 1, def: 4, spd: 7, spatk: 1, spdef: 2 },
    ability: { name: 'Swift Swim', desc: 'Speed doubles in rain' },
    activeAbility: 'protect' // Can only protect since it's weak
  },
  { 
    id: 'dratini', name: '迷你龍 (Dratini)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/147.png',
    unlockReq: 'Win 40 Battles', type: 'Dragon',
    stats: { hp: 22, atk: 6, def: 4, spd: 5, spatk: 5, spdef: 5 },
    ability: { name: 'Shed Skin', desc: 'May heal status each turn' },
    activeAbility: 'dragon_pulse'
  },
  { 
    id: 'dragonair', name: '哈克龍 (Dragonair)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/148.png',
    unlockReq: 'Evolve Dratini', type: 'Dragon',
    stats: { hp: 32, atk: 7, def: 6, spd: 6, spatk: 7, spdef: 6 },
    ability: { name: 'Shed Skin', desc: 'May heal status each turn' },
    activeAbility: 'dragon_pulse'
  },
  
  // Gen 2 Additions
  { 
    id: 'cyndaquil', name: '火球鼠 (Cyndaquil)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/155.png',
    unlockReq: 'Win 8 Battles', type: 'Fire',
    stats: { hp: 20, atk: 5, def: 4, spd: 7, spatk: 6, spdef: 5 },
    ability: { name: 'Blaze', desc: 'Boosts Fire moves at low HP' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'quilava', name: '火岩鼠 (Quilava)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/156.png',
    unlockReq: 'Evolve Cyndaquil', type: 'Fire',
    stats: { hp: 28, atk: 6, def: 5, spd: 8, spatk: 8, spdef: 6 },
    ability: { name: 'Blaze', desc: 'Boosts Fire moves at low HP' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'totodile', name: '小鋸鱷 (Totodile)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/158.png',
    unlockReq: 'Win 8 Battles', type: 'Water',
    stats: { hp: 25, atk: 7, def: 6, spd: 4, spatk: 4, spdef: 5 },
    ability: { name: 'Torrent', desc: 'Boosts Water moves at low HP' },
    activeAbility: 'hydro_pump'
  },
  { 
    id: 'croconaw', name: '藍鱷 (Croconaw)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/159.png',
    unlockReq: 'Evolve Totodile', type: 'Water',
    stats: { hp: 32, atk: 8, def: 7, spd: 5, spatk: 5, spdef: 6 },
    ability: { name: 'Torrent', desc: 'Boosts Water moves at low HP' },
    activeAbility: 'hydro_pump'
  },
  { 
    id: 'feraligatr', name: '大力鱷 (Feraligatr)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/160.png',
    unlockReq: 'Evolve Croconaw', type: 'Water',
    stats: { hp: 42, atk: 10, def: 8, spd: 6, spatk: 6, spdef: 7 },
    ability: { name: 'Sheer Force', desc: 'Boosts moves with extra effects' },
    activeAbility: 'hydro_pump'
  },
  { 
    id: 'togepi', name: '波克比 (Togepi)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/175.png',
    unlockReq: 'Complete Campaign', type: 'Fairy',
    stats: { hp: 18, atk: 2, def: 5, spd: 2, spatk: 4, spdef: 6 },
    ability: { name: 'Serene Grace', desc: 'Boosts effect chances' },
    activeAbility: 'metronome',
    friendshipEvolution: true
  },
  { 
    id: 'togetic', name: '波克基古 (Togetic)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/176.png',
    unlockReq: 'Evolve Togepi (Friendship)', type: 'Fairy',
    stats: { hp: 28, atk: 4, def: 8, spd: 4, spatk: 7, spdef: 10 },
    ability: { name: 'Serene Grace', desc: 'Boosts effect chances' },
    activeAbility: 'metronome'
  },
  { 
    id: 'togekiss', name: '波克基斯 (Togekiss)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/468.png',
    unlockReq: 'Evolve Togetic (Shiny Stone)', type: 'Fairy',
    stats: { hp: 42, atk: 5, def: 8, spd: 7, spatk: 10, spdef: 10 },
    ability: { name: 'Serene Grace', desc: 'Boosts effect chances' },
    activeAbility: 'calm_mind'
  },
  { 
    id: 'mareep', name: '咩利羊 (Mareep)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/179.png',
    unlockReq: 'Win Topic 7', type: 'Electric',
    stats: { hp: 22, atk: 4, def: 4, spd: 3, spatk: 6, spdef: 5 },
    ability: { name: 'Static', desc: 'May paralyze on contact' },
    activeAbility: 'thunder_wave'
  },
  { 
    id: 'flaaffy', name: '茸茸羊 (Flaaffy)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/180.png',
    unlockReq: 'Evolve Mareep', type: 'Electric',
    stats: { hp: 30, atk: 5, def: 5, spd: 4, spatk: 8, spdef: 6 },
    ability: { name: 'Static', desc: 'May paralyze on contact' },
    activeAbility: 'thunder_wave'
  },
  { 
    id: 'ampharos', name: '電龍 (Ampharos)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/181.png',
    unlockReq: 'Evolve Flaaffy', type: 'Electric',
    stats: { hp: 40, atk: 6, def: 7, spd: 5, spatk: 10, spdef: 8 },
    ability: { name: 'Static', desc: 'May paralyze on contact' },
    activeAbility: 'thunderbolt'
  },
  { 
    id: 'wooper', name: '烏波 (Wooper)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/194.png',
    unlockReq: 'Win Topic 1', type: 'Water',
    stats: { hp: 25, atk: 4, def: 4, spd: 2, spatk: 3, spdef: 3 },
    ability: { name: 'Water Absorb', desc: 'Heals from Water moves' },
    activeAbility: 'recover'
  },
  { 
    id: 'quagsire', name: '沼王 (Quagsire)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/195.png',
    unlockReq: 'Evolve Wooper', type: 'Water',
    stats: { hp: 40, atk: 7, def: 7, spd: 3, spatk: 5, spdef: 6 },
    ability: { name: 'Water Absorb', desc: 'Heals from Water moves' },
    activeAbility: 'recover'
  },
  { 
    id: 'murkrow', name: '黑暗鴉 (Murkrow)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/198.png',
    unlockReq: 'Win 25 Battles', type: 'Dark',
    stats: { hp: 28, atk: 7, def: 4, spd: 8, spatk: 7, spdef: 4 },
    ability: { name: 'Super Luck', desc: 'Heightened critical hit ratio' },
    activeAbility: 'confuse_ray'
  },
  { 
    id: 'honchkrow', name: '烏鴉頭頭 (Honchkrow)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/430.png',
    unlockReq: 'Evolve Murkrow (Dusk Stone)', type: 'Dark',
    stats: { hp: 45, atk: 10, def: 5, spd: 6, spatk: 9, spdef: 5 },
    ability: { name: 'Super Luck', desc: 'Heightened critical hit ratio' },
    activeAbility: 'swords_dance'
  },
  { 
    id: 'misdreavus', name: '夢妖 (Misdreavus)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/200.png',
    unlockReq: 'Win Topic 12', type: 'Ghost',
    stats: { hp: 30, atk: 5, def: 5, spd: 8, spatk: 8, spdef: 8 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' },
    activeAbility: 'confuse_ray'
  },
  { 
    id: 'mismagius', name: '夢妖魔 (Mismagius)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/429.png',
    unlockReq: 'Evolve Misdreavus (Dusk Stone)', type: 'Ghost',
    stats: { hp: 35, atk: 5, def: 5, spd: 9, spatk: 10, spdef: 10 },
    ability: { name: 'Levitate', desc: 'Immune to Ground moves' },
    activeAbility: 'shadow_ball'
  },
  { 
    id: 'sneasel', name: '狃拉 (Sneasel)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/215.png',
    unlockReq: 'Win 30 Battles', type: 'Dark',
    stats: { hp: 25, atk: 9, def: 5, spd: 10, spatk: 4, spdef: 6 },
    ability: { name: 'Inner Focus', desc: 'Prevents flinching' },
    activeAbility: 'swords_dance'
  },
  { 
    id: 'weavile', name: '瑪狃拉 (Weavile)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/461.png',
    unlockReq: 'Evolve Sneasel (Night at high friendship)', type: 'Dark',
    stats: { hp: 35, atk: 10, def: 6, spd: 10, spatk: 5, spdef: 7 },
    ability: { name: 'Pressure', desc: 'Raises enemy PP usage' },
    activeAbility: 'swords_dance'
  },
  { 
    id: 'teddiursa', name: '熊寶寶 (Teddiursa)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/216.png',
    unlockReq: 'Win 15 Battles', type: 'Normal',
    stats: { hp: 28, atk: 7, def: 4, spd: 4, spatk: 5, spdef: 4 },
    ability: { name: 'Pickup', desc: 'May find items after battle' },
    activeAbility: 'swords_dance'
  },
  { 
    id: 'ursaring', name: '圈圈熊 (Ursaring)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/217.png',
    unlockReq: 'Evolve Teddiursa', type: 'Normal',
    stats: { hp: 45, atk: 10, def: 6, spd: 5, spatk: 6, spdef: 6 },
    ability: { name: 'Guts', desc: 'Attack rises when statused' },
    activeAbility: 'close_combat'
  },
  { 
    id: 'houndour', name: '戴魯比 (Houndour)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/228.png',
    unlockReq: 'Win Topic 8', type: 'Fire',
    stats: { hp: 22, atk: 6, def: 3, spd: 7, spatk: 7, spdef: 4 },
    ability: { name: 'Flash Fire', desc: 'Immune to Fire, powers up own Fire' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'houndoom', name: '黑魯加 (Houndoom)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/229.png',
    unlockReq: 'Evolve Houndour', type: 'Fire',
    stats: { hp: 35, atk: 8, def: 4, spd: 9, spatk: 9, spdef: 7 },
    ability: { name: 'Flash Fire', desc: 'Immune to Fire, powers up own Fire' },
    activeAbility: 'will_o_wisp'
  },
  { 
    id: 'larvitar', name: '幼基拉斯 (Larvitar)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/246.png',
    unlockReq: 'Win 45 Battles', type: 'Rock',
    stats: { hp: 25, atk: 6, def: 5, spd: 4, spatk: 4, spdef: 4 },
    ability: { name: 'Guts', desc: 'Attack rises when statused' },
    activeAbility: 'swords_dance'
  },
  { 
    id: 'pupitar', name: '沙基拉斯 (Pupitar)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/247.png',
    unlockReq: 'Evolve Larvitar', type: 'Rock',
    stats: { hp: 35, atk: 7, def: 7, spd: 5, spatk: 5, spdef: 5 },
    ability: { name: 'Shed Skin', desc: 'May heal status each turn' },
    activeAbility: 'protect'
  },
  { 
    id: 'tyranitar', name: '班基拉斯 (Tyranitar)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/248.png',
    unlockReq: 'Evolve Pupitar', type: 'Rock',
    stats: { hp: 50, atk: 10, def: 9, spd: 6, spatk: 8, spdef: 8 },
    ability: { name: 'Sand Stream', desc: 'Summons sandstorm' },
    activeAbility: 'swords_dance'
  },
  
  // Gen 3 Additions
  { 
    id: 'ralts', name: '拉魯拉斯 (Ralts)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/280.png',
    unlockReq: 'Win Topic 10', type: 'Psychic',
    stats: { hp: 15, atk: 3, def: 3, spd: 4, spatk: 5, spdef: 4 },
    ability: { name: 'Synchronize', desc: 'Passes status to foe' },
    activeAbility: 'calm_mind'
  },
  { 
    id: 'kirlia', name: '奇魯莉安 (Kirlia)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/281.png',
    unlockReq: 'Evolve Ralts', type: 'Psychic',
    stats: { hp: 22, atk: 4, def: 4, spd: 5, spatk: 7, spdef: 5 },
    ability: { name: 'Synchronize', desc: 'Passes status to foe' },
    activeAbility: 'calm_mind'
  },
  { 
    id: 'gardevoir', name: '沙奈朵 (Gardevoir)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/282.png',
    unlockReq: 'Evolve Kirlia', type: 'Psychic',
    stats: { hp: 34, atk: 6, def: 6, spd: 7, spatk: 10, spdef: 10 },
    ability: { name: 'Synchronize', desc: 'Passes status to foe' },
    activeAbility: 'psychic_blast'
  },
  { 
    id: 'gallade', name: '艾路雷朵 (Gallade)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/475.png',
    unlockReq: 'Evolve Kirlia (Male + Dawn Stone)', type: 'Fighting',
    stats: { hp: 34, atk: 10, def: 6, spd: 7, spatk: 6, spdef: 10 },
    ability: { name: 'Steadfast', desc: 'Speed rises when flinched' },
    activeAbility: 'close_combat'
  },
  { 
    id: 'aron', name: '可可多拉 (Aron)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/304.png',
    unlockReq: 'Win Topic 3', type: 'Steel',
    stats: { hp: 25, atk: 6, def: 9, spd: 2, spatk: 3, spdef: 3 },
    ability: { name: 'Sturdy', desc: 'Cannot be KOed in one hit' },
    activeAbility: 'protect'
  },
  { 
    id: 'lairon', name: '可多拉 (Lairon)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/305.png',
    unlockReq: 'Evolve Aron', type: 'Steel',
    stats: { hp: 32, atk: 8, def: 10, spd: 3, spatk: 4, spdef: 4 },
    ability: { name: 'Sturdy', desc: 'Cannot be KOed in one hit' },
    activeAbility: 'protect'
  },
  { 
    id: 'aggron', name: '波士可多拉 (Aggron)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/306.png',
    unlockReq: 'Evolve Lairon', type: 'Steel',
    stats: { hp: 40, atk: 9, def: 10, spd: 4, spatk: 5, spdef: 5 },
    ability: { name: 'Sturdy', desc: 'Cannot be KOed in one hit' },
    activeAbility: 'protect'
  },
  { 
    id: 'beldum', name: '鐵啞鈴 (Beldum)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/374.png',
    unlockReq: 'Win 50 Battles', type: 'Steel',
    stats: { hp: 20, atk: 6, def: 7, spd: 3, spatk: 4, spdef: 6 },
    ability: { name: 'Clear Body', desc: 'Prevents stat reduction' },
    activeAbility: 'protect'
  },
  { 
    id: 'metang', name: '金屬怪 (Metang)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/375.png',
    unlockReq: 'Evolve Beldum', type: 'Steel',
    stats: { hp: 30, atk: 7, def: 9, spd: 4, spatk: 5, spdef: 7 },
    ability: { name: 'Clear Body', desc: 'Prevents stat reduction' },
    activeAbility: 'agility'
  },
  { 
    id: 'metagross', name: '巨金怪 (Metagross)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/376.png',
    unlockReq: 'Evolve Metang', type: 'Steel',
    stats: { hp: 40, atk: 10, def: 10, spd: 6, spatk: 8, spdef: 8 },
    ability: { name: 'Clear Body', desc: 'Prevents stat reduction' },
    activeAbility: 'agility'
  },
  { 
    id: 'bagon', name: '寶貝龍 (Bagon)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/371.png',
    unlockReq: 'Win 55 Battles', type: 'Dragon',
    stats: { hp: 22, atk: 6, def: 5, spd: 4, spatk: 4, spdef: 3 },
    ability: { name: 'Rock Head', desc: 'Prevents recoil damage' },
    activeAbility: 'dragon_pulse'
  },
  { 
    id: 'shelgon', name: '甲殼龍 (Shelgon)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/372.png',
    unlockReq: 'Evolve Bagon', type: 'Dragon',
    stats: { hp: 32, atk: 7, def: 8, spd: 4, spatk: 5, spdef: 4 },
    ability: { name: 'Rock Head', desc: 'Prevents recoil damage' },
    activeAbility: 'protect'
  },
  { 
    id: 'salamence', name: '暴飛龍 (Salamence)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/373.png',
    unlockReq: 'Evolve Shelgon', type: 'Dragon',
    stats: { hp: 45, atk: 10, def: 7, spd: 9, spatk: 9, spdef: 7 },
    ability: { name: 'Intimidate', desc: 'Lowers enemy Attack' },
    activeAbility: 'dragon_pulse'
  },
  
  // Legendaries
  { 
    id: 'articuno', name: '急凍鳥 (Articuno)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/144.png',
    unlockReq: 'Catch in Topic 2', type: 'Ice',
    stats: { hp: 45, atk: 7, def: 8, spd: 8, spatk: 9, spdef: 10 },
    ability: { name: 'Pressure', desc: 'Raises enemy PP usage' },
    activeAbility: 'light_screen'
  },
  { 
    id: 'moltres', name: '火焰鳥 (Moltres)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/146.png',
    unlockReq: 'Catch in Topic 8', type: 'Fire',
    stats: { hp: 45, atk: 8, def: 7, spd: 8, spatk: 10, spdef: 8 },
    ability: { name: 'Pressure', desc: 'Raises enemy PP usage' },
    activeAbility: 'flamethrower'
  },
  { 
    id: 'lugia', name: '洛奇亞 (Lugia)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/249.png',
    unlockReq: 'Complete Campaign Elite', type: 'Psychic',
    stats: { hp: 50, atk: 8, def: 10, spd: 9, spatk: 9, spdef: 10 },
    ability: { name: 'Multiscale', desc: 'Halves damage at full HP' },
    activeAbility: 'recover'
  },
  { 
    id: 'ho_oh', name: '鳳王 (Ho-Oh)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/250.png',
    unlockReq: 'Complete Campaign Elite', type: 'Fire',
    stats: { hp: 50, atk: 10, def: 8, spd: 8, spatk: 9, spdef: 10 },
    ability: { name: 'Regenerator', desc: 'Heals HP when switched out' },
    activeAbility: 'recover'
  },
  { 
    id: 'celebi', name: '時拉比 (Celebi)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/251.png',
    unlockReq: 'Win 100 Battles', type: 'Grass',
    stats: { hp: 40, atk: 8, def: 8, spd: 8, spatk: 8, spdef: 8 },
    ability: { name: 'Natural Cure', desc: 'Heals status on switch' },
    activeAbility: 'recover'
  },
  { 
    id: 'rayquaza', name: '裂空座 (Rayquaza)', 
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/384.png',
    unlockReq: 'Catch in Mixed Review (Legendary)', type: 'Dragon',
    stats: { hp: 50, atk: 10, def: 8, spd: 9, spatk: 10, spdef: 8 },
    ability: { name: 'Air Lock', desc: 'Negates all weather effects' },
    activeAbility: 'dragon_pulse'
  },
];

// Additional evolution items for new Pokemon
export const NEW_EVOLUTION_ITEMS = {
  shiny_stone: { id: 'shiny_stone', name: 'Shiny Stone', icon: '💎', price: 500, description: 'Evolves certain Pokemon with light' },
  dusk_stone: { id: 'dusk_stone', name: 'Dusk Stone', icon: '🌑', price: 500, description: 'Evolves Dark/Ghost-type Pokemon' },
  dawn_stone: { id: 'dawn_stone', name: 'Dawn Stone', icon: '🌅', price: 500, description: 'Evolves certain Pokemon at dawn' },
  razor_claw: { id: 'razor_claw', name: 'Razor Claw', icon: '🦴', price: 600, description: 'Evolves Sneasel at night' },
  ice_stone: { id: 'ice_stone', name: 'Ice Stone', icon: '❄️', price: 500, description: 'Evolves Ice-type Pokemon' },
  prism_scale: { id: 'prism_scale', name: 'Prism Scale', icon: '🌈', price: 700, description: 'Evolves Feebas when traded' },
  reaper_cloth: { id: 'reaper_cloth', name: 'Reaper Cloth', icon: '👻', price: 800, description: 'Evolves Dusclops when traded' },
  protector: { id: 'protector', name: 'Protector', icon: '🛡️', price: 700, description: 'Evolves Rhydon when traded' },
};

// Friendship system
export const FRIENDSHIP_EVOLUTION_REQUIREMENTS = {
  togepi: { friendship: 220, result: 'togetic' },
  eevee_espeon: { friendship: 220, timeOfDay: 'day', result: 'espeon' },
  eevee_umbreon: { friendship: 220, timeOfDay: 'night', result: 'umbreon' },
  sneasel: { friendship: 200, timeOfDay: 'night', item: 'razor_claw', result: 'weavile' },
  chansey: { friendship: 220, result: 'blissey' },
  golbat: { friendship: 220, result: 'crobat' },
  riolu: { friendship: 220, timeOfDay: 'day', result: 'lucario' },
};

// Branching evolutions
export const BRANCHING_EVOLUTIONS = {
  eevee: {
    branches: [
      { result: 'vaporeon', method: 'item', item: 'water_stone', description: 'Use Water Stone' },
      { result: 'jolteon', method: 'item', item: 'thunder_stone', description: 'Use Thunder Stone' },
      { result: 'flareon', method: 'item', item: 'fire_stone', description: 'Use Fire Stone' },
      { result: 'espeon', method: 'friendship', timeOfDay: 'day', friendship: 220, description: 'High friendship during day' },
      { result: 'umbreon', method: 'friendship', timeOfDay: 'night', friendship: 220, description: 'High friendship during night' },
      { result: 'leafeon', method: 'item', item: 'leaf_stone', description: 'Use Leaf Stone' },
      { result: 'glaceon', method: 'item', item: 'ice_stone', description: 'Use Ice Stone' },
      { result: 'sylveon', method: 'friendship_fairy', friendship: 220, knowsFairyMove: true, description: 'High friendship + Fairy move' },
    ]
  },
  kirlia: {
    branches: [
      { result: 'gardevoir', method: 'level', level: 30, description: 'Level up to 30' },
      { result: 'gallade', method: 'item', item: 'dawn_stone', genderRequired: 'male', description: 'Male + Dawn Stone' },
    ]
  },
  slowpoke: {
    branches: [
      { result: 'slowbro', method: 'level', level: 37, description: 'Level up to 37' },
      { result: 'slowking', method: 'trade_item', item: 'kings_rock', description: 'Trade holding King\'s Rock' },
    ]
  },
  poliwhirl: {
    branches: [
      { result: 'poliwrath', method: 'item', item: 'water_stone', description: 'Use Water Stone' },
      { result: 'politoed', method: 'trade_item', item: 'kings_rock', description: 'Trade holding King\'s Rock' },
    ]
  },
  gloom: {
    branches: [
      { result: 'vileplume', method: 'item', item: 'leaf_stone', description: 'Use Leaf Stone' },
      { result: 'bellossom', method: 'item', item: 'sun_stone', description: 'Use Sun Stone' },
    ]
  },
  tyrogue: {
    branches: [
      { result: 'hitmonlee', method: 'stat_check', condition: 'atk > def', description: 'Attack > Defense at Lv.20' },
      { result: 'hitmonchan', method: 'stat_check', condition: 'def > atk', description: 'Defense > Attack at Lv.20' },
      { result: 'hitmontop', method: 'stat_check', condition: 'atk == def', description: 'Attack = Defense at Lv.20' },
    ]
  },
  wurmple: {
    branches: [
      { result: 'silcoon', method: 'personality', value: 'high', description: 'Random based on personality (-> Beautifly)' },
      { result: 'cascoon', method: 'personality', value: 'low', description: 'Random based on personality (-> Dustox)' },
    ]
  },
};

// Add more Eeveelutions
export const ADDITIONAL_EEVEELUTIONS = {
  leafeon: {
    id: 'leafeon', name: '葉伊貝 (Leafeon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/470.png',
    unlockReq: 'Evolve Eevee (Leaf Stone)', type: 'Grass',
    stats: { hp: 35, atk: 9, def: 10, spd: 8, spatk: 5, spdef: 6 },
    ability: { name: 'Leaf Guard', desc: 'Prevents status in sun' },
    activeAbility: 'solar_beam'
  },
  glaceon: {
    id: 'glaceon', name: '冰伊貝 (Glaceon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/471.png',
    unlockReq: 'Evolve Eevee (Ice Stone)', type: 'Ice',
    stats: { hp: 35, atk: 5, def: 9, spd: 6, spatk: 10, spdef: 8 },
    ability: { name: 'Snow Cloak', desc: 'Raises evasion in hail' },
    activeAbility: 'light_screen'
  },
  sylveon: {
    id: 'sylveon', name: '仙子伊貝 (Sylveon)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/700.png',
    unlockReq: 'Evolve Eevee (High Friendship + Fairy Move)', type: 'Fairy',
    stats: { hp: 45, atk: 6, def: 6, spd: 5, spatk: 9, spdef: 10 },
    ability: { name: 'Pixilate', desc: 'Normal moves become Fairy' },
    activeAbility: 'calm_mind'
  },
};

// Additional trade evolutions
export const TRADE_EVOLUTIONS = {
  slowking: {
    id: 'slowking', name: '呆呆王 (Slowking)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/199.png',
    unlockReq: 'Evolve Slowpoke (Trade + King\'s Rock)', type: 'Water',
    stats: { hp: 45, atk: 6, def: 7, spd: 3, spatk: 9, spdef: 9 },
    ability: { name: 'Own Tempo', desc: 'Prevents confusion' },
    activeAbility: 'calm_mind'
  },
  politoed: {
    id: 'politoed', name: '牛蛙君 (Politoed)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/186.png',
    unlockReq: 'Evolve Poliwhirl (Trade + King\'s Rock)', type: 'Water',
    stats: { hp: 40, atk: 6, def: 7, spd: 6, spatk: 8, spdef: 8 },
    ability: { name: 'Drizzle', desc: 'Summons rain' },
    activeAbility: 'hydro_pump'
  },
  bellossom: {
    id: 'bellossom', name: '美麗花 (Bellossom)',
    img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/182.png',
    unlockReq: 'Evolve Gloom (Sun Stone)', type: 'Grass',
    stats: { hp: 35, atk: 7, def: 8, spd: 5, spatk: 8, spdef: 9 },
    ability: { name: 'Chlorophyll', desc: 'Speed doubles in sun' },
    activeAbility: 'solar_beam'
  },
};

export default {
  ACTIVE_ABILITIES,
  NEW_POKEMON,
  NEW_EVOLUTION_ITEMS,
  FRIENDSHIP_EVOLUTION_REQUIREMENTS,
  BRANCHING_EVOLUTIONS,
  ADDITIONAL_EEVEELUTIONS,
  TRADE_EVOLUTIONS,
};