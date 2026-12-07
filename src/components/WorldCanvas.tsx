import React, { useEffect, useRef } from 'react';
import {
  AutoCaptureFilterConfig,
  BallThrowEffect,
  CharacterGender,
  ClanEmblemId,
  CombatEffect,
  CreatureInstance,
  FacingDirection,
  FloatingCombatText,
  HuntZoneDef,
  RemotePlayerPresence,
  TrainerAuraId,
  TrainerOutfitId,
  VipTierId,
  WildMonsterEntity,
  WorldBossRaiderEntity,
} from '../data/gameTypes';
import { GROUND_POOL_STAMPS } from '../data/worldCollision';
import { POKEMON_BY_SLUG, RARITY_CONFIG } from '../data/worldData';
import { drawBallThrowVfx, drawCombatVfx, drawTrainerPowerAura } from '../engine/combatVfx';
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
  onPropAction: (action: 'heal' | 'shop' | 'chest' | 'professions', propId: string) => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  playerName: string;
  playerLevel: number;
  heroGender: CharacterGender;
  heroOutfit?: TrainerOutfitId;
  heroAura?: TrainerAuraId;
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
    if (rd.kind === 'hstrip') {
      const xEnd = rd.x2 ?? rd.x + 400;
      if (x >= rd.x - 16 && x <= xEnd + 16 && Math.abs(y - rd.y) <= 28) return true;
    } else if (rd.kind === 'vstrip') {
      const yEnd = rd.y2 ?? rd.y + 400;
      if (y >= rd.y - 16 && y <= yEnd + 16 && Math.abs(x - rd.x) <= 24) return true;
    } else {
      if (Math.abs(x - rd.x) <= 44 && Math.abs(y - rd.y) <= 44) return true;
    }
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
  }
  return false;
}

function isBlockedWaterPos(z: HuntZoneDef, a: LoadedGameAssets, x: number, y: number): boolean {
  if (isBlockedBuildingPos(z, x, y)) return true;
  let inRiver = false;
  for (const rv of z.rivers) {
    if (x >= rv.x - 6 && x <= rv.x + rv.w + 6 && y >= rv.y - 6 && y <= rv.y + rv.h + 6) {
      inRiver = true;
      break;
    }
  }
  if (!inRiver) return false;
  return !isOnBridgeOrRoad(z, a, x, y);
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

  const terrainCacheRef = useRef<{ zoneId: string; canvas: HTMLCanvasElement } | null>(null);

  useEffect(() => {
    const buildTerrainCache = (z: HuntZoneDef, a: LoadedGameAssets) => {
      const off = document.createElement('canvas');
      off.width = z.worldWidth;
      off.height = z.worldHeight;
      const ctx = off.getContext('2d')!;
      ctx.imageSmoothingEnabled = false;

      // 1. Rich Biome-Matched Tiled Ground Floor
      const tileImg =
        z.biome === 'volcanic' || z.biome === 'ghost'
          ? a.groundTiles.volcanic
          : z.biome === 'ice' || z.biome === 'arctic'
            ? a.groundTiles.ice
            : z.biome === 'autumn' || z.biome === 'psychic'
              ? a.groundTiles.autumn
              : a.groundTiles.meadow;

      const tileSpan = 220;
      for (let ty = 0; ty < z.worldHeight; ty += tileSpan) {
        for (let tx = 0; tx < z.worldWidth; tx += tileSpan) {
          ctx.drawImage(tileImg, tx, ty, tileSpan, tileSpan);
          const h = seededHash(tx / tileSpan, ty / tileSpan);
          if (h > 0.72) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.055)';
            ctx.fillRect(tx, ty, tileSpan, tileSpan);
          } else if (h < 0.22) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
            ctx.fillRect(tx, ty, tileSpan, tileSpan);
          }
        }
      }

      // Subtle biome color wash so water/arctic/village/electric/psychic/ghost hues stay cohesive with palettes
      if (z.biome === 'water') {
        ctx.fillStyle = 'rgba(14, 116, 144, 0.14)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
      } else if (z.biome === 'arctic') {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.14)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
      } else if (z.biome === 'village') {
        ctx.fillStyle = 'rgba(132, 204, 22, 0.08)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
      } else if (z.biome === 'electric') {
        ctx.fillStyle = 'rgba(234, 179, 8, 0.12)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
      } else if (z.biome === 'psychic') {
        ctx.fillStyle = 'rgba(109, 40, 217, 0.26)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
      } else if (z.biome === 'ghost') {
        ctx.fillStyle = 'rgba(30, 27, 75, 0.42)';
        ctx.fillRect(0, 0, z.worldWidth, z.worldHeight);
      }

      // 2. Fine organic surface micro-details
      const microTile = 48;
      for (let ty = 0; ty < z.worldHeight; ty += microTile) {
        for (let tx = 0; tx < z.worldWidth; tx += microTile) {
          const h = seededHash(tx / microTile + 17, ty / microTile + 31);
          if (h > 0.78) {
            ctx.globalAlpha = 0.24;
            ctx.fillStyle =
              z.biome === 'ice' || z.biome === 'arctic'
                ? '#e0f2fe'
                : z.biome === 'volcanic'
                  ? '#7c2d12'
                  : z.biome === 'autumn'
                    ? '#b45309'
                    : '#4d7c0f';
            ctx.fillRect(tx + 12, ty + 16, 3, 6);
            ctx.fillRect(tx + 17, ty + 14, 3, 7);
          }
        }
      }
      ctx.globalAlpha = 1;

      // 3. Walkable Shallow Water / Layered Ice / Dense Thicket zones with beveled shores
      for (const sh of z.walkableShallows ?? []) {
        ctx.save();
        if (sh.kind === 'water') {
          ctx.fillStyle = 'rgba(20, 62, 72, 0.42)';
          ctx.beginPath();
          ctx.roundRect(sh.x - 6, sh.y - 6, sh.w + 12, sh.h + 12, 40);
          ctx.fill();

          ctx.fillStyle = 'rgba(34, 152, 178, 0.46)';
          ctx.beginPath();
          ctx.roundRect(sh.x, sh.y, sh.w, sh.h, 36);
          ctx.fill();

          ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
          ctx.lineWidth = 4;
          ctx.stroke();
        } else if (sh.kind === 'ice') {
          ctx.fillStyle = 'rgba(14, 116, 144, 0.28)';
          ctx.beginPath();
          ctx.roundRect(sh.x - 6, sh.y - 4, sh.w + 12, sh.h + 12, 32);
          ctx.fill();

          ctx.fillStyle = 'rgba(207, 244, 254, 0.56)';
          ctx.beginPath();
          ctx.roundRect(sh.x, sh.y, sh.w, sh.h, 28);
          ctx.fill();

          ctx.strokeStyle = 'rgba(240, 249, 255, 0.88)';
          ctx.lineWidth = 4;
          ctx.stroke();
        } else if (sh.kind === 'thicket') {
          ctx.fillStyle = 'rgba(16, 54, 24, 0.34)';
          ctx.beginPath();
          ctx.roundRect(sh.x - 5, sh.y - 5, sh.w + 10, sh.h + 10, 36);
          ctx.fill();

          ctx.fillStyle = 'rgba(26, 98, 46, 0.30)';
          ctx.beginPath();
          ctx.roundRect(sh.x, sh.y, sh.w, sh.h, 32);
          ctx.fill();

          ctx.strokeStyle = 'rgba(74, 222, 128, 0.26)';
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

      // 6. Coherent Center-Aligned Roads (strips first, then intersections/plazas)
      const roadScale = 2.4;
      const stripRoads = z.roads.filter((r) => r.kind === 'hstrip' || r.kind === 'vstrip');
      const nodeRoads = z.roads.filter((r) => r.kind !== 'hstrip' && r.kind !== 'vstrip');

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
        ctx.drawImage(sheet, s.x, s.y, s.w, s.h, rd.x - dw / 2, rd.y - dh / 2, dw, dh);
      }

      // 7. Layered River / Lava / Ice Channel banks with crisp shore rims & rich fluid base
      for (const rv of z.rivers) {
        const rKind = rv.kind ?? 'water';
        if (rKind === 'lava') {
          ctx.fillStyle = '#140806';
          ctx.fillRect(rv.x - 14, rv.y - 14, rv.w + 28, rv.h + 28);
          ctx.fillStyle = '#5c190c';
          ctx.fillRect(rv.x - 7, rv.y - 7, rv.w + 14, rv.h + 14);
          const lavaGrad = ctx.createLinearGradient(rv.x, rv.y, rv.x + rv.w, rv.y + rv.h);
          lavaGrad.addColorStop(0, '#9a290b');
          lavaGrad.addColorStop(0.5, '#d9480f');
          lavaGrad.addColorStop(1, '#b42309');
          ctx.fillStyle = lavaGrad;
          ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
          // Basalt crust islands & glowing ember rim
          ctx.fillStyle = 'rgba(28, 12, 10, 0.45)';
          for (let ly = rv.y + 18; ly < rv.y + rv.h - 24; ly += 48) {
            for (let lx = rv.x + 20; lx < rv.x + rv.w - 30; lx += 68) {
              ctx.beginPath();
              ctx.ellipse(lx + ((ly % 32) - 16), ly, 16, 7, 0.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.fillStyle = 'rgba(253, 186, 116, 0.45)';
          ctx.fillRect(rv.x, rv.y, rv.w, 5);
          ctx.fillRect(rv.x, rv.y + rv.h - 4, rv.w, 4);
        } else if (rKind === 'ice') {
          ctx.fillStyle = '#7dd3fc';
          ctx.fillRect(rv.x - 10, rv.y - 10, rv.w + 20, rv.h + 20);
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(rv.x - 5, rv.y - 5, rv.w + 10, rv.h + 10);
          ctx.fillStyle = z.waterColor;
          ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
        } else {
          ctx.fillStyle = '#244123';
          ctx.fillRect(rv.x - 13, rv.y - 13, rv.w + 26, rv.h + 26);
          ctx.fillStyle = '#b79e72';
          ctx.fillRect(rv.x - 6, rv.y - 6, rv.w + 12, rv.h + 12);
          const waterGrad = ctx.createLinearGradient(rv.x, rv.y, rv.x, rv.y + rv.h);
          waterGrad.addColorStop(0, '#0284c7');
          waterGrad.addColorStop(0.5, z.waterColor);
          waterGrad.addColorStop(1, '#0369a1');
          ctx.fillStyle = waterGrad;
          ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
          // Shallow caustic foam rim along banks
          ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
          ctx.fillRect(rv.x, rv.y, rv.w, 5);
          ctx.fillRect(rv.x, rv.y + rv.h - 4, rv.w, 4);
        }
      }

      // 8. Isolated Hunting Map Enclosure (4-sided sealed natural barrier so maps never connect)
      if (!z.isSafeHub) {
        const margin = 108;
        const outerColor =
          z.biome === 'volcanic'
            ? '#120807'
            : z.biome === 'ice' || z.biome === 'arctic'
              ? '#0b354f'
              : z.biome === 'water'
                ? '#0f4760'
                : '#162b18';
        const rimColor =
          z.biome === 'volcanic'
            ? '#c2410c'
            : z.biome === 'ice' || z.biome === 'arctic'
              ? '#7dd3fc'
              : z.biome === 'water'
                ? '#7dd3fc'
                : '#3f6212';
        const innerShore =
          z.biome === 'volcanic'
            ? '#3b160e'
            : z.biome === 'ice' || z.biome === 'arctic'
              ? '#e0f2fe'
              : z.biome === 'water'
                ? '#d6c49a'
                : '#4d6b2a';

        // Outer abyss / ocean / volcanic crust / deep forest ring on all 4 edges
        ctx.fillStyle = outerColor;
        ctx.fillRect(0, 0, z.worldWidth, margin);
        ctx.fillRect(0, z.worldHeight - margin, z.worldWidth, margin);
        ctx.fillRect(0, 0, margin, z.worldHeight);
        ctx.fillRect(z.worldWidth - margin, 0, margin, z.worldHeight);

        // Glowing / beveled moat or cliff rim separating the playable island from the void
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 14;
        ctx.strokeRect(margin - 4, margin - 4, z.worldWidth - (margin - 4) * 2, z.worldHeight - (margin - 4) * 2);

        ctx.strokeStyle = innerShore;
        ctx.lineWidth = 8;
        ctx.strokeRect(margin + 6, margin + 6, z.worldWidth - (margin + 6) * 2, z.worldHeight - (margin + 6) * 2);
      }

      // 9. Continuous Perimeter Rock/Cliff Framing around all 4 edges (skipping safe hub east/west lawns)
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
        const bSc = z.isSafeHub ? 0.34 : 0.48;
        const bw = borderImg.width * bSc;
        const bh = borderImg.height * bSc;
        const step = z.isSafeHub ? 260 : 145;
        const inset = z.isSafeHub ? 6 : 42;
        for (let bx = 70; bx < z.worldWidth - 70; bx += step) {
          if (z.isSafeHub && Math.abs(bx - z.spawnX) <= 180) continue;
          ctx.drawImage(borderImg, bx - bw / 2, inset, bw, bh);
          ctx.drawImage(borderImg, bx - bw / 2, z.worldHeight - bh - inset, bw, bh);
        }
        if (!z.isSafeHub) {
          for (let by = 130; by < z.worldHeight - 130; by += step) {
            ctx.drawImage(borderImg, inset, by - bh / 2, bw, bh);
            ctx.drawImage(borderImg, z.worldWidth - bw - inset, by - bh / 2, bw, bh);
          }
        }
      }

      // Soft outer shadow vignette so map limits blend organically
      const edgeW = 46;
      const topG = ctx.createLinearGradient(0, 0, 0, edgeW);
      topG.addColorStop(0, 'rgba(3, 10, 22, 0.6)');
      topG.addColorStop(1, 'rgba(3, 10, 22, 0)');
      ctx.fillStyle = topG;
      ctx.fillRect(0, 0, z.worldWidth, edgeW);

      const botG = ctx.createLinearGradient(0, z.worldHeight - edgeW, 0, z.worldHeight);
      botG.addColorStop(0, 'rgba(3, 10, 22, 0)');
      botG.addColorStop(1, 'rgba(3, 10, 22, 0.6)');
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
      const speed = Math.max(168, Math.round(compMoveSpeed * 1.16));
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
          if (rv.h > rv.w) {
            const riverMidX = rv.x + rv.w / 2;
            const crossesX =
              (hx < riverMidX - 24 && destX > riverMidX + 24) ||
              (hx > riverMidX + 24 && destX < riverMidX - 24);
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
            const riverMidY = rv.y + rv.h / 2;
            const crossesY =
              (hy < riverMidY - 24 && destY > riverMidY + 24) ||
              (hy > riverMidY + 24 && destY < riverMidY - 24);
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
        const curX = heroPosRef.current.x;
        const curY = heroPosRef.current.y;
        const stepGoal = steerViaBridge(curX, curY, walkDestRef.current.x, walkDestRef.current.y);
        const tx = stepGoal.x - curX;
        const ty = stepGoal.y - curY;
        const dist = Math.hypot(walkDestRef.current.x - curX, walkDestRef.current.y - curY);
        const stepDist = Math.max(1, Math.hypot(tx, ty));
        if (dist < 12) {
          walkDestRef.current = null;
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

      // Companion stays near trainer (~68px) while trainer walks away, and only engages target within ~2m range when stopped
      const followDist = 68;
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

      if (engagedWithTarget && activeTarget) {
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
            desiredCompY = heroPosRef.current.y + 8;
            break;
          case 'left':
            desiredCompX = heroPosRef.current.x + followDist;
            desiredCompY = heroPosRef.current.y + 8;
            break;
          case 'down':
            desiredCompX = heroPosRef.current.x - 30;
            desiredCompY = heroPosRef.current.y - 62;
            break;
          case 'up':
            desiredCompX = heroPosRef.current.x + 30;
            desiredCompY = heroPosRef.current.y + 62;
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
      if (engagedWithTarget && activeTarget) {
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

      // Walkable shallow ripples (frustum culled)
      const shallowPhase = (now * 0.022) % 72;
      for (const sh of z.walkableShallows ?? []) {
        if (sh.x + sh.w < visLeft || sh.x > visRight || sh.y + sh.h < visTop || sh.y > visBottom) {
          continue;
        }
        if (sh.kind === 'water') {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(sh.x, sh.y, sh.w, sh.h, 36);
          ctx.clip();
          ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
          for (let sy = sh.y + 24; sy < sh.y + sh.h - 16; sy += 44) {
            for (let sx = sh.x - 72 + shallowPhase; sx < sh.x + sh.w; sx += 72) {
              ctx.fillRect(Math.round(sx), sy, 22, 2);
            }
          }
          ctx.restore();
        } else if (sh.kind === 'ice') {
          ctx.save();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
          for (let sy = sh.y + 28; sy < sh.y + sh.h - 24; sy += 64) {
            for (let sx = sh.x + 28; sx < sh.x + sh.w - 28; sx += 96) {
              ctx.fillRect(sx, sy, 18, 2);
              ctx.fillRect(sx + 6, sy - 6, 2, 14);
            }
          }
          ctx.restore();
        }
      }

      // Animated water / lava / ice rivers & caustics (frustum culled)
      const ripplePhase = (now * 0.032) % 76;
      for (const rv of z.rivers) {
        if (rv.x + rv.w < visLeft || rv.x > visRight || rv.y + rv.h < visTop || rv.y > visBottom) {
          continue;
        }
        const rKind = rv.kind ?? 'water';
        ctx.save();
        ctx.beginPath();
        ctx.rect(rv.x, rv.y, rv.w, rv.h);
        ctx.clip();
        if (rKind === 'lava') {
          const glow = 0.24 + Math.sin(now * 0.004) * 0.08;
          ctx.fillStyle = `rgba(249, 115, 22, ${glow})`;
          ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
          const flowShift = (now * 0.022) % 64;
          // Flowing glowing magma veins
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
          ctx.lineWidth = 2.4;
          for (let wy = rv.y + 18; wy < rv.y + rv.h; wy += 36) {
            ctx.beginPath();
            for (let wx = rv.x - 64 + flowShift; wx < rv.x + rv.w + 32; wx += 32) {
              const py = wy + Math.sin(wx * 0.045 + now * 0.003) * 5;
              if (wx === rv.x - 64 + flowShift) ctx.moveTo(wx, py);
              else ctx.lineTo(wx, py);
            }
            ctx.stroke();
          }
          // Magma bubbles & rising embers
          for (let wy = rv.y + 22; wy < rv.y + rv.h; wy += 44) {
            for (let wx = rv.x + 20; wx < rv.x + rv.w - 20; wx += 52) {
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
            for (let wx = rv.x + 14; wx < rv.x + rv.w - 14; wx += 44) {
              ctx.fillRect(wx, wy, 20, 2);
            }
          }
        } else {
          // Layered flowing water caustics + whitewave foam crests
          for (let wy = rv.y + 10; wy < rv.y + rv.h; wy += 26) {
            for (let wx = rv.x - 76 + ripplePhase; wx < rv.x + rv.w + 20; wx += 76) {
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
            ctx.drawImage(img, st.x - dw / 2, st.y - dh, dw, dh);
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

      // Trimmed Trees
      for (const t of z.trees) {
        if (t.x < visLeft || t.x > visRight || t.y < visTop || t.y > visBottom) continue;
        const img = a.trees[t.sprite];
        if (!img) continue;
        const sc = t.scale ?? 1.35;
        const dw = img.width * sc;
        const dh = img.height * sc;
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
            ctx.restore();
          },
        });
      }

      // Cached Map Perimeter Trees (frustum culled)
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
            const sc = 1.28;
            const dw = pImg.width * sc;
            const dh = pImg.height * sc;
            const items: { x: number; y: number; rx: number }[] = [];
            for (let px = 140; px < z.worldWidth - 120; px += 200) {
              items.push({ x: px, y: 128, rx: dw * 0.28 });
              items.push({ x: px, y: z.worldHeight - 52, rx: dw * 0.28 });
            }
            for (let py = 240; py < z.worldHeight - 160; py += 210) {
              items.push({ x: 95, y: py, rx: dw * 0.26 });
              items.push({ x: z.worldWidth - 95, y: py, rx: dw * 0.26 });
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
          y: p.y,
          draw: () => {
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
              p.kind === 'professions_npc'
            ) {
              const sprite =
                p.kind === 'healer_npc'
                  ? a.characters.healer
                  : p.kind === 'professions_npc'
                    ? a.characters.professions
                    : a.characters.shopkeeper;
              const sh = p.kind === 'healer_npc' ? 66 : 62;
              const sw = (sprite.width / sprite.height) * sh;
              const bob = Math.sin(now * 0.004 + p.x) * 1.5;

              if (p.kind === 'healer_npc') {
                const pulse = 0.5 + 0.5 * Math.sin(now * 0.0045);
                const auraGrad = ctx.createRadialGradient(
                  p.x,
                  p.y - sh * 0.38,
                  6,
                  p.x,
                  p.y - sh * 0.38,
                  34 + pulse * 6
                );
                auraGrad.addColorStop(0, `rgba(244, 114, 182, ${0.26 + pulse * 0.1})`);
                auraGrad.addColorStop(0.65, `rgba(52, 211, 153, ${0.14 + pulse * 0.06})`);
                auraGrad.addColorStop(1, 'rgba(244, 114, 182, 0)');
                ctx.fillStyle = auraGrad;
                ctx.beginPath();
                ctx.arc(p.x, p.y - sh * 0.38, 38 + pulse * 6, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = `rgba(244, 114, 182, ${0.42 + pulse * 0.28})`;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.ellipse(p.x, p.y - 1, 22 + pulse * 3, 8.5 + pulse * 1.2, 0, 0, Math.PI * 2);
                ctx.stroke();
              } else if (p.kind === 'professions_npc') {
                const pulse = 0.5 + 0.5 * Math.sin(now * 0.004);
                ctx.strokeStyle = `rgba(52, 211, 153, ${0.38 + pulse * 0.24})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.ellipse(p.x, p.y - 1, 20 + pulse * 2.5, 7.5 + pulse * 1.0, 0, 0, Math.PI * 2);
                ctx.stroke();
              }

              ctx.fillStyle = 'rgba(0,0,0,0.28)';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 1, 16, 6, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.drawImage(sprite, p.x - sw / 2, p.y - sh + bob, sw, sh);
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

            if (p.label) {
              const distHero = Math.hypot(heroPosRef.current.x - p.x, heroPosRef.current.y - p.y);
              if (
                distHero < 230 ||
                p.kind === 'healer_npc' ||
                p.kind === 'shop_npc' ||
                p.kind === 'professions_npc'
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
                        : p.kind === 'healer_npc'
                          ? p.y - 90
                          : p.y - 84;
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
                    : p.action === 'heal'
                      ? '#34d399'
                      : p.action === 'shop'
                        ? '#fbbf24'
                        : p.action === 'professions'
                          ? '#34d399'
                          : '#38bdf8';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.roundRect(p.x - tw / 2, labelY, tw, 22, 6);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle =
                  p.kind === 'healer_npc'
                    ? '#fbcfe8'
                    : '#f8fafc';
                ctx.textAlign = 'center';
                ctx.fillText(text, p.x, labelY + 15);
              }
            }
          },
        });
      }

      // Wild Pokémon (Frustum culled)
      const hideCapturePrompt = isAutoHunt || isAutoCap;
      for (const m of monsters) {
        if (m.x < visLeft || m.x > visRight || m.y < visTop || m.y > visBottom) continue;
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

        drawables.push({
          y: m.y,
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
            const sw = rawW * stageScale;
            const sh = rawH * stageScale;
            const bounds = spriteInfo?.bounds ?? { minX: 0, minY: 0, maxX: rawW, maxY: rawH, w: rawW, h: rawH };
            const visW = Math.max(24, bounds.w * stageScale);
            const visH = Math.max(24, bounds.h * stageScale);
            const drawOffX = -((bounds.minX + bounds.maxX) * 0.5) * stageScale;
            const bottomTrim = (rawH - bounds.maxY) * stageScale;
            const drawOffY = -sh + bottomTrim + 1;
            const ringRx = Math.max(20, Math.min(sp.isLegendary ? 78 : 46, visW * 0.56));
            const ringRy = Math.max(8.5, Math.min(sp.isLegendary ? 30 : 18, ringRx * 0.38));
            const shadowRx = Math.max(15, Math.min(sp.isLegendary ? 62 : 36, visW * 0.44));
            const shadowRy = Math.max(5.5, Math.min(sp.isLegendary ? 22 : 13, shadowRx * 0.36));

            if (isDefeatedCapturable) {
              const capPulse = 1 + Math.sin(now * 0.01) * 0.07;
              ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
              ctx.beginPath();
              ctx.ellipse(m.x, m.y - 1, ringRx * capPulse, ringRy * capPulse, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#22d3ee';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.ellipse(m.x, m.y - 1, ringRx * capPulse, ringRy * capPulse, 0, 0, Math.PI * 2);
              ctx.stroke();
            } else if (isSelected) {
              ctx.strokeStyle = '#f97316';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(m.x, m.y - 1, ringRx * 0.96, ringRy * 0.96, 0, 0, Math.PI * 2);
              ctx.stroke();
            }

            if (m.isShiny && !isDefeatedCapturable) {
              const auraAlpha = 0.24 + Math.sin(now * 0.008 + m.x) * 0.1;
              ctx.fillStyle = `rgba(250, 204, 21, ${auraAlpha})`;
              ctx.beginPath();
              ctx.ellipse(m.x, m.y - 1, ringRx, ringRy, 0, 0, Math.PI * 2);
              ctx.fill();
            }

            const isWildMoving = !isDefeatedCapturable && Math.hypot(m.vx, m.vy) > 4;
            const wildWalkPhase = now * 0.013 + m.homeX * 0.05;
            const wildStepBob = isWildMoving ? Math.abs(Math.sin(wildWalkPhase)) * 2.5 : 0;
            const wildStrideTilt = isWildMoving ? Math.sin(wildWalkPhase) * 0.042 : 0;
            const wildShadowScale = isWildMoving ? 1 - Math.abs(Math.sin(wildWalkPhase)) * 0.14 : 1;

            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.beginPath();
            ctx.ellipse(m.x, m.y - 1, shadowRx * wildShadowScale, shadowRy * wildShadowScale, 0, 0, Math.PI * 2);
            ctx.fill();

            if (spriteFrame) {
              ctx.save();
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
                ? companionPosRef.current.x > m.x
                : m.vx > 1;
              let lungeX = 0;
              let lungeY = 0;
              if (!isDefeatedCapturable && now < m.attackBobUntil) {
                const ldx = companionPosRef.current.x - m.x;
                const ldy = companionPosRef.current.y - m.y;
                const lDist = Math.max(1, Math.hypot(ldx, ldy));
                const pulse = Math.sin(((m.attackBobUntil - now) / 220) * Math.PI);
                lungeX = (ldx / lDist) * 14 * pulse;
                lungeY = (ldy / lDist) * 8 * pulse;
              }
              const drawX = m.x + lungeX;
              const drawY = m.y + lungeY - wildStepBob;
              ctx.translate(drawX, drawY);
              if (wildStrideTilt !== 0) {
                ctx.rotate(wildStrideTilt);
              }
              const critRemaining =
                !isDefeatedCapturable && m.critImpactUntil
                  ? m.critImpactUntil - now
                  : 0;
              if (critRemaining > 0) {
                const progress = Math.max(0, Math.min(1, (260 - critRemaining) / 260));
                const critScale = 1 + 0.24 * Math.sin(progress * Math.PI);
                const centerY = -visH * 0.5;
                ctx.translate(0, centerY);
                ctx.scale(critScale, critScale);
                ctx.translate(0, -centerY);
              }
              if (facingRight) {
                ctx.scale(-1, 1);
              }
              ctx.drawImage(spriteFrame, drawOffX, drawOffY, sw, sh);
              ctx.restore();
            }

            if (m.isShiny && !isDefeatedCapturable) {
              for (let sIdx = 0; sIdx < 3; sIdx++) {
                const ang = now * 0.004 + (sIdx * Math.PI * 2) / 3;
                const sx = m.x + Math.cos(ang) * (ringRx * 0.85);
                const sy = m.y - visH * 0.52 + Math.sin(ang * 1.4) * (visH * 0.28);
                ctx.fillStyle = '#fde047';
                ctx.fillRect(sx - 2, sy - 2, 4, 4);
              }
            }

            // Nameplate + Rarity color + HP bar or Capturable 1-Ball Badge
            const isLegBoss = sp.isLegendary;
            const barW = isLegBoss ? 92 : 62;
            const plateY = m.y - visH - (isLegBoss ? 18 : 12);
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
            ctx.roundRect(m.x - tagW / 2, plateY - (isLegBoss ? 17 : 14), tagW, isLegBoss ? 29 : 25, 5);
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
            ctx.fillText(tag, m.x, plateY - (isLegBoss ? 3 : 2));

            if (isDefeatedCapturable) {
              const remRatio = Math.max(0, ((m.captureUntil ?? nowEpoch) - nowEpoch) / 6500);
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(m.x - barW / 2, plateY + 3, barW, 5);
              ctx.fillStyle = '#22d3ee';
              ctx.fillRect(m.x - barW / 2, plateY + 3, barW * remRatio, 5);
            } else {
              const hpPct = Math.max(0, m.hp / m.maxHp);
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(m.x - barW / 2, plateY + 3, barW, 5);
              ctx.fillStyle =
                hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#eab308' : '#ef4444';
              ctx.fillRect(m.x - barW / 2, plateY + 3, barW * hpPct, 5);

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
                ctx.roundRect(m.x + tagW / 2 + 4, plateY - 11, badgeW, 15, 4);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(badgeText, m.x + tagW / 2 + 4 + badgeW / 2, plateY - 1);

                for (let pIdx = 0; pIdx < 2; pIdx++) {
                  const phase = ((now * 0.004 + pIdx * 0.5) % 1);
                  const px = m.x + (pIdx === 0 ? -10 : 10) + Math.sin(now * 0.01 + pIdx) * 4;
                  const py = m.y - 10 - phase * visH * 0.7;
                  ctx.fillStyle = isBurn ? 'rgba(251, 146, 60, 0.85)' : 'rgba(192, 132, 252, 0.85)';
                  ctx.beginPath();
                  ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
              if ((m.debuffUntil ?? 0) > nowEpoch) {
                const debRemS = Math.max(1, Math.ceil(((m.debuffUntil ?? nowEpoch) - nowEpoch) / 1000));
                const debX =
                  m.x + tagW / 2 + (wildStatusActive ? 54 : 4);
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
                ? Math.sin(((companionPosRef.current.lungeUntil - now) / 220) * Math.PI) * 18 * lungeDir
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

            const isCompMoving = compDist > 4;
            const compWalkPhase = now * (0.009 + (compMoveSpeed / 295) * 0.008);
            const compStepBob = isCompMoving ? Math.abs(Math.sin(compWalkPhase)) * 2.6 : 0;
            const compStrideTilt = isCompMoving ? Math.sin(compWalkPhase) * 0.04 : 0;
            const compShadowScale = isCompMoving ? 1 - Math.abs(Math.sin(compWalkPhase)) * 0.14 : 1;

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
              const drawX = cx + lungeOffset;
              const drawBaseY = cy - compStepBob;
              const faceRight = !companionPosRef.current.facingLeft;

              // Stylized Silhouette Border Aura hugging the exact Pokémon contour
              if (hasStylizedAura) {
                if (!outlineCanvasRef.current) {
                  outlineCanvasRef.current = document.createElement('canvas');
                }
                const oCvs = outlineCanvasRef.current;
                const ow = Math.max(4, Math.ceil(sw));
                const oh = Math.max(4, Math.ceil(sh));
                if (oCvs.width !== ow || oCvs.height !== oh) {
                  oCvs.width = ow;
                  oCvs.height = oh;
                }
                const oCtx = oCvs.getContext('2d')!;
                oCtx.clearRect(0, 0, ow, oh);
                oCtx.imageSmoothingEnabled = false;
                oCtx.save();
                oCtx.drawImage(compFrame, 0, 0, ow, oh);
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
                ctx.globalAlpha = 0.78;
                ctx.shadowColor = isRainbow
                  ? `hsla(${hue}, 100%, 66%, 0.65)`
                  : 'rgba(192, 132, 252, 0.65)';
                ctx.shadowBlur = 5;
                ctx.translate(drawX, drawBaseY);
                if (compStrideTilt !== 0) {
                  ctx.rotate(compStrideTilt);
                }
                if (faceRight) {
                  ctx.scale(-1, 1);
                }
                for (const [ox, oy] of borderDirs) {
                  ctx.drawImage(oCvs, drawOffX + ox, drawOffY + oy, sw, sh);
                }
                ctx.restore();
              }

              ctx.save();
              ctx.translate(drawX, drawBaseY);
              if (compStrideTilt !== 0) {
                ctx.rotate(compStrideTilt);
              }
              if (faceRight) {
                ctx.scale(-1, 1);
              }
              ctx.drawImage(compFrame, drawOffX, drawOffY, sw, sh);
              ctx.restore();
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
          const dirFrames = (outfitBank ?? a.heroSprites[currentGender])[heroFacingRef.current];
          const seq = [0, 1, 2, 1];
          const frameIdx = isMoving ? seq[Math.floor(walkCycleRef.current) % 4] : 1;
          const heroFrame = dirFrames[frameIdx];

          const sh = 70;
          const sw = (heroFrame.width / heroFrame.height) * sh;
          const stepLift = isMoving && frameIdx !== 1 ? 1.5 : 0;

          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.beginPath();
          ctx.ellipse(hx, hy - 1, 17, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();

          const activeAura = propsRef.current.heroAura ?? 'none';
          drawTrainerPowerAura(ctx, hx, hy, sh, activeAura, now, 'back');
          ctx.drawImage(heroFrame, hx - sw / 2, hy - sh - stepLift, sw, sh);
          drawTrainerPowerAura(ctx, hx, hy, sh, activeAura, now, 'front');

          const label = `${pName} · Nv.${pLevel}`;
          ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
          const nameW = ctx.measureText(label).width;
          const vipPrefixW = curVipTier ? 38 : 0;
          const tw = nameW + vipPrefixW + 18;
          const ly = hy - sh - 22;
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
          let rcx = rx - 54;
          let rcy = ry + 8;
          if (rp.facing === 'left') {
            rcx = rx + 54;
            rcy = ry + 8;
          } else if (rp.facing === 'up') {
            rcx = rx + 12;
            rcy = ry + 48;
          } else if (rp.facing === 'down') {
            rcx = rx - 14;
            rcy = ry - 44;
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
              const rawH = frame.height || 48;
              const scaleF = 1.12;
              const sw = rawW * scaleF;
              const sh = rawH * scaleF;
              const drawOffX = -((bounds.minX + bounds.maxX) * 0.5) * scaleF;
              const drawOffY = -sh + (rawH - bounds.maxY) * scaleF + 1;
              const bob = rMoving ? Math.sin(rWalk * 2.2) * 3 : Math.sin(now * 0.005 + rx * 0.02) * 1.8;
              const shadowW = Math.max(15, Math.min(32, sw * 0.32));
              ctx.fillStyle = 'rgba(0,0,0,0.28)';
              ctx.beginPath();
              ctx.ellipse(rcx, rcy - 1, shadowW, Math.max(5, shadowW * 0.34), 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.save();
              ctx.translate(rcx, rcy - 4 + bob);
              if (compFaceRight) ctx.scale(-1, 1);
              ctx.drawImage(frame, drawOffX, drawOffY, sw, sh);
              ctx.restore();
            },
          });
        }

        drawables.push({
          y: ry,
          draw: () => {
            const outfitBank = a.heroOutfitSprites?.[rp.outfit]?.[rp.gender];
            const dirFrames = (outfitBank ?? a.heroSprites[rp.gender])[rp.facing];
            const seq = [0, 1, 2, 1];
            const frameIdx = rMoving ? seq[Math.floor(rWalk) % 4] : 1;
            const frame = dirFrames[frameIdx];
            const sh = 70;
            const sw = (frame.width / frame.height) * sh;
            const stepLift = rMoving && frameIdx !== 1 ? 1.5 : 0;

            ctx.fillStyle = 'rgba(0,0,0,0.32)';
            ctx.beginPath();
            ctx.ellipse(rx, ry - 1, 17, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();

            drawTrainerPowerAura(ctx, rx, ry, sh, rp.aura ?? 'none', now, 'back');
            ctx.drawImage(frame, rx - sw / 2, ry - sh - stepLift, sw, sh);
            drawTrainerPowerAura(ctx, rx, ry, sh, rp.aura ?? 'none', now, 'front');

            const label = `${rp.name} · Nv.${rp.level}`;
            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            const nameW = ctx.measureText(label).width;
            const vipPrefixW = rp.vipTier ? 38 : 0;
            const tw = nameW + vipPrefixW + 18;
            const ly = ry - sh - 22;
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
              const rawH = frame.height || 48;
              const scaleF = 1.15;
              const sw = rawW * scaleF;
              const sh = rawH * scaleF;
              const drawOffX = -((bounds.minX + bounds.maxX) * 0.5) * scaleF;
              const drawOffY = -sh + (rawH - bounds.maxY) * scaleF + 1;
              const bob = Math.sin(now * 0.009 + rd.x * 0.03) * 2.5;
              const shadowW = Math.max(16, Math.min(34, sw * 0.34));
              ctx.fillStyle = 'rgba(0,0,0,0.32)';
              ctx.beginPath();
              ctx.ellipse(rcx, rcy - 1, shadowW, Math.max(5.5, shadowW * 0.35), 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.save();
              ctx.translate(rcx, rcy - 4 + bob);
              if (compFaceRight) ctx.scale(-1, 1);
              ctx.drawImage(frame, drawOffX, drawOffY, sw, sh);
              ctx.restore();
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
        cameraOffsetRef.current.freePan = false;
        onSelectMonster(m.uid);
        return;
      }
    }

    for (const p of propsRef.current.zone.props) {
      if (!p.action) continue;
      const hitRadius = p.kind === 'sanctuary' ? 108 : 52;
      const hitY = p.kind === 'sanctuary' ? p.y - 60 : p.y - 24;
      if (Math.hypot(wx - p.x, wy - hitY) < hitRadius) {
        cameraOffsetRef.current.freePan = false;
        onPropAction(p.action, p.id);
        return;
      }
    }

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
