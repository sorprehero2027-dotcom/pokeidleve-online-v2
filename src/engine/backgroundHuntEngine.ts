import {
  ActiveBoostState,
  BallKind,
  BerryId,
  CreatureInstance,
  ElementType,
  EvoStoneId,
  FacingDirection,
  HelperConfig,
  HuntSessionDropEntry,
  HuntZoneDef,
  InventoryState,
  PokemonSpeciesDef,
  RarityTier,
  SantaCandyKind,
  SantaEventProgressState,
  WildMonsterEntity,
} from '../data/gameTypes';
import {
  EVO_STONES_CATALOG,
  elementToStoneId,
} from '../data/evolutionData';
import {
  BERRIES_CATALOG,
  BERRY_ORDER,
  rollProfessionMaterialDrop,
  rollSantaCandyDrop,
  SANTA_CANDY_DEFS,
  selectHuntTmDrop,
  TM_BY_ID,
} from '../data/itemsCatalog';
import { getTypeEffectiveness } from '../data/typeChart';
import {
  BALL_CONFIG,
  computeEquippedCreatureStats,
  computeWildCombatStats,
  createCreatureInstance,
  createDefaultCandies,
  getCreatureCombatSkills,
  POKEMON_BY_SLUG,
} from '../data/worldData';
import {
  getRiverCenterAt,
  isPointInRiverChannel,
} from '../data/worldCollision';

export const MAX_AFK_HUNT_SECONDS = 4 * 3600; // 4 horas máximas acumulables
export const MIN_BACKGROUND_CATCHUP_SECONDS = 4; // Mínimo para compensar pestaña frenada
export const MIN_OFFLINE_AFK_CLAIM_SECONDS = 10; // Mínimo para reclamo AFK tras cerrar/recargar

export interface AfkHuntCheckpoint {
  zoneId: string;
  autoHuntActive: boolean;
  lastActiveAt: number;
}

export interface BackgroundHuntCapturedDetail {
  speciesSlug: string;
  name: string;
  level: number;
  isShiny: boolean;
  rarity: RarityTier;
  ivPct: number;
  ball: BallKind;
}

export interface BackgroundHuntSummary {
  id: string;
  mode: 'background_tab' | 'offline_afk';
  zoneId: string;
  zoneName: string;
  elapsedSec: number;
  defeatedCount: number;
  goldEarned: number;
  pokeExpEarned: number;
  trainerExpEarned: number;
  potionsUsed: number;
  superPotionsUsed: number;
  ballsUsed: number;
  capturedCount: number;
  capturedNames: string[];
  capturedDetails?: BackgroundHuntCapturedDetail[];
  autoCaptureActive?: boolean;
  captureStatusNote?: string;
  drops: HuntSessionDropEntry[];
  faintedWarning: boolean;
  createdAt: number;
}

export interface BackgroundHuntSimInput {
  elapsedSec: number;
  mode: 'background_tab' | 'offline_afk';
  zone: HuntZoneDef;
  zonePool: PokemonSpeciesDef[];
  activeCreature: CreatureInstance;
  teamOtherAliveCount: number;
  playerLevel: number;
  inventory: InventoryState;
  helper: HelperConfig;
  activeBoosts: ActiveBoostState;
  isVipActive: boolean;
  goldBonusMult: number;
  expBonusMult: number;
  stoneDropMult: number;
  shinyBonusPct: number;
  captureBonusPct: number;
  creaturesCount: number;
  maxStorageCapacity: number;
  santaEvent?: SantaEventProgressState;
  nowMs?: number;
  rng?: () => number;
}

export interface BackgroundHuntSimResult {
  summary: BackgroundHuntSummary;
  goldEarned: number;
  pokeExpLeader: number;
  pokeExpSharedEach: number;
  totalPokeExpEarned: number;
  trainerExpGain: number;
  passExpGain: number;
  defeatedCount: number;
  clanContributionGain: number;
  potionsConsumed: number;
  superPotionsConsumed: number;
  ballsConsumed: Partial<Record<BallKind, number>>;
  gainedInventory: {
    potions: number;
    balls: Partial<Record<BallKind, number>>;
    essences: Partial<Record<ElementType, number>>;
    candies: Partial<Record<ElementType, number>>;
    stones: Partial<Record<EvoStoneId | 'stone_shiny', number>>;
    berries: Partial<Record<BerryId, number>>;
    tms: Record<string, number>;
    materials: InventoryState['materials'];
  };
  gainedSantaCandies: Partial<Record<SantaCandyKind, number>>;
  dropItemsForSession: HuntSessionDropEntry[];
  capturedCreatures: CreatureInstance[];
  discoveredSlugs: string[];
  shinyDiscoveredSlugs: string[];
  resultingActiveHp: number;
  faintedWarning: boolean;
}

export interface BackgroundStepParams {
  dtSec: number;
  zone: HuntZoneDef;
  activeCreature: CreatureInstance;
  activeVel: number;
  wildMonsters: WildMonsterEntity[];
  heroPos: { x: number; y: number };
  companionPos: { x: number; y: number; facingLeft: boolean };
  currentTargetUid: string | null;
  nowEpoch: number;
  isAutoCaptureEligible?: (m: WildMonsterEntity) => boolean;
}

export interface BackgroundStepResult {
  heroX: number;
  heroY: number;
  facing: FacingDirection;
  compX: number;
  compY: number;
  compFacingLeft: boolean;
  targetUid: string | null;
  pendingCaptureUid: string | null;
}

function isBlockedWaterCoord(zone: HuntZoneDef, x: number, y: number): boolean {
  for (const rv of zone.rivers) {
    const onBridge = zone.bridges.some((b) => {
      const span = 72 * (b.scale ?? 1);
      return Math.abs(x - b.x) <= span && Math.abs(y - b.y) <= span;
    });
    if (onBridge) continue;
    if (isPointInRiverChannel(rv, x, y, 0)) {
      return true;
    }
  }
  return false;
}

function steerViaZoneBridge(
  zone: HuntZoneDef,
  hx: number,
  hy: number,
  destX: number,
  destY: number
): { x: number; y: number } {
  for (const rv of zone.rivers) {
    if (rv.shape === 'pond') continue;
    if (rv.h > rv.w) {
      const riverHeroX = getRiverCenterAt(rv, hy);
      const riverDestX = getRiverCenterAt(rv, destY);
      const crossesX =
        (hx < riverHeroX - 24 && destX > riverDestX + 24) ||
        (hx > riverHeroX + 24 && destX < riverDestX - 24);
      if (crossesX && zone.bridges.length > 0) {
        let bestBr = zone.bridges[0];
        let bestScore = Infinity;
        for (const br of zone.bridges) {
          const s =
            Math.hypot(br.x - hx, br.y - hy) + Math.hypot(destX - br.x, destY - br.y);
          if (s < bestScore) {
            bestScore = s;
            bestBr = br;
          }
        }
        if (Math.abs(hy - bestBr.y) > 26 || Math.abs(hx - bestBr.x) > 45) {
          return { x: bestBr.x, y: bestBr.y };
        }
      }
    } else {
      const riverHeroY = getRiverCenterAt(rv, hx);
      const riverDestY = getRiverCenterAt(rv, destX);
      const crossesY =
        (hy < riverHeroY - 24 && destY > riverDestY + 24) ||
        (hy > riverHeroY + 24 && destY < riverDestY - 24);
      if (crossesY && zone.bridges.length > 0) {
        let bestBr = zone.bridges[0];
        let bestScore = Infinity;
        for (const br of zone.bridges) {
          const s =
            Math.hypot(br.x - hx, br.y - hy) + Math.hypot(destX - br.x, destY - br.y);
          if (s < bestScore) {
            bestScore = s;
            bestBr = br;
          }
        }
        if (Math.abs(hx - bestBr.x) > 26 || Math.abs(hy - bestBr.y) > 45) {
          return { x: bestBr.x, y: bestBr.y };
        }
      }
    }
  }
  return { x: destX, y: destY };
}

/**
 * Advances trainer + companion positioning & target locking when the browser tab is hidden
 * and requestAnimationFrame is paused (driven by a Web Worker tick).
 */
export function stepBackgroundAutoHunt(
  params: BackgroundStepParams
): BackgroundStepResult {
  const {
    dtSec,
    zone,
    activeCreature,
    activeVel,
    wildMonsters,
    heroPos,
    companionPos,
    currentTargetUid,
    nowEpoch,
    isAutoCaptureEligible,
  } = params;

  const dt = Math.max(0.05, Math.min(2.0, dtSec));
  let hx = heroPos.x;
  let hy = heroPos.y;
  let facing: FacingDirection = companionPos.facingLeft ? 'left' : 'right';

  // Priority 0: pending capture
  let pendingCapture: WildMonsterEntity | null = null;
  if (isAutoCaptureEligible) {
    let bestCapDist = 360;
    for (const m of wildMonsters) {
      if (
        m.hp === 0 &&
        m.respawnAt === 0 &&
        !m.captureAttempted &&
        (m.captureUntil ?? 0) > nowEpoch &&
        isAutoCaptureEligible(m)
      ) {
        const d = Math.hypot(m.x - hx, m.y - hy);
        if (d < bestCapDist) {
          bestCapDist = d;
          pendingCapture = m;
        }
      }
    }
  }

  if (pendingCapture) {
    return {
      heroX: hx,
      heroY: hy,
      facing: pendingCapture.x < hx ? 'left' : 'right',
      compX: companionPos.x,
      compY: companionPos.y,
      compFacingLeft: pendingCapture.x < companionPos.x,
      targetUid: pendingCapture.uid,
      pendingCaptureUid: pendingCapture.uid,
    };
  }

  // Priority 1: keep locked on damaged target or nearby shiny, else nearest alive monster
  const existingTarget = currentTargetUid
    ? wildMonsters.find((m) => m.uid === currentTargetUid && m.hp > 0 && m.respawnAt === 0) ??
      null
    : null;

  let chosenTarget: WildMonsterEntity | null = null;
  if (existingTarget && (existingTarget.attackedByPlayer || existingTarget.hp < existingTarget.maxHp)) {
    chosenTarget = existingTarget;
  } else {
    let bestScore = Infinity;
    for (const m of wildMonsters) {
      if (m.hp <= 0 || m.respawnAt > 0) continue;
      const d = Math.hypot(m.x - hx, m.y - hy);
      const priorityBias = m.isShiny ? -140 : m.rarity === 'LEGENDARIO' ? -40 : 0;
      const score = d + priorityBias;
      if (score < bestScore) {
        bestScore = score;
        chosenTarget = m;
      }
    }
  }

  const compMoveSpeed = Math.min(
    295,
    Math.round(
      108 +
        Math.min(92, activeCreature.level * 1.15) +
        Math.min(95, Math.max(0, activeVel - 16) * 0.48)
    )
  );
  const autoSpeed = Math.round(compMoveSpeed * 1.02);

  if (chosenTarget) {
    const distGoal = Math.hypot(chosenTarget.x - hx, chosenTarget.y - hy);
    if (distGoal > 115) {
      const stepGoal = steerViaZoneBridge(zone, hx, hy, chosenTarget.x, chosenTarget.y);
      const tx = stepGoal.x - hx;
      const ty = stepGoal.y - hy;
      const stepDist = Math.max(1, Math.hypot(tx, ty));
      const moveLen = Math.min(distGoal - 108, autoSpeed * dt);
      const candX = Math.max(165, Math.min(zone.worldWidth - 165, hx + (tx / stepDist) * moveLen));
      const candY = Math.max(165, Math.min(zone.worldHeight - 165, hy + (ty / stepDist) * moveLen));
      if (!isBlockedWaterCoord(zone, candX, candY)) {
        hx = candX;
        hy = candY;
      } else if (!isBlockedWaterCoord(zone, candX, hy)) {
        hx = candX;
      } else if (!isBlockedWaterCoord(zone, hx, candY)) {
        hy = candY;
      }
      if (Math.abs(tx) >= Math.abs(ty)) {
        facing = tx < 0 ? 'left' : 'right';
      } else {
        facing = ty < 0 ? 'up' : 'down';
      }
    } else {
      facing = chosenTarget.x < hx ? 'left' : 'right';
    }
  }

  const inRangeTarget =
    chosenTarget && Math.hypot(chosenTarget.x - hx, chosenTarget.y - hy) <= 205
      ? chosenTarget
      : null;

  let compX = hx - 68;
  let compY = hy + 8;
  let compFacingLeft = facing === 'left';
  if (inRangeTarget) {
    const towardX = hx - inRangeTarget.x;
    const towardY = hy - inRangeTarget.y;
    const d = Math.max(1, Math.hypot(towardX, towardY));
    compX = inRangeTarget.x + (towardX / d) * 56;
    compY = inRangeTarget.y + (towardY / d) * 56 + 6;
    compFacingLeft = inRangeTarget.x < compX;
  }

  return {
    heroX: hx,
    heroY: hy,
    facing,
    compX,
    compY,
    compFacingLeft,
    targetUid: inRangeTarget ? inRangeTarget.uid : currentTargetUid,
    pendingCaptureUid: null,
  };
}

/**
 * Deterministic-compatible simulation of elapsed background / offline Auto-Hunt progress.
 * Accurately honors active Pokémon DPS, zone level/stats, potions, VIP auto-capture,
 * boost durations, and fair balance caps (up to MAX_AFK_HUNT_SECONDS = 4h).
 */
export function simulateBackgroundHuntElapsed(
  input: BackgroundHuntSimInput
): BackgroundHuntSimResult {
  const rng = input.rng ?? Math.random;
  const nowMs = input.nowMs ?? Date.now();
  const clampedSec = Math.max(1, Math.min(MAX_AFK_HUNT_SECONDS, Math.floor(input.elapsedSec)));

  const {
    mode,
    zone,
    zonePool,
    activeCreature,
    teamOtherAliveCount,
    playerLevel,
    inventory,
    helper,
    activeBoosts,
    isVipActive,
    goldBonusMult,
    expBonusMult,
    stoneDropMult,
    shinyBonusPct,
    captureBonusPct,
    creaturesCount,
    maxStorageCapacity,
  } = input;

  const activeSp = POKEMON_BY_SLUG[activeCreature.speciesSlug];
  const nonLegendPool = zonePool.filter((p) => !p.isLegendary);
  const effectivePool =
    nonLegendPool.length > 0 ? nonLegendPool : zonePool.length > 0 ? zonePool : activeSp ? [activeSp] : [];

  const emptySummary: BackgroundHuntSummary = {
    id: `afk-${nowMs.toString(36)}-${Math.floor(rng() * 1e4).toString(36)}`,
    mode,
    zoneId: zone.id,
    zoneName: zone.name,
    elapsedSec: clampedSec,
    defeatedCount: 0,
    goldEarned: 0,
    pokeExpEarned: 0,
    trainerExpEarned: 0,
    potionsUsed: 0,
    superPotionsUsed: 0,
    ballsUsed: 0,
    capturedCount: 0,
    capturedNames: [],
    capturedDetails: [],
    autoCaptureActive: false,
    captureStatusNote: zone.isSafeHub
      ? 'Estás en zona segura; no hay capturas en este intervalo.'
      : activeCreature.hp <= 0
        ? 'Tu Pokémon líder estaba debilitado al iniciar el intervalo.'
        : 'No hubo encuentros completados para intentar capturas.',
    drops: [],
    faintedWarning: false,
    createdAt: nowMs,
  };

  if (!activeSp || effectivePool.length === 0 || activeCreature.hp <= 0 || zone.isSafeHub) {
    return {
      summary: emptySummary,
      goldEarned: 0,
      pokeExpLeader: 0,
      pokeExpSharedEach: 0,
      totalPokeExpEarned: 0,
      trainerExpGain: 0,
      passExpGain: 0,
      defeatedCount: 0,
      clanContributionGain: 0,
      potionsConsumed: 0,
      superPotionsConsumed: 0,
      ballsConsumed: {},
      gainedInventory: {
        potions: 0,
        balls: {},
        essences: {},
        candies: {},
        stones: {},
        berries: {},
        tms: {},
        materials: [],
      },
      gainedSantaCandies: {},
      dropItemsForSession: [],
      capturedCreatures: [],
      discoveredSlugs: [],
      shinyDiscoveredSlugs: [],
      resultingActiveHp: activeCreature.hp,
      faintedWarning: activeCreature.hp <= 0,
    };
  }

  // 1. Estimate active Pokémon real DPS against the zone pool
  const activeStats = computeEquippedCreatureStats(activeCreature, activeSp);
  const skills = getCreatureCombatSkills(activeCreature, activeSp);
  const hasExpertBelt = activeCreature.equippedItems.includes('item_expert_belt');
  const velRatio = activeStats.vel / 100;
  const hasteMult = Math.max(0.66, 1 - Math.min(0.32, velRatio * 0.14));

  const avgZoneLevel = Math.round((zone.minLevel + zone.maxLevel) / 2);
  let sampleHpSum = 0;
  let sampleAtkSum = 0;
  let sampleDefSum = 0;
  let sampleGoldSum = 0;
  let sampleExpSum = 0;
  let sampleEffMultSum = 0;

  for (const wsp of effectivePool) {
    const wStats = computeWildCombatStats(wsp, avgZoneLevel, 'NORMAL', false);
    sampleHpSum += wStats.maxHp;
    sampleAtkSum += wStats.atk;
    sampleDefSum += wStats.def;
    sampleGoldSum += wStats.goldDrop;
    sampleExpSum += wStats.expGain;

    let bestSkillEff = 1;
    for (const sk of skills) {
      if (sk.category === 'Estado' || sk.power <= 0) continue;
      const eff = getTypeEffectiveness(sk.element, wsp.elements);
      if (eff > bestSkillEff) bestSkillEff = eff;
    }
    sampleEffMultSum += bestSkillEff;
  }

  const nPool = effectivePool.length;
  const avgWildHp = Math.max(78, sampleHpSum / nPool);
  const avgWildAtk = Math.max(5, sampleAtkSum / nPool);
  const avgWildDef = Math.max(4, sampleDefSum / nPool);
  const baseGoldPerKill = (sampleGoldSum / nPool) * 1.08; // mild rarity mix factor (Normal/Raro/Épico)
  const baseExpPerKill = (sampleExpSum / nPool) * 1.1;
  const avgTypeMult = Math.max(0.75, sampleEffMultSum / nPool);

  let totalDps = 0;
  for (const sk of skills) {
    if (sk.category === 'Estado' || sk.power <= 0) continue;
    const effCd = Math.max(
      Math.max(1.3, sk.cooldown * 0.68),
      sk.cooldown * hasteMult
    );
    const offenseStat = sk.category === 'Especial' ? activeStats.spAtk : activeStats.atk;
    const stabMult = activeSp.elements.includes(sk.element) ? 1.2 : 1.0;
    const rawPerHit =
      (offenseStat * 1.48 + sk.power * 0.56 + activeCreature.level * 1.25) *
      stabMult *
      avgTypeMult *
      (hasExpertBelt && avgTypeMult > 1 ? 1.22 : 1) *
      Math.max(0.58, 1 - avgWildDef / (avgWildDef + offenseStat * 1.4 + 48));
    // Expected crit bonus (~10% base or ~20% with Cinturón Experto @ 1.55x)
    const avgHit = Math.max(10, rawPerHit * (hasExpertBelt ? 1.11 : 1.055));
    totalDps += avgHit / Math.max(1.3, effCd);
  }
  const effectiveDps = Math.max(14, totalDps);

  // Average travel + target acquisition overhead between kills
  const compMoveSpeed = Math.min(
    295,
    108 + Math.min(92, activeCreature.level * 1.15) + Math.min(95, Math.max(0, activeStats.vel - 16) * 0.48)
  );
  const travelOverheadSec = Math.max(1.05, Math.min(2.35, 290 / Math.max(108, compMoveSpeed)));
  const fightDurationSec = Math.max(0.85, avgWildHp / effectiveDps);
  const secPerKill = Math.max(2.0, fightDurationSec + travelOverheadSec);

  const modeEfficiency = mode === 'background_tab' ? 0.94 : 0.80;
  const rawMaxKills = Math.min(3600, Math.floor((clampedSec * modeEfficiency) / secPerKill));

  // 2. Survival & Potion Consumption estimation
  const activeMitigation = Math.max(
    0.45,
    1 - activeStats.def / (activeStats.def + avgWildAtk * 1.6 + 45)
  );
  const incomingDps =
    (avgWildAtk * 0.92 * activeMitigation) / 1.65; // Wild attacks every 1.65s while alive
  const avgDmgTakenPerKill = Math.max(0, incomingDps * Math.max(0, fightDurationSec - 0.5));
  const leftoversRegenPerKill = activeCreature.equippedItems.includes('item_leftovers')
    ? activeCreature.maxHp * 0.06 * (fightDurationSec / 1.65)
    : 0;
  const netDmgPerKill = Math.max(0, avgDmgTakenPerKill - leftoversRegenPerKill);

  let workingHp = activeCreature.hp;
  let availPotions = inventory.potions;
  let availSuperPotions = inventory.superPotions ?? 0;
  let potionsConsumed = 0;
  let superPotionsConsumed = 0;
  let faintedWarning = false;
  let actualKills = 0;

  const potionHealNormal = Math.max(35, Math.round(activeCreature.maxHp * 0.4));
  const potionHealSuper = Math.max(70, Math.round(activeCreature.maxHp * 0.8));
  const healTriggerHp = Math.max(1, Math.round(activeCreature.maxHp * (helper.autoHealPct / 100)));

  if (netDmgPerKill <= 0.5) {
    actualKills = rawMaxKills;
  } else {
    for (let i = 0; i < rawMaxKills; i++) {
      workingHp -= netDmgPerKill;
      if (workingHp <= healTriggerHp && helper.enabled && helper.autoPotion) {
        const choice = helper.autoPotionChoice ?? 'smart';
        if (choice === 'potion_80' && availSuperPotions > 0) {
          availSuperPotions -= 1;
          superPotionsConsumed += 1;
          workingHp = Math.min(activeCreature.maxHp, workingHp + potionHealSuper);
        } else if (choice === 'potion_40' && availPotions > 0) {
          availPotions -= 1;
          potionsConsumed += 1;
          workingHp = Math.min(activeCreature.maxHp, workingHp + potionHealNormal);
        } else if (choice === 'smart') {
          if (workingHp <= activeCreature.maxHp * 0.4 && availSuperPotions > 0) {
            availSuperPotions -= 1;
            superPotionsConsumed += 1;
            workingHp = Math.min(activeCreature.maxHp, workingHp + potionHealSuper);
          } else if (availPotions > 0) {
            availPotions -= 1;
            potionsConsumed += 1;
            workingHp = Math.min(activeCreature.maxHp, workingHp + potionHealNormal);
          } else if (availSuperPotions > 0) {
            availSuperPotions -= 1;
            superPotionsConsumed += 1;
            workingHp = Math.min(activeCreature.maxHp, workingHp + potionHealSuper);
          }
        }
      }
      if (workingHp <= 0) {
        // Cap safely so player isn't trapped in infinite death loop offline
        workingHp = Math.max(1, Math.round(activeCreature.maxHp * 0.15));
        faintedWarning = true;
        break;
      }
      actualKills += 1;
    }
  }

  if (actualKills <= 0) {
    return {
      ...emptySummary,
      summary: { ...emptySummary, faintedWarning },
      goldEarned: 0,
      pokeExpLeader: 0,
      pokeExpSharedEach: 0,
      totalPokeExpEarned: 0,
      trainerExpGain: 0,
      passExpGain: 0,
      defeatedCount: 0,
      clanContributionGain: 0,
      potionsConsumed,
      superPotionsConsumed,
      ballsConsumed: {},
      gainedInventory: {
        potions: 0,
        balls: {},
        essences: {},
        candies: {},
        stones: {},
        berries: {},
        tms: {},
        materials: [],
      },
      gainedSantaCandies: {},
      dropItemsForSession: [],
      capturedCreatures: [],
      discoveredSlugs: [],
      shinyDiscoveredSlugs: [],
      resultingActiveHp: Math.max(1, Math.round(workingHp)),
      faintedWarning,
    };
  }

  // 3. Boost fractions over elapsedSec
  const pokeBoostRemSec =
    activeBoosts.poke_exp && activeBoosts.poke_exp.expiresAt > nowMs
      ? Math.max(0, (activeBoosts.poke_exp.expiresAt - nowMs) / 1000)
      : 0;
  const pokeBoostRatio = Math.min(1, pokeBoostRemSec / clampedSec);
  const effectivePokeBoostMult = 1 + pokeBoostRatio; // 2x while active, 1x after

  const trainerBoostRemSec =
    activeBoosts.trainer_exp && activeBoosts.trainer_exp.expiresAt > nowMs
      ? Math.max(0, (activeBoosts.trainer_exp.expiresAt - nowMs) / 1000)
      : 0;
  const trainerBoostRatio = Math.min(1, trainerBoostRemSec / clampedSec);
  const effectiveTrainerBoostMult = 1 + trainerBoostRatio;

  // 4. Accumulate Gold, EXP, Drops & Optional VIP Auto-Capture across actualKills
  const goldEarned = Math.round(actualKills * baseGoldPerKill * goldBonusMult);
  const pokeExpLeader = Math.max(
    actualKills,
    Math.round(actualKills * baseExpPerKill * expBonusMult * effectivePokeBoostMult * 0.78)
  );
  const pokeExpSharedEach =
    teamOtherAliveCount > 0
      ? Math.max(1, Math.round((pokeExpLeader * 0.3) / teamOtherAliveCount))
      : 0;
  const totalPokeExpEarned = pokeExpLeader + pokeExpSharedEach * teamOtherAliveCount;

  const lvRatio = Math.max(0.25, Math.min(2.2, avgZoneLevel / Math.max(1, playerLevel)));
  const highLvDamp = Math.max(0.32, 1 / (1 + playerLevel / 65));
  const trainerExpGain = Math.max(
    actualKills,
    Math.round(actualKills * 4.5 * lvRatio * 1.07 * highLvDamp * effectiveTrainerBoostMult)
  );

  // Drop & Capture rolling
  const gainedBalls: Partial<Record<BallKind, number>> = {};
  const gainedEssences: Partial<Record<ElementType, number>> = {};
  const gainedCandies: Partial<Record<ElementType, number>> = {};
  const gainedStones: Partial<Record<EvoStoneId | 'stone_shiny', number>> = {};
  const gainedBerries: Partial<Record<BerryId, number>> = {};
  const gainedTms: Record<string, number> = {};
  const gainedMaterialsMap: Record<string, InventoryState['materials'][number]> = {};
  const gainedSantaCandies: Partial<Record<SantaCandyKind, number>> = {};
  const workingSantaEvent: SantaEventProgressState | null = input.santaEvent
    ? {
        candies: { ...input.santaEvent.candies },
        claimedPhases: [...input.santaEvent.claimedPhases],
        completedAt: input.santaEvent.completedAt,
      }
    : null;
  let gainedPotions = 0;

  const dropMap: Record<string, HuntSessionDropEntry> = {};
  const addDropEntry = (entry: HuntSessionDropEntry) => {
    const cur = dropMap[entry.id];
    dropMap[entry.id] = cur ? { ...cur, count: cur.count + entry.count } : entry;
  };

  const discoveredSet = new Set<string>();
  const shinyDiscoveredSet = new Set<string>();
  const capturedCreatures: CreatureInstance[] = [];
  const ballsConsumed: Partial<Record<BallKind, number>> = {};
  const simBallsPool: Record<BallKind, number> = { ...inventory.balls };

  const useNormalCap = isVipActive && helper.enabled && Boolean(helper.autoCaptureNormal);
  const useShinyCap = isVipActive && helper.enabled && Boolean(helper.autoCaptureShiny);
  const useLegacyCap =
    isVipActive &&
    helper.enabled &&
    !useNormalCap &&
    !useShinyCap &&
    Boolean(helper.autoCapture);
  const maxNewCaptures = Math.max(0, Math.min(18, maxStorageCapacity - creaturesCount));

  const shinyProb = Math.min(0.85, 0.11 + Math.max(0, shinyBonusPct) / 100);

  for (let i = 0; i < actualKills; i++) {
    const wildSp = effectivePool[Math.floor(rng() * effectivePool.length)];
    discoveredSet.add(wildSp.slug);

    const wRoll = rng() * 100;
    const rarity: RarityTier =
      wRoll < 52 ? 'NORMAL' : wRoll < 78 ? 'RARO' : wRoll < 92.5 ? 'ÉPICO' : 'LEGENDARIO';
    const isShiny = rng() < shinyProb;

    // Drops matching App.tsx exact probabilities (lower normal Poké Ball drop rate)
    const candidateBallKey: BallKind =
      wildSp.bst >= 520
        ? 'premier'
        : wildSp.bst >= 440
          ? 'ultra'
          : wildSp.bst >= 360
            ? 'great'
            : 'poke';
    const ballDropChance = candidateBallKey === 'poke' ? 0.08 : 0.22;
    if (rng() < ballDropChance) {
      gainedBalls[candidateBallKey] = (gainedBalls[candidateBallKey] ?? 0) + 1;
      addDropEntry({
        id: candidateBallKey,
        label: BALL_CONFIG[candidateBallKey].label,
        count: 1,
        kind: 'ball',
      });
    }
    if (rng() < 0.3) {
      gainedPotions += 1;
      addDropEntry({ id: 'potion', label: 'Poción', count: 1, kind: 'potion' });
    }
    if (rng() < 0.045) {
      const essEl = wildSp.elements[0];
      gainedEssences[essEl] = (gainedEssences[essEl] ?? 0) + 1;
      addDropEntry({
        id: `essence_${essEl}`,
        label: `Esencia ${essEl}`,
        count: 1,
        kind: 'essence',
        element: essEl,
      });
    }
    const stoneBaseChance =
      (rarity === 'LEGENDARIO' ? 0.22 : rarity === 'ÉPICO' ? 0.14 : 0.06) * stoneDropMult;
    if (rng() < stoneBaseChance) {
      const stId = elementToStoneId(wildSp.elements[0]);
      gainedStones[stId] = (gainedStones[stId] ?? 0) + 1;
      addDropEntry({
        id: stId,
        label: EVO_STONES_CATALOG[stId].name,
        count: 1,
        kind: 'stone',
      });
    }
    if (isShiny && rng() < Math.min(0.1, 0.04 * stoneDropMult)) {
      gainedStones.stone_shiny = (gainedStones.stone_shiny ?? 0) + 1;
      addDropEntry({
        id: 'stone_shiny',
        label: 'Piedra Shiny',
        count: 1,
        kind: 'stone',
      });
    }
    if (rng() < 0.055) {
      const bId = BERRY_ORDER[Math.floor(rng() * BERRY_ORDER.length)];
      gainedBerries[bId] = (gainedBerries[bId] ?? 0) + 1;
      addDropEntry({
        id: bId,
        label: BERRIES_CATALOG[bId].name,
        count: 1,
        kind: 'berry',
      });
    }
    const candyChance =
      (rarity === 'LEGENDARIO' || isShiny ? 0.18 : rarity === 'ÉPICO' ? 0.12 : rarity === 'RARO' ? 0.08 : 0.05) *
      stoneDropMult;
    if (rng() < candyChance) {
      const cEl = wildSp.elements[Math.floor(rng() * wildSp.elements.length)];
      gainedCandies[cEl] = (gainedCandies[cEl] ?? 0) + 1;
      addDropEntry({
        id: `candy_${cEl}`,
        label: `Caramelo ${cEl}`,
        count: 1,
        kind: 'candy',
        element: cEl,
      });
    }
    const tmChance =
      (rarity === 'LEGENDARIO' ? 0.12 : rarity === 'ÉPICO' ? 0.055 : rarity === 'RARO' ? 0.028 : 0.014) *
      stoneDropMult;
    if (rng() < tmChance) {
      const rRoll = rng() * 100;
      const rolledRarity =
        rarity === 'LEGENDARIO'
          ? rRoll < 35
            ? 'NORMAL'
            : rRoll < 70
              ? 'RARO'
              : rRoll < 92
                ? 'ÉPICO'
                : 'LEGENDARIO'
          : rRoll < 60
            ? 'NORMAL'
            : rRoll < 87
              ? 'RARO'
              : rRoll < 97
                ? 'ÉPICO'
                : 'LEGENDARIO';
      const pickedTm = selectHuntTmDrop(
        wildSp.elements,
        rolledRarity,
        zone.region === 'Hoenn' || wildSp.gen === 3,
        rng
      );
      if (pickedTm) {
        gainedTms[pickedTm.id] = (gainedTms[pickedTm.id] ?? 0) + 1;
        addDropEntry({
          id: pickedTm.id,
          label: `${pickedTm.code} ${pickedTm.name}`,
          count: 1,
          kind: 'tm',
          element: pickedTm.element,
        });
      }
    }

    const matDrop = rollProfessionMaterialDrop(wildSp.elements, rarity, isShiny, stoneDropMult, rng);
    if (matDrop) {
      const prevMat = gainedMaterialsMap[matDrop.id];
      gainedMaterialsMap[matDrop.id] = prevMat
        ? { ...prevMat, count: prevMat.count + 1 }
        : {
            id: matDrop.id,
            name: matDrop.name,
            count: 1,
            rarity: matDrop.rarity,
            description: matDrop.description,
          };
      addDropEntry({
        id: matDrop.id,
        label: matDrop.name,
        count: 1,
        kind: 'material',
      });
    }

    if (workingSantaEvent) {
      const santaDrop = rollSantaCandyDrop(wildSp.elements, workingSantaEvent, isShiny, rng);
      if (santaDrop) {
        workingSantaEvent.candies[santaDrop] = (workingSantaEvent.candies[santaDrop] ?? 0) + 1;
        gainedSantaCandies[santaDrop] = (gainedSantaCandies[santaDrop] ?? 0) + 1;
        addDropEntry({
          id: santaDrop,
          label: SANTA_CANDY_DEFS[santaDrop].name,
          count: 1,
          kind: 'santa_candy',
          element: SANTA_CANDY_DEFS[santaDrop].stolenByType,
        });
      }
    }

    // VIP Auto-capture simulation (only when user enabled it & storage has room)
    if (capturedCreatures.length < maxNewCaptures && (useNormalCap || useShinyCap || useLegacyCap)) {
      const eliteIvProb = rarity === 'LEGENDARIO' ? 0.01 : 0.005;
      const isEliteIvRoll = rng() < eliteIvProb;
      const rolledIvs = isEliteIvRoll
        ? {
            ps: 27 + Math.floor(rng() * 5),
            atk: 27 + Math.floor(rng() * 5),
            def: 27 + Math.floor(rng() * 5),
            spAtk: 27 + Math.floor(rng() * 5),
            spDef: 27 + Math.floor(rng() * 5),
            vel: 27 + Math.floor(rng() * 5),
          }
        : {
            ps: Math.floor(rng() * 32),
            atk: Math.floor(rng() * 32),
            def: Math.floor(rng() * 32),
            spAtk: Math.floor(rng() * 32),
            spDef: Math.floor(rng() * 32),
            vel: Math.floor(rng() * 32),
          };
      const ivGenetics = Math.round(
        ((rolledIvs.ps + rolledIvs.atk + rolledIvs.def + rolledIvs.spAtk + rolledIvs.spDef + rolledIvs.vel) /
          186) *
          100
      );
      let eligible = false;
      if (useShinyCap && isShiny) {
        eligible = ivGenetics >= (helper.shinyMinIvPct ?? 0);
      } else if (useNormalCap && !isShiny) {
        const f = helper.normalFilter ?? helper.autoCaptureFilter;
        eligible =
          !f ||
          f.mode !== 'filter' ||
          (f.rarities.includes(rarity) && ivGenetics >= (f.minIvPct ?? 0));
      } else if (useLegacyCap) {
        const f = helper.autoCaptureFilter;
        eligible =
          !f ||
          f.mode !== 'filter' ||
          ((f.rarities.includes(rarity) || (isShiny && f.rarities.includes('SHINY'))) &&
            ivGenetics >= (f.minIvPct ?? 0));
      }

      if (eligible) {
        const preferredBall: BallKind = isShiny
          ? helper.shinyBall ?? 'ultra'
          : helper.normalBall ?? helper.selectedBall ?? 'great';
        const fallbackOrder: BallKind[] = isShiny
          ? [preferredBall]
          : helper.downgradeBall
            ? [preferredBall, 'ultra', 'great', 'poke']
            : [preferredBall];
        const chosenBall = fallbackOrder.find((bk) => (simBallsPool[bk] ?? 0) > 0);
        if (chosenBall) {
          simBallsPool[chosenBall] -= 1;
          ballsConsumed[chosenBall] = (ballsConsumed[chosenBall] ?? 0) + 1;
          const mult = BALL_CONFIG[chosenBall].multiplier;
          const baseRateByMult = 0.21 + mult * 0.115;
          const bstPenalty = wildSp.isLegendary
            ? 0.28
            : Math.max(0, (wildSp.bst - 380) / 1050);
          const rarityPenalty =
            rarity === 'LEGENDARIO'
              ? 0.1
              : rarity === 'ÉPICO'
                ? 0.05
                : rarity === 'RARO'
                  ? 0.02
                  : 0;
          const catchChance =
            chosenBall === 'master'
              ? 0.95
              : Math.max(
                  0.12,
                  Math.min(
                    0.89,
                    baseRateByMult - bstPenalty - rarityPenalty + captureBonusPct / 100
                  )
                );
          if (rng() < catchChance) {
            const wildLv = Math.max(
              zone.minLevel,
              Math.min(
                zone.maxLevel,
                Math.round(zone.minLevel + rng() * Math.max(1, zone.maxLevel - zone.minLevel))
              )
            );
            const created = createCreatureInstance(wildSp.slug, wildLv, {
              isShiny,
              rarity,
              caughtBall: chosenBall,
              ivs: rolledIvs,
              inTeam: false,
            });
            capturedCreatures.push(created);
            if (isShiny) shinyDiscoveredSet.add(wildSp.slug);
          }
        }
      }
    }
  }

  const dropList = Object.values(dropMap).sort((a, b) => b.count - a.count);
  const totalBallsConsumed = Object.values(ballsConsumed).reduce(
    (acc, n) => acc + (n ?? 0),
    0
  );

  const autoCaptureActive = Boolean(useNormalCap || useShinyCap || useLegacyCap);
  let captureStatusNote: string;
  if (capturedCreatures.length > 0) {
    captureStatusNote =
      capturedCreatures.length === 1
        ? '1 Pokémon capturado automáticamente durante la caza.'
        : `${capturedCreatures.length} Pokémon capturados automáticamente durante la caza.`;
  } else if (!isVipActive) {
    captureStatusNote = 'No se realizaron capturas (la captura automática en segundo plano requiere VIP activo).';
  } else if (!autoCaptureActive) {
    captureStatusNote = 'No se realizaron capturas (captura automática desactivada en Auto-Hunt).';
  } else if (maxNewCaptures <= 0) {
    captureStatusNote = 'No se realizaron capturas (tu almacenamiento Pokémon está lleno).';
  } else if (totalBallsConsumed === 0) {
    captureStatusNote = 'No se capturó ninguno (ningún encuentro coincidió con tu filtro o sin Poké Balls).';
  } else {
    captureStatusNote = `Se lanzaron ${totalBallsConsumed} Poké Ball(s) según tu filtro, pero ninguno quedó capturado.`;
  }

  const summary: BackgroundHuntSummary = {
    id: emptySummary.id,
    mode,
    zoneId: zone.id,
    zoneName: zone.name,
    elapsedSec: clampedSec,
    defeatedCount: actualKills,
    goldEarned,
    pokeExpEarned: totalPokeExpEarned,
    trainerExpEarned: trainerExpGain,
    potionsUsed: potionsConsumed,
    superPotionsUsed: superPotionsConsumed,
    ballsUsed: totalBallsConsumed,
    capturedCount: capturedCreatures.length,
    capturedNames: capturedCreatures
      .slice(0, 6)
      .map((c) => `${c.nickname}${c.isShiny ? ' ★' : ''}`),
    capturedDetails: capturedCreatures.slice(0, 12).map((c) => {
      const ivTotal = c.ivs.ps + c.ivs.atk + c.ivs.def + c.ivs.spAtk + c.ivs.spDef + c.ivs.vel;
      return {
        speciesSlug: c.speciesSlug,
        name: c.nickname,
        level: c.level,
        isShiny: c.isShiny,
        rarity: c.rarity,
        ivPct: Math.round((ivTotal / 186) * 100),
        ball: c.caughtBall ?? 'great',
      };
    }),
    autoCaptureActive,
    captureStatusNote,
    drops: dropList,
    faintedWarning,
    createdAt: nowMs,
  };

  return {
    summary,
    goldEarned,
    pokeExpLeader,
    pokeExpSharedEach,
    totalPokeExpEarned,
    trainerExpGain,
    passExpGain: actualKills * 3,
    defeatedCount: actualKills,
    clanContributionGain: actualKills * 10,
    potionsConsumed,
    superPotionsConsumed,
    ballsConsumed,
    gainedInventory: {
      potions: gainedPotions,
      balls: gainedBalls,
      essences: gainedEssences,
      candies: gainedCandies,
      stones: gainedStones,
      berries: gainedBerries,
      tms: gainedTms,
      materials: Object.values(gainedMaterialsMap),
    },
    gainedSantaCandies,
    dropItemsForSession: dropList,
    capturedCreatures,
    discoveredSlugs: Array.from(discoveredSet),
    shinyDiscoveredSlugs: Array.from(shinyDiscoveredSet),
    resultingActiveHp: Math.max(1, Math.round(workingHp)),
    faintedWarning,
  };
}

export { TM_BY_ID, createDefaultCandies };
