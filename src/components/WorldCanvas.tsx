import React, { useEffect, useRef } from 'react';
import {
  AutoCaptureFilterConfig,
  BallThrowEffect,
  CarColorId,
  CharacterGender,
  ClanEmblemId,
  CombatEffect,
  CreatureInstance,
  FacingDirection,
  FloatingCombatText,
  HuntZoneDef,
  MountId,
  RemotePlayerPresence,
  TrainerAuraId,
  TrainerOutfitId,
  VipTierId,
  WildMonsterEntity,
  WorldBossRaiderEntity,
} from '../data/gameTypes';
import {
  GROUND_POOL_STAMPS,
  buildOrganicBlobPoints,
  buildRiverPolygonPoints,
  getRiverCenterAt,
  isPointInRiverChannel,
  isPointOnRoadSegment,
} from '../data/worldCollision';
import { POKEMON_BY_SLUG, RARITY_CONFIG } from '../data/worldData';
import {
  drawBallThrowVfx,
  drawCombatVfx,
  drawMountFestiveTrailAura,
  drawSantaRainbowTrailAura,
  drawTrainerPowerAura,
} from '../engine/combatVfx';
import {
  drawChristmasHorseMount,
  drawConvertibleCarMount,
} from '../engine/mountRenderer';
import { renderArticulatedPokemonParts } from '../engine/pokemonArticulation';
import {
  BRIDGE_SLICES,
  BUSH_SLICES,
  getGroundPatchSlice,
  getPokemonSpriteFrameWithBounds,
  LoadedGameAssets,
  ROAD_SLICES,
} from '../engine/spriteLoader';

export interface WorldCanvasProps {
  assets: LoadedGameAssets;
  zone: HuntZoneDef;
  activeCreature: CreatureInstance | null;
  activeVel?: number;
  wildMonsters: WildMonsterEntity[];
  combatEffects: CombatEffect[];
  floatingTexts: FloatingCombatText[];
  heroPosRef: React.MutableRefObject<{ x: number; y: number }>;
  companionPosRef: React.MutableRefObject<{
    x: number;
    y: number;
    facingLeft: boolean;
    lungeUntil?: number;
  }>;
  cameraOffsetRef: React.MutableRefObject<{ x: number; y: number; freePan: boolean }>;
  targetMonsterId: string | null;
  openedChests: Set<string>;
  autoHuntActive: boolean;
  autoCaptureActive?: boolean;
  autoCaptureFilter?: AutoCaptureFilterConfig;
  autoCaptureNormal?: boolean;
  normalFilter?: AutoCaptureFilterConfig;
  autoCaptureShiny?: boolean;
  shinyMinIvPct?: number;
  clanBadge?: { name: string; tag: string; emblem: ClanEmblemId } | null;
  onAutoTargetMonster: (uid: string) => void;
  onSelectMonster: (uid: string) => void;
  onPropAction: (
    action: 'heal' | 'shop' | 'chest' | 'professions' | 'santa_event',
    propId: string
  ) => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  playerName: string;
  playerLevel: number;
  heroGender: CharacterGender;
  heroOutfit?: TrainerOutfitId;
  heroAura?: TrainerAuraId;
  equippedMount?: MountId;
  mountColor?: CarColorId;
  vipTier?: VipTierId | null;
  trainerSpeechRef?: React.MutableRefObject<{ text: string; until: number } | null>;
  lastHeroManualMoveAtRef?: React.MutableRefObject<number>;
  remotePlayers?: RemotePlayerPresence[];
  heroMotionRef?: React.MutableRefObject<{ facing: FacingDirection; isMoving: boolean }>;
  ballThrowEffects?: BallThrowEffect[];
  worldBossRaiders?: WorldBossRaiderEntity[];
  lastActiveHuntFrameRef?: React.MutableRefObject<number>;
  onHuntFrameGap?: (gapSec: number) => void;
}

function getEffectiveZoom(cw: number, ch: number, z: HuntZoneDef, userZoom: number): number {
  const minWorldZoom = Math.max(cw / Math.max(1, z.worldWidth), ch / Math.max(1, z.worldHeight));
  const comfortMin = z.isSafeHub ? 1.12 : 0.78;
  return Math.max(userZoom, minWorldZoom, comfortMin);
}

function seededHash(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function traceSmoothClosedPoly(
  ctx: CanvasRenderingContext2D,
  pts: { x: number; y: number }[]
): void {
  if (pts.length < 3) return;
  const n = pts.length;
  const firstMidX = (pts[n - 1].x + pts[0].x) * 0.5;
  const firstMidY = (pts[n - 1].y + pts[0].y) * 0.5;
  ctx.beginPath();
  ctx.moveTo(firstMidX, firstMidY);
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const next = pts[(i + 1) % n];
    const midX = (p.x + next.x) * 0.5;
    const midY = (p.y + next.y) * 0.5;
    ctx.quadraticCurveTo(p.x, p.y, midX, midY);
  }
  ctx.closePath();
}

function buildSmoothTrailPoints(
  points: { x: number; y: number }[],
  subdivisions = 10
): { x: number; y: number }[] {
  if (points.length < 2) return points;
  if (points.length === 2) return points;
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const steps = i === points.length - 2 ? subdivisions + 1 : subdivisions;
    for (let s = 0; s < steps; s++) {
      const t = s / subdivisions;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      out.push({ x, y });
    }
  }
  return out;
}

function matchesAutoCaptureFilter(
  m: WildMonsterEntity,
  filter?: AutoCaptureFilterConfig
): boolean {
  if (!filter || filter.mode !== 'filter') return true;
  const isWildShiny = Boolean(m.isShiny || m.rarity === 'SHINY');
  const rarityMatch =
    filter.rarities.includes(m.rarity) ||
    (isWildShiny && filter.rarities.includes('SHINY'));
  const ivMatch = (m.geneticsPct ?? 50) >= (filter.minIvPct ?? 0);
  return rarityMatch && ivMatch;
}

function isEligibleAutoCaptureMonster(
  m: WildMonsterEntity,
  p: {
    autoCaptureActive?: boolean;
    autoCaptureFilter?: AutoCaptureFilterConfig;
    autoCaptureNormal?: boolean;
    normalFilter?: AutoCaptureFilterConfig;
    autoCaptureShiny?: boolean;
    shinyMinIvPct?: number;
  }
): boolean {
  const isWildShiny = Boolean(m.isShiny || m.rarity === 'SHINY');
  if (p.autoCaptureNormal && !isWildShiny) {
    if (matchesAutoCaptureFilter(m, p.normalFilter ?? p.autoCaptureFilter)) {
      return true;
    }
  }
  if (p.autoCaptureShiny && isWildShiny) {
    if ((m.geneticsPct ?? 50) >= (p.shinyMinIvPct ?? 0)) {
      return true;
    }
  }
  if (!p.autoCaptureNormal && !p.autoCaptureShiny && p.autoCaptureActive) {
    return matchesAutoCaptureFilter(m, p.autoCaptureFilter);
  }
  return false;
}

function isOnBridgeOrRoad(z: HuntZoneDef, a: LoadedGameAssets, x: number, y: number): boolean {
  for (const br of z.bridges) {
    const sc = br.scale ?? 2.0;
    if (br.kind === 'stone_v') {
      const bw = a.stoneVBridge.width * sc;
      const bh = a.stoneVBridge.height * sc;
      if (Math.abs(x - br.x) <= bw * 0.45 && Math.abs(y - br.y) <= bh * 0.56 + 18) {
        return true;
      }
    } else {
      const s = BRIDGE_SLICES[br.kind];
      const bw = s.w * sc;
      const bh = s.h * sc;
      const isVertical = br.kind.endsWith('_v');
      const halfW = isVertical ? bw * 0.46 : bw * 0.56 + 18;
      const halfH = isVertical ? bh * 0.56 + 18 : bh * 0.44;
      if (Math.abs(x - br.x) <= halfW && Math.abs(y - br.y) <= halfH) {
        return true;
      }
    }
  }

  for (const rd of z.roads) {
    if (isPointOnRoadSegment(rd, x, y)) return true;
  }

  return false;
}

function isBlockedBuildingPos(z: HuntZoneDef, x: number, y: number): boolean {
  for (const p of z.props) {
    if (
      p.kind === 'house_wood' ||
      p.kind === 'house_brick' ||
      p.kind === 'house_cottage' ||
      p.kind === 'church'
    ) {
      const halfW = p.kind === 'church' ? 48 : 54;
      const bodyTop = p.y - (p.kind === 'church' ? 76 : 62);
      const bodyBot = p.y - 6;
      if (Math.abs(x - p.x) < halfW && y > bodyTop && y < bodyBot) {
        return true;
      }
    }
    if (p.kind === 'christmas_sleigh') {
      if (Math.abs(x - p.x) < 56 && y > p.y - 38 && y < p.y + 6) {
        return true;
      }
    }
    if (p.kind === 'mini_bonfire') {
      if (Math.hypot(x - p.x, y - (p.y - 6)) < 22) {
        return true;
      }
    }
  }
  return false;
}

function isBlockedWaterPos(z: HuntZoneDef, a: LoadedGameAssets, x: number, y: number): boolean {
  if (isBlockedBuildingPos(z, x, y)) return true;
  let inRiver = false;
  for (const rv of z.rivers) {
    if (isPointInRiverChannel(rv, x, y, 6)) {
      inRiver = true;
      break;
    }
  }
  if (!inRiver) return false;
  return !isOnBridgeOrRoad(z, a, x, y);
}

interface SeatedLegPalette {
  pants: string;
  pantsShade: string;
  boot: string;
  bootSole: string;
  glove?: string;
}

function getSeatedLegPalette(outfit: TrainerOutfitId, gender: CharacterGender): SeatedLegPalette {
  switch (outfit) {
    case 'royal':
      return { pants: '#312e81', pantsShade: '#1e1b4b', boot: '#78350f', bootSole: '#fbbf24', glove: '#fef3c7' };
    case 'tuxedo':
      return { pants: '#18181b', pantsShade: '#09090b', boot: '#111827', bootSole: '#52525b', glove: '#f8fafc' };
    case 'knight':
      return { pants: '#475569', pantsShade: '#334155', boot: '#64748b', bootSole: '#1e293b', glove: '#94a3b8' };
    case 'akatsuki':
      return { pants: '#0f172a', pantsShade: '#020617', boot: '#1e293b', bootSole: '#991b1b', glove: '#fca5a5' };
    case 'epic_adventurer':
      return { pants: '#334155', pantsShade: '#1e293b', boot: '#7c2d12', bootSole: '#292524', glove: '#d97706' };
    case 'poke_ace':
      return { pants: '#1e3a8a', pantsShade: '#172554', boot: '#dc2626', bootSole: '#f8fafc', glove: '#f8fafc' };
    case 'poke_ranger':
      return { pants: '#14532d', pantsShade: '#052e16', boot: '#78350f', bootSole: '#365314', glove: '#15803d' };
    case 'astronaut':
      return { pants: '#e2e8f0', pantsShade: '#94a3b8', boot: '#475569', bootSole: '#38bdf8', glove: '#cbd5e1' };
    case 'pikachu_hoodie':
      return { pants: '#27272a', pantsShade: '#18181b', boot: '#eab308', bootSole: '#713f12', glove: '#facc15' };
    case 'pirate':
      return { pants: '#3f2e21', pantsShade: '#271c14', boot: '#451a03', bootSole: '#d97706', glove: '#fef3c7' };
    case 'sailor':
      return { pants: '#f1f5f9', pantsShade: '#cbd5e1', boot: '#1e3a8a', bootSole: '#0f172a', glove: '#f8fafc' };
    case 'armada':
      return { pants: '#365314', pantsShade: '#1a2e05', boot: '#1c1917', bootSole: '#09090b', glove: '#3f6212' };
    case 'doctor':
      return { pants: '#1e293b', pantsShade: '#0f172a', boot: '#f8fafc', bootSole: '#94a3b8', glove: '#e0f2fe' };
    case 'brawler':
      return { pants: '#3f3f46', pantsShade: '#27272a', boot: '#7f1d1d', bootSole: '#f8fafc', glove: '#dc2626' };
    case 'classic':
    default:
      return gender === 'female'
        ? { pants: '#1e40af', pantsShade: '#1e3a8a', boot: '#db2777', bootSole: '#f8fafc', glove: '#fbcfe8' }
        : { pants: '#1d4ed8', pantsShade: '#1e3a8a', boot: '#b91c1c', bootSole: '#f8fafc', glove: '#e2e8f0' };
  }
}

function drawSeatedTrainerPose(
  ctx: CanvasRenderingContext2D,
  heroFrame: HTMLCanvasElement | HTMLImageElement,
  x: number,
  y: number,
  sh: number,
  outfit: TrainerOutfitId,
  gender: CharacterGender,
  now: number
) {
  const sw = (heroFrame.width / heroFrame.height) * sh;
  const seatSway = Math.sin(now * 0.0026 + x * 0.05) * 0.65;
  const pal = getSeatedLegPalette(outfit, gender);

  ctx.save();

  // Crisp boot shadows grounded directly on the snowy plaza below the bench front
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x - 6, y + 3.5, 5.2, 2.3, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 6, y + 3.5, 5.2, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1) Upper torso + head at FULL standing 1:1 scale (no shrinking!), seated squarely at cushion level
  const torsoFrac = 0.61;
  const srcH = Math.round(heroFrame.height * torsoFrac);
  const drawH = sh * torsoFrac;
  const torsoTopY = y - 15 - drawH + seatSway;
  ctx.drawImage(heroFrame, 0, 0, heroFrame.width, srcH, x - sw / 2, torsoTopY, sw, drawH);

  // 2) Seated lap / hips bridging seamlessly from upper body onto bench cushion
  const hipY = y - 16 + seatSway;
  ctx.fillStyle = pal.pantsShade;
  ctx.beginPath();
  ctx.roundRect(x - 10.5, hipY - 1, 21, 7, 3);
  ctx.fill();

  // 3) Bent thighs projecting slightly forward over the bench cushion + knees
  const leftKneeX = x - 6.2;
  const rightKneeX = x + 6.2;
  const thighTopY = y - 13 + seatSway * 0.6;

  for (const sideX of [leftKneeX, rightKneeX]) {
    // Thigh segment
    ctx.fillStyle = pal.pants;
    ctx.beginPath();
    ctx.roundRect(sideX - 4.2, thighTopY, 8.4, 8.5, 3);
    ctx.fill();

    // Knee crease shadow + vertical shin dropping down to ankle
    ctx.fillStyle = pal.pantsShade;
    ctx.fillRect(sideX - 3.6, y - 5.5, 7.2, 5.5);
    ctx.fillStyle = pal.pants;
    ctx.fillRect(sideX - 3.0, y - 6.2, 6.0, 5.2);

    // Subtle fabric highlight at top of bent knee
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(sideX - 2.4, thighTopY + 1, 4.8, 2.2);

    // Crisp boots planted firmly on the snowy ground (y - 1 .. y + 3.5)
    ctx.fillStyle = pal.boot;
    ctx.beginPath();
    ctx.roundRect(sideX - 4.0, y - 1.4, 8.0, 4.2, 2);
    ctx.fill();

    // Sole touching ground
    ctx.fillStyle = pal.bootSole;
    ctx.beginPath();
    ctx.roundRect(sideX - 4.3, y + 2.1, 8.6, 1.8, 1);
    ctx.fill();
  }

  // Relaxed hands resting naturally near lap
  ctx.fillStyle = pal.glove ?? '#fde68a';
  ctx.beginPath();
  ctx.arc(x - 10.5, thighTopY + 3.2, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 10.5, thighTopY + 3.2, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function moveWithWaterSlide(
  z: HuntZoneDef,
  a: LoadedGameAssets,
  curX: number,
  curY: number,
  candX: number,
  candY: number,
  padX: number,
  padY: number
): { x: number; y: number } {
  const nx = Math.max(padX, Math.min(z.worldWidth - padX, candX));
  const ny = Math.max(padY, Math.min(z.worldHeight - padY, candY));
  if (!isBlockedWaterPos(z, a, nx, ny)) {
    return { x: nx, y: ny };
  }
  if (!isBlockedWaterPos(z, a, nx, curY)) {
    return { x: nx, y: curY };
  }
  if (!isBlockedWaterPos(z, a, curX, ny)) {
    return { x: curX, y: ny };
  }
  // If an entity ever started inside water, let it walk freely back onto dry land
  if (isBlockedWaterPos(z, a, curX, curY)) {
    return { x: nx, y: ny };
  }
  return { x: curX, y: curY };
}

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  assets,
  zone,
  activeCreature,
  activeVel = 50,
  wildMonsters,
  combatEffects,
  floatingTexts,
  heroPosRef,
  companionPosRef,
  cameraOffsetRef,
  targetMonsterId,
  openedChests,
  autoHuntActive,
  autoCaptureActive = false,
  autoCaptureFilter,
  autoCaptureNormal = false,
  normalFilter,
  autoCaptureShiny = false,
  shinyMinIvPct = 0,
  clanBadge = null,
  onAutoTargetMonster,
  onSelectMonster,
  onPropAction,
  zoom,
  onZoomChange,
  playerName,
  playerLevel,
  heroGender,
  heroOutfit = 'classic',
  heroAura = 'none',
  equippedMount = 'none',
  mountColor = 'red',
  vipTier = null,
  trainerSpeechRef,
  lastHeroManualMoveAtRef,
  remotePlayers = [],
  heroMotionRef,
  ballThrowEffects = [],
  worldBossRaiders = [],
  lastActiveHuntFrameRef,
  onHuntFrameGap,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const outlineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const patrolRef = useRef<{ zoneId: string; phaseIdx: number; enteredAt: number }>({
    zoneId: '',
    phaseIdx: 0,
    enteredAt: 0,
  });
  const keysPressedRef = useRef<Set<string>>(new Set());
  const walkDestRef = useRef<{ x: number; y: number; createdAt: number } | null>(null);
  const seatedBenchRef = useRef<{ propId: string; x: number; y: number; benchX: number } | null>(null);
  const pendingSitBenchRef = useRef<{ propId: string; x: number; y: number; benchX: number } | null>(null);
  const santaDialogueRef = useRef<{ nextAt: number; hideAt: number }>({
    nextAt: Date.now() + 2200,
    hideAt: 0,
  });
  const heroFacingRef = useRef<FacingDirection>('down');
  const walkCycleRef = useRef<number>(0);
  const lastAutoTargetAtRef = useRef<number>(0);
  const lockedHuntUidRef = useRef<string | null>(null);
  const resumeHuntUidRef = useRef<string | null>(null);
  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    startY: number;
    camStartX: number;
    camStartY: number;
    dragged: boolean;
  }>({ isDown: false, startX: 0, startY: 0, camStartX: 0, camStartY: 0, dragged: false });

  const perimeterCacheRef = useRef<{
    zoneId: string;
    img: HTMLCanvasElement;
    dw: number;
    dh: number;
    items: { x: number; y: number; rx: number }[];
  } | null>(null);

  const propsRef = useRef({
    assets,
    zone,
    activeCreature,
    activeVel,
    wildMonsters,
    combatEffects,
    floatingTexts,
    targetMonsterId,
    openedChests,
    autoHuntActive,
    autoCaptureActive,
    autoCaptureFilter,
    autoCaptureNormal,
    normalFilter,
    autoCaptureShiny,
    shinyMinIvPct,
    clanBadge,
    onAutoTargetMonster,
    zoom,
    playerName,
    playerLevel,
    heroGender,
    heroOutfit,
    heroAura,
    equippedMount,
    mountColor,
    vipTier,
    trainerSpeechRef,
    lastHeroManualMoveAtRef,
    remotePlayers,
    heroMotionRef,
    ballThrowEffects,
    worldBossRaiders,
    lastActiveHuntFrameRef,
    onHuntFrameGap,
  });
  propsRef.current = {
    assets,
    zone,
    activeCreature,
    activeVel,
    wildMonsters,
    combatEffects,
    floatingTexts,
    targetMonsterId,
    openedChests,
    autoHuntActive,
    autoCaptureActive,
    autoCaptureFilter,
    autoCaptureNormal,
    normalFilter,
    autoCaptureShiny,
    shinyMinIvPct,
    clanBadge,
    onAutoTargetMonster,
    zoom,
    playerName,
    playerLevel,
    heroGender,
    heroOutfit,
    heroAura,
    equippedMount,
    mountColor,
    vipTier,
    trainerSpeechRef,
    lastHeroManualMoveAtRef,
    remotePlayers,
    heroMotionRef,
    ballThrowEffects,
    worldBossRaiders,
    lastActiveHuntFrameRef,
    onHuntFrameGap,
  };
  const remoteInterpRef = useRef<Map<string, { x: number; y: number; walkCycle: number }>>(new Map());
  const wildInterpRef = useRef<
    Map<
      string,
      { x: number; y: number; lastRawX: number; lastRawY: number; movingUntil: number; faceRight: boolean }
    >
  >(new Map());

  const terrainCacheRef = useRef<{ zoneId: string; canvas: HTMLCanvasElement } | null>(null);

  useEffect(() => {
    const buildTerrainCache = (z: HuntZoneDef, a: LoadedGameAssets) => {
      const off = document.createElement('canvas');
      off.width = z.worldWidth;
      off.height = z.worldHeight;
      const ctx = off.getContext('2d')!;
      ctx.imageSmoothingEnabled = false;

      // 1. Seamless Mirror-Tiled Biome Ground Floor (zero square seams or checkerboard stripes)
      ctx.fillStyle = z.groundColor;
      ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);

      const tileImg =
        z.biome === 'volcanic' || z.biome === 'ghost'
          ? a.groundTiles.volcanic
          : z.biome === 'ice' || z.biome === 'arctic' || z.id === 'villa_brisa'
            ? a.groundTiles.ice
            : z.biome === 'autumn' || z.biome === 'psychic'
              ? a.groundTiles.autumn
              : a.groundTiles.meadow;

      const tileSpan = 280;
      ctx.save();
      ctx.globalAlpha =
        z.id === 'villa_brisa'
          ? 0.32
          : z.biome === 'psychic' || z.biome === 'ghost'
            ? 0.36
            : z.biome === 'water' || z.biome === 'electric'
              ? 0.40
              : 0.48;
      let rowIdx = 0;
      for (let ty = 0; ty < z.worldHeight; ty += tileSpan, rowIdx++) {
        let colIdx = 0;
        for (let tx = 0; tx < z.worldWidth; tx += tileSpan, colIdx++) {
          const flipX = colIdx % 2 === 1 ? -1 : 1;
          const flipY = rowIdx % 2 === 1 ? -1 : 1;
          ctx.save();
          ctx.translate(tx + tileSpan / 2, ty + tileSpan / 2);
          ctx.scale(flipX, flipY);
          ctx.drawImage(tileImg, -tileSpan / 2 - 1, -tileSpan / 2 - 1, tileSpan + 2, tileSpan + 2);
          ctx.restore();
        }
      }
      ctx.restore();

      // Organic soft radial biome terrain undulations (breaks any remaining grid repetition)
      const blobCount = z.isSafeHub ? 22 : 42;
      for (let b = 0; b < blobCount; b++) {
        const bx = seededHash(b * 3.17, 1.9) * z.worldWidth;
        const by = seededHash(4.71, b * 2.43) * z.worldHeight;
        const br = 120 + seededHash(b * 5.1, b * 1.7) * 190;
        const warm = seededHash(b * 2.3, 9.1) > 0.48;
        const grad = ctx.createRadialGradient(bx, by, br * 0.12, bx, by, br);
        if (z.id === 'villa_brisa' || z.biome === 'ice' || z.biome === 'arctic') {
          grad.addColorStop(0, warm ? 'rgba(255, 255, 255, 0.22)' : 'rgba(186, 230, 253, 0.16)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        } else if (z.biome === 'volcanic') {
          grad.addColorStop(0, warm ? 'rgba(154, 52, 18, 0.20)' : 'rgba(24, 18, 16, 0.26)');
          grad.addColorStop(1, 'rgba(24, 18, 16, 0)');
        } else if (z.biome === 'water') {
          grad.addColorStop(0, warm ? 'rgba(253, 230, 138, 0.18)' : 'rgba(14, 165, 233, 0.16)');
          grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
        } else if (z.biome === 'electric') {
          grad.addColorStop(0, warm ? 'rgba(250, 204, 21, 0.16)' : 'rgba(22, 101, 52, 0.18)');
          grad.addColorStop(1, 'rgba(22, 101, 52, 0)');
        } else if (z.biome === 'autumn') {
          grad.addColorStop(0, warm ? 'rgba(234, 88, 12, 0.17)' : 'rgba(120, 53, 15, 0.18)');
          grad.addColorStop(1, 'rgba(120, 53, 15, 0)');
        } else if (z.biome === 'psychic') {
          grad.addColorStop(0, warm ? 'rgba(192, 132, 252, 0.22)' : 'rgba(88, 28, 135, 0.26)');
          grad.addColorStop(1, 'rgba(88, 28, 135, 0)');
        } else if (z.biome === 'ghost') {
          grad.addColorStop(0, warm ? 'rgba(79, 70, 229, 0.20)' : 'rgba(15, 23, 42, 0.34)');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        } else {
          grad.addColorStop(0, warm ? 'rgba(163, 230, 53, 0.16)' : 'rgba(21, 128, 61, 0.16)');
          grad.addColorStop(1, 'rgba(21, 128, 61, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bx, by, br * 1.25, br * 0.85, seededHash(b, 3) * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle cohesive biome tone balance & distinct ground landmarks
      if (z.biome === 'water') {
        ctx.fillStyle = 'rgba(14, 116, 144, 0.12)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
        // Sunlit coastal sandbars & shell shoals
        for (let i = 0; i < 18; i++) {
          const sx = 240 + seededHash(i * 4.1, 2.7) * (z.worldWidth - 480);
          const sy = 240 + seededHash(3.3, i * 6.2) * (z.worldHeight - 480);
          ctx.fillStyle = 'rgba(253, 230, 138, 0.16)';
          ctx.beginPath();
          ctx.ellipse(sx, sy, 62 + (i % 3) * 24, 28 + (i % 2) * 14, (i % 5) * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (z.biome === 'arctic' || z.biome === 'ice') {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.12)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
        for (let i = 0; i < 20; i++) {
          const sx = 200 + seededHash(i * 7.3, 1.4) * (z.worldWidth - 400);
          const sy = 200 + seededHash(8.1, i * 3.9) * (z.worldHeight - 400);
          ctx.fillStyle = 'rgba(240, 249, 255, 0.22)';
          ctx.beginPath();
          ctx.ellipse(sx, sy, 76, 18, -0.25, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (z.id === 'villa_brisa') {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
        for (let i = 0; i < 28; i++) {
          const dx = 90 + seededHash(i * 3.7, 5.1) * (z.worldWidth - 180);
          const dy = 80 + seededHash(2.9, i * 4.3) * (z.worldHeight - 160);
          const h = seededHash(dx * 0.13, dy * 0.19);
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.16 + h * 0.16).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(dx, dy, 48 + h * 34, 15 + h * 11, (h - 0.5) * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (z.biome === 'volcanic') {
        // Cooled basalt rock cracks & ember glow veins
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.24)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
          const vx = 260 + seededHash(i * 6.7, 3.1) * (z.worldWidth - 520);
          const vy = 260 + seededHash(2.1, i * 5.9) * (z.worldHeight - 520);
          ctx.beginPath();
          ctx.moveTo(vx, vy);
          ctx.lineTo(vx + 22, vy + 9);
          ctx.lineTo(vx + 36, vy - 4);
          ctx.stroke();
        }
      } else if (z.biome === 'electric') {
        ctx.fillStyle = 'rgba(234, 179, 8, 0.10)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
        for (let i = 0; i < 18; i++) {
          const ex = 260 + seededHash(i * 5.4, 2.2) * (z.worldWidth - 520);
          const ey = 260 + seededHash(1.8, i * 7.1) * (z.worldHeight - 520);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.13)';
          ctx.beginPath();
          ctx.ellipse(ex, ey, 54, 22, (i % 4) * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (z.biome === 'psychic') {
        ctx.fillStyle = 'rgba(109, 40, 217, 0.22)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
        // Soft mystic starlight rings
        for (let i = 0; i < 12; i++) {
          const px = 320 + seededHash(i * 8.2, 1.1) * (z.worldWidth - 640);
          const py = 300 + seededHash(6.4, i * 5.3) * (z.worldHeight - 600);
          ctx.strokeStyle = 'rgba(216, 180, 254, 0.18)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(px, py, 36, 18, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (z.biome === 'ghost') {
        ctx.fillStyle = 'rgba(30, 27, 75, 0.36)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
      } else if (z.biome === 'village') {
        ctx.fillStyle = 'rgba(132, 204, 22, 0.08)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
      }

      // 2. Organic, Non-Gridded Micro Surface Details Scattered Naturally by Seeded Coordinates
      const scatterCount = z.isSafeHub ? 280 : 620;
      for (let i = 0; i < scatterCount; i++) {
        const h = seededHash(i * 1.37 + 11, i * 2.91 + 29);
        const h2 = seededHash(i * 4.13 + 7, i * 1.73 + 53);
        const px = Math.floor(h * (z.worldWidth - 24)) + 12;
        const py = Math.floor(h2 * (z.worldHeight - 24)) + 12;
        const variant = seededHash(px * 0.07, py * 0.09);

        if (z.biome === 'ice' || z.biome === 'arctic' || z.id === 'villa_brisa') {
          ctx.globalAlpha = z.id === 'villa_brisa' ? 0.42 : 0.34;
          ctx.fillStyle = variant > 0.68 ? '#ffffff' : '#bae6fd';
          ctx.fillRect(px, py, 4, 2);
          ctx.fillRect(px + 1, py - 1, 2, 4);
        } else if (z.biome === 'volcanic') {
          ctx.globalAlpha = variant > 0.72 ? 0.48 : 0.30;
          ctx.fillStyle = variant > 0.72 ? '#f97316' : variant > 0.4 ? '#7c2d12' : '#44403c';
          ctx.fillRect(px, py, 5, 2);
          ctx.fillRect(px + 2, py - 2, 3, 2);
        } else if (z.biome === 'autumn') {
          ctx.globalAlpha = 0.42;
          ctx.fillStyle = variant > 0.65 ? '#ea580c' : variant > 0.32 ? '#f59e0b' : '#b45309';
          ctx.fillRect(px, py, 4, 3);
          ctx.fillRect(px + 3, py + 2, 2, 2);
        } else if (z.biome === 'water') {
          ctx.globalAlpha = 0.34;
          ctx.fillStyle = variant > 0.62 ? '#fef08a' : variant > 0.3 ? '#e2e8f0' : '#38bdf8';
          ctx.fillRect(px, py, 4, 3);
          ctx.fillRect(px + 5, py - 1, 2, 2);
        } else if (z.biome === 'psychic' || z.biome === 'ghost') {
          ctx.globalAlpha = 0.36;
          ctx.fillStyle =
            z.biome === 'psychic'
              ? variant > 0.62 ? '#f472b6' : '#c084fc'
              : variant > 0.62 ? '#a5b4fc' : '#6366f1';
          ctx.fillRect(px, py, 3, 3);
          ctx.fillRect(px + 4, py - 2, 2, 2);
        } else if (z.biome === 'electric') {
          ctx.globalAlpha = 0.38;
          ctx.fillStyle = variant > 0.68 ? '#fde047' : '#65a30d';
          ctx.fillRect(px, py, 3, 5);
          ctx.fillRect(px + 4, py - 2, 3, 5);
        } else {
          ctx.globalAlpha = 0.3;
          ctx.fillStyle = '#4d7c0f';
          ctx.fillRect(px, py, 3, 6);
          ctx.fillRect(px + 4, py - 1, 3, 6);
          if (variant > 0.78) {
            ctx.globalAlpha = 0.56;
            ctx.fillStyle = variant > 0.89 ? '#fde047' : '#f9a8d4';
            ctx.fillRect(px + 2, py - 2, 3, 3);
          }
        }
      }
      ctx.globalAlpha = 1;

      // 3. Organic Walkable Shallow Water / Layered Ice / Dense Thicket zones with wavy natural shorelines
      for (const sh of z.walkableShallows ?? []) {
        ctx.save();
        const seed = (sh.x * 0.013 + sh.y * 0.019) % (Math.PI * 2);
        const cx = sh.x + sh.w * 0.5;
        const cy = sh.y + sh.h * 0.5;
        const traceShallow = (pad: number) => {
          if (sh.shape === 'rect') {
            ctx.beginPath();
            ctx.roundRect(sh.x - pad, sh.y - pad, sh.w + pad * 2, sh.h + pad * 2, 34);
          } else {
            traceSmoothClosedPoly(
              ctx,
              buildOrganicBlobPoints(cx, cy, sh.w * 0.5 + pad, sh.h * 0.5 + pad, seed, 28)
            );
          }
        };

        if (sh.kind === 'water') {
          ctx.fillStyle = 'rgba(20, 62, 72, 0.36)';
          traceShallow(9);
          ctx.fill();

          ctx.fillStyle = 'rgba(34, 152, 178, 0.44)';
          traceShallow(0);
          ctx.fill();

          ctx.strokeStyle = 'rgba(186, 230, 253, 0.56)';
          ctx.lineWidth = 3.5;
          ctx.stroke();
        } else if (sh.kind === 'ice') {
          ctx.fillStyle = 'rgba(14, 116, 144, 0.25)';
          traceShallow(8);
          ctx.fill();

          ctx.fillStyle = 'rgba(207, 244, 254, 0.54)';
          traceShallow(0);
          ctx.fill();

          ctx.strokeStyle = 'rgba(240, 249, 255, 0.85)';
          ctx.lineWidth = 3.5;
          ctx.stroke();
        } else if (sh.kind === 'thicket') {
          ctx.fillStyle = 'rgba(16, 54, 24, 0.34)';
          traceShallow(8);
          ctx.fill();

          ctx.fillStyle = 'rgba(26, 98, 46, 0.28)';
          traceShallow(0);
          ctx.fill();

          ctx.strokeStyle = 'rgba(74, 222, 128, 0.24)';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Soft-blended Ground_grass terrain patches
      ctx.save();
      ctx.globalAlpha = 0.72;
      for (const gp of z.groundPatches) {
        const s = getGroundPatchSlice(gp.biomeRow, gp.kind);
        const sc = gp.scale ?? 2.8;
        const dw = s.w * sc;
        const dh = s.h * sc;
        ctx.drawImage(a.groundGrass, s.x, s.y, s.w, s.h, gp.x - dw / 2, gp.y - dh / 2, dw, dh);
      }
      ctx.restore();

      // 5. Walkable stamps on terrain layer (ice sheets, lilypad stepping stones, tall wild grass)
      for (const st of z.stamps ?? []) {
        if (!st.walkable) continue;
        const img = a.stamps[st.kind];
        if (!img) continue;
        const sc = st.scale ?? 0.72;
        const dw = img.width * sc;
        const dh = img.height * sc;
        ctx.drawImage(img, st.x - dw / 2, st.y - dh / 2, dw, dh);
      }

      // 6. Winding Interconnected Trails + Soft Natural Clearings (no rigid grid boxes)
      const roadScale = 2.4;
      const trailRoads = z.roads.filter((r) => r.kind === 'trail' && r.points && r.points.length >= 2);
      const stripRoads = z.roads.filter((r) => r.kind === 'hstrip' || r.kind === 'vstrip');
      const nodeRoads = z.roads.filter(
        (r) => r.kind !== 'hstrip' && r.kind !== 'vstrip' && r.kind !== 'trail'
      );

      const getRoadPattern = (sheet: HTMLImageElement): CanvasPattern | null => {
        const ps = ROAD_SLICES.plaza;
        const patCanvas = document.createElement('canvas');
        const pw = Math.max(24, Math.round(ps.w * 1.45));
        const ph = Math.max(24, Math.round(ps.h * 1.45));
        patCanvas.width = pw;
        patCanvas.height = ph;
        const pCtx = patCanvas.getContext('2d');
        if (!pCtx) return null;
        pCtx.imageSmoothingEnabled = false;
        pCtx.drawImage(sheet, ps.x + 2, ps.y + 2, ps.w - 4, ps.h - 4, 0, 0, pw, ph);
        return ctx.createPattern(patCanvas, 'repeat');
      };

      const trailRimColor =
        z.biome === 'volcanic'
          ? 'rgba(42, 24, 19, 0.62)'
          : z.biome === 'ice' || z.biome === 'arctic' || z.id === 'villa_brisa'
            ? 'rgba(148, 184, 208, 0.45)'
            : z.biome === 'psychic'
              ? 'rgba(76, 29, 149, 0.42)'
              : z.biome === 'ghost'
                ? 'rgba(15, 23, 42, 0.55)'
                : 'rgba(68, 52, 34, 0.36)';

      for (const rd of trailRoads) {
        const sheet = a.roads[`${rd.style}_${rd.variant}`] ?? a.roads.road1_grass;
        const smoothPts = buildSmoothTrailPoints(rd.points!, 10);
        if (smoothPts.length < 2) continue;
        const trailW = rd.width ?? 58;
        const pattern = getRoadPattern(sheet);

        const traceTrail = () => {
          ctx.beginPath();
          ctx.moveTo(smoothPts[0].x, smoothPts[0].y);
          for (let i = 1; i < smoothPts.length; i++) {
            ctx.lineTo(smoothPts[i].x, smoothPts[i].y);
          }
        };

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Soft outer verge / natural dirt shoulder
        traceTrail();
        ctx.strokeStyle = trailRimColor;
        ctx.lineWidth = trailW + 16;
        ctx.stroke();

        // Villa Brisa snow-bank dusting along the village lane edges
        if (z.id === 'villa_brisa') {
          traceTrail();
          ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
          ctx.lineWidth = trailW + 8;
          ctx.stroke();
        }

        // Core textured footpath
        traceTrail();
        ctx.strokeStyle = pattern ?? '#b8a07a';
        ctx.lineWidth = trailW;
        ctx.stroke();

        // Subtle worn center track & scattered trailside pebbles
        traceTrail();
        ctx.strokeStyle =
          z.id === 'villa_brisa'
            ? 'rgba(224, 242, 254, 0.24)'
            : z.biome === 'volcanic'
              ? 'rgba(28, 18, 16, 0.24)'
              : 'rgba(255, 248, 225, 0.14)';
        ctx.lineWidth = Math.max(12, trailW * 0.34);
        ctx.stroke();

        for (let i = 1; i < smoothPts.length - 1; i += 3) {
          const p = smoothPts[i];
          const prev = smoothPts[i - 1];
          const ang = Math.atan2(p.y - prev.y, p.x - prev.x) + Math.PI * 0.5;
          const side = i % 2 === 0 ? 1 : -1;
          const offset = (trailW * 0.45 + seededHash(p.x, p.y) * 9) * side;
          const px = p.x + Math.cos(ang) * offset;
          const py = p.y + Math.sin(ang) * offset;
          ctx.fillStyle = z.biome === 'ice' || z.id === 'villa_brisa' ? 'rgba(226, 232, 240, 0.55)' : 'rgba(120, 102, 78, 0.48)';
          ctx.beginPath();
          ctx.ellipse(px, py, 3.2, 2.1, ang, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (const rd of stripRoads) {
        const sheet = a.roads[`${rd.style}_${rd.variant}`] ?? a.roads.road1_grass;
        if (rd.kind === 'hstrip') {
          const xStart = rd.x;
          const xEnd = rd.x2 ?? rd.x + 400;
          const len = Math.max(60, xEnd - xStart);
          const midS = ROAD_SLICES.hMid;
          const leftS = ROAD_SLICES.hCapLeft;
          const rightS = ROAD_SLICES.hCapRight;
          const dh = midS.h * roadScale;
          const capW = leftS.w * roadScale;
          const segW = midS.w * roadScale;
          const yTop = rd.y - dh / 2;

          ctx.drawImage(sheet, leftS.x, leftS.y, leftS.w, leftS.h, xStart, yTop, capW, dh);
          let curX = xStart + capW;
          while (curX < xStart + len - capW) {
            const drawW = Math.min(segW, xStart + len - capW - curX);
            const srcW = (drawW / segW) * midS.w;
            ctx.drawImage(sheet, midS.x, midS.y, srcW, midS.h, curX, yTop, drawW, dh);
            curX += drawW;
          }
          ctx.drawImage(
            sheet,
            rightS.x,
            rightS.y,
            rightS.w,
            rightS.h,
            xStart + len - capW,
            yTop,
            capW,
            dh
          );
        } else if (rd.kind === 'vstrip') {
          const yStart = rd.y;
          const yEnd = rd.y2 ?? rd.y + 400;
          const len = Math.max(60, yEnd - yStart);
          const midS = ROAD_SLICES.vMid;
          const topS = ROAD_SLICES.vCapTop;
          const botS = ROAD_SLICES.vCapBot;
          const dw = midS.w * roadScale;
          const capH = topS.h * roadScale;
          const segH = midS.h * roadScale;
          const xLeft = rd.x - dw / 2;

          ctx.drawImage(sheet, topS.x, topS.y, topS.w, topS.h, xLeft, yStart, dw, capH);
          let curY = yStart + capH;
          while (curY < yStart + len - capH) {
            const drawH = Math.min(segH, yStart + len - capH - curY);
            const srcH = (drawH / segH) * midS.h;
            ctx.drawImage(sheet, midS.x, midS.y, midS.w, srcH, xLeft, curY, dw, drawH);
            curY += drawH;
          }
          ctx.drawImage(
            sheet,
            botS.x,
            botS.y,
            botS.w,
            botS.h,
            xLeft,
            yStart + len - capH,
            dw,
            capH
          );
        }
      }

      for (const rd of nodeRoads) {
        const sheet = a.roads[`${rd.style}_${rd.variant}`] ?? a.roads.road1_grass;
        const s =
          rd.kind === 'square'
            ? ROAD_SLICES.square
            : rd.kind === 'cross'
              ? ROAD_SLICES.cross
              : ROAD_SLICES.plaza;
        const dw = s.w * roadScale;
        const dh = s.h * roadScale;
        ctx.save();
        if (!z.isSafeHub) {
          // Organic rounded clearing on wild trails (no sharp box corners)
          ctx.beginPath();
          ctx.ellipse(rd.x, rd.y, dw * 0.56, dh * 0.52, 0, 0, Math.PI * 2);
          ctx.fillStyle = trailRimColor;
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(rd.x, rd.y, dw * 0.48, dh * 0.45, 0, 0, Math.PI * 2);
          ctx.clip();
        }
        ctx.drawImage(sheet, s.x, s.y, s.w, s.h, rd.x - dw / 2, rd.y - dh / 2, dw, dh);
        ctx.restore();
      }

      // Crisp winter frost-rim dusting along Villa Brisa plazas
      if (z.id === 'villa_brisa') {
        ctx.save();
        for (const rd of nodeRoads) {
          const s =
            rd.kind === 'square'
              ? ROAD_SLICES.square
              : rd.kind === 'cross'
                ? ROAD_SLICES.cross
                : ROAD_SLICES.plaza;
          const dw = s.w * roadScale;
          const dh = s.h * roadScale;
          ctx.fillStyle = 'rgba(224, 242, 254, 0.24)';
          ctx.beginPath();
          ctx.roundRect(rd.x - dw / 2 + 2, rd.y - dh / 2 + 2, dw - 4, dh - 4, 18);
          ctx.fill();
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.56)';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 7. Curved Organic River / Lava / Ice Channels (no flat rectangular river bars)
      for (const rv of z.rivers) {
        const rKind = rv.kind ?? 'water';
        const outerPoly = buildRiverPolygonPoints(rv, 13, 46);
        const shorePoly = buildRiverPolygonPoints(rv, 6.5, 46);
        const fluidPoly = buildRiverPolygonPoints(rv, 0, 46);

        ctx.save();
        if (rKind === 'lava') {
          ctx.fillStyle = '#140806';
          traceSmoothClosedPoly(ctx, outerPoly);
          ctx.fill();

          ctx.fillStyle = '#5c190c';
          traceSmoothClosedPoly(ctx, shorePoly);
          ctx.fill();

          const lavaGrad = ctx.createLinearGradient(rv.x, rv.y, rv.x + rv.w, rv.y + rv.h);
          lavaGrad.addColorStop(0, '#9a290b');
          lavaGrad.addColorStop(0.5, '#d9480f');
          lavaGrad.addColorStop(1, '#b42309');
          ctx.fillStyle = lavaGrad;
          traceSmoothClosedPoly(ctx, fluidPoly);
          ctx.fill();

          ctx.save();
          traceSmoothClosedPoly(ctx, fluidPoly);
          ctx.clip();
          ctx.fillStyle = 'rgba(28, 12, 10, 0.45)';
          for (let ly = rv.y + 24; ly < rv.y + rv.h - 24; ly += 52) {
            const cx = getRiverCenterAt(rv, ly);
            ctx.beginPath();
            ctx.ellipse(cx + (((ly % 48) - 24) * 0.8), ly, 18, 8, 0.25, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          ctx.strokeStyle = 'rgba(253, 186, 116, 0.52)';
          ctx.lineWidth = 3.5;
          traceSmoothClosedPoly(ctx, fluidPoly);
          ctx.stroke();
        } else if (rKind === 'ice') {
          ctx.fillStyle = '#7dd3fc';
          traceSmoothClosedPoly(ctx, outerPoly);
          ctx.fill();

          ctx.fillStyle = '#e0f2fe';
          traceSmoothClosedPoly(ctx, shorePoly);
          ctx.fill();

          ctx.fillStyle = z.waterColor;
          traceSmoothClosedPoly(ctx, fluidPoly);
          ctx.fill();

          ctx.strokeStyle = 'rgba(240, 249, 255, 0.72)';
          ctx.lineWidth = 3;
          traceSmoothClosedPoly(ctx, fluidPoly);
          ctx.stroke();
        } else {
          ctx.fillStyle = z.id === 'villa_brisa' ? '#94b8d0' : '#244123';
          traceSmoothClosedPoly(ctx, outerPoly);
          ctx.fill();

          ctx.fillStyle = z.id === 'villa_brisa' ? '#f1f5f9' : '#b79e72';
          traceSmoothClosedPoly(ctx, shorePoly);
          ctx.fill();

          const waterGrad = ctx.createLinearGradient(rv.x, rv.y, rv.x + rv.w * 0.5, rv.y + rv.h);
          waterGrad.addColorStop(0, z.id === 'villa_brisa' ? '#0e7490' : '#0284c7');
          waterGrad.addColorStop(0.5, z.waterColor);
          waterGrad.addColorStop(1, z.id === 'villa_brisa' ? '#155e75' : '#0369a1');
          ctx.fillStyle = waterGrad;
          traceSmoothClosedPoly(ctx, fluidPoly);
          ctx.fill();

          ctx.strokeStyle =
            z.id === 'villa_brisa' ? 'rgba(224, 242, 254, 0.68)' : 'rgba(186, 230, 253, 0.44)';
          ctx.lineWidth = 3.5;
          traceSmoothClosedPoly(ctx, fluidPoly);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 8. Soft Natural Biome Enclosure (feathered border depths, zero harsh neon rectangular stripes)
      if (!z.isSafeHub) {
        const margin = 96;
        const outerColor =
          z.biome === 'volcanic'
            ? '#120807'
            : z.biome === 'ice' || z.biome === 'arctic'
              ? '#0b354f'
              : z.biome === 'water'
                ? '#0f4760'
                : z.biome === 'ghost'
                  ? '#090d1e'
                  : z.biome === 'psychic'
                    ? '#1e1036'
                    : z.biome === 'autumn'
                      ? '#24140d'
                      : '#142416';
        ctx.fillStyle = outerColor;
        ctx.fillRect(0, 0, z.worldWidth, margin);
        ctx.fillRect(0, z.worldHeight - margin, z.worldWidth, margin);
        ctx.fillRect(0, 0, margin, z.worldHeight);
        ctx.fillRect(z.worldWidth - margin, 0, margin, z.worldHeight);

        const softRim =
          z.biome === 'volcanic'
            ? 'rgba(194, 65, 12, 0.35)'
            : z.biome === 'ice' || z.biome === 'arctic'
              ? 'rgba(186, 230, 253, 0.42)'
              : z.biome === 'water'
                ? 'rgba(214, 196, 154, 0.42)'
                : z.biome === 'psychic'
                  ? 'rgba(168, 85, 247, 0.30)'
                  : 'rgba(63, 98, 18, 0.35)';
        ctx.strokeStyle = softRim;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.roundRect(margin - 2, margin - 2, z.worldWidth - (margin - 2) * 2, z.worldHeight - (margin - 2) * 2, 48);
        ctx.stroke();
      }

      // 9. Natural Varied Perimeter Rock/Cliff Framing around edges (with organic stagger)
      const borderKind =
        z.borderStyle === 'volcanic' || z.biome === 'volcanic'
          ? 'volcanic_rim'
          : z.borderStyle === 'ice' || z.biome === 'ice' || z.biome === 'arctic'
            ? 'glacier_ridge'
            : z.borderStyle === 'river' || z.biome === 'water'
              ? 'river_rocks'
              : 'cliff_moss';
      const borderImg = a.stamps[borderKind];
      if (borderImg) {
        const baseSc = z.isSafeHub ? 0.34 : 0.46;
        const step = z.isSafeHub ? 260 : 152;
        const inset = z.isSafeHub ? 6 : 36;
        for (let bx = 70; bx < z.worldWidth - 70; bx += step) {
          if (z.isSafeHub && Math.abs(bx - z.spawnX) <= 180) continue;
          const hTop = seededHash(bx * 0.11, 1.3);
          const hBot = seededHash(bx * 0.17, 7.9);
          const scT = baseSc * (0.9 + hTop * 0.22);
          const scB = baseSc * (0.9 + hBot * 0.22);
          const bwT = borderImg.width * scT;
          const bhT = borderImg.height * scT;
          const bwB = borderImg.width * scB;
          const bhB = borderImg.height * scB;
          ctx.drawImage(borderImg, bx - bwT / 2 + (hTop - 0.5) * 18, inset + hTop * 10, bwT, bhT);
          ctx.drawImage(
            borderImg,
            bx - bwB / 2 + (hBot - 0.5) * 18,
            z.worldHeight - bhB - inset - hBot * 10,
            bwB,
            bhB
          );
        }
        if (!z.isSafeHub) {
          for (let by = 130; by < z.worldHeight - 130; by += step) {
            const hL = seededHash(2.1, by * 0.13);
            const hR = seededHash(8.7, by * 0.19);
            const scL = baseSc * (0.9 + hL * 0.22);
            const scR = baseSc * (0.9 + hR * 0.22);
            const bwL = borderImg.width * scL;
            const bhL = borderImg.height * scL;
            const bwR = borderImg.width * scR;
            const bhR = borderImg.height * scR;
            ctx.drawImage(borderImg, inset + hL * 10, by - bhL / 2 + (hL - 0.5) * 18, bwL, bhL);
            ctx.drawImage(
              borderImg,
              z.worldWidth - bwR - inset - hR * 10,
              by - bhR / 2 + (hR - 0.5) * 18,
              bwR,
              bhR
            );
          }
        }
      }

      // Soft outer shadow vignette so map limits blend organically
      const edgeW = 48;
      const topG = ctx.createLinearGradient(0, 0, 0, edgeW);
      topG.addColorStop(0, 'rgba(3, 10, 22, 0.58)');
      topG.addColorStop(1, 'rgba(3, 10, 22, 0)');
      ctx.fillStyle = topG;
      ctx.fillRect(0, 0, z.worldWidth, edgeW);

      const botG = ctx.createLinearGradient(0, z.worldHeight - edgeW, 0, z.worldHeight);
      botG.addColorStop(0, 'rgba(3, 10, 22, 0)');
      botG.addColorStop(1, 'rgba(3, 10, 22, 0.58)');
      ctx.fillStyle = botG;
      ctx.fillRect(0, z.worldHeight - edgeW, z.worldWidth, edgeW);

      terrainCacheRef.current = { zoneId: z.id, canvas: off };
    };

    if (!terrainCacheRef.current || terrainCacheRef.current.zoneId !== zone.id) {
      buildTerrainCache(zone, assets);
    }
  }, [zone, assets]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      keysPressedRef.current.add(k);
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        walkDestRef.current = null;
        pendingSitBenchRef.current = null;
        seatedBenchRef.current = null;
        cameraOffsetRef.current.freePan = false;
      }
      if (k === ' ') {
        cameraOffsetRef.current.freePan = false;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [cameraOffsetRef]);

  // Snap camera immediately centered on trainer whenever switching zones (hunt <-> Villa Brisa)
  useEffect(() => {
    walkDestRef.current =
      zone.id === 'world_boss_arena' && !propsRef.current.autoHuntActive
        ? { x: 790, y: 540, createdAt: performance.now() }
        : null;
    pendingSitBenchRef.current = null;
    seatedBenchRef.current = null;
    lockedHuntUidRef.current = null;
    resumeHuntUidRef.current = null;
    dragStateRef.current.isDown = false;
    cameraOffsetRef.current.freePan = false;
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    const ez = getEffectiveZoom(cw, ch, zone, propsRef.current.zoom);
    const viewW = cw / ez;
    const viewH = ch / ez;
    const maxCamX = Math.max(0, zone.worldWidth - viewW);
    const maxCamY = Math.max(0, zone.worldHeight - viewH);
    cameraOffsetRef.current.x = Math.max(0, Math.min(maxCamX, heroPosRef.current.x - viewW / 2));
    cameraOffsetRef.current.y = Math.max(0, Math.min(maxCamY, heroPosRef.current.y - viewH / 2));
  }, [zone.id, zone.worldWidth, zone.worldHeight, zone.isSafeHub, heroPosRef, cameraOffsetRef]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const rawDtMs = now - lastTime;
      const dt = Math.min(0.05, rawDtMs / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(loop);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }

      const ctx = canvas.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      const {
        assets: a,
        zone: z,
        activeCreature: comp,
        activeVel: currentVel,
        wildMonsters: monsters,
        combatEffects: effects,
        floatingTexts: floats,
        targetMonsterId: targetId,
        openedChests: chests,
        autoHuntActive: isAutoHunt,
        autoCaptureActive: isAutoCap,
        autoCaptureFilter: capFilter,
        autoCaptureNormal: isCapNormal,
        normalFilter: normFilter,
        autoCaptureShiny: isCapShiny,
        shinyMinIvPct: shyMinIv,
        clanBadge: curClanBadge,
        onAutoTargetMonster: autoTargetCb,
        zoom: currentZoom,
        playerName: pName,
        playerLevel: pLevel,
        heroGender: currentGender,
        vipTier: curVipTier,
      } = propsRef.current;

      const nowEpoch = Date.now();

      // Pokémon locomotion speed anchored to its Level + Movement VEL stat (separate from attack cooldowns)
      const compLevel = comp?.level ?? 1;
      const compMoveSpeed = Math.min(
        295,
        Math.round(
          108 +
            Math.min(92, compLevel * 1.15) +
            Math.min(95, Math.max(0, currentVel - 16) * 0.48)
        )
      );
      const isHeroMounted =
        propsRef.current.equippedMount === 'holiday_convertible' ||
        propsRef.current.equippedMount === 'christmas_horse';
      const baseWalkSpeed = Math.max(168, Math.round(compMoveSpeed * 1.16));
      const speed = isHeroMounted && !seatedBenchRef.current
        ? Math.round(baseWalkSpeed * 1.28)
        : baseWalkSpeed;
      let dx = 0;
      let dy = 0;
      const keys = keysPressedRef.current;
      if (keys.has('w') || keys.has('arrowup')) dy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;

      let isMoving = false;
      let isUserWalking = false;
      const manualInput = dx !== 0 || dy !== 0;

      const padX = z.isSafeHub ? 50 : 165;
      const padY = z.isSafeHub ? 60 : 165;

      const steerViaBridge = (hx: number, hy: number, destX: number, destY: number) => {
        for (const rv of z.rivers) {
          if (rv.shape === 'pond') continue;
          if (rv.h > rv.w) {
            const riverHeroX = getRiverCenterAt(rv, hy);
            const riverDestX = getRiverCenterAt(rv, destY);
            const crossesX =
              (hx < riverHeroX - 24 && destX > riverDestX + 24) ||
              (hx > riverHeroX + 24 && destX < riverDestX - 24);
            if (crossesX && z.bridges.length > 0) {
              let bestBr = z.bridges[0];
              let bestScore = Infinity;
              for (const br of z.bridges) {
                const s = Math.hypot(br.x - hx, br.y - hy) + Math.hypot(destX - br.x, destY - br.y);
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
            if (crossesY && z.bridges.length > 0) {
              let bestBr = z.bridges[0];
              let bestScore = Infinity;
              for (const br of z.bridges) {
                const s = Math.hypot(br.x - hx, br.y - hy) + Math.hypot(destX - br.x, destY - br.y);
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
      };

      if (manualInput) {
        seatedBenchRef.current = null;
        pendingSitBenchRef.current = null;
        const len = Math.hypot(dx, dy);
        const curX = heroPosRef.current.x;
        const curY = heroPosRef.current.y;
        const nextPos = moveWithWaterSlide(
          z,
          a,
          curX,
          curY,
          curX + (dx / len) * speed * dt,
          curY + (dy / len) * speed * dt,
          padX,
          padY
        );
        heroPosRef.current.x = nextPos.x;
        heroPosRef.current.y = nextPos.y;
        if (Math.abs(dx) >= Math.abs(dy)) {
          heroFacingRef.current = dx < 0 ? 'left' : 'right';
        } else {
          heroFacingRef.current = dy < 0 ? 'up' : 'down';
        }
        cameraOffsetRef.current.freePan = false;
        isMoving = true;
        isUserWalking = true;
        if (propsRef.current.lastHeroManualMoveAtRef) {
          propsRef.current.lastHeroManualMoveAtRef.current = now;
        }
      } else if (walkDestRef.current) {
        seatedBenchRef.current = null;
        const curX = heroPosRef.current.x;
        const curY = heroPosRef.current.y;
        const stepGoal = steerViaBridge(curX, curY, walkDestRef.current.x, walkDestRef.current.y);
        const tx = stepGoal.x - curX;
        const ty = stepGoal.y - curY;
        const dist = Math.hypot(walkDestRef.current.x - curX, walkDestRef.current.y - curY);
        const stepDist = Math.max(1, Math.hypot(tx, ty));
        if (dist < 12) {
          walkDestRef.current = null;
          if (pendingSitBenchRef.current) {
            const targetBench = pendingSitBenchRef.current;
            pendingSitBenchRef.current = null;
            heroPosRef.current.x = targetBench.x;
            heroPosRef.current.y = targetBench.y;
            heroFacingRef.current = 'down';
            seatedBenchRef.current = targetBench;
          }
        } else {
          const nextPos = moveWithWaterSlide(
            z,
            a,
            curX,
            curY,
            curX + (tx / stepDist) * speed * dt,
            curY + (ty / stepDist) * speed * dt,
            padX,
            padY
          );
          if (Math.hypot(nextPos.x - curX, nextPos.y - curY) < 0.35) {
            walkDestRef.current = null;
            if (
              pendingSitBenchRef.current &&
              Math.hypot(
                heroPosRef.current.x - pendingSitBenchRef.current.x,
                heroPosRef.current.y - pendingSitBenchRef.current.y
              ) < 42
            ) {
              const targetBench = pendingSitBenchRef.current;
              pendingSitBenchRef.current = null;
              heroPosRef.current.x = targetBench.x;
              heroPosRef.current.y = targetBench.y;
              heroFacingRef.current = 'down';
              seatedBenchRef.current = targetBench;
            } else {
              pendingSitBenchRef.current = null;
            }
          } else {
            heroPosRef.current.x = nextPos.x;
            heroPosRef.current.y = nextPos.y;
            if (Math.abs(tx) >= Math.abs(ty)) {
              heroFacingRef.current = tx < 0 ? 'left' : 'right';
            } else {
              heroFacingRef.current = ty < 0 ? 'up' : 'down';
            }
            cameraOffsetRef.current.freePan = false;
            isMoving = true;
            isUserWalking = true;
            if (propsRef.current.lastHeroManualMoveAtRef && z.id !== 'world_boss_arena') {
              propsRef.current.lastHeroManualMoveAtRef.current = now;
            }
          }
        }
      } else if (isAutoHunt && !z.isSafeHub && !dragStateRef.current.isDown) {
        // 3-Phase Cyclical Auto-Hunt Patrol Script covering all zone sectors
        const patrolPts =
          z.patrolPoints && z.patrolPoints.length > 0
            ? z.patrolPoints
            : [
                { x: z.spawnX, y: z.spawnY },
                { x: Math.round(z.worldWidth * 0.7), y: Math.round(z.worldHeight * 0.35) },
                { x: Math.round(z.worldWidth * 0.68), y: Math.round(z.worldHeight * 0.68) },
              ];
        if (patrolRef.current.zoneId !== z.id) {
          patrolRef.current = { zoneId: z.id, phaseIdx: 0, enteredAt: now };
        }

        const hx = heroPosRef.current.x;
        const hy = heroPosRef.current.y;
        const phaseWaypoint = patrolPts[patrolRef.current.phaseIdx % patrolPts.length];

        // Priority 0: Defeated wild Pokémon awaiting 1 Poké Ball capture (honoring Normal/Shiny Auto-Capture filters)
        let pendingCapture: WildMonsterEntity | null = null;
        if (isAutoCap || isCapNormal || isCapShiny) {
          let bestCapDist = 360;
          for (const m of monsters) {
            if (
              m.hp === 0 &&
              m.respawnAt === 0 &&
              !m.captureAttempted &&
              (m.captureUntil ?? 0) > nowEpoch &&
              isEligibleAutoCaptureMonster(m, {
                autoCaptureActive: isAutoCap,
                autoCaptureFilter: capFilter,
                autoCaptureNormal: isCapNormal,
                normalFilter: normFilter,
                autoCaptureShiny: isCapShiny,
                shinyMinIvPct: shyMinIv,
              })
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
          heroFacingRef.current = pendingCapture.x < hx ? 'left' : 'right';
          if (targetId !== pendingCapture.uid && now - lastAutoTargetAtRef.current > 180) {
            lastAutoTargetAtRef.current = now;
            autoTargetCb(pendingCapture.uid);
          }
        } else {
          // Maintain strict hunt target lock on the first attacked monster,
          // only detouring if an alive Shiny spawns within ~4 meters (235px) of companion/trainer.
          const currentTargetObj = targetId
            ? monsters.find((m) => m.uid === targetId && m.hp > 0 && m.respawnAt === 0) ?? null
            : null;
          if (
            currentTargetObj &&
            (currentTargetObj.attackedByPlayer || currentTargetObj.hp < currentTargetObj.maxHp)
          ) {
            lockedHuntUidRef.current = currentTargetObj.uid;
          }

          let lockedMonster = lockedHuntUidRef.current
            ? monsters.find((m) => m.uid === lockedHuntUidRef.current && m.hp > 0 && m.respawnAt === 0) ?? null
            : null;

          if (!lockedMonster) {
            lockedHuntUidRef.current = null;
            if (resumeHuntUidRef.current) {
              const resumed = monsters.find(
                (m) => m.uid === resumeHuntUidRef.current && m.hp > 0 && m.respawnAt === 0
              );
              resumeHuntUidRef.current = null;
              if (resumed) {
                lockedHuntUidRef.current = resumed.uid;
                lockedMonster = resumed;
                if (targetId !== resumed.uid && now - lastAutoTargetAtRef.current > 180) {
                  lastAutoTargetAtRef.current = now;
                  autoTargetCb(resumed.uid);
                }
              }
            }
          }

          const refX = companionPosRef.current.x;
          const refY = companionPosRef.current.y;
          const nearbyShiny = monsters.find(
            (m) =>
              m.hp > 0 &&
              m.respawnAt === 0 &&
              m.isShiny &&
              (Math.hypot(m.x - refX, m.y - refY) <= 235 || Math.hypot(m.x - hx, m.y - hy) <= 235)
          );

          let sectorTarget: WildMonsterEntity | null = null;
          if (nearbyShiny) {
            if (
              lockedMonster &&
              !lockedMonster.isShiny &&
              lockedMonster.uid !== nearbyShiny.uid
            ) {
              resumeHuntUidRef.current = lockedMonster.uid;
            }
            lockedHuntUidRef.current = nearbyShiny.uid;
            sectorTarget = nearbyShiny;
          } else if (lockedMonster) {
            sectorTarget = lockedMonster;
          } else {
            const isWorldBossZone = z.id === 'world_boss_arena';
            let bestScore = Infinity;
            for (const m of monsters) {
              if (m.hp <= 0 || m.respawnAt > 0) continue;
              const dHero = Math.hypot(m.x - hx, m.y - hy);
              const dPhase = Math.hypot(m.x - phaseWaypoint.x, m.y - phaseWaypoint.y);
              const inSector =
                z.isLegendaryZone ||
                isWorldBossZone ||
                dPhase <= 480 ||
                dHero <= 230 ||
                (m.isShiny && dHero <= 235);
              if (!inSector) continue;
              const priorityWeight = m.isShiny ? -140 : m.rarity === 'LEGENDARIO' ? -50 : 0;
              const score = dHero + priorityWeight;
              if (score < bestScore) {
                bestScore = score;
                sectorTarget = m;
              }
            }
          }

          // Advance to next patrol phase ONLY once trainer reaches current sector & clears it, OR after 15s timeout
          const distToPhase = Math.hypot(hx - phaseWaypoint.x, hy - phaseWaypoint.y);
          const phaseElapsed = now - patrolRef.current.enteredAt;
          const engagedClose =
            sectorTarget &&
            Math.hypot(sectorTarget.x - hx, sectorTarget.y - hy) < 175 &&
            (sectorTarget.attackedByPlayer || sectorTarget.hp < sectorTarget.maxHp);

          if (
            ((!sectorTarget && distToPhase < 240 && phaseElapsed > 2000) ||
              (phaseElapsed > 15000 && !engagedClose)) &&
            patrolPts.length > 1
          ) {
            patrolRef.current = {
              zoneId: z.id,
              phaseIdx: (patrolRef.current.phaseIdx + 1) % patrolPts.length,
              enteredAt: now,
            };
          }

          const activeWaypoint = patrolPts[patrolRef.current.phaseIdx % patrolPts.length];
          const moveGoalX = sectorTarget ? sectorTarget.x : activeWaypoint.x;
          const moveGoalY = sectorTarget ? sectorTarget.y : activeWaypoint.y;
          const distGoal = Math.hypot(moveGoalX - hx, moveGoalY - hy);
          // Respect ~2m trainer standoff range so companion engages well inside attack distance
          const stopThreshold = sectorTarget ? (z.isLegendaryZone ? 100 : 102) : 28;

          if (distGoal > stopThreshold) {
            const stepTarget = steerViaBridge(hx, hy, moveGoalX, moveGoalY);
            const tx = stepTarget.x - hx;
            const ty = stepTarget.y - hy;
            const stepDist = Math.max(1, Math.hypot(tx, ty));
            const autoSpeed = Math.round(compMoveSpeed * 1.02);
            const nextPos = moveWithWaterSlide(
              z,
              a,
              hx,
              hy,
              hx + (tx / stepDist) * autoSpeed * dt,
              hy + (ty / stepDist) * autoSpeed * dt,
              padX,
              padY
            );
            heroPosRef.current.x = nextPos.x;
            heroPosRef.current.y = nextPos.y;
            if (Math.abs(tx) >= Math.abs(ty)) {
              heroFacingRef.current = tx < 0 ? 'left' : 'right';
            } else {
              heroFacingRef.current = ty < 0 ? 'up' : 'down';
            }
            isMoving = true;
          } else if (sectorTarget) {
            heroFacingRef.current = sectorTarget.x < hx ? 'left' : 'right';
          }

          if (
            sectorTarget &&
            Math.hypot(sectorTarget.x - heroPosRef.current.x, sectorTarget.y - heroPosRef.current.y) <=
              (z.isLegendaryZone ? 225 : 190) &&
            targetId !== sectorTarget.uid &&
            now - lastAutoTargetAtRef.current > 200
          ) {
            lastAutoTargetAtRef.current = now;
            autoTargetCb(sectorTarget.uid);
          }
        }
      }

      if (
        propsRef.current.lastActiveHuntFrameRef &&
        typeof document !== 'undefined' &&
        !document.hidden &&
        rawDtMs < 450 &&
        !z.isSafeHub
      ) {
        const prevFrameEpoch = propsRef.current.lastActiveHuntFrameRef.current;
        const gapMs = nowEpoch - prevFrameEpoch;
        propsRef.current.lastActiveHuntFrameRef.current = nowEpoch;
        if (
          isAutoHunt &&
          z.id !== 'world_boss_arena' &&
          gapMs >= 4000 &&
          propsRef.current.onHuntFrameGap
        ) {
          propsRef.current.onHuntFrameGap(Math.floor(gapMs / 1000));
        }
      }

      if (isMoving) {
        walkCycleRef.current += dt * (4.8 + (speed / 300) * 5.2);
      } else {
        walkCycleRef.current = 0;
      }
      if (propsRef.current.heroMotionRef) {
        propsRef.current.heroMotionRef.current = {
          facing: heroFacingRef.current,
          isMoving,
        };
      }

      const activeTarget = targetId
        ? monsters.find((m) => m.uid === targetId && m.hp > 0 && m.respawnAt === 0)
        : null;

      // Companion stays clear of trainer & mount (~92px when mounted, ~68px walking)
      const followDist = isHeroMounted ? 92 : 68;
      let desiredCompX = heroPosRef.current.x - followDist;
      let desiredCompY = heroPosRef.current.y + 8;
      const recentUserWalk =
        isUserWalking ||
        (propsRef.current.lastHeroManualMoveAtRef
          ? now - propsRef.current.lastHeroManualMoveAtRef.current < 320
          : false);
      const engagedWithTarget =
        !recentUserWalk &&
        Boolean(activeTarget) &&
        Math.hypot(activeTarget!.x - heroPosRef.current.x, activeTarget!.y - heroPosRef.current.y) <=
          (z.isLegendaryZone ? 245 : 210);

      if (seatedBenchRef.current && !isMoving) {
        const seat = seatedBenchRef.current;
        const nearFire = z.props.find(
          (pr) => pr.kind === 'mini_bonfire' && Math.hypot(pr.x - seat.benchX, pr.y - seat.y) < 130
        );
        const openSide = nearFire && nearFire.x > seat.benchX ? -1 : 1;
        desiredCompX = seat.benchX + openSide * 80;
        desiredCompY = seat.y + 12;
      } else if (engagedWithTarget && activeTarget) {
        const towardHeroX = heroPosRef.current.x - activeTarget.x;
        const towardHeroY = heroPosRef.current.y - activeTarget.y;
        const distTH = Math.max(1, Math.hypot(towardHeroX, towardHeroY));
        const engageDist = z.id === 'world_boss_arena' ? 80 : z.isLegendaryZone ? 66 : 56;
        desiredCompX = activeTarget.x + (towardHeroX / distTH) * engageDist;
        desiredCompY = activeTarget.y + (towardHeroY / distTH) * engageDist + 6;
      } else {
        switch (heroFacingRef.current) {
          case 'right':
            desiredCompX = heroPosRef.current.x - followDist;
            desiredCompY = heroPosRef.current.y + 10;
            break;
          case 'left':
            desiredCompX = heroPosRef.current.x + followDist;
            desiredCompY = heroPosRef.current.y + 10;
            break;
          case 'down':
            desiredCompX = heroPosRef.current.x - (isHeroMounted ? 42 : 30);
            desiredCompY = heroPosRef.current.y - (isHeroMounted ? 70 : 62);
            break;
          case 'up':
            desiredCompX = heroPosRef.current.x + (isHeroMounted ? 42 : 30);
            desiredCompY = heroPosRef.current.y + (isHeroMounted ? 70 : 62);
            break;
        }
      }

      if (isBlockedWaterPos(z, a, desiredCompX, desiredCompY)) {
        desiredCompX = heroPosRef.current.x;
        desiredCompY = heroPosRef.current.y + 10;
      }

      // Companion follows along bridges and slides cleanly along riverbanks
      const curCompX = companionPosRef.current.x;
      const curCompY = companionPosRef.current.y;
      const compGoal = steerViaBridge(curCompX, curCompY, desiredCompX, desiredCompY);
      const cdx = compGoal.x - curCompX;
      const cdy = compGoal.y - curCompY;
      const compDist = Math.hypot(cdx, cdy);
      if (compDist > 2) {
        const compWalkRate =
          compDist > 340
            ? Math.max(compMoveSpeed * 1.45, compDist * 2.5)
            : compMoveSpeed * (engagedWithTarget ? 1.08 : 1.0);
        const stepLen = Math.min(compDist, compWalkRate * dt);
        const nextComp = moveWithWaterSlide(
          z,
          a,
          curCompX,
          curCompY,
          curCompX + (cdx / compDist) * stepLen,
          curCompY + (cdy / compDist) * stepLen,
          padX - 24,
          padY - 24
        );
        companionPosRef.current.x = nextComp.x;
        companionPosRef.current.y = nextComp.y;
      }
      if (seatedBenchRef.current && !isMoving && compDist <= 10) {
        companionPosRef.current.facingLeft = companionPosRef.current.x > seatedBenchRef.current.x;
      } else if (engagedWithTarget && activeTarget) {
        companionPosRef.current.facingLeft = activeTarget.x < companionPosRef.current.x;
      } else if (Math.abs(cdx) > 3) {
        companionPosRef.current.facingLeft = cdx < 0;
      } else {
        companionPosRef.current.facingLeft = heroFacingRef.current === 'left';
      }

      // Camera: strictly follow trainer unless user is actively dragging to pan
      const effectiveZoom = getEffectiveZoom(cw, ch, z, currentZoom);
      const viewW = cw / effectiveZoom;
      const viewH = ch / effectiveZoom;
      if (isAutoHunt && !dragStateRef.current.isDown) {
        cameraOffsetRef.current.freePan = false;
      }
      if (!cameraOffsetRef.current.freePan) {
        const targetCamX = heroPosRef.current.x - viewW / 2;
        const targetCamY = heroPosRef.current.y - viewH / 2;
        cameraOffsetRef.current.x += (targetCamX - cameraOffsetRef.current.x) * Math.min(1, dt * 12);
        cameraOffsetRef.current.y += (targetCamY - cameraOffsetRef.current.y) * Math.min(1, dt * 12);
      }
      cameraOffsetRef.current.x = Math.max(
        0,
        Math.min(Math.max(0, z.worldWidth - viewW), cameraOffsetRef.current.x)
      );
      cameraOffsetRef.current.y = Math.max(
        0,
        Math.min(Math.max(0, z.worldHeight - viewH), cameraOffsetRef.current.y)
      );

      const camX = cameraOffsetRef.current.x;
      const camY = cameraOffsetRef.current.y;
      const visLeft = camX - 180;
      const visRight = camX + viewW + 180;
      const visTop = camY - 210;
      const visBottom = camY + viewH + 280;

      ctx.fillStyle = '#040d18';
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.scale(effectiveZoom, effectiveZoom);
      ctx.translate(-camX, -camY);

      if (terrainCacheRef.current && terrainCacheRef.current.zoneId === z.id) {
        ctx.drawImage(terrainCacheRef.current.canvas, 0, 0);
      }

      // Walkable shallow ripples (frustum culled & clipped to organic shore shapes)
      const shallowPhase = (now * 0.022) % 72;
      for (const sh of z.walkableShallows ?? []) {
        if (sh.x + sh.w < visLeft || sh.x > visRight || sh.y + sh.h < visTop || sh.y > visBottom) {
          continue;
        }
        if (sh.kind === 'water' || sh.kind === 'ice') {
          ctx.save();
          if (sh.shape === 'rect') {
            ctx.beginPath();
            ctx.roundRect(sh.x, sh.y, sh.w, sh.h, 34);
          } else {
            const seed = (sh.x * 0.013 + sh.y * 0.019) % (Math.PI * 2);
            traceSmoothClosedPoly(
              ctx,
              buildOrganicBlobPoints(sh.x + sh.w * 0.5, sh.y + sh.h * 0.5, sh.w * 0.5, sh.h * 0.5, seed, 24)
            );
          }
          ctx.clip();
          if (sh.kind === 'water') {
            ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
            for (let sy = sh.y + 24; sy < sh.y + sh.h - 16; sy += 44) {
              for (let sx = sh.x - 72 + shallowPhase; sx < sh.x + sh.w; sx += 72) {
                ctx.fillRect(Math.round(sx), sy, 22, 2);
              }
            }
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
            for (let sy = sh.y + 28; sy < sh.y + sh.h - 24; sy += 64) {
              for (let sx = sh.x + 28; sx < sh.x + sh.w - 28; sx += 96) {
                ctx.fillRect(sx, sy, 18, 2);
                ctx.fillRect(sx + 6, sy - 6, 2, 14);
              }
            }
          }
          ctx.restore();
        }
      }

      // Animated curved water / lava / ice rivers & caustics (frustum culled)
      const ripplePhase = (now * 0.032) % 76;
      for (const rv of z.rivers) {
        const ampPad = Math.abs(rv.curveAmp ?? 0) * 1.4;
        if (
          rv.x + rv.w + ampPad < visLeft ||
          rv.x - ampPad > visRight ||
          rv.y + rv.h + ampPad < visTop ||
          rv.y - ampPad > visBottom
        ) {
          continue;
        }
        const rKind = rv.kind ?? 'water';
        const fluidPoly = buildRiverPolygonPoints(rv, 0, 40);
        ctx.save();
        traceSmoothClosedPoly(ctx, fluidPoly);
        ctx.clip();
        if (rKind === 'lava') {
          const glow = 0.24 + Math.sin(now * 0.004) * 0.08;
          ctx.fillStyle = `rgba(249, 115, 22, ${glow})`;
          ctx.fillRect(rv.x - ampPad, rv.y - ampPad, rv.w + ampPad * 2, rv.h + ampPad * 2);
          const flowShift = (now * 0.022) % 64;
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
          ctx.lineWidth = 2.4;
          for (let wy = rv.y + 18; wy < rv.y + rv.h; wy += 36) {
            ctx.beginPath();
            for (let wx = rv.x - ampPad - 64 + flowShift; wx < rv.x + rv.w + ampPad + 32; wx += 32) {
              const py = wy + Math.sin(wx * 0.045 + now * 0.003) * 5;
              if (wx === rv.x - ampPad - 64 + flowShift) ctx.moveTo(wx, py);
              else ctx.lineTo(wx, py);
            }
            ctx.stroke();
          }
          for (let wy = rv.y + 22; wy < rv.y + rv.h; wy += 44) {
            const cx = getRiverCenterAt(rv, wy);
            for (let off = -68; off <= 68; off += 46) {
              const wx = cx + off;
              const pulse = Math.sin(now * 0.006 + wx + wy);
              if (pulse > 0.1) {
                ctx.fillStyle = pulse > 0.65 ? '#fef08a' : '#fb923c';
                ctx.beginPath();
                ctx.arc(wx + Math.sin(now * 0.002 + wy) * 6, wy, 3.5 + pulse * 3.5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        } else if (rKind === 'ice') {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
          for (let wy = rv.y + 18; wy < rv.y + rv.h; wy += 36) {
            const cx = getRiverCenterAt(rv, wy);
            for (let off = -64; off <= 64; off += 42) {
              ctx.fillRect(cx + off, wy, 20, 2);
            }
          }
        } else {
          for (let wy = rv.y + 10; wy < rv.y + rv.h; wy += 26) {
            for (let wx = rv.x - ampPad - 76 + ripplePhase; wx < rv.x + rv.w + ampPad + 20; wx += 76) {
              const waveY = wy + Math.sin(wx * 0.05 + now * 0.004) * 2.2;
              ctx.fillStyle = 'rgba(125, 211, 252, 0.24)';
              ctx.fillRect(Math.round(wx), Math.round(waveY), 30, 3);
              ctx.fillStyle = 'rgba(240, 249, 255, 0.38)';
              ctx.fillRect(Math.round(wx + 8), Math.round(waveY), 12, 2);
              ctx.fillStyle = 'rgba(186, 230, 253, 0.2)';
              ctx.fillRect(Math.round(wx + 38), Math.round(waveY + 11), 20, 2);
            }
          }
        }
        ctx.restore();
      }

      // Aligned Bridges (frustum culled)
      for (const br of z.bridges) {
        if (br.x < visLeft || br.x > visRight || br.y < visTop || br.y > visBottom) continue;
        const sc = br.scale ?? 2.0;
        if (br.kind === 'stone_v') {
          const dw = a.stoneVBridge.width * sc;
          const dh = a.stoneVBridge.height * sc;
          ctx.drawImage(a.stoneVBridge, br.x - dw / 2, br.y - dh / 2, dw, dh);
        } else {
          const s = BRIDGE_SLICES[br.kind];
          const dw = s.w * sc;
          const dh = s.h * sc;
          ctx.drawImage(a.bridges, s.x, s.y, s.w, s.h, br.x - dw / 2, br.y - dh / 2, dw, dh);
        }
      }

      // Click-to-move waypoint ring
      if (walkDestRef.current) {
        const pulse = 1 + Math.sin(now * 0.01) * 0.15;
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(
          walkDestRef.current.x,
          walkDestRef.current.y,
          14 * pulse,
          8 * pulse,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // Ground-level Ponds & Magma Pools (always rendered underneath characters & creatures)
      for (const st of z.stamps ?? []) {
        if (st.walkable || !GROUND_POOL_STAMPS.has(st.kind)) continue;
        if (st.x < visLeft || st.x > visRight || st.y < visTop || st.y > visBottom) continue;
        const img = a.stamps[st.kind];
        if (!img) continue;
        const sc = st.scale ?? 0.64;
        const dw = img.width * sc;
        const dh = img.height * sc;
        if (st.kind === 'lava_pool') {
          const lavaPulse = 0.2 + Math.sin(now * 0.005 + st.x) * 0.08;
          ctx.fillStyle = `rgba(249, 115, 22, ${lavaPulse})`;
          ctx.beginPath();
          ctx.ellipse(st.x, st.y - dh * 0.35, dw * 0.56, dh * 0.38, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.drawImage(img, st.x - dw / 2, st.y - dh, dw, dh);
      }

      // Y-Sorted Drawables (with Frustum Culling)
      type Renderable = { y: number; draw: () => void };
      const drawables: Renderable[] = [];

      const isAnyEntityBehind = (
        anchorX: number,
        anchorY: number,
        width: number,
        height: number
      ): boolean => {
        const halfW = width * 0.5;
        const topY = anchorY - height - 18;
        const hx = heroPosRef.current.x;
        const hy = heroPosRef.current.y;
        if (anchorY > hy && hy > topY && Math.abs(hx - anchorX) < halfW) {
          return true;
        }
        const cx = companionPosRef.current.x;
        const cy = companionPosRef.current.y;
        if (anchorY > cy && cy > topY && Math.abs(cx - anchorX) < halfW) {
          return true;
        }
        for (const m of monsters) {
          if (m.respawnAt > 0) continue;
          if (m.hp <= 0 && !((m.captureUntil ?? 0) > nowEpoch && !m.captureAttempted)) continue;
          if (anchorY > m.y && m.y > topY && Math.abs(m.x - anchorX) < halfW) {
            return true;
          }
        }
        return false;
      };

      // Solid 3D Biome Stamps (rocks, spires, monoliths, arches, crystals, boulders)
      for (const st of z.stamps ?? []) {
        if (st.walkable || GROUND_POOL_STAMPS.has(st.kind)) continue;
        if (st.x < visLeft || st.x > visRight || st.y < visTop || st.y > visBottom) continue;
        const img = a.stamps[st.kind];
        if (!img) continue;
        const sc = st.scale ?? 0.64;
        const dw = img.width * sc;
        const dh = img.height * sc;
        drawables.push({
          y: st.y,
          draw: () => {
            const occludes = isAnyEntityBehind(st.x, st.y, dw, dh);
            ctx.save();
            if (occludes) ctx.globalAlpha = 0.45;
            if (
              st.kind === 'obsidian_spire' ||
              st.kind === 'frost_boulder' ||
              st.kind === 'ice_obelisk' ||
              st.kind === 'moss_monolith' ||
              st.kind === 'lava_rock'
            ) {
              ctx.fillStyle = 'rgba(0,0,0,0.22)';
              ctx.beginPath();
              ctx.ellipse(st.x, st.y - dh * 0.06, dw * 0.32, dh * 0.07, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            if (
              (z.biome === 'electric' || z.biome === 'psychic') &&
              (st.kind === 'obsidian_spire' || st.kind === 'moss_monolith')
            ) {
              const pulse = 0.45 + 0.55 * Math.sin(now * 0.004 + st.x * 0.02);
              const aura = ctx.createRadialGradient(
                st.x,
                st.y - dh * 0.45,
                6,
                st.x,
                st.y - dh * 0.45,
                dw * 0.45
              );
              aura.addColorStop(
                0,
                z.biome === 'electric'
                  ? `rgba(250, 204, 21, ${(0.22 + pulse * 0.14).toFixed(2)})`
                  : `rgba(192, 132, 252, ${(0.24 + pulse * 0.14).toFixed(2)})`
              );
              aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = aura;
              ctx.beginPath();
              ctx.arc(st.x, st.y - dh * 0.45, dw * 0.46, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.drawImage(img, st.x - dw / 2, st.y - dh, dw, dh);
            if (z.biome === 'electric' && st.kind === 'obsidian_spire') {
              // Subtle amber static spark arcs near the tip of electric monoliths
              const arcPhase = Math.sin(now * 0.012 + st.x);
              if (arcPhase > 0.15) {
                ctx.strokeStyle = 'rgba(254, 240, 138, 0.82)';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(st.x - 10, st.y - dh * 0.72);
                ctx.lineTo(st.x - 2, st.y - dh * 0.8);
                ctx.lineTo(st.x + 7, st.y - dh * 0.74);
                ctx.stroke();
              }
            }
            ctx.restore();
          },
        });
      }

      // Bushes
      for (const b of z.bushes) {
        if (b.x < visLeft || b.x > visRight || b.y < visTop || b.y > visBottom) continue;
        const s = BUSH_SLICES[b.bushIdx % BUSH_SLICES.length];
        const sc = b.scale ?? 2.0;
        const dw = s.w * sc;
        const dh = s.h * sc;
        drawables.push({
          y: b.y,
          draw: () => {
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.beginPath();
            ctx.ellipse(b.x, b.y - 2, dw * 0.4, dh * 0.16, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(a.assetsSource, s.x, s.y, s.w, s.h, b.x - dw / 2, b.y - dh, dw, dh);
          },
        });
      }

      // Trimmed Trees (with Villa Brisa twinkling Christmas lights, golden star, & wrapped gifts)
      for (const t of z.trees) {
        if (t.x < visLeft || t.x > visRight || t.y < visTop || t.y > visBottom) continue;
        const img = a.trees[t.sprite];
        if (!img) continue;
        const sc = t.scale ?? 1.35;
        const dw = img.width * sc;
        const dh = img.height * sc;
        const isDecoratedXmasTree =
          z.id === 'villa_brisa' && t.sprite.startsWith('Snow_christmass_tree');
        drawables.push({
          y: t.y,
          draw: () => {
            const occludes = isAnyEntityBehind(t.x, t.y, dw, dh);
            ctx.save();
            if (occludes) ctx.globalAlpha = 0.5;
            ctx.fillStyle = 'rgba(0,0,0,0.26)';
            ctx.beginPath();
            ctx.ellipse(t.x, t.y - 2, dw * 0.28, 10 * sc, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(img, t.x - dw / 2, t.y - dh, dw, dh);

            if (isDecoratedXmasTree) {
              // Subtle glowing golden star topper
              const starY = t.y - dh + 6 * sc;
              const starPulse = 0.65 + 0.35 * Math.sin(now * 0.0045 + t.x * 0.05);
              ctx.save();
              ctx.globalAlpha = occludes ? 0.45 : starPulse;
              ctx.fillStyle = '#fde047';
              ctx.beginPath();
              ctx.arc(t.x, starY, 3.6 * Math.min(1.3, sc * 0.72), 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();

              // Warm twinkling Christmas bulbs along tree tiers
              const bulbPalette = ['#ef4444', '#facc15', '#38bdf8', '#4ade80', '#fb923c'];
              const bulbOffsets = [
                { ox: -0.08, oy: 0.28 },
                { ox: 0.07, oy: 0.34 },
                { ox: -0.15, oy: 0.46 },
                { ox: 0.02, oy: 0.48 },
                { ox: 0.16, oy: 0.52 },
                { ox: -0.2, oy: 0.63 },
                { ox: -0.04, oy: 0.66 },
                { ox: 0.18, oy: 0.68 },
              ];
              bulbOffsets.forEach((bo, idx) => {
                const twinkle = 0.42 + 0.58 * Math.sin(now * 0.0055 + idx * 1.4 + t.x * 0.03);
                const bx = t.x + bo.ox * dw;
                const by = t.y - dh + bo.oy * dh;
                ctx.save();
                ctx.globalAlpha = occludes ? twinkle * 0.45 : twinkle;
                ctx.fillStyle = bulbPalette[idx % bulbPalette.length];
                ctx.beginPath();
                ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(bx - 0.5, by - 0.5, 0.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              });

              // Wrapped Christmas gift boxes neatly tucked under tree base
              const drawGiftBox = (gx: number, gy: number, gw: number, gh: number, body: string, ribbon: string) => {
                ctx.fillStyle = body;
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.roundRect(gx - gw / 2, gy - gh, gw, gh, 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = ribbon;
                ctx.fillRect(gx - 1.5, gy - gh, 3, gh);
                ctx.fillRect(gx - gw / 2, gy - gh * 0.55, gw, 2.6);
                ctx.beginPath();
                ctx.arc(gx - 2, gy - gh - 1, 2, 0, Math.PI * 2);
                ctx.arc(gx + 2, gy - gh - 1, 2, 0, Math.PI * 2);
                ctx.fill();
              };
              drawGiftBox(t.x - 16, t.y - 2, 13, 11, '#dc2626', '#fbbf24');
              drawGiftBox(t.x + 15, t.y - 1, 12, 10, '#16a34a', '#ef4444');
              drawGiftBox(t.x + 2, t.y + 1, 10, 9, '#0284c7', '#fde047');
            }
            ctx.restore();
          },
        });
      }

      // Cached Organic Staggered Perimeter Treeline (frustum culled, zero repetitive post-rows)
      if (!z.isSafeHub && z.biome !== 'volcanic') {
        if (!perimeterCacheRef.current || perimeterCacheRef.current.zoneId !== z.id) {
          const perimKey =
            z.biome === 'ice' || z.biome === 'arctic'
              ? 'Snow_christmass_tree1'
              : z.biome === 'autumn'
                ? 'Autumn_tree1'
                : z.biome === 'water'
                  ? 'Palm_tree1_1'
                  : 'Tree1';
          const pImg = a.trees[perimKey];
          if (pImg) {
            const sc = 1.32;
            const dw = pImg.width * sc;
            const dh = pImg.height * sc;
            const items: { x: number; y: number; rx: number }[] = [];
            for (let px = 115; px < z.worldWidth - 105; px += 155) {
              const hT = seededHash(px * 0.09, 2.3);
              const hB = seededHash(px * 0.13, 8.7);
              items.push({
                x: px + (hT - 0.5) * 44,
                y: 118 + hT * 42,
                rx: dw * 0.28,
              });
              items.push({
                x: px + (hB - 0.5) * 44,
                y: z.worldHeight - 42 - hB * 36,
                rx: dw * 0.28,
              });
            }
            for (let py = 210; py < z.worldHeight - 150; py += 165) {
              const hL = seededHash(3.7, py * 0.11);
              const hR = seededHash(9.1, py * 0.17);
              items.push({
                x: 82 + hL * 62,
                y: py + (hL - 0.5) * 42,
                rx: dw * 0.26,
              });
              items.push({
                x: z.worldWidth - 82 - hR * 62,
                y: py + (hR - 0.5) * 42,
                rx: dw * 0.26,
              });
            }
            perimeterCacheRef.current = { zoneId: z.id, img: pImg, dw, dh, items };
          }
        }
        const pc = perimeterCacheRef.current;
        if (pc && pc.zoneId === z.id) {
          for (const pt of pc.items) {
            if (pt.x < visLeft || pt.x > visRight || pt.y < visTop || pt.y > visBottom) continue;
            drawables.push({
              y: pt.y,
              draw: () => {
                ctx.fillStyle = 'rgba(0,0,0,0.26)';
                ctx.beginPath();
                ctx.ellipse(pt.x, pt.y - 2, pt.rx, 9, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.drawImage(pc.img, pt.x - pc.dw / 2, pt.y - pc.dh, pc.dw, pc.dh);
              },
            });
          }
        }
      }

      // Props & 2 Villa Brisa NPCs
      for (const p of z.props) {
        if (p.x < visLeft || p.x > visRight || p.y < visTop || p.y > visBottom) continue;
        drawables.push({
          y: p.kind === 'bench' ? p.y - 2 : p.y,
          draw: () => {
            let npcDrawX = p.x;
            let npcDrawY = p.y;
            if (p.kind === 'sanctuary') {
              const sw = 225;
              const sh = (a.sanctuary.height / a.sanctuary.width) * sw;
              ctx.fillStyle = 'rgba(0,0,0,0.28)';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 2, sw * 0.43, 20, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.drawImage(a.sanctuary, p.x - sw / 2, p.y - sh, sw, sh);

              // Distinct Poké Ball badge centered above the healing center door
              const ballSize = 26;
              const badgeY = p.y - sh * 0.35;
              ctx.fillStyle = 'rgba(6, 20, 40, 0.88)';
              ctx.beginPath();
              ctx.arc(p.x, badgeY, 16, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 1.5;
              ctx.stroke();
              ctx.drawImage(
                a.items.poke,
                p.x - ballSize / 2,
                badgeY - ballSize / 2,
                ballSize,
                ballSize
              );
            } else if (
              p.kind === 'healer_npc' ||
              p.kind === 'shop_npc' ||
              p.kind === 'professions_npc' ||
              p.kind === 'santa_claus'
            ) {
              const sprite =
                p.kind === 'healer_npc'
                  ? a.characters.healer
                  : p.kind === 'professions_npc'
                    ? a.characters.professions
                    : p.kind === 'santa_claus'
                      ? a.characters.santaClaus
                      : a.characters.shopkeeper;
              const sh = p.kind === 'santa_claus' ? 94 : 78;
              const sw = (sprite.width / sprite.height) * sh;

              // Subtle grounded idle breathing + gentle 4-step NPC patrols & Santa 1-minute step
              let drawX = p.x;
              let drawY = p.y;
              let faceScaleX = 1;
              let stepLift = Math.sin(now * 0.0028 + p.x) * 0.25;

              if (p.kind === 'shop_npc' || p.kind === 'professions_npc') {
                const cycleMs = 7400;
                const phaseOffset = p.kind === 'shop_npc' ? 0 : 2100;
                const phase = ((now + phaseOffset) % cycleMs) / cycleMs;
                const strideRange = 18;
                if (phase < 0.28) {
                  // 4 crisp little steps to the right
                  const u = phase / 0.28;
                  drawX = p.x - strideRange + u * strideRange * 2;
                  stepLift = -Math.abs(Math.sin(u * Math.PI * 4)) * 1.65;
                  faceScaleX = 1;
                } else if (phase < 0.50) {
                  drawX = p.x + strideRange;
                  stepLift = Math.sin(now * 0.0025 + p.x) * 0.2;
                } else if (phase < 0.78) {
                  // 4 crisp little steps back to the left
                  const u = (phase - 0.50) / 0.28;
                  drawX = p.x + strideRange - u * strideRange * 2;
                  stepLift = -Math.abs(Math.sin(u * Math.PI * 4)) * 1.65;
                  faceScaleX = -1;
                } else {
                  drawX = p.x - strideRange;
                  stepLift = Math.sin(now * 0.0025 + p.x) * 0.2;
                }
              } else if (p.kind === 'santa_claus') {
                const minPhase = nowEpoch % 60_000;
                if (minPhase < 2800) {
                  // 1 gentle step forward and return once per minute
                  const u = minPhase / 2800;
                  const stepFrac = u < 0.42 ? u / 0.42 : u < 0.58 ? 1 : (1 - u) / 0.42;
                  drawY = p.y + stepFrac * 12;
                  const activeWalk = u < 0.42 ? u / 0.42 : u > 0.58 ? (u - 0.58) / 0.42 : 0;
                  stepLift = activeWalk > 0 ? -Math.sin(activeWalk * Math.PI) * 1.8 : 0;
                }
              }
              npcDrawX = drawX;
              npcDrawY = drawY;

              if (p.kind === 'santa_claus') {
                const pulse = 0.5 + 0.5 * Math.sin(now * 0.0038);
                const santaGlow = ctx.createRadialGradient(
                  drawX,
                  drawY - sh * 0.42,
                  8,
                  drawX,
                  drawY - sh * 0.42,
                  46 + pulse * 6
                );
                santaGlow.addColorStop(0, `rgba(251, 191, 36, ${0.24 + pulse * 0.08})`);
                santaGlow.addColorStop(0.6, `rgba(239, 68, 68, ${0.14 + pulse * 0.06})`);
                santaGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
                ctx.fillStyle = santaGlow;
                ctx.beginPath();
                ctx.arc(drawX, drawY - sh * 0.42, 50 + pulse * 6, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = `rgba(251, 191, 36, ${0.46 + pulse * 0.28})`;
                ctx.lineWidth = 1.7;
                ctx.beginPath();
                ctx.ellipse(drawX, drawY - 1, 28 + pulse * 3, 10 + pulse * 1.2, 0, 0, Math.PI * 2);
                ctx.stroke();
              } else if (p.kind === 'healer_npc') {
                const pulse = 0.5 + 0.5 * Math.sin(now * 0.0045);
                const auraGrad = ctx.createRadialGradient(
                  drawX,
                  drawY - sh * 0.38,
                  6,
                  drawX,
                  drawY - sh * 0.38,
                  36 + pulse * 6
                );
                auraGrad.addColorStop(0, `rgba(244, 114, 182, ${0.24 + pulse * 0.09})`);
                auraGrad.addColorStop(0.65, `rgba(239, 68, 68, ${0.14 + pulse * 0.06})`);
                auraGrad.addColorStop(1, 'rgba(244, 114, 182, 0)');
                ctx.fillStyle = auraGrad;
                ctx.beginPath();
                ctx.arc(drawX, drawY - sh * 0.38, 40 + pulse * 6, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = `rgba(244, 114, 182, ${0.42 + pulse * 0.28})`;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.ellipse(drawX, drawY - 1, 24 + pulse * 3, 9 + pulse * 1.2, 0, 0, Math.PI * 2);
                ctx.stroke();
              } else if (p.kind === 'professions_npc') {
                const pulse = 0.5 + 0.5 * Math.sin(now * 0.004);
                ctx.strokeStyle = `rgba(52, 211, 153, ${0.38 + pulse * 0.24})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.ellipse(drawX, drawY - 1, 22 + pulse * 2.5, 8 + pulse * 1.0, 0, 0, Math.PI * 2);
                ctx.stroke();
              }

              ctx.fillStyle = 'rgba(0,0,0,0.28)';
              ctx.beginPath();
              ctx.ellipse(
                drawX,
                drawY - 1,
                p.kind === 'santa_claus' ? 23 : 18,
                p.kind === 'santa_claus' ? 8 : 6.5,
                0,
                0,
                Math.PI * 2
              );
              ctx.fill();
              ctx.save();
              ctx.translate(drawX, drawY - sh + stepLift);
              if (faceScaleX < 0) ctx.scale(-1, 1);
              ctx.drawImage(sprite, -sw / 2, 0, sw, sh);
              ctx.restore();
            } else if (p.kind === 'christmas_sleigh') {
              const sprite = a.props.christmas_sleigh;
              if (!sprite) return;
              const targetW = 148;
              const sh = (sprite.height / sprite.width) * targetW;
              const sx = p.x - targetW / 2;
              const sy = p.y - sh;

              // Warm brass ground sheen (stationary sleigh: zero hover/float)
              const sleighGlow = ctx.createRadialGradient(p.x, p.y - 8, 8, p.x, p.y - 8, 82);
              sleighGlow.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
              sleighGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
              ctx.fillStyle = sleighGlow;
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 4, 78, 22, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 2, targetW * 0.42, 12, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.drawImage(sprite, sx, sy, targetW, sh);

              // Subtle animated festive bulbs & brass runner glints fixed directly onto the stationary sleigh
              const bulbColors = ['#f43f5e', '#facc15', '#34d399', '#38bdf8', '#fb923c'];
              const bulbPoints = [
                { ox: -0.28, oy: 0.44 },
                { ox: -0.14, oy: 0.50 },
                { ox: 0.0, oy: 0.53 },
                { ox: 0.14, oy: 0.49 },
                { ox: 0.27, oy: 0.42 },
              ];
              bulbPoints.forEach((bp, idx) => {
                const twinkle = 0.45 + 0.55 * Math.sin(now * 0.0065 + idx * 1.35);
                const bx = p.x + bp.ox * targetW;
                const by = sy + bp.oy * sh;
                ctx.save();
                ctx.globalAlpha = twinkle;
                ctx.fillStyle = bulbColors[idx % bulbColors.length];
                ctx.beginPath();
                ctx.arc(bx, by, 2.7, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(bx - 0.5, by - 0.5, 1.0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              });
              // Subtle sparkle glints on gift stack & gold runner trim
              for (let g = 0; g < 2; g++) {
                const phase = (now * 0.0018 + g * 0.5) % 1;
                const spAlpha = Math.sin(phase * Math.PI) * 0.75;
                if (spAlpha > 0.08) {
                  const gx = g === 0 ? p.x - 24 : p.x + 32;
                  const gy = g === 0 ? sy + sh * 0.25 : sy + sh * 0.84;
                  ctx.save();
                  ctx.globalAlpha = spAlpha;
                  ctx.strokeStyle = '#fef08a';
                  ctx.lineWidth = 1.4;
                  ctx.beginPath();
                  ctx.moveTo(gx - 4, gy);
                  ctx.lineTo(gx + 4, gy);
                  ctx.moveTo(gx, gy - 4);
                  ctx.lineTo(gx, gy + 4);
                  ctx.stroke();
                  ctx.restore();
                }
              }
            } else if (p.kind === 'reindeer_pokemon') {
              const rInfo = getPokemonSpriteFrameWithBounds('stantler', false, now);
              const rSp = POKEMON_BY_SLUG.stantler;
              if (rInfo) {
                const { frame, bounds } = rInfo;
                const scaleF = 1.1;
                const faceRight = p.id === 'santa_reindeer_left';

                ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
                ctx.beginPath();
                ctx.ellipse(p.x, p.y - 1, 20, 6.8, 0, 0, Math.PI * 2);
                ctx.fill();

                renderArticulatedPokemonParts(ctx, {
                  slug: 'stantler',
                  elements: rSp?.elements ?? ['NORMAL'],
                  frame,
                  bounds,
                  x: p.x,
                  y: p.y - 1,
                  scale: scaleF,
                  faceRight,
                  nowMs: now,
                  seedOffset: p.x * 0.05,
                  isMoving: false,
                });

                // Subtle festive crimson collar + golden sleigh bell
                const bellX = p.x + (faceRight ? 5 : -5);
                const bellY = p.y - (bounds.h * scaleF) * 0.46;
                ctx.fillStyle = '#dc2626';
                ctx.fillRect(bellX - 4, bellY - 1.5, 8, 2.5);
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.arc(bellX + (faceRight ? 2 : -2), bellY + 1.8, 2.3, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (p.kind === 'bench') {
              ctx.save();
              // Contact shadow (widened cleanly for 2 trainers side-by-side)
              ctx.fillStyle = 'rgba(2, 6, 23, 0.32)';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y + 1, 46, 10, 0, 0, Math.PI * 2);
              ctx.fill();

              // Cast-iron legs
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(p.x - 40, p.y - 16, 4, 17);
              ctx.fillRect(p.x + 36, p.y - 16, 4, 17);
              ctx.fillRect(p.x - 42, p.y - 31, 4, 21);
              ctx.fillRect(p.x + 38, p.y - 31, 4, 21);

              // Wooden slatted backrest
              ctx.fillStyle = '#78350f';
              ctx.beginPath();
              ctx.roundRect(p.x - 41, p.y - 31, 82, 15, 3);
              ctx.fill();
              ctx.fillStyle = '#92400e';
              ctx.fillRect(p.x - 39, p.y - 29, 78, 5);
              ctx.fillRect(p.x - 39, p.y - 22, 78, 4);
              // Frost trim across top rail
              ctx.fillStyle = '#f8fafc';
              ctx.beginPath();
              ctx.roundRect(p.x - 41, p.y - 33, 82, 3.5, 2);
              ctx.fill();
              ctx.fillStyle = '#bae6fd';
              ctx.fillRect(p.x - 36, p.y - 30.5, 72, 1.5);

              // Plush crimson winter cushion seat (fits 2 trainers cleanly)
              ctx.fillStyle = '#7f1d1d';
              ctx.beginPath();
              ctx.roundRect(p.x - 42, p.y - 14, 84, 10, 3);
              ctx.fill();
              ctx.fillStyle = '#b91c1c';
              ctx.beginPath();
              ctx.roundRect(p.x - 40, p.y - 13.5, 80, 6.5, 2.5);
              ctx.fill();
              // Brass armrest caps
              ctx.fillStyle = '#fbbf24';
              ctx.fillRect(p.x - 44, p.y - 19, 6, 3);
              ctx.fillRect(p.x + 38, p.y - 19, 6, 3);
              ctx.fillStyle = '#334155';
              ctx.fillRect(p.x - 43, p.y - 16, 5, 11);
              ctx.fillRect(p.x + 38, p.y - 16, 5, 11);
              ctx.restore();
            } else if (p.kind === 'mini_bonfire') {
              ctx.save();
              const flicker = 0.5 + 0.5 * Math.sin(now * 0.011 + p.x * 0.1);
              const flickerB = 0.5 + 0.5 * Math.cos(now * 0.016 + p.y * 0.1);
              // Warm melting radial light on surrounding snow
              const fireHalo = ctx.createRadialGradient(
                p.x,
                p.y - 10,
                4,
                p.x,
                p.y - 10,
                68 + flicker * 10
              );
              fireHalo.addColorStop(0, `rgba(251, 146, 60, ${0.42 + flicker * 0.12})`);
              fireHalo.addColorStop(0.5, `rgba(245, 158, 11, ${0.18 + flicker * 0.06})`);
              fireHalo.addColorStop(1, 'rgba(245, 158, 11, 0)');
              ctx.fillStyle = fireHalo;
              ctx.beginPath();
              ctx.arc(p.x, p.y - 10, 76 + flicker * 10, 0, Math.PI * 2);
              ctx.fill();

              // Ash base + stone cobble ring
              ctx.fillStyle = '#1c1917';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 4, 19, 9, 0, 0, Math.PI * 2);
              ctx.fill();
              const stones = 8;
              for (let i = 0; i < stones; i++) {
                const ang = (i / stones) * Math.PI * 2;
                const sxStone = p.x + Math.cos(ang) * 17;
                const syStone = p.y - 4 + Math.sin(ang) * 7.5;
                ctx.fillStyle = i % 2 === 0 ? '#475569' : '#64748b';
                ctx.beginPath();
                ctx.ellipse(sxStone, syStone, 5.2, 3.6, ang * 0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#94a3b8';
                ctx.beginPath();
                ctx.arc(sxStone - 1, syStone - 1, 1.5, 0, Math.PI * 2);
                ctx.fill();
              }

              // Crossed logs + glowing coals
              ctx.strokeStyle = '#78350f';
              ctx.lineWidth = 4.2;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(p.x - 10, p.y - 2);
              ctx.lineTo(p.x + 10, p.y - 9);
              ctx.moveTo(p.x + 10, p.y - 2);
              ctx.lineTo(p.x - 10, p.y - 9);
              ctx.stroke();
              ctx.fillStyle = '#ea580c';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 5, 7, 3.5, 0, 0, Math.PI * 2);
              ctx.fill();

              // Animated flickering fire tongues (outer crimson-orange, mid amber, bright core)
              const swayX = Math.sin(now * 0.013 + p.x) * 2.4;
              const hOuter = 20 + flicker * 6;
              ctx.fillStyle = '#f97316';
              ctx.beginPath();
              ctx.moveTo(p.x - 8, p.y - 6);
              ctx.quadraticCurveTo(p.x - 9, p.y - 16, p.x + swayX, p.y - 6 - hOuter);
              ctx.quadraticCurveTo(p.x + 9, p.y - 16, p.x + 8, p.y - 6);
              ctx.closePath();
              ctx.fill();

              const hMid = 14 + flickerB * 4.5;
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath();
              ctx.moveTo(p.x - 5.5, p.y - 6);
              ctx.quadraticCurveTo(p.x - 5, p.y - 14, p.x - swayX * 0.7, p.y - 6 - hMid);
              ctx.quadraticCurveTo(p.x + 5, p.y - 14, p.x + 5.5, p.y - 6);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = '#fef9c3';
              ctx.beginPath();
              ctx.ellipse(p.x + swayX * 0.25, p.y - 10, 3.2, 5.2, 0, 0, Math.PI * 2);
              ctx.fill();

              // Rising embers
              for (let e = 0; e < 5; e++) {
                const cycle = ((now * 0.00095 + e * 0.21 + p.x * 0.01) % 1);
                const ex = p.x + Math.sin(cycle * 9 + e * 2.1) * 5.5;
                const ey = p.y - 14 - cycle * 26;
                ctx.globalAlpha = (1 - cycle) * 0.85;
                ctx.fillStyle = e % 2 === 0 ? '#fde047' : '#fb923c';
                ctx.beginPath();
                ctx.arc(ex, ey, 1.4, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            } else if (p.kind === 'street_lamp') {
              ctx.save();
              const pulse = 0.5 + 0.5 * Math.sin(now * 0.004 + p.x * 0.2);
              // Ground shadow
              ctx.fillStyle = 'rgba(2, 6, 23, 0.26)';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y, 12, 4.5, 0, 0, Math.PI * 2);
              ctx.fill();

              // Warm light cone illuminating surrounding snow road
              const lampLight = ctx.createRadialGradient(
                p.x,
                p.y - 48,
                3,
                p.x,
                p.y - 12,
                56 + pulse * 6
              );
              lampLight.addColorStop(0, `rgba(254, 240, 138, ${0.34 + pulse * 0.08})`);
              lampLight.addColorStop(0.55, 'rgba(251, 191, 36, 0.14)');
              lampLight.addColorStop(1, 'rgba(251, 191, 36, 0)');
              ctx.fillStyle = lampLight;
              ctx.beginPath();
              ctx.arc(p.x, p.y - 26, 62 + pulse * 6, 0, Math.PI * 2);
              ctx.fill();

              // Cast iron post & base
              ctx.fillStyle = '#0f172a';
              ctx.beginPath();
              ctx.roundRect(p.x - 6, p.y - 8, 12, 8, 2);
              ctx.fill();
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(p.x - 2.5, p.y - 52, 5, 45);
              // Festive holiday crimson & gold collar bow
              ctx.fillStyle = '#dc2626';
              ctx.fillRect(p.x - 4.5, p.y - 44, 9, 4);
              ctx.fillStyle = '#fbbf24';
              ctx.fillRect(p.x - 1.5, p.y - 44, 3, 4);

              // Lantern head & glowing glass pane
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(p.x - 6, p.y - 54, 12, 3);
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(p.x - 5.5, p.y - 66, 11, 12);
              ctx.strokeStyle = '#1e293b';
              ctx.lineWidth = 1.6;
              ctx.strokeRect(p.x - 5.5, p.y - 66, 11, 12);
              // Lantern roof + white snow cap
              ctx.fillStyle = '#0f172a';
              ctx.beginPath();
              ctx.moveTo(p.x - 9, p.y - 66);
              ctx.lineTo(p.x, p.y - 75);
              ctx.lineTo(p.x + 9, p.y - 66);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = '#f8fafc';
              ctx.beginPath();
              ctx.moveTo(p.x - 8, p.y - 67.5);
              ctx.lineTo(p.x, p.y - 75);
              ctx.lineTo(p.x + 8, p.y - 67.5);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            } else if (
              p.kind === 'house_wood' ||
              p.kind === 'house_brick' ||
              p.kind === 'house_cottage' ||
              p.kind === 'church'
            ) {
              const bSprite = a.buildings?.[p.kind];
              if (!bSprite) return;
              const bScale = p.kind === 'church' ? 1.48 : p.kind === 'house_wood' ? 1.5 : 1.56;
              const bw = Math.round(bSprite.width * bScale);
              const bh = Math.round(bSprite.height * bScale);
              const hx = heroPosRef.current.x;
              const hy = heroPosRef.current.y;
              const occludesHero =
                p.y > hy && hy > p.y - bh && Math.abs(hx - p.x) < bw * 0.48;
              ctx.save();
              ctx.imageSmoothingEnabled = false;
              if (occludesHero) ctx.globalAlpha = 0.56;

              // Grounded architectural contact shadows aligned to each building's real walls and steps
              const drawRectShadow = (rx: number, ry: number, rw: number, rh: number, alpha: number) => {
                ctx.fillStyle = `rgba(4, 10, 24, ${alpha})`;
                ctx.beginPath();
                ctx.roundRect(rx, ry, rw, rh, Math.min(8, rh * 0.48));
                ctx.fill();
              };

              if (p.kind === 'church') {
                // Main nave wall shadow (recessed behind protruding stone front staircase) + stair ground shadow
                const mainBaseY = p.y - Math.round(bh * 0.115);
                drawRectShadow(Math.round(p.x - bw * 0.44 + 4), mainBaseY, Math.round(bw * 0.89), 14, 0.23);
                drawRectShadow(Math.round(p.x - bw * 0.42), mainBaseY - 2, Math.round(bw * 0.84), 8, 0.28);
                drawRectShadow(Math.round(p.x - bw * 0.145), p.y - 5, Math.round(bw * 0.30), 8, 0.33);
              } else if (p.kind === 'house_wood') {
                // Wooden porch base shadow + bottom-right exterior stairs shadow
                const porchY = p.y - Math.round(bh * 0.09);
                drawRectShadow(Math.round(p.x - bw * 0.45 + 4), porchY, Math.round(bw * 0.90), 13, 0.22);
                drawRectShadow(Math.round(p.x - bw * 0.43), porchY - 2, Math.round(bw * 0.86), 7, 0.28);
                drawRectShadow(Math.round(p.x + bw * 0.12), p.y - 5, Math.round(bw * 0.23), 7, 0.32);
              } else if (p.kind === 'house_cottage') {
                // Cottage sloped eaves base shadow
                drawRectShadow(Math.round(p.x - bw * 0.43 + 4), p.y - 8, Math.round(bw * 0.88), 13, 0.22);
                drawRectShadow(Math.round(p.x - bw * 0.41), p.y - 6, Math.round(bw * 0.82), 8, 0.29);
              } else {
                // Brick house clean rectangular base shadow
                drawRectShadow(Math.round(p.x - bw * 0.44 + 4), p.y - 8, Math.round(bw * 0.89), 12, 0.22);
                drawRectShadow(Math.round(p.x - bw * 0.42), p.y - 6, Math.round(bw * 0.84), 8, 0.29);
              }

              ctx.drawImage(bSprite, Math.round(p.x - bw / 2), Math.round(p.y - bh), bw, bh);
              ctx.restore();
            } else {
              const sprite = a.props[p.kind];
              if (!sprite) return;
              const isChestOpened = p.kind === 'chest' && chests.has(p.id);
              const targetW =
                p.kind === 'stall'
                  ? 116
                  : p.kind === 'well'
                    ? 78
                    : 60;
              const sh = (sprite.height / sprite.width) * targetW;
              ctx.save();
              if (isChestOpened) ctx.globalAlpha = 0.45;
              ctx.fillStyle = 'rgba(0,0,0,0.24)';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 1, targetW * 0.35, 9, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.drawImage(sprite, p.x - targetW / 2, p.y - sh, targetW, sh);

              if (p.kind === 'stall') {
                // Subtle Christmas touches on the shopkeeper stall ("chazita de el vendedor")
                if (z.id === 'villa_brisa') {
                  const stallTop = p.y - sh;
                  // Soft snow frosting along roof peak & canopy eaves
                  ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
                  ctx.beginPath();
                  ctx.roundRect(p.x - targetW * 0.42, stallTop + sh * 0.14, targetW * 0.84, 5, 3);
                  ctx.fill();

                  // Subtle pine garland & warm fairy lights beneath the awning
                  const garY = stallTop + sh * 0.43;
                  ctx.strokeStyle = '#14532d';
                  ctx.lineWidth = 4;
                  ctx.beginPath();
                  ctx.moveTo(p.x - targetW * 0.4, garY);
                  ctx.quadraticCurveTo(p.x, garY + 6, p.x + targetW * 0.4, garY);
                  ctx.stroke();

                  const stallBulbs = ['#ef4444', '#facc15', '#34d399', '#fb923c', '#38bdf8'];
                  for (let b = 0; b < 5; b++) {
                    const bx = p.x + (b - 2) * (targetW * 0.16);
                    const by = garY + (b === 2 ? 4 : Math.abs(b - 2) === 1 ? 2.8 : 0.6);
                    ctx.fillStyle = stallBulbs[b];
                    ctx.beginPath();
                    ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
                    ctx.fill();
                  }

                  // Crimson festive corner bows & mini counter gift box
                  ctx.fillStyle = '#dc2626';
                  ctx.fillRect(p.x - targetW * 0.39, garY - 3, 6, 4);
                  ctx.fillRect(p.x + targetW * 0.33, garY - 3, 6, 4);
                  ctx.fillStyle = '#e11d48';
                  ctx.fillRect(p.x + targetW * 0.2, p.y - sh * 0.29, 10, 8);
                  ctx.fillStyle = '#fde047';
                  ctx.fillRect(p.x + targetW * 0.2 + 4, p.y - sh * 0.29, 2, 8);
                }

                // Distinct Potion badge centered above the shop stall roof (no bright halo)
                const potSize = 24;
                const potY = p.y - sh * 0.66;
                ctx.fillStyle = 'rgba(6, 20, 40, 0.88)';
                ctx.beginPath();
                ctx.arc(p.x, potY, 15, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 1.4;
                ctx.stroke();
                ctx.drawImage(
                  a.items.potion,
                  p.x - potSize / 2,
                  potY - potSize / 2,
                  potSize,
                  potSize
                );
              } else if (p.kind === 'campfire') {
                const fGlow = 0.2 + Math.sin(now * 0.012) * 0.08;
                ctx.fillStyle = `rgba(251, 146, 60, ${fGlow})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y - sh * 0.45, 26, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }

            if (
              p.label &&
              p.kind !== 'christmas_sleigh' &&
              !(p.kind === 'bench' && seatedBenchRef.current?.propId === p.id)
            ) {
              const distHero = Math.hypot(heroPosRef.current.x - p.x, heroPosRef.current.y - p.y);
              if (
                distHero < 230 ||
                p.kind === 'healer_npc' ||
                p.kind === 'shop_npc' ||
                p.kind === 'professions_npc' ||
                p.kind === 'santa_claus'
              ) {
                const isBuilding =
                  p.kind === 'house_wood' ||
                  p.kind === 'house_brick' ||
                  p.kind === 'house_cottage' ||
                  p.kind === 'church';
                const labelY =
                  p.kind === 'sanctuary'
                    ? p.y - 205
                    : p.kind === 'church'
                      ? p.y - 252
                      : isBuilding
                        ? p.y - 148
                        : p.kind === 'santa_claus'
                          ? npcDrawY - 122
                          : p.kind === 'bench'
                            ? p.y - 62
                            : p.kind === 'healer_npc' ||
                                p.kind === 'shop_npc' ||
                                p.kind === 'professions_npc'
                              ? npcDrawY - 98
                              : p.y - 86;
                ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
                const text =
                  p.kind === 'healer_npc'
                    ? `${p.label} · CLIC`
                    : p.action
                      ? `${p.label} · CLIC`
                      : p.label;
                const tw = ctx.measureText(text).width + 20;
                ctx.fillStyle = 'rgba(6, 20, 40, 0.94)';
                ctx.strokeStyle =
                  p.kind === 'healer_npc'
                    ? '#f472b6'
                    : p.action === 'santa_event'
                      ? '#ef4444'
                      : p.action === 'sit_bench'
                        ? '#fbbf24'
                        : p.action === 'heal'
                          ? '#34d399'
                          : p.action === 'shop'
                            ? '#fbbf24'
                            : p.action === 'professions'
                              ? '#34d399'
                              : '#38bdf8';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.roundRect(npcDrawX - tw / 2, labelY, tw, 22, 6);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle =
                  p.kind === 'healer_npc'
                    ? '#fbcfe8'
                    : p.action === 'santa_event'
                      ? '#fef08a'
                      : '#f8fafc';
                ctx.textAlign = 'center';
                ctx.fillText(text, npcDrawX, labelY + 15);
              }
            }

            if (p.kind === 'santa_claus') {
              const sched = santaDialogueRef.current;
              if (nowEpoch >= sched.nextAt) {
                sched.hideAt = nowEpoch + 6800;
                sched.nextAt = nowEpoch + 60_000;
              }
              if (nowEpoch < sched.hideAt) {
                const remMs = sched.hideAt - nowEpoch;
                const alpha = remMs < 650 ? Math.max(0, remMs / 650) : 1;
                const greeting = 'HO HO HO!! Feliz Navidad';
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
                const bw = ctx.measureText(greeting).width + 24;
                const bh = 28;
                const bx = npcDrawX - bw / 2;
                const by = npcDrawY - 158;

                ctx.fillStyle = 'rgba(255, 250, 245, 0.98)';
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.roundRect(bx, by, bw, bh, 9);
                ctx.fill();
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(npcDrawX - 5, by + bh - 1);
                ctx.lineTo(npcDrawX + 5, by + bh - 1);
                ctx.lineTo(npcDrawX, by + bh + 6);
                ctx.closePath();
                ctx.fillStyle = 'rgba(255, 250, 245, 0.98)';
                ctx.fill();
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 2;
                ctx.stroke();

                ctx.fillStyle = '#b91c1c';
                ctx.textAlign = 'center';
                ctx.fillText(greeting, npcDrawX, by + 18);
                ctx.restore();
              }
            }
          },
        });
      }

      // Wild Pokémon (Frustum culled + smooth frame interpolation removing 5Hz stepping jitter)
      const activeWildIds = new Set(monsters.map((m) => m.uid));
      for (const staleUid of wildInterpRef.current.keys()) {
        if (!activeWildIds.has(staleUid)) {
          wildInterpRef.current.delete(staleUid);
        }
      }

      const hideCapturePrompt = isAutoHunt || isAutoCap;
      for (const m of monsters) {
        let wInterp = wildInterpRef.current.get(m.uid);
        if (!wInterp || Math.hypot(m.x - wInterp.x, m.y - wInterp.y) > 260) {
          wInterp = {
            x: m.x,
            y: m.y,
            lastRawX: m.x,
            lastRawY: m.y,
            movingUntil: 0,
            faceRight: m.vx >= 0,
          };
          wildInterpRef.current.set(m.uid, wInterp);
        } else {
          if (Math.hypot(m.x - wInterp.lastRawX, m.y - wInterp.lastRawY) > 0.75) {
            wInterp.movingUntil = now + 260;
            if (Math.abs(m.x - wInterp.lastRawX) > 0.6) {
              wInterp.faceRight = m.x > wInterp.lastRawX;
            }
            wInterp.lastRawX = m.x;
            wInterp.lastRawY = m.y;
          }
          const lerpRate = Math.min(1, dt * 11);
          wInterp.x += (m.x - wInterp.x) * lerpRate;
          wInterp.y += (m.y - wInterp.y) * lerpRate;
        }

        const wx = wInterp.x;
        const wy = wInterp.y;
        const isActuallyTranslating = now < wInterp.movingUntil || Math.hypot(m.x - wx, m.y - wy) > 0.7;

        if (wx < visLeft || wx > visRight || wy < visTop || wy > visBottom) continue;
        const isDefeatedCapturable =
          !hideCapturePrompt &&
          m.hp === 0 &&
          m.respawnAt === 0 &&
          !m.captureAttempted &&
          (m.captureUntil ?? 0) > nowEpoch;
        if (m.respawnAt > 0 || (m.hp <= 0 && !isDefeatedCapturable)) continue;
        const sp = POKEMON_BY_SLUG[m.speciesSlug];
        if (!sp) continue;
        const spriteInfo = getPokemonSpriteFrameWithBounds(m.speciesSlug, m.isShiny, now);
        const spriteFrame = spriteInfo?.frame ?? null;
        const isSelected = m.uid === targetId;
        const rarityInfo = RARITY_CONFIG[m.rarity];
        const wFaceRight = wInterp.faceRight;

        drawables.push({
          y: wy,
          draw: () => {
            const stageScale = sp.isLegendary
              ? 2.0
              : z.stageLabel?.includes('Etapa 1')
                ? 0.96
                : z.stageLabel?.includes('Etapa 2')
                  ? 1.12
                  : z.stageLabel?.includes('Etapa 3')
                    ? 1.26
                    : 1.12;
            const rawW = spriteFrame ? spriteFrame.width : 50;
            const rawH = spriteFrame ? spriteFrame.height : 50;
            const bounds = spriteInfo?.bounds ?? { minX: 0, minY: 0, maxX: rawW, maxY: rawH, w: rawW, h: rawH };
            const visW = Math.max(24, bounds.w * stageScale);
            const visH = Math.max(24, bounds.h * stageScale);
            const ringRx = Math.max(20, Math.min(sp.isLegendary ? 78 : 46, visW * 0.56));
            const ringRy = Math.max(8.5, Math.min(sp.isLegendary ? 30 : 18, ringRx * 0.38));
            const shadowRx = Math.max(15, Math.min(sp.isLegendary ? 62 : 36, visW * 0.44));
            const shadowRy = Math.max(5.5, Math.min(sp.isLegendary ? 22 : 13, shadowRx * 0.36));

            if (isDefeatedCapturable) {
              const capPulse = 1 + Math.sin(now * 0.01) * 0.07;
              ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
              ctx.beginPath();
              ctx.ellipse(wx, wy - 1, ringRx * capPulse, ringRy * capPulse, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#22d3ee';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.ellipse(wx, wy - 1, ringRx * capPulse, ringRy * capPulse, 0, 0, Math.PI * 2);
              ctx.stroke();
            } else if (isSelected) {
              ctx.strokeStyle = '#f97316';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(wx, wy - 1, ringRx * 0.96, ringRy * 0.96, 0, 0, Math.PI * 2);
              ctx.stroke();
            }

            if (m.isShiny && !isDefeatedCapturable) {
              const auraAlpha = 0.24 + Math.sin(now * 0.008 + wx) * 0.1;
              ctx.fillStyle = `rgba(250, 204, 21, ${auraAlpha})`;
              ctx.beginPath();
              ctx.ellipse(wx, wy - 1, ringRx, ringRy, 0, 0, Math.PI * 2);
              ctx.fill();
            }

            const isWildMoving = !isDefeatedCapturable && isActuallyTranslating;
            const wildWalkPhase = now * 0.01 + m.homeX * 0.05;
            const wildShadowScale = isWildMoving ? 1 - Math.abs(Math.sin(wildWalkPhase)) * 0.08 : 1;

            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.beginPath();
            ctx.ellipse(wx, wy - 1, shadowRx * wildShadowScale, shadowRy * wildShadowScale, 0, 0, Math.PI * 2);
            ctx.fill();

            if (spriteFrame) {
              ctx.save();
              ctx.imageSmoothingEnabled = false;
              if (isDefeatedCapturable) {
                ctx.globalAlpha = 0.65;
                ctx.filter = 'grayscale(0.35)';
              } else if (now < m.hitFlashUntil) {
                ctx.filter = 'brightness(1.9)';
              }
              const inCombatWithComp =
                m.uid === targetId ||
                now < m.hitFlashUntil + 2500 ||
                now < m.attackBobUntil + 1200;
              const facingRight = inCombatWithComp
                ? companionPosRef.current.x > wx
                : wFaceRight;
              let lungeX = 0;
              let lungeY = 0;
              let attackProgress = 0;
              if (!isDefeatedCapturable && now < m.attackBobUntil) {
                const ldx = companionPosRef.current.x - wx;
                const ldy = companionPosRef.current.y - wy;
                const lDist = Math.max(1, Math.hypot(ldx, ldy));
                attackProgress = Math.max(0, Math.min(1, 1 - (m.attackBobUntil - now) / 220));
                const pulse = Math.sin(attackProgress * Math.PI);
                lungeX = (ldx / lDist) * 14 * pulse;
                lungeY = (ldy / lDist) * 8 * pulse;
              }
              const critRemaining =
                !isDefeatedCapturable && m.critImpactUntil
                  ? m.critImpactUntil - now
                  : 0;
              const critProgress =
                critRemaining > 0 ? Math.max(0, Math.min(1, (260 - critRemaining) / 260)) : 0;

              renderArticulatedPokemonParts(ctx, {
                slug: m.speciesSlug,
                elements: sp.elements,
                frame: spriteFrame,
                bounds,
                x: Math.round(wx + lungeX),
                y: Math.round(wy + lungeY),
                scale: stageScale,
                faceRight: facingRight,
                nowMs: now,
                seedOffset: m.homeX * 0.04 + m.homeY * 0.02,
                isMoving: isWildMoving,
                moveSpeedRatio: isWildMoving ? 0.58 : 0,
                attackProgress,
                critProgress,
                defeatedDim: isDefeatedCapturable,
              });
              ctx.restore();
            }

            if (m.isShiny && !isDefeatedCapturable) {
              for (let sIdx = 0; sIdx < 3; sIdx++) {
                const ang = now * 0.004 + (sIdx * Math.PI * 2) / 3;
                const sx = wx + Math.cos(ang) * (ringRx * 0.85);
                const sy = wy - visH * 0.52 + Math.sin(ang * 1.4) * (visH * 0.28);
                ctx.fillStyle = '#fde047';
                ctx.fillRect(sx - 2, sy - 2, 4, 4);
              }
            }

            // Nameplate + Rarity color + HP bar or Capturable 1-Ball Badge
            const isLegBoss = sp.isLegendary;
            const barW = isLegBoss ? 92 : 62;
            const plateY = wy - visH - (isLegBoss ? 18 : 12);
            ctx.font = isLegBoss
              ? '900 13px "Plus Jakarta Sans", sans-serif'
              : '600 11px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            const tag = isDefeatedCapturable
              ? `DERROTADO · 1 BALL [E]`
              : isLegBoss
                ? `★ ${sp.name.toUpperCase()} Nv.${m.level} ★`
                : `${sp.name} Nv.${m.level}`;
            const tagW = Math.max(barW + 14, ctx.measureText(tag).width + (isLegBoss ? 20 : 14));
            ctx.fillStyle = isDefeatedCapturable
              ? 'rgba(8, 47, 73, 0.94)'
              : isLegBoss
                ? 'rgba(30, 18, 4, 0.94)'
                : 'rgba(5, 14, 28, 0.88)';
            ctx.beginPath();
            ctx.roundRect(wx - tagW / 2, plateY - (isLegBoss ? 17 : 14), tagW, isLegBoss ? 29 : 25, 5);
            ctx.fill();
            if (isLegBoss && !isDefeatedCapturable) {
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }

            ctx.fillStyle = isDefeatedCapturable
              ? '#67e8f9'
              : isLegBoss
                ? '#fde047'
                : rarityInfo.hex;
            ctx.fillText(tag, wx, plateY - (isLegBoss ? 3 : 2));

            if (isDefeatedCapturable) {
              const remRatio = Math.max(0, ((m.captureUntil ?? nowEpoch) - nowEpoch) / 6500);
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(wx - barW / 2, plateY + 3, barW, 5);
              ctx.fillStyle = '#22d3ee';
              ctx.fillRect(wx - barW / 2, plateY + 3, barW * remRatio, 5);
            } else {
              const hpPct = Math.max(0, m.hp / m.maxHp);
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(wx - barW / 2, plateY + 3, barW, 5);
              ctx.fillStyle =
                hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#eab308' : '#ef4444';
              ctx.fillRect(wx - barW / 2, plateY + 3, barW * hpPct, 5);

              const wildStatusActive =
                (m.statusEffect === 'burn' || m.statusEffect === 'poison') &&
                (!m.statusUntil || m.statusUntil > nowEpoch);
              if (wildStatusActive) {
                const isBurn = m.statusEffect === 'burn';
                const remS = m.statusUntil
                  ? Math.max(1, Math.ceil((m.statusUntil - nowEpoch) / 1000))
                  : null;
                const badgeText = remS ? `${isBurn ? 'QUEM' : 'ENV'} ${remS}s` : isBurn ? 'QUEM' : 'ENV';
                const badgeW = remS ? 46 : 34;
                ctx.fillStyle = isBurn ? '#ea580c' : '#9333ea';
                ctx.beginPath();
                ctx.roundRect(wx + tagW / 2 + 4, plateY - 11, badgeW, 15, 4);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(badgeText, wx + tagW / 2 + 4 + badgeW / 2, plateY - 1);

                for (let pIdx = 0; pIdx < 2; pIdx++) {
                  const phase = ((now * 0.004 + pIdx * 0.5) % 1);
                  const px = wx + (pIdx === 0 ? -10 : 10) + Math.sin(now * 0.01 + pIdx) * 4;
                  const py = wy - 10 - phase * visH * 0.7;
                  ctx.fillStyle = isBurn ? 'rgba(251, 146, 60, 0.85)' : 'rgba(192, 132, 252, 0.85)';
                  ctx.beginPath();
                  ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
              if ((m.debuffUntil ?? 0) > nowEpoch) {
                const debRemS = Math.max(1, Math.ceil(((m.debuffUntil ?? nowEpoch) - nowEpoch) / 1000));
                const debX =
                  wx + tagW / 2 + (wildStatusActive ? 54 : 4);
                ctx.fillStyle = '#0284c7';
                ctx.beginPath();
                ctx.roundRect(debX, plateY - 11, 42, 15, 4);
                ctx.fill();
                ctx.fillStyle = '#e0f2fe';
                ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`↓VEL ${debRemS}s`, debX + 21, plateY - 1);
              }
            }
          },
        });
      }

      // Active Companion Pokémon (Following ~2m + Stylized Single-Ring & Silhouette Border Aura)
      if (comp) {
        const compInfo = getPokemonSpriteFrameWithBounds(comp.speciesSlug, comp.isShiny, now);
        const compFrame = compInfo?.frame ?? null;
        drawables.push({
          y: companionPosRef.current.y,
          draw: () => {
            const cx = companionPosRef.current.x;
            const cy = companionPosRef.current.y;
            const scale = 1.15;
            const rawW = compFrame ? compFrame.width : 52;
            const rawH = compFrame ? compFrame.height : 52;
            const sw = rawW * scale;
            const sh = rawH * scale;
            const bounds = compInfo?.bounds ?? { minX: 0, minY: 0, maxX: rawW, maxY: rawH, w: rawW, h: rawH };
            const visW = Math.max(26, bounds.w * scale);
            const visH = Math.max(26, bounds.h * scale);
            const drawOffX = -((bounds.minX + bounds.maxX) * 0.5) * scale;
            const bottomTrim = (rawH - bounds.maxY) * scale;
            const drawOffY = -sh + bottomTrim + 1;
            const ringRx = Math.max(22, Math.min(46, visW * 0.56));
            const ringRy = Math.max(9, Math.min(18, ringRx * 0.38));
            const shadowRx = Math.max(16, Math.min(36, visW * 0.45));
            const shadowRy = Math.max(6, Math.min(13, shadowRx * 0.36));

            const lungeDir = companionPosRef.current.facingLeft ? -1 : 1;
            const lungeOffset =
              companionPosRef.current.lungeUntil && now < companionPosRef.current.lungeUntil
                ? Math.sin(((companionPosRef.current.lungeUntil - now) / 220) * Math.PI) * 7.5 * lungeDir
                : 0;

            const isRainbow = comp.hasRainbowGlow;
            const isMasterAura = comp.caughtBall === 'master' && !isRainbow;
            const hasStylizedAura = isRainbow || isMasterAura;
            const hue = (now * 0.16) % 360;
            const pulse = 1 + Math.sin(now * 0.005) * 0.05;

            // Single subtle ground ring + soft inner aura (fitted cleanly to visible sprite)
            if (hasStylizedAura) {
              ctx.save();
              const ringColor = isRainbow
                ? `hsla(${hue}, 95%, 64%, 0.9)`
                : `hsla(${278 + Math.sin(now * 0.004) * 14}, 90%, 68%, 0.88)`;
              const glowR = Math.max(32, Math.max(visW, visH) * 0.72);
              const glowGrad = ctx.createRadialGradient(
                cx + lungeOffset,
                cy - visH * 0.48,
                4,
                cx + lungeOffset,
                cy - visH * 0.48,
                glowR * pulse
              );
              if (isRainbow) {
                glowGrad.addColorStop(0, `hsla(${hue}, 95%, 66%, 0.24)`);
                glowGrad.addColorStop(0.6, `hsla(${(hue + 140) % 360}, 90%, 62%, 0.1)`);
                glowGrad.addColorStop(1, 'hsla(0, 0%, 100%, 0)');
              } else {
                glowGrad.addColorStop(0, 'rgba(192, 132, 252, 0.24)');
                glowGrad.addColorStop(0.6, 'rgba(232, 121, 249, 0.1)');
                glowGrad.addColorStop(1, 'rgba(192, 132, 252, 0)');
              }
              ctx.fillStyle = glowGrad;
              ctx.beginPath();
              ctx.arc(cx + lungeOffset, cy - visH * 0.48, glowR * pulse, 0, Math.PI * 2);
              ctx.fill();

              // Single crisp ground ring
              ctx.strokeStyle = ringColor;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.ellipse(cx + lungeOffset, cy - 1, ringRx * pulse, ringRy * pulse, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            const isCompMoving = compDist > 5.5;
            const compWalkPhase = now * (0.009 + (compMoveSpeed / 295) * 0.008);
            const compShadowScale = isCompMoving ? 1 - Math.abs(Math.sin(compWalkPhase)) * 0.09 : 1;
            const compAttackProgress =
              companionPosRef.current.lungeUntil && now < companionPosRef.current.lungeUntil
                ? Math.max(0, Math.min(1, 1 - (companionPosRef.current.lungeUntil - now) / 220))
                : 0;
            const compElements = POKEMON_BY_SLUG[comp.speciesSlug]?.elements ?? ['NORMAL'];

            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath();
            ctx.ellipse(
              cx + lungeOffset,
              cy - 1,
              shadowRx * compShadowScale,
              shadowRy * compShadowScale,
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();

            if (compFrame) {
              const drawX = Math.round(cx + lungeOffset);
              const drawBaseY = Math.round(cy);
              const faceRight = !companionPosRef.current.facingLeft;

              // Stylized Articulated Silhouette Border Aura hugging moving limbs/wings cleanly
              if (hasStylizedAura) {
                if (!outlineCanvasRef.current) {
                  outlineCanvasRef.current = document.createElement('canvas');
                }
                const oCvs = outlineCanvasRef.current;
                const ow = Math.max(96, Math.ceil(bounds.w * scale + 36));
                const oh = Math.max(96, Math.ceil(bounds.h * scale + 36));
                if (oCvs.width !== ow || oCvs.height !== oh) {
                  oCvs.width = ow;
                  oCvs.height = oh;
                }
                const oCtx = oCvs.getContext('2d')!;
                oCtx.clearRect(0, 0, ow, oh);
                oCtx.imageSmoothingEnabled = false;
                const localFootX = Math.round(ow * 0.5);
                const localFootY = oh - 12;
                renderArticulatedPokemonParts(oCtx, {
                  slug: comp.speciesSlug,
                  elements: compElements,
                  frame: compFrame,
                  bounds,
                  x: localFootX,
                  y: localFootY,
                  scale,
                  faceRight,
                  nowMs: now,
                  seedOffset: 0.4,
                  isMoving: isCompMoving,
                  moveSpeedRatio: compMoveSpeed / 295,
                  attackProgress: compAttackProgress,
                });
                oCtx.save();
                oCtx.globalCompositeOperation = 'source-in';
                if (isRainbow) {
                  const sGrad = oCtx.createLinearGradient(0, 0, ow, oh);
                  sGrad.addColorStop(0, `hsla(${hue}, 100%, 66%, 0.92)`);
                  sGrad.addColorStop(0.5, `hsla(${(hue + 115) % 360}, 100%, 66%, 0.92)`);
                  sGrad.addColorStop(1, `hsla(${(hue + 230) % 360}, 100%, 66%, 0.92)`);
                  oCtx.fillStyle = sGrad;
                } else {
                  const mGrad = oCtx.createLinearGradient(0, 0, ow, oh);
                  mGrad.addColorStop(0, 'rgba(192, 132, 252, 0.9)');
                  mGrad.addColorStop(0.5, 'rgba(232, 121, 249, 0.92)');
                  mGrad.addColorStop(1, 'rgba(139, 92, 246, 0.9)');
                  oCtx.fillStyle = mGrad;
                }
                oCtx.fillRect(0, 0, ow, oh);
                oCtx.restore();

                const borderDirs: [number, number][] = [
                  [-1.8, 0],
                  [1.8, 0],
                  [0, -1.8],
                  [0, 1.8],
                  [-1.3, -1.3],
                  [1.3, -1.3],
                  [-1.3, 1.3],
                  [1.3, 1.3],
                ];
                ctx.save();
                ctx.imageSmoothingEnabled = false;
                ctx.globalAlpha = 0.78;
                ctx.shadowColor = isRainbow
                  ? `hsla(${hue}, 100%, 66%, 0.65)`
                  : 'rgba(192, 132, 252, 0.65)';
                ctx.shadowBlur = 5;
                for (const [ox, oy] of borderDirs) {
                  ctx.drawImage(
                    oCvs,
                    drawX - localFootX + ox,
                    drawBaseY - localFootY + oy,
                    ow,
                    oh
                  );
                }
                ctx.restore();
              }

              renderArticulatedPokemonParts(ctx, {
                slug: comp.speciesSlug,
                elements: compElements,
                frame: compFrame,
                bounds,
                x: drawX,
                y: drawBaseY,
                scale,
                faceRight,
                nowMs: now,
                seedOffset: 0.4,
                isMoving: isCompMoving,
                moveSpeedRatio: compMoveSpeed / 295,
                attackProgress: compAttackProgress,
              });
            }

            // Maximum 4 subtle orbiting sparkles
            if (comp.isShiny || hasStylizedAura) {
              const starCount = 4;
              const orbitR = ringRx * 0.9;
              ctx.save();
              ctx.globalAlpha = 0.78;
              for (let i = 0; i < starCount; i++) {
                const ang = now * 0.0034 + (i * Math.PI * 2) / starCount;
                const px = cx + lungeOffset + Math.cos(ang) * orbitR;
                const py = cy - visH * 0.5 + Math.sin(ang * 1.2) * (visH * 0.3);
                ctx.fillStyle = isRainbow
                  ? `hsl(${(now * 0.22 + i * 90) % 360}, 95%, 70%)`
                  : isMasterAura
                    ? '#e879f9'
                    : '#fde047';
                ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
              }
              ctx.restore();
            }

            const plateY = cy - visH - 12;
            const tag = `${comp.nickname} Nv.${comp.level}`;
            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            const tagW = Math.max(66, ctx.measureText(tag).width + 14);
            ctx.fillStyle = 'rgba(6, 22, 44, 0.92)';
            ctx.strokeStyle = comp.hasRainbowGlow
              ? `hsl(${(now * 0.18) % 360}, 90%, 65%)`
              : '#0ea5e9';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(cx - tagW / 2, plateY - 12, tagW, 18, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = comp.hasRainbowGlow ? '#fde047' : '#38bdf8';
            ctx.textAlign = 'center';
            ctx.fillText(tag, cx, plateY + 1);

            if (
              (comp.statusEffect === 'burn' || comp.statusEffect === 'poison') &&
              (!comp.statusUntil || comp.statusUntil > nowEpoch)
            ) {
              const isBurn = comp.statusEffect === 'burn';
              const remS = comp.statusUntil
                ? Math.max(1, Math.ceil((comp.statusUntil - nowEpoch) / 1000))
                : null;
              const badgeText = remS ? `${isBurn ? 'QUEM' : 'ENV'} ${remS}s` : isBurn ? 'QUEM' : 'ENV';
              const badgeW = remS ? 46 : 34;
              ctx.fillStyle = isBurn ? '#ea580c' : '#9333ea';
              ctx.beginPath();
              ctx.roundRect(cx + tagW / 2 + 4, plateY - 10, badgeW, 15, 4);
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
              ctx.fillText(badgeText, cx + tagW / 2 + 4 + badgeW / 2, plateY);

              for (let pIdx = 0; pIdx < 2; pIdx++) {
                const phase = ((now * 0.004 + pIdx * 0.5) % 1);
                const px = cx + (pIdx === 0 ? -12 : 12) + Math.sin(now * 0.01 + pIdx) * 4;
                const py = cy - 10 - phase * visH * 0.65;
                ctx.fillStyle = isBurn ? 'rgba(251, 146, 60, 0.85)' : 'rgba(192, 132, 252, 0.85)';
                ctx.beginPath();
                ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          },
        });
      }

      // Hero Adventurer (4-Directional Walking Sprite Sheet)
      drawables.push({
        y: heroPosRef.current.y,
        draw: () => {
          const hx = heroPosRef.current.x;
          const hy = heroPosRef.current.y;
          const activeOutfit = propsRef.current.heroOutfit ?? 'classic';
          const outfitBank = a.heroOutfitSprites?.[activeOutfit]?.[currentGender];
          const isSeatedOnBench = Boolean(seatedBenchRef.current && !isMoving);
          const curMount = !isSeatedOnBench ? propsRef.current.equippedMount ?? 'none' : 'none';
          const isDrivingCar = curMount === 'holiday_convertible';
          const isRidingHorse = curMount === 'christmas_horse';
          const isMounted = isDrivingCar || isRidingHorse;
          const carColor = propsRef.current.mountColor ?? 'red';
          const dirFrames = (outfitBank ?? a.heroSprites[currentGender])[
            isSeatedOnBench ? 'down' : heroFacingRef.current
          ];
          const seq = [0, 1, 2, 1];
          const frameIdx = isMounted
            ? 1
            : isMoving
              ? seq[Math.floor(walkCycleRef.current) % 4]
              : 1;
          const heroFrame = dirFrames[frameIdx];

          const sh = 78;
          const sw = (heroFrame.width / heroFrame.height) * sh;
          const stepLift = isMoving && frameIdx !== 1 ? 1.5 : 0;

          if (!isSeatedOnBench && !isMounted) {
            ctx.fillStyle = 'rgba(0,0,0,0.32)';
            ctx.beginPath();
            ctx.ellipse(hx, hy - 1, 18.5, 7, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          if (curMount !== 'none') {
            drawMountFestiveTrailAura(
              ctx,
              hx,
              hy,
              heroFacingRef.current,
              curMount,
              isMoving,
              now
            );
          }

          const activeAura = propsRef.current.heroAura ?? 'none';
          drawTrainerPowerAura(ctx, hx, hy, sh, activeAura, now, 'back');
          if (activeOutfit === 'santa_noel') {
            drawSantaRainbowTrailAura(
              ctx,
              hx,
              hy,
              sh,
              heroFacingRef.current,
              isMoving,
              now,
              'back'
            );
          }
          if (isSeatedOnBench) {
            drawSeatedTrainerPose(
              ctx,
              heroFrame,
              hx,
              hy,
              sh,
              activeOutfit,
              currentGender,
              now
            );
          } else if (isDrivingCar) {
            drawConvertibleCarMount(ctx, {
              x: hx,
              y: hy,
              facing: heroFacingRef.current,
              color: carColor,
              heroFrame,
              heroSh: sh,
              isMoving,
              walkCycle: walkCycleRef.current,
              nowMs: now,
            });
          } else if (isRidingHorse) {
            drawChristmasHorseMount(ctx, {
              x: hx,
              y: hy,
              facing: heroFacingRef.current,
              heroFrame,
              heroSh: sh,
              isMoving,
              walkCycle: walkCycleRef.current,
              nowMs: now,
            });
          } else {
            ctx.drawImage(heroFrame, hx - sw / 2, hy - sh - stepLift, sw, sh);
          }
          if (activeOutfit === 'santa_noel') {
            drawSantaRainbowTrailAura(
              ctx,
              hx,
              hy,
              sh,
              heroFacingRef.current,
              isMoving,
              now,
              'front'
            );
          }
          drawTrainerPowerAura(ctx, hx, hy, sh, activeAura, now, 'front');

          const label = `${pName} · Nv.${pLevel}`;
          ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
          const nameW = ctx.measureText(label).width;
          const vipPrefixW = curVipTier ? 38 : 0;
          const tw = nameW + vipPrefixW + 18;
          const ly = hy - sh - (isRidingHorse ? 26 : 22);
          ctx.fillStyle = 'rgba(7, 22, 44, 0.92)';
          ctx.strokeStyle = currentGender === 'female' ? '#f472b6' : '#22d3ee';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(hx - tw / 2, ly, tw, 20, 5);
          ctx.fill();
          ctx.stroke();

          if (curVipTier) {
            const startX = hx - tw / 2 + 8;
            const crownY = ly + 4;
            ctx.save();
            ctx.fillStyle = '#fbbf24';
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(startX, crownY + 9);
            ctx.lineTo(startX - 1, crownY + 2.5);
            ctx.lineTo(startX + 3, crownY + 5.5);
            ctx.lineTo(startX + 6, crownY + 0.5);
            ctx.lineTo(startX + 9, crownY + 5.5);
            ctx.lineTo(startX + 13, crownY + 2.5);
            ctx.lineTo(startX + 12, crownY + 9);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(startX + 6, crownY + 6.2, 1.3, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = '900 11.5px "Outfit", "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'left';
            ctx.lineWidth = 2.4;
            ctx.strokeStyle = '#450a0a';
            ctx.strokeText('Vip', startX + 15, ly + 14.5);
            ctx.fillStyle = '#ff2b45';
            ctx.fillText('Vip', startX + 15, ly + 14.5);
            ctx.restore();

            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            ctx.fillStyle = '#f8fafc';
            ctx.textAlign = 'left';
            ctx.fillText(label, startX + vipPrefixW, ly + 14);
          } else {
            ctx.fillStyle = '#f8fafc';
            ctx.textAlign = 'center';
            ctx.fillText(label, hx, ly + 14);
          }

          let topAnchorY = ly;
          if (curClanBadge) {
            ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
            const clanTextW = ctx.measureText(curClanBadge.name).width;
            const badgeW = clanTextW + 32;
            const badgeX = hx - badgeW / 2;
            const clanY = ly - 25;
            topAnchorY = clanY;

            ctx.fillStyle = 'rgba(7, 22, 44, 0.95)';
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.88)';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.roundRect(badgeX, clanY, badgeW, 21, 5);
            ctx.fill();
            ctx.stroke();

            const embCanvas = a.clanEmblemCanvases?.[curClanBadge.emblem];
            if (embCanvas) {
              ctx.drawImage(embCanvas, badgeX + 4, clanY + 1.5, 18, 18);
            }
            ctx.fillStyle = '#fde68a';
            ctx.textAlign = 'left';
            ctx.fillText(curClanBadge.name, badgeX + 25, clanY + 14.5);
          }

          const speech = propsRef.current.trainerSpeechRef?.current;
          if (speech && nowEpoch < speech.until && speech.text.trim()) {
            const remMs = speech.until - nowEpoch;
            const alpha = remMs < 700 ? Math.max(0, remMs / 700) : 1;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
            const cleanText = speech.text.trim().slice(0, 72);
            const maxLineW = 190;
            const words = cleanText.split(/\s+/);
            const lines: string[] = [];
            let curLine = '';
            for (const word of words) {
              const test = curLine ? `${curLine} ${word}` : word;
              if (ctx.measureText(test).width > maxLineW && curLine) {
                lines.push(curLine);
                curLine = word;
                if (lines.length >= 2) break;
              } else {
                curLine = test;
              }
            }
            if (lines.length < 2 && curLine) lines.push(curLine);

            const boxW = Math.max(
              64,
              Math.min(220, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 18)
            );
            const boxH = lines.length * 14 + 10;
            const bx = hx - boxW / 2;
            const by = topAnchorY - boxH - 9;

            ctx.fillStyle = 'rgba(4, 16, 34, 0.86)';
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(bx, by, boxW, boxH, 7);
            ctx.fill();
            ctx.stroke();

            // Subtle pointer
            ctx.beginPath();
            ctx.moveTo(hx - 4, by + boxH);
            ctx.lineTo(hx + 4, by + boxH);
            ctx.lineTo(hx, by + boxH + 5);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#e2e8f0';
            ctx.textAlign = 'center';
            lines.forEach((line, lIdx) => {
              ctx.fillText(line, hx, by + 15 + lIdx * 14);
            });
            ctx.restore();
          }
        },
      });

      // Remote connected trainers visible inside Villa Brisa & World Boss Arena (never in normal hunt zones)
      const activeRemotePlayers =
        z.id === 'villa_brisa' || z.id === 'world_boss_arena'
          ? (propsRef.current.remotePlayers ?? []).filter((rp) => rp.zoneId === z.id)
          : [];
      const activeRemoteIds = new Set(activeRemotePlayers.map((rp) => rp.sessionId));
      for (const staleId of remoteInterpRef.current.keys()) {
        if (!activeRemoteIds.has(staleId)) {
          remoteInterpRef.current.delete(staleId);
        }
      }

      for (const rp of activeRemotePlayers) {
        let interp = remoteInterpRef.current.get(rp.sessionId);
        if (!interp || Math.hypot(rp.x - interp.x, rp.y - interp.y) > 320) {
          interp = { x: rp.x, y: rp.y, walkCycle: 0 };
          remoteInterpRef.current.set(rp.sessionId, interp);
        } else {
          const dxR = rp.x - interp.x;
          const dyR = rp.y - interp.y;
          const dR = Math.hypot(dxR, dyR);
          const lerpT = Math.min(1, dt * 11);
          interp.x += dxR * lerpT;
          interp.y += dyR * lerpT;
          if (rp.isMoving || dR > 2.5) {
            interp.walkCycle += dt * 7.2;
          } else {
            interp.walkCycle = 0;
          }
        }

        const rx = interp.x;
        const ry = interp.y;
        const rWalk = interp.walkCycle;
        const rMoving = rp.isMoving || Math.hypot(rp.x - rx, rp.y - ry) > 2.5;

        if (rp.companionSlug) {
          const rMounted =
            rp.mountId === 'holiday_convertible' || rp.mountId === 'christmas_horse';
          let rcx = rx - (rMounted ? 80 : 54);
          let rcy = ry + 10;
          if (rp.facing === 'left') {
            rcx = rx + (rMounted ? 80 : 54);
            rcy = ry + 10;
          } else if (rp.facing === 'up') {
            rcx = rx + (rMounted ? 36 : 12);
            rcy = ry + (rMounted ? 62 : 48);
          } else if (rp.facing === 'down') {
            rcx = rx - (rMounted ? 36 : 14);
            rcy = ry - (rMounted ? 58 : 44);
          }
          const compSlug = rp.companionSlug;
          const compShiny = rp.companionShiny;
          const compFaceRight = rp.facing === 'right';
          drawables.push({
            y: rcy,
            draw: () => {
              const cRes = getPokemonSpriteFrameWithBounds(compSlug, compShiny, now);
              if (!cRes) return;
              const { frame, bounds } = cRes;
              const rawW = frame.width || 48;
              const scaleF = 1.12;
              const sw = rawW * scaleF;
              const shadowW = Math.max(15, Math.min(32, sw * 0.32));
              ctx.fillStyle = 'rgba(0,0,0,0.28)';
              ctx.beginPath();
              ctx.ellipse(rcx, rcy - 1, shadowW, Math.max(5, shadowW * 0.34), 0, 0, Math.PI * 2);
              ctx.fill();
              renderArticulatedPokemonParts(ctx, {
                slug: compSlug,
                elements: POKEMON_BY_SLUG[compSlug]?.elements ?? ['NORMAL'],
                frame,
                bounds,
                x: Math.round(rcx),
                y: Math.round(rcy - 2),
                scale: scaleF,
                faceRight: compFaceRight,
                nowMs: now,
                seedOffset: rx * 0.02,
                isMoving: rMoving,
                moveSpeedRatio: 0.6,
              });
            },
          });
        }

        drawables.push({
          y: ry,
          draw: () => {
            const isRemoteSeatedOnBench =
              z.id === 'villa_brisa' &&
              !rMoving &&
              z.props.some(
                (b) =>
                  b.kind === 'bench' &&
                  Math.abs(rx - b.x) <= 28 &&
                  Math.abs(ry - b.y) <= 10
              );
            const rCurMount = !isRemoteSeatedOnBench ? rp.mountId ?? 'none' : 'none';
            const isRemoteCarMounted = rCurMount === 'holiday_convertible';
            const isRemoteHorseMounted = rCurMount === 'christmas_horse';
            const isRemoteMounted = isRemoteCarMounted || isRemoteHorseMounted;
            const outfitBank = a.heroOutfitSprites?.[rp.outfit]?.[rp.gender];
            const dirFrames = (outfitBank ?? a.heroSprites[rp.gender])[
              isRemoteSeatedOnBench ? 'down' : rp.facing
            ];
            const seq = [0, 1, 2, 1];
            const frameIdx = isRemoteMounted
              ? 1
              : rMoving
                ? seq[Math.floor(rWalk) % 4]
                : 1;
            const frame = dirFrames[frameIdx];
            const sh = 78;
            const sw = (frame.width / frame.height) * sh;
            const stepLift = rMoving && frameIdx !== 1 ? 1.5 : 0;

            if (!isRemoteSeatedOnBench && !isRemoteMounted) {
              ctx.fillStyle = 'rgba(0,0,0,0.32)';
              ctx.beginPath();
              ctx.ellipse(rx, ry - 1, 18.5, 7, 0, 0, Math.PI * 2);
              ctx.fill();
            }

            if (rCurMount !== 'none') {
              drawMountFestiveTrailAura(ctx, rx, ry, rp.facing, rCurMount, rMoving, now);
            }

            drawTrainerPowerAura(ctx, rx, ry, sh, rp.aura ?? 'none', now, 'back');
            if (rp.outfit === 'santa_noel') {
              drawSantaRainbowTrailAura(ctx, rx, ry, sh, rp.facing, rMoving, now, 'back');
            }
            if (isRemoteSeatedOnBench) {
              drawSeatedTrainerPose(
                ctx,
                frame,
                rx,
                ry,
                sh,
                rp.outfit ?? 'classic',
                rp.gender,
                now
              );
            } else if (isRemoteCarMounted) {
              drawConvertibleCarMount(ctx, {
                x: rx,
                y: ry,
                facing: rp.facing,
                color: rp.mountColor ?? 'red',
                heroFrame: frame,
                heroSh: sh,
                isMoving: rMoving,
                walkCycle: rWalk,
                nowMs: now,
              });
            } else if (isRemoteHorseMounted) {
              drawChristmasHorseMount(ctx, {
                x: rx,
                y: ry,
                facing: rp.facing,
                heroFrame: frame,
                heroSh: sh,
                isMoving: rMoving,
                walkCycle: rWalk,
                nowMs: now,
              });
            } else {
              ctx.drawImage(frame, rx - sw / 2, ry - sh - stepLift, sw, sh);
            }
            if (rp.outfit === 'santa_noel') {
              drawSantaRainbowTrailAura(ctx, rx, ry, sh, rp.facing, rMoving, now, 'front');
            }
            drawTrainerPowerAura(ctx, rx, ry, sh, rp.aura ?? 'none', now, 'front');

            const label = `${rp.name} · Nv.${rp.level}`;
            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            const nameW = ctx.measureText(label).width;
            const vipPrefixW = rp.vipTier ? 38 : 0;
            const tw = nameW + vipPrefixW + 18;
            const ly = ry - sh - (isRemoteHorseMounted ? 26 : 22);
            ctx.fillStyle = 'rgba(7, 22, 44, 0.92)';
            ctx.strokeStyle = rp.gender === 'female' ? '#f472b6' : '#34d399';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(rx - tw / 2, ly, tw, 20, 5);
            ctx.fill();
            ctx.stroke();

            if (rp.vipTier) {
              const startX = rx - tw / 2 + 8;
              const crownY = ly + 4;
              ctx.save();
              ctx.fillStyle = '#fbbf24';
              ctx.strokeStyle = '#78350f';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(startX, crownY + 9);
              ctx.lineTo(startX - 1, crownY + 2.5);
              ctx.lineTo(startX + 3, crownY + 5.5);
              ctx.lineTo(startX + 6, crownY + 0.5);
              ctx.lineTo(startX + 9, crownY + 5.5);
              ctx.lineTo(startX + 13, crownY + 2.5);
              ctx.lineTo(startX + 12, crownY + 9);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.font = '900 11.5px "Outfit", "Plus Jakarta Sans", sans-serif';
              ctx.textAlign = 'left';
              ctx.lineWidth = 2.4;
              ctx.strokeStyle = '#450a0a';
              ctx.strokeText('Vip', startX + 15, ly + 14.5);
              ctx.fillStyle = '#ff2b45';
              ctx.fillText('Vip', startX + 15, ly + 14.5);
              ctx.restore();

              ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
              ctx.fillStyle = '#f8fafc';
              ctx.textAlign = 'left';
              ctx.fillText(label, startX + vipPrefixW, ly + 14);
            } else {
              ctx.fillStyle = '#f8fafc';
              ctx.textAlign = 'center';
              ctx.fillText(label, rx, ly + 14);
            }

            let topAnchorY = ly;
            if (rp.clanBadge) {
              ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
              const clanTextW = ctx.measureText(rp.clanBadge.name).width;
              const badgeW = clanTextW + 32;
              const badgeX = rx - badgeW / 2;
              const clanY = ly - 25;
              topAnchorY = clanY;
              ctx.fillStyle = 'rgba(7, 22, 44, 0.95)';
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.88)';
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.roundRect(badgeX, clanY, badgeW, 21, 5);
              ctx.fill();
              ctx.stroke();
              const embCanvas = a.clanEmblemCanvases?.[rp.clanBadge.emblem];
              if (embCanvas) {
                ctx.drawImage(embCanvas, badgeX + 4, clanY + 1.5, 18, 18);
              }
              ctx.fillStyle = '#fde68a';
              ctx.textAlign = 'left';
              ctx.fillText(rp.clanBadge.name, badgeX + 25, clanY + 14.5);
            }

            if (rp.speechText && rp.speechUntil && nowEpoch < rp.speechUntil) {
              const cleanText = rp.speechText.trim().slice(0, 72);
              if (cleanText) {
                ctx.save();
                ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
                const boxW = Math.max(64, Math.min(220, ctx.measureText(cleanText).width + 18));
                const boxH = 24;
                const bx = rx - boxW / 2;
                const by = topAnchorY - boxH - 9;
                ctx.fillStyle = 'rgba(4, 16, 34, 0.86)';
                ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.roundRect(bx, by, boxW, boxH, 7);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#e2e8f0';
                ctx.textAlign = 'center';
                ctx.fillText(cleanText, rx, by + 15);
                ctx.restore();
              }
            }
          },
        });
      }

      // Allied World Boss Raiders (visible in world_boss_arena attacking the Legendary Boss)
      if (z.id === 'world_boss_arena') {
        const raiders = propsRef.current.worldBossRaiders ?? [];
        const bossTarget = monsters.find((m) => m.hp > 0 && m.respawnAt === 0) ?? monsters[0];
        for (const rd of raiders) {
          const rcx = rd.x + (bossTarget && bossTarget.x > rd.x ? 34 : -34);
          const rcy = rd.y + 8;
          const compFaceRight = bossTarget ? bossTarget.x > rcx : true;

          drawables.push({
            y: rcy,
            draw: () => {
              const cRes = getPokemonSpriteFrameWithBounds(
                rd.companionSlug,
                rd.companionShiny,
                now
              );
              if (!cRes) return;
              const { frame, bounds } = cRes;
              const rawW = frame.width || 48;
              const scaleF = 1.15;
              const sw = rawW * scaleF;
              const shadowW = Math.max(16, Math.min(34, sw * 0.34));
              ctx.fillStyle = 'rgba(0,0,0,0.32)';
              ctx.beginPath();
              ctx.ellipse(rcx, rcy - 1, shadowW, Math.max(5.5, shadowW * 0.35), 0, 0, Math.PI * 2);
              ctx.fill();
              renderArticulatedPokemonParts(ctx, {
                slug: rd.companionSlug,
                elements: POKEMON_BY_SLUG[rd.companionSlug]?.elements ?? ['NORMAL'],
                frame,
                bounds,
                x: Math.round(rcx),
                y: Math.round(rcy - 2),
                scale: scaleF,
                faceRight: compFaceRight,
                nowMs: now,
                seedOffset: rd.x * 0.03,
                isMoving: false,
                attackProgress: 0,
              });
            },
          });

          drawables.push({
            y: rd.y,
            draw: () => {
              const outfitBank = a.heroOutfitSprites?.[rd.outfit]?.[rd.gender];
              const facing: FacingDirection =
                bossTarget && Math.abs(bossTarget.x - rd.x) > Math.abs(bossTarget.y - rd.y)
                  ? bossTarget.x > rd.x
                    ? 'right'
                    : 'left'
                  : bossTarget && bossTarget.y < rd.y
                    ? 'up'
                    : 'down';
              const dirFrames = (outfitBank ?? a.heroSprites[rd.gender])[facing];
              const frame = dirFrames[1];
              const sh = 68;
              const sw = (frame.width / frame.height) * sh;

              ctx.fillStyle = 'rgba(0,0,0,0.3)';
              ctx.beginPath();
              ctx.ellipse(rd.x, rd.y - 1, 16, 6, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.drawImage(frame, rd.x - sw / 2, rd.y - sh, sw, sh);

              const label = `${rd.name} · Nv.${rd.level}`;
              ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
              const tw = ctx.measureText(label).width + 14;
              const ly = rd.y - sh - 20;
              ctx.fillStyle = 'rgba(7, 22, 44, 0.9)';
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.roundRect(rd.x - tw / 2, ly, tw, 18, 4);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#fde68a';
              ctx.textAlign = 'center';
              ctx.fillText(label, rd.x, ly + 12.5);
            },
          });
        }
      }

      drawables.sort((d1, d2) => d1.y - d2.y);
      for (const item of drawables) item.draw();

      // Tailored Skill & TM Combat VFX
      for (const ef of effects) {
        const elapsed = now - ef.createdAt;
        if (elapsed < 0 || elapsed > ef.duration) continue;
        const progress = elapsed / ef.duration;
        drawCombatVfx(ctx, ef, progress, now, a);
      }

      // Parabolic Poké Ball Throw + Comic Outcome Badges
      for (const bt of propsRef.current.ballThrowEffects ?? []) {
        const elapsed = now - bt.createdAt;
        if (elapsed < 0 || elapsed > bt.durationMs) continue;
        drawBallThrowVfx(ctx, bt, a, now);
      }

      // Floating damage/loot texts
      for (const ft of floats) {
        const age = now - ft.createdAt;
        if (age < 0 || age > 1200) continue;
        const p = age / 1200;
        ctx.save();
        ctx.globalAlpha = 1 - Math.pow(p, 1.8);
        ctx.font = ft.isCrit
          ? '800 17px "JetBrains Mono", monospace'
          : '700 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#020617';
        ctx.fillText(ft.text, ft.x + 1.5, ft.y - p * 42 + 1.5);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y - p * 42);
        ctx.restore();
      }

      ctx.restore();

      // Gentle serene December snowfall over Villa Brisa
      if (z.id === 'villa_brisa') {
        ctx.save();
        for (let i = 0; i < 54; i++) {
          const sxSeed = (i * 173 + 29) % 1000;
          const sySeed = (i * 317 + 71) % 1000;
          const speedY = 20 + (i % 5) * 4.2;
          const sway = Math.sin(now * 0.0012 + i * 1.1) * 18;
          const fx = (((sxSeed / 1000) * cw + sway + now * 0.008 * ((i % 3) - 1)) % cw + cw) % cw;
          const fy = (((sySeed / 1000) * ch + (now / 1000) * speedY) % ch + ch) % ch;
          const r = 1.2 + (i % 3) * 0.55;
          ctx.globalAlpha = 0.34 + (i % 4) * 0.1;
          ctx.fillStyle = i % 3 === 0 ? '#e0f2fe' : '#f8fafc';
          ctx.beginPath();
          ctx.arc(fx, fy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [heroPosRef, companionPosRef, cameraOffsetRef]);

  const screenToWorld = (clientX: number, clientY: number) => {
    const z = getEffectiveZoom(
      window.innerWidth,
      window.innerHeight,
      propsRef.current.zone,
      propsRef.current.zoom
    );
    return {
      wx: clientX / z + cameraOffsetRef.current.x,
      wy: clientY / z + cameraOffsetRef.current.y,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      startY: e.clientY,
      camStartX: cameraOffsetRef.current.x,
      camStartY: cameraOffsetRef.current.y,
      dragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ds = dragStateRef.current;
    if (!ds.isDown) return;
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    if (Math.hypot(dx, dy) > 16) {
      ds.dragged = true;
      cameraOffsetRef.current.freePan = true;
      const ez = getEffectiveZoom(
        window.innerWidth,
        window.innerHeight,
        propsRef.current.zone,
        propsRef.current.zoom
      );
      cameraOffsetRef.current.x = ds.camStartX - dx / ez;
      cameraOffsetRef.current.y = ds.camStartY - dy / ez;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasDragged = dragStateRef.current.dragged;
    dragStateRef.current.isDown = false;
    if (wasDragged) return;

    const { wx, wy } = screenToWorld(e.clientX, e.clientY);

    const nowEpoch = Date.now();
    const hideCapturePrompt =
      propsRef.current.autoHuntActive || propsRef.current.autoCaptureActive;
    for (const m of propsRef.current.wildMonsters) {
      const isDefeatedCapturable =
        !hideCapturePrompt &&
        m.hp === 0 &&
        m.respawnAt === 0 &&
        !m.captureAttempted &&
        (m.captureUntil ?? 0) > nowEpoch;
      if (m.respawnAt > 0 || (m.hp <= 0 && !isDefeatedCapturable)) continue;
      if (Math.hypot(wx - m.x, wy - (m.y - 26)) < 46) {
        seatedBenchRef.current = null;
        pendingSitBenchRef.current = null;
        cameraOffsetRef.current.freePan = false;
        onSelectMonster(m.uid);
        return;
      }
    }

    for (const p of propsRef.current.zone.props) {
      if (!p.action) continue;
      const hitRadius =
        p.kind === 'sanctuary'
          ? 108
          : p.kind === 'christmas_sleigh'
            ? 76
            : p.kind === 'santa_claus'
              ? 56
              : p.kind === 'bench'
                ? 54
                : 52;
      const hitY =
        p.kind === 'sanctuary'
          ? p.y - 60
          : p.kind === 'christmas_sleigh'
            ? p.y - 42
            : p.kind === 'santa_claus'
              ? p.y - 34
              : p.kind === 'bench'
                ? p.y - 16
                : p.y - 24;
      if (Math.hypot(wx - p.x, wy - hitY) < hitRadius) {
        cameraOffsetRef.current.freePan = false;
        if (p.action === 'sit_bench') {
          const leftSlotX = p.x - 17;
          const rightSlotX = p.x + 17;
          const remotes = propsRef.current.remotePlayers ?? [];
          const leftBusy = remotes.some(
            (rp) =>
              rp.zoneId === propsRef.current.zone.id &&
              Math.hypot(rp.x - leftSlotX, rp.y - p.y) < 16
          );
          const rightBusy = remotes.some(
            (rp) =>
              rp.zoneId === propsRef.current.zone.id &&
              Math.hypot(rp.x - rightSlotX, rp.y - p.y) < 16
          );
          const preferRight = wx > p.x;
          const chosenSeatX =
            leftBusy && !rightBusy
              ? rightSlotX
              : rightBusy && !leftBusy
                ? leftSlotX
                : preferRight
                  ? rightSlotX
                  : leftSlotX;
          seatedBenchRef.current = null;
          pendingSitBenchRef.current = {
            propId: p.id,
            x: chosenSeatX,
            y: p.y,
            benchX: p.x,
          };
          walkDestRef.current = {
            x: chosenSeatX,
            y: p.y + 4,
            createdAt: performance.now(),
          };
          return;
        }
        seatedBenchRef.current = null;
        pendingSitBenchRef.current = null;
        onPropAction(p.action, p.id);
        return;
      }
    }

    seatedBenchRef.current = null;
    pendingSitBenchRef.current = null;
    const z = propsRef.current.zone;
    const padX = z.isSafeHub ? 50 : 140;
    const padY = z.isSafeHub ? 60 : 140;
    walkDestRef.current = {
      x: Math.max(padX, Math.min(z.worldWidth - padX, wx)),
      y: Math.max(padY, Math.min(z.worldHeight - padY, wy)),
      createdAt: performance.now(),
    };
    cameraOffsetRef.current.freePan = false;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={(e) => {
        const next = Math.max(0.75, Math.min(1.65, zoom - e.deltaY * 0.0008));
        onZoomChange(Number(next.toFixed(2)));
      }}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 w-full h-full cursor-crosshair block"
    />
  );
};
