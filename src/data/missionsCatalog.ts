import {
  ArenaState,
  BallKind,
  ClanState,
  CollectionBonuses,
  CreatureInstance,
  MissionsProgressState,
} from './gameTypes';
import { LEAGUE_LEADERS } from './itemsCatalog';
import { POKEMON_BY_SLUG } from './worldData';

export interface MissionRewardPayload {
  gold?: number;
  gems?: number;
  potions?: number;
  superPotions?: number;
  masterKeys?: number;
  passExp?: number;
  balls?: Partial<Record<BallKind, number>>;
}

export interface MissionItemDef {
  id: string;
  order?: number;
  title: string;
  description: string;
  hint?: string;
  permanentBonusLabel?: string;
  collectionGroup?: 'kanto' | 'johto' | 'hoenn' | 'shiny';
  target: number;
  reward: MissionRewardPayload;
  actionModal?: 'atlas' | 'compete' | 'sheet' | 'clan' | 'bestiary';
  actionLabel?: string;
}

export interface MissionLiveContext {
  missions: MissionsProgressState;
  playerLevel: number;
  discoveredCount: number;
  discoveredSpecies?: Set<string> | string[];
  shinyDiscoveredCount?: number;
  creatures: CreatureInstance[];
  arenaState: ArenaState;
  clanState: ClanState;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createFreshMissionsState(): MissionsProgressState {
  return {
    daily: {
      dayKey: getTodayDateKey(),
      defeats: 0,
      captures: 0,
      arenaWins: 0,
      healsUsed: 0,
      tmsOrItemsUsed: 0,
      claimedIds: [],
    },
    totalDefeats: 0,
    totalCaptures: 0,
    totalEvolutions: 0,
    totalArenaWins: 0,
    totalChestsOpened: 0,
    totalWorldBossWins: 0,
    claimedStoryIds: [],
    claimedAchievementIds: [],
    claimedBadgeRewardIds: [],
    claimedCollectionIds: [],
  };
}

export function ensureCurrentDailyMissions(
  state: MissionsProgressState
): MissionsProgressState {
  const today = getTodayDateKey();
  if (state.daily.dayKey === today) return state;
  return {
    ...state,
    daily: {
      dayKey: today,
      defeats: 0,
      captures: 0,
      arenaWins: 0,
      healsUsed: 0,
      tmsOrItemsUsed: 0,
      claimedIds: [],
    },
  };
}

export function normalizeMissionsState(
  raw?: Partial<MissionsProgressState> | null,
  fallback?: { arenaWins?: number; openedChestsCount?: number }
): MissionsProgressState {
  const fresh = createFreshMissionsState();
  if (!raw || typeof raw !== 'object') {
    return {
      ...fresh,
      totalArenaWins: fallback?.arenaWins ?? 0,
      totalChestsOpened: fallback?.openedChestsCount ?? 0,
    };
  }
  const today = getTodayDateKey();
  const rawDaily = raw.daily;
  const sameDay = rawDaily && rawDaily.dayKey === today;
  return {
    daily: sameDay
      ? {
          dayKey: today,
          defeats: typeof rawDaily.defeats === 'number' ? rawDaily.defeats : 0,
          captures: typeof rawDaily.captures === 'number' ? rawDaily.captures : 0,
          arenaWins: typeof rawDaily.arenaWins === 'number' ? rawDaily.arenaWins : 0,
          healsUsed: typeof rawDaily.healsUsed === 'number' ? rawDaily.healsUsed : 0,
          tmsOrItemsUsed:
            typeof rawDaily.tmsOrItemsUsed === 'number' ? rawDaily.tmsOrItemsUsed : 0,
          claimedIds: Array.isArray(rawDaily.claimedIds) ? rawDaily.claimedIds : [],
        }
      : fresh.daily,
    totalDefeats: typeof raw.totalDefeats === 'number' ? raw.totalDefeats : 0,
    totalCaptures: typeof raw.totalCaptures === 'number' ? raw.totalCaptures : 0,
    totalEvolutions: typeof raw.totalEvolutions === 'number' ? raw.totalEvolutions : 0,
    totalArenaWins:
      typeof raw.totalArenaWins === 'number'
        ? Math.max(raw.totalArenaWins, fallback?.arenaWins ?? 0)
        : fallback?.arenaWins ?? 0,
    totalChestsOpened:
      typeof raw.totalChestsOpened === 'number'
        ? Math.max(raw.totalChestsOpened, fallback?.openedChestsCount ?? 0)
        : fallback?.openedChestsCount ?? 0,
    totalWorldBossWins:
      typeof raw.totalWorldBossWins === 'number' ? raw.totalWorldBossWins : 0,
    claimedStoryIds: Array.isArray(raw.claimedStoryIds) ? raw.claimedStoryIds : [],
    claimedAchievementIds: Array.isArray(raw.claimedAchievementIds)
      ? raw.claimedAchievementIds
      : [],
    claimedBadgeRewardIds: Array.isArray(raw.claimedBadgeRewardIds)
      ? raw.claimedBadgeRewardIds
      : [],
    claimedCollectionIds: Array.isArray(raw.claimedCollectionIds)
      ? raw.claimedCollectionIds
      : [],
  };
}

export const STORY_MISSIONS: MissionItemDef[] = [
  {
    id: 'story_1_first_hunt',
    order: 1,
    title: 'Tu Primera Cacería',
    description: 'Viaja a la Ruta 1 desde CAZAR y derrota 5 Pokémon salvajes.',
    hint: 'Usa clic o teclas 1–4 para atacar (o activa Auto-Hunt en el HUD).',
    target: 5,
    reward: { gold: 1200, balls: { poke: 10 }, passExp: 10 },
    actionModal: 'atlas',
    actionLabel: 'Ir al Atlas',
  },
  {
    id: 'story_2_first_capture',
    order: 2,
    title: 'Amplía Tu Equipo',
    description: 'Captura 2 Pokémon salvajes debilitándolos primero a 0 PS.',
    hint: 'Al caer a 0 PS aparece la Poké Ball sobre el salvaje; pulsa [E] o haz clic.',
    target: 2,
    reward: { gold: 1500, balls: { great: 8 }, passExp: 12 },
    actionModal: 'atlas',
    actionLabel: 'Cazar',
  },
  {
    id: 'story_3_trainer_lv5',
    order: 3,
    title: 'Entrenador en Marcha',
    description: 'Sube el nivel de tu Entrenador hasta Nv. 5 cazando en las rutas.',
    hint: 'Cada combate ganado sube tu EXP de Entrenador y desbloquea más zonas.',
    target: 5,
    reward: { gold: 2500, potions: 6, passExp: 15 },
    actionModal: 'atlas',
    actionLabel: 'Ver Zonas',
  },
  {
    id: 'story_4_first_evo',
    order: 4,
    title: 'El Poder de la Evolución',
    description: 'Evoluciona 1 Pokémon desde su Ficha (por Nivel o Piedra).',
    hint: 'Abre la Ficha Activa [G] cuando tu Pokémon alcance el nivel de evolución.',
    target: 1,
    reward: { gold: 3200, balls: { ultra: 4 }, passExp: 18 },
    actionModal: 'sheet',
    actionLabel: 'Abrir Ficha',
  },
  {
    id: 'story_5_badge_brock',
    order: 5,
    title: 'Primer Gimnasio: Brock',
    description: 'Desafía a Brock en Liga Pokémon y consigue la Medalla Roca.',
    hint: 'Recomendado equipo Nv. 14+ con ventajas de Agua, Planta o Lucha.',
    target: 1,
    reward: { gold: 4000, superPotions: 4, passExp: 20 },
    actionModal: 'compete',
    actionLabel: 'Ir a Liga',
  },
  {
    id: 'story_6_pokedex_20',
    order: 6,
    title: 'Explorador de Kanto',
    description: 'Registra 20 especies distintas en tu Pokédex.',
    hint: 'Visita distintas rutas elementales del Atlas para hallar especies nuevas.',
    target: 20,
    reward: { gold: 5500, balls: { great: 10 }, passExp: 24 },
    actionModal: 'bestiary',
    actionLabel: 'Pokédex',
  },
  {
    id: 'story_7_three_badges',
    order: 7,
    title: 'Trío de Medallas',
    description: 'Obtén 3 Medallas de Gimnasio en la Liga Pokémon.',
    hint: 'Vence a Brock, Misty y Lt. Surge en la pestaña Liga de COMPETIR.',
    target: 3,
    reward: { gold: 9500, balls: { ultra: 6 }, passExp: 28 },
    actionModal: 'compete',
    actionLabel: 'Ver Liga',
  },
  {
    id: 'story_8_arena_wins',
    order: 8,
    title: 'Veterano de Arena PvP',
    description: 'Gana 5 combates en la Arena PvP y sube tu rango ELO.',
    hint: 'Equipa MTs elementales, Bayas y Objetos antes de pelear en Arena.',
    target: 5,
    reward: { gold: 12000, superPotions: 5, passExp: 30 },
    actionModal: 'compete',
    actionLabel: 'Ir a Arena',
  },
  {
    id: 'story_9_johto_unlock',
    order: 9,
    title: 'Rumbo a Johto',
    description: 'Alcanza Entrenador Nv. 120 para desbloquear la Región Johto.',
    hint: 'Las zonas avanzadas de Kanto y los potenciadores x2 aceleran la subida.',
    target: 120,
    reward: { gold: 28000, balls: { premier: 6 }, passExp: 45 },
    actionModal: 'atlas',
    actionLabel: 'Atlas',
  },
  {
    id: 'story_10_champion',
    order: 10,
    title: 'Campeón de PokeIdleVe',
    description: 'Consigue las 8 Medallas de Liga hasta derrotar al Entrenador Rojo.',
    hint: 'Completa todas las medallas en la Liga Pokémon.',
    target: 8,
    reward: { gold: 65000, balls: { master: 1, premier: 6 }, passExp: 65 },
    actionModal: 'compete',
    actionLabel: 'Liga Pokémon',
  },
];

export const DAILY_MISSIONS: MissionItemDef[] = [
  {
    id: 'daily_defeats',
    title: 'Patrulla de Ruta',
    description: 'Derrota 15 Pokémon salvajes el día de hoy.',
    target: 15,
    reward: { gold: 1800, passExp: 8 },
  },
  {
    id: 'daily_captures',
    title: 'Cazador Activo',
    description: 'Captura 4 Pokémon salvajes el día de hoy.',
    target: 4,
    reward: { gold: 1500, balls: { great: 6 }, passExp: 8 },
  },
  {
    id: 'daily_arena',
    title: 'Desafío de Arena',
    description: 'Gana 2 combates en la Arena PvP hoy.',
    target: 2,
    reward: { gold: 2500, balls: { ultra: 2 }, passExp: 10 },
  },
  {
    id: 'daily_items',
    title: 'Entrenador Táctico',
    description: 'Usa 2 Pociones, Bayas, Caramelos o Esencias hoy.',
    target: 2,
    reward: { gold: 1200, potions: 3, passExp: 6 },
  },
  {
    id: 'daily_master',
    title: 'Maestro del Día',
    description: 'Reclama al menos 3 misiones diarias hoy.',
    target: 3,
    reward: { gold: 3800, balls: { premier: 2 }, passExp: 16 },
  },
];

export const ACHIEVEMENT_MILESTONES: MissionItemDef[] = [
  {
    id: 'ach_slayer_50',
    title: 'Cazador Experimentado',
    description: 'Derrota 50 Pokémon salvajes en total.',
    target: 50,
    reward: { gold: 2800, balls: { great: 10 }, passExp: 12 },
  },
  {
    id: 'ach_slayer_250',
    title: 'Leyenda de Ruta',
    description: 'Derrota 250 Pokémon salvajes en total.',
    target: 250,
    reward: { gold: 14000, balls: { ultra: 12 }, passExp: 28 },
  },
  {
    id: 'ach_dex_40',
    title: 'Coleccionista Regional',
    description: 'Registra 40 especies distintas en la Pokédex.',
    target: 40,
    reward: { gold: 7500, balls: { ultra: 5 }, passExp: 22 },
  },
  {
    id: 'ach_dex_120',
    title: 'Enciclopedia Viviente',
    description: 'Registra 120 especies distintas en la Pokédex.',
    target: 120,
    reward: { gold: 28000, balls: { premier: 8 }, passExp: 45 },
  },
  {
    id: 'ach_shiny',
    title: 'Destello Único',
    description: 'Obtén al menos 1 Pokémon Shiny o Brillo Rainbow.',
    target: 1,
    reward: { gold: 9000, balls: { premier: 4 }, passExp: 24 },
  },
  {
    id: 'ach_evo_5',
    title: 'Maestro Evolutivo',
    description: 'Completa 5 evoluciones Pokémon en tu aventura.',
    target: 5,
    reward: { gold: 10000, superPotions: 8, passExp: 24 },
  },
  {
    id: 'ach_elo_1300',
    title: 'Gladiador de Arena',
    description: 'Alcanza 1,300 puntos de ELO en la Arena PvP.',
    target: 1300,
    reward: { gold: 16000, balls: { premier: 3 }, passExp: 32 },
  },
  {
    id: 'ach_clan',
    title: 'Espíritu de Clan',
    description: 'Únete o funda tu propio Clan de entrenadores.',
    target: 1,
    reward: { gold: 4000, potions: 8, passExp: 16 },
  },
  {
    id: 'ach_world_boss',
    title: 'Matador de Boss Legendario',
    description: 'Participa y vence 1 vez en el Evento Mundial de Boss Legendario.',
    target: 1,
    reward: { gold: 25000, masterKeys: 1, passExp: 40 },
  },
];

export const BADGE_CASE_MILESTONES: MissionItemDef[] = [
  {
    id: 'badges_2',
    title: 'Vitrina Inicial (2 Medallas)',
    description: 'Consigue 2 Medallas de Gimnasio oficiales en la Liga.',
    target: 2,
    reward: { gold: 4500, balls: { great: 10 }, passExp: 14 },
  },
  {
    id: 'badges_4',
    title: 'Aspirante de Liga (4 Medallas)',
    description: 'Consigue 4 Medallas de Gimnasio oficiales en la Liga.',
    target: 4,
    reward: { gold: 11500, balls: { ultra: 10 }, passExp: 22 },
  },
  {
    id: 'badges_6',
    title: 'Élite Regional (6 Medallas)',
    description: 'Consigue 6 Medallas de Gimnasio oficiales en la Liga.',
    target: 6,
    reward: { gold: 25000, balls: { premier: 6 }, passExp: 34 },
  },
  {
    id: 'badges_8',
    title: 'Colección Completa (8 Medallas)',
    description: 'Desbloquea todas las Medallas y la Corona PokeIdleVe.',
    target: 8,
    reward: { gold: 60000, balls: { master: 1, premier: 6 }, passExp: 55 },
  },
];

export const COLLECTION_MILESTONES: MissionItemDef[] = [
  {
    id: 'col_kanto_50',
    title: 'Atlas de Kanto · 50% (76/151)',
    description: 'Registra al menos 76 especies únicas de Kanto en tu Pokédex.',
    hint: 'Bono Permanente Activo: +1% EXP Pokémon obtenida en Hunt.',
    permanentBonusLabel: '+1% EXP Pokémon',
    collectionGroup: 'kanto',
    target: 76,
    reward: { gold: 900, balls: { great: 4 }, passExp: 3 },
    actionModal: 'bestiary',
    actionLabel: 'Ver Pokédex',
  },
  {
    id: 'col_kanto_100',
    title: 'Maestro Regional Kanto · 100% (151/151)',
    description: 'Completa las 151 especies de la región de Kanto en tu Pokédex.',
    hint: 'Bono Permanente Activo: +2% EXP Pokémon adicional y +1% Daño Total.',
    permanentBonusLabel: '+2% EXP · +1% Daño',
    collectionGroup: 'kanto',
    target: 151,
    reward: { gold: 2500, gems: 1, balls: { ultra: 3 }, passExp: 6 },
    actionModal: 'bestiary',
    actionLabel: 'Ver Pokédex',
  },
  {
    id: 'col_johto_50',
    title: 'Atlas de Johto · 50% (50/100)',
    description: 'Registra 50 especies únicas de la región de Johto en tu Pokédex.',
    hint: 'Bono Permanente Activo: +1.5% Oro en todas tus cacerías.',
    permanentBonusLabel: '+1.5% Oro en Hunt',
    collectionGroup: 'johto',
    target: 50,
    reward: { gold: 1200, balls: { great: 5 }, passExp: 4 },
    actionModal: 'bestiary',
    actionLabel: 'Ver Pokédex',
  },
  {
    id: 'col_johto_100',
    title: 'Campeón Regional Johto · 100% (100/100)',
    description: 'Completa las 100 especies de la región de Johto en tu Pokédex.',
    hint: 'Bono Permanente Activo: +2.5% Oro en Hunt y +1% Daño Total.',
    permanentBonusLabel: '+2.5% Oro · +1% Daño',
    collectionGroup: 'johto',
    target: 100,
    reward: { gold: 3200, gems: 1, balls: { ultra: 4 }, passExp: 8 },
    actionModal: 'bestiary',
    actionLabel: 'Ver Pokédex',
  },
  {
    id: 'col_hoenn_50',
    title: 'Atlas de Hoenn · 50% (68/135)',
    description: 'Registra al menos 68 especies únicas de la región de Hoenn en tu Pokédex.',
    hint: 'Bono Permanente Activo: +1.5% Daño Total en todas tus batallas.',
    permanentBonusLabel: '+1.5% Daño Total',
    collectionGroup: 'hoenn',
    target: 68,
    reward: { gold: 1800, balls: { ultra: 3 }, passExp: 5 },
    actionModal: 'bestiary',
    actionLabel: 'Ver Pokédex',
  },
  {
    id: 'col_hoenn_100',
    title: 'Campeón Regional Hoenn · 100% (135/135)',
    description: 'Completa las 135 especies de la región de Hoenn en tu Pokédex.',
    hint: 'Bono Permanente Activo: +2% EXP Pokémon y +2.5% Daño Total.',
    permanentBonusLabel: '+2% EXP · +2.5% Daño',
    collectionGroup: 'hoenn',
    target: 135,
    reward: { gold: 4500, gems: 2, balls: { premier: 3 }, passExp: 10 },
    actionModal: 'bestiary',
    actionLabel: 'Ver Pokédex',
  },
  {
    id: 'col_shiny_5',
    title: 'Cazador Shiny Dex · 5 Especies',
    description: 'Registra 5 especies únicas en versión Shiny en tu Shiny Dex.',
    hint: 'Bono Permanente Activo: +0.25% Probabilidad Shiny y +0.5% Daño Total.',
    permanentBonusLabel: '+0.25% Shiny · +0.5% Daño',
    collectionGroup: 'shiny',
    target: 5,
    reward: { gold: 1000, balls: { premier: 1 }, passExp: 4 },
    actionModal: 'bestiary',
    actionLabel: 'Shiny Dex',
  },
  {
    id: 'col_shiny_15',
    title: 'Leyenda Cromática · 15 Especies Shiny',
    description: 'Registra 15 especies únicas en versión Shiny en tu Shiny Dex.',
    hint: 'Bono Permanente Activo: +0.5% Probabilidad Shiny y +1% Oro en Hunt.',
    permanentBonusLabel: '+0.5% Shiny · +1% Oro',
    collectionGroup: 'shiny',
    target: 15,
    reward: { gold: 2800, gems: 1, balls: { premier: 2 }, passExp: 8 },
    actionModal: 'bestiary',
    actionLabel: 'Shiny Dex',
  },
];

export function computeCollectionBonuses(
  discoveredSpecies: Set<string> | string[],
  shinySpecies: Set<string> | string[]
): CollectionBonuses {
  const discArr = Array.isArray(discoveredSpecies)
    ? discoveredSpecies
    : Array.from(discoveredSpecies);
  const shinyArr = Array.isArray(shinySpecies)
    ? shinySpecies
    : Array.from(shinySpecies);

  const uniqueDisc = new Set(discArr);
  const uniqueShiny = new Set(shinyArr);

  let kantoCount = 0;
  let johtoCount = 0;
  let hoennCount = 0;
  for (const slug of uniqueDisc) {
    const sp = POKEMON_BY_SLUG[slug];
    if (!sp) continue;
    if (sp.gen === 1) kantoCount += 1;
    else if (sp.gen === 2) johtoCount += 1;
    else if (sp.gen === 3) hoennCount += 1;
  }

  let shinyCount = 0;
  for (const slug of uniqueShiny) {
    if (POKEMON_BY_SLUG[slug]) shinyCount += 1;
  }

  let expBonusPct = 0;
  let goldBonusPct = 0;
  let damageBonusPct = 0;
  let shinyRateBonusPct = 0;
  const unlockedMilestones: CollectionBonuses['unlockedMilestones'] = [];

  if (kantoCount >= 76) {
    expBonusPct += 1;
    unlockedMilestones.push({
      id: 'col_kanto_50',
      title: 'Kanto 50%',
      bonusLabel: '+1% EXP',
      iconKind: 'kanto',
    });
  }
  if (kantoCount >= 151) {
    expBonusPct += 2;
    damageBonusPct += 1;
    unlockedMilestones.push({
      id: 'col_kanto_100',
      title: 'Kanto 100%',
      bonusLabel: '+2% EXP · +1% Daño',
      iconKind: 'kanto',
    });
  }
  if (johtoCount >= 50) {
    goldBonusPct += 1.5;
    unlockedMilestones.push({
      id: 'col_johto_50',
      title: 'Johto 50%',
      bonusLabel: '+1.5% Oro',
      iconKind: 'johto',
    });
  }
  if (johtoCount >= 100) {
    goldBonusPct += 2.5;
    damageBonusPct += 1;
    unlockedMilestones.push({
      id: 'col_johto_100',
      title: 'Johto 100%',
      bonusLabel: '+2.5% Oro · +1% Daño',
      iconKind: 'johto',
    });
  }
  if (hoennCount >= 68) {
    damageBonusPct += 1.5;
    unlockedMilestones.push({
      id: 'col_hoenn_50',
      title: 'Hoenn 50%',
      bonusLabel: '+1.5% Daño',
      iconKind: 'hoenn',
    });
  }
  if (hoennCount >= 135) {
    expBonusPct += 2;
    damageBonusPct += 2.5;
    unlockedMilestones.push({
      id: 'col_hoenn_100',
      title: 'Hoenn 100%',
      bonusLabel: '+2% EXP · +2.5% Daño',
      iconKind: 'hoenn',
    });
  }
  if (shinyCount >= 5) {
    shinyRateBonusPct += 0.25;
    damageBonusPct += 0.5;
    unlockedMilestones.push({
      id: 'col_shiny_5',
      title: 'Shiny Dex (5)',
      bonusLabel: '+0.25% Shiny · +0.5% Daño',
      iconKind: 'shiny',
    });
  }
  if (shinyCount >= 15) {
    shinyRateBonusPct += 0.5;
    goldBonusPct += 1;
    unlockedMilestones.push({
      id: 'col_shiny_15',
      title: 'Shiny Dex (15)',
      bonusLabel: '+0.5% Shiny · +1% Oro',
      iconKind: 'shiny',
    });
  }

  return {
    kantoCount,
    kantoTotal: 151,
    johtoCount,
    johtoTotal: 100,
    hoennCount,
    hoennTotal: 135,
    shinyCount,
    expBonusPct: Math.round(expBonusPct * 100) / 100,
    goldBonusPct: Math.round(goldBonusPct * 100) / 100,
    damageBonusPct: Math.round(damageBonusPct * 100) / 100,
    shinyRateBonusPct: Math.round(shinyRateBonusPct * 100) / 100,
    unlockedMilestones,
  };
}

export function evaluateStoryProgress(id: string, ctx: MissionLiveContext): number {
  const badges = ctx.arenaState.defeatedLeaderIds.length;
  switch (id) {
    case 'story_1_first_hunt':
      return ctx.missions.totalDefeats;
    case 'story_2_first_capture':
      return ctx.missions.totalCaptures;
    case 'story_3_trainer_lv5':
      return ctx.playerLevel;
    case 'story_4_first_evo':
      return ctx.missions.totalEvolutions;
    case 'story_5_badge_brock':
      return ctx.arenaState.defeatedLeaderIds.includes('leader_brock') ? 1 : 0;
    case 'story_6_pokedex_20':
      return ctx.discoveredCount;
    case 'story_7_three_badges':
      return badges;
    case 'story_8_arena_wins':
      return ctx.missions.totalArenaWins;
    case 'story_9_johto_unlock':
      return ctx.playerLevel;
    case 'story_10_champion':
      return badges;
    default:
      return 0;
  }
}

export function evaluateDailyProgress(id: string, ctx: MissionLiveContext): number {
  const daily = ensureCurrentDailyMissions(ctx.missions).daily;
  switch (id) {
    case 'daily_defeats':
      return daily.defeats;
    case 'daily_captures':
      return daily.captures;
    case 'daily_arena':
      return daily.arenaWins;
    case 'daily_items':
      return daily.tmsOrItemsUsed;
    case 'daily_master':
      return daily.claimedIds.filter((c) => c !== 'daily_master').length;
    default:
      return 0;
  }
}

export function evaluateAchievementProgress(id: string, ctx: MissionLiveContext): number {
  switch (id) {
    case 'ach_slayer_50':
    case 'ach_slayer_250':
      return ctx.missions.totalDefeats;
    case 'ach_dex_40':
    case 'ach_dex_120':
      return ctx.discoveredCount;
    case 'ach_shiny':
      return ctx.creatures.some((c) => c.isShiny || c.hasRainbowGlow) ? 1 : 0;
    case 'ach_evo_5':
      return ctx.missions.totalEvolutions;
    case 'ach_elo_1300':
      return ctx.arenaState.elo;
    case 'ach_clan':
      return ctx.clanState.activeClan ? 1 : 0;
    case 'ach_world_boss':
      return ctx.missions.totalWorldBossWins ?? 0;
    default:
      return 0;
  }
}

export function evaluateCollectionProgress(id: string, ctx: MissionLiveContext): number {
  const shinyFromCreatures = Array.from(
    new Set(
      ctx.creatures
        .filter((c) => c.isShiny || c.hasRainbowGlow)
        .map((c) => c.speciesSlug)
    )
  ).length;
  const stats = computeCollectionBonuses(
    ctx.discoveredSpecies ?? [],
    []
  );
  const shinyTotal = Math.max(ctx.shinyDiscoveredCount ?? 0, shinyFromCreatures);
  switch (id) {
    case 'col_kanto_50':
    case 'col_kanto_100':
      return stats.kantoCount;
    case 'col_johto_50':
    case 'col_johto_100':
      return stats.johtoCount;
    case 'col_hoenn_50':
    case 'col_hoenn_100':
      return stats.hoennCount;
    case 'col_shiny_5':
    case 'col_shiny_15':
      return shinyTotal;
    default:
      return 0;
  }
}

export function getActiveGuidedStoryMission(ctx: MissionLiveContext): {
  def: MissionItemDef;
  progress: number;
  done: boolean;
} {
  for (const m of STORY_MISSIONS) {
    if (!ctx.missions.claimedStoryIds.includes(m.id)) {
      const progress = Math.min(m.target, evaluateStoryProgress(m.id, ctx));
      return { def: m, progress, done: progress >= m.target };
    }
  }
  const last = STORY_MISSIONS[STORY_MISSIONS.length - 1];
  return { def: last, progress: last.target, done: true };
}

export function countClaimableMissions(ctx: MissionLiveContext): number {
  const norm = ensureCurrentDailyMissions(ctx.missions);
  let total = 0;

  for (const m of STORY_MISSIONS) {
    if (!norm.claimedStoryIds.includes(m.id) && evaluateStoryProgress(m.id, ctx) >= m.target) {
      total += 1;
    }
  }
  for (const m of DAILY_MISSIONS) {
    if (!norm.daily.claimedIds.includes(m.id) && evaluateDailyProgress(m.id, ctx) >= m.target) {
      total += 1;
    }
  }
  for (const m of ACHIEVEMENT_MILESTONES) {
    if (
      !norm.claimedAchievementIds.includes(m.id) &&
      evaluateAchievementProgress(m.id, ctx) >= m.target
    ) {
      total += 1;
    }
  }
  const badgesCount = Math.min(LEAGUE_LEADERS.length, ctx.arenaState.defeatedLeaderIds.length);
  for (const m of BADGE_CASE_MILESTONES) {
    if (!norm.claimedBadgeRewardIds.includes(m.id) && badgesCount >= m.target) {
      total += 1;
    }
  }
  const claimedCollection = norm.claimedCollectionIds ?? [];
  for (const m of COLLECTION_MILESTONES) {
    if (!claimedCollection.includes(m.id) && evaluateCollectionProgress(m.id, ctx) >= m.target) {
      total += 1;
    }
  }
  return total;
}

export function formatMissionRewardSummary(reward: MissionRewardPayload): string[] {
  const parts: string[] = [];
  if (reward.gold) parts.push(`${reward.gold.toLocaleString('es-ES')} Oro`);
  if (reward.gems) parts.push(`${reward.gems} Gemas Rosadas`);
  if (reward.potions) parts.push(`${reward.potions}× Poción`);
  if (reward.superPotions) parts.push(`${reward.superPotions}× Súper Poción`);
  if (reward.masterKeys) parts.push(`${reward.masterKeys}× Llave Maestra`);
  if (reward.balls) {
    const names: Record<BallKind, string> = {
      poke: 'Poké Ball',
      great: 'Super Ball',
      ultra: 'Ultra Ball',
      premier: 'Premier Ball',
      master: 'Master Ball',
    };
    for (const [k, qty] of Object.entries(reward.balls)) {
      if (qty) parts.push(`${qty}× ${names[k as BallKind]}`);
    }
  }
  if (reward.passExp) parts.push(`+${reward.passExp} EXP Pase`);
  return parts;
}
