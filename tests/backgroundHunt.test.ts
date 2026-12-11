import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_AFK_HUNT_SECONDS,
  simulateBackgroundHuntElapsed,
  stepBackgroundAutoHunt,
} from '../src/engine/backgroundHuntEngine';
import {
  computeEquippedCreatureStats,
  createCreatureInstance,
  createDefaultBerries,
  createDefaultBoosts,
  createDefaultCandies,
  createDefaultEssences,
  createDefaultHeldItems,
  createDefaultRevives,
  createDefaultStatusHeals,
  createDefaultStones,
  HUNT_ZONES,
  POKEMON_BY_SLUG,
  POKEMON_LIST,
} from '../src/data/worldData';
import { HelperConfig, InventoryState, WildMonsterEntity } from '../src/data/gameTypes';
import {
  AURA_CATALOG,
  BOX_BACKPACK_CATALOG,
  BOX_BASE_CAPACITY,
  CAR_MOUNT_COLORS,
  CHRISTMAS_HORSE_GEM_COST,
  createDefaultSantaEventState,
  getMaxBoxCapacity,
  HELD_ITEM_ORDER,
  HELD_ITEMS_CATALOG,
  HUD_BANNER_CATALOG,
  normalizeSantaEventState,
  OUTFIT_CATALOG,
  PROFESSION_CRAFT_DURATION_MS,
  PROFESSION_MIN_TRAINER_LEVEL,
  PROFESSION_MISSIONS,
  rollProfessionMaterialDrop,
  rollRandomWelcomeHeldItem,
  rollSantaCandyDrop,
  SANTA_CANDY_DEFS,
  SANTA_EVENT_PHASES,
  VIP_MOUNT_CATALOG,
} from '../src/data/itemsCatalog';

function makeTestInventory(overrides: Partial<InventoryState> = {}): InventoryState {
  return {
    potions: 25,
    superPotions: 10,
    balls: {
      poke: 40,
      great: 30,
      ultra: 15,
      premier: 5,
      master: 0,
    },
    stones: createDefaultStones(),
    essences: createDefaultEssences(),
    candies: createDefaultCandies(),
    berries: createDefaultBerries(),
    tms: {},
    heldItems: createDefaultHeldItems(),
    revives: createDefaultRevives(),
    statusHeals: createDefaultStatusHeals(),
    boosts: createDefaultBoosts(),
    materials: [],
    masterKeys: 0,
    ...overrides,
  };
}

const DEFAULT_TEST_HELPER: HelperConfig = {
  enabled: true,
  autoHunt: true,
  autoCapture: false,
  autoCaptureFilter: { mode: 'all', rarities: ['NORMAL', 'RARO', 'ÉPICO', 'LEGENDARIO', 'SHINY'], minIvPct: 0 },
  autoCaptureNormal: false,
  normalBall: 'great',
  normalFilter: { mode: 'all', rarities: ['NORMAL', 'RARO', 'ÉPICO', 'LEGENDARIO'], minIvPct: 0 },
  autoCaptureShiny: false,
  shinyBall: 'ultra',
  shinyMinIvPct: 0,
  autoPotion: true,
  autoPotionChoice: 'smart',
  selectedBall: 'great',
  downgradeBall: true,
  autoHealPct: 45,
  autoRevive: false,
  selectedRevive: 'revive_50',
  downgradeRevive: true,
  autoStatusHeal: true,
};

function makeSeededRng(seed = 123456): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('stepBackgroundAutoHunt moves hero toward nearest alive wild monster and locks target in range', () => {
  const zone = HUNT_ZONES.find((z) => !z.isSafeHub && z.id !== 'world_boss_arena')!;
  const hero = createCreatureInstance('charizard', 30, { inTeam: true });
  const wild: WildMonsterEntity = {
    uid: 'wild-1',
    speciesSlug: 'pidgey',
    level: 5,
    hp: 100,
    maxHp: 100,
    x: 680,
    y: 420,
    homeX: 680,
    homeY: 420,
    vx: 0,
    vy: 0,
    isShiny: false,
    rarity: 'NORMAL',
    rarityBonusPct: 0,
    statPower: { atk: 12, def: 8, vel: 14, goldDrop: 80, expGain: 75 },
    respawnAt: 0,
    hitFlashUntil: 0,
    attackBobUntil: 0,
    critImpactUntil: 0,
  };

  const step1 = stepBackgroundAutoHunt({
    dtSec: 0.5,
    zone,
    activeCreature: hero,
    activeVel: 60,
    wildMonsters: [wild],
    heroPos: { x: 400, y: 420 },
    companionPos: { x: 340, y: 420, facingLeft: false },
    currentTargetUid: null,
    nowEpoch: Date.now(),
  });

  assert.ok(step1.heroX > 400, 'Hero should advance right toward target');
  assert.equal(step1.facing, 'right');

  const stepClose = stepBackgroundAutoHunt({
    dtSec: 0.5,
    zone,
    activeCreature: hero,
    activeVel: 60,
    wildMonsters: [wild],
    heroPos: { x: 560, y: 420 },
    companionPos: { x: 500, y: 420, facingLeft: false },
    currentTargetUid: null,
    nowEpoch: Date.now(),
  });

  assert.equal(stepClose.targetUid, 'wild-1', 'Target should lock when within engagement range');
});

test('stepBackgroundAutoHunt prioritizes eligible defeated capture target', () => {
  const zone = HUNT_ZONES.find((z) => !z.isSafeHub && z.id !== 'world_boss_arena')!;
  const hero = createCreatureInstance('pikachu', 20, { inTeam: true });
  const now = Date.now();
  const defeatedWild: WildMonsterEntity = {
    uid: 'wild-cap',
    speciesSlug: 'rattata',
    level: 4,
    hp: 0,
    maxHp: 90,
    x: 520,
    y: 410,
    homeX: 520,
    homeY: 410,
    vx: 0,
    vy: 0,
    isShiny: true,
    rarity: 'SHINY',
    rarityBonusPct: 45,
    statPower: { atk: 10, def: 6, vel: 12, goldDrop: 90, expGain: 80 },
    respawnAt: 0,
    captureUntil: now + 5000,
    captureAttempted: false,
    hitFlashUntil: 0,
    attackBobUntil: 0,
    critImpactUntil: 0,
  };

  const res = stepBackgroundAutoHunt({
    dtSec: 0.45,
    zone,
    activeCreature: hero,
    activeVel: 45,
    wildMonsters: [defeatedWild],
    heroPos: { x: 450, y: 410 },
    companionPos: { x: 390, y: 410, facingLeft: false },
    currentTargetUid: null,
    nowEpoch: now,
    isAutoCaptureEligible: () => true,
  });

  assert.equal(res.pendingCaptureUid, 'wild-cap');
  assert.equal(res.targetUid, 'wild-cap');
});

test('simulateBackgroundHuntElapsed awards proportional rewards for background_tab vs offline_afk and enforces 4h cap', () => {
  const zone = HUNT_ZONES.find((z) => !z.isSafeHub && z.id !== 'world_boss_arena')!;
  const pool = POKEMON_LIST.filter((p) => !p.isLegendary).slice(0, 6);
  const hero = createCreatureInstance('charizard', 35, { inTeam: true });

  const commonInput = {
    elapsedSec: 600, // 10 minutes
    zone,
    zonePool: pool,
    activeCreature: hero,
    teamOtherAliveCount: 2,
    playerLevel: 25,
    inventory: makeTestInventory(),
    helper: DEFAULT_TEST_HELPER,
    activeBoosts: { poke_exp: null, trainer_exp: null, capture: null, shiny: null },
    isVipActive: false,
    goldBonusMult: 1,
    expBonusMult: 1,
    stoneDropMult: 1,
    shinyBonusPct: 0,
    captureBonusPct: 0,
    creaturesCount: 3,
    maxStorageCapacity: 300,
    nowMs: 1_700_000_000_000,
  };

  const bgRes = simulateBackgroundHuntElapsed({
    ...commonInput,
    mode: 'background_tab',
    rng: makeSeededRng(42),
  });
  const afkRes = simulateBackgroundHuntElapsed({
    ...commonInput,
    mode: 'offline_afk',
    rng: makeSeededRng(42),
  });

  assert.ok(bgRes.defeatedCount > 50, '10 min background hunt should defeat dozens of monsters');
  assert.ok(bgRes.goldEarned > 0 && bgRes.pokeExpLeader > 0);
  assert.ok(bgRes.pokeExpSharedEach > 0, 'Team share EXP should be awarded');
  assert.ok(
    bgRes.defeatedCount >= afkRes.defeatedCount,
    'Active tab background mode (94%) should yield >= offline AFK (80%)'
  );

  // Enforce 4-hour max cap even for huge elapsed values
  const capped = simulateBackgroundHuntElapsed({
    ...commonInput,
    elapsedSec: 999_999,
    mode: 'offline_afk',
    rng: makeSeededRng(7),
  });
  assert.equal(capped.summary.elapsedSec, MAX_AFK_HUNT_SECONDS);
  assert.ok(capped.defeatedCount <= 3600);
});

test('simulateBackgroundHuntElapsed skips safe hubs and handles low-HP / tough-zone safety limit', () => {
  const safeZone = HUNT_ZONES.find((z) => z.isSafeHub)!;
  const highZone = [...HUNT_ZONES].reverse().find((z) => !z.isSafeHub && z.id !== 'world_boss_arena')!;
  const pool = POKEMON_LIST.filter((p) => !p.isLegendary).slice(0, 5);
  const weakHero = createCreatureInstance('bulbasaur', 3, { inTeam: true });

  const safeRes = simulateBackgroundHuntElapsed({
    elapsedSec: 300,
    mode: 'background_tab',
    zone: safeZone,
    zonePool: pool,
    activeCreature: weakHero,
    teamOtherAliveCount: 0,
    playerLevel: 1,
    inventory: makeTestInventory(),
    helper: DEFAULT_TEST_HELPER,
    activeBoosts: { poke_exp: null, trainer_exp: null, capture: null, shiny: null },
    isVipActive: false,
    goldBonusMult: 1,
    expBonusMult: 1,
    stoneDropMult: 1,
    shinyBonusPct: 0,
    captureBonusPct: 0,
    creaturesCount: 1,
    maxStorageCapacity: 300,
    rng: makeSeededRng(99),
  });
  assert.equal(safeRes.defeatedCount, 0);

  // Very weak lvl 3 hero in highest zone with 0 potions stops before infinite death
  const toughRes = simulateBackgroundHuntElapsed({
    elapsedSec: 1800,
    mode: 'offline_afk',
    zone: highZone,
    zonePool: pool,
    activeCreature: weakHero,
    teamOtherAliveCount: 0,
    playerLevel: 3,
    inventory: makeTestInventory({ potions: 0, superPotions: 0 }),
    helper: DEFAULT_TEST_HELPER,
    activeBoosts: { poke_exp: null, trainer_exp: null, capture: null, shiny: null },
    isVipActive: false,
    goldBonusMult: 1,
    expBonusMult: 1,
    stoneDropMult: 1,
    shinyBonusPct: 0,
    captureBonusPct: 0,
    creaturesCount: 1,
    maxStorageCapacity: 300,
    rng: makeSeededRng(99),
  });
  assert.ok(toughRes.faintedWarning, 'Weak Pokémon in end-game zone without potions should trigger safety stop');
  assert.ok(toughRes.resultingActiveHp >= 1, 'Should survive with safety floor HP >= 1');
});

test('simulateBackgroundHuntElapsed performs VIP auto-captures and respects ball inventory', () => {
  const zone = HUNT_ZONES.find((z) => !z.isSafeHub && z.id !== 'world_boss_arena')!;
  const pool = [POKEMON_BY_SLUG.pidgey, POKEMON_BY_SLUG.rattata].filter(Boolean);
  const hero = createCreatureInstance('charizard', 50, { inTeam: true });

  const res = simulateBackgroundHuntElapsed({
    elapsedSec: 900,
    mode: 'background_tab',
    zone,
    zonePool: pool,
    activeCreature: hero,
    teamOtherAliveCount: 0,
    playerLevel: 40,
    inventory: makeTestInventory({
      balls: { poke: 0, great: 12, ultra: 5, premier: 0, master: 0 },
    }),
    helper: {
      ...DEFAULT_TEST_HELPER,
      autoCaptureNormal: true,
      normalBall: 'great',
      autoCaptureShiny: true,
      shinyBall: 'ultra',
    },
    activeBoosts: { poke_exp: null, trainer_exp: null, capture: null, shiny: null },
    isVipActive: true,
    goldBonusMult: 1,
    expBonusMult: 1,
    stoneDropMult: 1,
    shinyBonusPct: 5,
    captureBonusPct: 10,
    creaturesCount: 5,
    maxStorageCapacity: 300,
    rng: makeSeededRng(777),
  });

  const usedTotal = Object.values(res.ballsConsumed).reduce((a, b) => a + (b ?? 0), 0);
  assert.ok(usedTotal > 0, 'VIP auto-capture should consume balls');
  assert.ok((res.ballsConsumed.great ?? 0) <= 12, 'Should never consume more balls than owned');
  assert.ok(res.capturedCreatures.length > 0 && res.capturedCreatures.length <= 18);
});

test('item_expert_belt boosts VEL by 18% and increases background hunt kills against weak types', () => {
  const zone = HUNT_ZONES.find((z) => !z.isSafeHub && z.id !== 'world_boss_arena')!;
  const pool = [POKEMON_BY_SLUG.bulbasaur].filter(Boolean);
  const baseHero = createCreatureInstance('charizard', 25, { inTeam: true, equippedItems: [null, null] });
  const beltHero = createCreatureInstance('charizard', 25, {
    ...baseHero,
    equippedItems: ['item_expert_belt', null],
  });

  const sp = POKEMON_BY_SLUG.charizard;
  const baseStats = computeEquippedCreatureStats(baseHero, sp);
  const beltStats = computeEquippedCreatureStats(beltHero, sp);
  assert.equal(beltStats.vel, Math.round(baseStats.vel * 1.18));

  const common = {
    elapsedSec: 1800,
    mode: 'background_tab' as const,
    zone,
    zonePool: pool,
    teamOtherAliveCount: 0,
    playerLevel: 25,
    inventory: makeTestInventory(),
    helper: DEFAULT_TEST_HELPER,
    activeBoosts: { poke_exp: null, trainer_exp: null, capture: null, shiny: null },
    isVipActive: false,
    goldBonusMult: 1,
    expBonusMult: 1,
    stoneDropMult: 1,
    shinyBonusPct: 0,
    captureBonusPct: 0,
    creaturesCount: 1,
    maxStorageCapacity: 300,
  };
  const noBeltRes = simulateBackgroundHuntElapsed({ ...common, activeCreature: baseHero, rng: makeSeededRng(10) });
  const beltRes = simulateBackgroundHuntElapsed({ ...common, activeCreature: beltHero, rng: makeSeededRng(10) });
  assert.ok(beltRes.defeatedCount >= noBeltRes.defeatedCount);
});

test('Professions: background Hunt drops craft materials and preserves Pink-Gem exclusives', () => {
  const zone = HUNT_ZONES.find((z) => !z.isSafeHub && z.id !== 'world_boss_arena')!;
  const pool = [POKEMON_BY_SLUG.bulbasaur, POKEMON_BY_SLUG.pikachu].filter(Boolean);
  const hero = createCreatureInstance('charizard', 45, { inTeam: true });

  const sim = simulateBackgroundHuntElapsed({
    elapsedSec: 1800,
    mode: 'background_tab',
    zone,
    zonePool: pool,
    activeCreature: hero,
    teamOtherAliveCount: 0,
    playerLevel: 35,
    inventory: makeTestInventory(),
    helper: DEFAULT_TEST_HELPER,
    activeBoosts: { poke_exp: null, trainer_exp: null, capture: null, shiny: null },
    isVipActive: false,
    goldBonusMult: 1,
    expBonusMult: 1,
    stoneDropMult: 1,
    shinyBonusPct: 0,
    captureBonusPct: 0,
    creaturesCount: 1,
    maxStorageCapacity: 300,
    rng: makeSeededRng(1234),
  });

  const totalMaterials = sim.gainedInventory.materials.reduce((acc, m) => acc + m.count, 0);
  assert.ok(totalMaterials > 0, '30 min Hunt simulation should drop Profession materials');
  assert.ok(totalMaterials <= 40, 'Scarce material drop rate should keep 30m yield balanced');
  assert.ok(typeof sim.summary.captureStatusNote === 'string' && sim.summary.captureStatusNote.length > 0);
  assert.ok(Array.isArray(sim.summary.capturedDetails));

  const directDrop = rollProfessionMaterialDrop(['ELÉCTRICO'], 'LEGENDARIO', true, 1, () => 0.05);
  assert.ok(directDrop !== null, 'rollProfessionMaterialDrop should return a material on low roll');
  const normalHighRoll = rollProfessionMaterialDrop(['NORMAL'], 'NORMAL', false, 1, () => 0.05);
  assert.equal(normalHighRoll, null, 'Normal encounter roll >= 1.5% should not drop profession materials');

  const rewardIds = new Set(PROFESSION_MISSIONS.map((m) => m.rewardId));
  // Excluded Auras (Pink Gems only)
  assert.equal(rewardIds.has('power_gold'), false);
  assert.equal(rewardIds.has('power_obsidian'), false);
  // Included Auras
  assert.equal(rewardIds.has('power_cyan'), true);
  assert.equal(rewardIds.has('power_crimson'), true);
  assert.equal(rewardIds.has('power_violet'), true);
  // Excluded Banners (3 Pink Gems only)
  assert.equal(rewardIds.has('blizzard'), false);
  assert.equal(rewardIds.has('lava'), false);
  assert.equal(rewardIds.has('dark_storm'), false);
  assert.equal(rewardIds.has('meadow'), true);
  assert.equal(rewardIds.has('meteor_shower'), true);
  assert.equal(
    HUD_BANNER_CATALOG.some((b) => b.id === 'meteor_shower'),
    true,
    'meteor_shower banner must exist in HUD_BANNER_CATALOG'
  );
  // Excluded Held Items (3 Pink Gems only)
  assert.equal(rewardIds.has('item_life_orb'), false);
  assert.equal(rewardIds.has('item_focus_sash'), false);
  assert.equal(rewardIds.has('item_expert_belt'), false);
  // Included Held Items
  assert.equal(rewardIds.has('item_leftovers'), true);
  assert.equal(rewardIds.has('item_rocky_helmet'), true);
  assert.equal(rewardIds.has('item_choice_band'), true);
  // Scientist Poké Ball crafting missions (accessible thresholds + batch output)
  const scientistBallIds = ['poke', 'great', 'ultra', 'premier', 'master'];
  for (const ballId of scientistBallIds) {
    const ballMission = PROFESSION_MISSIONS.find(
      (m) => m.profession === 'scientist' && m.category === 'ball' && m.rewardId === ballId
    );
    assert.ok(ballMission, `Scientist mission for ${ballId} ball should exist`);
    assert.equal(ballMission.repeatable, true);
    assert.ok((ballMission.rewardCount ?? 0) >= 1);
  }
  const pokeBallMission = PROFESSION_MISSIONS.find((m) => m.id === 'prof_ball_poke');
  assert.ok(pokeBallMission && (pokeBallMission.minDefeats ?? 0) <= 15);
  assert.equal(PROFESSION_MIN_TRAINER_LEVEL, 50);
  assert.equal(PROFESSION_CRAFT_DURATION_MS, 5 * 60 * 1000);
  assert.ok(
    PROFESSION_MISSIONS.every((m) => (m.minDefeats ?? 0) >= 10),
    'All profession missions should enforce Hunt defeat gates (>= 10)'
  );
  assert.ok(
    PROFESSION_MISSIONS.filter((m) => m.profession === 'scientist').every((m) => m.category === 'ball'),
    'Scientist recipes must all be Poké Balls (exempt from 5-min timer)'
  );
  assert.ok(
    PROFESSION_MISSIONS.filter((m) => m.profession !== 'scientist').every((m) => m.category !== 'ball'),
    'Stylist and Inventor crafts are subject to the 5-min crafting duration'
  );
});

test('new Armada, Doctor, and Brawler outfits plus Blue/Red/Fuchsia shadow auras are registered cleanly', () => {
  for (const id of ['armada', 'doctor', 'brawler'] as const) {
    const def = OUTFIT_CATALOG.find((o) => o.id === id);
    assert.ok(def, `Missing outfit ${id} in OUTFIT_CATALOG`);
    assert.ok(def.gemCost > 0);
    assert.ok(def.layersMale.length >= 3 && def.layersFemale.length >= 3);
  }

  const baseShadow = AURA_CATALOG.find((a) => a.id === 'power_obsidian');
  assert.ok(baseShadow);
  for (const id of ['shadow_blue', 'shadow_red', 'shadow_fuchsia'] as const) {
    const aura = AURA_CATALOG.find((a) => a.id === id);
    assert.ok(aura, `Missing shadow aura ${id} in AURA_CATALOG`);
    assert.equal(aura.gemCost, baseShadow.gemCost, `${id} should match power_obsidian gemCost`);
    assert.equal(
      PROFESSION_MISSIONS.some((m) => m.category === 'aura' && m.rewardId === id),
      false,
      `${id} should remain Gemas Rosadas exclusive`
    );
  }
});

test('offline hunt significantly lowers normal Poke Ball drop rate compared to 22%', () => {
  const earlyZone = HUNT_ZONES.find((z) => !z.isSafeHub && z.id !== 'world_boss_arena')!;
  const lowBstPool = POKEMON_LIST.filter((p) => !p.isLegendary && p.bst < 360).slice(0, 6);
  const hero = createCreatureInstance('charizard', 60, { inTeam: true });
  const sim = simulateBackgroundHuntElapsed({
    elapsedSec: 3600,
    mode: 'offline_afk',
    zone: earlyZone,
    zonePool: lowBstPool,
    activeCreature: hero,
    teamOtherAliveCount: 1,
    playerLevel: 25,
    inventory: makeTestInventory(),
    helper: { ...DEFAULT_TEST_HELPER, autoHunt: true, autoCapture: false },
    activeBoosts: { poke_exp: null, trainer_exp: null, capture: null, shiny: null },
    isVipActive: false,
    goldBonusMult: 1,
    expBonusMult: 1,
    stoneDropMult: 1,
    shinyBonusPct: 0,
    captureBonusPct: 0,
    creaturesCount: 1,
    maxStorageCapacity: 300,
    nowMs: 1_700_000_000_000,
    rng: makeSeededRng(778899),
  });
  const pokeBallsDropped = sim.gainedInventory.balls.poke ?? 0;
  const rate = pokeBallsDropped / Math.max(1, sim.defeatedCount);
  assert.ok(sim.defeatedCount >= 50, `Expected sufficient defeats, got ${sim.defeatedCount}`);
  assert.ok(rate < 0.13, `Expected reduced normal Poke Ball rate (< 13%), got ${(rate * 100).toFixed(1)}%`);
});

test('rollRandomWelcomeHeldItem uniformly selects valid equipment across boundaries', () => {
  const first = rollRandomWelcomeHeldItem(() => 0);
  const last = rollRandomWelcomeHeldItem(() => 0.999999);
  assert.equal(first, HELD_ITEM_ORDER[0]);
  assert.equal(last, HELD_ITEM_ORDER[HELD_ITEM_ORDER.length - 1]);
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    const id = rollRandomWelcomeHeldItem(() => i / 40);
    assert.ok(HELD_ITEMS_CATALOG[id], `Invalid held item rolled: ${id}`);
    seen.add(id);
  }
  assert.equal(seen.size, HELD_ITEM_ORDER.length);
});

test('updated Pink Gem catalog prices match balanced store and wardrobe tiers', () => {
  for (const auraId of ['power_obsidian', 'shadow_blue', 'shadow_red', 'shadow_fuchsia'] as const) {
    const aura = AURA_CATALOG.find((a) => a.id === auraId);
    assert.equal(aura?.gemCost, 15, `${auraId} should cost 15 Pink Gems`);
  }

  for (const outfitId of [
    'pikachu_hoodie',
    'astronaut',
    'doctor',
    'armada',
    'pirate',
    'brawler',
  ] as const) {
    const outfit = OUTFIT_CATALOG.find((o) => o.id === outfitId);
    assert.equal(outfit?.gemCost, 30, `${outfitId} should cost 30 Pink Gems`);
  }

  const pokeAce = OUTFIT_CATALOG.find((o) => o.id === 'poke_ace');
  assert.equal(pokeAce?.gemCost, 25, 'poke_ace (As Estelar) should cost 25 Pink Gems');

  for (const heldId of HELD_ITEM_ORDER) {
    assert.equal(HELD_ITEMS_CATALOG[heldId].gemCost, 12, `${heldId} should cost 12 Pink Gems`);
  }
});

test('Santa Event 3-phase candy heist, Phase 2 christmas_eve banner reward, convertible car colors, and 35-gem Santa suit are properly configured', () => {
  const santaSuit = OUTFIT_CATALOG.find((o) => o.id === 'santa_noel');
  assert.ok(santaSuit, 'santa_noel outfit should be present in OUTFIT_CATALOG');
  assert.equal(santaSuit.gemCost, 35, 'santa_noel should cost 35 Pink Gems');
  assert.ok(santaSuit.layersMale.length >= 3 && santaSuit.layersFemale.length >= 3);

  assert.ok(
    HUD_BANNER_CATALOG.some((b) => b.id === 'christmas_eve'),
    'christmas_eve Christmas banner must exist in HUD_BANNER_CATALOG'
  );

  assert.deepEqual(
    CAR_MOUNT_COLORS.map((c) => c.id),
    ['red', 'blue', 'white', 'green']
  );

  assert.equal(SANTA_EVENT_PHASES.length, 3);
  assert.deepEqual(
    SANTA_EVENT_PHASES.map((p) => ({
      phase: p.phase,
      target: p.targetElement,
      count: p.requiredCount,
      candy: p.candyId,
      banner: p.rewards.unlocksBannerId ?? null,
      car: Boolean(p.rewards.unlocksCarMount),
    })),
    [
      { phase: 1, target: 'PLANTA', count: 3, candy: 'candy_mint', banner: null, car: false },
      { phase: 2, target: 'ELÉCTRICO', count: 4, candy: 'candy_star', banner: 'christmas_eve', car: false },
      { phase: 3, target: 'HIELO', count: 5, candy: 'candy_ruby', banner: null, car: true },
    ]
  );

  const initial = createDefaultSantaEventState();
  assert.equal(rollSantaCandyDrop(['PLANTA'], initial, false, () => 0.01), 'candy_mint');
  assert.equal(rollSantaCandyDrop(['PLANTA'], initial, false, () => 0.5), null);
  assert.equal(rollSantaCandyDrop(['FUEGO'], initial, false, () => 0.001), null);
  assert.equal(rollSantaCandyDrop(['HIELO'], initial, true, () => 0.045), 'candy_ruby');
  assert.equal(rollSantaCandyDrop(['HIELO'], initial, false, () => 0.045), null);

  const capped = normalizeSantaEventState({
    candies: { candy_mint: 3, candy_star: 99, candy_ruby: -4 },
    claimedPhases: [3, 1, 1, 99],
  });
  assert.deepEqual(capped.candies, { candy_mint: 3, candy_star: 4, candy_ruby: 0 });
  assert.deepEqual(capped.claimedPhases, [1, 3]);
  assert.equal(rollSantaCandyDrop(['PLANTA'], capped, false, () => 0.001), null);
  assert.equal(rollSantaCandyDrop(['ELÉCTRICO'], capped, false, () => 0.001), null);
  assert.equal(rollSantaCandyDrop(['HIELO'], capped, false, () => 0.001), null);

  for (const def of Object.values(SANTA_CANDY_DEFS)) {
    assert.ok(
      def.name.includes('Navideño'),
      `Santa candy ${def.id} (${def.name}) should clearly include Navideño to avoid confusion with regular stat candies`
    );
  }
});

test('PC Box base capacity is 100, VIP backpacks add 50/100 slots for 10/20 gems, and Christmas Horse mount is 25 gems', () => {
  assert.equal(BOX_BASE_CAPACITY, 100);
  assert.equal(getMaxBoxCapacity([]), 100);
  assert.equal(getMaxBoxCapacity(['box_bag_50']), 150);
  assert.equal(getMaxBoxCapacity(['box_bag_100']), 200);
  assert.equal(getMaxBoxCapacity(['box_bag_50', 'box_bag_100']), 250);

  const bag50 = BOX_BACKPACK_CATALOG.find((b) => b.id === 'box_bag_50');
  const bag100 = BOX_BACKPACK_CATALOG.find((b) => b.id === 'box_bag_100');
  assert.ok(bag50 && bag100);
  assert.equal(bag50.extraSlots, 50);
  assert.equal(bag50.gemCost, 10);
  assert.equal(bag100.extraSlots, 100);
  assert.equal(bag100.gemCost, 20);

  assert.equal(CHRISTMAS_HORSE_GEM_COST, 25);
  assert.equal(VIP_MOUNT_CATALOG[0].id, 'christmas_horse');
  assert.equal(VIP_MOUNT_CATALOG[0].gemCost, 25);
});





