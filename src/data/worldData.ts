import rawGen12 from './gen12PokemonRaw.json';
import rawGen3 from './gen3PokemonRaw.json';
import {
  BallKind,
  BaseStatsBlock,
  BerryId,
  BoostItemId,
  CreatureInstance,
  DropItemDef,
  ElementType,
  EvoStoneId,
  HeldItemId,
  HuntZoneDef,
  InventoryState,
  MarketListing,
  PokemonSpeciesDef,
  RarityTier,
  SkillDef,
  StatusHealKind,
} from './gameTypes';
import { EVO_STONE_ORDER } from './evolutionData';
import {
  BERRY_ORDER,
  BOOST_ORDER,
  ESSENCE_ELEMENTS,
  HELD_ITEM_ORDER,
  TM_BY_ID,
} from './itemsCatalog';
import { getRiverCenterAt } from './worldCollision';

export const ELEMENT_COLORS: Record<
  ElementType,
  { bg: string; border: string; text: string; hex: string }
> = {
  PLANTA: { bg: 'bg-emerald-600/90', border: 'border-emerald-400', text: 'text-emerald-300', hex: '#10b981' },
  FUEGO: { bg: 'bg-orange-600/90', border: 'border-orange-400', text: 'text-orange-300', hex: '#f97316' },
  AGUA: { bg: 'bg-sky-600/90', border: 'border-sky-400', text: 'text-sky-300', hex: '#0ea5e9' },
  ELÉCTRICO: { bg: 'bg-yellow-500/90', border: 'border-yellow-300', text: 'text-yellow-300', hex: '#eab308' },
  VOLADOR: { bg: 'bg-indigo-500/90', border: 'border-indigo-300', text: 'text-indigo-200', hex: '#818cf8' },
  BICHO: { bg: 'bg-lime-600/90', border: 'border-lime-400', text: 'text-lime-300', hex: '#84cc16' },
  VENENO: { bg: 'bg-purple-600/90', border: 'border-purple-400', text: 'text-purple-300', hex: '#a855f7' },
  TIERRA: { bg: 'bg-amber-700/90', border: 'border-amber-500', text: 'text-amber-300', hex: '#d97706' },
  ROCA: { bg: 'bg-stone-600/90', border: 'border-stone-400', text: 'text-stone-300', hex: '#a8a29e' },
  PSÍQUICO: { bg: 'bg-pink-600/90', border: 'border-pink-400', text: 'text-pink-300', hex: '#ec4899' },
  HIELO: { bg: 'bg-cyan-500/90', border: 'border-cyan-300', text: 'text-cyan-200', hex: '#22d3ee' },
  DRAGÓN: { bg: 'bg-violet-700/90', border: 'border-violet-400', text: 'text-violet-300', hex: '#7c3aed' },
  FANTASMA: { bg: 'bg-indigo-800/90', border: 'border-indigo-400', text: 'text-indigo-300', hex: '#6366f1' },
  SINIESTRO: { bg: 'bg-zinc-800/90', border: 'border-zinc-500', text: 'text-zinc-300', hex: '#71717a' },
  ACERO: { bg: 'bg-slate-500/90', border: 'border-slate-300', text: 'text-slate-200', hex: '#94a3b8' },
  LUCHA: { bg: 'bg-red-700/90', border: 'border-red-400', text: 'text-red-300', hex: '#ef4444' },
  HADA: { bg: 'bg-rose-500/90', border: 'border-rose-300', text: 'text-rose-200', hex: '#f472b6' },
  NORMAL: { bg: 'bg-slate-400/90', border: 'border-slate-200', text: 'text-slate-200', hex: '#cbd5e1' },
};

export const BALL_ORDER: BallKind[] = ['poke', 'great', 'ultra', 'premier', 'master'];

export const BALL_CONFIG: Record<
  BallKind,
  {
    label: string;
    multiplier: number;
    rateLabel: string;
    cost: number;
    packSize: number;
    accentHex: string;
    desc: string;
  }
> = {
  poke: {
    label: 'Poké Ball',
    multiplier: 1,
    rateLabel: 'x1',
    cost: 240,
    packSize: 1,
    accentHex: '#ef4444',
    desc: 'Ratio estándar x1 para Pokémon de rutas iniciales.',
  },
  great: {
    label: 'Super Ball',
    multiplier: 2,
    rateLabel: 'x2',
    cost: 980,
    packSize: 1,
    accentHex: '#38bdf8',
    desc: 'Ratio x2 ideal para capturas rápidas en zonas medias.',
  },
  ultra: {
    label: 'Ultra Ball',
    multiplier: 3,
    rateLabel: 'x3',
    cost: 3200,
    packSize: 1,
    accentHex: '#facc15',
    desc: 'Ratio x3 de alto rendimiento en cavernas y glaciares.',
  },
  premier: {
    label: 'Premier Ball',
    multiplier: 4,
    rateLabel: 'x4 · Rainbow',
    cost: 7800,
    packSize: 1,
    accentHex: '#f472b6',
    desc: 'Ratio x4 y otorga Brillo Rainbow permanente al Pokémon atrapado.',
  },
  master: {
    label: 'Master Ball',
    multiplier: 5,
    rateLabel: 'x5 · Máxima',
    cost: 42000,
    packSize: 1,
    accentHex: '#c084fc',
    desc: 'Ratio x5 definitivo con captura 100% garantizada.',
  },
};

export const RARITY_CONFIG: Record<
  RarityTier,
  { label: string; bonusPct: number; textClass: string; badgeClass: string; hex: string }
> = {
  NORMAL: {
    label: 'Normal',
    bonusPct: 0,
    textClass: 'text-slate-300',
    badgeClass: 'bg-slate-800/95 border-slate-500/85 text-slate-200',
    hex: '#cbd5e1',
  },
  RARO: {
    label: 'Raro',
    bonusPct: 15,
    textClass: 'text-sky-300',
    badgeClass: 'bg-gradient-to-r from-sky-900/95 to-cyan-900/95 border-sky-400 text-sky-100',
    hex: '#38bdf8',
  },
  ÉPICO: {
    label: 'Épico',
    bonusPct: 28,
    textClass: 'text-fuchsia-300',
    badgeClass:
      'bg-gradient-to-r from-fuchsia-900/95 via-purple-900/95 to-violet-900/95 border-fuchsia-400 text-fuchsia-100 shadow-[0_0_8px_rgba(232,121,249,0.28)]',
    hex: '#e879f9',
  },
  LEGENDARIO: {
    label: 'Legendario',
    bonusPct: 45,
    textClass: 'text-amber-300',
    badgeClass:
      'bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-400 border-amber-200 text-slate-950 font-extrabold shadow-[0_0_8px_rgba(251,191,36,0.38)]',
    hex: '#fbbf24',
  },
  SHINY: {
    label: 'Shiny',
    bonusPct: 60,
    textClass: 'text-yellow-200',
    badgeClass:
      'bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 border-white/90 text-slate-950 font-extrabold shadow-[0_0_8px_rgba(253,224,71,0.45)]',
    hex: '#fde047',
  },
};

export const NATURES_LIST = [
  { name: 'Firme', up: 'ATQ', down: 'AT.ESP' },
  { name: 'Miedosa', up: 'VEL', down: 'ATQ' },
  { name: 'Modesta', up: 'AT.ESP', down: 'ATQ' },
  { name: 'Alegre', up: 'VEL', down: 'AT.ESP' },
  { name: 'Audaz', up: 'ATQ', down: 'VEL' },
  { name: 'Serena', up: 'DEF.ESP', down: 'ATQ' },
  { name: 'Osada', up: 'DEF', down: 'ATQ' },
  { name: 'Cauta', up: 'DEF.ESP', down: 'AT.ESP' },
  { name: 'Agitada', up: 'DEF', down: 'AT.ESP' },
];

export function computePokemonStats(
  base: BaseStatsBlock,
  ivs: BaseStatsBlock,
  attributes: BaseStatsBlock,
  level: number,
  natureUp: string,
  natureDown: string,
  rarityBonusPct = 0,
  essenceBonusPct = 0,
  candyStats?: Partial<BaseStatsBlock>
): BaseStatsBlock {
  const bonusMult = 1 + Math.max(0, rarityBonusPct + essenceBonusPct) / 100;
  const calcPs = Math.floor(
    (Math.floor(((2 * base.ps + ivs.ps + Math.floor(attributes.ps * 2)) * level) / 100) +
      level +
      10) *
      bonusMult
  );
  const calcOther = (b: number, iv: number, attr: number, label: string) => {
    const raw =
      Math.floor(((2 * b + iv + Math.floor(attr * 2)) * level) / 100) + 5;
    const mult = natureUp === label ? 1.1 : natureDown === label ? 0.9 : 1.0;
    return Math.floor(raw * mult * bonusMult);
  };
  return {
    ps: calcPs + Math.max(0, Math.floor(candyStats?.ps ?? 0)),
    atk: calcOther(base.atk, ivs.atk, attributes.atk, 'ATQ') + Math.max(0, Math.floor(candyStats?.atk ?? 0)),
    def: calcOther(base.def, ivs.def, attributes.def, 'DEF') + Math.max(0, Math.floor(candyStats?.def ?? 0)),
    spAtk: calcOther(base.spAtk, ivs.spAtk, attributes.spAtk, 'AT.ESP') + Math.max(0, Math.floor(candyStats?.spAtk ?? 0)),
    spDef: calcOther(base.spDef, ivs.spDef, attributes.spDef, 'DEF.ESP') + Math.max(0, Math.floor(candyStats?.spDef ?? 0)),
    vel: calcOther(base.vel, ivs.vel, attributes.vel, 'VEL') + Math.max(0, Math.floor(candyStats?.vel ?? 0)),
  };
}

export function computeEquippedCreatureStats(
  creature: CreatureInstance,
  sp: PokemonSpeciesDef
): BaseStatsBlock {
  const base = computePokemonStats(
    sp.baseStats,
    creature.ivs,
    creature.attributes,
    creature.level,
    creature.natureUp,
    creature.natureDown,
    creature.rarityBonusPct,
    creature.essenceBonusPct ?? 0,
    creature.candyStats
  );
  const hasChoiceBand = creature.equippedItems.includes('item_choice_band');
  const hasRockyHelmet = creature.equippedItems.includes('item_rocky_helmet');
  const hasExpertBelt = creature.equippedItems.includes('item_expert_belt');
  const berryActive = !creature.berryExpiresAt || Date.now() < creature.berryExpiresAt;
  const hasCheriBerry = creature.berry === 'berry_cheri' && berryActive;
  const velMult = (hasExpertBelt ? 1.18 : 1) * (hasCheriBerry ? 1.05 : 1);
  return {
    ps: base.ps,
    atk: hasChoiceBand ? Math.round(base.atk * 1.2) : base.atk,
    spAtk: hasChoiceBand ? Math.round(base.spAtk * 1.2) : base.spAtk,
    def: hasRockyHelmet ? Math.round(base.def * 1.18) : base.def,
    spDef: hasRockyHelmet ? Math.round(base.spDef * 1.18) : base.spDef,
    vel: velMult !== 1 ? Math.round(base.vel * velMult) : base.vel,
  };
}

export function getCreatureCombatSkills(
  creature: CreatureInstance,
  sp: PokemonSpeciesDef
): SkillDef[] {
  const unlockedSpecies = sp.skills.filter((s) => creature.level >= s.unlockLevel);
  const coreSpecies = unlockedSpecies.length > 0 ? unlockedSpecies : [sp.skills[0]];

  const tmSkills: SkillDef[] = [];
  for (const tmId of creature.equippedTms) {
    if (!tmId) continue;
    const tm = TM_BY_ID[tmId];
    if (!tm) continue;
    if (tmSkills.some((s) => s.id === tm.id)) continue;
    tmSkills.push({
      id: tm.id,
      name: tm.name,
      element: tm.element,
      category: tm.category,
      targeting: tm.targeting ?? 'Objetivo',
      power: tm.power,
      cooldown: tm.cooldown,
      unlockLevel: 1,
      description: `${tm.code} (${tm.rarity}): ${tm.description}`,
      isTm: true,
      tmRarity: tm.rarity,
    });
  }

  const availableMap = new Map<string, SkillDef>();
  for (const s of coreSpecies) availableMap.set(s.id, s);
  for (const s of tmSkills) availableMap.set(s.id, s);

  if (creature.selectedSkillIds && creature.selectedSkillIds.length > 0) {
    const chosen: SkillDef[] = [];
    for (const id of creature.selectedSkillIds) {
      const found = availableMap.get(id);
      if (found && !chosen.some((x) => x.id === found.id)) {
        chosen.push(found);
      }
      if (chosen.length >= 4) break;
    }
    if (chosen.length > 0) {
      return chosen;
    }
  }

  if (tmSkills.length === 0) {
    return coreSpecies.slice(0, 4);
  }
  if (tmSkills.length >= 4) {
    return tmSkills.slice(0, 4);
  }
  const keepSpecies = Math.max(0, 4 - tmSkills.length);
  return [...coreSpecies.slice(0, keepSpecies), ...tmSkills].slice(0, 4);
}

export function computeWildCombatStats(
  sp: PokemonSpeciesDef,
  level: number,
  rarity: RarityTier,
  isShiny: boolean
): {
  rarityBonusPct: number;
  maxHp: number;
  atk: number;
  def: number;
  vel: number;
  goldDrop: number;
  expGain: number;
} {
  const baseRarityPct = RARITY_CONFIG[rarity].bonusPct;
  const shinyExtraPct = isShiny && rarity !== 'SHINY' ? 25 : 0;
  const rarityBonusPct = baseRarityPct + shinyExtraPct;
  const mult = 1 + rarityBonusPct / 100;
  const bstScale = 0.8 + (sp.bst / 600) * 0.45;
  const lvCurve = Math.pow(level, 1.12);

  // Balanced early-game ramp (Nv 1-15): durable enough not to 1-shot in Zone 1, gentle ATK so Nv 5 beginners aren't overwhelmed
  const earlyFactor = level < 16 ? Math.max(0, Math.min(1, (level - 1) / 15)) : 1;
  const earlyHpScale = 0.88 + earlyFactor * 0.12;
  const earlyAtkScale = 0.56 + earlyFactor * 0.44;
  const earlyRarityMult = level < 12 ? 1 + (mult - 1) * 0.52 : mult;

  const maxHp = Math.max(
    78,
    Math.round((sp.baseStats.ps * 2.25 + lvCurve * 24) * bstScale * earlyRarityMult * earlyHpScale)
  );
  const offBase = Math.max(sp.baseStats.atk, sp.baseStats.spAtk);
  const defBase = Math.max(sp.baseStats.def, sp.baseStats.spDef);
  const atk = Math.max(
    5,
    Math.round((offBase * 0.34 + lvCurve * 1.45 + 5) * earlyRarityMult * earlyAtkScale)
  );
  const def = Math.max(4, Math.round((defBase * 0.28 + lvCurve * 1.05) * earlyRarityMult));
  const vel = Math.max(8, Math.round((sp.baseStats.vel * 0.4 + Math.pow(level, 1.05) * 1.1) * mult));
  const goldDrop = Math.max(18, Math.round((60 + level * 16) * (1 + rarityBonusPct / 140)));
  const expGain = Math.round((55 + level * 18) * (1 + rarityBonusPct / 130));

  return { rarityBonusPct, maxHp, atk, def, vel, goldDrop, expGain };
}

const TYPE_MAP: Record<string, ElementType> = {
  Grass: 'PLANTA',
  Fire: 'FUEGO',
  Water: 'AGUA',
  Electric: 'ELÉCTRICO',
  Flying: 'VOLADOR',
  Bug: 'BICHO',
  Poison: 'VENENO',
  Ground: 'TIERRA',
  Rock: 'ROCA',
  Psychic: 'PSÍQUICO',
  Ice: 'HIELO',
  Dragon: 'DRAGÓN',
  Ghost: 'FANTASMA',
  Dark: 'SINIESTRO',
  Steel: 'ACERO',
  Fighting: 'LUCHA',
  Fairy: 'HADA',
  Normal: 'NORMAL',
};

export const ASSET_URLS = {
  sanctuaryBuilding: './src/assets/images/sanctuary_building_1795382983240.jpg',
  townPropsPack: './src/assets/images/town_props_pack_1795382996428.jpg',
  heroCharactersPack: './src/assets/images/hero_characters_pack_1795382984081.jpg',
  heroMaleWalkSheet: './src/assets/images/hero_male_walk_sheet_1795405357916.jpg',
  heroFemaleWalkSheet: './src/assets/images/hero_female_walk_sheet_1795405356663.jpg',
  atlasBannerMeadow: './src/assets/images/atlas_banner_meadow_1795382988873.jpg',
  itemsBallsPotionSheet: './src/assets/images/items_balls_potion_sheet_1795406029302.jpg',
  volcanicCavePack: './src/assets/images/volcanic_cave_pack_1795406031963.jpg',
  iceDungeonPack: './src/assets/images/ice_dungeon_pack_1795406031568.jpg',
  waterJunglePack: './src/assets/images/water_jungle_pack_1795406031490.jpg',
  biomeGroundTiles: './src/assets/images/biome_ground_tiles_1795408553470.jpg',
  biomeBordersDecor: './src/assets/images/biome_borders_decor_1795408553860.jpg',
  evoStonesSheet: './src/assets/images/evo_stones_sheet_1795422932440.jpg',
  heldBerriesSheet: './src/assets/images/held_berries_sheet_1795422934807.jpg',
  skillIconsSheetA: './src/assets/images/skill_icons_sheet_a_1795422935830.jpg',
  skillIconsSheetB: './src/assets/images/skill_icons_sheet_b_1795422935377.jpg',
  skillIconsSheetC: './src/assets/images/skill_icons_mt_c_1795594560104.jpg',
  skillIconsSheetD: './src/assets/images/skill_icons_mt_d_1795594561469.jpg',
  skillIconsSheetE: './src/assets/images/skill_icons_mt_e_1795594562857.jpg',
  skillIconsSheetF: './src/assets/images/skill_icons_mt_f_1795594563192.jpg',
  nurseJoyHealer: './src/assets/images/nurse_joy_healer_1795594558442.jpg',
  candyIconsSheetA: './src/assets/images/candy_icons_sheet_a_1795532046624.jpg',
  candyIconsSheetB: './src/assets/images/candy_icons_sheet_b_1795532045654.jpg',
  tmDiscsSheet: './src/assets/images/tm_discs_sheet_1795422936317.jpg',
  boostsSheet: './src/assets/images/boost_icons_sheet_1795426901970.jpg',
  revive50Icon: './src/assets/images/revive_half_icon_1795430507775.jpg',
  revive100Icon: './src/assets/images/revive_max_icon_1795430508537.jpg',
  burnHealIcon: './src/assets/images/antiquemar_icon_1795533639805.jpg',
  antidoteIcon: './src/assets/images/antidoto_icon_1795533640353.jpg',
  shinyStoneIcon: './src/assets/images/shiny_stone_icon_1795530730689.jpg',
  guildLogoKanto: './src/assets/images/guild_logo_kanto_1795530731145.jpg',
  guildLogoJohto: './src/assets/images/guild_logo_johto_1795530731188.jpg',
  guildLogoShiny: './src/assets/images/guild_logo_shiny_1795530731510.jpg',
  masterKeyIcon: './src/assets/images/master_key_icon_1795539757025.jpg',
  outfitAkatsukiMaleSheet: './src/assets/images/outfit_akatsuki_male_sheet_1795542818505.jpg',
  outfitAkatsukiFemaleSheet: './src/assets/images/outfit_akatsuki_female_sheet_1795542820211.jpg',
  outfitAdventurerMaleSheet: './src/assets/images/outfit_adventurer_male_sheet_1795542822771.jpg',
  outfitAdventurerFemaleSheet: './src/assets/images/outfit_adventurer_female_sheet_1795542821299.jpg',
  outfitPokeAceMaleSheet: './src/assets/images/outfit_pokeace_male_sheet_1795542823124.jpg',
  outfitPokeAceFemaleSheet: './src/assets/images/outfit_pokeace_female_sheet_1795542824006.jpg',
  outfitRangerMaleSheet: './src/assets/images/outfit_ranger_male_sheet_1795542825634.jpg',
  outfitRangerFemaleSheet: './src/assets/images/outfit_ranger_female_sheet_1795542824635.jpg',
  outfitAstronautMaleSheet: './src/assets/images/astronaut_male_sheet_1795943250166.jpg',
  outfitAstronautFemaleSheet: './src/assets/images/astronaut_female_sheet_1795943251908.jpg',
  outfitPikachuMaleSheet: './src/assets/images/pikachu_hoodie_male_sheet_1795943252578.jpg',
  outfitPikachuFemaleSheet: './src/assets/images/pikachu_hoodie_female_sheet_1795943251639.jpg',
  superPotion80Icon: './src/assets/images/super_potion_80_icon_1795598081275.jpg',
  clanEmblemsSheet: './src/assets/images/clan_emblems_sheet_1795598082232.jpg',
  dockMainIconsSheet: './src/assets/images/dock_main_icons_sheet_1795598083772.jpg',
  dockSubIconsSheet: './src/assets/images/dock_sub_icons_sheet_1795598083321.jpg',

  villageBuildingsSheet: './assets/aistudio/LStJP9_daee1880.png',
  vfxFire: './assets/aistudio/99f20389-a242-45ec-be8d-b09e191dba01_8b262f9f.png',
  vfxRock: './assets/aistudio/5cfd97f3-8e20-4f80-a787-5c95e8ae54ca_dc2c1c24.png',
  vfxLeafRing: './assets/aistudio/eec22705-9e4c-4c96-b409-80f1fdb04d38_eb45dff0.png',
  vfxEarthMud: './assets/aistudio/617f12f9-a1b1-4090-972f-400f9ff435c2_e9893b76.png',
  vfxClawAura: './assets/aistudio/34c7b811-e100-4136-b864-7e33bbd72acb_973e9759.png',
  vfxBubble: './assets/aistudio/75d91278-ce0f-487a-9220-1b55d12a5c25_3a761b0b.png',
  vfxWave: './assets/aistudio/9b110215-3c1a-458d-91c1-e96da714e292_8d780262.png',
  vfxLeafBlade: './assets/aistudio/255cc121-ea7c-4fac-95ba-55ef08568649_67e06e3e.png',
  vfxPoisonJab: './assets/aistudio/06c080b1-25f8-4d92-bef7-9e3b0db8c554_967d1018.png',
  vfxDarkSlash: './assets/aistudio/c86f207a-02af-4018-9909-ea1369d7b7e3_899691e3.png',
  vfxShadowOrb: './assets/aistudio/2e8f8747-5b36-4449-a514-32d65850b3db_c232e4d0.png',
  vfxPhantomEyes: './assets/aistudio/d506eea2-cc58-44c6-aff2-46a502f010fe_ff857d6a.png',
  vfxDarkSmoke: './assets/aistudio/566a3886-269b-499c-b131-6c7a2a88cf4e_80d17a81.png',
  vfxAcidSheet: './assets/aistudio/14793_edc35664.png',
  vfxMultiSheet: './assets/aistudio/3860_e744c297.png',

  groundGrass: './assets/aistudio/Ground_grass_d931a1da.png',
  road1Grass: './assets/aistudio/Road1_grass_a6138307.png',
  road2Grass: './assets/aistudio/Road2_grass_42bcb914.png',
  road3Grass: './assets/aistudio/Road3_grass_e2522e25.png',
  road4Grass: './assets/aistudio/Road4_grass_0ab034bb.png',
  road5Grass: './assets/aistudio/Road5_grass_a8b0a41e.png',
  road1Ground: './assets/aistudio/Road1_ground_67d169fc.png',
  road2Ground: './assets/aistudio/Road2_ground_77711568.png',
  road3Ground: './assets/aistudio/Road3_ground_800803e1.png',
  road4Ground: './assets/aistudio/Road4_ground_835368e7.png',
  road5Ground: './assets/aistudio/Road5_ground_49eb1a63.png',
  bridges: './assets/aistudio/Bridges_4a75c1bd.png',
  assetsSource: './assets/aistudio/Assets_source_c268d79a.png',
  water1: './assets/aistudio/Water_animation_1d64e74e.png',
  water8: './assets/aistudio/Water_animation8_bb07db40.png',
  water14: './assets/aistudio/Water_animation14_3b34a237.png',

  trees: {
    Tree1: './assets/aistudio/Tree1_6a7b6891.png',
    Tree2: './assets/aistudio/Tree2_629f32ed.png',
    Tree3: './assets/aistudio/Tree3_b285a927.png',
    Flower_tree1: './assets/aistudio/Flower_tree1_ca3155f2.png',
    Flower_tree2: './assets/aistudio/Flower_tree2_99f1abac.png',
    Flower_tree3: './assets/aistudio/Flower_tree3_f93c8c4e.png',
    Fruit_tree1: './assets/aistudio/Fruit_tree1_54803632.png',
    Fruit_tree2: './assets/aistudio/Fruit_tree2_c6b70f37.png',
    Fruit_tree3: './assets/aistudio/Fruit_tree3_beb7b33e.png',
    Autumn_tree1: './assets/aistudio/Autumn_tree1_209c1727.png',
    Autumn_tree2: './assets/aistudio/Autumn_tree2_14ba6b5c.png',
    Autumn_tree3: './assets/aistudio/Autumn_tree3_73a7d3f3.png',
    Moss_tree1: './assets/aistudio/Moss_tree1_1a758bff.png',
    Moss_tree2: './assets/aistudio/Moss_tree2_9d9aec3e.png',
    Moss_tree3: './assets/aistudio/Moss_tree3_68089080.png',
    Broken_tree1: './assets/aistudio/Broken_tree1_9ba4f9b9.png',
    Broken_tree4: './assets/aistudio/Broken_tree4_574e3e31.png',
    Burned_tree1: './assets/aistudio/Burned_tree1_23152d92.png',
    Burned_tree2: './assets/aistudio/Burned_tree2_42a12f72.png',
    Burned_tree3: './assets/aistudio/Burned_tree3_bb1244c1.png',
    Palm_tree1_1: './assets/aistudio/Palm_tree1_1_7617ccb6.png',
    Palm_tree2_1: './assets/aistudio/Palm_tree2_1_52c8cc45.png',
    Snow_tree1: './assets/aistudio/Snow_tree1_582c6263.png',
    Snow_tree2: './assets/aistudio/Snow_tree2_153b28d9.png',
    Snow_tree3: './assets/aistudio/Snow_tree3_dc3609c3.png',
    Snow_christmass_tree1: './assets/aistudio/Snow_christmass_tree1_a967f3cd.png',
    Snow_christmass_tree2: './assets/aistudio/Snow_christmass_tree2_d07ba421.png',
    Snow_christmass_tree3: './assets/aistudio/Snow_christmass_tree3_0d653a5e.png',
  },
} as const;

export function getPokemonAnimUrl(slug: string, isShiny = false): string {
  return isShiny
    ? `./sprites/bw-shiny/${slug}.gif`
    : `./sprites/bw-anim/${slug}.gif`;
}

export function getPokemonStaticUrl(slug: string, isShiny = false): string {
  return getPokemonAnimUrl(slug, isShiny);
}

const ELEMENT_SKILLS_POOL: Record<ElementType, SkillDef[]> = {
  PLANTA: [
    { id: 'latigo_cepa', name: 'Látigo Cepa', element: 'PLANTA', category: 'Físico', targeting: 'Objetivo', power: 45, cooldown: 2.1, unlockLevel: 1, description: 'Golpea con lianas veloces.' },
    { id: 'hoja_afilada', name: 'Hoja Afilada', element: 'PLANTA', category: 'Físico', targeting: 'Área', power: 62, cooldown: 3.2, unlockLevel: 1, description: 'Lanza hojas cortantes en abanico.' },
    { id: 'rayo_solar', name: 'Rayo Solar', element: 'PLANTA', category: 'Especial', targeting: 'Área', power: 110, cooldown: 6.4, unlockLevel: 24, description: 'Haz solar de gran intensidad.' },
    { id: 'tormenta_floral', name: 'Tormenta Floral', element: 'PLANTA', category: 'Físico', targeting: 'Área', power: 124, cooldown: 5.5, unlockLevel: 95, description: 'Vendaval cortante de pétalos y hojas esmeralda de nivel maestro.' },
  ],
  FUEGO: [
    { id: 'ascuas', name: 'Ascuas', element: 'FUEGO', category: 'Especial', targeting: 'Objetivo', power: 45, cooldown: 2.0, unlockLevel: 1, description: 'Dispara chispas ardientes.' },
    { id: 'lanzallamas', name: 'Lanzallamas', element: 'FUEGO', category: 'Especial', targeting: 'Área', power: 88, cooldown: 3.7, unlockLevel: 1, description: 'Chorro intenso de fuego.' },
    { id: 'llamarada', name: 'Llamarada', element: 'FUEGO', category: 'Especial', targeting: 'Área', power: 115, cooldown: 6.8, unlockLevel: 28, description: 'Detonación ígnea devastadora.' },
    { id: 'erupcion_solar', name: 'Erupción Solar', element: 'FUEGO', category: 'Especial', targeting: 'Área', power: 132, cooldown: 6.0, unlockLevel: 98, description: 'Estallido volcánico que incinera el campo con lava fundida.' },
  ],
  AGUA: [
    { id: 'pistola_agua', name: 'Pistola Agua', element: 'AGUA', category: 'Especial', targeting: 'Objetivo', power: 44, cooldown: 2.0, unlockLevel: 1, description: 'Torrente rápido de agua.' },
    { id: 'hidropulso', name: 'Hidropulso', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 68, cooldown: 3.4, unlockLevel: 1, description: 'Onda expansiva acuática.' },
    { id: 'hidrobomba', name: 'Hidrobomba', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 112, cooldown: 6.2, unlockLevel: 30, description: 'Cañón de agua a máxima presión.' },
    { id: 'marejada_abisal', name: 'Marejada Abisal', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 128, cooldown: 5.7, unlockLevel: 96, description: 'Tromba oceánica abisal de altísima presión hidráulica.' },
  ],
  ELÉCTRICO: [
    { id: 'impactrueno', name: 'Impactrueno', element: 'ELÉCTRICO', category: 'Especial', targeting: 'Objetivo', power: 44, cooldown: 1.9, unlockLevel: 1, description: 'Descarga eléctrica veloz.' },
    { id: 'rayo', name: 'Rayo', element: 'ELÉCTRICO', category: 'Especial', targeting: 'Área', power: 90, cooldown: 3.8, unlockLevel: 1, description: 'Descarga fulminante en área.' },
    { id: 'trueno', name: 'Trueno', element: 'ELÉCTRICO', category: 'Especial', targeting: 'Área', power: 115, cooldown: 6.5, unlockLevel: 30, description: 'Relámpago celestial.' },
    { id: 'supernova_volt', name: 'Supernova Volt', element: 'ELÉCTRICO', category: 'Especial', targeting: 'Área', power: 130, cooldown: 5.8, unlockLevel: 98, description: 'Sobrecarga electromagnética radial de alto voltaje.' },
  ],
  VOLADOR: [
    { id: 'ataque_ala', name: 'Ataque Ala', element: 'VOLADOR', category: 'Físico', targeting: 'Objetivo', power: 55, cooldown: 2.2, unlockLevel: 1, description: 'Golpe aéreo veloz.' },
    { id: 'tajo_aereo', name: 'Tajo Aéreo', element: 'VOLADOR', category: 'Especial', targeting: 'Área', power: 78, cooldown: 3.6, unlockLevel: 1, description: 'Cuchilla de viento cortante.' },
    { id: 'vendaval', name: 'Vendaval', element: 'VOLADOR', category: 'Especial', targeting: 'Área', power: 108, cooldown: 6.0, unlockLevel: 28, description: 'Tormenta de aire furiosa.' },
    { id: 'rafaga_estratos', name: 'Ráfaga Estratos', element: 'VOLADOR', category: 'Físico', targeting: 'Área', power: 124, cooldown: 5.4, unlockLevel: 95, description: 'Picado supersónico desde la estratosfera con ondas de choque.' },
  ],
  BICHO: [
    { id: 'corte_furia', name: 'Corte Furia', element: 'BICHO', category: 'Físico', targeting: 'Objetivo', power: 48, cooldown: 1.8, unlockLevel: 1, description: 'Tajo rápido repetido.' },
    { id: 'tijera_x', name: 'Tijera X', element: 'BICHO', category: 'Físico', targeting: 'Área', power: 82, cooldown: 3.5, unlockLevel: 1, description: 'Corte cruzado devastador.' },
    { id: 'zumbido', name: 'Zumbido', element: 'BICHO', category: 'Especial', targeting: 'Área', power: 94, cooldown: 4.9, unlockLevel: 24, description: 'Onda sónica vibrante.' },
    { id: 'enjambre_alfa', name: 'Enjambre Alfa', element: 'BICHO', category: 'Físico', targeting: 'Área', power: 122, cooldown: 5.3, unlockLevel: 94, description: 'Lluvia de cortes quitinosos cargados con energía esmeralda.' },
  ],
  VENENO: [
    { id: 'picotazo_ven', name: 'Picotazo Veneno', element: 'VENENO', category: 'Físico', targeting: 'Objetivo', power: 42, cooldown: 1.9, unlockLevel: 1, description: 'Aguijón tóxico preciso.' },
    { id: 'bomba_lodo', name: 'Bomba Lodo', element: 'VENENO', category: 'Especial', targeting: 'Área', power: 88, cooldown: 3.8, unlockLevel: 1, description: 'Explosión tóxica en área.' },
    { id: 'puya_nociva', name: 'Puya Nociva', element: 'VENENO', category: 'Físico', targeting: 'Objetivo', power: 80, cooldown: 3.2, unlockLevel: 22, description: 'Estocada venenosa profunda.' },
    { id: 'marea_acida', name: 'Marea Ácida', element: 'VENENO', category: 'Especial', targeting: 'Área', power: 124, cooldown: 5.5, unlockLevel: 95, description: 'Diluvio corrosivo que disuelve las defensas enemigas.' },
  ],
  TIERRA: [
    { id: 'bofeton_lodo', name: 'Bofetón Lodo', element: 'TIERRA', category: 'Especial', targeting: 'Objetivo', power: 45, cooldown: 2.0, unlockLevel: 1, description: 'Proyecta barro denso.' },
    { id: 'terremoto', name: 'Terremoto', element: 'TIERRA', category: 'Físico', targeting: 'Área', power: 102, cooldown: 4.8, unlockLevel: 1, description: 'Sacudida sísmica en área.' },
    { id: 'tierra_viva', name: 'Tierra Viva', element: 'TIERRA', category: 'Especial', targeting: 'Área', power: 90, cooldown: 4.0, unlockLevel: 24, description: 'Erupción tectónica bajo el rival.' },
    { id: 'fisura_tectonica', name: 'Fisura Tectónica', element: 'TIERRA', category: 'Físico', targeting: 'Área', power: 130, cooldown: 5.9, unlockLevel: 100, description: 'Fractura profunda de placas continentales con magma ascendente.' },
  ],
  ROCA: [
    { id: 'lanzarrocas', name: 'Lanzarrocas', element: 'ROCA', category: 'Físico', targeting: 'Objetivo', power: 50, cooldown: 2.2, unlockLevel: 1, description: 'Arroja rocas pesadas.' },
    { id: 'avalancha', name: 'Avalancha', element: 'ROCA', category: 'Físico', targeting: 'Área', power: 78, cooldown: 3.8, unlockLevel: 1, description: 'Desprendimiento en área.' },
    { id: 'roca_afilada', name: 'Roca Afilada', element: 'ROCA', category: 'Físico', targeting: 'Objetivo', power: 104, cooldown: 5.2, unlockLevel: 28, description: 'Pilar pétreo de alto crítico.' },
    { id: 'meteoro_petreo', name: 'Meteoro Pétreo', element: 'ROCA', category: 'Físico', targeting: 'Área', power: 128, cooldown: 5.8, unlockLevel: 98, description: 'Impacto orbital de monolitos incandescentes sobre el área.' },
  ],
  PSÍQUICO: [
    { id: 'confusion', name: 'Confusión', element: 'PSÍQUICO', category: 'Especial', targeting: 'Objetivo', power: 50, cooldown: 2.1, unlockLevel: 1, description: 'Pulso telequinético.' },
    { id: 'psicorrayo', name: 'Psicorrayo', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 72, cooldown: 3.3, unlockLevel: 1, description: 'Haz mental luminoso.' },
    { id: 'psiquico', name: 'Psíquico', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 98, cooldown: 4.8, unlockLevel: 22, description: 'Fuerza mental aplastante.' },
    { id: 'distorsion_astral', name: 'Distorsión Astral', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 128, cooldown: 5.7, unlockLevel: 98, description: 'Pliega el espacio telequinético en ondas prismáticas.' },
  ],
  HIELO: [
    { id: 'canto_helado', name: 'Canto Helado', element: 'HIELO', category: 'Físico', targeting: 'Objetivo', power: 45, cooldown: 1.8, unlockLevel: 1, description: 'Proyectil de escarcha instantáneo.' },
    { id: 'rayo_hielo', name: 'Rayo Hielo', element: 'HIELO', category: 'Especial', targeting: 'Área', power: 90, cooldown: 3.8, unlockLevel: 1, description: 'Rayo glacial congelante.' },
    { id: 'ventisca', name: 'Ventisca', element: 'HIELO', category: 'Especial', targeting: 'Área', power: 112, cooldown: 6.3, unlockLevel: 30, description: 'Tormenta ártica total.' },
    { id: 'cero_absoluto', name: 'Cero Absoluto', element: 'HIELO', category: 'Especial', targeting: 'Área', power: 130, cooldown: 6.0, unlockLevel: 100, description: 'Congelación cristalina instantánea de todo el perímetro.' },
  ],
  DRAGÓN: [
    { id: 'furia_dragon', name: 'Furia Dragón', element: 'DRAGÓN', category: 'Especial', targeting: 'Objetivo', power: 60, cooldown: 2.3, unlockLevel: 1, description: 'Chorro dracónico intenso.' },
    { id: 'garra_dragon', name: 'Garra Dragón', element: 'DRAGÓN', category: 'Físico', targeting: 'Objetivo', power: 82, cooldown: 3.2, unlockLevel: 1, description: 'Zarpazo afilado.' },
    { id: 'cometa_draco', name: 'Cometa Draco', element: 'DRAGÓN', category: 'Especial', targeting: 'Área', power: 122, cooldown: 6.9, unlockLevel: 35, description: 'Lluvia meteórica ancestral.' },
    { id: 'aliento_estelar', name: 'Aliento Estelar', element: 'DRAGÓN', category: 'Especial', targeting: 'Área', power: 134, cooldown: 6.1, unlockLevel: 102, description: 'Descarga cósmica de energía dracónica pura en ráfaga.' },
  ],
  FANTASMA: [
    { id: 'tinieblas', name: 'Tinieblas', element: 'FANTASMA', category: 'Especial', targeting: 'Objetivo', power: 52, cooldown: 2.1, unlockLevel: 1, description: 'Rayo espectral sombrío.' },
    { id: 'bola_sombra', name: 'Bola Sombra', element: 'FANTASMA', category: 'Especial', targeting: 'Área', power: 84, cooldown: 3.5, unlockLevel: 1, description: 'Esfera de energía fantasmal.' },
    { id: 'garra_umb', name: 'Garra Umbría', element: 'FANTASMA', category: 'Físico', targeting: 'Objetivo', power: 75, cooldown: 2.8, unlockLevel: 20, description: 'Corte desde las sombras.' },
    { id: 'vacio_espectral', name: 'Vacío Espectral', element: 'FANTASMA', category: 'Especial', targeting: 'Área', power: 126, cooldown: 5.6, unlockLevel: 96, description: 'Grieta dimensional espectral que consume al objetivo.' },
  ],
  SINIESTRO: [
    { id: 'mordisco', name: 'Mordisco', element: 'SINIESTRO', category: 'Físico', targeting: 'Objetivo', power: 58, cooldown: 2.1, unlockLevel: 1, description: 'Mordida rápida y feroz.' },
    { id: 'pulso_umbrio', name: 'Pulso Umbrío', element: 'SINIESTRO', category: 'Especial', targeting: 'Área', power: 82, cooldown: 3.6, unlockLevel: 1, description: 'Onda oscura expansiva.' },
    { id: 'triturar', name: 'Triturar', element: 'SINIESTRO', category: 'Físico', targeting: 'Objetivo', power: 88, cooldown: 3.9, unlockLevel: 24, description: 'Fauces de máxima fuerza.' },
    { id: 'filo_nocturno', name: 'Filo Nocturno', element: 'SINIESTRO', category: 'Físico', targeting: 'Área', power: 126, cooldown: 5.4, unlockLevel: 96, description: 'Cortes sombríos encadenados de alta tasa crítica.' },
  ],
  ACERO: [
    { id: 'garra_metal', name: 'Garra Metal', element: 'ACERO', category: 'Físico', targeting: 'Objetivo', power: 54, cooldown: 2.1, unlockLevel: 1, description: 'Zarpazo metálico.' },
    { id: 'foco_respl', name: 'Foco Resplandor', element: 'ACERO', category: 'Especial', targeting: 'Área', power: 84, cooldown: 3.7, unlockLevel: 1, description: 'Destello de acero concentrado.' },
    { id: 'cola_ferrea', name: 'Cola Férrea', element: 'ACERO', category: 'Físico', targeting: 'Objetivo', power: 96, cooldown: 4.5, unlockLevel: 25, description: 'Golpe férreo contundente.' },
    { id: 'canon_orbital', name: 'Cañón Orbital', element: 'ACERO', category: 'Especial', targeting: 'Área', power: 128, cooldown: 5.8, unlockLevel: 98, description: 'Haz metálico satelital de impacto devastador.' },
  ],
  LUCHA: [
    { id: 'golpe_karate', name: 'Golpe Karate', element: 'LUCHA', category: 'Físico', targeting: 'Objetivo', power: 52, cooldown: 1.9, unlockLevel: 1, description: 'Golpe marcial veloz.' },
    { id: 'demolicion', name: 'Demolición', element: 'LUCHA', category: 'Físico', targeting: 'Objetivo', power: 76, cooldown: 3.1, unlockLevel: 1, description: 'Impacto rompedor.' },
    { id: 'esfera_aural', name: 'Esfera Aural', element: 'LUCHA', category: 'Especial', targeting: 'Área', power: 90, cooldown: 4.2, unlockLevel: 26, description: 'Pulso de aura concentrado.' },
    { id: 'fuerza_bruta', name: 'Fuerza Bruta', element: 'LUCHA', category: 'Físico', targeting: 'Área', power: 128, cooldown: 5.6, unlockLevel: 97, description: 'Embestida marcial sónica que fractura el terreno.' },
  ],
  HADA: [
    { id: 'viento_feerico', name: 'Viento Feérico', element: 'HADA', category: 'Especial', targeting: 'Objetivo', power: 46, cooldown: 2.0, unlockLevel: 1, description: 'Brisa brillante.' },
    { id: 'brillo_magico', name: 'Brillo Mágico', element: 'HADA', category: 'Especial', targeting: 'Área', power: 82, cooldown: 3.6, unlockLevel: 1, description: 'Destello encantado en área.' },
    { id: 'fuerza_lunar', name: 'Fuerza Lunar', element: 'HADA', category: 'Especial', targeting: 'Área', power: 98, cooldown: 5.0, unlockLevel: 26, description: 'Poder lunar puro.' },
    { id: 'destello_real', name: 'Destello Real', element: 'HADA', category: 'Especial', targeting: 'Área', power: 126, cooldown: 5.6, unlockLevel: 96, description: 'Corona de luz prismática que estalla en chispas estelares.' },
  ],
  NORMAL: [
    { id: 'placaje', name: 'Placaje', element: 'NORMAL', category: 'Físico', targeting: 'Objetivo', power: 40, cooldown: 1.7, unlockLevel: 1, description: 'Embestida física directa.' },
    { id: 'ataque_rapido', name: 'Ataque Rápido', element: 'NORMAL', category: 'Físico', targeting: 'Objetivo', power: 45, cooldown: 1.5, unlockLevel: 1, description: 'Golpe a velocidad relámpago.' },
    { id: 'hiperrayo', name: 'Hiperrayo', element: 'NORMAL', category: 'Especial', targeting: 'Área', power: 118, cooldown: 7.0, unlockLevel: 32, description: 'Descarga masiva de energía.' },
    { id: 'pulso_maximo', name: 'Pulso Máximo', element: 'NORMAL', category: 'Especial', targeting: 'Área', power: 132, cooldown: 6.1, unlockLevel: 100, description: 'Explosión sónica de energía pura que barre el área.' },
  ],
};

const HOENN_SIGNATURE_SKILLS: Record<string, SkillDef[]> = {
  sceptile: [{ id: 'planta_feroz', name: 'Planta Feroz', element: 'PLANTA', category: 'Especial', targeting: 'Área', power: 136, cooldown: 5.6, unlockLevel: 105, description: 'Raíces esmeralda gigantes emergen con furia absoluta (Firma Sceptile).' }],
  blaziken: [{ id: 'anillo_igneo', name: 'Anillo Ígneo', element: 'FUEGO', category: 'Especial', targeting: 'Área', power: 138, cooldown: 5.7, unlockLevel: 105, description: 'Explosión ígnea solar en anillo de fuego (Firma Blaziken).' }],
  swampert: [{ id: 'hidrocanon', name: 'Hidrocañón', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 136, cooldown: 5.6, unlockLevel: 105, description: 'Cañón abisal de agua y sedimentos sísmicos (Firma Swampert).' }],
  gardevoir: [{ id: 'resplandor_prism', name: 'Agujero Astral', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 134, cooldown: 5.5, unlockLevel: 105, description: 'Singularidad psíquica protectora de energía astral (Firma Gardevoir).' }],
  slaking: [{ id: 'giga_colapso', name: 'Giga Colapso', element: 'NORMAL', category: 'Físico', targeting: 'Área', power: 140, cooldown: 6.2, unlockLevel: 105, description: 'Golpe titánico de fuerza bruta descomunal (Firma Slaking).' }],
  aggron: [{ id: 'testarazo_acero', name: 'Impacto Férreo', element: 'ACERO', category: 'Físico', targeting: 'Área', power: 134, cooldown: 5.6, unlockLevel: 105, description: 'Embestida blindada que quiebra acero y roca (Firma Aggron).' }],
  flygon: [{ id: 'tornado_arena', name: 'Tornado Arena', element: 'TIERRA', category: 'Especial', targeting: 'Área', power: 132, cooldown: 5.4, unlockLevel: 105, description: 'Ciclón dracónico de arena y ondas sónicas (Firma Flygon).' }],
  milotic: [{ id: 'oleaje_espejo', name: 'Oleaje Espejo', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 134, cooldown: 5.5, unlockLevel: 105, description: 'Caudal prismático iridiscente de pureza oceánica (Firma Milotic).' }],
  salamence: [{ id: 'furia_estratos', name: 'Furia Estratos', element: 'DRAGÓN', category: 'Físico', targeting: 'Área', power: 138, cooldown: 5.8, unlockLevel: 110, description: 'Embestida dracónica ardiente desde las alturas (Firma Salamence).' }],
  metagross: [{ id: 'cometa_acero', name: 'Cometa Estelar', element: 'ACERO', category: 'Físico', targeting: 'Área', power: 138, cooldown: 5.7, unlockLevel: 110, description: 'Puño meteórico propulsado por magnetismo cuántico (Firma Metagross).' }],
  latias: [{ id: 'bola_neblina', name: 'Bola Neblina', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 136, cooldown: 5.5, unlockLevel: 112, description: 'Esfera de niebla prismática iridiscente (Firma Latias).' }],
  latios: [{ id: 'resplandor', name: 'Resplandor', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 138, cooldown: 5.5, unlockLevel: 112, description: 'Descarga luminosa sónica de máxima pureza (Firma Latios).' }],
  kyogre: [{ id: 'pulso_primigenio_sig', name: 'Pulso Primigenio', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 145, cooldown: 5.9, unlockLevel: 115, description: 'Maremoto ancestral del creador de los océanos (Firma Kyogre).' }],
  groudon: [{ id: 'filo_abismo_sig', name: 'Filo del Abismo', element: 'TIERRA', category: 'Físico', targeting: 'Área', power: 145, cooldown: 5.9, unlockLevel: 115, description: 'Cuchillas magmáticas del creador de los continentes (Firma Groudon).' }],
  rayquaza: [{ id: 'ascenso_draco_sig', name: 'Ascenso Draco', element: 'VOLADOR', category: 'Físico', targeting: 'Área', power: 148, cooldown: 6.0, unlockLevel: 120, description: 'Gloria celestial esmeralda del emperador del cielo (Firma Rayquaza).' }],
  jirachi: [{ id: 'deseo_oculto_sig', name: 'Deseo Oculto', element: 'ACERO', category: 'Especial', targeting: 'Área', power: 142, cooldown: 5.8, unlockLevel: 115, description: 'Estallido estelar dorado concedido por las estrellas (Firma Jirachi).' }],
  deoxys: [{ id: 'psicoataque_sig', name: 'Psicoataque', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 148, cooldown: 6.0, unlockLevel: 120, description: 'Hélice cósmica extraterrestre de potencia pura (Firma Deoxys).' }],
};

export const LEGENDARY_IDS = new Set([
  144, 145, 146, 150, 151,
  243, 244, 245, 249, 250, 251,
  377, 378, 379, 380, 381, 382, 383, 384, 385, 386,
]);

export const WORLD_BOSS_ROTATION_SLUGS: string[] = [
  'articuno',
  'zapdos',
  'moltres',
  'mewtwo',
  'mew',
  'raikou',
  'entei',
  'suicune',
  'lugia',
  'ho-oh',
  'celebi',
  'regirock',
  'regice',
  'registeel',
  'latias',
  'latios',
  'kyogre',
  'groudon',
  'rayquaza',
  'jirachi',
  'deoxys',
];

const ZONE_CURATED_ROSTERS: Record<string, string[]> = {
  // Etapa 1 · Pequeños / Básicos (Kanto)
  kanto_pradera_1: ['bulbasaur', 'oddish', 'bellsprout', 'caterpie', 'weedle', 'paras', 'venonat'],
  kanto_sendero_1: ['rattata', 'meowth', 'eevee', 'pidgey', 'spearow', 'doduo', 'jigglypuff', 'ditto'],
  kanto_laguna_1: ['squirtle', 'poliwag', 'horsea', 'tentacool', 'staryu', 'psyduck', 'goldeen', 'magikarp'],
  kanto_gruta_1: ['charmander', 'vulpix', 'growlithe'],
  kanto_desfiladero_1: ['geodude', 'sandshrew', 'diglett', 'cubone', 'machop', 'mankey', 'omanyte'],
  kanto_subestacion_1: ['pikachu', 'magnemite', 'voltorb'],
  kanto_cripta_espectral_1: ['gastly', 'zubat', 'ekans', 'koffing', 'grimer', 'nidoran-f', 'nidoran-m'],
  kanto_jardin_psiquico_1: ['abra', 'drowzee', 'slowpoke', 'exeggcute', 'clefairy'],

  // Etapa 2 · Medianos / Evolucionados (Kanto)
  kanto_bosque_2: ['ivysaur', 'gloom', 'weepinbell', 'arbok', 'nidorina', 'nidorino', 'parasect', 'farfetchd', 'lickitung', 'chansey', 'porygon', 'metapod', 'kakuna', 'pidgeotto', 'raticate'],
  kanto_arrecife_2: ['wartortle', 'poliwhirl', 'seadra', 'golduck', 'krabby', 'seaking', 'kabuto'],
  kanto_caverna_2: ['charmeleon', 'ponyta', 'magmar'],
  kanto_cantera_2: ['onix', 'graveler', 'rhyhorn', 'sandslash', 'dugtrio', 'marowak', 'machoke', 'primeape', 'hitmonlee', 'hitmonchan'],
  kanto_helada_1: ['seel', 'shellder', 'dratini', 'jynx'],
  kanto_central_electrica: ['magneton', 'electrode', 'electabuzz', 'raichu', 'jolteon'],
  kanto_torre_espectral: ['haunter', 'gengar', 'golbat', 'weezing', 'muk', 'venomoth'],
  kanto_santuario_psiquico: ['kadabra', 'alakazam', 'mr-mime', 'hypno', 'slowbro', 'exeggutor', 'clefable', 'wigglytuff'],

  // Etapa 3 · Evoluciones Finales Grandes (Kanto)
  kanto_selva_3: ['venusaur', 'vileplume', 'victreebel', 'butterfree', 'beedrill', 'fearow', 'persian', 'dodrio', 'scyther', 'pinsir', 'tangela', 'kangaskhan', 'tauros', 'snorlax'],
  kanto_oceano_3: ['blastoise', 'gyarados', 'poliwrath', 'tentacruel', 'starmie', 'kingler', 'vaporeon'],
  kanto_caldera_3: ['arcanine', 'rapidash', 'ninetales', 'flareon'],
  kanto_cumbre_3: ['golem', 'rhydon', 'machamp', 'nidoqueen', 'nidoking', 'kabutops', 'omastar'],
  kanto_glaciar_3: ['dewgong', 'cloyster', 'lapras', 'dragonair'],
  kanto_k22_meseta: ['pidgeot', 'charizard', 'aerodactyl', 'dragonite'],

  // Gen 2 Johto · Etapa 1: Pequeños / Básicos (Nv 120–154)
  johto_valle_1: ['sunkern', 'spinarak', 'hoppip', 'ledyba', 'pineco', 'chikorita'],
  johto_sendero_1: ['igglybuff', 'sentret', 'cleffa', 'togepi', 'smeargle', 'hoothoot', 'snubbull', 'teddiursa', 'aipom'],
  johto_arroyo_1: ['pichu', 'wooper', 'marill', 'mareep', 'remoraid', 'totodile', 'chinchou', 'elekid'],
  johto_cueva_1: ['slugma', 'cyndaquil', 'houndour', 'magby'],
  johto_sierra_roca: ['tyrogue', 'larvitar', 'phanpy', 'corsola', 'sudowoodo'],
  johto_jardin_mistico_1: ['smoochum', 'natu', 'unown', 'misdreavus'],

  // Gen 2 Johto · Etapa 2: Medianos / Evolucionados (Nv 150–186)
  johto_bosque_2: ['skiploom', 'ledian', 'yanma', 'ariados', 'bayleef', 'dunsparce', 'furret', 'sunflora', 'noctowl'],
  johto_laguna_2: ['flaaffy', 'croconaw', 'azumarill', 'quagsire', 'qwilfish', 'lanturn', 'octillery'],
  johto_volcan_2: ['quilava', 'gligar', 'pupitar'],
  johto_cantera_2: ['togetic', 'murkrow', 'wobbuffet', 'granbull', 'hitmontop', 'girafarig', 'xatu'],
  johto_helada_2: ['swinub', 'delibird', 'sneasel'],

  // Gen 2 Johto · Etapa 3: Evoluciones Finales / Élite (Nv 180–220)
  johto_selva_3: ['jumpluff', 'stantler', 'bellossom', 'miltank', 'heracross', 'ursaring', 'meganium'],
  johto_oceano_3: ['mantine', 'slowking', 'politoed', 'ampharos', 'feraligatr'],
  johto_caldera_3: ['magcargo', 'houndoom', 'typhlosion'],
  johto_glaciar_3: ['piloswine', 'espeon', 'umbreon', 'kingdra'],
  johto_bastion_3: ['forretress', 'skarmory', 'shuckle', 'scizor', 'steelix'],
  johto_cumbre_titan: ['donphan', 'porygon2', 'crobat', 'blissey', 'tyranitar'],

  // Gen 3 Hoenn · Etapa 1: Básicos / Pequeños (Nv 220–256)
  hoenn_bosque_petalia_1: ['treecko', 'wurmple', 'seedot', 'shroomish', 'nincada', 'cacnea'],
  hoenn_ruta_brisa_1: ['zigzagoon', 'taillow', 'slakoth', 'whismur', 'skitty', 'azurill', 'swablu'],
  hoenn_costa_azul_1: ['mudkip', 'lotad', 'wingull', 'surskit', 'carvanha', 'barboach', 'corphish', 'feebas', 'clamperl', 'luvdisc'],
  hoenn_senda_ceniza_1: ['torchic', 'numel', 'poochyena', 'gulpin'],
  hoenn_desierto_roca_1: ['aron', 'makuhita', 'trapinch', 'lileep', 'anorith', 'nosepass'],
  hoenn_central_dinamo_1: ['electrike', 'plusle', 'minun'],
  hoenn_torre_espectral_1: ['ralts', 'spoink', 'baltoy', 'shuppet', 'duskull', 'wynaut', 'beldum', 'meditite'],
  hoenn_cueva_cardumen_1: ['snorunt', 'spheal', 'bagon'],

  // Gen 3 Hoenn · Etapa 2: Medianos / Evolucionados (Nv 252–290)
  hoenn_espesura_verde_2: ['grovyle', 'silcoon', 'cascoon', 'nuzleaf', 'roselia', 'volbeat', 'illumise', 'swalot'],
  hoenn_pradera_viento_2: ['linoone', 'swellow', 'vigoroth', 'loudred', 'delcatty', 'spinda', 'castform', 'kecleon', 'zangoose'],
  hoenn_estuario_coral_2: ['marshtomp', 'lombre', 'pelipper', 'masquerain', 'wailmer', 'whiscash', 'crawdaunt', 'sharpedo'],
  hoenn_volcan_ceniza_2: ['combusken', 'mightyena', 'lairon', 'vibrava', 'seviper'],
  hoenn_monte_pirico_2: ['shedinja', 'sableye', 'banette', 'dusclops'],
  hoenn_ciudadela_astral_2: ['kirlia', 'mawile', 'medicham', 'grumpig', 'lunatone', 'solrock', 'chimecho', 'metang'],
  hoenn_glaciar_abismo_2: ['sealeo', 'shelgon', 'glalie'],

  // Gen 3 Hoenn · Etapa 3: Evoluciones Finales / Élite (Nv 284–320)
  hoenn_selva_esmeralda_3: ['sceptile', 'beautifly', 'dustox', 'ludicolo', 'shiftry', 'breloom', 'ninjask', 'cacturne', 'tropius', 'cradily'],
  hoenn_fosa_abismal_3: ['swampert', 'wailord', 'milotic', 'huntail', 'gorebyss', 'relicanth', 'walrein'],
  hoenn_caldera_rubi_3: ['blaziken', 'camerupt', 'torkoal', 'hariyama', 'exploud', 'claydol', 'armaldo'],
  hoenn_cumbre_meteoro_3: ['manectric', 'aggron', 'gardevoir', 'slaking', 'flygon', 'altaria', 'absol', 'salamence', 'metagross'],

  // Zonas Legendarias Individuales (24h respawn)
  legend_articuno: ['articuno'],
  legend_zapdos: ['zapdos'],
  legend_moltres: ['moltres'],
  legend_mewtwo: ['mewtwo'],
  legend_mew: ['mew'],
  legend_raikou: ['raikou'],
  legend_entei: ['entei'],
  legend_suicune: ['suicune'],
  legend_lugia: ['lugia'],
  legend_ho_oh: ['ho-oh'],
  legend_celebi: ['celebi'],
  legend_regirock: ['regirock'],
  legend_regice: ['regice'],
  legend_registeel: ['registeel'],
  legend_latias: ['latias'],
  legend_latios: ['latios'],
  legend_kyogre: ['kyogre'],
  legend_groudon: ['groudon'],
  legend_rayquaza: ['rayquaza'],
  legend_jirachi: ['jirachi'],
  legend_deoxys: ['deoxys'],
};

const SLUG_TO_CURATED_ZONE: Record<string, string> = {};
for (const [zId, slugs] of Object.entries(ZONE_CURATED_ROSTERS)) {
  for (const s of slugs) {
    if (!SLUG_TO_CURATED_ZONE[s]) SLUG_TO_CURATED_ZONE[s] = zId;
  }
}

function assignHuntZone(id: number, slug: string, elements: ElementType[], bst: number): string {
  if (LEGENDARY_IDS.has(id)) return `legend_${slug.replace(/-/g, '_')}`;
  if (SLUG_TO_CURATED_ZONE[slug]) return SLUG_TO_CURATED_ZONE[slug];

  const has = (t: ElementType) => elements.includes(t);

  if (id <= 151) {
    if (has('FANTASMA')) {
      return bst < 365 ? 'kanto_cripta_espectral_1' : 'kanto_torre_espectral';
    }
    if (has('ELÉCTRICO')) {
      return bst < 370 ? 'kanto_subestacion_1' : 'kanto_central_electrica';
    }
    if (has('PSÍQUICO') && !has('HIELO')) {
      return bst < 375 ? 'kanto_jardin_psiquico_1' : 'kanto_santuario_psiquico';
    }

    if (bst >= 475) {
      if (has('HIELO') || has('DRAGÓN')) return 'kanto_glaciar_3';
      if (has('FUEGO')) return 'kanto_caldera_3';
      if (has('ROCA') || has('TIERRA') || has('LUCHA')) return 'kanto_cumbre_3';
      if (has('AGUA')) return 'kanto_oceano_3';
      return 'kanto_selva_3';
    }
    if (bst >= 370) {
      if (has('HIELO')) return 'kanto_helada_1';
      if (has('FUEGO')) return 'kanto_caverna_2';
      if (has('TIERRA') || has('ROCA') || has('LUCHA')) return 'kanto_cantera_2';
      if (has('AGUA')) return 'kanto_arrecife_2';
      if (has('VENENO')) return 'kanto_bosque_2';
      return 'kanto_bosque_2';
    }
    if (has('HIELO')) return 'kanto_helada_1';
    if (has('FUEGO')) return 'kanto_gruta_1';
    if (has('ROCA') || has('TIERRA') || has('LUCHA')) return 'kanto_desfiladero_1';
    if (has('AGUA')) return 'kanto_laguna_1';
    if (has('VENENO') && !has('PLANTA') && !has('BICHO')) return 'kanto_cripta_espectral_1';
    if (has('NORMAL') || has('VOLADOR') || has('HADA')) return 'kanto_sendero_1';
    return 'kanto_pradera_1';
  }

  // Gen 2 Johto (Nv 120-220)
  if (id <= 251) {
    if (bst >= 475) {
      if (has('HIELO') || has('DRAGÓN')) return 'johto_glaciar_3';
      if (has('AGUA') || has('ELÉCTRICO')) return 'johto_oceano_3';
      if (has('FUEGO')) return 'johto_caldera_3';
      if (has('ACERO')) return 'johto_bastion_3';
      if (has('ROCA') || has('TIERRA')) return 'johto_cumbre_titan';
      return 'johto_selva_3';
    }
    if (bst >= 365) {
      if (has('HIELO')) return 'johto_helada_2';
      if (has('FUEGO')) return 'johto_volcan_2';
      if (has('PSÍQUICO') || has('SINIESTRO') || has('HADA') || has('LUCHA')) return 'johto_cantera_2';
      if (has('ROCA') || has('TIERRA')) return 'johto_volcan_2';
      if (has('AGUA') || has('ELÉCTRICO')) return 'johto_laguna_2';
      return 'johto_bosque_2';
    }
    if (has('PSÍQUICO') || has('FANTASMA')) return 'johto_jardin_mistico_1';
    if (has('FUEGO')) return 'johto_cueva_1';
    if (has('ROCA') || has('TIERRA') || has('LUCHA')) return 'johto_sierra_roca';
    if (has('AGUA') || has('ELÉCTRICO')) return 'johto_arroyo_1';
    if (has('NORMAL') || has('VOLADOR') || has('HADA')) return 'johto_sendero_1';
    return 'johto_valle_1';
  }

  // Gen 3 Hoenn (Nv 220-320)
  if (bst >= 475) {
    if (has('ACERO') || has('DRAGÓN') || has('PSÍQUICO') || has('ELÉCTRICO')) return 'hoenn_cumbre_meteoro_3';
    if (has('FUEGO') || has('TIERRA') || has('ROCA') || has('LUCHA')) return 'hoenn_caldera_rubi_3';
    if (has('AGUA') || has('HIELO')) return 'hoenn_fosa_abismal_3';
    return 'hoenn_selva_esmeralda_3';
  }
  if (bst >= 365) {
    if (has('HIELO') || has('DRAGÓN')) return 'hoenn_glaciar_abismo_2';
    if (has('FANTASMA')) return 'hoenn_monte_pirico_2';
    if (has('PSÍQUICO') || has('ACERO')) return 'hoenn_ciudadela_astral_2';
    if (has('FUEGO') || has('ROCA') || has('TIERRA')) return 'hoenn_volcan_ceniza_2';
    if (has('AGUA')) return 'hoenn_estuario_coral_2';
    if (has('NORMAL') || has('VOLADOR')) return 'hoenn_pradera_viento_2';
    return 'hoenn_espesura_verde_2';
  }
  if (has('HIELO') || has('DRAGÓN')) return 'hoenn_cueva_cardumen_1';
  if (has('FANTASMA') || has('PSÍQUICO')) return 'hoenn_torre_espectral_1';
  if (has('ELÉCTRICO')) return 'hoenn_central_dinamo_1';
  if (has('ROCA') || has('TIERRA') || has('LUCHA')) return 'hoenn_desierto_roca_1';
  if (has('FUEGO') || has('SINIESTRO') || has('VENENO')) return 'hoenn_senda_ceniza_1';
  if (has('AGUA')) return 'hoenn_costa_azul_1';
  if (has('NORMAL') || has('VOLADOR') || has('HADA')) return 'hoenn_ruta_brisa_1';
  return 'hoenn_bosque_petalia_1';
}

const ZONE_LEVEL_BANDS: Record<string, [number, number]> = {
  kanto_pradera_1: [1, 8],
  kanto_sendero_1: [7, 16],
  kanto_laguna_1: [18, 32],
  kanto_gruta_1: [24, 38],
  kanto_desfiladero_1: [26, 40],
  kanto_subestacion_1: [28, 42],
  kanto_cripta_espectral_1: [32, 44],
  kanto_jardin_psiquico_1: [36, 50],

  kanto_bosque_2: [42, 56],
  kanto_arrecife_2: [48, 62],
  kanto_caverna_2: [52, 66],
  kanto_cantera_2: [58, 74],
  kanto_helada_1: [60, 74],
  kanto_central_electrica: [64, 78],
  kanto_torre_espectral: [68, 82],
  kanto_santuario_psiquico: [72, 86],

  kanto_selva_3: [78, 90],
  kanto_oceano_3: [82, 94],
  kanto_caldera_3: [86, 98],
  kanto_cumbre_3: [88, 99],
  kanto_glaciar_3: [92, 100],
  kanto_k22_meseta: [102, 116],

  johto_valle_1: [120, 132],
  johto_sendero_1: [124, 136],
  johto_arroyo_1: [128, 140],
  johto_cueva_1: [132, 144],
  johto_sierra_roca: [136, 148],
  johto_jardin_mistico_1: [140, 154],
  johto_bosque_2: [150, 164],
  johto_laguna_2: [156, 170],
  johto_volcan_2: [162, 176],
  johto_cantera_2: [168, 182],
  johto_helada_2: [172, 186],
  johto_selva_3: [180, 194],
  johto_oceano_3: [184, 198],
  johto_caldera_3: [188, 202],
  johto_glaciar_3: [192, 206],
  johto_bastion_3: [198, 212],
  johto_cumbre_titan: [206, 220],

  hoenn_bosque_petalia_1: [220, 232],
  hoenn_ruta_brisa_1: [224, 236],
  hoenn_costa_azul_1: [228, 240],
  hoenn_senda_ceniza_1: [232, 244],
  hoenn_desierto_roca_1: [236, 248],
  hoenn_central_dinamo_1: [238, 250],
  hoenn_torre_espectral_1: [240, 254],
  hoenn_cueva_cardumen_1: [242, 256],

  hoenn_espesura_verde_2: [252, 266],
  hoenn_pradera_viento_2: [256, 270],
  hoenn_estuario_coral_2: [260, 274],
  hoenn_volcan_ceniza_2: [264, 278],
  hoenn_monte_pirico_2: [268, 282],
  hoenn_ciudadela_astral_2: [272, 288],
  hoenn_glaciar_abismo_2: [276, 290],

  hoenn_selva_esmeralda_3: [284, 298],
  hoenn_fosa_abismal_3: [288, 302],
  hoenn_caldera_rubi_3: [294, 308],
  hoenn_cumbre_meteoro_3: [304, 320],

  legend_articuno: [220, 235],
  legend_zapdos: [220, 235],
  legend_moltres: [220, 235],
  legend_mewtwo: [235, 250],
  legend_mew: [225, 240],
  legend_raikou: [222, 238],
  legend_entei: [222, 238],
  legend_suicune: [222, 238],
  legend_lugia: [238, 250],
  legend_ho_oh: [238, 250],
  legend_celebi: [225, 240],
  legend_regirock: [260, 280],
  legend_regice: [260, 280],
  legend_registeel: [260, 280],
  legend_latias: [275, 295],
  legend_latios: [275, 295],
  legend_kyogre: [295, 320],
  legend_groudon: [295, 320],
  legend_rayquaza: [310, 340],
  legend_jirachi: [285, 310],
  legend_deoxys: [310, 340],
};

function computeHuntLevel(zoneId: string, bst: number): number {
  const band = ZONE_LEVEL_BANDS[zoneId];
  if (!band) return 1;
  const [minL, maxL] = band;
  const ratio = Math.max(0, Math.min(1, (bst - 200) / 360));
  return Math.round(minL + ratio * (maxL - minL));
}

function buildDropsForPokemon(elements: ElementType[], bst: number): DropItemDef[] {
  const el = elements[0] ?? 'NORMAL';
  const ballTier: DropItemDef =
    bst >= 520
      ? { id: 'premier_ball', name: 'Premier Ball', rarity: 'Épico', rate: '8%', category: 'Ball' }
      : bst >= 440
        ? { id: 'ultra_ball', name: 'Ultra Ball', rarity: 'Épico', rate: '12%', category: 'Ball' }
        : bst >= 360
          ? { id: 'great_ball', name: 'Super Ball', rarity: 'Raro', rate: '18%', category: 'Ball' }
          : { id: 'poke_ball', name: 'Poké Ball', rarity: 'Común', rate: '26%', category: 'Ball' };
  return [
    ballTier,
    { id: 'pocion', name: 'Poción Curativa', rarity: 'Común', rate: '24%', category: 'Poción' },
    { id: `esencia_${el.toLowerCase()}`, name: `Esencia ${el}`, rarity: 'Raro', rate: '8%', category: 'Material' },
    { id: `piedra_${el.toLowerCase()}`, name: `Piedra ${el}`, rarity: 'Raro', rate: '6.5%', category: 'Piedra' },
  ];
}

export const POKEMON_LIST: PokemonSpeciesDef[] = (
  [...rawGen12, ...rawGen3] as {
    id: number;
    slug: string;
    name: string;
    types: string[];
    baseStats: BaseStatsBlock;
  }[]
).map((raw) => {
  const elements: ElementType[] = raw.types.map((t) => TYPE_MAP[t] ?? 'NORMAL');
  const primary = elements[0] ?? 'NORMAL';
  const secondary = elements[1] ?? 'NORMAL';
  const bst =
    raw.baseStats.ps +
    raw.baseStats.atk +
    raw.baseStats.def +
    raw.baseStats.spAtk +
    raw.baseStats.spDef +
    raw.baseStats.vel;

  const pSkills = ELEMENT_SKILLS_POOL[primary] ?? ELEMENT_SKILLS_POOL.NORMAL;
  const sSkills = ELEMENT_SKILLS_POOL[secondary] ?? ELEMENT_SKILLS_POOL.NORMAL;
  const sigSkills = HOENN_SIGNATURE_SKILLS[raw.slug] ?? [];
  const skills: SkillDef[] = [
    pSkills[0],
    ...sigSkills,
    pSkills[1],
    sSkills[0].id === pSkills[0].id ? ELEMENT_SKILLS_POOL.NORMAL[1] : sSkills[0],
    pSkills[2],
    ...(pSkills[3] ? [pSkills[3]] : []),
    ELEMENT_SKILLS_POOL.NORMAL[0],
    ELEMENT_SKILLS_POOL.NORMAL[2],
  ].filter((v, i, arr) => arr.findIndex((x) => x.id === v.id) === i);

  const huntZoneId = assignHuntZone(raw.id, raw.slug, elements, bst);

  return {
    id: raw.id,
    dexNum: `#${String(raw.id).padStart(3, '0')}`,
    slug: raw.slug,
    name: raw.name,
    gen: raw.id <= 151 ? 1 : raw.id <= 251 ? 2 : 3,
    isLegendary: LEGENDARY_IDS.has(raw.id),
    elements,
    bst,
    basePower: Math.round(bst * 0.35),
    baseStats: raw.baseStats,
    huntZoneId,
    huntLevel: computeHuntLevel(huntZoneId, bst),
    skills,
    drops: buildDropsForPokemon(elements, bst),
  };
});

export const POKEMON_BY_SLUG: Record<string, PokemonSpeciesDef> = Object.fromEntries(
  POKEMON_LIST.map((p) => [p.slug, p])
);

export function createCreatureInstance(
  speciesSlug: string,
  level: number,
  options?: Partial<CreatureInstance>
): CreatureInstance {
  const sp = POKEMON_BY_SLUG[speciesSlug] ?? POKEMON_BY_SLUG.charmander;
  const naturePick = NATURES_LIST[Math.floor(Math.random() * NATURES_LIST.length)];
  const ivs = options?.ivs ?? {
    ps: 18 + Math.floor(Math.random() * 14),
    atk: 18 + Math.floor(Math.random() * 14),
    def: 18 + Math.floor(Math.random() * 14),
    spAtk: 18 + Math.floor(Math.random() * 14),
    spDef: 18 + Math.floor(Math.random() * 14),
    vel: 18 + Math.floor(Math.random() * 14),
  };
  const attributes = options?.attributes ?? { ps: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, vel: 0 };
  const natureUp = options?.natureUp ?? naturePick.up;
  const natureDown = options?.natureDown ?? naturePick.down;
  const rarity: RarityTier = options?.rarity ?? 'RARO';
  const isShiny = options?.isShiny ?? rarity === 'SHINY';
  const defaultBonus =
    RARITY_CONFIG[rarity].bonusPct + (isShiny && rarity !== 'SHINY' ? 25 : 0);
  const rarityBonusPct = options?.rarityBonusPct ?? defaultBonus;
  const essenceBonusPct = options?.essenceBonusPct ?? 0;
  const computed = computePokemonStats(
    sp.baseStats,
    ivs,
    attributes,
    level,
    natureUp,
    natureDown,
    rarityBonusPct,
    essenceBonusPct
  );
  const maxHp = Math.max(72, computed.ps * 3 + level * 10 + 18);
  const nextExp = Math.round(120 * Math.pow(level, 1.35));
  const ivSum = ivs.ps + ivs.atk + ivs.def + ivs.spAtk + ivs.spDef + ivs.vel;

  return {
    uid: options?.uid ?? `${sp.slug}-${Math.random().toString(36).slice(2, 8)}`,
    speciesSlug: sp.slug,
    nickname: options?.nickname ?? sp.name,
    level,
    exp: options?.exp ?? Math.round(nextExp * 0.25),
    nextExp,
    hp: options?.hp ?? maxHp,
    maxHp,
    isShiny,
    hasRainbowGlow: options?.hasRainbowGlow ?? options?.caughtBall === 'premier',
    caughtBall: options?.caughtBall ?? 'poke',
    rarity,
    rarityBonusPct,
    essenceBonusPct,
    trait: options?.trait ?? (ivSum >= 150 ? 'ORO' : ivSum >= 120 ? 'PLATA' : 'BRONCE'),
    role: options?.role ?? 'ATACANTE',
    stars:
      options?.stars ??
      (isShiny || rarity === 'SHINY'
        ? 5
        : rarity === 'LEGENDARIO'
          ? 4
          : rarity === 'ÉPICO'
            ? 4
            : 3),
    geneticsPct: options?.geneticsPct ?? Math.round((ivSum / 186) * 100),
    nature: options?.nature ?? naturePick.name,
    natureUp,
    natureDown,
    ivs,
    attributes,
    availableAttrPoints: options?.availableAttrPoints ?? Math.max(3, Math.floor(level / 4)),
    locked: options?.locked ?? false,
    favorite: options?.favorite ?? false,
    inTeam: options?.inTeam ?? false,
    equippedTms: options?.equippedTms ?? [null, null, null, null, null],
    equippedItems: options?.equippedItems ?? [null, null],
    berry: options?.berry ?? null,
  };
}

export const INITIAL_CREATURES: CreatureInstance[] = [
  createCreatureInstance('scyther', 28, {
    uid: 'starter-scyther',
    nickname: 'Scyther',
    rarity: 'LEGENDARIO',
    rarityBonusPct: 45,
    trait: 'ORO',
    role: 'VELOZ',
    stars: 4,
    caughtBall: 'ultra',
    hasRainbowGlow: false,
    inTeam: true,
    favorite: true,
    locked: true,
    ivs: { ps: 29, atk: 31, def: 27, spAtk: 25, spDef: 26, vel: 31 },
  }),
  createCreatureInstance('charmander', 18, {
    uid: 'ally-charmander',
    nickname: 'Charmander',
    rarity: 'ÉPICO',
    rarityBonusPct: 28,
    trait: 'PLATA',
    role: 'ATACANTE',
    stars: 4,
    caughtBall: 'great',
    hasRainbowGlow: false,
    inTeam: true,
    ivs: { ps: 28, atk: 27, def: 24, spAtk: 31, spDef: 26, vel: 30 },
  }),
  createCreatureInstance('pikachu', 22, {
    uid: 'ally-pikachu',
    nickname: 'Pikachu',
    rarity: 'SHINY',
    isShiny: true,
    rarityBonusPct: 60,
    trait: 'ORO',
    role: 'VELOZ',
    stars: 5,
    caughtBall: 'premier',
    hasRainbowGlow: true,
    inTeam: true,
    ivs: { ps: 26, atk: 28, def: 24, spAtk: 31, spDef: 26, vel: 31 },
  }),
  createCreatureInstance('umbreon', 32, {
    uid: 'box-umbreon',
    nickname: 'Umbreon',
    rarity: 'LEGENDARIO',
    rarityBonusPct: 45,
    trait: 'ORO',
    role: 'TANQUE',
    stars: 4,
    caughtBall: 'ultra',
    hasRainbowGlow: false,
    inTeam: false,
    ivs: { ps: 31, atk: 24, def: 31, spAtk: 26, spDef: 31, vel: 25 },
  }),
];

export function createDefaultStones(): Record<EvoStoneId, number> {
  const rec = {} as Record<EvoStoneId, number>;
  for (const id of EVO_STONE_ORDER) rec[id] = 0;
  return rec;
}

export function createDefaultHeldItems(): Record<HeldItemId, number> {
  const rec = {} as Record<HeldItemId, number>;
  for (const id of HELD_ITEM_ORDER) rec[id] = 0;
  return rec;
}

export function createDefaultBerries(): Record<BerryId, number> {
  const rec = {} as Record<BerryId, number>;
  for (const id of BERRY_ORDER) rec[id] = 0;
  return rec;
}

export function createDefaultEssences(): Record<ElementType, number> {
  const rec = {} as Record<ElementType, number>;
  for (const el of ESSENCE_ELEMENTS) rec[el] = 0;
  return rec;
}

export function createDefaultCandies(): Record<ElementType, number> {
  const rec = {} as Record<ElementType, number>;
  for (const el of ESSENCE_ELEMENTS) rec[el] = 0;
  return rec;
}

export function createDefaultBoosts(): Record<BoostItemId, number> {
  const rec = {} as Record<BoostItemId, number>;
  for (const id of BOOST_ORDER) rec[id] = 0;
  return rec;
}

export function createDefaultRevives(): Record<'revive_50' | 'revive_100', number> {
  return {
    revive_50: 0,
    revive_100: 0,
  };
}

export function createDefaultStatusHeals(): Record<StatusHealKind, number> {
  return {
    burn_heal: 0,
    antidote: 0,
  };
}

export const INITIAL_INVENTORY: InventoryState = {
  balls: {
    poke: 50,
    great: 22,
    ultra: 10,
    premier: 4,
    master: 1,
  },
  potions: 165,
  superPotions: 8,
  revives: {
    revive_50: 3,
    revive_100: 1,
  },
  statusHeals: {
    burn_heal: 4,
    antidote: 4,
  },
  masterKeys: 0,
  stones: {
    ...createDefaultStones(),
    stone_fire: 2,
    stone_metal: 2,
    stone_thunder: 1,
    stone_leaf: 1,
    stone_ice: 2,
  },
  heldItems: createDefaultHeldItems(),
  berries: {
    ...createDefaultBerries(),
    berry_sitrus: 2,
    berry_oran: 2,
    berry_cheri: 1,
  },
  tms: {
    tm04: 1,
    tm16: 1,
    tm49: 2,
  },
  essences: {
    ...createDefaultEssences(),
    PLANTA: 14,
    FUEGO: 12,
    BICHO: 8,
    ELÉCTRICO: 6,
  },
  candies: {
    ...createDefaultCandies(),
    PLANTA: 3,
    FUEGO: 3,
    ELÉCTRICO: 3,
    SINIESTRO: 2,
  },
  boosts: {
    ...createDefaultBoosts(),
    boost_poke_exp_30m: 1,
    boost_shiny_25_30m: 1,
  },
  materials: [
    { id: 'esencia_planta', name: 'Esencia Planta', count: 24, rarity: 'Común', description: 'Ingrediente natural de rutas herbosas.' },
    { id: 'esencia_fuego', name: 'Ascua Elemental', count: 16, rarity: 'Común', description: 'Chispa concentrada de cavernas volcánicas.' },
    { id: 'piedra_fuego', name: 'Piedra Fuego', count: 2, rarity: 'Raro', description: 'Piedra evolutiva brillante.' },
    { id: 'piedra_hielo', name: 'Piedra Hielo', count: 2, rarity: 'Raro', description: 'Cristal glacial puro de mazmorras heladas.' },
  ],
};

function hashZoneVariant(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Coordinated Isolated Biome Map Builders (spacious 3200x2240 zones with winding zig-zag trails, biome-authentic hydrology & dense natural tree groves)
function makeMeadowLayout(chestId: string, _chestLabel: string): Pick<
  HuntZoneDef,
  | 'worldWidth'
  | 'worldHeight'
  | 'spawnX'
  | 'spawnY'
  | 'groundColor'
  | 'groundAccent'
  | 'waterColor'
  | 'borderStyle'
  | 'patrolPoints'
  | 'spawnClusters'
  | 'rivers'
  | 'walkableShallows'
  | 'groundPatches'
  | 'stamps'
  | 'roads'
  | 'bridges'
  | 'trees'
  | 'bushes'
  | 'props'
> {
  const v = hashZoneVariant(chestId) % 3;
  const patrolPoints =
    v === 0
      ? [
          { x: 640, y: 1120 },
          { x: 580, y: 560 },
          { x: 1640, y: 680 },
          { x: 2480, y: 560 },
          { x: 2340, y: 1220 },
          { x: 2560, y: 1740 },
          { x: 1460, y: 1760 },
          { x: 620, y: 1660 },
        ]
      : v === 1
        ? [
            { x: 680, y: 1120 },
            { x: 580, y: 560 },
            { x: 1400, y: 740 },
            { x: 2360, y: 540 },
            { x: 2520, y: 1080 },
            { x: 1660, y: 1240 },
            { x: 2460, y: 1740 },
            { x: 640, y: 1660 },
          ]
        : [
            { x: 660, y: 1120 },
            { x: 620, y: 1640 },
            { x: 1580, y: 1720 },
            { x: 2560, y: 1540 },
            { x: 2460, y: 580 },
            { x: 1560, y: 880 },
            { x: 620, y: 520 },
          ];

  const mainTrail =
    v === 0
      ? [
          { x: 580, y: 560 },
          { x: 820, y: 860 },
          { x: 640, y: 1120 },
          { x: 820, y: 1420 },
          { x: 620, y: 1660 },
          { x: 1140, y: 1480 },
          { x: 1520, y: 1240 },
          { x: 1640, y: 680 },
          { x: 2120, y: 780 },
          { x: 2480, y: 560 },
          { x: 2660, y: 940 },
          { x: 2340, y: 1220 },
          { x: 2560, y: 1740 },
        ]
      : v === 1
        ? [
            { x: 580, y: 560 },
            { x: 680, y: 1120 },
            { x: 640, y: 1660 },
            { x: 1180, y: 1780 },
            { x: 1660, y: 1240 },
            { x: 1400, y: 740 },
            { x: 1940, y: 600 },
            { x: 2360, y: 540 },
            { x: 2520, y: 1080 },
            { x: 2180, y: 1440 },
            { x: 2460, y: 1740 },
          ]
        : [
            { x: 620, y: 520 },
            { x: 880, y: 820 },
            { x: 660, y: 1120 },
            { x: 620, y: 1640 },
            { x: 1120, y: 1760 },
            { x: 1580, y: 1720 },
            { x: 2080, y: 1480 },
            { x: 2560, y: 1540 },
            { x: 2640, y: 1020 },
            { x: 2460, y: 580 },
            { x: 1960, y: 760 },
            { x: 1560, y: 880 },
          ];

  const branchTrail =
    v === 0
      ? [
          { x: 620, y: 1660 },
          { x: 1080, y: 1840 },
          { x: 1460, y: 1760 },
          { x: 2040, y: 1860 },
          { x: 2560, y: 1740 },
        ]
      : v === 1
        ? [
            { x: 580, y: 560 },
            { x: 1020, y: 520 },
            { x: 1400, y: 740 },
            { x: 1660, y: 1240 },
            { x: 2460, y: 1740 },
          ]
        : [
            { x: 620, y: 520 },
            { x: 1140, y: 660 },
            { x: 1560, y: 880 },
            { x: 1580, y: 1720 },
          ];

  return {
    worldWidth: 3200,
    worldHeight: 2240,
    spawnX: patrolPoints[0].x,
    spawnY: patrolPoints[0].y,
    groundColor: '#5b9242',
    groundAccent: '#7eb252',
    waterColor: '#489389',
    borderStyle: 'moss',
    patrolPoints,
    spawnClusters: [
      { x: 460, y: 460 },
      { x: 1140, y: 1480 },
      { x: 2080, y: 460 },
      { x: 2740, y: 1060 },
      { x: 2080, y: 1840 },
    ],
    // Lush forested meadow: no artificial river cutting the map in half
    rivers: [],
    walkableShallows: [
      { x: 980, y: 780, w: 300, h: 220, kind: 'thicket' },
      { x: 340, y: 1280, w: 230, h: 220, kind: 'thicket' },
      { x: 1860, y: 980, w: 310, h: 220, kind: 'thicket' },
      { x: 2580, y: 1260, w: 270, h: 210, kind: 'thicket' },
    ],
    groundPatches: [
      { biomeRow: 0, kind: 'grass', x: 540, y: 460, scale: 3.8 },
      { biomeRow: 1, kind: 'dirt', x: 1140, y: 920, scale: 3.6 },
      { biomeRow: 0, kind: 'grass', x: 1140, y: 1580, scale: 3.8 },
      { biomeRow: 1, kind: 'grass', x: 2040, y: 500, scale: 3.8 },
      { biomeRow: 0, kind: 'grass', x: 2620, y: 900, scale: 3.7 },
      { biomeRow: 1, kind: 'dirt', x: 2240, y: 1660, scale: 3.8 },
    ],
    stamps: [
      { kind: 'tall_thicket', x: 1130, y: 890, scale: 0.76, walkable: true },
      { kind: 'tall_thicket', x: 455, y: 1390, scale: 0.74, walkable: true },
      { kind: 'tall_thicket', x: 2015, y: 1090, scale: 0.76, walkable: true },
      { kind: 'tall_thicket', x: 2715, y: 1365, scale: 0.76, walkable: true },
      { kind: 'cliff_moss', x: 1380, y: 390, scale: 0.56 },
      { kind: 'cliff_moss', x: 2820, y: 410, scale: 0.58 },
      { kind: 'cliff_moss', x: 380, y: 1880, scale: 0.56 },
    ],
    roads: [
      { style: 'road1', variant: 'grass', kind: 'trail', x: mainTrail[0].x, y: mainTrail[0].y, points: mainTrail, width: 66 },
      { style: 'road2', variant: 'grass', kind: 'trail', x: branchTrail[0].x, y: branchTrail[0].y, points: branchTrail, width: 58 },
      { style: 'road1', variant: 'grass', kind: 'plaza', x: patrolPoints[0].x, y: patrolPoints[0].y },
      { style: 'road2', variant: 'grass', kind: 'plaza', x: mainTrail[6].x, y: mainTrail[6].y },
    ],
    bridges: [],
    trees: [
      { sprite: 'Tree1', x: 310, y: 340, scale: 1.55 },
      { sprite: 'Flower_tree2', x: 860, y: 380, scale: 1.48 },
      { sprite: 'Fruit_tree1', x: 1210, y: 430, scale: 1.45 },
      { sprite: 'Tree2', x: 1680, y: 370, scale: 1.6 },
      { sprite: 'Tree3', x: 2120, y: 340, scale: 1.72 },
      { sprite: 'Flower_tree3', x: 2840, y: 560, scale: 1.65 },
      { sprite: 'Fruit_tree2', x: 320, y: 840, scale: 1.5 },
      { sprite: 'Flower_tree1', x: 960, y: 1090, scale: 1.45 },
      { sprite: 'Tree1', x: 1320, y: 1120, scale: 1.58 },
      { sprite: 'Fruit_tree3', x: 1780, y: 1480, scale: 1.48 },
      { sprite: 'Flower_tree1', x: 1410, y: 1490, scale: 1.45 },
      { sprite: 'Tree2', x: 2880, y: 820, scale: 1.68 },
      { sprite: 'Fruit_tree1', x: 2860, y: 1580, scale: 1.48 },
      { sprite: 'Flower_tree2', x: 2840, y: 1880, scale: 1.55 },
      { sprite: 'Tree3', x: 2340, y: 1940, scale: 1.68 },
      { sprite: 'Fruit_tree2', x: 1840, y: 1930, scale: 1.48 },
      { sprite: 'Tree2', x: 940, y: 1940, scale: 1.65 },
      { sprite: 'Flower_tree3', x: 340, y: 1680, scale: 1.5 },
      { sprite: 'Tree1', x: 1690, y: 1120, scale: 1.5 },
      { sprite: 'Fruit_tree3', x: 2290, y: 940, scale: 1.45 },
      { sprite: 'Flower_tree2', x: 460, y: 1020, scale: 1.44 },
      { sprite: 'Tree2', x: 2590, y: 400, scale: 1.6 },
    ],
    bushes: [
      { bushIdx: 5, x: 520, y: 960, scale: 2.2 },
      { bushIdx: 2, x: 1020, y: 1260, scale: 2.2 },
      { bushIdx: 3, x: 1460, y: 560, scale: 2.2 },
      { bushIdx: 9, x: 520, y: 1820, scale: 2.3 },
      { bushIdx: 7, x: 1320, y: 1620, scale: 2.2 },
      { bushIdx: 11, x: 2280, y: 720, scale: 2.2 },
      { bushIdx: 5, x: 2220, y: 1040, scale: 2.2 },
      { bushIdx: 2, x: 2780, y: 740, scale: 2.2 },
      { bushIdx: 3, x: 1920, y: 1640, scale: 2.2 },
      { bushIdx: 6, x: 2680, y: 1180, scale: 2.2 },
    ],
    props: [
      { id: `${chestId}_sign`, kind: 'signpost', x: patrolPoints[0].x + 125, y: patrolPoints[0].y - 65, label: 'Sendero de Caza' },
      { id: `${chestId}_camp_w`, kind: 'campfire', x: patrolPoints[0].x - 135, y: patrolPoints[0].y - 55, label: 'Campamento Oeste' },
      { id: `${chestId}_camp_e`, kind: 'campfire', x: 2560, y: 690, label: 'Claro del Bosque' },
      { id: `${chestId}_barrels`, kind: 'barrels', x: 2645, y: 690 },
    ],
  };
}

function makeWaterLayout(chestId: string, _chestLabel: string): ReturnType<typeof makeMeadowLayout> {
  const v = hashZoneVariant(chestId) % 3;
  const river = {
    waterFile: 'water8' as const,
    x: 1485,
    y: 260,
    w: 185,
    h: 1720,
    kind: 'water' as const,
    curveAmp: 92,
    curveFreq: v === 1 ? 2.35 : 1.9,
    curvePhase: v * 1.15 + 0.35,
  };
  const brN = Math.round(getRiverCenterAt(river, 560));
  const brC = Math.round(getRiverCenterAt(river, 1120));
  const brS = Math.round(getRiverCenterAt(river, 1680));

  const westTrail = [
    { x: 540, y: 540 },
    { x: 860, y: 820 },
    { x: 640, y: 1120 },
    { x: 860, y: 1420 },
    { x: 620, y: 1680 },
    { x: 1180, y: 1680 },
    { x: brS, y: 1680 },
  ];
  const crossN = [
    { x: 540, y: 540 },
    { x: 1080, y: 580 },
    { x: brN, y: 560 },
    { x: 2120, y: 540 },
    { x: 2580, y: 660 },
    { x: 2340, y: 1120 },
    { x: brC, y: 1120 },
    { x: 640, y: 1120 },
  ];
  const eastTrail = [
    { x: brS, y: 1680 },
    { x: 2120, y: 1700 },
    { x: 2560, y: 1580 },
    { x: 2340, y: 1120 },
  ];

  return {
    worldWidth: 3200,
    worldHeight: 2240,
    spawnX: 640,
    spawnY: 1120,
    groundColor: '#4e968f',
    groundAccent: '#c4ba95',
    waterColor: '#25708a',
    borderStyle: 'river',
    patrolPoints: [
      { x: 640, y: 1120 },
      { x: 540, y: 540 },
      { x: 2480, y: 620 },
      { x: 2340, y: 1120 },
      { x: 2480, y: 1640 },
      { x: 620, y: 1680 },
    ],
    spawnClusters: [
      { x: 500, y: 480 },
      { x: 1060, y: 1500 },
      { x: 2120, y: 480 },
      { x: 2740, y: 1060 },
      { x: 2140, y: 1820 },
    ],
    rivers: [river],
    walkableShallows: [
      { x: 310, y: 310, w: 690, h: 430, kind: 'water', shape: 'organic' },
      { x: 920, y: 1410, w: 410, h: 460, kind: 'water', shape: 'organic' },
      { x: 1850, y: 300, w: 720, h: 420, kind: 'water', shape: 'organic' },
      { x: 1960, y: 1410, w: 800, h: 460, kind: 'water', shape: 'organic' },
    ],
    groundPatches: [
      { biomeRow: 3, kind: 'dirt', x: 560, y: 1220, scale: 3.8 },
      { biomeRow: 2, kind: 'grass', x: 980, y: 880, scale: 3.6 },
      { biomeRow: 3, kind: 'dirt', x: 2100, y: 1120, scale: 3.9 },
      { biomeRow: 2, kind: 'grass', x: 2640, y: 920, scale: 3.6 },
      { biomeRow: 3, kind: 'dirt', x: 2260, y: 1680, scale: 3.7 },
    ],
    stamps: [
      { kind: 'lily_shallows', x: 480, y: 470, scale: 0.76, walkable: true },
      { kind: 'lily_shallows', x: 820, y: 540, scale: 0.72, walkable: true },
      { kind: 'lily_shallows', x: 1120, y: 1660, scale: 0.76, walkable: true },
      { kind: 'lily_shallows', x: 2040, y: 480, scale: 0.78, walkable: true },
      { kind: 'lily_shallows', x: 2380, y: 540, scale: 0.74, walkable: true },
      { kind: 'lily_shallows', x: 2240, y: 1640, scale: 0.78, walkable: true },
      { kind: 'lily_shallows', x: 2620, y: 1680, scale: 0.74, walkable: true },
      { kind: 'coral_pool', x: 1180, y: 860, scale: 0.52 },
      { kind: 'coral_pool', x: 2740, y: 820, scale: 0.54 },
      { kind: 'coral_pool', x: 460, y: 1840, scale: 0.52 },
      { kind: 'river_rocks', x: Math.round(getRiverCenterAt(river, 1420) - 185), y: 1420, scale: 0.5 },
      { kind: 'river_rocks', x: Math.round(getRiverCenterAt(river, 840) + 185), y: 840, scale: 0.5 },
    ],
    roads: [
      { style: 'road2', variant: 'ground', kind: 'trail', x: westTrail[0].x, y: westTrail[0].y, points: westTrail, width: 62 },
      { style: 'road2', variant: 'ground', kind: 'trail', x: crossN[0].x, y: crossN[0].y, points: crossN, width: 62 },
      { style: 'road5', variant: 'ground', kind: 'trail', x: eastTrail[0].x, y: eastTrail[0].y, points: eastTrail, width: 62 },
      { style: 'road2', variant: 'ground', kind: 'plaza', x: 640, y: 1120 },
      { style: 'road5', variant: 'ground', kind: 'plaza', x: 2340, y: 1120 },
    ],
    bridges: [
      { kind: 'wood_h', x: brN, y: 560, scale: 2.35 },
      { kind: 'grand_h', x: brC, y: 1120, scale: 2.25 },
      { kind: 'stone_h', x: brS, y: 1680, scale: 2.35 },
    ],
    trees: [
      { sprite: 'Palm_tree1_1', x: 300, y: 360, scale: 1.5 },
      { sprite: 'Palm_tree2_1', x: 1160, y: 400, scale: 1.5 },
      { sprite: 'Moss_tree1', x: 380, y: 1420, scale: 1.5 },
      { sprite: 'Palm_tree1_1', x: 1240, y: 1920, scale: 1.45 },
      { sprite: 'Palm_tree2_1', x: 1920, y: 360, scale: 1.55 },
      { sprite: 'Palm_tree1_1', x: 2860, y: 460, scale: 1.55 },
      { sprite: 'Moss_tree2', x: 2860, y: 1440, scale: 1.6 },
      { sprite: 'Palm_tree2_1', x: 1920, y: 1920, scale: 1.5 },
      { sprite: 'Palm_tree1_1', x: 2820, y: 1880, scale: 1.5 },
      { sprite: 'Moss_tree3', x: 960, y: 1080, scale: 1.45 },
      { sprite: 'Palm_tree1_1', x: 330, y: 880, scale: 1.48 },
      { sprite: 'Palm_tree2_1', x: 2040, y: 1280, scale: 1.46 },
      { sprite: 'Moss_tree1', x: 2840, y: 760, scale: 1.5 },
      { sprite: 'Palm_tree1_1', x: 760, y: 1930, scale: 1.48 },
      { sprite: 'Palm_tree2_1', x: 2560, y: 1930, scale: 1.48 },
    ],
    bushes: [
      { bushIdx: 6, x: 520, y: 980, scale: 2.3 },
      { bushIdx: 8, x: 980, y: 1280, scale: 2.2 },
      { bushIdx: 3, x: 1280, y: 1000, scale: 2.2 },
      { bushIdx: 6, x: 1960, y: 960, scale: 2.3 },
      { bushIdx: 8, x: 2220, y: 1280, scale: 2.2 },
      { bushIdx: 3, x: 2660, y: 1300, scale: 2.2 },
    ],
    props: [
      { id: `${chestId}_lantern1`, kind: 'pier_lantern', x: brC - 165, y: 1055, label: 'Muelle Oeste' },
      { id: `${chestId}_lantern2`, kind: 'pier_lantern', x: brC + 165, y: 1055, label: 'Muelle Este' },
      { id: `${chestId}_barrels`, kind: 'barrels', x: 540, y: 1045 },
      { id: `${chestId}_camp`, kind: 'campfire', x: 2490, y: 1045, label: 'Fogata Costera' },
    ],
  };
}

function makeVolcanicLayout(chestId: string, _chestLabel: string): ReturnType<typeof makeMeadowLayout> {
  const v = hashZoneVariant(chestId) % 3;
  const river = {
    waterFile: 'water14' as const,
    x: 1500,
    y: 260,
    w: 168,
    h: 1720,
    kind: 'lava' as const,
    curveAmp: 86,
    curveFreq: 2.1,
    curvePhase: v * 1.2 + 0.45,
  };
  const brN = Math.round(getRiverCenterAt(river, 580));
  const brC = Math.round(getRiverCenterAt(river, 1120));
  const brS = Math.round(getRiverCenterAt(river, 1660));

  const westSwitchback = [
    { x: 560, y: 580 },
    { x: 920, y: 840 },
    { x: 640, y: 1120 },
    { x: 880, y: 1440 },
    { x: 640, y: 1680 },
    { x: brS, y: 1660 },
  ];
  const magmaSpan = [
    { x: 560, y: 580 },
    { x: 1120, y: 580 },
    { x: brN, y: 580 },
    { x: 2140, y: 600 },
    { x: 2560, y: 680 },
    { x: 2320, y: 1140 },
    { x: brC, y: 1120 },
    { x: 640, y: 1120 },
  ];
  const eastRidge = [
    { x: brS, y: 1660 },
    { x: 2140, y: 1720 },
    { x: 2580, y: 1520 },
    { x: 2320, y: 1140 },
  ];

  return {
    worldWidth: 3200,
    worldHeight: 2240,
    spawnX: 640,
    spawnY: 1120,
    groundColor: '#2d1e1c',
    groundAccent: '#58291d',
    waterColor: '#ea580c',
    borderStyle: 'volcanic',
    patrolPoints: [
      { x: 640, y: 1120 },
      { x: 560, y: 580 },
      { x: 2420, y: 560 },
      { x: 2320, y: 1140 },
      { x: 2480, y: 1640 },
      { x: 640, y: 1680 },
    ],
    spawnClusters: [
      { x: 480, y: 780 },
      { x: 1080, y: 1380 },
      { x: 2140, y: 720 },
      { x: 2740, y: 1040 },
      { x: 2140, y: 1800 },
    ],
    rivers: [river],
    groundPatches: [
      { biomeRow: 4, kind: 'dirt', x: 560, y: 540, scale: 3.8 },
      { biomeRow: 4, kind: 'dirt', x: 1060, y: 1600, scale: 3.8 },
      { biomeRow: 4, kind: 'dirt', x: 2160, y: 540, scale: 3.8 },
      { biomeRow: 4, kind: 'dirt', x: 2440, y: 1620, scale: 3.8 },
    ],
    stamps: [
      { kind: 'lava_pool', x: 440, y: 460, scale: 0.62 },
      { kind: 'lava_pool', x: 1140, y: 1790, scale: 0.62 },
      { kind: 'lava_pool', x: 1960, y: 460, scale: 0.62 },
      { kind: 'lava_pool', x: 2760, y: 1760, scale: 0.62 },
      { kind: 'lava_rock', x: 1200, y: 410, scale: 0.6 },
      { kind: 'lava_rock', x: 430, y: 1790, scale: 0.6 },
      { kind: 'lava_rock', x: 1950, y: 1410, scale: 0.6 },
      { kind: 'obsidian_spire', x: 1220, y: 860, scale: 0.62 },
      { kind: 'obsidian_spire', x: 2760, y: 490, scale: 0.64 },
      { kind: 'obsidian_spire', x: 2740, y: 1360, scale: 0.62 },
      { kind: 'lava_arch', x: 2560, y: 920, scale: 0.64 },
      { kind: 'volcanic_rim', x: 460, y: 310, scale: 0.56 },
      { kind: 'volcanic_rim', x: 2760, y: 1910, scale: 0.56 },
    ],
    roads: [
      { style: 'road4', variant: 'ground', kind: 'trail', x: westSwitchback[0].x, y: westSwitchback[0].y, points: westSwitchback, width: 62 },
      { style: 'road4', variant: 'ground', kind: 'trail', x: magmaSpan[0].x, y: magmaSpan[0].y, points: magmaSpan, width: 62 },
      { style: 'road5', variant: 'ground', kind: 'trail', x: eastRidge[0].x, y: eastRidge[0].y, points: eastRidge, width: 60 },
      { style: 'road4', variant: 'ground', kind: 'plaza', x: 640, y: 1120 },
      { style: 'road5', variant: 'ground', kind: 'plaza', x: 2320, y: 1140 },
    ],
    bridges: [
      { kind: 'stone_h', x: brN, y: 580, scale: 2.35 },
      { kind: 'grand_h', x: brC, y: 1120, scale: 2.25 },
      { kind: 'stone_h', x: brS, y: 1660, scale: 2.35 },
    ],
    trees: [
      { sprite: 'Burned_tree1', x: 300, y: 410, scale: 1.5 },
      { sprite: 'Burned_tree2', x: 980, y: 380, scale: 1.7 },
      { sprite: 'Burned_tree3', x: 340, y: 1420, scale: 1.55 },
      { sprite: 'Broken_tree1', x: 1280, y: 1920, scale: 1.75 },
      { sprite: 'Burned_tree1', x: 1840, y: 380, scale: 1.55 },
      { sprite: 'Burned_tree2', x: 2880, y: 860, scale: 1.75 },
      { sprite: 'Broken_tree4', x: 1880, y: 1920, scale: 1.55 },
      { sprite: 'Burned_tree3', x: 2860, y: 1520, scale: 1.6 },
      { sprite: 'Burned_tree2', x: 960, y: 1090, scale: 1.55 },
      { sprite: 'Broken_tree1', x: 2120, y: 1040, scale: 1.55 },
      { sprite: 'Burned_tree1', x: 740, y: 1930, scale: 1.5 },
      { sprite: 'Burned_tree3', x: 2480, y: 380, scale: 1.55 },
    ],
    bushes: [
      { bushIdx: 10, x: 540, y: 980, scale: 2.2 },
      { bushIdx: 4, x: 1100, y: 1280, scale: 2.2 },
      { bushIdx: 10, x: 1940, y: 960, scale: 2.2 },
      { bushIdx: 4, x: 2680, y: 1260, scale: 2.2 },
    ],
    props: [
      { id: `${chestId}_camp_w`, kind: 'campfire', x: 540, y: 1045, label: 'Puesto Ígneo' },
      { id: `${chestId}_camp_e`, kind: 'campfire', x: 2490, y: 1190, label: 'Forja Magmática' },
      { id: `${chestId}_barrels`, kind: 'barrels', x: 2565, y: 1190 },
    ],
  };
}

function makeIceLayout(chestId: string, _chestLabel: string): ReturnType<typeof makeMeadowLayout> {
  const v = hashZoneVariant(chestId) % 3;
  const river = {
    waterFile: 'water14' as const,
    x: 1505,
    y: 260,
    w: 165,
    h: 1720,
    kind: 'ice' as const,
    curveAmp: 82,
    curveFreq: 2.0,
    curvePhase: v * 1.15 + 0.3,
  };
  const brN = Math.round(getRiverCenterAt(river, 580));
  const brC = Math.round(getRiverCenterAt(river, 1120));
  const brS = Math.round(getRiverCenterAt(river, 1660));

  const westTrail = [
    { x: 560, y: 580 },
    { x: 880, y: 840 },
    { x: 640, y: 1120 },
    { x: 860, y: 1420 },
    { x: 640, y: 1680 },
    { x: brS, y: 1660 },
  ];
  const glacierCross = [
    { x: 560, y: 580 },
    { x: 1120, y: 580 },
    { x: brN, y: 580 },
    { x: 2140, y: 600 },
    { x: 2560, y: 700 },
    { x: 2340, y: 1140 },
    { x: brC, y: 1120 },
    { x: 640, y: 1120 },
  ];
  const eastTrail = [
    { x: brS, y: 1660 },
    { x: 2140, y: 1700 },
    { x: 2560, y: 1540 },
    { x: 2340, y: 1140 },
  ];

  return {
    worldWidth: 3200,
    worldHeight: 2240,
    spawnX: 640,
    spawnY: 1120,
    groundColor: '#88b3c7',
    groundAccent: '#dff3fb',
    waterColor: '#3f84a6',
    borderStyle: 'ice',
    patrolPoints: [
      { x: 640, y: 1120 },
      { x: 560, y: 580 },
      { x: 2420, y: 560 },
      { x: 2340, y: 1140 },
      { x: 2480, y: 1640 },
      { x: 640, y: 1680 },
    ],
    spawnClusters: [
      { x: 520, y: 500 },
      { x: 1080, y: 1500 },
      { x: 2140, y: 680 },
      { x: 2740, y: 1060 },
      { x: 2140, y: 1800 },
    ],
    rivers: [river],
    walkableShallows: [
      { x: 290, y: 310, w: 710, h: 420, kind: 'ice', shape: 'organic' },
      { x: 920, y: 1410, w: 420, h: 460, kind: 'ice', shape: 'organic' },
      { x: 1850, y: 310, w: 660, h: 410, kind: 'ice', shape: 'organic' },
      { x: 1950, y: 1410, w: 800, h: 470, kind: 'ice', shape: 'organic' },
    ],
    groundPatches: [
      { biomeRow: 2, kind: 'dirt', x: 560, y: 500, scale: 3.8 },
      { biomeRow: 2, kind: 'dirt', x: 1080, y: 1600, scale: 3.8 },
      { biomeRow: 2, kind: 'dirt', x: 2140, y: 500, scale: 3.8 },
      { biomeRow: 2, kind: 'dirt', x: 2400, y: 1620, scale: 3.8 },
    ],
    stamps: [
      { kind: 'ice_sheet', x: 480, y: 490, scale: 0.8, walkable: true },
      { kind: 'ice_sheet', x: 840, y: 520, scale: 0.76, walkable: true },
      { kind: 'ice_sheet', x: 1120, y: 1620, scale: 0.78, walkable: true },
      { kind: 'ice_sheet', x: 2060, y: 500, scale: 0.8, walkable: true },
      { kind: 'ice_sheet', x: 2220, y: 1620, scale: 0.8, walkable: true },
      { kind: 'ice_sheet', x: 2620, y: 1660, scale: 0.76, walkable: true },
      { kind: 'ice_crystals', x: 1200, y: 410, scale: 0.62 },
      { kind: 'ice_crystals', x: 1220, y: 850, scale: 0.62 },
      { kind: 'ice_crystals', x: 1960, y: 440, scale: 0.62 },
      { kind: 'ice_crystals', x: 2760, y: 520, scale: 0.62 },
      { kind: 'frost_boulder', x: 430, y: 1790, scale: 0.62 },
      { kind: 'frost_boulder', x: 2740, y: 1360, scale: 0.62 },
      { kind: 'ice_obelisk', x: 2560, y: 920, scale: 0.64 },
      { kind: 'glacier_ridge', x: 460, y: 310, scale: 0.56 },
      { kind: 'glacier_ridge', x: 2760, y: 1910, scale: 0.56 },
    ],
    roads: [
      { style: 'road3', variant: 'ground', kind: 'trail', x: westTrail[0].x, y: westTrail[0].y, points: westTrail, width: 62 },
      { style: 'road3', variant: 'ground', kind: 'trail', x: glacierCross[0].x, y: glacierCross[0].y, points: glacierCross, width: 62 },
      { style: 'road3', variant: 'ground', kind: 'trail', x: eastTrail[0].x, y: eastTrail[0].y, points: eastTrail, width: 60 },
      { style: 'road3', variant: 'ground', kind: 'plaza', x: 640, y: 1120 },
      { style: 'road3', variant: 'ground', kind: 'plaza', x: 2340, y: 1140 },
    ],
    bridges: [
      { kind: 'stone_h', x: brN, y: 580, scale: 2.35 },
      { kind: 'grand_h', x: brC, y: 1120, scale: 2.25 },
      { kind: 'stone_h', x: brS, y: 1660, scale: 2.35 },
    ],
    trees: [
      { sprite: 'Snow_tree1', x: 300, y: 410, scale: 1.5 },
      { sprite: 'Snow_christmass_tree1', x: 960, y: 370, scale: 1.5 },
      { sprite: 'Snow_tree2', x: 340, y: 1420, scale: 1.7 },
      { sprite: 'Snow_tree3', x: 1280, y: 1920, scale: 1.6 },
      { sprite: 'Snow_christmass_tree2', x: 1840, y: 380, scale: 1.55 },
      { sprite: 'Snow_christmass_tree3', x: 2880, y: 860, scale: 1.55 },
      { sprite: 'Snow_tree1', x: 1880, y: 1920, scale: 1.6 },
      { sprite: 'Snow_tree2', x: 2860, y: 1760, scale: 1.65 },
      { sprite: 'Snow_tree3', x: 960, y: 1090, scale: 1.55 },
      { sprite: 'Snow_christmass_tree1', x: 2120, y: 1040, scale: 1.52 },
      { sprite: 'Snow_tree2', x: 740, y: 1930, scale: 1.5 },
      { sprite: 'Snow_christmass_tree2', x: 2480, y: 380, scale: 1.52 },
      { sprite: 'Snow_tree1', x: 330, y: 860, scale: 1.48 },
      { sprite: 'Snow_tree3', x: 2860, y: 1440, scale: 1.55 },
    ],
    bushes: [
      { bushIdx: 0, x: 540, y: 980, scale: 2.2 },
      { bushIdx: 0, x: 1100, y: 1280, scale: 2.2 },
      { bushIdx: 0, x: 1940, y: 960, scale: 2.2 },
      { bushIdx: 0, x: 2680, y: 1260, scale: 2.2 },
    ],
    props: [
      { id: `${chestId}_camp`, kind: 'campfire', x: 540, y: 1045, label: 'Campamento Glacial' },
      { id: `${chestId}_lantern`, kind: 'pier_lantern', x: brC - 165, y: 1055, label: 'Faro del Glaciar' },
      { id: `${chestId}_camp_e`, kind: 'campfire', x: 2490, y: 1190, label: 'Refugio Ártico' },
    ],
  };
}

function makeAutumnLayout(chestId: string, _chestLabel: string): ReturnType<typeof makeMeadowLayout> {
  const v = hashZoneVariant(chestId) % 3;
  const patrolPoints =
    v === 0
      ? [
          { x: 740, y: 1580 },
          { x: 620, y: 660 },
          { x: 1560, y: 540 },
          { x: 2480, y: 680 },
          { x: 2380, y: 1600 },
          { x: 1560, y: 1320 },
        ]
      : v === 1
        ? [
            { x: 760, y: 1560 },
            { x: 1460, y: 1680 },
            { x: 2420, y: 1540 },
            { x: 2460, y: 640 },
            { x: 1560, y: 780 },
            { x: 640, y: 640 },
          ]
        : [
            { x: 740, y: 1580 },
            { x: 860, y: 1060 },
            { x: 640, y: 580 },
            { x: 1640, y: 640 },
            { x: 2480, y: 660 },
            { x: 2360, y: 1580 },
          ];

  const mainTrail =
    v === 0
      ? [
          { x: 620, y: 660 },
          { x: 960, y: 980 },
          { x: 740, y: 1580 },
          { x: 1260, y: 1480 },
          { x: 1560, y: 1320 },
          { x: 1920, y: 1040 },
          { x: 1560, y: 540 },
          { x: 2060, y: 620 },
          { x: 2480, y: 680 },
          { x: 2620, y: 1180 },
          { x: 2380, y: 1600 },
        ]
      : v === 1
        ? [
            { x: 640, y: 640 },
            { x: 1140, y: 620 },
            { x: 1560, y: 780 },
            { x: 2040, y: 580 },
            { x: 2460, y: 640 },
            { x: 2240, y: 1120 },
            { x: 2420, y: 1540 },
            { x: 1920, y: 1740 },
            { x: 1460, y: 1680 },
            { x: 760, y: 1560 },
          ]
        : [
            { x: 640, y: 580 },
            { x: 860, y: 1060 },
            { x: 740, y: 1580 },
            { x: 1340, y: 1740 },
            { x: 1840, y: 1380 },
            { x: 1640, y: 640 },
            { x: 2140, y: 780 },
            { x: 2480, y: 660 },
            { x: 2580, y: 1240 },
            { x: 2360, y: 1580 },
          ];

  const spurTrail = [
    { x: 740, y: 1580 },
    { x: 1380, y: 1680 },
    { x: 1980, y: 1680 },
    { x: 2380, y: 1600 },
  ];

  return {
    worldWidth: 3200,
    worldHeight: 2240,
    spawnX: patrolPoints[0].x,
    spawnY: patrolPoints[0].y,
    groundColor: '#5c6932',
    groundAccent: '#7d8a3f',
    waterColor: '#355a60',
    borderStyle: 'moss',
    patrolPoints,
    spawnClusters: [
      { x: 520, y: 560 },
      { x: 1600, y: 440 },
      { x: 2660, y: 560 },
      { x: 1220, y: 1360 },
      { x: 2660, y: 1640 },
    ],
    // Canyon & autumn highland: dry terrain with zig-zag switchback passes, zero forced river
    rivers: [],
    walkableShallows: [
      { x: 1040, y: 310, w: 300, h: 190, kind: 'thicket', shape: 'organic' },
      { x: 1840, y: 310, w: 300, h: 190, kind: 'thicket', shape: 'organic' },
      { x: 1020, y: 1760, w: 320, h: 190, kind: 'thicket', shape: 'organic' },
      { x: 1840, y: 1760, w: 320, h: 190, kind: 'thicket', shape: 'organic' },
    ],
    groundPatches: [
      { biomeRow: 4, kind: 'grass', x: 560, y: 480, scale: 3.7 },
      { biomeRow: 4, kind: 'dirt', x: 1600, y: 460, scale: 3.7 },
      { biomeRow: 3, kind: 'grass', x: 1140, y: 1640, scale: 3.8 },
      { biomeRow: 4, kind: 'dirt', x: 2520, y: 1600, scale: 3.7 },
    ],
    stamps: [
      { kind: 'tall_thicket', x: 1190, y: 405, scale: 0.74, walkable: true },
      { kind: 'tall_thicket', x: 1990, y: 405, scale: 0.74, walkable: true },
      { kind: 'tall_thicket', x: 1180, y: 1855, scale: 0.76, walkable: true },
      { kind: 'tall_thicket', x: 2000, y: 1855, scale: 0.76, walkable: true },
      { kind: 'cliff_moss', x: 1480, y: 1060, scale: 0.56 },
      { kind: 'cliff_moss', x: 2810, y: 380, scale: 0.56 },
      { kind: 'cliff_moss', x: 380, y: 1840, scale: 0.56 },
      { kind: 'moss_monolith', x: 1960, y: 1180, scale: 0.58 },
    ],
    roads: [
      { style: 'road5', variant: 'grass', kind: 'trail', x: mainTrail[0].x, y: mainTrail[0].y, points: mainTrail, width: 64 },
      { style: 'road4', variant: 'grass', kind: 'trail', x: spurTrail[0].x, y: spurTrail[0].y, points: spurTrail, width: 56 },
      { style: 'road5', variant: 'grass', kind: 'plaza', x: patrolPoints[0].x, y: patrolPoints[0].y },
      { style: 'road4', variant: 'grass', kind: 'plaza', x: 2380, y: 1580 },
    ],
    bridges: [],
    trees: [
      { sprite: 'Autumn_tree1', x: 300, y: 380, scale: 1.5 },
      { sprite: 'Autumn_tree2', x: 840, y: 390, scale: 1.55 },
      { sprite: 'Autumn_tree3', x: 1040, y: 840, scale: 1.65 },
      { sprite: 'Moss_tree1', x: 2180, y: 860, scale: 1.55 },
      { sprite: 'Moss_tree3', x: 2860, y: 460, scale: 1.55 },
      { sprite: 'Broken_tree1', x: 1280, y: 1020, scale: 1.7 },
      { sprite: 'Broken_tree4', x: 1740, y: 1020, scale: 1.5 },
      { sprite: 'Moss_tree1', x: 380, y: 1380, scale: 1.55 },
      { sprite: 'Autumn_tree1', x: 960, y: 1920, scale: 1.5 },
      { sprite: 'Moss_tree2', x: 2840, y: 1400, scale: 1.75 },
      { sprite: 'Autumn_tree3', x: 2380, y: 1920, scale: 1.65 },
      { sprite: 'Autumn_tree2', x: 420, y: 920, scale: 1.52 },
      { sprite: 'Moss_tree3', x: 1620, y: 1860, scale: 1.55 },
      { sprite: 'Autumn_tree1', x: 2840, y: 980, scale: 1.55 },
      { sprite: 'Broken_tree4', x: 540, y: 1780, scale: 1.48 },
      { sprite: 'Autumn_tree2', x: 2760, y: 1910, scale: 1.55 },
    ],
    bushes: [
      { bushIdx: 5, x: 520, y: 860, scale: 2.3 },
      { bushIdx: 4, x: 1380, y: 540, scale: 2.2 },
      { bushIdx: 1, x: 2680, y: 860, scale: 2.2 },
      { bushIdx: 9, x: 560, y: 1680, scale: 2.3 },
      { bushIdx: 5, x: 1860, y: 1400, scale: 2.2 },
      { bushIdx: 4, x: 2660, y: 1400, scale: 2.2 },
    ],
    props: [
      { id: `${chestId}_camp`, kind: 'campfire', x: 1560, y: 1455, label: 'Hoguera del Cañón' },
      { id: `${chestId}_sign`, kind: 'signpost', x: 860, y: 1505, label: 'Paso Montañoso' },
      { id: `${chestId}_lantern`, kind: 'pier_lantern', x: 2290, y: 980, label: 'Baliza del Paso' },
    ],
  };
}

function makeElectricLayout(
  chestId: string,
  _chestLabel: string,
  stageVariant: 1 | 2 = 1
): ReturnType<typeof makeMeadowLayout> {
  const isStage2 = stageVariant === 2;
  const lightningMain = isStage2
    ? [
        { x: 560, y: 540 },
        { x: 1120, y: 640 },
        { x: 740, y: 1120 },
        { x: 1480, y: 1380 },
        { x: 1720, y: 820 },
        { x: 2420, y: 560 },
        { x: 2120, y: 1160 },
        { x: 2560, y: 1640 },
        { x: 1480, y: 1780 },
        { x: 740, y: 1660 },
      ]
    : [
        { x: 560, y: 540 },
        { x: 860, y: 880 },
        { x: 740, y: 1120 },
        { x: 640, y: 1660 },
        { x: 1340, y: 1460 },
        { x: 1660, y: 780 },
        { x: 2380, y: 560 },
        { x: 2640, y: 1120 },
        { x: 2320, y: 1660 },
      ];

  const lightningCross = isStage2
    ? [
        { x: 740, y: 1120 },
        { x: 1560, y: 1080 },
        { x: 2120, y: 1160 },
      ]
    : [
        { x: 1340, y: 1460 },
        { x: 1840, y: 1760 },
        { x: 2320, y: 1660 },
      ];

  return {
    worldWidth: 3200,
    worldHeight: 2240,
    spawnX: 740,
    spawnY: 1120,
    groundColor: isStage2 ? '#3e6e4a' : '#4c7c48',
    groundAccent: isStage2 ? '#facc15' : '#c4b542',
    waterColor: isStage2 ? '#0284c7' : '#1d93b8',
    borderStyle: 'moss',
    patrolPoints: isStage2
      ? [
          { x: 740, y: 1120 },
          { x: 1480, y: 1380 },
          { x: 2420, y: 560 },
          { x: 2560, y: 1640 },
          { x: 740, y: 1660 },
        ]
      : [
          { x: 740, y: 1120 },
          { x: 1660, y: 780 },
          { x: 2380, y: 560 },
          { x: 2320, y: 1660 },
          { x: 640, y: 1660 },
        ],
    spawnClusters: [
      { x: 520, y: 760 },
      { x: 1080, y: 1500 },
      { x: 2140, y: 520 },
      { x: 2740, y: 1060 },
      { x: 2140, y: 1800 },
    ],
    // Electric highland plateau: zero artificial river or ice!
    rivers: [],
    // Kept strictly clear of NW World Boss Colosseum (500..1080, 420..680)
    walkableShallows: [
      { x: 960, y: 760, w: 320, h: 220, kind: 'thicket', shape: 'organic' },
      { x: 320, y: 1280, w: 280, h: 240, kind: 'thicket', shape: 'organic' },
      { x: 2560, y: 1320, w: 310, h: 230, kind: 'thicket', shape: 'organic' },
    ],
    groundPatches: [
      { biomeRow: 1, kind: 'dirt', x: 540, y: 500, scale: 3.7 },
      { biomeRow: 1, kind: 'grass', x: 1080, y: 1620, scale: 3.7 },
      { biomeRow: 3, kind: 'dirt', x: 2140, y: 520, scale: 3.7 },
      { biomeRow: 1, kind: 'grass', x: 2400, y: 1600, scale: 3.7 },
    ],
    stamps: isStage2
      ? [
          { kind: 'obsidian_spire', x: 380, y: 380, scale: 0.6 },
          { kind: 'moss_monolith', x: 1260, y: 420, scale: 0.62 },
          { kind: 'moss_monolith', x: 420, y: 1780, scale: 0.62 },
          { kind: 'obsidian_spire', x: 1280, y: 1760, scale: 0.62 },
          { kind: 'obsidian_spire', x: 1960, y: 420, scale: 0.64 },
          { kind: 'moss_monolith', x: 2760, y: 490, scale: 0.62 },
          { kind: 'obsidian_spire', x: 2480, y: 940, scale: 0.62 },
          { kind: 'tall_thicket', x: 2715, y: 1435, scale: 0.76, walkable: true },
          { kind: 'cliff_moss', x: 360, y: 1870, scale: 0.56 },
          { kind: 'cliff_moss', x: 2780, y: 1910, scale: 0.56 },
        ]
      : [
          { kind: 'moss_monolith', x: 380, y: 380, scale: 0.6 },
          { kind: 'obsidian_spire', x: 1240, y: 430, scale: 0.6 },
          { kind: 'obsidian_spire', x: 420, y: 1780, scale: 0.6 },
          { kind: 'moss_monolith', x: 1960, y: 430, scale: 0.62 },
          { kind: 'obsidian_spire', x: 2760, y: 470, scale: 0.62 },
          { kind: 'tall_thicket', x: 2715, y: 1435, scale: 0.76, walkable: true },
          { kind: 'tall_thicket', x: 1120, y: 870, scale: 0.74, walkable: true },
          { kind: 'cliff_moss', x: 360, y: 1870, scale: 0.56 },
          { kind: 'cliff_moss', x: 2780, y: 1910, scale: 0.56 },
        ],
    roads: [
      { style: 'road5', variant: 'grass', kind: 'trail', x: lightningMain[0].x, y: lightningMain[0].y, points: lightningMain, width: 62 },
      { style: 'road2', variant: 'grass', kind: 'trail', x: lightningCross[0].x, y: lightningCross[0].y, points: lightningCross, width: 56 },
      { style: 'road5', variant: 'grass', kind: 'plaza', x: 740, y: 1120 },
    ],
    bridges: [],
    trees: [
      { sprite: 'Fruit_tree1', x: 300, y: 350, scale: 1.48 },
      { sprite: 'Flower_tree2', x: 1140, y: 920, scale: 1.5 },
      { sprite: 'Tree2', x: 420, y: 1420, scale: 1.7 },
      { sprite: 'Fruit_tree3', x: 1340, y: 1920, scale: 1.48 },
      { sprite: 'Flower_tree1', x: 1840, y: 370, scale: 1.52 },
      { sprite: 'Tree3', x: 2860, y: 880, scale: 1.7 },
      { sprite: 'Flower_tree3', x: 1860, y: 1920, scale: 1.5 },
      { sprite: 'Tree2', x: 2820, y: 1760, scale: 1.65 },
      { sprite: 'Tree1', x: 1520, y: 380, scale: 1.52 },
      { sprite: 'Fruit_tree2', x: 960, y: 1280, scale: 1.46 },
      { sprite: 'Flower_tree2', x: 2020, y: 1460, scale: 1.48 },
      { sprite: 'Tree1', x: 2840, y: 1380, scale: 1.55 },
      { sprite: 'Fruit_tree1', x: 760, y: 1930, scale: 1.45 },
      { sprite: 'Tree3', x: 2480, y: 1930, scale: 1.6 },
    ],
    bushes: [
      { bushIdx: 3, x: 540, y: 980, scale: 2.2 },
      { bushIdx: 2, x: 1120, y: 1280, scale: 2.2 },
      { bushIdx: 5, x: 1940, y: 960, scale: 2.2 },
      { bushIdx: 3, x: 2660, y: 1260, scale: 2.2 },
    ],
    props: [
      { id: `${chestId}_lantern`, kind: 'pier_lantern', x: 1435, y: 1055, label: 'Baliza Voltio' },
      { id: `${chestId}_camp`, kind: 'campfire', x: 2540, y: 1185, label: 'Base Eléctrica' },
      { id: `${chestId}_sign`, kind: 'signpost', x: 640, y: 1045, label: 'Sector Dinámico' },
    ],
  };
}

function makeGhostLayout(
  chestId: string,
  _chestLabel: string,
  stageVariant: 1 | 2 = 1
): ReturnType<typeof makeMeadowLayout> {
  const isStage2 = stageVariant === 2;
  const crookedTrail = isStage2
    ? [
        { x: 740, y: 640 },
        { x: 1220, y: 720 },
        { x: 1620, y: 580 },
        { x: 2360, y: 660 },
        { x: 2140, y: 1120 },
        { x: 2540, y: 1580 },
        { x: 1680, y: 1620 },
        { x: 960, y: 1460 },
        { x: 740, y: 1580 },
        { x: 860, y: 1080 },
        { x: 740, y: 640 },
      ]
    : [
        { x: 740, y: 1580 },
        { x: 640, y: 1060 },
        { x: 820, y: 640 },
        { x: 1520, y: 820 },
        { x: 2320, y: 620 },
        { x: 2560, y: 1120 },
        { x: 2340, y: 1580 },
        { x: 1600, y: 1460 },
        { x: 740, y: 1580 },
      ];

  const cryptFork = [
    { x: 1520, y: 820 },
    { x: 1600, y: 1460 },
  ];

  return {
    worldWidth: 3200,
    worldHeight: 2240,
    spawnX: 740,
    spawnY: isStage2 ? 640 : 1580,
    groundColor: isStage2 ? '#2c2742' : '#36324d',
    groundAccent: isStage2 ? '#6d5c94' : '#584f7a',
    waterColor: isStage2 ? '#312e81' : '#4338ca',
    borderStyle: 'moss',
    patrolPoints: isStage2
      ? [
          { x: 740, y: 640 },
          { x: 1620, y: 580 },
          { x: 2360, y: 660 },
          { x: 2540, y: 1580 },
          { x: 740, y: 1580 },
        ]
      : [
          { x: 740, y: 1580 },
          { x: 820, y: 640 },
          { x: 2320, y: 620 },
          { x: 2340, y: 1580 },
          { x: 1600, y: 1460 },
        ],
    spawnClusters: [
      { x: 560, y: 580 },
      { x: 1600, y: 440 },
      { x: 2660, y: 580 },
      { x: 1220, y: 1360 },
      { x: 2520, y: 1580 },
    ],
    // Haunted woodland / crypt ruins: dry mist clearings, zero artificial river
    rivers: [],
    walkableShallows: [
      { x: 1020, y: 310, w: 320, h: 190, kind: 'thicket', shape: 'organic' },
      { x: 1840, y: 310, w: 320, h: 190, kind: 'thicket', shape: 'organic' },
      { x: 1040, y: 1760, w: 340, h: 190, kind: 'thicket', shape: 'organic' },
      { x: 1840, y: 1760, w: 340, h: 190, kind: 'thicket', shape: 'organic' },
    ],
    groundPatches: [
      { biomeRow: 4, kind: 'dirt', x: 560, y: 480, scale: 3.7 },
      { biomeRow: 4, kind: 'dirt', x: 1600, y: 460, scale: 3.7 },
      { biomeRow: 4, kind: 'grass', x: 1140, y: 1640, scale: 3.8 },
      { biomeRow: 4, kind: 'dirt', x: 2520, y: 1600, scale: 3.7 },
    ],
    stamps: isStage2
      ? [
          { kind: 'obsidian_spire', x: 440, y: 430, scale: 0.62 },
          { kind: 'moss_monolith', x: 1200, y: 420, scale: 0.62 },
          { kind: 'obsidian_spire', x: 1980, y: 430, scale: 0.62 },
          { kind: 'moss_monolith', x: 2760, y: 440, scale: 0.62 },
          { kind: 'tall_thicket', x: 1210, y: 1855, scale: 0.76, walkable: true },
          { kind: 'cliff_moss', x: 380, y: 1840, scale: 0.56 },
          { kind: 'cliff_moss', x: 2760, y: 1900, scale: 0.56 },
        ]
      : [
          { kind: 'moss_monolith', x: 440, y: 440, scale: 0.6 },
          { kind: 'obsidian_spire', x: 1200, y: 420, scale: 0.62 },
          { kind: 'moss_monolith', x: 1960, y: 440, scale: 0.62 },
          { kind: 'obsidian_spire', x: 2760, y: 440, scale: 0.62 },
          { kind: 'tall_thicket', x: 1210, y: 1855, scale: 0.76, walkable: true },
          { kind: 'tall_thicket', x: 2010, y: 1855, scale: 0.74, walkable: true },
          { kind: 'cliff_moss', x: 380, y: 1840, scale: 0.56 },
          { kind: 'cliff_moss', x: 2760, y: 1900, scale: 0.56 },
        ],
    roads: [
      { style: 'road4', variant: 'ground', kind: 'trail', x: crookedTrail[0].x, y: crookedTrail[0].y, points: crookedTrail, width: 60 },
      { style: 'road4', variant: 'ground', kind: 'trail', x: cryptFork[0].x, y: cryptFork[0].y, points: cryptFork, width: 54 },
      { style: 'road4', variant: 'ground', kind: 'plaza', x: 740, y: isStage2 ? 640 : 1580 },
    ],
    bridges: [],
    trees: [
      { sprite: 'Broken_tree1', x: 300, y: 380, scale: 1.55 },
      { sprite: 'Burned_tree2', x: 1020, y: 840, scale: 1.65 },
      { sprite: 'Moss_tree2', x: 1320, y: 1080, scale: 1.65 },
      { sprite: 'Broken_tree4', x: 2860, y: 420, scale: 1.55 },
      { sprite: 'Moss_tree1', x: 390, y: 1380, scale: 1.55 },
      { sprite: 'Broken_tree1', x: 1020, y: 1920, scale: 1.55 },
      { sprite: 'Burned_tree3', x: 2840, y: 1400, scale: 1.65 },
      { sprite: 'Moss_tree2', x: 2140, y: 1920, scale: 1.7 },
      { sprite: 'Burned_tree1', x: 1840, y: 1060, scale: 1.55 },
      { sprite: 'Broken_tree4', x: 860, y: 390, scale: 1.52 },
      { sprite: 'Moss_tree3', x: 2860, y: 920, scale: 1.58 },
      { sprite: 'Burned_tree2', x: 460, y: 1760, scale: 1.55 },
      { sprite: 'Moss_tree1', x: 1620, y: 1860, scale: 1.55 },
      { sprite: 'Broken_tree1', x: 2740, y: 1910, scale: 1.55 },
    ],
    bushes: [
      { bushIdx: 10, x: 520, y: 860, scale: 2.2 },
      { bushIdx: 10, x: 1380, y: 540, scale: 2.2 },
      { bushIdx: 4, x: 2660, y: 860, scale: 2.2 },
      { bushIdx: 10, x: 560, y: 1680, scale: 2.2 },
      { bushIdx: 10, x: 1860, y: 1400, scale: 2.2 },
    ],
    props: [
      { id: `${chestId}_lantern1`, kind: 'pier_lantern', x: 640, y: 1495, label: 'Farol Espectral' },
      { id: `${chestId}_lantern2`, kind: 'pier_lantern', x: 2445, y: 575, label: 'Vela Umbría' },
      { id: `${chestId}_camp`, kind: 'campfire', x: 1600, y: 1380, label: 'Altar Sombrío' },
    ],
  };
}

function makePsychicLayout(
  chestId: string,
  _chestLabel: string,
  stageVariant: 1 | 2 = 1
): ReturnType<typeof makeMeadowLayout> {
  const isStage2 = stageVariant === 2;
  const crescentTrail = isStage2
    ? [
        { x: 680, y: 1120 },
        { x: 600, y: 560 },
        { x: 1380, y: 660 },
        { x: 1760, y: 1120 },
        { x: 2420, y: 560 },
        { x: 2620, y: 1120 },
        { x: 2380, y: 1660 },
        { x: 1520, y: 1540 },
        { x: 740, y: 1660 },
        { x: 680, y: 1120 },
      ]
    : [
        { x: 680, y: 1120 },
        { x: 960, y: 780 },
        { x: 600, y: 560 },
        { x: 1560, y: 640 },
        { x: 2420, y: 560 },
        { x: 2220, y: 1120 },
        { x: 2460, y: 1660 },
        { x: 1640, y: 1580 },
        { x: 740, y: 1660 },
      ];

  const innerArc = [
    { x: 960, y: 780 },
    { x: 1580, y: 1120 },
    { x: 1640, y: 1580 },
  ];

  return {
    worldWidth: 3200,
    worldHeight: 2240,
    spawnX: 680,
    spawnY: 1120,
    groundColor: isStage2 ? '#463869' : '#56477c',
    groundAccent: isStage2 ? '#c084fc' : '#a78bfa',
    waterColor: isStage2 ? '#6b21a8' : '#7e22ce',
    borderStyle: 'moss',
    patrolPoints: isStage2
      ? [
          { x: 680, y: 1120 },
          { x: 600, y: 560 },
          { x: 2420, y: 560 },
          { x: 2380, y: 1660 },
          { x: 740, y: 1660 },
        ]
      : [
          { x: 680, y: 1120 },
          { x: 2420, y: 560 },
          { x: 2220, y: 1120 },
          { x: 2460, y: 1660 },
          { x: 740, y: 1660 },
        ],
    spawnClusters: [
      { x: 520, y: 520 },
      { x: 1080, y: 1420 },
      { x: 2140, y: 660 },
      { x: 2740, y: 1060 },
      { x: 2140, y: 1800 },
    ],
    // Astral sanctuary: no dividing river; serene natural mystic ponds & crescent trails
    rivers: [],
    walkableShallows: [
      { x: 310, y: 310, w: 660, h: 400, kind: 'water', shape: 'organic' },
      { x: 940, y: 1410, w: 450, h: 430, kind: 'water', shape: 'organic' },
      { x: 1960, y: 1410, w: 780, h: 450, kind: 'water', shape: 'organic' },
    ],
    groundPatches: [
      { biomeRow: 2, kind: 'grass', x: 540, y: 500, scale: 3.7 },
      { biomeRow: 2, kind: 'dirt', x: 1080, y: 1600, scale: 3.7 },
      { biomeRow: 2, kind: 'grass', x: 2140, y: 520, scale: 3.7 },
      { biomeRow: 2, kind: 'dirt', x: 2400, y: 1620, scale: 3.7 },
    ],
    stamps: isStage2
      ? [
          { kind: 'obsidian_spire', x: 440, y: 450, scale: 0.6 },
          { kind: 'moss_monolith', x: 1220, y: 440, scale: 0.6 },
          { kind: 'obsidian_spire', x: 1120, y: 1800, scale: 0.6 },
          { kind: 'moss_monolith', x: 2480, y: 920, scale: 0.62 },
          { kind: 'obsidian_spire', x: 1960, y: 460, scale: 0.6 },
          { kind: 'river_rocks', x: 440, y: 1760, scale: 0.58 },
          { kind: 'river_rocks', x: 2760, y: 520, scale: 0.58 },
          { kind: 'cliff_moss', x: 460, y: 310, scale: 0.54 },
          { kind: 'cliff_moss', x: 2740, y: 1910, scale: 0.54 },
        ]
      : [
          { kind: 'obsidian_spire', x: 440, y: 450, scale: 0.6 },
          { kind: 'moss_monolith', x: 1200, y: 440, scale: 0.6 },
          { kind: 'lily_shallows', x: 640, y: 540, scale: 0.74, walkable: true },
          { kind: 'moss_monolith', x: 2480, y: 920, scale: 0.6 },
          { kind: 'obsidian_spire', x: 1960, y: 460, scale: 0.6 },
          { kind: 'lily_shallows', x: 2180, y: 1620, scale: 0.76, walkable: true },
          { kind: 'lily_shallows', x: 2600, y: 1660, scale: 0.72, walkable: true },
          { kind: 'river_rocks', x: 440, y: 1760, scale: 0.58 },
          { kind: 'river_rocks', x: 2760, y: 520, scale: 0.58 },
          { kind: 'cliff_moss', x: 460, y: 310, scale: 0.54 },
          { kind: 'cliff_moss', x: 2740, y: 1910, scale: 0.54 },
        ],
    roads: [
      { style: 'road3', variant: 'ground', kind: 'trail', x: crescentTrail[0].x, y: crescentTrail[0].y, points: crescentTrail, width: 60 },
      { style: 'road3', variant: 'ground', kind: 'trail', x: innerArc[0].x, y: innerArc[0].y, points: innerArc, width: 54 },
      { style: 'road3', variant: 'ground', kind: 'plaza', x: 680, y: 1120 },
      { style: 'road3', variant: 'ground', kind: 'plaza', x: 1580, y: 1120 },
    ],
    bridges: [],
    trees: [
      { sprite: 'Flower_tree2', x: 290, y: 410, scale: 1.5 },
      { sprite: 'Flower_tree3', x: 1140, y: 920, scale: 1.5 },
      { sprite: 'Flower_tree1', x: 380, y: 1420, scale: 1.55 },
      { sprite: 'Flower_tree2', x: 1320, y: 1920, scale: 1.55 },
      { sprite: 'Flower_tree3', x: 1840, y: 370, scale: 1.55 },
      { sprite: 'Flower_tree1', x: 2860, y: 880, scale: 1.6 },
      { sprite: 'Flower_tree2', x: 1860, y: 1920, scale: 1.55 },
      { sprite: 'Flower_tree3', x: 2820, y: 1760, scale: 1.6 },
      { sprite: 'Flower_tree1', x: 960, y: 1220, scale: 1.48 },
      { sprite: 'Flower_tree2', x: 1960, y: 1020, scale: 1.5 },
      { sprite: 'Flower_tree3', x: 760, y: 1930, scale: 1.5 },
      { sprite: 'Flower_tree1', x: 2480, y: 380, scale: 1.52 },
    ],
    bushes: [
      { bushIdx: 3, x: 540, y: 980, scale: 2.2 },
      { bushIdx: 3, x: 1100, y: 1280, scale: 2.2 },
      { bushIdx: 3, x: 1940, y: 960, scale: 2.2 },
      { bushIdx: 3, x: 2660, y: 1260, scale: 2.2 },
    ],
    props: [
      { id: `${chestId}_lantern1`, kind: 'pier_lantern', x: 830, y: 1045, label: 'Oráculo Astral' },
      { id: `${chestId}_lantern2`, kind: 'pier_lantern', x: 1480, y: 1055, label: 'Nexo Estelar' },
      { id: `${chestId}_camp`, kind: 'campfire', x: 2540, y: 1185, label: 'Altar Psíquico' },
    ],
  };
}

// 1 Compact Safe Hub + 15 Curated Kanto Zones (Nv 1-100) + 8 Curated Johto Zones (Nv 120-210, unlocked at Nv 120) + Cumbre Plateada (Legendarios)
export const HUNT_ZONES: HuntZoneDef[] = [
  {
    id: 'villa_brisa',
    order: 0,
    name: 'VILLA BRISA · NAVIDAD INVERNAL',
    subtitle: 'Ciudad segura: Centro de Curación, Tienda y Plaza de Navidad',
    region: 'Kanto',
    biome: 'village',
    borderStyle: 'ice',
    isSafeHub: true,
    minLevel: 1,
    maxLevel: 5,
    tierLabel: 'Navidad · Segura',
    worldWidth: 1760,
    worldHeight: 1280,
    spawnX: 880,
    spawnY: 645,
    groundColor: '#d9ecf8',
    groundAccent: '#f0f9ff',
    waterColor: '#2d7a9c',
    featuredSlug: 'pikachu',
    // Gentle organic meandering winter river (center passes smoothly under stone_v bridge at x=880, y=968)
    rivers: [
      {
        waterFile: 'water8',
        x: 0,
        y: 896,
        w: 1760,
        h: 136,
        kind: 'water',
        curveAmp: 22,
        curveFreq: 2.0,
        curvePhase: 0,
      },
    ],
    groundPatches: [
      { biomeRow: 2, kind: 'dirt', x: 320, y: 310, scale: 2.7 },
      { biomeRow: 2, kind: 'dirt', x: 1420, y: 310, scale: 2.7 },
      { biomeRow: 2, kind: 'dirt', x: 380, y: 1150, scale: 2.6 },
      { biomeRow: 2, kind: 'dirt', x: 1380, y: 1150, scale: 2.6 },
    ],
    stamps: [
      { kind: 'glacier_ridge', x: 155, y: 908, scale: 0.44 },
      { kind: 'glacier_ridge', x: 1605, y: 908, scale: 0.44 },
    ],
    roads: [
      // Central North-South avenue over the stone bridge into the southern snow park
      {
        style: 'road1',
        variant: 'grass',
        kind: 'trail',
        x: 880,
        y: 465,
        points: [
          { x: 880, y: 465 },
          { x: 880, y: 645 },
          { x: 880, y: 968 },
          { x: 880, y: 1215 },
        ],
        width: 58,
      },
      // Winding East-West village promenade connecting houses, plaza, shop & benches
      {
        style: 'road1',
        variant: 'grass',
        kind: 'trail',
        x: 185,
        y: 645,
        points: [
          { x: 185, y: 500 },
          { x: 185, y: 645 },
          { x: 410, y: 655 },
          { x: 675, y: 635 },
          { x: 880, y: 645 },
          { x: 1170, y: 638 },
          { x: 1350, y: 648 },
          { x: 1560, y: 640 },
          { x: 1560, y: 510 },
        ],
        width: 56,
      },
      // Winding paths to church, Santa plaza, well & southern park benches
      {
        style: 'road2',
        variant: 'grass',
        kind: 'trail',
        x: 465,
        y: 405,
        points: [
          { x: 465, y: 405 },
          { x: 465, y: 560 },
          { x: 410, y: 655 },
          { x: 410, y: 785 },
        ],
        width: 48,
      },
      {
        style: 'road2',
        variant: 'grass',
        kind: 'trail',
        x: 1170,
        y: 395,
        points: [
          { x: 1170, y: 395 },
          { x: 1170, y: 638 },
          { x: 1350, y: 648 },
          { x: 1350, y: 785 },
        ],
        width: 48,
      },
      {
        style: 'road1',
        variant: 'grass',
        kind: 'trail',
        x: 675,
        y: 555,
        points: [
          { x: 675, y: 555 },
          { x: 675, y: 635 },
        ],
        width: 48,
      },
      {
        style: 'road1',
        variant: 'grass',
        kind: 'trail',
        x: 520,
        y: 1135,
        points: [
          { x: 520, y: 1135 },
          { x: 880, y: 1150 },
          { x: 1240, y: 1135 },
        ],
        width: 46,
      },
      { style: 'road3', variant: 'grass', kind: 'plaza', x: 880, y: 500 },
      { style: 'road1', variant: 'grass', kind: 'cross', x: 880, y: 645 },
      { style: 'road3', variant: 'grass', kind: 'plaza', x: 675, y: 555 },
      { style: 'road2', variant: 'grass', kind: 'plaza', x: 1320, y: 645 },
      { style: 'road1', variant: 'grass', kind: 'plaza', x: 350, y: 645 },
      { style: 'road2', variant: 'grass', kind: 'plaza', x: 410, y: 785 },
      { style: 'road2', variant: 'grass', kind: 'plaza', x: 1350, y: 785 },
    ],
    bridges: [{ kind: 'stone_v', x: 880, y: 968, scale: 1.95 }],
    trees: [
      { sprite: 'Snow_christmass_tree2', x: 635, y: 425, scale: 1.65 },
      { sprite: 'Snow_christmass_tree1', x: 742, y: 432, scale: 1.58 },
      { sprite: 'Snow_christmass_tree1', x: 1020, y: 390, scale: 1.35 },
      { sprite: 'Snow_tree1', x: 95, y: 365, scale: 1.35 },
      { sprite: 'Snow_tree2', x: 270, y: 245, scale: 1.4 },
      { sprite: 'Snow_tree3', x: 590, y: 235, scale: 1.45 },
      { sprite: 'Snow_tree1', x: 1180, y: 230, scale: 1.4 },
      { sprite: 'Snow_christmass_tree3', x: 1470, y: 255, scale: 1.48 },
      { sprite: 'Snow_christmass_tree3', x: 120, y: 785, scale: 1.45 },
      { sprite: 'Snow_tree1', x: 65, y: 590, scale: 1.42 },
      { sprite: 'Snow_tree2', x: 590, y: 800, scale: 1.55 },
      { sprite: 'Snow_christmass_tree1', x: 1125, y: 790, scale: 1.45 },
      { sprite: 'Snow_tree3', x: 1650, y: 410, scale: 1.38 },
      { sprite: 'Snow_tree2', x: 1685, y: 620, scale: 1.44 },
      { sprite: 'Snow_christmass_tree1', x: 1418, y: 632, scale: 1.38 },
      { sprite: 'Snow_christmass_tree2', x: 1635, y: 785, scale: 1.48 },
      { sprite: 'Snow_tree2', x: 245, y: 830, scale: 1.38 },
      { sprite: 'Snow_tree3', x: 1520, y: 830, scale: 1.4 },
      { sprite: 'Snow_tree1', x: 135, y: 1170, scale: 1.42 },
      { sprite: 'Snow_tree1', x: 315, y: 1170, scale: 1.4 },
      { sprite: 'Snow_christmass_tree3', x: 560, y: 1180, scale: 1.45 },
      { sprite: 'Snow_christmass_tree1', x: 1200, y: 1180, scale: 1.45 },
      { sprite: 'Snow_tree2', x: 1455, y: 1170, scale: 1.4 },
      { sprite: 'Snow_tree3', x: 1635, y: 1180, scale: 1.44 },
    ],
    bushes: [
      { bushIdx: 0, x: 295, y: 520, scale: 1.9 },
      { bushIdx: 0, x: 1020, y: 520, scale: 1.95 },
      { bushIdx: 0, x: 705, y: 825, scale: 2.0 },
      { bushIdx: 0, x: 1055, y: 825, scale: 2.0 },
      { bushIdx: 0, x: 280, y: 790, scale: 1.85 },
      { bushIdx: 0, x: 1485, y: 790, scale: 1.85 },
    ],
    props: [
      { id: 'villa_house_wood', kind: 'house_wood', x: 185, y: 500, label: 'Casa de Madera' },
      { id: 'villa_church', kind: 'church', x: 465, y: 405, label: 'Iglesia de Villa Brisa' },
      { id: 'healing_center', kind: 'sanctuary', x: 880, y: 425, label: 'Centro de Curación', action: 'heal' },
      { id: 'nurse_npc', kind: 'healer_npc', x: 880, y: 472, label: 'NPC HEAL - Villa Brisa', action: 'heal' },
      { id: 'santa_sleigh_prop', kind: 'christmas_sleigh', x: 495, y: 552, action: 'santa_event' },
      { id: 'santa_reindeer_left', kind: 'reindeer_pokemon', x: 598, y: 582 },
      { id: 'santa_claus_npc', kind: 'santa_claus', x: 660, y: 576, label: 'Santa Claus · Evento Navidad', action: 'santa_event' },
      { id: 'santa_reindeer_right', kind: 'reindeer_pokemon', x: 722, y: 582 },
      { id: 'villa_house_brick', kind: 'house_brick', x: 1170, y: 395, label: 'Residencia Brisa' },
      { id: 'market_stall', kind: 'stall', x: 1320, y: 545, label: 'Tienda Pokémon', action: 'shop' },
      { id: 'shop_npc', kind: 'shop_npc', x: 1320, y: 615, label: 'Vendedor · Abrir Tienda', action: 'shop' },
      { id: 'villa_house_cottage', kind: 'house_cottage', x: 1560, y: 510, label: 'Cabaña del Este' },
      { id: 'town_well', kind: 'well', x: 350, y: 608 },
      { id: 'professions_npc', kind: 'professions_npc', x: 410, y: 615, label: 'Maestro de Profesiones', action: 'professions' },
      { id: 'holiday_bench_west', kind: 'bench', x: 378, y: 785, label: 'Banca Navideña', action: 'sit_bench' },
      { id: 'mini_bonfire_west', kind: 'mini_bonfire', x: 462, y: 794 },
      { id: 'holiday_bench_east', kind: 'bench', x: 1382, y: 785, label: 'Banca Navideña', action: 'sit_bench' },
      { id: 'mini_bonfire_east', kind: 'mini_bonfire', x: 1298, y: 794 },
      { id: 'lamp_w1', kind: 'street_lamp', x: 265, y: 608 },
      { id: 'lamp_w2', kind: 'street_lamp', x: 545, y: 682 },
      { id: 'lamp_c1', kind: 'street_lamp', x: 805, y: 608 },
      { id: 'lamp_c2', kind: 'street_lamp', x: 955, y: 608 },
      { id: 'lamp_e1', kind: 'street_lamp', x: 1120, y: 682 },
      { id: 'lamp_e2', kind: 'street_lamp', x: 1455, y: 608 },
      { id: 'lamp_br1', kind: 'street_lamp', x: 825, y: 865 },
      { id: 'lamp_br2', kind: 'street_lamp', x: 935, y: 865 },
      { id: 'lamp_s1', kind: 'street_lamp', x: 825, y: 1085 },
      { id: 'lamp_s2', kind: 'street_lamp', x: 935, y: 1085 },
      { id: 'sign_south', kind: 'signpost', x: 955, y: 725, label: 'Usa el Atlas (Cazar) para viajar' },
      { id: 'pier_lantern_1', kind: 'pier_lantern', x: 780, y: 1140 },
    ],
  },

  // --- KANTO (GEN 1 · Nv 1–100 · Separados estrictamente por etapa, tipo y nivel) ---
  {
    id: 'kanto_pradera_1',
    order: 1,
    name: 'PRADERA INICIAL · KANTO 1',
    subtitle: '3 Planta + 3 Bicho · Pokémon pequeños Etapa 1 (Nv. 1–8)',
    region: 'Kanto',
    biome: 'meadow',
    stageLabel: 'Etapa 1 · Pequeños',
    zoneTypes: ['PLANTA', 'BICHO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_pradera_1,
    minLevel: 1,
    maxLevel: 8,
    tierLabel: 'K1 · Nv 1–8',
    featuredSlug: 'bulbasaur',
    ...makeMeadowLayout('k_pradera_chest', 'Cofre Pradera'),
  },
  {
    id: 'kanto_sendero_1',
    order: 2,
    name: 'LLANURA BRISA · KANTO 2',
    subtitle: 'Normal, Hada y Volador · Pokémon pequeños Etapa 1 (Nv. 7–16)',
    region: 'Kanto',
    biome: 'meadow',
    stageLabel: 'Etapa 1 · Pequeños',
    zoneTypes: ['NORMAL', 'HADA', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_sendero_1,
    minLevel: 7,
    maxLevel: 16,
    tierLabel: 'K2 · Nv 7–16',
    featuredSlug: 'eevee',
    ...makeMeadowLayout('k_sendero_chest', 'Cofre Llanura'),
  },
  {
    id: 'kanto_laguna_1',
    order: 3,
    name: 'RÍO CLARO · KANTO 3',
    subtitle: 'Agua · Pokémon pequeños Etapa 1 en ríos caminables (Nv. 18–32)',
    region: 'Kanto',
    biome: 'water',
    stageLabel: 'Etapa 1 · Pequeños',
    zoneTypes: ['AGUA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_laguna_1,
    minLevel: 18,
    maxLevel: 32,
    tierLabel: 'K3 · Nv 18–32',
    featuredSlug: 'squirtle',
    ...makeWaterLayout('k_laguna1_chest', 'Cofre Río Claro'),
  },
  {
    id: 'kanto_gruta_1',
    order: 4,
    name: 'GRUTA MAGMA I · KANTO 4',
    subtitle: 'Fuego puro · Charmander, Vulpix y Growlithe Etapa 1 (Nv. 24–38)',
    region: 'Kanto',
    biome: 'volcanic',
    stageLabel: 'Etapa 1 · Fuego',
    zoneTypes: ['FUEGO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_gruta_1,
    minLevel: 24,
    maxLevel: 38,
    tierLabel: 'K4 · Nv 24–38',
    featuredSlug: 'charmander',
    ...makeVolcanicLayout('k_gruta1_chest', 'Cofre Gruta I'),
  },
  {
    id: 'kanto_desfiladero_1',
    order: 5,
    name: 'DESFILADERO ROCA I · KANTO 5',
    subtitle: 'Roca, Tierra y Lucha · Geodude, Diglett, Cubone y Machop (Nv. 26–40)',
    region: 'Kanto',
    biome: 'autumn',
    stageLabel: 'Etapa 1 · Roca/Tierra',
    zoneTypes: ['ROCA', 'TIERRA', 'LUCHA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_desfiladero_1,
    minLevel: 26,
    maxLevel: 40,
    tierLabel: 'K5 · Nv 26–40',
    featuredSlug: 'geodude',
    ...makeAutumnLayout('k_desfiladero1_chest', 'Cofre Desfiladero I'),
  },
  {
    id: 'kanto_subestacion_1',
    order: 6,
    name: 'SUBESTACIÓN VOLTIO I · KANTO 6',
    subtitle: 'Zona Eléctrica I · Pikachu, Magnemite y Voltorb Etapa 1 (Nv. 28–42)',
    region: 'Kanto',
    biome: 'electric',
    stageLabel: 'Etapa 1 · Eléctrico',
    zoneTypes: ['ELÉCTRICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_subestacion_1,
    minLevel: 28,
    maxLevel: 42,
    tierLabel: 'K6 · Nv 28–42',
    featuredSlug: 'pikachu',
    ...makeElectricLayout('k_elec1_chest', 'Cofre Subestación', 1),
  },
  {
    id: 'kanto_cripta_espectral_1',
    order: 7,
    name: 'CRIPTA BRUMA I · KANTO 7',
    subtitle: 'Fantasma y Veneno I · Gastly, Zubat, Ekans, Koffing y Grimer (Nv. 32–44)',
    region: 'Kanto',
    biome: 'ghost',
    stageLabel: 'Etapa 1 · Espectral',
    zoneTypes: ['FANTASMA', 'VENENO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_cripta_espectral_1,
    minLevel: 32,
    maxLevel: 44,
    tierLabel: 'K7 · Nv 32–44',
    featuredSlug: 'gastly',
    ...makeGhostLayout('k_ghost1_chest', 'Cofre Cripta I', 1),
  },
  {
    id: 'kanto_jardin_psiquico_1',
    order: 8,
    name: 'JARDÍN PSÍQUICO I · KANTO 8',
    subtitle: 'Psíquico y Hada I · Abra, Drowzee, Slowpoke, Exeggcute y Clefairy (Nv. 36–50)',
    region: 'Kanto',
    biome: 'psychic',
    stageLabel: 'Etapa 1 · Psíquico',
    zoneTypes: ['PSÍQUICO', 'HADA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_jardin_psiquico_1,
    minLevel: 36,
    maxLevel: 50,
    tierLabel: 'K8 · Nv 36–50',
    featuredSlug: 'abra',
    ...makePsychicLayout('k_psychic1_chest', 'Cofre Jardín Astral', 1),
  },
  {
    id: 'kanto_bosque_2',
    order: 9,
    name: 'BOSQUE ESPESURA · KANTO 9',
    subtitle: 'Planta y Veneno · Evoluciones Medianas (Nv. 42–56)',
    region: 'Kanto',
    biome: 'autumn',
    stageLabel: 'Etapa 2 · Medianos',
    zoneTypes: ['PLANTA', 'VENENO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_bosque_2,
    minLevel: 42,
    maxLevel: 56,
    tierLabel: 'K9 · Nv 42–56',
    featuredSlug: 'ivysaur',
    ...makeAutumnLayout('k_bosque2_chest', 'Cofre Espesura'),
  },
  {
    id: 'kanto_arrecife_2',
    order: 10,
    name: 'LAGUNA PROFUNDA · KANTO 10',
    subtitle: 'Agua · Evoluciones Medianas de Kanto (Nv. 48–62)',
    region: 'Kanto',
    biome: 'water',
    stageLabel: 'Etapa 2 · Medianos',
    zoneTypes: ['AGUA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_arrecife_2,
    minLevel: 48,
    maxLevel: 62,
    tierLabel: 'K10 · Nv 48–62',
    featuredSlug: 'wartortle',
    ...makeWaterLayout('k_arrecife2_chest', 'Cofre Laguna'),
  },
  {
    id: 'kanto_caverna_2',
    order: 11,
    name: 'CAVERNA ÍGNEA II · KANTO 11',
    subtitle: 'Fuego II · Charmeleon, Ponyta, Ninetales y Magmar (Nv. 52–66)',
    region: 'Kanto',
    biome: 'volcanic',
    stageLabel: 'Etapa 2 · Fuego',
    zoneTypes: ['FUEGO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_caverna_2,
    minLevel: 52,
    maxLevel: 66,
    tierLabel: 'K11 · Nv 52–66',
    featuredSlug: 'charmeleon',
    ...makeVolcanicLayout('k_caverna2_chest', 'Cofre Magma II'),
  },
  {
    id: 'kanto_cantera_2',
    order: 12,
    name: 'CANTERA SÍSMICA II · KANTO 12',
    subtitle: 'Roca, Tierra y Lucha · Onix, Graveler, Rhyhorn, Marowak y Machoke (Nv. 58–74)',
    region: 'Kanto',
    biome: 'autumn',
    stageLabel: 'Etapa 2 · Roca/Tierra',
    zoneTypes: ['ROCA', 'TIERRA', 'LUCHA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_cantera_2,
    minLevel: 58,
    maxLevel: 74,
    tierLabel: 'K12 · Nv 58–74',
    featuredSlug: 'onix',
    ...makeAutumnLayout('k_cantera2_chest', 'Cofre Cantera II'),
  },
  {
    id: 'kanto_helada_1',
    order: 13,
    name: 'MAZMORRA HELADA I · KANTO 13',
    subtitle: 'Hielo, Agua y Dragón · Seel, Shellder, Dratini y Jynx (Nv. 60–74)',
    region: 'Kanto',
    biome: 'ice',
    stageLabel: 'Etapa 2 · Medianos',
    zoneTypes: ['HIELO', 'AGUA', 'DRAGÓN'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_helada_1,
    minLevel: 60,
    maxLevel: 74,
    tierLabel: 'K13 · Nv 60–74',
    featuredSlug: 'jynx',
    ...makeIceLayout('k_helada1_chest', 'Cofre Helado I'),
  },
  {
    id: 'kanto_central_electrica',
    order: 14,
    name: 'CENTRAL VOLTIO II · KANTO 14',
    subtitle: 'Zona Eléctrica II · Magneton, Raichu, Electabuzz y Jolteon (Nv. 64–78)',
    region: 'Kanto',
    biome: 'electric',
    stageLabel: 'Etapa 2 · Eléctrico',
    zoneTypes: ['ELÉCTRICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_central_electrica,
    minLevel: 64,
    maxLevel: 78,
    tierLabel: 'K14 · Nv 64–78',
    featuredSlug: 'raichu',
    ...makeElectricLayout('k_electric_chest', 'Cofre Central Voltio', 2),
  },
  {
    id: 'kanto_torre_espectral',
    order: 15,
    name: 'BOSQUE ESPECTRAL II · KANTO 15',
    subtitle: 'Fantasma y Veneno II · Haunter, Gengar, Golbat y Weezing (Nv. 68–82)',
    region: 'Kanto',
    biome: 'ghost',
    stageLabel: 'Etapa 2 · Espectral',
    zoneTypes: ['FANTASMA', 'VENENO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_torre_espectral,
    minLevel: 68,
    maxLevel: 82,
    tierLabel: 'K15 · Nv 68–82',
    featuredSlug: 'gengar',
    ...makeGhostLayout('k_ghost_chest', 'Cofre Espectral II', 2),
  },
  {
    id: 'kanto_santuario_psiquico',
    order: 16,
    name: 'SANTUARIO MÍSTICO II · KANTO 16',
    subtitle: 'Zona Psíquica II · Kadabra, Alakazam, Hypno, Slowbro y Exeggutor (Nv. 72–86)',
    region: 'Kanto',
    biome: 'psychic',
    stageLabel: 'Etapa 2 · Psíquico',
    zoneTypes: ['PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_santuario_psiquico,
    minLevel: 72,
    maxLevel: 86,
    tierLabel: 'K16 · Nv 72–86',
    featuredSlug: 'alakazam',
    ...makePsychicLayout('k_psychic_chest', 'Cofre Santuario II', 2),
  },
  {
    id: 'kanto_selva_3',
    order: 17,
    name: 'SELVA ANCESTRAL · KANTO 17',
    subtitle: 'Planta y Bicho · Evoluciones Finales Grandes (Nv. 78–90)',
    region: 'Kanto',
    biome: 'autumn',
    stageLabel: 'Etapa 3 · Evoluciones',
    zoneTypes: ['PLANTA', 'BICHO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_selva_3,
    minLevel: 78,
    maxLevel: 90,
    tierLabel: 'K17 · Nv 78–90',
    featuredSlug: 'venusaur',
    ...makeAutumnLayout('k_selva3_chest', 'Cofre Ancestral'),
  },
  {
    id: 'kanto_oceano_3',
    order: 18,
    name: 'ABISMO TURQUESA · KANTO 18',
    subtitle: 'Agua Élite · Evoluciones Finales Grandes (Nv. 82–94)',
    region: 'Kanto',
    biome: 'water',
    stageLabel: 'Etapa 3 · Evoluciones',
    zoneTypes: ['AGUA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_oceano_3,
    minLevel: 82,
    maxLevel: 94,
    tierLabel: 'K18 · Nv 82–94',
    featuredSlug: 'blastoise',
    ...makeWaterLayout('k_oceano3_chest', 'Cofre Abismo'),
  },
  {
    id: 'kanto_caldera_3',
    order: 19,
    name: 'CALDERA VOLCÁNICA · KANTO 19',
    subtitle: 'Fuego Élite · Arcanine, Rapidash, Ninetales, Flareon y Magmar (Nv. 86–98)',
    region: 'Kanto',
    biome: 'volcanic',
    stageLabel: 'Etapa 3 · Fuego Élite',
    zoneTypes: ['FUEGO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_caldera_3,
    minLevel: 86,
    maxLevel: 98,
    tierLabel: 'K19 · Nv 86–98',
    featuredSlug: 'arcanine',
    ...makeVolcanicLayout('k_caldera3_chest', 'Cofre Caldera'),
  },
  {
    id: 'kanto_cumbre_3',
    order: 20,
    name: 'CUMBRE TITÁN · KANTO 20',
    subtitle: 'Roca, Tierra y Lucha Élite · Golem, Rhydon, Machamp, Kabutops y Omastar (Nv. 88–99)',
    region: 'Kanto',
    biome: 'autumn',
    stageLabel: 'Etapa 3 · Roca Élite',
    zoneTypes: ['ROCA', 'TIERRA', 'LUCHA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_cumbre_3,
    minLevel: 88,
    maxLevel: 99,
    tierLabel: 'K20 · Nv 88–99',
    featuredSlug: 'rhydon',
    ...makeAutumnLayout('k_cumbre3_chest', 'Cofre Cumbre'),
  },
  {
    id: 'kanto_glaciar_3',
    order: 21,
    name: 'CIUDADELA GLACIAL · KANTO 21',
    subtitle: 'Hielo y Dragón · Dewgong, Cloyster, Lapras y Dragonair (Nv. 92–100)',
    region: 'Kanto',
    biome: 'ice',
    stageLabel: 'Etapa 3 · Evoluciones',
    zoneTypes: ['HIELO', 'DRAGÓN'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_glaciar_3,
    minLevel: 92,
    maxLevel: 100,
    tierLabel: 'K21 · Nv 92–100',
    featuredSlug: 'lapras',
    ...makeIceLayout('k_glaciar3_chest', 'Cofre Ciudadela'),
  },
  {
    id: 'kanto_k22_meseta',
    order: 22,
    name: 'MESETA ÍNDIGO · KANTO 22',
    subtitle: 'Pradera Élite · Pidgeot, Charizard, Aerodactyl y Dragonite (Nv. 102–116)',
    region: 'Kanto',
    biome: 'meadow',
    stageLabel: 'Etapa 3 · Campeón Kanto',
    zoneTypes: ['FUEGO', 'ROCA', 'DRAGÓN', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.kanto_k22_meseta,
    minLevel: 102,
    maxLevel: 116,
    tierLabel: 'K22 · Nv 102–116',
    featuredSlug: 'charizard',
    ...makeMeadowLayout('k_k22_chest', 'Cofre Meseta K22'),
  },

  // --- JOHTO (GEN 2 · Nv 120–220 · Requiere Entrenador Nv. 120 · Organizado por etapa y clase) ---
  {
    id: 'johto_valle_1',
    order: 23,
    name: 'VALLE BROTE · JOHTO 1',
    subtitle: 'Desbloqueo Nv. 120 · Planta y Bicho Básicos (Nv. 120–132)',
    region: 'Johto',
    biome: 'meadow',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 1 · Planta/Bicho',
    zoneTypes: ['PLANTA', 'BICHO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_valle_1,
    minLevel: 120,
    maxLevel: 132,
    tierLabel: 'J1 · Nv 120–132',
    featuredSlug: 'chikorita',
    ...makeMeadowLayout('j_valle1_chest', 'Cofre Valle Johto'),
  },
  {
    id: 'johto_sendero_1',
    order: 24,
    name: 'SENDERO BRISA · JOHTO 2',
    subtitle: 'Desbloqueo Nv. 120 · Normal, Volador y Hada Básicos (Nv. 124–136)',
    region: 'Johto',
    biome: 'meadow',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 1 · Normal/Hada',
    zoneTypes: ['NORMAL', 'VOLADOR', 'HADA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_sendero_1,
    minLevel: 124,
    maxLevel: 136,
    tierLabel: 'J2 · Nv 124–136',
    featuredSlug: 'togepi',
    ...makeMeadowLayout('j_sendero1_chest', 'Cofre Sendero Johto'),
  },
  {
    id: 'johto_arroyo_1',
    order: 25,
    name: 'ARROYO AZUL · JOHTO 3',
    subtitle: 'Desbloqueo Nv. 120 · Agua y Eléctrico Básicos (Nv. 128–140)',
    region: 'Johto',
    biome: 'water',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 1 · Agua/Eléctrico',
    zoneTypes: ['AGUA', 'ELÉCTRICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_arroyo_1,
    minLevel: 128,
    maxLevel: 140,
    tierLabel: 'J3 · Nv 128–140',
    featuredSlug: 'totodile',
    ...makeWaterLayout('j_arroyo1_chest', 'Cofre Arroyo Johto'),
  },
  {
    id: 'johto_cueva_1',
    order: 26,
    name: 'CUEVA BRASA · JOHTO 4',
    subtitle: 'Desbloqueo Nv. 120 · Fuego y Siniestro Básicos (Nv. 132–144)',
    region: 'Johto',
    biome: 'volcanic',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 1 · Fuego',
    zoneTypes: ['FUEGO', 'SINIESTRO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_cueva_1,
    minLevel: 132,
    maxLevel: 144,
    tierLabel: 'J4 · Nv 132–144',
    featuredSlug: 'cyndaquil',
    ...makeVolcanicLayout('j_cueva1_chest', 'Cofre Brasa Johto'),
  },
  {
    id: 'johto_sierra_roca',
    order: 27,
    name: 'SIERRA ROCA · JOHTO 5',
    subtitle: 'Desbloqueo Nv. 120 · Roca, Tierra y Lucha Básicos (Nv. 136–148)',
    region: 'Johto',
    biome: 'autumn',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 1 · Roca/Tierra',
    zoneTypes: ['ROCA', 'TIERRA', 'LUCHA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_sierra_roca,
    minLevel: 136,
    maxLevel: 148,
    tierLabel: 'J5 · Nv 136–148',
    featuredSlug: 'larvitar',
    ...makeAutumnLayout('j_sierra1_chest', 'Cofre Sierra Johto'),
  },
  {
    id: 'johto_jardin_mistico_1',
    order: 28,
    name: 'JARDÍN MÍSTICO · JOHTO 6',
    subtitle: 'Desbloqueo Nv. 120 · Psíquico y Fantasma Básicos (Nv. 140–154)',
    region: 'Johto',
    biome: 'psychic',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 1 · Místico',
    zoneTypes: ['PSÍQUICO', 'FANTASMA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_jardin_mistico_1,
    minLevel: 140,
    maxLevel: 154,
    tierLabel: 'J6 · Nv 140–154',
    featuredSlug: 'misdreavus',
    ...makePsychicLayout('j_mistico1_chest', 'Cofre Místico Johto', 1),
  },
  {
    id: 'johto_bosque_2',
    order: 29,
    name: 'ARBOLEDA DORADA · JOHTO 7',
    subtitle: 'Desbloqueo Nv. 120 · Planta, Bicho y Normal Medianos (Nv. 150–164)',
    region: 'Johto',
    biome: 'autumn',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 2 · Medianos',
    zoneTypes: ['PLANTA', 'BICHO', 'NORMAL'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_bosque_2,
    minLevel: 150,
    maxLevel: 164,
    tierLabel: 'J7 · Nv 150–164',
    featuredSlug: 'bayleef',
    ...makeAutumnLayout('j_bosque2_chest', 'Cofre Dorado Johto'),
  },
  {
    id: 'johto_laguna_2',
    order: 30,
    name: 'ESTUARIO TURQUESA · JOHTO 8',
    subtitle: 'Desbloqueo Nv. 120 · Agua y Eléctrico Medianos (Nv. 156–170)',
    region: 'Johto',
    biome: 'water',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 2 · Medianos',
    zoneTypes: ['AGUA', 'ELÉCTRICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_laguna_2,
    minLevel: 156,
    maxLevel: 170,
    tierLabel: 'J8 · Nv 156–170',
    featuredSlug: 'croconaw',
    ...makeWaterLayout('j_laguna2_chest', 'Cofre Estuario Johto'),
  },
  {
    id: 'johto_volcan_2',
    order: 31,
    name: 'VOLCÁN JOHTO II · JOHTO 9',
    subtitle: 'Desbloqueo Nv. 120 · Fuego, Roca y Tierra Medianos (Nv. 162–176)',
    region: 'Johto',
    biome: 'volcanic',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 2 · Fuego/Roca',
    zoneTypes: ['FUEGO', 'ROCA', 'TIERRA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_volcan_2,
    minLevel: 162,
    maxLevel: 176,
    tierLabel: 'J9 · Nv 162–176',
    featuredSlug: 'quilava',
    ...makeVolcanicLayout('j_volcan2_chest', 'Cofre Volcán Johto'),
  },
  {
    id: 'johto_cantera_2',
    order: 32,
    name: 'TORRE MÍSTICA II · JOHTO 10',
    subtitle: 'Desbloqueo Nv. 120 · Psíquico, Siniestro, Hada y Lucha Medianos (Nv. 168–182)',
    region: 'Johto',
    biome: 'psychic',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 2 · Místico/Lucha',
    zoneTypes: ['PSÍQUICO', 'SINIESTRO', 'LUCHA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_cantera_2,
    minLevel: 168,
    maxLevel: 182,
    tierLabel: 'J10 · Nv 168–182',
    featuredSlug: 'xatu',
    ...makePsychicLayout('j_torre2_chest', 'Cofre Torre Johto', 2),
  },
  {
    id: 'johto_helada_2',
    order: 33,
    name: 'GRUTA HELADA II · JOHTO 11',
    subtitle: 'Desbloqueo Nv. 120 · Hielo Puro de Johto (Swinub, Delibird, Sneasel) (Nv. 172–186)',
    region: 'Johto',
    biome: 'ice',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 2 · Hielo',
    zoneTypes: ['HIELO', 'SINIESTRO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_helada_2,
    minLevel: 172,
    maxLevel: 186,
    tierLabel: 'J11 · Nv 172–186',
    featuredSlug: 'sneasel',
    ...makeIceLayout('j_helada2_chest', 'Cofre Helado Johto'),
  },
  {
    id: 'johto_selva_3',
    order: 34,
    name: 'SELVA ESMERALDA · JOHTO 12',
    subtitle: 'Desbloqueo Nv. 120 · Planta, Bicho y Normal Evoluciones Finales (Nv. 180–194)',
    region: 'Johto',
    biome: 'meadow',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 3 · Evoluciones',
    zoneTypes: ['PLANTA', 'BICHO', 'NORMAL'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_selva_3,
    minLevel: 180,
    maxLevel: 194,
    tierLabel: 'J12 · Nv 180–194',
    featuredSlug: 'meganium',
    ...makeMeadowLayout('j_selva3_chest', 'Cofre Selva Johto'),
  },
  {
    id: 'johto_oceano_3',
    order: 35,
    name: 'OCÉANO ÍNDIGO · JOHTO 13',
    subtitle: 'Desbloqueo Nv. 120 · Agua y Eléctrico Élite (Feraligatr, Ampharos) (Nv. 184–198)',
    region: 'Johto',
    biome: 'water',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 3 · Agua/Eléctrico',
    zoneTypes: ['AGUA', 'ELÉCTRICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_oceano_3,
    minLevel: 184,
    maxLevel: 198,
    tierLabel: 'J13 · Nv 184–198',
    featuredSlug: 'feraligatr',
    ...makeWaterLayout('j_oceano3_chest', 'Cofre Océano Johto'),
  },
  {
    id: 'johto_caldera_3',
    order: 36,
    name: 'CALDERA CENIZA · JOHTO 14',
    subtitle: 'Desbloqueo Nv. 120 · Fuego Élite de Johto (Magcargo, Houndoom, Typhlosion) (Nv. 188–202)',
    region: 'Johto',
    biome: 'volcanic',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 3 · Fuego Élite',
    zoneTypes: ['FUEGO', 'SINIESTRO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_caldera_3,
    minLevel: 188,
    maxLevel: 202,
    tierLabel: 'J14 · Nv 188–202',
    featuredSlug: 'typhlosion',
    ...makeVolcanicLayout('j_caldera3_chest', 'Cofre Caldera Johto'),
  },
  {
    id: 'johto_glaciar_3',
    order: 37,
    name: 'MAZMORRA GLACIAL · JOHTO 15',
    subtitle: 'Desbloqueo Nv. 120 · Hielo, Dragón y Eeveeluciones Astrales (Nv. 192–206)',
    region: 'Johto',
    biome: 'ice',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 3 · Hielo/Dragón',
    zoneTypes: ['HIELO', 'DRAGÓN', 'PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_glaciar_3,
    minLevel: 192,
    maxLevel: 206,
    tierLabel: 'J15 · Nv 192–206',
    featuredSlug: 'kingdra',
    ...makeIceLayout('j_glaciar3_chest', 'Cofre Glacial Johto'),
  },
  {
    id: 'johto_bastion_3',
    order: 38,
    name: 'BASTIÓN ACERO · JOHTO 16',
    subtitle: 'Desbloqueo Nv. 120 · Acero, Bicho y Roca Élite (Scizor, Steelix, Skarmory) (Nv. 198–212)',
    region: 'Johto',
    biome: 'autumn',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 3 · Acero/Bicho',
    zoneTypes: ['ACERO', 'BICHO', 'ROCA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_bastion_3,
    minLevel: 198,
    maxLevel: 212,
    tierLabel: 'J16 · Nv 198–212',
    featuredSlug: 'scizor',
    ...makeAutumnLayout('j_bastion3_chest', 'Cofre Bastión Acero'),
  },
  {
    id: 'johto_cumbre_titan',
    order: 39,
    name: 'CUMBRE TITÁN · JOHTO 17',
    subtitle: 'Desbloqueo Nv. 120 · Campeones de Johto (Donphan, Crobat, Tyranitar) (Nv. 206–220)',
    region: 'Johto',
    biome: 'volcanic',
    requiredPlayerLevel: 120,
    stageLabel: 'Etapa 3 · Campeón Johto',
    zoneTypes: ['ROCA', 'TIERRA', 'SINIESTRO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.johto_cumbre_titan,
    minLevel: 206,
    maxLevel: 220,
    tierLabel: 'J17 · Nv 206–220',
    featuredSlug: 'tyranitar',
    ...makeVolcanicLayout('j_cumbre17_chest', 'Cofre Cumbre Titán'),
  },

  // --- HOENN (GEN 3 · Nv 220–320 · Requiere Entrenador Nv. 180 · Organizado por etapa, tipo y clase) ---
  {
    id: 'hoenn_bosque_petalia_1',
    order: 40,
    name: 'BOSQUE PETALIA · HOENN 1',
    subtitle: 'Desbloqueo Nv. 180 · Planta y Bicho Básicos (Nv. 220–232)',
    region: 'Hoenn',
    biome: 'meadow',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 1 · Planta/Bicho',
    zoneTypes: ['PLANTA', 'BICHO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_bosque_petalia_1,
    minLevel: 220,
    maxLevel: 232,
    tierLabel: 'H1 · Nv 220–232',
    featuredSlug: 'treecko',
    ...makeMeadowLayout('h_petalia1_chest', 'Cofre Petalia Hoenn'),
  },
  {
    id: 'hoenn_ruta_brisa_1',
    order: 41,
    name: 'RUTA VERDEGAL · HOENN 2',
    subtitle: 'Desbloqueo Nv. 180 · Normal, Volador y Hada Básicos (Nv. 224–236)',
    region: 'Hoenn',
    biome: 'meadow',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 1 · Normal/Volador',
    zoneTypes: ['NORMAL', 'VOLADOR', 'HADA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_ruta_brisa_1,
    minLevel: 224,
    maxLevel: 236,
    tierLabel: 'H2 · Nv 224–236',
    featuredSlug: 'taillow',
    ...makeMeadowLayout('h_brisa1_chest', 'Cofre Verdegal Hoenn'),
  },
  {
    id: 'hoenn_costa_azul_1',
    order: 42,
    name: 'COSTA PORTUAL · HOENN 3',
    subtitle: 'Desbloqueo Nv. 180 · Agua Básicos de Hoenn (Nv. 228–240)',
    region: 'Hoenn',
    biome: 'water',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 1 · Agua',
    zoneTypes: ['AGUA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_costa_azul_1,
    minLevel: 228,
    maxLevel: 240,
    tierLabel: 'H3 · Nv 228–240',
    featuredSlug: 'mudkip',
    ...makeWaterLayout('h_costa1_chest', 'Cofre Portual Hoenn'),
  },
  {
    id: 'hoenn_senda_ceniza_1',
    order: 43,
    name: 'SENDA ÍGNEA · HOENN 4',
    subtitle: 'Desbloqueo Nv. 180 · Fuego, Siniestro y Veneno Básicos (Nv. 232–244)',
    region: 'Hoenn',
    biome: 'volcanic',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 1 · Fuego',
    zoneTypes: ['FUEGO', 'SINIESTRO', 'VENENO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_senda_ceniza_1,
    minLevel: 232,
    maxLevel: 244,
    tierLabel: 'H4 · Nv 232–244',
    featuredSlug: 'torchic',
    ...makeVolcanicLayout('h_senda1_chest', 'Cofre Ígneo Hoenn'),
  },
  {
    id: 'hoenn_desierto_roca_1',
    order: 44,
    name: 'DESIERTO ESPIRAL · HOENN 5',
    subtitle: 'Desbloqueo Nv. 180 · Roca, Tierra, Acero y Lucha Básicos (Nv. 236–248)',
    region: 'Hoenn',
    biome: 'autumn',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 1 · Roca/Tierra',
    zoneTypes: ['ROCA', 'TIERRA', 'ACERO', 'LUCHA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_desierto_roca_1,
    minLevel: 236,
    maxLevel: 248,
    tierLabel: 'H5 · Nv 236–248',
    featuredSlug: 'aron',
    ...makeAutumnLayout('h_desierto1_chest', 'Cofre Desierto Hoenn'),
  },
  {
    id: 'hoenn_central_dinamo_1',
    order: 45,
    name: 'MALVALONA DÍNAMO · HOENN 6',
    subtitle: 'Desbloqueo Nv. 180 · Eléctrico de Hoenn (Electrike, Plusle, Minun) (Nv. 238–250)',
    region: 'Hoenn',
    biome: 'electric',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 1 · Eléctrico',
    zoneTypes: ['ELÉCTRICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_central_dinamo_1,
    minLevel: 238,
    maxLevel: 250,
    tierLabel: 'H6 · Nv 238–250',
    featuredSlug: 'electrike',
    ...makeElectricLayout('h_dinamo1_chest', 'Cofre Malvalona Hoenn', 1),
  },
  {
    id: 'hoenn_torre_espectral_1',
    order: 46,
    name: 'TORRE ASTRAL · HOENN 7',
    subtitle: 'Desbloqueo Nv. 180 · Psíquico, Fantasma y Acero Básicos (Nv. 240–254)',
    region: 'Hoenn',
    biome: 'ghost',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 1 · Psíquico/Fantasma',
    zoneTypes: ['PSÍQUICO', 'FANTASMA', 'ACERO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_torre_espectral_1,
    minLevel: 240,
    maxLevel: 254,
    tierLabel: 'H7 · Nv 240–254',
    featuredSlug: 'ralts',
    ...makeGhostLayout('h_torre1_chest', 'Cofre Astral Hoenn', 1),
  },
  {
    id: 'hoenn_cueva_cardumen_1',
    order: 47,
    name: 'CUEVA CARDUMEN · HOENN 8',
    subtitle: 'Desbloqueo Nv. 180 · Hielo y Dragón Básicos (Snorunt, Spheal, Bagon) (Nv. 242–256)',
    region: 'Hoenn',
    biome: 'ice',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 1 · Hielo/Dragón',
    zoneTypes: ['HIELO', 'DRAGÓN'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_cueva_cardumen_1,
    minLevel: 242,
    maxLevel: 256,
    tierLabel: 'H8 · Nv 242–256',
    featuredSlug: 'spheal',
    ...makeIceLayout('h_cardumen1_chest', 'Cofre Cardumen Hoenn'),
  },
  {
    id: 'hoenn_espesura_verde_2',
    order: 48,
    name: 'ESPESURA ARBORADA · HOENN 9',
    subtitle: 'Desbloqueo Nv. 180 · Planta, Bicho y Veneno Medianos (Nv. 252–266)',
    region: 'Hoenn',
    biome: 'autumn',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 2 · Planta/Bicho',
    zoneTypes: ['PLANTA', 'BICHO', 'VENENO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_espesura_verde_2,
    minLevel: 252,
    maxLevel: 266,
    tierLabel: 'H9 · Nv 252–266',
    featuredSlug: 'grovyle',
    ...makeAutumnLayout('h_espesura2_chest', 'Cofre Espesura Hoenn'),
  },
  {
    id: 'hoenn_pradera_viento_2',
    order: 49,
    name: 'PRADERA VIENTO · HOENN 10',
    subtitle: 'Desbloqueo Nv. 180 · Normal y Volador Medianos de Hoenn (Nv. 256–270)',
    region: 'Hoenn',
    biome: 'meadow',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 2 · Normal/Volador',
    zoneTypes: ['NORMAL', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_pradera_viento_2,
    minLevel: 256,
    maxLevel: 270,
    tierLabel: 'H10 · Nv 256–270',
    featuredSlug: 'swellow',
    ...makeMeadowLayout('h_pradera2_chest', 'Cofre Pradera Hoenn'),
  },
  {
    id: 'hoenn_estuario_coral_2',
    order: 50,
    name: 'ARRECIFE CORAL · HOENN 11',
    subtitle: 'Desbloqueo Nv. 180 · Agua Medianos (Marshtomp, Lombre, Sharpedo) (Nv. 260–274)',
    region: 'Hoenn',
    biome: 'water',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 2 · Agua',
    zoneTypes: ['AGUA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_estuario_coral_2,
    minLevel: 260,
    maxLevel: 274,
    tierLabel: 'H11 · Nv 260–274',
    featuredSlug: 'marshtomp',
    ...makeWaterLayout('h_coral2_chest', 'Cofre Coral Hoenn'),
  },
  {
    id: 'hoenn_volcan_ceniza_2',
    order: 51,
    name: 'MONTE CENIZO · HOENN 12',
    subtitle: 'Desbloqueo Nv. 180 · Fuego, Acero, Tierra y Siniestro Medianos (Nv. 264–278)',
    region: 'Hoenn',
    biome: 'volcanic',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 2 · Fuego/Roca',
    zoneTypes: ['FUEGO', 'ROCA', 'TIERRA', 'SINIESTRO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_volcan_ceniza_2,
    minLevel: 264,
    maxLevel: 278,
    tierLabel: 'H12 · Nv 264–278',
    featuredSlug: 'combusken',
    ...makeVolcanicLayout('h_cenizo2_chest', 'Cofre Cenizo Hoenn'),
  },
  {
    id: 'hoenn_monte_pirico_2',
    order: 52,
    name: 'MONTE PÍRICO · HOENN 13',
    subtitle: 'Desbloqueo Nv. 180 · Fantasma y Siniestro Medianos (Shedinja, Sableye, Banette, Dusclops) (Nv. 268–282)',
    region: 'Hoenn',
    biome: 'ghost',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 2 · Espectral',
    zoneTypes: ['FANTASMA', 'SINIESTRO', 'BICHO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_monte_pirico_2,
    minLevel: 268,
    maxLevel: 282,
    tierLabel: 'H13 · Nv 268–282',
    featuredSlug: 'dusclops',
    ...makeGhostLayout('h_pirico2_chest', 'Cofre Pírico Hoenn', 2),
  },
  {
    id: 'hoenn_ciudadela_astral_2',
    order: 53,
    name: 'CIUDADELA ASTRAL · HOENN 14',
    subtitle: 'Desbloqueo Nv. 180 · Psíquico, Hada, Acero y Lucha Medianos (Nv. 272–288)',
    region: 'Hoenn',
    biome: 'psychic',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 2 · Psíquico/Acero',
    zoneTypes: ['PSÍQUICO', 'HADA', 'ACERO', 'LUCHA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_ciudadela_astral_2,
    minLevel: 272,
    maxLevel: 288,
    tierLabel: 'H14 · Nv 272–288',
    featuredSlug: 'kirlia',
    ...makePsychicLayout('h_astral2_chest', 'Cofre Astral II Hoenn', 2),
  },
  {
    id: 'hoenn_glaciar_abismo_2',
    order: 54,
    name: 'GLACIAR CARDUMEN · HOENN 15',
    subtitle: 'Desbloqueo Nv. 180 · Hielo y Dragón Medianos (Sealeo, Shelgon, Glalie) (Nv. 276–290)',
    region: 'Hoenn',
    biome: 'ice',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 2 · Hielo/Dragón',
    zoneTypes: ['HIELO', 'DRAGÓN'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_glaciar_abismo_2,
    minLevel: 276,
    maxLevel: 290,
    tierLabel: 'H15 · Nv 276–290',
    featuredSlug: 'glalie',
    ...makeIceLayout('h_glaciar2_chest', 'Cofre Glaciar Hoenn'),
  },
  {
    id: 'hoenn_selva_esmeralda_3',
    order: 55,
    name: 'SELVA FORTALEZA · HOENN 16',
    subtitle: 'Desbloqueo Nv. 180 · Planta y Bicho Evoluciones Finales (Nv. 284–298)',
    region: 'Hoenn',
    biome: 'meadow',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 3 · Evoluciones',
    zoneTypes: ['PLANTA', 'BICHO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_selva_esmeralda_3,
    minLevel: 284,
    maxLevel: 298,
    tierLabel: 'H16 · Nv 284–298',
    featuredSlug: 'sceptile',
    ...makeMeadowLayout('h_selva3_chest', 'Cofre Fortaleza Hoenn'),
  },
  {
    id: 'hoenn_fosa_abismal_3',
    order: 56,
    name: 'FOSA PACÍFIS · HOENN 17',
    subtitle: 'Desbloqueo Nv. 180 · Agua y Hielo Élite (Swampert, Milotic, Walrein) (Nv. 288–302)',
    region: 'Hoenn',
    biome: 'water',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 3 · Agua/Hielo',
    zoneTypes: ['AGUA', 'HIELO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_fosa_abismal_3,
    minLevel: 288,
    maxLevel: 302,
    tierLabel: 'H17 · Nv 288–302',
    featuredSlug: 'milotic',
    ...makeWaterLayout('h_fosa3_chest', 'Cofre Pacífis Hoenn'),
  },
  {
    id: 'hoenn_caldera_rubi_3',
    order: 57,
    name: 'CALDERA RUBÍ · HOENN 18',
    subtitle: 'Desbloqueo Nv. 180 · Fuego, Tierra, Roca y Lucha Élite (Blaziken, Camerupt, Hariyama) (Nv. 294–308)',
    region: 'Hoenn',
    biome: 'volcanic',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 3 · Fuego/Tierra',
    zoneTypes: ['FUEGO', 'TIERRA', 'ROCA', 'LUCHA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_caldera_rubi_3,
    minLevel: 294,
    maxLevel: 308,
    tierLabel: 'H18 · Nv 294–308',
    featuredSlug: 'blaziken',
    ...makeVolcanicLayout('h_rubi3_chest', 'Cofre Rubí Hoenn'),
  },
  {
    id: 'hoenn_cumbre_meteoro_3',
    order: 58,
    name: 'CASCADA METEORO · HOENN 19',
    subtitle: 'Desbloqueo Nv. 180 · Campeones de Hoenn (Gardevoir, Aggron, Salamence, Metagross) (Nv. 304–320)',
    region: 'Hoenn',
    biome: 'electric',
    requiredPlayerLevel: 180,
    stageLabel: 'Etapa 3 · Campeón Hoenn',
    zoneTypes: ['ACERO', 'DRAGÓN', 'PSÍQUICO', 'ELÉCTRICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.hoenn_cumbre_meteoro_3,
    minLevel: 304,
    maxLevel: 320,
    tierLabel: 'H19 · Nv 304–320',
    featuredSlug: 'salamence',
    ...makeElectricLayout('h_meteoro3_chest', 'Cofre Meteoro Hoenn', 2),
  },

  // --- LEGENDARIOS INDIVIDUALES (Requiere Entrenador Nv. 120 + Llave Maestra · Respawn 24h) ---
  {
    id: 'legend_articuno',
    order: 59,
    name: 'GLACIAR DE ARTICUNO',
    subtitle: 'Santuario Helado · Jefe Legendario (Respawn 24h · Nv. 220–235)',
    region: 'Legendarios',
    biome: 'arctic',
    isLegendaryZone: true,
    legendarySlug: 'articuno',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Hielo',
    zoneTypes: ['HIELO', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_articuno,
    minLevel: 220,
    maxLevel: 235,
    tierLabel: 'Articuno · 24h',
    featuredSlug: 'articuno',
    ...makeIceLayout('leg_articuno_chest', 'Cofre Glacial de Articuno'),
  },
  {
    id: 'legend_zapdos',
    order: 60,
    name: 'CENTRAL DE ZAPDOS',
    subtitle: 'Cámara Tormenta · Jefe Legendario (Respawn 24h · Nv. 220–235)',
    region: 'Legendarios',
    biome: 'electric',
    isLegendaryZone: true,
    legendarySlug: 'zapdos',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Eléctrico',
    zoneTypes: ['ELÉCTRICO', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_zapdos,
    minLevel: 220,
    maxLevel: 235,
    tierLabel: 'Zapdos · 24h',
    featuredSlug: 'zapdos',
    ...makeElectricLayout('leg_zapdos_chest', 'Cofre Eléctrico de Zapdos', 2),
  },
  {
    id: 'legend_moltres',
    order: 61,
    name: 'CRÁTER DE MOLTRES',
    subtitle: 'Caldera Solar · Jefe Legendario (Respawn 24h · Nv. 220–235)',
    region: 'Legendarios',
    biome: 'volcanic',
    isLegendaryZone: true,
    legendarySlug: 'moltres',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Fuego',
    zoneTypes: ['FUEGO', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_moltres,
    minLevel: 220,
    maxLevel: 235,
    tierLabel: 'Moltres · 24h',
    featuredSlug: 'moltres',
    ...makeVolcanicLayout('leg_moltres_chest', 'Cofre Ígneo de Moltres'),
  },
  {
    id: 'legend_mewtwo',
    order: 62,
    name: 'NEXO DE MEWTWO',
    subtitle: 'Cámara Genética · Jefe Legendario (Respawn 24h · Nv. 235–250)',
    region: 'Legendarios',
    biome: 'psychic',
    isLegendaryZone: true,
    legendarySlug: 'mewtwo',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Psíquico',
    zoneTypes: ['PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_mewtwo,
    minLevel: 235,
    maxLevel: 250,
    tierLabel: 'Mewtwo · 24h',
    featuredSlug: 'mewtwo',
    ...makePsychicLayout('leg_mewtwo_chest', 'Cofre Astral de Mewtwo', 2),
  },
  {
    id: 'legend_mew',
    order: 63,
    name: 'CLARO DE MEW',
    subtitle: 'Santuario Ancestral · Jefe Legendario (Respawn 24h · Nv. 225–240)',
    region: 'Legendarios',
    biome: 'meadow',
    isLegendaryZone: true,
    legendarySlug: 'mew',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Psíquico',
    zoneTypes: ['PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_mew,
    minLevel: 225,
    maxLevel: 240,
    tierLabel: 'Mew · 24h',
    featuredSlug: 'mew',
    ...makeMeadowLayout('leg_mew_chest', 'Cofre Primordial de Mew'),
  },
  {
    id: 'legend_raikou',
    order: 64,
    name: 'MESETA DE RAIKOU',
    subtitle: 'Cima Relámpago · Jefe Legendario (Respawn 24h · Nv. 222–238)',
    region: 'Legendarios',
    biome: 'electric',
    isLegendaryZone: true,
    legendarySlug: 'raikou',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Eléctrico',
    zoneTypes: ['ELÉCTRICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_raikou,
    minLevel: 222,
    maxLevel: 238,
    tierLabel: 'Raikou · 24h',
    featuredSlug: 'raikou',
    ...makeElectricLayout('leg_raikou_chest', 'Cofre del Trueno', 1),
  },
  {
    id: 'legend_entei',
    order: 65,
    name: 'FORJA DE ENTEI',
    subtitle: 'Volcán Escarlata · Jefe Legendario (Respawn 24h · Nv. 222–238)',
    region: 'Legendarios',
    biome: 'volcanic',
    isLegendaryZone: true,
    legendarySlug: 'entei',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Fuego',
    zoneTypes: ['FUEGO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_entei,
    minLevel: 222,
    maxLevel: 238,
    tierLabel: 'Entei · 24h',
    featuredSlug: 'entei',
    ...makeVolcanicLayout('leg_entei_chest', 'Cofre Volcánico de Entei'),
  },
  {
    id: 'legend_suicune',
    order: 66,
    name: 'LAGO DE SUICUNE',
    subtitle: 'Manantial Cristalino · Jefe Legendario (Respawn 24h · Nv. 222–238)',
    region: 'Legendarios',
    biome: 'water',
    isLegendaryZone: true,
    legendarySlug: 'suicune',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Agua',
    zoneTypes: ['AGUA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_suicune,
    minLevel: 222,
    maxLevel: 238,
    tierLabel: 'Suicune · 24h',
    featuredSlug: 'suicune',
    ...makeWaterLayout('leg_suicune_chest', 'Cofre Cristalino de Suicune'),
  },
  {
    id: 'legend_lugia',
    order: 67,
    name: 'ABISMO DE LUGIA',
    subtitle: 'Fosa Marina · Jefe Legendario (Respawn 24h · Nv. 238–250)',
    region: 'Legendarios',
    biome: 'water',
    isLegendaryZone: true,
    legendarySlug: 'lugia',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Psíquico/Agua',
    zoneTypes: ['PSÍQUICO', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_lugia,
    minLevel: 238,
    maxLevel: 250,
    tierLabel: 'Lugia · 24h',
    featuredSlug: 'lugia',
    ...makeWaterLayout('leg_lugia_chest', 'Cofre Abisal de Lugia'),
  },
  {
    id: 'legend_ho_oh',
    order: 68,
    name: 'TORRE DE HO-OH',
    subtitle: 'Cumbre Arcoíris · Jefe Legendario (Respawn 24h · Nv. 238–250)',
    region: 'Legendarios',
    biome: 'volcanic',
    isLegendaryZone: true,
    legendarySlug: 'ho-oh',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Fuego/Volador',
    zoneTypes: ['FUEGO', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_ho_oh,
    minLevel: 238,
    maxLevel: 250,
    tierLabel: 'Ho-Oh · 24h',
    featuredSlug: 'ho-oh',
    ...makeVolcanicLayout('leg_hooh_chest', 'Cofre Arcoíris de Ho-Oh'),
  },
  {
    id: 'legend_celebi',
    order: 69,
    name: 'ALTAR DE CELEBI',
    subtitle: 'Bosque del Tiempo · Jefe Legendario (Respawn 24h · Nv. 225–240)',
    region: 'Legendarios',
    biome: 'autumn',
    isLegendaryZone: true,
    legendarySlug: 'celebi',
    requiresMasterKey: true,
    requiredPlayerLevel: 120,
    stageLabel: 'Legendario · Planta/Psíquico',
    zoneTypes: ['PLANTA', 'PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_celebi,
    minLevel: 225,
    maxLevel: 240,
    tierLabel: 'Celebi · 24h',
    featuredSlug: 'celebi',
    ...makeAutumnLayout('leg_celebi_chest', 'Cofre Temporal de Celebi'),
  },
  // --- LEGENDARIOS HOENN (Requiere Entrenador Nv. 180 + Llave Maestra · Respawn 24h) ---
  {
    id: 'legend_regirock',
    order: 70,
    name: 'RUINAS DE REGIROCK',
    subtitle: 'Cámara Pétrea · Jefe Legendario Hoenn (Respawn 24h · Nv. 260–280)',
    region: 'Legendarios',
    biome: 'autumn',
    isLegendaryZone: true,
    legendarySlug: 'regirock',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Roca',
    zoneTypes: ['ROCA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_regirock,
    minLevel: 260,
    maxLevel: 280,
    tierLabel: 'Regirock · 24h',
    featuredSlug: 'regirock',
    ...makeAutumnLayout('leg_regirock_chest', 'Cofre Pétreo de Regirock'),
  },
  {
    id: 'legend_regice',
    order: 71,
    name: 'CÁMARA DE REGICE',
    subtitle: 'Tumba Glacial · Jefe Legendario Hoenn (Respawn 24h · Nv. 260–280)',
    region: 'Legendarios',
    biome: 'ice',
    isLegendaryZone: true,
    legendarySlug: 'regice',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Hielo',
    zoneTypes: ['HIELO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_regice,
    minLevel: 260,
    maxLevel: 280,
    tierLabel: 'Regice · 24h',
    featuredSlug: 'regice',
    ...makeIceLayout('leg_regice_chest', 'Cofre Glacial de Regice'),
  },
  {
    id: 'legend_registeel',
    order: 72,
    name: 'BÓVEDA DE REGISTEEL',
    subtitle: 'Tumba Metálica · Jefe Legendario Hoenn (Respawn 24h · Nv. 260–280)',
    region: 'Legendarios',
    biome: 'electric',
    isLegendaryZone: true,
    legendarySlug: 'registeel',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Acero',
    zoneTypes: ['ACERO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_registeel,
    minLevel: 260,
    maxLevel: 280,
    tierLabel: 'Registeel · 24h',
    featuredSlug: 'registeel',
    ...makeElectricLayout('leg_registeel_chest', 'Cofre Acero de Registeel', 2),
  },
  {
    id: 'legend_latias',
    order: 73,
    name: 'ISLA SUR DE LATIAS',
    subtitle: 'Santuario Eón · Jefe Legendario Hoenn (Respawn 24h · Nv. 275–295)',
    region: 'Legendarios',
    biome: 'psychic',
    isLegendaryZone: true,
    legendarySlug: 'latias',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Dragón/Psíquico',
    zoneTypes: ['DRAGÓN', 'PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_latias,
    minLevel: 275,
    maxLevel: 295,
    tierLabel: 'Latias · 24h',
    featuredSlug: 'latias',
    ...makePsychicLayout('leg_latias_chest', 'Cofre Eón de Latias', 1),
  },
  {
    id: 'legend_latios',
    order: 74,
    name: 'ISLA NORTE DE LATIOS',
    subtitle: 'Santuario Eón · Jefe Legendario Hoenn (Respawn 24h · Nv. 275–295)',
    region: 'Legendarios',
    biome: 'psychic',
    isLegendaryZone: true,
    legendarySlug: 'latios',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Dragón/Psíquico',
    zoneTypes: ['DRAGÓN', 'PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_latios,
    minLevel: 275,
    maxLevel: 295,
    tierLabel: 'Latios · 24h',
    featuredSlug: 'latios',
    ...makePsychicLayout('leg_latios_chest', 'Cofre Eón de Latios', 2),
  },
  {
    id: 'legend_kyogre',
    order: 75,
    name: 'GRUTA ABISAL DE KYOGRE',
    subtitle: 'Mar Primordial · Jefe Legendario Hoenn (Respawn 24h · Nv. 295–320)',
    region: 'Legendarios',
    biome: 'water',
    isLegendaryZone: true,
    legendarySlug: 'kyogre',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Agua',
    zoneTypes: ['AGUA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_kyogre,
    minLevel: 295,
    maxLevel: 320,
    tierLabel: 'Kyogre · 24h',
    featuredSlug: 'kyogre',
    ...makeWaterLayout('leg_kyogre_chest', 'Cofre Zafiro de Kyogre'),
  },
  {
    id: 'legend_groudon',
    order: 76,
    name: 'GRUTA TERRA DE GROUDON',
    subtitle: 'Magma Primordial · Jefe Legendario Hoenn (Respawn 24h · Nv. 295–320)',
    region: 'Legendarios',
    biome: 'volcanic',
    isLegendaryZone: true,
    legendarySlug: 'groudon',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Tierra',
    zoneTypes: ['TIERRA'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_groudon,
    minLevel: 295,
    maxLevel: 320,
    tierLabel: 'Groudon · 24h',
    featuredSlug: 'groudon',
    ...makeVolcanicLayout('leg_groudon_chest', 'Cofre Rubí de Groudon'),
  },
  {
    id: 'legend_rayquaza',
    order: 77,
    name: 'PILAR CELESTE DE RAYQUAZA',
    subtitle: 'Cima Estratosférica · Jefe Legendario Hoenn (Respawn 24h · Nv. 310–340)',
    region: 'Legendarios',
    biome: 'meadow',
    isLegendaryZone: true,
    legendarySlug: 'rayquaza',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Dragón/Volador',
    zoneTypes: ['DRAGÓN', 'VOLADOR'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_rayquaza,
    minLevel: 310,
    maxLevel: 340,
    tierLabel: 'Rayquaza · 24h',
    featuredSlug: 'rayquaza',
    ...makeMeadowLayout('leg_rayquaza_chest', 'Cofre Celeste de Rayquaza'),
  },
  {
    id: 'legend_jirachi',
    order: 78,
    name: 'COMETA DE JIRACHI',
    subtitle: 'Santuario Milenario · Jefe Legendario Hoenn (Respawn 24h · Nv. 285–310)',
    region: 'Legendarios',
    biome: 'psychic',
    isLegendaryZone: true,
    legendarySlug: 'jirachi',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Acero/Psíquico',
    zoneTypes: ['ACERO', 'PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_jirachi,
    minLevel: 285,
    maxLevel: 310,
    tierLabel: 'Jirachi · 24h',
    featuredSlug: 'jirachi',
    ...makePsychicLayout('leg_jirachi_chest', 'Cofre Deseo de Jirachi', 1),
  },
  {
    id: 'legend_deoxys',
    order: 79,
    name: 'CRÁTER DE DEOXYS',
    subtitle: 'Isla Origen · Jefe Legendario Hoenn (Respawn 24h · Nv. 310–340)',
    region: 'Legendarios',
    biome: 'ghost',
    isLegendaryZone: true,
    legendarySlug: 'deoxys',
    requiresMasterKey: true,
    requiredPlayerLevel: 180,
    stageLabel: 'Legendario · Psíquico',
    zoneTypes: ['PSÍQUICO'],
    curatedSlugs: ZONE_CURATED_ROSTERS.legend_deoxys,
    minLevel: 310,
    maxLevel: 340,
    tierLabel: 'Deoxys · 24h',
    featuredSlug: 'deoxys',
    ...makeGhostLayout('leg_deoxys_chest', 'Cofre Origen de Deoxys', 2),
  },
  {
    id: 'world_boss_arena',
    order: 80,
    name: 'ARENA DEL BOSS MUNDIAL',
    subtitle: 'Evento Diario · Raid Cooperativa vs Boss Legendario Shiny',
    region: 'Legendarios',
    biome: 'volcanic',
    isLegendaryZone: true,
    legendarySlug: 'mewtwo',
    requiresMasterKey: false,
    requiredPlayerLevel: 1,
    stageLabel: 'Evento Mundial · Shiny Boss',
    zoneTypes: ['PSÍQUICO', 'DRAGÓN'],
    curatedSlugs: WORLD_BOSS_ROTATION_SLUGS,
    minLevel: 240,
    maxLevel: 260,
    tierLabel: 'Boss Mundial',
    featuredSlug: 'mewtwo',
    ...makeElectricLayout('world_boss_hidden_chest', 'Reliquia del Boss', 2),
    spawnX: 560,
    spawnY: 540,
    patrolPoints: [{ x: 785, y: 540 }],
  },
];

export function createInitialMarketListings(): MarketListing[] {
  return [];
}

