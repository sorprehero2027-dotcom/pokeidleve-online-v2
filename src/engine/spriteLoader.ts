import {
  BallKind,
  BerryId,
  BiomeStampKind,
  BoostKind,
  CharacterGender,
  ClanEmblemId,
  ElementType,
  EvoStoneId,
  HeldItemId,
  HeroBannerId,
  HuntSessionDropEntry,
  ProfessionId,
  ProfessionMaterialId,
  ReviveKind,
  SantaCandyKind,
  SeasonId,
  StatusHealKind,
  TmRarity,
  TrainerOutfitId,
  VipTierId,
  WeatherId,
} from '../data/gameTypes';
import { ASSET_URLS, ELEMENT_COLORS, getPokemonAnimUrl } from '../data/worldData';
import vipBronzeSrc from '../assets/images/vip_bronze_emblem_1795766663548.jpg';
import vipGoldSrc from '../assets/images/vip_gold_emblem_1795766664721.jpg';
import vipDiamondSrc from '../assets/images/vip_diamond_emblem_1795766665701.jpg';
import vipDockIconSrc from '../assets/images/icon_vip_dock_1795766665346.jpg';
import marketDockIconSrc from '../assets/images/icon_market_dock_1795685341306.jpg';
import friendsDockIconSrc from '../assets/images/icon_friends_dock_1795856331446.jpg';
import missionsDockIconSrc from '../assets/images/icon_missions_dock_1795859320465.jpg';
import rankMedal1Src from '../assets/images/rank_medal_1_1795685342170.jpg';
import rankMedal2Src from '../assets/images/rank_medal_2_1795685343136.jpg';
import rankMedal3Src from '../assets/images/rank_medal_3_1795685343088.jpg';
import fusionDockIconSrc from '../assets/images/icon_fusion_dock_1795922817406.jpg';
import leagueHudIconSrc from '../assets/images/icon_league_hud_1795922818349.jpg';
import arenaBattleStageSrc from '../assets/images/arena_battle_stage_1795922819203.jpg';
import arenaComicRivalrySrc from '../assets/images/arena_comic_rivalry_1795922819598.jpg';
import hudBannerBlizzardSrc from '../assets/images/hud_banner_blizzard_1795939466525.jpg';
import hudBannerLavaSrc from '../assets/images/hud_banner_lava_1795939468289.jpg';
import hudBannerMeadowSrc from '../assets/images/hud_banner_meadow_1795939468077.jpg';
import hudBannerDarkStormSrc from '../assets/images/hud_banner_dark_storm_1795939468360.jpg';
import goldCoinSrc from '../assets/images/icon_gold_coin_1795939468655.jpg';
import bossEventIconSrc from '../assets/images/icon_boss_event_1795939469087.jpg';
import hudMenuIconsSheetSrc from '../assets/images/hud_menu_icons_sheet_1796028882531.jpg';
import seasonIconsSheetSrc from '../assets/images/season_icons_sheet_1796028883558.jpg';
import weatherIconsSheetSrc from '../assets/images/weather_icons_sheet_1796028885562.jpg';
import pirateMaleSheetSrc from '../assets/images/pirate_captain_male_1796297660808.jpg';
import pirateFemaleSheetSrc from '../assets/images/pirate_captain_female_1796297663453.jpg';
import sailorMaleSheetSrc from '../assets/images/naval_sailor_male_1796297665159.jpg';
import sailorFemaleSheetSrc from '../assets/images/naval_sailor_female_1796297664279.jpg';
import expertBeltSrc from '../assets/images/expert_belt_icon_1796387933995.jpg';
import hudBannerMeteorSrc from '../assets/images/hud_banner_meteor_1796391512571.jpg';
import professionMaterialsSheetSrc from '../assets/images/profession_materials_sheet_1796391511632.jpg';
import professionIconsSheetSrc from '../assets/images/profession_icons_sheet_1796392846339.jpg';
import voteDockIconSrc from '../assets/images/vote_dock_icon_1796634188901.jpg';
import hoennTmIconsSrc from '../assets/images/hoenn_tm_icons_1796640994054.jpg';
import hoennVfxCleanSrc from '../assets/images/hoenn_vfx_clean_1796641015106.jpg';
import armadaMaleSheetSrc from '../assets/images/armada_male_sheet_1796790230228.jpg';
import armadaFemaleSheetSrc from '../assets/images/armada_female_sheet_1796790231398.jpg';
import doctorMaleSheetSrc from '../assets/images/doctor_male_sheet_1796790230808.jpg';
import doctorFemaleSheetSrc from '../assets/images/doctor_female_sheet_1796790230299.jpg';
import brawlerMaleSheetSrc from '../assets/images/brawler_male_sheet_1796790234738.jpg';
import brawlerFemaleSheetSrc from '../assets/images/brawler_female_sheet_1796790234701.jpg';
import santaClausNpcSrc from '../assets/images/santa_claus_npc_1796794374941.jpg';
import christmasSleighPropSrc from '../assets/images/christmas_sleigh_prop_1796794375462.jpg';
import santaMaleSheetSrc from '../assets/images/santa_male_sheet_1796966261202.jpg';
import santaFemaleSheetSrc from '../assets/images/santa_female_sheet_1796966260740.jpg';
import hudBannerChristmasSrc from '../assets/images/hud_banner_christmas_1796966260591.jpg';
import welcomeBetaBgSrc from '../assets/images/welcome_beta_v2_bg_1796791579524.jpg';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const BUSH_SLICES: Rect[] = [
  { x: 5, y: 6, w: 36, h: 34 },     // 0: Snow bush
  { x: 54, y: 5, w: 35, h: 32 },    // 1: Autumn bush
  { x: 100, y: 5, w: 39, h: 36 },   // 2: Berry bush
  { x: 149, y: 6, w: 39, h: 38 },   // 3: Blue-flower bush
  { x: 194, y: 5, w: 43, h: 39 },   // 4: Red-thorn bush
  { x: 242, y: 5, w: 44, h: 36 },   // 5: Lush fern
  { x: 293, y: 6, w: 40, h: 34 },   // 6: Tropical palm fern
  { x: 343, y: 8, w: 34, h: 30 },   // 7: Sprout cluster
  { x: 391, y: 8, w: 35, h: 34 },   // 8: Cactus
  { x: 0, y: 47, w: 31, h: 30 },    // 9: Green bush
  { x: 37, y: 49, w: 24, h: 28 },   // 10: Dead bramble
  { x: 64, y: 47, w: 33, h: 32 },   // 11: Round green shrub
];

export const BRIDGE_SLICES: Record<
  'stone_h' | 'wood_v' | 'wood_h' | 'grand_h' | 'rope_v',
  Rect
> = {
  stone_h: { x: 84, y: 130, w: 103, h: 66 },
  wood_v: { x: 225, y: 337, w: 29, h: 124 },
  wood_h: { x: 274, y: 519, w: 107, h: 53 },
  grand_h: { x: 498, y: 0, w: 139, h: 77 },
  rope_v: { x: 434, y: 327, w: 27, h: 133 },
};

export function getGroundPatchSlice(biomeRow: number, kind: 'grass' | 'dirt'): Rect {
  const rowY = 16 + biomeRow * 96;
  const xOffset = biomeRow === 0 ? 16 : 32;
  return {
    x: kind === 'grass' ? xOffset : xOffset + 128,
    y: rowY,
    w: 80,
    h: 48,
  };
}

export const ROAD_SLICES = {
  plaza: { x: 8, y: 6, w: 64, h: 64 },
  square: { x: 96, y: 224, w: 96, h: 96 },
  cross: { x: 144, y: 144, w: 48, h: 48 },
  vCapTop: { x: 205, y: 176, w: 22, h: 16 },
  vMid: { x: 205, y: 192, w: 22, h: 64 },
  vCapBot: { x: 205, y: 272, w: 22, h: 16 },
  hCapLeft: { x: 17, y: 377, w: 15, h: 27 },
  hMid: { x: 32, y: 377, w: 64, h: 27 },
  hCapRight: { x: 112, y: 377, w: 15, h: 27 },
};

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar el recurso: ${src}`));
    img.src = src;
  });
}

/**
 * Trims all transparent margins of a Craftpix PNG so its bottom edge sits
 * directly on the trunk roots / object base (fixing floating shadow bugs!).
 */
function trimOpaqueCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.width;
  const h = img.height;
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const tctx = tmp.getContext('2d')!;
  tctx.drawImage(img, 0, 0);
  const data = tctx.getImageData(0, 0, w, h).data;

  let minX = w,
    minY = h,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return tmp;

  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = tw;
  out.height = th;
  out.getContext('2d')!.drawImage(tmp, minX, minY, tw, th, 0, 0, tw, th);
  return out;
}

function sliceSheetSprite(
  source: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  keyBgFromSourceCorner = false,
  tolerance = 36
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);

  if (keyBgFromSourceCorner) {
    const sample = document.createElement('canvas');
    sample.width = 1;
    sample.height = 1;
    const sctx = sample.getContext('2d')!;
    sctx.drawImage(source, 0, 0, 1, 1, 0, 0, 1, 1);
    const bg = sctx.getImageData(0, 0, 1, 1).data;
    if (bg[3] > 20) {
      const imgData = ctx.getImageData(0, 0, sw, sh);
      const d = imgData.data;
      const isBgColor = (idx: number) =>
        d[idx + 3] < 20 ||
        (Math.abs(d[idx] - bg[0]) <= tolerance &&
          Math.abs(d[idx + 1] - bg[1]) <= tolerance &&
          Math.abs(d[idx + 2] - bg[2]) <= tolerance);

      const visited = new Uint8Array(sw * sh);
      const queue = new Int32Array(sw * sh);
      let head = 0;
      let tail = 0;
      const push = (px: number, py: number) => {
        if (px < 0 || px >= sw || py < 0 || py >= sh) return;
        const p = py * sw + px;
        if (visited[p]) return;
        if (isBgColor(p * 4)) {
          visited[p] = 1;
          queue[tail++] = p;
        }
      };
      for (let x = 0; x < sw; x++) {
        push(x, 0);
        push(x, sh - 1);
      }
      for (let y = 0; y < sh; y++) {
        push(0, y);
        push(sw - 1, y);
      }
      while (head < tail) {
        const cur = queue[head++];
        d[cur * 4 + 3] = 0;
        const cx = cur % sw;
        const cy = (cur / sw) | 0;
        push(cx + 1, cy);
        push(cx - 1, cy);
        push(cx, cy + 1);
        push(cx, cy - 1);
      }
      // Also clear trapped solid bg pixels strictly matching exact corner color
      for (let i = 0; i < sw * sh; i++) {
        const idx = i * 4;
        if (
          d[idx + 3] > 0 &&
          Math.abs(d[idx] - bg[0]) <= 18 &&
          Math.abs(d[idx + 1] - bg[1]) <= 18 &&
          Math.abs(d[idx + 2] - bg[2]) <= 18
        ) {
          d[idx + 3] = 0;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }
  }
  return out;
}

function sliceBlackBgGridCell(
  source: HTMLImageElement,
  col: number,
  row: number,
  cols = 4,
  rows = 4,
  tolerance = 26
): HTMLCanvasElement {
  const cw = Math.floor(source.width / cols);
  const ch = Math.floor(source.height / rows);
  const pad = 4;
  const sx = col * cw + pad;
  const sy = row * ch + pad;
  const sw = Math.max(16, cw - pad * 2);
  const sh = Math.max(16, ch - pad * 2);

  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);

  const imgData = ctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;
  const visited = new Uint8Array(sw * sh);
  const queue = new Int32Array(sw * sh);
  let head = 0;
  let tail = 0;

  const isBlack = (idx: number) =>
    d[idx + 3] < 20 ||
    (d[idx] <= tolerance && d[idx + 1] <= tolerance && d[idx + 2] <= tolerance);

  const push = (px: number, py: number) => {
    if (px < 0 || px >= sw || py < 0 || py >= sh) return;
    const p = py * sw + px;
    if (visited[p]) return;
    if (isBlack(p * 4)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < sw; x++) {
    push(x, 0);
    push(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    push(0, y);
    push(sw - 1, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    d[cur * 4 + 3] = 0;
    const cx = cur % sw;
    const cy = (cur / sw) | 0;
    push(cx + 1, cy);
    push(cx - 1, cy);
    push(cx, cy + 1);
    push(cx, cy - 1);
  }

  ctx.putImageData(imgData, 0, 0);
  return out;
}

/**
 * Assembles the vertical stone bridge seamlessly from Bridges_4a75c1bd.png
 * (joining top approach cap + arched stone body + bottom approach cap).
 */
function buildSeamlessStoneVerticalBridge(bridgesImg: HTMLImageElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = 41;
  out.height = 132;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  // Top cap (x:11, y:13, w:41, h:19)
  ctx.drawImage(bridgesImg, 11, 13, 41, 19, 0, 0, 41, 19);
  // Main stone body (x:11, y:37, w:41, h:102)
  ctx.drawImage(bridgesImg, 11, 37, 41, 102, 0, 17, 41, 102);
  // Bottom cap (x:11, y:141, w:41, h:12)
  ctx.drawImage(bridgesImg, 11, 141, 41, 12, 0, 118, 41, 12);
  return out;
}

interface ExtractBgOptions {
  defringePasses?: number;
  cleanInteriorPockets?: boolean;
  preserveCenterFace?: boolean;
  protectColorAdjacent?: boolean;
}

function extractCellWithTransparentBg(
  source: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  threshold = 236,
  options: ExtractBgOptions = {}
): HTMLCanvasElement {
  const {
    defringePasses = 1,
    cleanInteriorPockets = false,
    preserveCenterFace = true,
    protectColorAdjacent = false,
  } = options;
  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);

  const imgData = ctx.getImageData(0, 0, sw, sh);
  const data = imgData.data;
  const visited = new Uint8Array(sw * sh);
  const queue = new Int32Array(sw * sh);
  let head = 0;
  let tail = 0;

  const isBg = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
    return r >= threshold && g >= threshold && b >= threshold && maxDiff < 26;
  };

  const pushIfBg = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= sw || y >= sh) return;
    const idx = y * sw + x;
    if (!visited[idx] && isBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < sw; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    pushIfBg(0, y);
    pushIfBg(sw - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    data[curr * 4 + 3] = 0;
    const cx = curr % sw;
    const cy = (curr - cx) / sw;
    pushIfBg(cx + 1, cy);
    pushIfBg(cx - 1, cy);
    pushIfBg(cx, cy + 1);
    pushIfBg(cx, cy - 1);
  }

  // Clean enclosed pure-white JPEG pockets (e.g., gaps between staff/cloak or well arch)
  // while preserving face/eye highlights when requested
  if (cleanInteriorPockets) {
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const idx = y * sw + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        if (preserveCenterFace) {
          const inFaceZone = y < sh * 0.43 && Math.abs(x - sw * 0.5) < sw * 0.2;
          if (inFaceZone) continue;
        }
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        const innerThresh = preserveCenterFace ? 242 : 230;
        const diffLim = preserveCenterFace ? 14 : 22;
        if (r >= innerThresh && g >= innerThresh && b >= innerThresh && maxDiff < diffLim) {
          if (protectColorAdjacent) {
            let touchesColor = false;
            for (let dy = -2; dy <= 2 && !touchesColor; dy++) {
              for (let dx = -2; dx <= 2; dx++) {
                const nx = x + dx;
                const ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= sw || ny >= sh) continue;
                const np = (ny * sw + nx) * 4;
                const nr = data[np];
                const ng = data[np + 1];
                const nb = data[np + 2];
                const nSat = Math.max(nr, ng, nb) - Math.min(nr, ng, nb);
                if (nSat > 40) {
                  touchesColor = true;
                  break;
                }
              }
            }
            if (touchesColor) continue;
          }
          data[p + 3] = 0;
        }
      }
    }
  }

  // Multi-pass neutral halo defringing so no white rim remains around dark outlines
  for (let pass = 0; pass < defringePasses; pass++) {
    const toClear: number[] = [];
    const toSoften: number[] = [];
    for (let y = 1; y < sh - 1; y++) {
      for (let x = 1; x < sw - 1; x++) {
        const idx = y * sw + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        const hasZeroNeighbor =
          data[(idx - 1) * 4 + 3] === 0 ||
          data[(idx + 1) * 4 + 3] === 0 ||
          data[(idx - sw) * 4 + 3] === 0 ||
          data[(idx + sw) * 4 + 3] === 0;
        if (!hasZeroNeighbor) continue;
        if (r >= 216 && g >= 216 && b >= 216 && maxDiff < 24) {
          toClear.push(p);
        } else if (r >= 190 && g >= 190 && b >= 190 && maxDiff < 22) {
          toSoften.push(p);
        }
      }
    }
    for (const p of toClear) data[p + 3] = 0;
    for (const p of toSoften) data[p + 3] = Math.min(data[p + 3], 64);
  }

  ctx.putImageData(imgData, 0, 0);

  let minX = sw,
    minY = sh,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return canvas;

  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = tw;
  trimmed.height = th;
  trimmed.getContext('2d')!.drawImage(canvas, minX, minY, tw, th, 0, 0, tw, th);
  return trimmed;
}

/**
 * Strips pure white AND soft pale-tinted glow halos (e.g. pale cream/yellow or cyan)
 * outside dark-outlined RPG icons, removes enclosed background pockets via connected-component
 * perimeter inspection, and runs multi-pass neutral defringing so zero white fringe remains.
 */
function extractCleanOutlinedIcon(
  source: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  cleanEnclosedPockets = false
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);

  const imgData = ctx.getImageData(0, 0, sw, sh);
  const data = imgData.data;
  const visited = new Uint8Array(sw * sh);
  const queue = new Int32Array(sw * sh);
  let head = 0;
  let tail = 0;

  const isOuterPaleOrWhiteBg = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return minC >= 198 && lum >= 216 && maxC - minC <= 52;
  };

  const pushIfOuterBg = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= sw || y >= sh) return;
    const idx = y * sw + x;
    if (!visited[idx] && isOuterPaleOrWhiteBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < sw; x++) {
    pushIfOuterBg(x, 0);
    pushIfOuterBg(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    pushIfOuterBg(0, y);
    pushIfOuterBg(sw - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    data[curr * 4 + 3] = 0;
    const cx = curr % sw;
    const cy = (curr - cx) / sw;
    pushIfOuterBg(cx + 1, cy);
    pushIfOuterBg(cx - 1, cy);
    pushIfOuterBg(cx, cy + 1);
    pushIfOuterBg(cx, cy - 1);
  }

  // Remove enclosed white/pale pockets inside outlines (scissor loops, gear/wrench gaps, scroll loops)
  if (cleanEnclosedPockets) {
    const compVisited = new Uint8Array(sw * sh);
    const bfsQueue = new Int32Array(sw * sh);
    const isPocketCandidate = (idx: number) => {
      const p = idx * 4;
      if (data[p + 3] === 0) return false;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      return minC >= 210 && lum >= 224 && maxC - minC <= 38;
    };

    for (let start = 0; start < sw * sh; start++) {
      if (compVisited[start] || !isPocketCandidate(start)) continue;
      let qHead = 0;
      let qTail = 0;
      compVisited[start] = 1;
      bfsQueue[qTail++] = start;

      const compPixels: number[] = [];
      let pureWhiteCount = 0;
      let darkOrWarmBorder = 0;
      let brightCyanBorder = 0;

      while (qHead < qTail) {
        const cur = bfsQueue[qHead++];
        compPixels.push(cur);
        const cp = cur * 4;
        if (
          data[cp] >= 242 &&
          data[cp + 1] >= 242 &&
          data[cp + 2] >= 242 &&
          Math.max(data[cp], data[cp + 1], data[cp + 2]) -
            Math.min(data[cp], data[cp + 1], data[cp + 2]) <=
            18
        ) {
          pureWhiteCount++;
        }

        const cx = cur % sw;
        const cy = (cur - cx) / sw;
        const dirs = [
          [cx + 1, cy],
          [cx - 1, cy],
          [cx, cy + 1],
          [cx, cy - 1],
        ];
        for (let d = 0; d < 4; d++) {
          const nx = dirs[d][0];
          const ny = dirs[d][1];
          if (nx < 0 || ny < 0 || nx >= sw || ny >= sh) continue;
          const nIdx = ny * sw + nx;
          if (isPocketCandidate(nIdx)) {
            if (!compVisited[nIdx]) {
              compVisited[nIdx] = 1;
              bfsQueue[qTail++] = nIdx;
            }
          } else if (data[nIdx * 4 + 3] > 0) {
            const np = nIdx * 4;
            const nr = data[np];
            const ng = data[np + 1];
            const nb = data[np + 2];
            const nLum = 0.299 * nr + 0.587 * ng + 0.114 * nb;
            if (nb - nr > 55 && nLum >= 165) {
              brightCyanBorder++;
            } else if (nLum < 175 || nr > nb + 15) {
              darkOrWarmBorder++;
            }
          }
        }
      }

      if (
        compPixels.length >= 16 &&
        pureWhiteCount >= compPixels.length * 0.3 &&
        darkOrWarmBorder >= brightCyanBorder
      ) {
        for (const pxIdx of compPixels) {
          data[pxIdx * 4 + 3] = 0;
        }
      }
    }
  }

  // 3-pass halo defringing along any pixel bordering transparency
  for (let pass = 0; pass < 3; pass++) {
    const toClear: number[] = [];
    const toSoften: number[] = [];
    for (let y = 1; y < sh - 1; y++) {
      for (let x = 1; x < sw - 1; x++) {
        const idx = y * sw + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const hasZeroNeighbor =
          data[(idx - 1) * 4 + 3] === 0 ||
          data[(idx + 1) * 4 + 3] === 0 ||
          data[(idx - sw) * 4 + 3] === 0 ||
          data[(idx + sw) * 4 + 3] === 0;
        if (!hasZeroNeighbor) continue;
        if (lum >= 190 && minC >= 168 && maxC - minC <= 45) {
          toClear.push(p);
        } else if (lum >= 168 && minC >= 145 && maxC - minC <= 38) {
          toSoften.push(p);
        }
      }
    }
    for (const p of toClear) data[p + 3] = 0;
    for (const p of toSoften) data[p + 3] = Math.min(data[p + 3], 56);
  }

  ctx.putImageData(imgData, 0, 0);

  let minX = sw,
    minY = sh,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return canvas;

  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = tw;
  trimmed.height = th;
  trimmed.getContext('2d')!.drawImage(canvas, minX, minY, tw, th, 0, 0, tw, th);
  return trimmed;
}

function normalizeSquareIconCanvas(
  src: HTMLCanvasElement,
  size = 96,
  padding = 10
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const avail = Math.max(8, size - padding * 2);
  const scale = Math.min(avail / Math.max(1, src.width), avail / Math.max(1, src.height));
  const dw = Math.max(1, Math.round(src.width * scale));
  const dh = Math.max(1, Math.round(src.height * scale));
  const dx = Math.round((size - dw) / 2);
  const dy = Math.round((size - dh) / 2);
  ctx.drawImage(src, dx, dy, dw, dh);
  return out;
}

function flipCanvasX(src: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = src.width;
  out.height = src.height;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  return out;
}

function normalizeSpriteFrame(
  src: HTMLCanvasElement,
  targetW = 84,
  targetH = 104
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = targetW;
  out.height = targetH;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const scale = Math.min((targetW - 4) / src.width, (targetH - 4) / src.height);
  const dw = Math.round(src.width * scale);
  const dh = Math.round(src.height * scale);
  ctx.drawImage(src, Math.round((targetW - dw) / 2), targetH - dh, dw, dh);
  return out;
}

function makeMaleBackIdle(backLeftStep: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = backLeftStep.width;
  out.height = backLeftStep.height;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(backLeftStep, 0, 0);
  const bootStartY = Math.floor(backLeftStep.height * 0.8);
  const legMidX = Math.floor(backLeftStep.width * 0.54);
  ctx.clearRect(legMidX, bootStartY, backLeftStep.width - legMidX, backLeftStep.height - bootStartY);
  // Mirror the planted left boot cleanly onto the right foot
  const leftBootW = Math.floor(backLeftStep.width * 0.22);
  const leftBootX = Math.floor(backLeftStep.width * 0.32);
  ctx.save();
  ctx.translate(legMidX + leftBootW, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(
    backLeftStep,
    leftBootX,
    bootStartY,
    leftBootW,
    backLeftStep.height - bootStartY,
    0,
    bootStartY,
    leftBootW,
    backLeftStep.height - bootStartY
  );
  ctx.restore();
  return out;
}

function retouchHeroWalkFrame(
  src: HTMLCanvasElement,
  options: { enhanceLighting?: boolean; clearOuterPockets?: boolean } = {}
): HTMLCanvasElement {
  const { enhanceLighting = false, clearOuterPockets = true } = options;
  const w = src.width;
  const h = src.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Clear small enclosed bright-white background gaps outside central outfit torso/hat
  if (clearOuterPockets) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        const inProtectedTorsoOrHat =
          y >= h * 0.08 && y <= h * 0.58 && Math.abs(x - w * 0.5) <= w * 0.22;
        if (inProtectedTorsoOrHat) continue;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        if (r >= 228 && g >= 228 && b >= 228 && maxDiff < 18) {
          data[p + 3] = 0;
        }
      }
    }
  }

  // 3-pass 8-neighbor neutral white/gray JPEG contour defringing
  for (let pass = 0; pass < 3; pass++) {
    const clearList: number[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        const alpha = data[p + 3];
        if (alpha === 0) continue;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        let touchesZero = false;
        let zero4Count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) {
              touchesZero = true;
              if (dx === 0 || dy === 0) zero4Count += 1;
            } else if (data[(ny * w + nx) * 4 + 3] < 32) {
              touchesZero = true;
              if (dx === 0 || dy === 0) zero4Count += 1;
            }
          }
        }
        if (!touchesZero) continue;
        if (
          (r >= 168 && g >= 168 && b >= 168 && maxDiff < 28) ||
          (zero4Count >= 3 && r >= 138 && g >= 138 && b >= 138 && maxDiff < 30)
        ) {
          clearList.push(p);
        } else if (alpha < 190) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum > 140 && maxDiff < 28) {
            clearList.push(p);
          } else {
            data[p + 3] = 255;
          }
        }
      }
    }
    for (const p of clearList) {
      data[p + 3] = 0;
    }
  }

  // Subtle brightness, contrast & vibrance lift for opaque/dark sprite sheets while keeping dark outlines crisp
  if (enhanceLighting) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      if (lum < 54) {
        // Keep dark pixel-art outlines crisp & defined
        r = Math.max(8, Math.round(r * 0.92));
        g = Math.max(8, Math.round(g * 0.92));
        b = Math.max(12, Math.round(b * 0.94));
      } else {
        // Gentle midtone/highlight brightness & contrast lift + subtle vibrance
        const lift = (v: number) => Math.min(255, Math.max(0, Math.round((v - 115) * 1.09 + 126)));
        r = lift(r);
        g = lift(g);
        b = lift(b);
        const avg = (r + g + b) / 3;
        const vib = 1.12;
        r = Math.min(255, Math.max(0, Math.round(avg + (r - avg) * vib)));
        g = Math.min(255, Math.max(0, Math.round(avg + (g - avg) * vib)));
        b = Math.min(255, Math.max(0, Math.round(avg + (b - avg) * vib)));
      }
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return out;
}

function buildDirectionalHeroSet(
  sheet: HTMLImageElement,
  gender: CharacterGender,
  extractOpts: {
    cleanInteriorPockets?: boolean;
    protectColorAdjacent?: boolean;
    enhanceLighting?: boolean;
    clearOuterPockets?: boolean;
    bgThreshold?: number;
    defringePasses?: number;
  } = {}
): DirectionalSpriteSet {
  const {
    cleanInteriorPockets = true,
    protectColorAdjacent = true,
    enhanceLighting = false,
    clearOuterPockets = true,
    bgThreshold = 222,
    defringePasses = 3,
  } = extractOpts;
  const cw = Math.floor(sheet.width / 3);
  const ch = Math.floor(sheet.height / 4);
  const cells: HTMLCanvasElement[][] = [];
  for (let r = 0; r < 4; r++) {
    const row: HTMLCanvasElement[] = [];
    for (let c = 0; c < 3; c++) {
      const rawCell = extractCellWithTransparentBg(sheet, c * cw, r * ch, cw, ch, bgThreshold, {
        defringePasses,
        cleanInteriorPockets,
        protectColorAdjacent,
      });
      row.push(
        retouchHeroWalkFrame(rawCell, {
          enhanceLighting,
          clearOuterPockets,
        })
      );
    }
    cells.push(row);
  }

  const down0 = normalizeSpriteFrame(cells[0][0]);
  const down1 = normalizeSpriteFrame(cells[0][1]);
  const down2 = normalizeSpriteFrame(
    gender === 'female' ? cells[0][2] : flipCanvasX(cells[0][0])
  );

  const rightIdleRaw = cells[2][1];
  const leftIdleRaw = flipCanvasX(rightIdleRaw);

  const left0 = normalizeSpriteFrame(cells[1][0]);
  const left1 = normalizeSpriteFrame(leftIdleRaw);
  const left2 = normalizeSpriteFrame(flipCanvasX(cells[1][2]));

  const right0 = normalizeSpriteFrame(cells[1][2]);
  const right1 = normalizeSpriteFrame(rightIdleRaw);
  const right2 = normalizeSpriteFrame(flipCanvasX(cells[1][0]));

  const up0 = normalizeSpriteFrame(cells[3][0]);
  const up1 = normalizeSpriteFrame(
    gender === 'female' ? cells[3][1] : makeMaleBackIdle(cells[3][0])
  );
  const up2 = normalizeSpriteFrame(cells[3][2]);

  return {
    down: [down0, down1, down2],
    left: [left0, left1, left2],
    right: [right0, right1, right2],
    up: [up0, up1, up2],
  };
}

function createProfessionsMasterNpc(heroCharsImg: HTMLImageElement): HTMLCanvasElement {
  const cw = Math.floor(heroCharsImg.width / 3);
  const ch = heroCharsImg.height;
  // Base off the bearded artisan/shopkeeper sprite (col 2) — never the player hero (col 0)
  const base = retouchHeroWalkFrame(
    extractCellWithTransparentBg(heroCharsImg, cw * 2, 0, cw, ch, 228, {
      defringePasses: 3,
      cleanInteriorPockets: true,
    }),
    { enhanceLighting: false, clearOuterPockets: true }
  );

  const w = base.width;
  const h = base.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(base, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (d[idx + 3] < 25) continue;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const isSkin = r > g + 14 && g >= b && b >= 58 && r >= 150;
      if (isSkin) continue;

      // Recolor brown leather apron -> Emerald/Teal Craftsman Apron (distinct from shopkeeper)
      if (r > b + 12 && r > 62 && g < r * 0.9 && b < 115 && y >= h * 0.28 && y < h * 0.82) {
        d[idx] = clampByte(lum * 0.18 + 10);
        d[idx + 1] = clampByte(lum * 1.12 + 28);
        d[idx + 2] = clampByte(lum * 0.92 + 26);
      } else if (x > w * 0.7 && r > 165 && g > 65 && b < 110 && y >= h * 0.45 && y < h * 0.72) {
        // Cool glowing cyan-steel ingot / tool tip instead of orange ember
        d[idx] = clampByte(lum * 0.65 + 24);
        d[idx + 1] = clampByte(lum * 1.12 + 48);
        d[idx + 2] = clampByte(lum * 1.35 + 68);
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle gold craftsman emblem on chest apron
  const cx = Math.round(w * 0.5);
  const chestY = Math.round(h * 0.45);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 3, chestY - 2, 6, 5);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(cx - 2, chestY - 1, 4, 3);

  return out;
}

function paintNurseJoySantaOutfit(base: HTMLCanvasElement): HTMLCanvasElement {
  const bw = base.width;
  const bh = base.height;
  const rawCtx = base.getContext('2d')!;
  const rawData = rawCtx.getImageData(0, 0, bw, bh).data;

  let minX = bw;
  let maxX = 0;
  let minY = bh;
  let maxY = 0;
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      if (rawData[(y * bw + x) * 4 + 3] > 30) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxY <= minY) return base;

  const spriteH = maxY - minY + 1;
  const spriteW = maxX - minX + 1;
  const padTop = Math.max(8, Math.round(spriteH * 0.14));
  const out = document.createElement('canvas');
  out.width = bw;
  out.height = bh + padTop;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(base, 0, padTop);

  const imgData = ctx.getImageData(0, 0, out.width, out.height);
  const d = imgData.data;
  const topY = minY + padTop;
  const botY = maxY + padTop;
  const centerX = Math.round((minX + maxX) * 0.5);

  // 1) Transform Nurse Joy's dress/uniform & cap into festive crimson Santa attire while keeping hair, face & outlines intact
  for (let y = 0; y < out.height; y++) {
    const relY = (y - topY) / Math.max(1, spriteH);
    for (let x = 0; x < out.width; x++) {
      const idx = (y * out.width + x) * 4;
      if (d[idx + 3] < 25) continue;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Preserve dark linework & shadows
      if (lum < 62) continue;

      const isFaceRegion =
        relY >= 0.17 &&
        relY <= 0.43 &&
        Math.abs(x - centerX) <= spriteW * 0.26;
      const isSkin =
        r > g + 8 && g >= b - 4 && r >= 165 && b >= 95 && Math.abs(x - centerX) <= spriteW * 0.34;
      const isPinkHair =
        relY < 0.44 &&
        r >= 160 &&
        b >= 120 &&
        r > g + 16 &&
        b > g + 4;

      if (isFaceRegion || isSkin || isPinkHair) continue;

      // Nurse cap -> rich red Santa hat base
      if (relY >= -0.02 && relY <= 0.22 && Math.abs(x - centerX) <= spriteW * 0.28) {
        const shade = Math.max(0.55, Math.min(1.15, lum / 205));
        d[idx] = clampByte(218 * shade);
        d[idx + 1] = clampByte(32 * shade);
        d[idx + 2] = clampByte(38 * shade);
        continue;
      }

      // Dress/apron & shoes -> crimson Santa coat & boots
      if (relY >= 0.41 && relY <= 0.87) {
        const shade = Math.max(0.45, Math.min(1.18, lum / 205));
        d[idx] = clampByte(224 * shade);
        d[idx + 1] = clampByte(28 * shade);
        d[idx + 2] = clampByte(36 * shade);
      } else if (relY > 0.87) {
        // Dark winter boots with warm trim
        const shade = Math.max(0.4, Math.min(1.0, lum / 190));
        d[idx] = clampByte(48 * shade);
        d[idx + 1] = clampByte(26 * shade);
        d[idx + 2] = clampByte(28 * shade);
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // 2) Fluffy white fur collar, center coat trim, skirt hem, and black/gold Santa belt
  const collarY = Math.round(topY + spriteH * 0.43);
  const beltY = Math.round(topY + spriteH * 0.61);
  const hemY = Math.round(topY + spriteH * 0.79);
  const furW = Math.max(10, Math.round(spriteW * 0.36));
  const hemW = Math.max(14, Math.round(spriteW * 0.56));

  ctx.save();
  // Collar fur
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(centerX - furW * 0.5, collarY, furW, Math.max(3, Math.round(spriteH * 0.055)), 2);
  ctx.fill();
  ctx.stroke();

  // Vertical fur strip down front coat
  const stripW = Math.max(3, Math.round(spriteW * 0.11));
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(centerX - Math.floor(stripW / 2), collarY + 2, stripW, hemY - collarY);

  // Black leather belt & bright gold buckle
  const beltW = Math.max(12, Math.round(spriteW * 0.42));
  const beltH = Math.max(3, Math.round(spriteH * 0.05));
  ctx.fillStyle = '#18181b';
  ctx.fillRect(centerX - Math.floor(beltW / 2), beltY, beltW, beltH);
  const buckleW = Math.max(5, Math.round(spriteW * 0.16));
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(centerX - Math.floor(buckleW / 2), beltY - 1, buckleW, beltH + 2);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(centerX - Math.max(1, Math.floor(buckleW * 0.25)), beltY, Math.max(2, Math.floor(buckleW * 0.5)), beltH);

  // Fluffy white skirt hem
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(centerX - Math.floor(hemW / 2), hemY, hemW, Math.max(4, Math.round(spriteH * 0.065)), 2.5);
  ctx.fill();
  ctx.stroke();

  // 3) Crisp red-and-white Santa Hat seated cleanly atop Nurse Joy's head
  const hatBaseY = Math.round(topY + spriteH * 0.17);
  const hatHalfW = Math.max(11, Math.round(spriteW * 0.34));
  const hatPeakY = Math.max(2, Math.round(topY - padTop * 0.65));
  const tipX = Math.min(out.width - 5, Math.round(centerX + hatHalfW * 0.92));
  const tipY = Math.round(hatPeakY + spriteH * 0.08);

  // Hat dark outline + bright crimson cone + shadow fold
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#450a0a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(centerX - hatHalfW * 0.9, hatBaseY);
  ctx.quadraticCurveTo(centerX - hatHalfW * 0.35, hatPeakY, centerX + hatHalfW * 0.15, hatPeakY);
  ctx.quadraticCurveTo(tipX - 2, hatPeakY + 1, tipX, tipY);
  ctx.quadraticCurveTo(centerX + hatHalfW * 0.72, hatBaseY - 2, centerX + hatHalfW * 0.9, hatBaseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle darker crimson crease under droop
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.moveTo(centerX + hatHalfW * 0.15, hatPeakY + 3);
  ctx.quadraticCurveTo(tipX - 3, tipY - 1, tipX - 2, tipY + 2);
  ctx.quadraticCurveTo(centerX + hatHalfW * 0.62, hatBaseY - 2, centerX + hatHalfW * 0.4, hatBaseY - 2);
  ctx.closePath();
  ctx.fill();

  // Fluffy white Santa hat fur brim across crown
  const brimH = Math.max(5, Math.round(spriteH * 0.075));
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(centerX - hatHalfW, hatBaseY - Math.round(brimH * 0.45), hatHalfW * 2, brimH, 3.5);
  ctx.fill();
  ctx.stroke();

  // White fluffy pom-pom
  const pomR = Math.max(3, Math.round(spriteW * 0.085));
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(tipX, tipY + 1, pomR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  void botY;
  return out;
}

interface FrameAnatomy {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  headTopY: number;
  headMinX: number;
  headMaxX: number;
  headCenterX: number;
  torsoCenterX: number;
  shoulderY: number;
  waistY: number;
}

function measureFrameAnatomy(canvas: HTMLCanvasElement): FrameAnatomy {
  const w = canvas.width;
  const h = canvas.height;
  const data = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 35) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxY <= minY) {
    return {
      minX: 20,
      maxX: 64,
      minY: 14,
      maxY: 103,
      headTopY: 14,
      headMinX: 30,
      headMaxX: 54,
      headCenterX: 42,
      torsoCenterX: 42,
      shoulderY: 44,
      waistY: 68,
    };
  }

  const spriteH = maxY - minY + 1;
  let headMinX = w;
  let headMaxX = 0;
  let headTopY = maxY;
  const headLimitY = Math.min(h - 1, Math.round(minY + spriteH * 0.34));
  let headSumX = 0;
  let headCount = 0;

  for (let y = minY; y <= headLimitY; y++) {
    for (let x = 22; x <= 62; x++) {
      if (data[(y * w + x) * 4 + 3] > 50) {
        if (y < headTopY) headTopY = y;
        if (x < headMinX) headMinX = x;
        if (x > headMaxX) headMaxX = x;
        headSumX += x;
        headCount += 1;
      }
    }
  }

  const shoulderY = Math.round(minY + spriteH * 0.38);
  const waistY = Math.round(minY + spriteH * 0.64);
  let torsoSumX = 0;
  let torsoCount = 0;
  for (let y = shoulderY; y <= waistY; y++) {
    for (let x = 22; x <= 62; x++) {
      if (data[(y * w + x) * 4 + 3] > 50) {
        torsoSumX += x;
        torsoCount += 1;
      }
    }
  }

  const headCenterX = headCount > 0 ? Math.round(headSumX / headCount) : Math.round(w / 2);
  const torsoCenterX = torsoCount > 0 ? Math.round(torsoSumX / torsoCount) : headCenterX;

  return {
    minX,
    maxX,
    minY,
    maxY,
    headTopY,
    headMinX: headMinX < headMaxX ? headMinX : headCenterX - 11,
    headMaxX: headMinX < headMaxX ? headMaxX : headCenterX + 11,
    headCenterX,
    torsoCenterX,
    shoulderY,
    waistY,
  };
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function paintTailoredOutfitFrame(
  src: HTMLCanvasElement,
  outfit: TrainerOutfitId,
  gender: CharacterGender,
  facing: 'down' | 'left' | 'right' | 'up'
): HTMLCanvasElement {
  if (outfit === 'classic') return src;

  const w = src.width;
  const h = src.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0);

  const anat = measureFrameAnatomy(src);
  const spriteH = Math.max(20, anat.maxY - anat.minY + 1);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Pixel classification masks for clean silhouette-locked embroidery/trims
  const cloakMask = new Uint8Array(w * h);
  const tunicMask = new Uint8Array(w * h);
  const bootMask = new Uint8Array(w * h);

  // Step 1: Recolor clothing & staff per pixel while preserving skin, eyes & hair
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cellIdx = y * w + x;
      const idx = cellIdx * 4;
      const a = d[idx + 3];
      if (a < 25) continue;

      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxCh = Math.max(r, g, b);
      const minCh = Math.min(r, g, b);
      const sat = maxCh - minCh;

      const isSkin =
        r > g + 14 &&
        g >= b &&
        b >= 58 &&
        r >= 150 &&
        !(r > 205 && g > 195 && b > 190);
      if (isSkin) continue;

      const isEyeOrFaceWhite =
        y < anat.minY + spriteH * 0.36 && r > 185 && g > 185 && b > 185 && sat < 24;
      if (isEyeOrFaceWhite) continue;

      const isOuterWeapon =
        Math.abs(x - anat.torsoCenterX) > 15 && y < anat.minY + spriteH * 0.72;
      if (isOuterWeapon && (r >= b || sat < 35)) {
        if (outfit === 'royal') {
          if (y < anat.minY + spriteH * 0.28 && r > 130) {
            d[idx] = clampByte(lum * 1.45 + 75);
            d[idx + 1] = clampByte(lum * 0.22);
            d[idx + 2] = clampByte(lum * 0.3 + 12);
          } else {
            d[idx] = clampByte(lum * 1.3 + 48);
            d[idx + 1] = clampByte(lum * 1.05 + 28);
            d[idx + 2] = clampByte(lum * 0.22);
          }
        } else if (outfit === 'tuxedo') {
          if (y < anat.minY + spriteH * 0.28 && lum > 110) {
            d[idx] = clampByte(lum * 1.15 + 35);
            d[idx + 1] = clampByte(lum * 1.15 + 35);
            d[idx + 2] = clampByte(lum * 1.2 + 42);
          } else {
            d[idx] = clampByte(lum * 0.35 + 10);
            d[idx + 1] = clampByte(lum * 0.36 + 12);
            d[idx + 2] = clampByte(lum * 0.42 + 16);
          }
        } else if (outfit === 'knight') {
          if (y < anat.minY + spriteH * 0.28) {
            d[idx] = clampByte(lum * 1.04 + 56);
            d[idx + 1] = clampByte(lum * 1.1 + 62);
            d[idx + 2] = clampByte(lum * 1.2 + 74);
          } else {
            d[idx] = clampByte(lum * 0.96 + 44);
            d[idx + 1] = clampByte(lum * 1.02 + 50);
            d[idx + 2] = clampByte(lum * 1.14 + 62);
          }
        }
        continue;
      }

      const inEyeBox =
        facing !== 'up' &&
        y < anat.minY + spriteH * 0.225 &&
        Math.abs(x - anat.headCenterX) <= 8;
      const isBlueCloak =
        !inEyeBox &&
        y >= anat.minY + spriteH * 0.18 &&
        ((b > r + 10 && b > g + 4) ||
          (b >= r + 5 && b >= g + 2 && lum < 130 && r < 115));
      const isBrownTunic =
        r > b + 12 &&
        r > 65 &&
        g < r * 0.9 &&
        b < 110 &&
        y >= anat.minY + spriteH * 0.34;
      const isDarkTrousers =
        lum < 85 && sat < 24 && y >= anat.minY + spriteH * 0.56;
      const isFootZone = y >= anat.minY + spriteH * 0.73;

      if (isBlueCloak) {
        cloakMask[cellIdx] = 1;
        if (outfit === 'royal') {
          d[idx] = clampByte(lum * 1.48 + 56);
          d[idx + 1] = clampByte(lum * 0.2 + 6);
          d[idx + 2] = clampByte(lum * 0.3 + 18);
        } else if (outfit === 'tuxedo') {
          d[idx] = clampByte(lum * 0.28 + 10);
          d[idx + 1] = clampByte(lum * 0.3 + 12);
          d[idx + 2] = clampByte(lum * 0.36 + 16);
        } else if (outfit === 'knight') {
          d[idx] = clampByte(lum * 1.38 + 44);
          d[idx + 1] = clampByte(lum * 0.24 + 8);
          d[idx + 2] = clampByte(lum * 0.24 + 8);
        }
      } else if (isBrownTunic) {
        if (isFootZone) {
          bootMask[cellIdx] = 1;
        } else {
          tunicMask[cellIdx] = 1;
        }
        if (outfit === 'royal') {
          d[idx] = clampByte(lum * 0.24 + 14);
          d[idx + 1] = clampByte(lum * 0.48 + 26);
          d[idx + 2] = clampByte(lum * 1.3 + 52);
        } else if (outfit === 'tuxedo') {
          d[idx] = clampByte(lum * 0.24 + 10);
          d[idx + 1] = clampByte(lum * 0.26 + 11);
          d[idx + 2] = clampByte(lum * 0.32 + 15);
        } else if (outfit === 'knight') {
          d[idx] = clampByte(lum * 0.96 + 44);
          d[idx + 1] = clampByte(lum * 1.02 + 50);
          d[idx + 2] = clampByte(lum * 1.14 + 62);
        }
      } else if (isDarkTrousers) {
        if (outfit === 'royal') {
          d[idx] = clampByte(lum * 0.72 + 10);
          d[idx + 1] = clampByte(lum * 0.78 + 12);
          d[idx + 2] = clampByte(lum * 1.15 + 26);
        } else if (outfit === 'tuxedo') {
          d[idx] = clampByte(lum * 0.45 + 6);
          d[idx + 1] = clampByte(lum * 0.46 + 7);
          d[idx + 2] = clampByte(lum * 0.52 + 10);
        } else if (outfit === 'knight') {
          d[idx] = clampByte(lum * 1.05 + 28);
          d[idx + 1] = clampByte(lum * 1.08 + 32);
          d[idx + 2] = clampByte(lum * 1.18 + 40);
        }
      }
    }
  }

  // Step 1b: Catch residual shaded dark-navy / blue-grey cape collar tips touching already recolored cloak pixels
  const collarTopY = Math.max(0, Math.floor(anat.minY + spriteH * 0.17));
  const collarBotY = Math.min(h - 1, Math.ceil(anat.minY + spriteH * 0.46));
  const extraCloak: number[] = [];
  for (let y = collarTopY; y <= collarBotY; y++) {
    for (let x = 1; x < w - 1; x++) {
      const cellIdx = y * w + x;
      if (cloakMask[cellIdx]) continue;
      const idx = cellIdx * 4;
      if (d[idx + 3] < 25) continue;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const isSkin =
        r > g + 14 &&
        g >= b &&
        b >= 58 &&
        r >= 150 &&
        !(r > 205 && g > 195 && b > 190);
      if (isSkin) continue;
      const inEyeBox =
        facing !== 'up' &&
        y < anat.minY + spriteH * 0.225 &&
        Math.abs(x - anat.headCenterX) <= 8;
      if (inEyeBox) continue;

      if (b > r + 2 && b >= g && lum < 145) {
        let touchesCloak = false;
        for (let dy = -2; dy <= 2 && !touchesCloak; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= h) continue;
          for (let dx = -2; dx <= 2; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= w) continue;
            if (cloakMask[ny * w + nx]) {
              touchesCloak = true;
              break;
            }
          }
        }
        if (touchesCloak) extraCloak.push(cellIdx);
      }
    }
  }
  for (const cellIdx of extraCloak) {
    const idx = cellIdx * 4;
    const lum = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
    cloakMask[cellIdx] = 1;
    if (outfit === 'royal') {
      d[idx] = clampByte(lum * 1.48 + 56);
      d[idx + 1] = clampByte(lum * 0.2 + 6);
      d[idx + 2] = clampByte(lum * 0.3 + 18);
    } else if (outfit === 'tuxedo') {
      d[idx] = clampByte(lum * 0.28 + 10);
      d[idx + 1] = clampByte(lum * 0.3 + 12);
      d[idx + 2] = clampByte(lum * 0.36 + 16);
    } else if (outfit === 'knight') {
      d[idx] = clampByte(lum * 1.38 + 44);
      d[idx + 1] = clampByte(lum * 0.24 + 8);
      d[idx + 2] = clampByte(lum * 0.24 + 8);
    }
  }

  void cloakMask;
  void tunicMask;
  void bootMask;

  ctx.putImageData(imgData, 0, 0);

  // Step 2: Sculpted pixel-art Royal Crown & Queen Tiara headgear
  const isSide = facing === 'left' || facing === 'right';
  const dirShift = facing === 'left' ? -2 : facing === 'right' ? 2 : 0;

  const hcx = anat.headCenterX + (isSide ? Math.sign(dirShift) : 0);
  const hy = Math.max(10, anat.headTopY + 1);

  const px = (rx: number, ry: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
  };

  if (outfit === 'royal') {
    const outline = '#3b1606';
    const goldShadow = '#b45309';
    const goldMid = '#f59e0b';
    const goldBright = '#fde047';
    const goldTip = '#fef9c3';
    const velvetDark = '#7f1d1d';
    const velvetBright = '#dc2626';

    if (gender === 'male') {
      const halfW = isSide ? 6 : 8;
      const baseLeft = hcx - halfW;
      const crownW = halfW * 2;
      const baseY = hy - 1;

      // Dark pixel outline silhouette
      px(baseLeft - 1, baseY - 4, crownW + 2, 5, outline);
      px(baseLeft, baseY - 6, crownW, 3, outline);
      // 3 visible prongs in side view, 5-point contoured silhouette in front/back view
      px(baseLeft - 1, baseY - 9, 4, 5, outline);
      px(hcx + halfW - 3, baseY - 9, 4, 5, outline);
      px(hcx - 2, baseY - 11, 4, 7, outline);
      if (!isSide) {
        px(hcx - 5, baseY - 9, 3, 4, outline);
        px(hcx + 2, baseY - 9, 3, 4, outline);
      }

      // Royal crimson velvet interior cap peeking behind golden spires
      px(baseLeft + 2, baseY - 7, crownW - 4, 3, velvetDark);
      px(baseLeft + 3, baseY - 6, crownW - 6, 2, velvetBright);

      // Sculpted metallic gold base band (beveled rim + warm underside shadow)
      px(baseLeft, baseY - 4, crownW, 4, goldMid);
      px(baseLeft, baseY - 1, crownW, 1, goldShadow);
      px(baseLeft + 1, baseY - 4, crownW - 2, 1, goldBright);

      // Sculpted prongs & pearl-gold finials
      px(baseLeft, baseY - 8, 2, 4, goldMid);
      px(baseLeft, baseY - 8, 1, 2, goldTip);

      px(hcx + halfW - 2, baseY - 8, 2, 4, goldMid);
      px(hcx + halfW - 2, baseY - 8, 1, 2, goldTip);

      if (!isSide) {
        px(hcx - 4, baseY - 8, 2, 4, goldBright);
        px(hcx + 2, baseY - 8, 2, 4, goldBright);
      }

      // Tall regal centerpiece fleur-de-lis crest
      px(hcx - 1, baseY - 10, 2, 6, goldMid);
      px(hcx - 1, baseY - 10, 1, 3, goldTip);
      px(hcx, baseY - 9, 1, 3, goldBright);

      // Faceted Ruby Center Gem + Sapphire / Emerald Side Jewels
      px(hcx - 1, baseY - 3, 2, 2, '#dc2626');
      px(hcx - 1, baseY - 3, 1, 1, '#fecaca');
      px(baseLeft + 2, baseY - 3, 2, 2, '#0284c7');
      px(baseLeft + 2, baseY - 3, 1, 1, '#bae6fd');
      px(hcx + halfW - 4, baseY - 3, 2, 2, '#059669');
      px(hcx + halfW - 4, baseY - 3, 1, 1, '#a7f3d0');
    } else {
      const halfW = isSide ? 5 : 7;
      const baseLeft = hcx - halfW;
      const crownW = halfW * 2;
      const baseY = hy - 1;

      // Delicate arched tiara pixel outline
      px(baseLeft - 1, baseY - 3, crownW + 2, 4, outline);
      px(baseLeft + 1, baseY - 6, crownW - 2, 4, outline);
      px(hcx - 2, baseY - 9, 4, 6, outline);

      // Filigree gold band & curved side crests
      px(baseLeft, baseY - 3, crownW, 3, goldMid);
      px(baseLeft, baseY - 1, crownW, 1, goldShadow);
      px(baseLeft + 2, baseY - 5, crownW - 4, 2, goldBright);

      // Center spire + pearl tips
      px(hcx - 1, baseY - 8, 2, 5, goldBright);
      px(hcx - 1, baseY - 8, 1, 2, goldTip);
      px(baseLeft + 2, baseY - 6, 1, 1, goldTip);
      px(hcx + halfW - 3, baseY - 6, 1, 1, goldTip);

      // Rose-crystal centerpiece + aqua pearl flanks
      px(hcx - 1, baseY - 3, 2, 2, '#ec4899');
      px(hcx - 1, baseY - 3, 1, 1, '#fbcfe8');
      px(baseLeft + 2, baseY - 2, 1, 1, '#38bdf8');
      px(hcx + halfW - 3, baseY - 2, 1, 1, '#38bdf8');
    }
  }

  return out;
}

function buildOutfitHeroSet(
  baseSet: DirectionalSpriteSet,
  outfit: TrainerOutfitId,
  gender: CharacterGender
): DirectionalSpriteSet {
  if (outfit === 'classic') return baseSet;
  const paintFn = (frame: HTMLCanvasElement, f: 'down' | 'left' | 'right' | 'up') =>
    paintTailoredOutfitFrame(frame, outfit, gender, f);
  return {
    down: [
      paintFn(baseSet.down[0], 'down'),
      paintFn(baseSet.down[1], 'down'),
      paintFn(baseSet.down[2], 'down'),
    ],
    left: [
      paintFn(baseSet.left[0], 'left'),
      paintFn(baseSet.left[1], 'left'),
      paintFn(baseSet.left[2], 'left'),
    ],
    right: [
      paintFn(baseSet.right[0], 'right'),
      paintFn(baseSet.right[1], 'right'),
      paintFn(baseSet.right[2], 'right'),
    ],
    up: [
      paintFn(baseSet.up[0], 'up'),
      paintFn(baseSet.up[1], 'up'),
      paintFn(baseSet.up[2], 'up'),
    ],
  };
}

function trimCanvasBounds(src: HTMLCanvasElement, alphaThreshold = 12): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const data = src.getContext('2d')!.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return src;
  const outW = maxX - minX + 1;
  const outH = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, minX, minY, outW, outH, 0, 0, outW, outH);
  return out;
}

function stripHeldStaffWithInfo(src: HTMLCanvasElement): {
  canvas: HTMLCanvasElement;
  staffSide: 'left' | 'right' | null;
} {
  const w = src.width;
  const h = src.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const anat = measureFrameAnatomy(src);
  const bodyCoreLeft = Math.min(anat.headMinX - 2, anat.torsoCenterX - 13);
  const bodyCoreRight = Math.max(anat.headMaxX + 2, anat.torsoCenterX + 13);

  // Identify thin isolated horizontal runs outside the head/torso core that form vertical rods (held staff/baton)
  const candidate = new Uint8Array(w * h);
  const colSupport = new Int16Array(w);

  for (let y = 4; y < h - 4; y++) {
    let x = 0;
    while (x < w) {
      while (x < w && d[(y * w + x) * 4 + 3] <= 24) x++;
      if (x >= w) break;
      const segStart = x;
      while (x < w && d[(y * w + x) * 4 + 3] > 24) x++;
      const segEnd = x - 1;
      const segW = segEnd - segStart + 1;
      const outsideCore = segEnd < bodyCoreLeft || segStart > bodyCoreRight;
      if (outsideCore && segW <= 10) {
        for (let sx = segStart; sx <= segEnd; sx++) {
          candidate[y * w + sx] = 1;
          colSupport[sx] += 1;
        }
      }
    }
  }

  // Only erase pixels in columns belonging to a continuous vertical rod (>= 11 rows)
  const erased = new Uint8Array(w * h);
  let leftErased = 0;
  let rightErased = 0;
  for (let y = 4; y < h - 4; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (!candidate[idx]) continue;
      let maxNeighborCol = colSupport[x];
      if (x > 0) maxNeighborCol = Math.max(maxNeighborCol, colSupport[x - 1]);
      if (x + 1 < w) maxNeighborCol = Math.max(maxNeighborCol, colSupport[x + 1]);
      if (maxNeighborCol >= 11) {
        d[idx * 4 + 3] = 0;
        erased[idx] = 1;
        if (x < anat.torsoCenterX) leftErased += 1;
        else rightErased += 1;
      }
    }
  }

  // Clean small protruding rod tips at hand-grip rows (above/below erased vertical shaft)
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 8; y < h - 8; y++) {
      for (let x = 2; x < w - 2; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (d[p + 3] <= 24) continue;
        const outsideCore = x < bodyCoreLeft - 1 || x > bodyCoreRight + 1;
        if (!outsideCore) continue;
        // Count how many vertical rod pixels were erased in this x +/- 1 column
        const hasVerticalRodAxis =
          erased[(y - 4) * w + x] ||
          erased[(y - 6) * w + x] ||
          erased[(y + 4) * w + x] ||
          erased[(y + 6) * w + x];
        if (!hasVerticalRodAxis) continue;
        // Preserve rounded glove/hand skin or red/black sleeve pixels; remove stick wood/gold/outline overhang
        const r = d[p];
        const g = d[p + 1];
        const b = d[p + 2];
        const isSkinGlove = r > g + 14 && g >= b && b >= 58 && r >= 155;
        if (!isSkinGlove && (y < anat.waistY - 12 || y > anat.waistY + 4)) {
          d[p + 3] = 0;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const staffSide: 'left' | 'right' | null =
    leftErased === 0 && rightErased === 0
      ? null
      : rightErased >= leftErased
        ? 'right'
        : 'left';
  return { canvas: out, staffSide };
}

function stripHeldStaffFromFrame(src: HTMLCanvasElement): HTMLCanvasElement {
  return stripHeldStaffWithInfo(src).canvas;
}

function stripHeldStaffFromSet(set: DirectionalSpriteSet): DirectionalSpriteSet {
  return {
    down: [
      stripHeldStaffFromFrame(set.down[0]),
      stripHeldStaffFromFrame(set.down[1]),
      stripHeldStaffFromFrame(set.down[2]),
    ],
    left: [
      stripHeldStaffFromFrame(set.left[0]),
      stripHeldStaffFromFrame(set.left[1]),
      stripHeldStaffFromFrame(set.left[2]),
    ],
    right: [
      stripHeldStaffFromFrame(set.right[0]),
      stripHeldStaffFromFrame(set.right[1]),
      stripHeldStaffFromFrame(set.right[2]),
    ],
    up: [
      stripHeldStaffFromFrame(set.up[0]),
      stripHeldStaffFromFrame(set.up[1]),
      stripHeldStaffFromFrame(set.up[2]),
    ],
  };
}

function stripAkatsukiStaffAndRelaxHand(
  src: HTMLCanvasElement,
  facing: 'down' | 'left' | 'right' | 'up'
): HTMLCanvasElement {
  const { canvas: stripped, staffSide } = stripHeldStaffWithInfo(src);
  const w = stripped.width;
  const h = stripped.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(stripped, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const anat = measureFrameAnatomy(stripped);

  if (facing === 'down' || facing === 'up') {
    const symAxisX = Math.round((anat.headCenterX + anat.torsoCenterX) * 0.5);
    const armYStart = Math.max(0, Math.round(anat.shoulderY - 2));
    const armYEnd = Math.min(h - 1, Math.round(anat.waistY + 3));

    // Determine which side held the staff (fallback to wider arm spread in shoulder..waist band)
    let activeStaffSide = staffSide;
    if (!activeStaffSide) {
      let leftSpan = 0;
      let rightSpan = 0;
      for (let y = armYStart; y <= armYEnd; y++) {
        for (let x = 0; x < w; x++) {
          if (d[(y * w + x) * 4 + 3] > 30) {
            if (x < symAxisX) leftSpan = Math.max(leftSpan, symAxisX - x);
            else rightSpan = Math.max(rightSpan, x - symAxisX);
          }
        }
      }
      activeStaffSide = rightSpan >= leftSpan ? 'right' : 'left';
    }

    // Snapshot original pixels before mirroring the relaxed hanging arm onto the staff side
    const snap = new Uint8ClampedArray(d);
    const dir = activeStaffSide === 'right' ? 1 : -1;

    // 1. Clear the raised/gripping outer arm & fist on the staff side (dx >= 10 from axis)
    for (let y = armYStart; y <= armYEnd; y++) {
      for (let dx = 10; dx <= 28; dx++) {
        const tx = symAxisX + dir * dx;
        if (tx < 0 || tx >= w) continue;
        const p = (y * w + tx) * 4;
        if (d[p + 3] === 0) continue;
        // Preserve lower skirt red-cloud embroidery close to the torso hem
        const isLowerRedCloud =
          y >= anat.waistY - 1 && dx <= 11 && d[p] > 105 && d[p] > d[p + 1] + 24 && d[p] > d[p + 2] + 24;
        if (!isLowerRedCloud) {
          d[p + 3] = 0;
        }
      }
    }

    // 2. Mirror the relaxed arm + hanging hand from the non-staff side onto the staff side
    for (let y = armYStart; y <= armYEnd; y++) {
      for (let dx = 10; dx <= 24; dx++) {
        const tx = symAxisX + dir * dx;
        const sx = symAxisX - dir * dx;
        if (tx < 0 || tx >= w || sx < 0 || sx >= w) continue;
        const sp = (y * w + sx) * 4;
        const tp = (y * w + tx) * 4;
        if (snap[sp + 3] <= 24) continue;
        // Don't overwrite preserved lower skirt cloud
        if (d[tp + 3] > 24 && y >= anat.waistY - 1 && dx <= 11) continue;
        const r = snap[sp];
        const g = snap[sp + 1];
        const b = snap[sp + 2];
        const isRedCloud = r > 105 && r > g + 26 && r > b + 26;
        if (isRedCloud) {
          d[tp] = 32;
          d[tp + 1] = 34;
          d[tp + 2] = 44;
          d[tp + 3] = 255;
        } else {
          d[tp] = r;
          d[tp + 1] = g;
          d[tp + 2] = b;
          d[tp + 3] = snap[sp + 3];
        }
      }
    }

    // 3. Bridge any 1px vertical seam at dx = 9..11 so sleeve attaches seamlessly to cloak
    for (let y = armYStart + 1; y < armYEnd; y++) {
      for (let dx = 9; dx <= 11; dx++) {
        const tx = symAxisX + dir * dx;
        if (tx <= 1 || tx >= w - 2) continue;
        const tp = (y * w + tx) * 4;
        if (d[tp + 3] > 24) continue;
        const leftOpaque = d[(y * w + (tx - 1)) * 4 + 3] > 40;
        const rightOpaque = d[(y * w + (tx + 1)) * 4 + 3] > 40;
        if (leftOpaque && rightOpaque) {
          d[tp] = 26;
          d[tp + 1] = 28;
          d[tp + 2] = 36;
          d[tp + 3] = 255;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return out;
  }

  // Side frames ('left' | 'right'): trim the forward-protruding staff-holding arm/fist past the coat front line
  const collarY0 = Math.max(0, Math.round(anat.shoulderY - 4));
  const collarY1 = Math.max(collarY0, Math.round(anat.shoulderY + 1));
  const skirtY0 = Math.min(h - 1, Math.round(anat.waistY + 3));
  const skirtY1 = Math.min(h - 1, Math.round(anat.waistY + 11));

  let collarX = facing === 'right' ? anat.torsoCenterX + 8 : anat.torsoCenterX - 8;
  let skirtX = facing === 'right' ? anat.torsoCenterX + 10 : anat.torsoCenterX - 10;

  if (facing === 'right') {
    let foundCollar = 0;
    for (let y = collarY0; y <= collarY1; y++) {
      for (let x = anat.torsoCenterX; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 40 && x > foundCollar) foundCollar = x;
      }
    }
    if (foundCollar > anat.torsoCenterX) {
      collarX = Math.min(foundCollar, anat.torsoCenterX + 10);
    }

    let foundSkirt = 0;
    for (let y = skirtY0; y <= skirtY1; y++) {
      for (let x = anat.torsoCenterX; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 40 && x > foundSkirt) foundSkirt = x;
      }
    }
    if (foundSkirt > anat.torsoCenterX) {
      skirtX = Math.min(foundSkirt, anat.torsoCenterX + 12);
    }
  } else {
    let foundCollar = w;
    for (let y = collarY0; y <= collarY1; y++) {
      for (let x = anat.torsoCenterX; x >= 0; x--) {
        if (d[(y * w + x) * 4 + 3] > 40 && x < foundCollar) foundCollar = x;
      }
    }
    if (foundCollar < anat.torsoCenterX) {
      collarX = Math.max(foundCollar, anat.torsoCenterX - 10);
    }

    let foundSkirt = w;
    for (let y = skirtY0; y <= skirtY1; y++) {
      for (let x = anat.torsoCenterX; x >= 0; x--) {
        if (d[(y * w + x) * 4 + 3] > 40 && x < foundSkirt) foundSkirt = x;
      }
    }
    if (foundSkirt < anat.torsoCenterX) {
      skirtX = Math.max(foundSkirt, anat.torsoCenterX - 12);
    }
  }

  const cutTopY = Math.max(0, Math.round(anat.shoulderY));
  const cutBotY = Math.min(h - 1, Math.round(anat.waistY + 2));
  const spanY = Math.max(1, skirtY0 - cutTopY);

  for (let y = cutTopY; y <= cutBotY; y++) {
    const t = Math.max(0, Math.min(1, (y - cutTopY) / spanY));
    const lineX = Math.round(collarX + (skirtX - collarX) * t);
    let trimmedAny = false;

    if (facing === 'right') {
      const boundX = lineX + 1;
      for (let x = boundX + 1; x < w; x++) {
        const p = (y * w + x) * 4;
        if (d[p + 3] > 0) {
          d[p + 3] = 0;
          trimmedAny = true;
        }
      }
      if (trimmedAny && boundX >= 0 && boundX < w) {
        const ep = (y * w + boundX) * 4;
        if (d[ep + 3] > 24) {
          d[ep] = 20;
          d[ep + 1] = 22;
          d[ep + 2] = 28;
          d[ep + 3] = 255;
        }
      }
    } else {
      const boundX = lineX - 1;
      for (let x = boundX - 1; x >= 0; x--) {
        const p = (y * w + x) * 4;
        if (d[p + 3] > 0) {
          d[p + 3] = 0;
          trimmedAny = true;
        }
      }
      if (trimmedAny && boundX >= 0 && boundX < w) {
        const ep = (y * w + boundX) * 4;
        if (d[ep + 3] > 24) {
          d[ep] = 20;
          d[ep + 1] = 22;
          d[ep + 2] = 28;
          d[ep + 3] = 255;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return out;
}

function stripAkatsukiStaffAndRelaxHandSet(set: DirectionalSpriteSet): DirectionalSpriteSet {
  return {
    down: [
      stripAkatsukiStaffAndRelaxHand(set.down[0], 'down'),
      stripAkatsukiStaffAndRelaxHand(set.down[1], 'down'),
      stripAkatsukiStaffAndRelaxHand(set.down[2], 'down'),
    ],
    left: [
      stripAkatsukiStaffAndRelaxHand(set.left[0], 'left'),
      stripAkatsukiStaffAndRelaxHand(set.left[1], 'left'),
      stripAkatsukiStaffAndRelaxHand(set.left[2], 'left'),
    ],
    right: [
      stripAkatsukiStaffAndRelaxHand(set.right[0], 'right'),
      stripAkatsukiStaffAndRelaxHand(set.right[1], 'right'),
      stripAkatsukiStaffAndRelaxHand(set.right[2], 'right'),
    ],
    up: [
      stripAkatsukiStaffAndRelaxHand(set.up[0], 'up'),
      stripAkatsukiStaffAndRelaxHand(set.up[1], 'up'),
      stripAkatsukiStaffAndRelaxHand(set.up[2], 'up'),
    ],
  };
}

function relaxFemaleUnarmedHandFrame(
  src: HTMLCanvasElement,
  facing: 'down' | 'left' | 'right' | 'up',
  options: { fixDownUp?: boolean } = {}
): HTMLCanvasElement {
  const { fixDownUp = false } = options;
  const w = src.width;
  const h = src.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const anat = measureFrameAnatomy(src);

  if (facing === 'down' || facing === 'up') {
    if (!fixDownUp) return src;
    const symAxisX = Math.round((anat.headCenterX + anat.torsoCenterX) * 0.5);
    const armYStart = Math.max(0, Math.round(anat.shoulderY + 1));
    const armYEnd = Math.min(h - 1, Math.round(anat.waistY + 2));

    let leftSpan = 0;
    let rightSpan = 0;
    for (let y = armYStart; y <= armYEnd; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 30) {
          if (x < symAxisX) leftSpan = Math.max(leftSpan, symAxisX - x);
          else rightSpan = Math.max(rightSpan, x - symAxisX);
        }
      }
    }
    // Only fix if one arm protrudes markedly farther outward (holding invisible staff)
    if (Math.abs(rightSpan - leftSpan) < 2) {
      return src;
    }

    const raisedSide: 'left' | 'right' = rightSpan > leftSpan ? 'right' : 'left';
    const dir = raisedSide === 'right' ? 1 : -1;
    const snap = new Uint8ClampedArray(d);

    // 1. Clear the protruding raised arm/hand outside torso core (dx >= 11)
    for (let y = armYStart; y <= armYEnd; y++) {
      for (let dx = 11; dx <= 28; dx++) {
        const tx = symAxisX + dir * dx;
        if (tx < 0 || tx >= w) continue;
        const p = (y * w + tx) * 4;
        if (d[p + 3] > 0) {
          d[p + 3] = 0;
        }
      }
    }

    // 2. Mirror the relaxed hanging arm from the non-raised side onto the raised side
    for (let y = armYStart; y <= armYEnd; y++) {
      for (let dx = 11; dx <= 25; dx++) {
        const tx = symAxisX + dir * dx;
        const sx = symAxisX - dir * dx;
        if (tx < 0 || tx >= w || sx < 0 || sx >= w) continue;
        const sp = (y * w + sx) * 4;
        const tp = (y * w + tx) * 4;
        if (snap[sp + 3] <= 24) continue;
        d[tp] = snap[sp];
        d[tp + 1] = snap[sp + 1];
        d[tp + 2] = snap[sp + 2];
        d[tp + 3] = snap[sp + 3];
      }
    }

    // 3. Gently bridge any 1px vertical seam at dx = 10..11 using adjacent sleeve/arm pixel
    for (let y = armYStart + 1; y < armYEnd; y++) {
      for (let dx = 10; dx <= 11; dx++) {
        const tx = symAxisX + dir * dx;
        if (tx <= 1 || tx >= w - 2) continue;
        const tp = (y * w + tx) * 4;
        if (d[tp + 3] > 24) continue;
        const innerP = (y * w + (tx - dir)) * 4;
        const outerP = (y * w + (tx + dir)) * 4;
        if (d[innerP + 3] > 40 && d[outerP + 3] > 40) {
          d[tp] = Math.round((d[innerP] + d[outerP]) * 0.5);
          d[tp + 1] = Math.round((d[innerP + 1] + d[outerP + 1]) * 0.5);
          d[tp + 2] = Math.round((d[innerP + 2] + d[outerP + 2]) * 0.5);
          d[tp + 3] = 255;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return out;
  }

  // Side frames ('left' | 'right'): trim ONLY forward-protruding raised empty hand past chest front line
  const dir = facing === 'right' ? 1 : -1;
  const collarY0 = Math.max(0, Math.round(anat.shoulderY - 3));
  const collarY1 = Math.max(collarY0, Math.round(anat.shoulderY));
  const hipY0 = Math.min(h - 1, Math.round(anat.waistY + 2));
  const hipY1 = Math.min(h - 1, Math.round(anat.waistY + 6));

  const sampleFrontLine = (y0: number, y1: number, minOff: number, maxOff: number, fallbackOff: number): number => {
    const vals: number[] = [];
    for (let y = y0; y <= y1; y++) {
      let edge: number | null = null;
      if (facing === 'right') {
        for (let x = Math.min(w - 1, anat.torsoCenterX + maxOff + 2); x >= anat.torsoCenterX; x--) {
          if (d[(y * w + x) * 4 + 3] > 40) {
            edge = x;
            break;
          }
        }
      } else {
        for (let x = Math.max(0, anat.torsoCenterX - maxOff - 2); x <= anat.torsoCenterX; x++) {
          if (d[(y * w + x) * 4 + 3] > 40) {
            edge = x;
            break;
          }
        }
      }
      if (edge !== null) {
        const clamped =
          facing === 'right'
            ? Math.max(anat.torsoCenterX + minOff, Math.min(anat.torsoCenterX + maxOff, edge))
            : Math.min(anat.torsoCenterX - minOff, Math.max(anat.torsoCenterX - maxOff, edge));
        vals.push(clamped);
      }
    }
    if (vals.length === 0) return anat.torsoCenterX + dir * fallbackOff;
    vals.sort((a, b) => a - b);
    return vals[Math.floor(vals.length / 2)];
  };

  const collarX = sampleFrontLine(collarY0, collarY1, 5, 10, 8);
  const hipX = sampleFrontLine(hipY0, hipY1, 6, 11, 9);

  const cutTopY = Math.max(0, Math.round(anat.shoulderY + 1));
  const cutBotY = Math.min(h - 1, Math.round(anat.waistY + 2));
  const spanY = Math.max(1, cutBotY - cutTopY);

  // Guard: skip already-clean side idle frames that do not jut horizontally forward past chest line
  let maxProtrusion = 0;
  for (let y = cutTopY; y <= cutBotY; y++) {
    const t = Math.max(0, Math.min(1, (y - cutTopY) / spanY));
    const lineX = Math.round(collarX + (hipX - collarX) * t);
    if (facing === 'right') {
      for (let x = lineX + 2; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 40) {
          maxProtrusion = Math.max(maxProtrusion, x - lineX);
        }
      }
    } else {
      for (let x = lineX - 2; x >= 0; x--) {
        if (d[(y * w + x) * 4 + 3] > 40) {
          maxProtrusion = Math.max(maxProtrusion, lineX - x);
        }
      }
    }
  }
  if (maxProtrusion < 3) {
    return src;
  }

  for (let y = cutTopY; y <= cutBotY; y++) {
    const t = Math.max(0, Math.min(1, (y - cutTopY) / spanY));
    const lineX = Math.round(collarX + (hipX - collarX) * t);
    const boundX = lineX + dir;
    let trimmedCount = 0;

    if (facing === 'right') {
      for (let x = boundX + 1; x < w; x++) {
        const p = (y * w + x) * 4;
        if (d[p + 3] > 0) {
          d[p + 3] = 0;
          trimmedCount++;
        }
      }
    } else {
      for (let x = boundX - 1; x >= 0; x--) {
        const p = (y * w + x) * 4;
        if (d[p + 3] > 0) {
          d[p + 3] = 0;
          trimmedCount++;
        }
      }
    }

    if (trimmedCount >= 2 && boundX >= 0 && boundX < w) {
      const ep = (y * w + boundX) * 4;
      if (d[ep + 3] > 24) {
        d[ep] = Math.max(14, Math.round(d[ep] * 0.28));
        d[ep + 1] = Math.max(16, Math.round(d[ep + 1] * 0.28));
        d[ep + 2] = Math.max(22, Math.round(d[ep + 2] * 0.3));
        d[ep + 3] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return out;
}

function relaxFemaleUnarmedHandsSet(
  set: DirectionalSpriteSet,
  options: { fixDownUp?: boolean } = {}
): DirectionalSpriteSet {
  return {
    down: [
      relaxFemaleUnarmedHandFrame(set.down[0], 'down', options),
      relaxFemaleUnarmedHandFrame(set.down[1], 'down', options),
      relaxFemaleUnarmedHandFrame(set.down[2], 'down', options),
    ],
    left: [
      relaxFemaleUnarmedHandFrame(set.left[0], 'left', options),
      relaxFemaleUnarmedHandFrame(set.left[1], 'left', options),
      relaxFemaleUnarmedHandFrame(set.left[2], 'left', options),
    ],
    right: [
      relaxFemaleUnarmedHandFrame(set.right[0], 'right', options),
      relaxFemaleUnarmedHandFrame(set.right[1], 'right', options),
      relaxFemaleUnarmedHandFrame(set.right[2], 'right', options),
    ],
    up: [
      relaxFemaleUnarmedHandFrame(set.up[0], 'up', options),
      relaxFemaleUnarmedHandFrame(set.up[1], 'up', options),
      relaxFemaleUnarmedHandFrame(set.up[2], 'up', options),
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* Animated Gen-5 Pokémon GIF Frame Cache (via WebCodecs ImageDecoder)        */
/* -------------------------------------------------------------------------- */
export interface SpriteOpaqueBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  w: number;
  h: number;
}

interface DecodedGif {
  frames: HTMLCanvasElement[];
  cumTimesMs: number[];
  totalMs: number;
  opaqueBounds: SpriteOpaqueBounds;
}

const gifCache = new Map<string, DecodedGif | 'loading' | 'failed'>();
const staticImgCache = new Map<string, HTMLImageElement>();
const staticSharpCanvasCache = new Map<string, { canvas: HTMLCanvasElement; bounds: SpriteOpaqueBounds }>();

/**
 * Eliminates blurry semi-transparent halos, reinforces Gen-5 pixel-art ink outlines
 * (deepening faint contours and adding subtle dark-colored edge definition on pale rims),
 * and adds crisp interior vibrance so sprites look razor-sharp over any biome terrain.
 */
function refinePokemonFrameCrisp(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  if (w < 2 || h < 2) return;

  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    return;
  }
  const d = imgData.data;
  const totalPx = w * h;
  const alphaMask = new Uint8Array(totalPx);

  // Pass 1: Hard crisp alpha cutoff to eliminate muddy anti-aliased fringe pixels
  for (let p = 0; p < totalPx; p++) {
    const off = p * 4;
    const a = d[off + 3];
    if (a < 108) {
      d[off] = 0;
      d[off + 1] = 0;
      d[off + 2] = 0;
      d[off + 3] = 0;
      alphaMask[p] = 0;
    } else {
      d[off + 3] = 255;
      alphaMask[p] = 1;
    }
  }

  // Pass 2: Pronounce outer silhouette ink outlines + crisp interior micro-contrast
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const p = row + x;
      if (alphaMask[p] === 0) continue;

      const off = p * 4;
      const r = d[off];
      const g = d[off + 1];
      const b = d[off + 2];

      const touchesEmpty =
        x === 0 ||
        x === w - 1 ||
        y === 0 ||
        y === h - 1 ||
        alphaMask[p - 1] === 0 ||
        alphaMask[p + 1] === 0 ||
        alphaMask[p - w] === 0 ||
        alphaMask[p + w] === 0;

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      if (touchesEmpty) {
        // Pronounce contour ink lines cleanly without crushing into flat harsh black
        if (lum < 95) {
          d[off] = Math.max(6, Math.round(r * 0.64));
          d[off + 1] = Math.max(6, Math.round(g * 0.64));
          d[off + 2] = Math.max(10, Math.round(b * 0.68));
        } else if (lum > 175) {
          // Pale/icy/white wingtips or ears: give natural dark-tinted ink edge so they never wash into snow
          d[off] = Math.max(14, Math.round(r * 0.54));
          d[off + 1] = Math.max(14, Math.round(g * 0.54));
          d[off + 2] = Math.max(18, Math.round(b * 0.58));
        } else {
          d[off] = Math.max(10, Math.round(r * 0.68));
          d[off + 1] = Math.max(10, Math.round(g * 0.68));
          d[off + 2] = Math.max(14, Math.round(b * 0.72));
        }
      } else {
        // Interior pixel: deepen internal ink linework slightly & boost clarity
        if (lum < 68) {
          d[off] = Math.max(5, Math.round(r * 0.8));
          d[off + 1] = Math.max(5, Math.round(g * 0.8));
          d[off + 2] = Math.max(8, Math.round(b * 0.82));
        } else {
          // Gentle clarity & saturation polish
          const avg = (r + g + b) / 3;
          const satGain = 1.07;
          const conGain = 1.05;
          const sr = avg + (r - avg) * satGain;
          const sg = avg + (g - avg) * satGain;
          const sb = avg + (b - avg) * satGain;
          d[off] = Math.min(255, Math.max(0, Math.round(128 + (sr - 128) * conGain)));
          d[off + 1] = Math.min(255, Math.max(0, Math.round(128 + (sg - 128) * conGain)));
          d[off + 2] = Math.min(255, Math.max(0, Math.round(128 + (sb - 128) * conGain)));
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

function measureCanvasOpaqueBounds(frames: HTMLCanvasElement[]): SpriteOpaqueBounds {
  const first = frames[0];
  if (!first) return { minX: 0, minY: 0, maxX: 1, maxY: 1, w: 1, h: 1 };
  let minX = first.width;
  let minY = first.height;
  let maxX = 0;
  let maxY = 0;

  try {
    // Sample up to 6 evenly spaced frames so animated extensions (wings/tails/feet) are included
    const step = Math.max(1, Math.floor(frames.length / 6));
    for (let f = 0; f < frames.length; f += step) {
      const c = frames[f];
      const ctx = c.getContext('2d');
      if (!ctx) continue;
      const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
      for (let y = 0; y < height; y++) {
        const rowOff = y * width * 4;
        for (let x = 0; x < width; x++) {
          if (data[rowOff + x * 4 + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    }
  } catch {
    return {
      minX: 0,
      minY: 0,
      maxX: first.width,
      maxY: first.height,
      w: first.width,
      h: first.height,
    };
  }

  if (maxX < minX || maxY < minY) {
    return {
      minX: 0,
      minY: 0,
      maxX: first.width,
      maxY: first.height,
      w: first.width,
      h: first.height,
    };
  }
  return {
    minX,
    minY,
    maxX: maxX + 1,
    maxY: maxY + 1,
    w: maxX - minX + 1,
    h: maxY - minY + 1,
  };
}

async function decodeGifFrames(url: string): Promise<DecodedGif> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buffer = await res.arrayBuffer();

  // Prefer native ImageDecoder for crisp multi-frame GIF extraction
  type ImageDecoderCtor = new (init: {
    data: BufferSource;
    type: string;
  }) => {
    tracks: { ready: Promise<void>; selectedTrack: { frameCount: number } | null };
    decode: (opts: { frameIndex: number }) => Promise<{
      image: {
        displayWidth: number;
        displayHeight: number;
        duration?: number | null;
        close: () => void;
      } & CanvasImageSource;
    }>;
    close: () => void;
  };

  const Decoder = (window as unknown as { ImageDecoder?: ImageDecoderCtor }).ImageDecoder;
  if (!Decoder) {
    throw new Error('ImageDecoder unavailable');
  }

  const decoder = new Decoder({ data: buffer, type: 'image/gif' });
  await decoder.tracks.ready;
  const count = decoder.tracks.selectedTrack?.frameCount ?? 1;

  const frames: HTMLCanvasElement[] = [];
  const cumTimesMs: number[] = [];
  let runningMs = 0;

  for (let i = 0; i < count; i++) {
    const result = await decoder.decode({ frameIndex: i });
    const img = result.image;
    const c = document.createElement('canvas');
    c.width = img.displayWidth;
    c.height = img.displayHeight;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0);
    refinePokemonFrameCrisp(c);
    const durMs = Math.max(40, Math.round((img.duration ?? 80000) / 1000));
    runningMs += durMs;
    frames.push(c);
    cumTimesMs.push(runningMs);
    img.close();
  }
  decoder.close();

  const opaqueBounds = measureCanvasOpaqueBounds(frames);
  return { frames, cumTimesMs, totalMs: Math.max(100, runningMs), opaqueBounds };
}

/**
 * Returns the active animated Gen-5 Black/White frame (sharpened and outline-pronounced)
 * along with tight opaque content bounds for accurate shadow/ring/articulation alignment.
 */
export function getPokemonSpriteFrameWithBounds(
  slug: string,
  isShiny: boolean,
  nowMs: number
): { frame: HTMLCanvasElement | HTMLImageElement; bounds: SpriteOpaqueBounds } | null {
  const key = `${slug}:${isShiny ? 's' : 'n'}`;
  const cached = gifCache.get(key);

  if (cached && cached !== 'loading' && cached !== 'failed') {
    const t = nowMs % cached.totalMs;
    let frame = cached.frames[0];
    for (let i = 0; i < cached.cumTimesMs.length; i++) {
      if (t < cached.cumTimesMs[i]) {
        frame = cached.frames[i];
        break;
      }
    }
    return { frame, bounds: cached.opaqueBounds };
  }

  if (!cached) {
    gifCache.set(key, 'loading');
    decodeGifFrames(getPokemonAnimUrl(slug, isShiny))
      .then((decoded) => {
        gifCache.set(key, decoded);
      })
      .catch(() => {
        gifCache.set(key, 'failed');
      });
  }

  // Fallback path: sharpen static image onto an offscreen crisp canvas once loaded
  const staticKey = `${slug}_${isShiny ? 's' : 'n'}`;
  const existingSharp = staticSharpCanvasCache.get(staticKey);
  if (existingSharp) {
    return { frame: existingSharp.canvas, bounds: existingSharp.bounds };
  }
  const existingStatic = staticImgCache.get(staticKey);
  if (existingStatic && existingStatic.complete && existingStatic.naturalWidth > 0) {
    try {
      const c = document.createElement('canvas');
      c.width = existingStatic.naturalWidth;
      c.height = existingStatic.naturalHeight;
      const cCtx = c.getContext('2d', { willReadFrequently: true });
      if (cCtx) {
        cCtx.imageSmoothingEnabled = false;
        cCtx.drawImage(existingStatic, 0, 0);
        refinePokemonFrameCrisp(c);
        const bounds = measureCanvasOpaqueBounds([c]);
        staticSharpCanvasCache.set(staticKey, { canvas: c, bounds });
        return { frame: c, bounds };
      }
    } catch {
      // ignore fallback canvas error
    }
    return {
      frame: existingStatic,
      bounds: {
        minX: 0,
        minY: 0,
        maxX: existingStatic.naturalWidth,
        maxY: existingStatic.naturalHeight,
        w: existingStatic.naturalWidth,
        h: existingStatic.naturalHeight,
      },
    };
  }
  if (!existingStatic) {
    const img = new Image();
    img.src = getPokemonAnimUrl(slug, isShiny);
    staticImgCache.set(staticKey, img);
  }
  return null;
}

export function getPokemonCanvasSprite(
  slug: string,
  isShiny: boolean,
  nowMs: number
): HTMLCanvasElement | HTMLImageElement | null {
  return getPokemonSpriteFrameWithBounds(slug, isShiny, nowMs)?.frame ?? null;
}

export interface DirectionalSpriteSet {
  down: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
  left: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
  right: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
  up: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
}

export interface LoadedGameAssets {
  groundGrass: HTMLImageElement;
  roads: Record<string, HTMLImageElement>;
  bridges: HTMLImageElement;
  stoneVBridge: HTMLCanvasElement;
  assetsSource: HTMLImageElement;
  waters: Record<'water1' | 'water8' | 'water14', HTMLImageElement>;
  trees: Record<string, HTMLCanvasElement>;
  sanctuary: HTMLCanvasElement;
  buildings: Record<'house_wood' | 'house_brick' | 'house_cottage' | 'church', HTMLCanvasElement>;
  props: Record<
    | 'stall'
    | 'well'
    | 'signpost'
    | 'campfire'
    | 'chest'
    | 'barrels'
    | 'pier_lantern'
    | 'christmas_sleigh',
    HTMLCanvasElement
  >;
  stamps: Record<BiomeStampKind, HTMLCanvasElement>;
  groundTiles: {
    meadow: HTMLCanvasElement;
    volcanic: HTMLCanvasElement;
    ice: HTMLCanvasElement;
    autumn: HTMLCanvasElement;
  };
  items: Record<BallKind | 'potion' | 'super_potion', HTMLCanvasElement>;
  itemUrls: Record<BallKind | 'potion' | 'super_potion', string>;
  stoneUrls: Record<EvoStoneId, string>;
  heldUrls: Record<HeldItemId, string>;
  berryUrls: Record<BerryId, string>;
  skillIconUrls: Record<ElementType, string>;
  tmIconUrls: Record<string, string>;
  moveIconUrls: Record<string, string>;
  candyUrls: Record<ElementType, string>;
  santaCandyUrls: Record<SantaCandyKind, string>;
  tmRarityUrls: Record<TmRarity, string>;
  boostUrls: Record<BoostKind, string>;
  reviveUrls: Record<ReviveKind, string>;
  statusHealUrls: Record<StatusHealKind, string>;
  masterKeyUrl: string;
  guildLogos: Record<string, string>;
  arenaStageUrl: string;
  arenaComicVsUrl: string;
  vipTierUrls: Record<VipTierId, string>;
  rankMedalUrls: Record<1 | 2 | 3, string>;
  clanEmblemCanvases: Record<ClanEmblemId, HTMLCanvasElement>;
  clanEmblemUrls: Record<ClanEmblemId, string>;
  goldCoinUrl: string;
  bossEventIconUrl: string;
  hudBannerUrls: Record<HeroBannerId, string>;
  hudMenuIconUrls: Record<
    | 'wardrobe'
    | 'settings'
    | 'pokedex'
    | 'atlas'
    | 'wiki'
    | 'zoom_out'
    | 'zoom_in'
    | 'hunt_target'
    | 'heal_shield',
    string
  >;
  seasonIconUrls: Record<SeasonId, string>;
  weatherIconUrls: Record<WeatherId, string>;
  essenceUrls: Record<ElementType, string>;
  materialUrls: Record<ProfessionMaterialId, string>;
  professionIconUrls: Record<'guild' | ProfessionId, string>;
  dockIconUrls: Record<
    | 'pokemon'
    | 'bag'
    | 'mail'
    | 'shop'
    | 'hunt'
    | 'city'
    | 'compete'
    | 'calendar'
    | 'pass'
    | 'sub_sheet'
    | 'sub_team'
    | 'sub_heal'
    | 'sub_village'
    | 'sub_profession'
    | 'sub_market'
    | 'sub_clan'
    | 'sub_guild'
    | 'sub_ranking'
    | 'sub_league'
    | 'sub_arena'
    | 'sub_vip'
    | 'sub_friends'
    | 'sub_missions'
    | 'sub_fusion'
    | 'sub_vote'
    | 'league_hud',
    string
  >;
  characters: {
    hero: HTMLCanvasElement;
    healer: HTMLCanvasElement;
    shopkeeper: HTMLCanvasElement;
    professions: HTMLCanvasElement;
    santaClaus: HTMLCanvasElement;
  };
  welcomeBetaBgUrl: string;
  heroSprites: Record<CharacterGender, DirectionalSpriteSet>;
  heroPortraitUrls: Record<CharacterGender, string>;
  heroOutfitSprites: Record<TrainerOutfitId, Record<CharacterGender, DirectionalSpriteSet>>;
  heroOutfitPortraits: Record<TrainerOutfitId, Record<CharacterGender, string>>;
  propUrls: Record<string, string>;
  vfxBank: {
    fireBurst: HTMLCanvasElement[];
    fireTongue: HTMLCanvasElement[];
    rockBoulder: HTMLCanvasElement[];
    rockDust: HTMLCanvasElement[];
    leafRing: HTMLCanvasElement[];
    earthMud: HTMLCanvasElement[];
    darkClaw: HTMLCanvasElement[];
    goldClaw: HTMLCanvasElement[];
    waterBubble: HTMLCanvasElement[];
    waterWave: HTMLCanvasElement[];
    leafBlade: HTMLCanvasElement[];
    poisonDart: HTMLCanvasElement[];
    poisonBurst: HTMLCanvasElement[];
    darkSlash: HTMLCanvasElement[];
    shadowOrb: HTMLCanvasElement[];
    ghostFlame: HTMLCanvasElement[];
    phantomEyes: HTMLCanvasElement[];
    darkSmoke: HTMLCanvasElement[];
    crossPoison: HTMLCanvasElement[];
    poisonGas: HTMLCanvasElement[];
    gastroAcid: HTMLCanvasElement[];
    lightningBolt: HTMLCanvasElement[];
    iceCrystal: HTMLCanvasElement[];
    holySwordMoon: HTMLCanvasElement[];
    hoenn: HTMLCanvasElement[];
  };
}

export function resolveSkillIconUrl(
  assets: LoadedGameAssets,
  skillId: string | undefined,
  element: ElementType
): string {
  if (skillId) {
    if (assets.tmIconUrls?.[skillId]) return assets.tmIconUrls[skillId];
    if (assets.moveIconUrls?.[skillId]) return assets.moveIconUrls[skillId];
  }
  return assets.skillIconUrls[element];
}

function extractCircularDarkBgEmblem(
  source: HTMLImageElement,
  targetSize = 96,
  pad = 4
): HTMLCanvasElement {
  const sw = source.width;
  const sh = source.height;
  const raw = document.createElement('canvas');
  raw.width = sw;
  raw.height = sh;
  const rctx = raw.getContext('2d')!;
  rctx.drawImage(source, 0, 0);

  const imgData = rctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;
  const visited = new Uint8Array(sw * sh);
  const queue = new Int32Array(sw * sh);
  let head = 0;
  let tail = 0;

  const isDarkBg = (idx: number) => {
    const p = idx * 4;
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    return r < 46 && g < 56 && b < 80;
  };

  const push = (px: number, py: number) => {
    if (px < 0 || px >= sw || py < 0 || py >= sh) return;
    const p = py * sw + px;
    if (visited[p]) return;
    if (isDarkBg(p)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < sw; x++) {
    push(x, 0);
    push(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    push(0, y);
    push(sw - 1, y);
  }
  while (head < tail) {
    const cur = queue[head++];
    d[cur * 4 + 3] = 0;
    const cx = cur % sw;
    const cy = (cur / sw) | 0;
    push(cx + 1, cy);
    push(cx - 1, cy);
    push(cx, cy + 1);
    push(cx, cy - 1);
  }
  rctx.putImageData(imgData, 0, 0);
  return normalizeSquareIconCanvas(raw, targetSize, pad);
}

async function createLegendaryTmBadgeIcon(
  baseDataUrl: string,
  element: ElementType
): Promise<string> {
  const img = await loadImageElement(baseDataUrl);
  const size = 96;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const elColor = ELEMENT_COLORS[element]?.hex ?? '#fbbf24';
  const grad = ctx.createRadialGradient(48, 48, 8, 48, 48, 48);
  grad.addColorStop(0, elColor);
  grad.addColorStop(1, '#090d16');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(2, 2, size - 4, size - 4, 18);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(7, 7, size - 14, size - 14, 14);
  ctx.clip();
  ctx.drawImage(img, 5, 5, size - 10, size - 10);
  ctx.restore();

  // Ornate golden legendary frame + corner rivets + glint star
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(3, 3, size - 6, size - 6, 16);
  ctx.stroke();

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(7, 7, size - 14, size - 14, 13);
  ctx.stroke();

  const corners = [
    [10, 10],
    [size - 10, 10],
    [10, size - 10],
    [size - 10, size - 10],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top-right golden star badge
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? 11 : 4.2;
    const px = size - 15 + Math.cos(a) * r;
    const py = 15 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  return c.toDataURL('image/png');
}

function createEssenceCrystalUrl(element: ElementType): string {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const hex = ELEMENT_COLORS[element]?.hex ?? '#38bdf8';

  const glow = ctx.createRadialGradient(32, 34, 4, 32, 34, 28);
  glow.addColorStop(0, hex);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);

  // Vial neck & cork
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 2;
  ctx.fillRect(26, 8, 12, 7);
  ctx.strokeRect(26, 8, 12, 7);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(24, 15, 16, 6);
  ctx.strokeRect(24, 15, 16, 6);

  // Crystal flask body
  ctx.beginPath();
  ctx.moveTo(25, 21);
  ctx.lineTo(39, 21);
  ctx.lineTo(48, 36);
  ctx.lineTo(42, 54);
  ctx.lineTo(22, 54);
  ctx.lineTo(16, 36);
  ctx.closePath();
  ctx.fillStyle = hex;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#0f172a';
  ctx.stroke();

  // Inner gleam
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.moveTo(25, 25);
  ctx.lineTo(30, 25);
  ctx.lineTo(25, 48);
  ctx.lineTo(21, 36);
  ctx.closePath();
  ctx.fill();

  return c.toDataURL('image/png');
}

function createSeasonIconUrl(season: SeasonId): string {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;

  if (season === 'spring') {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#831843';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(32, 32, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (season === 'summer') {
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(32 + Math.cos(a) * 17, 32 + Math.sin(a) * 17);
      ctx.lineTo(32 + Math.cos(a) * 26, 32 + Math.sin(a) * 26);
      ctx.stroke();
    }
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(32, 32, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (season === 'autumn') {
    ctx.fillStyle = '#ea580c';
    ctx.strokeStyle = '#431407';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(32, 10);
    ctx.lineTo(42, 24);
    ctx.lineTo(54, 22);
    ctx.lineTo(46, 36);
    ctx.lineTo(52, 46);
    ctx.lineTo(35, 44);
    ctx.lineTo(32, 56);
    ctx.lineTo(29, 44);
    ctx.lineTo(12, 46);
    ctx.lineTo(18, 36);
    ctx.lineTo(10, 22);
    ctx.lineTo(22, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(32, 32);
      ctx.lineTo(32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(32, 32, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  return c.toDataURL('image/png');
}

function createWeatherIconUrl(weather: WeatherId): string {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;

  const drawCloud = (fill: string, stroke: string) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(24, 30, 11, Math.PI * 0.6, Math.PI * 1.9);
    ctx.arc(36, 25, 13, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(46, 32, 9, Math.PI * 1.4, Math.PI * 0.5);
    ctx.lineTo(22, 41);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  if (weather === 'sunny') {
    return createSeasonIconUrl('summer');
  } else if (weather === 'rain') {
    drawCloud('#94a3b8', '#0f172a');
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    [22, 32, 42].forEach((rx) => {
      ctx.beginPath();
      ctx.moveTo(rx, 45);
      ctx.lineTo(rx - 4, 55);
      ctx.stroke();
    });
  } else if (weather === 'storm') {
    drawCloud('#475569', '#090d16');
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(35, 36);
    ctx.lineTo(26, 48);
    ctx.lineTo(33, 48);
    ctx.lineTo(29, 58);
    ctx.lineTo(42, 43);
    ctx.lineTo(35, 43);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (weather === 'snow') {
    drawCloud('#e2e8f0', '#334155');
    ctx.fillStyle = '#7dd3fc';
    [22, 33, 44].forEach((sx, i) => {
      ctx.beginPath();
      ctx.arc(sx, i === 1 ? 52 : 48, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (weather === 'wind') {
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    [24, 34, 44].forEach((wy, idx) => {
      ctx.beginPath();
      ctx.moveTo(12, wy);
      ctx.lineTo(idx === 1 ? 50 : 42, wy);
      ctx.stroke();
    });
  } else {
    // clear sky star + crescent
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(32, 32, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(38, 28, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  return c.toDataURL('image/png');
}

function createSantaCandyIconUrl(kind: SantaCandyKind): string {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d')!;

  const drawRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // 1. Marco Navideño (outer dark outline + festive candy-stripe rim + pine-crimson interior)
  drawRoundRect(3, 3, 90, 90, 18);
  ctx.fillStyle = '#090d16';
  ctx.fill();

  drawRoundRect(6, 6, 84, 84, 15);
  const frameGrad = ctx.createLinearGradient(6, 6, 90, 90);
  frameGrad.addColorStop(0, '#dc2626');
  frameGrad.addColorStop(0.5, '#15803d');
  frameGrad.addColorStop(1, '#b91c1c');
  ctx.fillStyle = frameGrad;
  ctx.fill();

  // Candy-cane diagonal stripes along the Christmas frame
  ctx.save();
  drawRoundRect(6, 6, 84, 84, 15);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.lineWidth = 6;
  for (let s = -96; s < 192; s += 18) {
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.lineTo(s + 96, 96);
    ctx.stroke();
  }
  ctx.restore();

  // Inner gold trim & dark winter backdrop
  drawRoundRect(12, 12, 72, 72, 11);
  ctx.fillStyle = '#facc15';
  ctx.fill();

  drawRoundRect(14.5, 14.5, 67, 67, 9);
  const bgGrad = ctx.createRadialGradient(48, 48, 6, 48, 48, 46);
  if (kind === 'candy_mint') {
    bgGrad.addColorStop(0, '#134e4a');
    bgGrad.addColorStop(1, '#052e2b');
  } else if (kind === 'candy_star') {
    bgGrad.addColorStop(0, '#422006');
    bgGrad.addColorStop(1, '#1e102f');
  } else {
    bgGrad.addColorStop(0, '#3b0764');
    bgGrad.addColorStop(1, '#082f49');
  }
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Subtle snowy dots inside frame
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  [
    [23, 25, 1.5],
    [72, 27, 1.8],
    [24, 68, 1.6],
    [71, 66, 1.4],
  ].forEach(([sx, sy, sr]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. Christmas Candy Centerpiece
  if (kind === 'candy_mint') {
    // Festive Red-White-Emerald Candy Cane + Red Ribbon Bow
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(39, 71);
    ctx.lineTo(39, 36);
    ctx.bezierCurveTo(39, 21, 61, 20, 62, 34);
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 17;
    ctx.stroke();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 12;
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 11.5;
    ctx.stroke();

    ctx.strokeStyle = '#10b981';
    ctx.lineDashOffset = 3.5;
    ctx.setLineDash([3.5, 10.5]);
    ctx.lineWidth = 11.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Red bow on candy cane shaft
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(39, 49);
    ctx.lineTo(27, 43);
    ctx.lineTo(27, 55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(39, 49);
    ctx.lineTo(51, 43);
    ctx.lineTo(51, 55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(39, 49, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'candy_star') {
    // Golden Christmas Tree-Topper Star Candy with white icing & red ribbon
    ctx.save();
    const traceStar = (cx: number, cy: number, outer: number, inner: number) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    traceStar(48, 49, 25, 11.5);
    ctx.fillStyle = '#090d16';
    ctx.fill();

    traceStar(48, 49, 22.5, 10);
    const starGrad = ctx.createLinearGradient(28, 28, 68, 70);
    starGrad.addColorStop(0, '#fef08a');
    starGrad.addColorStop(0.55, '#facc15');
    starGrad.addColorStop(1, '#ea580c');
    ctx.fillStyle = starGrad;
    ctx.fill();

    traceStar(48, 49, 16, 7);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Red-white festive ribbon wrap at bottom of star
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.6;
    drawRoundRect(41, 61, 14, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    // Christmas Ornament Peppermint Bonbon with Gold Cap & Holly Wrapper Wings
    ctx.save();
    // Wrapper wings left & right
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(29, 50);
    ctx.lineTo(17, 40);
    ctx.lineTo(20, 50);
    ctx.lineTo(17, 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(67, 50);
    ctx.lineTo(79, 40);
    ctx.lineTo(76, 50);
    ctx.lineTo(79, 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold Christmas ornament crown cap
    ctx.fillStyle = '#fbbf24';
    drawRoundRect(41, 24, 14, 8, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(48, 22, 3.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Main ruby ornament candy sphere
    ctx.beginPath();
    ctx.arc(48, 50, 19.5, 0, Math.PI * 2);
    ctx.fillStyle = '#090d16';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(48, 50, 17, 0, Math.PI * 2);
    const orbGrad = ctx.createRadialGradient(42, 43, 3, 48, 50, 18);
    orbGrad.addColorStop(0, '#fda4af');
    orbGrad.addColorStop(0.45, '#e11d48');
    orbGrad.addColorStop(1, '#881337');
    ctx.fillStyle = orbGrad;
    ctx.fill();

    // Snowy festive band across center
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(33, 50);
    ctx.quadraticCurveTo(48, 58, 63, 50);
    ctx.stroke();

    // Gloss dot
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(41, 41, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Holly Leaves & Red Berries on Marco Navideño corners
  const drawHollyCorner = (cx: number, cy: number, flipX: number, flipY: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flipX, flipY);
    // Two emerald holly leaves
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(9, 4, 8.5, 4.2, 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(4, 10, 8.5, 4.2, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Three red Christmas berries
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 1.2;
    [
      [4, 4],
      [9, 6],
      [5, 9],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  };
  drawHollyCorner(11, 11, 1, 1);
  drawHollyCorner(85, 85, -1, -1);

  return c.toDataURL('image/png');
}

let cachedAssetsPromise: Promise<LoadedGameAssets> | null = null;

export function loadAllGameAssets(
  onProgress?: (pct: number) => void
): Promise<LoadedGameAssets> {
  if (cachedAssetsPromise) {
    cachedAssetsPromise.then(() => onProgress?.(100)).catch(() => {});
    return cachedAssetsPromise;
  }

  onProgress?.(4);

  const trackImg = (url: string, state: { done: number; total: number }) =>
    loadImageElement(url).then((img) => {
      state.done += 1;
      const pct = Math.min(92, Math.max(5, Math.round((state.done / state.total) * 92)));
      onProgress?.(pct);
      return img;
    });

  cachedAssetsPromise = (async () => {
    const assetUrls = [
      ASSET_URLS.groundGrass,
      ASSET_URLS.road1Grass,
      ASSET_URLS.road2Grass,
      ASSET_URLS.road3Grass,
      ASSET_URLS.road4Grass,
      ASSET_URLS.road5Grass,
      ASSET_URLS.road1Ground,
      ASSET_URLS.road2Ground,
      ASSET_URLS.road3Ground,
      ASSET_URLS.road4Ground,
      ASSET_URLS.road5Ground,
      ASSET_URLS.bridges,
      ASSET_URLS.assetsSource,
      ASSET_URLS.water1,
      ASSET_URLS.water8,
      ASSET_URLS.water14,
      ASSET_URLS.sanctuaryBuilding,
      ASSET_URLS.townPropsPack,
      ASSET_URLS.heroCharactersPack,
      ASSET_URLS.nurseJoyHealer,
      ASSET_URLS.heroMaleWalkSheet,
      ASSET_URLS.heroFemaleWalkSheet,
      ASSET_URLS.itemsBallsPotionSheet,
      ASSET_URLS.volcanicCavePack,
      ASSET_URLS.iceDungeonPack,
      ASSET_URLS.waterJunglePack,
      ASSET_URLS.biomeGroundTiles,
      ASSET_URLS.biomeBordersDecor,
      ASSET_URLS.evoStonesSheet,
      ASSET_URLS.heldBerriesSheet,
      ASSET_URLS.skillIconsSheetA,
      ASSET_URLS.skillIconsSheetB,
      ASSET_URLS.skillIconsSheetC,
      ASSET_URLS.skillIconsSheetD,
      ASSET_URLS.skillIconsSheetE,
      ASSET_URLS.skillIconsSheetF,
      ASSET_URLS.candyIconsSheetA,
      ASSET_URLS.candyIconsSheetB,
      ASSET_URLS.tmDiscsSheet,
      ASSET_URLS.boostsSheet,
      ASSET_URLS.revive50Icon,
      ASSET_URLS.revive100Icon,
      ASSET_URLS.burnHealIcon,
      ASSET_URLS.antidoteIcon,
      ASSET_URLS.shinyStoneIcon,
      ASSET_URLS.guildLogoKanto,
      ASSET_URLS.guildLogoJohto,
      ASSET_URLS.guildLogoShiny,
      ASSET_URLS.masterKeyIcon,
      ASSET_URLS.outfitAkatsukiMaleSheet,
      ASSET_URLS.outfitAkatsukiFemaleSheet,
      ASSET_URLS.outfitAdventurerMaleSheet,
      ASSET_URLS.outfitAdventurerFemaleSheet,
      ASSET_URLS.outfitPokeAceMaleSheet,
      ASSET_URLS.outfitPokeAceFemaleSheet,
      ASSET_URLS.outfitRangerMaleSheet,
      ASSET_URLS.outfitRangerFemaleSheet,
      ASSET_URLS.outfitAstronautMaleSheet,
      ASSET_URLS.outfitAstronautFemaleSheet,
      ASSET_URLS.outfitPikachuMaleSheet,
      ASSET_URLS.outfitPikachuFemaleSheet,
      ASSET_URLS.superPotion80Icon,
      ASSET_URLS.clanEmblemsSheet,
      ASSET_URLS.dockMainIconsSheet,
      ASSET_URLS.dockSubIconsSheet,
      ASSET_URLS.villageBuildingsSheet,
      ASSET_URLS.vfxFire,
      ASSET_URLS.vfxRock,
      ASSET_URLS.vfxLeafRing,
      ASSET_URLS.vfxEarthMud,
      ASSET_URLS.vfxClawAura,
      ASSET_URLS.vfxBubble,
      ASSET_URLS.vfxWave,
      ASSET_URLS.vfxLeafBlade,
      ASSET_URLS.vfxPoisonJab,
      ASSET_URLS.vfxDarkSlash,
      ASSET_URLS.vfxShadowOrb,
      ASSET_URLS.vfxPhantomEyes,
      ASSET_URLS.vfxDarkSmoke,
      ASSET_URLS.vfxAcidSheet,
      ASSET_URLS.vfxMultiSheet,
      marketDockIconSrc,
      rankMedal1Src,
      rankMedal2Src,
      rankMedal3Src,
      vipBronzeSrc,
      vipGoldSrc,
      vipDiamondSrc,
      vipDockIconSrc,
      friendsDockIconSrc,
      missionsDockIconSrc,
      fusionDockIconSrc,
      leagueHudIconSrc,
      goldCoinSrc,
      bossEventIconSrc,
      hudMenuIconsSheetSrc,
      seasonIconsSheetSrc,
      weatherIconsSheetSrc,
      pirateMaleSheetSrc,
      pirateFemaleSheetSrc,
      sailorMaleSheetSrc,
      sailorFemaleSheetSrc,
      expertBeltSrc,
      professionMaterialsSheetSrc,
      professionIconsSheetSrc,
      voteDockIconSrc,
      hoennTmIconsSrc,
      hoennVfxCleanSrc,
      armadaMaleSheetSrc,
      armadaFemaleSheetSrc,
      doctorMaleSheetSrc,
      doctorFemaleSheetSrc,
      brawlerMaleSheetSrc,
      brawlerFemaleSheetSrc,
      santaClausNpcSrc,
      christmasSleighPropSrc,
      santaMaleSheetSrc,
      santaFemaleSheetSrc,
      welcomeBetaBgSrc,
      ...Object.values(ASSET_URLS.trees),
    ];
    const progressState = { done: 0, total: assetUrls.length };
    const [
      groundGrass,
      road1_grass,
      road2_grass,
      road3_grass,
      road4_grass,
      road5_grass,
      road1_ground,
      road2_ground,
      road3_ground,
      road4_ground,
      road5_ground,
      bridges,
      assetsSource,
      water1,
      water8,
      water14,
      sanctuaryImg,
      townPropsImg,
      heroCharsImg,
      nurseJoyImg,
      maleWalkImg,
      femaleWalkImg,
      itemsSheetImg,
      volcanicPackImg,
      icePackImg,
      waterJunglePackImg,
      groundTilesImg,
      bordersDecorImg,
      evoStonesImg,
      heldBerriesImg,
      skillIconsAImg,
      skillIconsBImg,
      skillIconsCImg,
      skillIconsDImg,
      skillIconsEImg,
      skillIconsFImg,
      candyIconsAImg,
      candyIconsBImg,
      tmDiscsImg,
      boostsImg,
      revive50Img,
      revive100Img,
      burnHealImg,
      antidoteImg,
      shinyStoneImg,
      guildKantoImg,
      guildJohtoImg,
      guildShinyImg,
      masterKeyImg,
      akatsukiMaleWalkImg,
      akatsukiFemaleWalkImg,
      adventurerMaleWalkImg,
      adventurerFemaleWalkImg,
      pokeAceMaleWalkImg,
      pokeAceFemaleWalkImg,
      rangerMaleWalkImg,
      rangerFemaleWalkImg,
      astronautMaleWalkImg,
      astronautFemaleWalkImg,
      pikachuMaleWalkImg,
      pikachuFemaleWalkImg,
      superPotionImg,
      clanEmblemsImg,
      dockMainIconsImg,
      dockSubIconsImg,
      villageBuildingsImg,
      vfxFireImg,
      vfxRockImg,
      vfxLeafRingImg,
      vfxEarthMudImg,
      vfxClawAuraImg,
      vfxBubbleImg,
      vfxWaveImg,
      vfxLeafBladeImg,
      vfxPoisonJabImg,
      vfxDarkSlashImg,
      vfxShadowOrbImg,
      vfxPhantomEyesImg,
      vfxDarkSmokeImg,
      vfxAcidSheetImg,
      vfxMultiSheetImg,
      marketDockIconImg,
      rankMedal1Img,
      rankMedal2Img,
      rankMedal3Img,
      vipBronzeImg,
      vipGoldImg,
      vipDiamondImg,
      vipDockIconImg,
      friendsDockIconImg,
      missionsDockIconImg,
      fusionDockIconImg,
      leagueHudIconImg,
      goldCoinImg,
      bossEventImg,
      hudMenuIconsSheetImg,
      seasonIconsSheetImg,
      weatherIconsSheetImg,
      pirateMaleWalkImg,
      pirateFemaleWalkImg,
      sailorMaleWalkImg,
      sailorFemaleWalkImg,
      expertBeltImg,
      professionMaterialsSheetImg,
      professionIconsSheetImg,
      voteDockIconImg,
      hoennTmIconsImg,
      hoennVfxCleanImg,
      armadaMaleWalkImg,
      armadaFemaleWalkImg,
      doctorMaleWalkImg,
      doctorFemaleWalkImg,
      brawlerMaleWalkImg,
      brawlerFemaleWalkImg,
      santaClausNpcImg,
      christmasSleighPropImg,
      santaMaleWalkImg,
      santaFemaleWalkImg,
      welcomeBetaBgImg,
      ...treeImgs
    ] = await Promise.all(assetUrls.map((url) => trackImg(url, progressState)));
    if (typeof welcomeBetaBgImg.decode === 'function') {
      welcomeBetaBgImg.decode().catch(() => {});
    }
    onProgress?.(96);

    const buildings = {
      house_wood: trimCanvasBounds(sliceSheetSprite(villageBuildingsImg, 23, 32, 87, 104)),
      house_brick: trimCanvasBounds(sliceSheetSprite(villageBuildingsImg, 136, 38, 104, 74)),
      house_cottage: trimCanvasBounds(sliceSheetSprite(villageBuildingsImg, 250, 46, 109, 75)),
      church: trimCanvasBounds(sliceSheetSprite(villageBuildingsImg, 770, 4, 110, 165)),
    };

    const vfxBank = {
      fireBurst: [
        sliceSheetSprite(vfxFireImg, 52, 3, 139, 132),
        sliceSheetSprite(vfxFireImg, 54, 145, 138, 140),
        sliceSheetSprite(vfxFireImg, 56, 297, 139, 128),
        sliceSheetSprite(vfxFireImg, 55, 616, 153, 135),
        sliceSheetSprite(vfxFireImg, 59, 779, 154, 129),
      ],
      fireTongue: [
        sliceSheetSprite(vfxFireImg, 103, 468, 42, 98),
        sliceSheetSprite(vfxFireImg, 149, 476, 60, 111),
        sliceSheetSprite(vfxFireImg, 97, 1081, 44, 116),
        sliceSheetSprite(vfxFireImg, 164, 1087, 72, 133),
      ],
      rockBoulder: [
        sliceSheetSprite(vfxRockImg, 0, 36, 36, 37),
        sliceSheetSprite(vfxRockImg, 48, 40, 34, 32),
        sliceSheetSprite(vfxRockImg, 100, 42, 33, 31),
        sliceSheetSprite(vfxRockImg, 147, 40, 33, 32),
      ],
      rockDust: [
        sliceSheetSprite(vfxRockImg, 55, 94, 31, 30),
        sliceSheetSprite(vfxRockImg, 97, 97, 26, 25),
        sliceSheetSprite(vfxRockImg, 131, 103, 18, 17),
      ],
      leafRing: [
        sliceSheetSprite(vfxLeafRingImg, 0, 32, 27, 24),
        sliceSheetSprite(vfxLeafRingImg, 40, 29, 23, 30),
        sliceSheetSprite(vfxLeafRingImg, 76, 32, 24, 26),
        sliceSheetSprite(vfxLeafRingImg, 111, 34, 30, 22),
        sliceSheetSprite(vfxLeafRingImg, 149, 33, 26, 26),
        sliceSheetSprite(vfxLeafRingImg, 183, 33, 27, 26),
      ],
      earthMud: [
        sliceSheetSprite(vfxEarthMudImg, 95, 58, 89, 60, true, 32),
        sliceSheetSprite(vfxEarthMudImg, 95, 162, 155, 100, true, 32),
        sliceSheetSprite(vfxEarthMudImg, 95, 288, 161, 116, true, 32),
        sliceSheetSprite(vfxEarthMudImg, 95, 432, 161, 117, true, 32),
        sliceSheetSprite(vfxEarthMudImg, 354, 143, 158, 118, true, 32),
        sliceSheetSprite(vfxEarthMudImg, 351, 286, 161, 118, true, 32),
      ],
      darkClaw: [sliceSheetSprite(vfxClawAuraImg, 0, 0, 62, 78)],
      goldClaw: [sliceSheetSprite(vfxClawAuraImg, 118, 0, 64, 78)],
      waterBubble: [
        sliceSheetSprite(vfxBubbleImg, 58, 0, 35, 30),
        sliceSheetSprite(vfxBubbleImg, 98, 5, 23, 22),
        sliceSheetSprite(vfxBubbleImg, 138, 5, 22, 22),
        sliceSheetSprite(vfxBubbleImg, 176, 7, 19, 19),
      ],
      waterWave: [
        sliceSheetSprite(vfxWaveImg, 202, 513, 227, 40),
        sliceSheetSprite(vfxWaveImg, 218, 445, 208, 50),
        sliceSheetSprite(vfxWaveImg, 237, 376, 188, 64),
        sliceSheetSprite(vfxWaveImg, 272, 301, 159, 70),
        sliceSheetSprite(vfxWaveImg, 289, 214, 145, 80),
        sliceSheetSprite(vfxWaveImg, 304, 111, 130, 90),
      ],
      leafBlade: [
        sliceSheetSprite(vfxLeafBladeImg, 0, 0, 23, 27),
        sliceSheetSprite(vfxLeafBladeImg, 23, 2, 18, 21),
        sliceSheetSprite(vfxLeafBladeImg, 43, 4, 14, 16),
        sliceSheetSprite(vfxLeafBladeImg, 84, 6, 10, 19),
        sliceSheetSprite(vfxLeafBladeImg, 103, 13, 19, 10),
      ],
      poisonDart: [
        sliceSheetSprite(vfxPoisonJabImg, 0, 6, 33, 24),
        sliceSheetSprite(vfxPoisonJabImg, 58, 57, 34, 24),
        sliceSheetSprite(vfxPoisonJabImg, 175, 13, 39, 15),
      ],
      poisonBurst: [
        sliceSheetSprite(vfxPoisonJabImg, 47, 101, 36, 34),
        sliceSheetSprite(vfxPoisonJabImg, 95, 101, 40, 37),
      ],
      darkSlash: [
        sliceSheetSprite(vfxDarkSlashImg, 0, 18, 32, 72),
        sliceSheetSprite(vfxDarkSlashImg, 46, 13, 47, 72),
        sliceSheetSprite(vfxDarkSlashImg, 112, 5, 46, 80),
        sliceSheetSprite(vfxDarkSlashImg, 178, 0, 39, 91),
      ],
      shadowOrb: [
        sliceSheetSprite(vfxShadowOrbImg, 27, 373, 68, 68),
        sliceSheetSprite(vfxShadowOrbImg, 150, 270, 84, 82),
        sliceSheetSprite(vfxShadowOrbImg, 12, 259, 94, 96),
        sliceSheetSprite(vfxShadowOrbImg, 12, 137, 100, 98),
        sliceSheetSprite(vfxShadowOrbImg, 139, 7, 110, 110),
      ],
      ghostFlame: [
        sliceSheetSprite(vfxShadowOrbImg, 258, 109, 41, 54),
        sliceSheetSprite(vfxShadowOrbImg, 304, 109, 42, 55),
        sliceSheetSprite(vfxShadowOrbImg, 352, 111, 40, 55),
        sliceSheetSprite(vfxShadowOrbImg, 398, 111, 41, 56),
      ],
      phantomEyes: [
        sliceSheetSprite(vfxPhantomEyesImg, 58, 14, 56, 34),
        sliceSheetSprite(vfxPhantomEyesImg, 5, 70, 52, 48),
        sliceSheetSprite(vfxPhantomEyesImg, 102, 70, 75, 58),
        sliceSheetSprite(vfxPhantomEyesImg, 40, 218, 110, 82),
      ],
      darkSmoke: [
        sliceSheetSprite(vfxDarkSmokeImg, 0, 63, 28, 27),
        sliceSheetSprite(vfxDarkSmokeImg, 66, 65, 27, 28),
        sliceSheetSprite(vfxDarkSmokeImg, 98, 59, 46, 44),
        sliceSheetSprite(vfxDarkSmokeImg, 0, 0, 60, 55),
      ],
      crossPoison: [
        sliceSheetSprite(vfxAcidSheetImg, 13, 117, 36, 18, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 54, 115, 32, 21, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 93, 114, 24, 24, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 172, 117, 32, 27, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 218, 111, 28, 28, true, 36),
      ],
      poisonGas: [
        sliceSheetSprite(vfxAcidSheetImg, 124, 832, 28, 27, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 170, 829, 33, 33, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 219, 825, 38, 38, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 271, 825, 41, 43, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 326, 825, 44, 45, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 378, 826, 45, 48, true, 36),
      ],
      gastroAcid: [
        sliceSheetSprite(vfxAcidSheetImg, 161, 203, 18, 18, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 193, 200, 24, 22, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 231, 198, 32, 28, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 279, 194, 40, 34, true, 36),
        sliceSheetSprite(vfxAcidSheetImg, 335, 190, 44, 38, true, 36),
      ],
      lightningBolt: [
        sliceSheetSprite(vfxMultiSheetImg, 327, 552, 43, 18, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 327, 584, 48, 17, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 321, 617, 31, 160, true, 38),
      ],
      iceCrystal: [
        sliceSheetSprite(vfxMultiSheetImg, 279, 488, 20, 20, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 277, 518, 25, 25, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 274, 549, 29, 27, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 273, 580, 32, 28, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 427, 209, 26, 25, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 427, 241, 27, 26, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 427, 273, 29, 29, true, 38),
      ],
      holySwordMoon: [
        sliceSheetSprite(vfxMultiSheetImg, 220, 220, 30, 67, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 266, 220, 38, 38, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 270, 325, 25, 26, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 268, 355, 30, 30, true, 38),
        sliceSheetSprite(vfxMultiSheetImg, 316, 381, 24, 56, true, 38),
      ],
      hoenn: Array.from({ length: 16 }, (_, idx) =>
        trimCanvasBounds(sliceBlackBgGridCell(hoennVfxCleanImg, idx % 4, Math.floor(idx / 4), 4, 4, 26))
      ),
    };

    const treeKeys = Object.keys(ASSET_URLS.trees);
    const trees: Record<string, HTMLCanvasElement> = {};
    treeKeys.forEach((k, idx) => {
      trees[k] = trimOpaqueCanvas(treeImgs[idx]);
    });

    const sanctuary = extractCellWithTransparentBg(
      sanctuaryImg,
      0,
      0,
      sanctuaryImg.width,
      sanctuaryImg.height,
      235
    );

    const pw = Math.floor(townPropsImg.width / 3);
    const ph = Math.floor(townPropsImg.height / 3);
    const extractChristmasSleigh = (srcImg: HTMLImageElement): HTMLCanvasElement => {
      const base = extractCellWithTransparentBg(srcImg, 0, 0, srcImg.width, srcImg.height, 232, {
        defringePasses: 2,
        cleanInteriorPockets: false,
      });
      const w = base.width;
      const h = base.height;
      const ctx = base.getContext('2d')!;
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;

      // Clear enclosed pure-white gaps under sleigh runners & front armrest while keeping wrapped gifts & snow ribbons crisp
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const p = (y * w + x) * 4;
          if (d[p + 3] === 0) continue;
          const inRunnerPocket = y >= h * 0.59;
          const inFrontArmPocket = x < w * 0.46 && y >= h * 0.34;
          if (!inRunnerPocket && !inFrontArmPocket) continue;
          const r = d[p];
          const g = d[p + 1];
          const b = d[p + 2];
          const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
          if (r >= 224 && g >= 224 && b >= 224 && maxDiff < 24) {
            d[p + 3] = 0;
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
      return base;
    };

    const props = {
      stall: extractCellWithTransparentBg(townPropsImg, 0, 0, pw, ph, 232),
      well: extractCellWithTransparentBg(townPropsImg, pw, 0, pw, ph, 230, {
        defringePasses: 2,
        cleanInteriorPockets: true,
        preserveCenterFace: false,
      }),
      signpost: extractCellWithTransparentBg(townPropsImg, pw * 2, 0, pw, ph, 232),
      campfire: extractCellWithTransparentBg(townPropsImg, pw, ph, pw, ph, 232),
      chest: extractCellWithTransparentBg(townPropsImg, pw * 2, ph, pw, ph, 232),
      barrels: extractCellWithTransparentBg(townPropsImg, 0, ph * 2, pw, ph, 232),
      pier_lantern: extractCellWithTransparentBg(townPropsImg, pw * 2, ph * 2, pw, ph, 232),
      christmas_sleigh: extractChristmasSleigh(christmasSleighPropImg),
    };

    // Slice 3x2 Items sheet (5 Poké Balls + Potion) + 80% Super Potion
    const iw = Math.floor(itemsSheetImg.width / 3);
    const ih = Math.floor(itemsSheetImg.height / 2);
    const items: Record<BallKind | 'potion' | 'super_potion', HTMLCanvasElement> = {
      poke: normalizeSquareIconCanvas(extractCellWithTransparentBg(itemsSheetImg, 0, 0, iw, ih, 232), 96, 10),
      great: normalizeSquareIconCanvas(extractCellWithTransparentBg(itemsSheetImg, iw, 0, iw, ih, 232), 96, 10),
      ultra: normalizeSquareIconCanvas(extractCellWithTransparentBg(itemsSheetImg, iw * 2, 0, iw, ih, 232), 96, 10),
      premier: normalizeSquareIconCanvas(extractCellWithTransparentBg(itemsSheetImg, 0, ih, iw, ih, 232), 96, 10),
      master: normalizeSquareIconCanvas(extractCellWithTransparentBg(itemsSheetImg, iw, ih, iw, ih, 232), 96, 10),
      potion: normalizeSquareIconCanvas(extractCellWithTransparentBg(itemsSheetImg, iw * 2, ih, iw, ih, 232), 96, 10),
      super_potion: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          superPotionImg,
          0,
          0,
          superPotionImg.width,
          superPotionImg.height,
          232,
          { defringePasses: 2 }
        ),
        96,
        8
      ),
    };
    const itemUrls: Record<BallKind | 'potion' | 'super_potion', string> = {
      poke: items.poke.toDataURL('image/png'),
      great: items.great.toDataURL('image/png'),
      ultra: items.ultra.toDataURL('image/png'),
      premier: items.premier.toDataURL('image/png'),
      master: items.master.toDataURL('image/png'),
      potion: items.potion.toDataURL('image/png'),
      super_potion: items.super_potion.toDataURL('image/png'),
    };

    // Slice 2x2 Biome Stamp Packs
    const vw = Math.floor(volcanicPackImg.width / 2);
    const vh = Math.floor(volcanicPackImg.height / 2);
    const dw = Math.floor(icePackImg.width / 2);
    const dh = Math.floor(icePackImg.height / 2);
    const jw = Math.floor(waterJunglePackImg.width / 2);
    const jh = Math.floor(waterJunglePackImg.height / 2);

    // Slice 2x2 Biome Ground Tile Sheet (inset 12px from quadrant seams to prevent edge bleed)
    const gtw = Math.floor(groundTilesImg.width / 2);
    const gth = Math.floor(groundTilesImg.height / 2);
    const sliceTile = (qx: number, qy: number) => {
      const pad = 12;
      const w = gtw - pad * 2;
      const h = gth - pad * 2;
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const ctx = out.getContext('2d')!;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(groundTilesImg, qx * gtw + pad, qy * gth + pad, w, h, 0, 0, w, h);
      return out;
    };
    const groundTiles = {
      meadow: sliceTile(0, 0),
      volcanic: sliceTile(1, 0),
      ice: sliceTile(0, 1),
      autumn: sliceTile(1, 1),
    };

    const bw = Math.floor(bordersDecorImg.width / 2);
    const bh = Math.floor(bordersDecorImg.height / 2);

    const stamps: Record<BiomeStampKind, HTMLCanvasElement> = {
      lava_rock: extractCellWithTransparentBg(volcanicPackImg, 0, 0, vw, vh, 232),
      lava_pool: extractCellWithTransparentBg(volcanicPackImg, vw, 0, vw, vh, 232),
      obsidian_spire: extractCellWithTransparentBg(volcanicPackImg, 0, vh, vw, vh, 232),
      lava_arch: extractCellWithTransparentBg(volcanicPackImg, vw, vh, vw, vh, 232),

      ice_sheet: extractCellWithTransparentBg(icePackImg, 0, 0, dw, dh, 232),
      ice_crystals: extractCellWithTransparentBg(icePackImg, dw, 0, dw, dh, 232),
      frost_boulder: extractCellWithTransparentBg(icePackImg, 0, dh, dw, dh, 232),
      ice_obelisk: extractCellWithTransparentBg(icePackImg, dw, dh, dw, dh, 232),

      lily_shallows: extractCellWithTransparentBg(waterJunglePackImg, 0, 0, jw, jh, 232),
      coral_pool: extractCellWithTransparentBg(waterJunglePackImg, jw, 0, jw, jh, 232),
      tall_thicket: extractCellWithTransparentBg(waterJunglePackImg, 0, jh, jw, jh, 232),
      moss_monolith: extractCellWithTransparentBg(waterJunglePackImg, jw, jh, jw, jh, 232),

      cliff_moss: extractCellWithTransparentBg(bordersDecorImg, 0, 0, bw, bh, 232),
      volcanic_rim: extractCellWithTransparentBg(bordersDecorImg, bw, 0, bw, bh, 232),
      glacier_ridge: extractCellWithTransparentBg(bordersDecorImg, 0, bh, bw, bh, 232),
      river_rocks: extractCellWithTransparentBg(bordersDecorImg, bw, bh, bw, bh, 232),
    };

    const cw = Math.floor(heroCharsImg.width / 3);
    const ch = heroCharsImg.height;
    const healerClean = retouchHeroWalkFrame(
      extractCellWithTransparentBg(nurseJoyImg, 0, 0, nurseJoyImg.width, nurseJoyImg.height, 228, {
        defringePasses: 3,
        cleanInteriorPockets: true,
        preserveCenterFace: true,
        protectColorAdjacent: true,
      }),
      { enhanceLighting: true, clearOuterPockets: true }
    );
    const healerSanta = paintNurseJoySantaOutfit(healerClean);
    const characters = {
      hero: extractCellWithTransparentBg(heroCharsImg, 0, 0, cw, ch, 232),
      healer: healerSanta,
      shopkeeper: retouchHeroWalkFrame(
        extractCellWithTransparentBg(heroCharsImg, cw * 2, 0, cw, ch, 228, {
          defringePasses: 3,
          cleanInteriorPockets: true,
        }),
        { enhanceLighting: false, clearOuterPockets: true }
      ),
      professions: createProfessionsMasterNpc(heroCharsImg),
      santaClaus: retouchHeroWalkFrame(
        extractCellWithTransparentBg(
          santaClausNpcImg,
          0,
          0,
          santaClausNpcImg.width,
          santaClausNpcImg.height,
          230,
          {
            defringePasses: 2,
            cleanInteriorPockets: false,
          }
        ),
        { enhanceLighting: false, clearOuterPockets: false }
      ),
    };

    const heroSprites: Record<CharacterGender, DirectionalSpriteSet> = {
      male: buildDirectionalHeroSet(maleWalkImg, 'male'),
      female: buildDirectionalHeroSet(femaleWalkImg, 'female'),
    };

    const heroPortraitUrls: Record<CharacterGender, string> = {
      male: heroSprites.male.down[1].toDataURL('image/png'),
      female: heroSprites.female.down[1].toDataURL('image/png'),
    };

    const heroOutfitSprites: Record<
      TrainerOutfitId,
      Record<CharacterGender, DirectionalSpriteSet>
    > = {
      classic: heroSprites,
      royal: {
        male: buildOutfitHeroSet(heroSprites.male, 'royal', 'male'),
        female: buildOutfitHeroSet(heroSprites.female, 'royal', 'female'),
      },
      tuxedo: {
        male: buildOutfitHeroSet(heroSprites.male, 'tuxedo', 'male'),
        female: buildOutfitHeroSet(heroSprites.female, 'tuxedo', 'female'),
      },
      knight: {
        male: buildOutfitHeroSet(heroSprites.male, 'knight', 'male'),
        female: buildOutfitHeroSet(heroSprites.female, 'knight', 'female'),
      },
      akatsuki: {
        male: stripAkatsukiStaffAndRelaxHandSet(
          buildDirectionalHeroSet(akatsukiMaleWalkImg, 'male', {
            cleanInteriorPockets: true,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: true,
          })
        ),
        female: stripAkatsukiStaffAndRelaxHandSet(
          buildDirectionalHeroSet(akatsukiFemaleWalkImg, 'female', {
            cleanInteriorPockets: true,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: true,
          })
        ),
      },
      epic_adventurer: {
        male: buildDirectionalHeroSet(adventurerMaleWalkImg, 'male', {
          cleanInteriorPockets: true,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
        }),
        female: buildDirectionalHeroSet(adventurerFemaleWalkImg, 'female', {
          cleanInteriorPockets: true,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
        }),
      },
      poke_ace: {
        male: stripHeldStaffFromSet(
          buildDirectionalHeroSet(pokeAceMaleWalkImg, 'male', {
            cleanInteriorPockets: false,
            enhanceLighting: true,
            clearOuterPockets: true,
          })
        ),
        female: relaxFemaleUnarmedHandsSet(
          stripHeldStaffFromSet(
            buildDirectionalHeroSet(pokeAceFemaleWalkImg, 'female', {
              cleanInteriorPockets: false,
              enhanceLighting: true,
              clearOuterPockets: true,
            })
          ),
          { fixDownUp: true }
        ),
      },
      poke_ranger: {
        male: buildDirectionalHeroSet(rangerMaleWalkImg, 'male', {
          cleanInteriorPockets: true,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
        }),
        female: buildDirectionalHeroSet(rangerFemaleWalkImg, 'female', {
          cleanInteriorPockets: true,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
        }),
      },
      astronaut: {
        male: buildDirectionalHeroSet(astronautMaleWalkImg, 'male', {
          cleanInteriorPockets: false,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: false,
        }),
        female: relaxFemaleUnarmedHandsSet(
          buildDirectionalHeroSet(astronautFemaleWalkImg, 'female', {
            cleanInteriorPockets: false,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: false,
          }),
          { fixDownUp: false }
        ),
      },
      pikachu_hoodie: {
        male: buildDirectionalHeroSet(pikachuMaleWalkImg, 'male', {
          cleanInteriorPockets: true,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
        }),
        female: relaxFemaleUnarmedHandsSet(
          buildDirectionalHeroSet(pikachuFemaleWalkImg, 'female', {
            cleanInteriorPockets: true,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: true,
          }),
          { fixDownUp: false }
        ),
      },
      pirate: {
        male: buildDirectionalHeroSet(pirateMaleWalkImg, 'male', {
          cleanInteriorPockets: false,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
          bgThreshold: 210,
          defringePasses: 5,
        }),
        female: relaxFemaleUnarmedHandsSet(
          buildDirectionalHeroSet(pirateFemaleWalkImg, 'female', {
            cleanInteriorPockets: false,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: true,
            bgThreshold: 210,
            defringePasses: 5,
          }),
          { fixDownUp: true }
        ),
      },
      sailor: {
        male: buildDirectionalHeroSet(sailorMaleWalkImg, 'male', {
          cleanInteriorPockets: false,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: false,
          bgThreshold: 210,
          defringePasses: 5,
        }),
        female: relaxFemaleUnarmedHandsSet(
          buildDirectionalHeroSet(sailorFemaleWalkImg, 'female', {
            cleanInteriorPockets: false,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: false,
            bgThreshold: 210,
            defringePasses: 5,
          }),
          { fixDownUp: true }
        ),
      },
      armada: {
        male: buildDirectionalHeroSet(armadaMaleWalkImg, 'male', {
          cleanInteriorPockets: false,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
          bgThreshold: 218,
          defringePasses: 4,
        }),
        female: relaxFemaleUnarmedHandsSet(
          buildDirectionalHeroSet(armadaFemaleWalkImg, 'female', {
            cleanInteriorPockets: false,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: true,
            bgThreshold: 218,
            defringePasses: 4,
          }),
          { fixDownUp: false }
        ),
      },
      doctor: {
        male: buildDirectionalHeroSet(doctorMaleWalkImg, 'male', {
          cleanInteriorPockets: false,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: false,
          bgThreshold: 218,
          defringePasses: 4,
        }),
        female: relaxFemaleUnarmedHandsSet(
          buildDirectionalHeroSet(doctorFemaleWalkImg, 'female', {
            cleanInteriorPockets: false,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: false,
            bgThreshold: 218,
            defringePasses: 4,
          }),
          { fixDownUp: false }
        ),
      },
      brawler: {
        male: buildDirectionalHeroSet(brawlerMaleWalkImg, 'male', {
          cleanInteriorPockets: false,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
          bgThreshold: 218,
          defringePasses: 4,
        }),
        female: relaxFemaleUnarmedHandsSet(
          buildDirectionalHeroSet(brawlerFemaleWalkImg, 'female', {
            cleanInteriorPockets: false,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: true,
            bgThreshold: 218,
            defringePasses: 4,
          }),
          { fixDownUp: true }
        ),
      },
      santa_noel: {
        male: buildDirectionalHeroSet(santaMaleWalkImg, 'male', {
          cleanInteriorPockets: false,
          protectColorAdjacent: true,
          enhanceLighting: true,
          clearOuterPockets: true,
          bgThreshold: 218,
          defringePasses: 4,
        }),
        female: relaxFemaleUnarmedHandsSet(
          buildDirectionalHeroSet(santaFemaleWalkImg, 'female', {
            cleanInteriorPockets: false,
            protectColorAdjacent: true,
            enhanceLighting: true,
            clearOuterPockets: true,
            bgThreshold: 218,
            defringePasses: 4,
          }),
          { fixDownUp: false }
        ),
      },
    };

    const heroOutfitPortraits: Record<TrainerOutfitId, Record<CharacterGender, string>> = {
      classic: heroPortraitUrls,
      royal: {
        male: heroOutfitSprites.royal.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.royal.female.down[1].toDataURL('image/png'),
      },
      tuxedo: {
        male: heroOutfitSprites.tuxedo.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.tuxedo.female.down[1].toDataURL('image/png'),
      },
      knight: {
        male: heroOutfitSprites.knight.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.knight.female.down[1].toDataURL('image/png'),
      },
      akatsuki: {
        male: heroOutfitSprites.akatsuki.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.akatsuki.female.down[1].toDataURL('image/png'),
      },
      epic_adventurer: {
        male: heroOutfitSprites.epic_adventurer.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.epic_adventurer.female.down[1].toDataURL('image/png'),
      },
      poke_ace: {
        male: heroOutfitSprites.poke_ace.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.poke_ace.female.down[1].toDataURL('image/png'),
      },
      poke_ranger: {
        male: heroOutfitSprites.poke_ranger.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.poke_ranger.female.down[1].toDataURL('image/png'),
      },
      astronaut: {
        male: heroOutfitSprites.astronaut.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.astronaut.female.down[1].toDataURL('image/png'),
      },
      pikachu_hoodie: {
        male: heroOutfitSprites.pikachu_hoodie.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.pikachu_hoodie.female.down[1].toDataURL('image/png'),
      },
      pirate: {
        male: heroOutfitSprites.pirate.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.pirate.female.down[1].toDataURL('image/png'),
      },
      sailor: {
        male: heroOutfitSprites.sailor.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.sailor.female.down[1].toDataURL('image/png'),
      },
      armada: {
        male: heroOutfitSprites.armada.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.armada.female.down[1].toDataURL('image/png'),
      },
      doctor: {
        male: heroOutfitSprites.doctor.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.doctor.female.down[1].toDataURL('image/png'),
      },
      brawler: {
        male: heroOutfitSprites.brawler.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.brawler.female.down[1].toDataURL('image/png'),
      },
      santa_noel: {
        male: heroOutfitSprites.santa_noel.male.down[1].toDataURL('image/png'),
        female: heroOutfitSprites.santa_noel.female.down[1].toDataURL('image/png'),
      },
    };

    const propUrls: Record<string, string> = {
      sanctuary: sanctuary.toDataURL('image/png'),
      hero: heroPortraitUrls.male,
      healer: characters.healer.toDataURL('image/png'),
      shopkeeper: characters.shopkeeper.toDataURL('image/png'),
      stall: props.stall.toDataURL('image/png'),
      chest: props.chest.toDataURL('image/png'),
      santa_claus: characters.santaClaus.toDataURL('image/png'),
      christmas_sleigh: props.christmas_sleigh.toDataURL('image/png'),
    };

    // Slice 3x3 Evolution Stones normalized to uniform 96x96 square icons
    const esW = Math.floor(evoStonesImg.width / 3);
    const esH = Math.floor(evoStonesImg.height / 3);
    const sliceStone = (col: number, row: number) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          evoStonesImg,
          col * esW + Math.round(esW * 0.03),
          row * esH + Math.round(esH * 0.03),
          Math.round(esW * 0.94),
          Math.round(esH * 0.94),
          232
        ),
        96,
        10
      ).toDataURL('image/png');
    const stoneUrls: Record<EvoStoneId, string> = {
      stone_fire: sliceStone(0, 0),
      stone_water: sliceStone(1, 0),
      stone_leaf: sliceStone(2, 0),
      stone_thunder: sliceStone(0, 1),
      stone_ice: sliceStone(1, 1),
      stone_moon: sliceStone(2, 1),
      stone_sun: sliceStone(0, 2),
      stone_dusk: sliceStone(1, 2),
      stone_metal: sliceStone(2, 2),
      stone_shiny: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          shinyStoneImg,
          0,
          0,
          shinyStoneImg.width,
          shinyStoneImg.height,
          234
        ),
        96,
        8
      ).toDataURL('image/png'),
    };

    // Slice 3x3 Held Items & Berries with automatic white-gap label cutoff + uniform 96x96 framing
    const hbW = Math.floor(heldBerriesImg.width / 3);
    const hbH = Math.floor(heldBerriesImg.height / 3);
    const sliceHeldBerry = (col: number, row: number) => {
      const sx = col * hbW + Math.round(hbW * 0.03);
      const sy = row * hbH + Math.round(hbH * 0.02);
      const cw = Math.round(hbW * 0.94);
      const ch = Math.round(hbH * 0.96);

      // Measure rows from bottom upward to isolate the clean white gap above the English caption
      const probe = document.createElement('canvas');
      probe.width = cw;
      probe.height = ch;
      const pCtx = probe.getContext('2d')!;
      pCtx.drawImage(heldBerriesImg, sx, sy, cw, ch, 0, 0, cw, ch);
      const pData = pCtx.getImageData(0, 0, cw, ch).data;

      let seenLabelText = false;
      let cleanWhiteRun = 0;
      let cutoffY = Math.round(ch * 0.8);
      const minScanY = Math.round(ch * 0.56);
      const xStart = Math.round(cw * 0.08);
      const xEnd = Math.round(cw * 0.92);

      for (let y = ch - 2; y >= minScanY; y--) {
        let hasDarkNeutral = false;
        let isCleanWhiteRow = true;
        for (let x = xStart; x < xEnd; x++) {
          const p = (y * cw + x) * 4;
          const r = pData[p];
          const g = pData[p + 1];
          const b = pData[p + 2];
          const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum < 155 && maxDiff < 32) {
            hasDarkNeutral = true;
          }
          if (r < 230 || g < 230 || b < 230) {
            isCleanWhiteRow = false;
          }
        }
        if (!seenLabelText && hasDarkNeutral) {
          seenLabelText = true;
          cleanWhiteRun = 0;
        } else if (seenLabelText && isCleanWhiteRow) {
          cleanWhiteRun += 1;
          if (cleanWhiteRun >= 3) {
            cutoffY = y;
            break;
          }
        } else if (seenLabelText && !isCleanWhiteRow) {
          cleanWhiteRun = 0;
        }
      }

      return normalizeSquareIconCanvas(
        extractCellWithTransparentBg(heldBerriesImg, sx, sy, cw, Math.max(40, cutoffY), 230, {
          defringePasses: 2,
          cleanInteriorPockets: true,
        }),
        96,
        12
      ).toDataURL('image/png');
    };
    const heldUrls: Record<HeldItemId, string> = {
      item_leftovers: sliceHeldBerry(0, 0),
      item_choice_band: sliceHeldBerry(1, 0),
      item_life_orb: sliceHeldBerry(2, 0),
      item_rocky_helmet: sliceHeldBerry(0, 1),
      item_focus_sash: sliceHeldBerry(1, 1),
      item_expert_belt: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          expertBeltImg,
          0,
          0,
          expertBeltImg.width,
          expertBeltImg.height,
          232,
          { defringePasses: 2, cleanInteriorPockets: true }
        ),
        96,
        8
      ).toDataURL('image/png'),
    };
    const berryUrls: Record<BerryId, string> = {
      berry_oran: sliceHeldBerry(2, 1),
      berry_sitrus: sliceHeldBerry(0, 2),
      berry_lum: sliceHeldBerry(1, 2),
      berry_cheri: sliceHeldBerry(2, 2),
    };

    // Slice all 6 3x3 Skill/MT Sheets (54 unique full-square rounded icons, zero outer padding)
    const sliceSkillGrid = (sheetImg: HTMLImageElement, col: number, row: number) => {
      const gw = Math.floor(sheetImg.width / 3);
      const gh = Math.floor(sheetImg.height / 3);
      return normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          sheetImg,
          col * gw + Math.round(gw * 0.03),
          row * gh + Math.round(gh * 0.03),
          Math.round(gw * 0.94),
          Math.round(gh * 0.94),
          230,
          { defringePasses: 2, cleanInteriorPockets: false }
        ),
        96,
        0
      ).toDataURL('image/png');
    };

    const skillIconUrls: Record<ElementType, string> = {
      PLANTA: sliceSkillGrid(skillIconsAImg, 0, 0),
      FUEGO: sliceSkillGrid(skillIconsAImg, 1, 0),
      AGUA: sliceSkillGrid(skillIconsAImg, 2, 0),
      ELÉCTRICO: sliceSkillGrid(skillIconsAImg, 0, 1),
      VOLADOR: sliceSkillGrid(skillIconsAImg, 1, 1),
      BICHO: sliceSkillGrid(skillIconsAImg, 2, 1),
      VENENO: sliceSkillGrid(skillIconsAImg, 0, 2),
      TIERRA: sliceSkillGrid(skillIconsAImg, 1, 2),
      ROCA: sliceSkillGrid(skillIconsAImg, 2, 2),
      PSÍQUICO: sliceSkillGrid(skillIconsBImg, 0, 0),
      HIELO: sliceSkillGrid(skillIconsBImg, 1, 0),
      DRAGÓN: sliceSkillGrid(skillIconsBImg, 2, 0),
      FANTASMA: sliceSkillGrid(skillIconsBImg, 0, 1),
      SINIESTRO: sliceSkillGrid(skillIconsBImg, 1, 1),
      ACERO: sliceSkillGrid(skillIconsBImg, 2, 1),
      LUCHA: sliceSkillGrid(skillIconsBImg, 0, 2),
      HADA: sliceSkillGrid(skillIconsBImg, 1, 2),
      NORMAL: sliceSkillGrid(skillIconsBImg, 2, 2),
    };

    const extraIcons = {
      gigadrenado: sliceSkillGrid(skillIconsCImg, 0, 0),
      lluevehojas: sliceSkillGrid(skillIconsCImg, 1, 0),
      colmillo_igneo: sliceSkillGrid(skillIconsCImg, 2, 0),
      envite_igneo: sliceSkillGrid(skillIconsCImg, 0, 1),
      acua_cola: sliceSkillGrid(skillIconsCImg, 1, 1),
      surf_torrencial: sliceSkillGrid(skillIconsCImg, 2, 1),
      voltiocambio: sliceSkillGrid(skillIconsCImg, 0, 2),
      voltio_cruel: sliceSkillGrid(skillIconsCImg, 1, 2),
      golpe_aereo: sliceSkillGrid(skillIconsCImg, 2, 2),

      pajaro_osado: sliceSkillGrid(skillIconsDImg, 0, 0),
      ida_vuelta: sliceSkillGrid(skillIconsDImg, 1, 0),
      megacuerno: sliceSkillGrid(skillIconsDImg, 2, 0),
      carga_toxica: sliceSkillGrid(skillIconsDImg, 0, 1),
      lanza_mugre: sliceSkillGrid(skillIconsDImg, 1, 1),
      terratemblor: sliceSkillGrid(skillIconsDImg, 2, 1),
      fuerza_telurica: sliceSkillGrid(skillIconsDImg, 0, 2),
      tumba_rocas: sliceSkillGrid(skillIconsDImg, 1, 2),
      testarazo: sliceSkillGrid(skillIconsDImg, 2, 2),

      psicocorte: sliceSkillGrid(skillIconsEImg, 0, 0),
      onda_suprema: sliceSkillGrid(skillIconsEImg, 1, 0),
      colmillo_hielo: sliceSkillGrid(skillIconsEImg, 2, 0),
      frio_polar: sliceSkillGrid(skillIconsEImg, 0, 1),
      enfado_draconico: sliceSkillGrid(skillIconsEImg, 1, 1),
      infortunio: sliceSkillGrid(skillIconsEImg, 2, 1),
      golpe_fantasma: sliceSkillGrid(skillIconsEImg, 0, 2),
      tajo_umbrio: sliceSkillGrid(skillIconsEImg, 1, 2),
      juego_sucio: sliceSkillGrid(skillIconsEImg, 2, 2),

      cabeza_hierro: sliceSkillGrid(skillIconsFImg, 0, 0),
      canon_destello: sliceSkillGrid(skillIconsFImg, 1, 0),
      a_bocajarro: sliceSkillGrid(skillIconsFImg, 2, 0),
      carantona: sliceSkillGrid(skillIconsFImg, 0, 1),
      giga_impacto: sliceSkillGrid(skillIconsFImg, 1, 1),
      lanzallamas: sliceSkillGrid(skillIconsFImg, 2, 1),
      hidrobomba: sliceSkillGrid(skillIconsFImg, 0, 2),
      trueno: sliceSkillGrid(skillIconsFImg, 1, 2),
      terremoto: sliceSkillGrid(skillIconsFImg, 2, 2),
    };

    const sliceHoennSkillGrid = (col: number, row: number) => {
      const gw = Math.floor(hoennTmIconsImg.width / 4);
      const gh = Math.floor(hoennTmIconsImg.height / 4);
      return normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          hoennTmIconsImg,
          col * gw + Math.round(gw * 0.03),
          row * gh + Math.round(gh * 0.03),
          Math.round(gw * 0.94),
          Math.round(gh * 0.94),
          230,
          { defringePasses: 2, cleanInteriorPockets: false }
        ),
        96,
        0
      ).toDataURL('image/png');
    };

    const hoennIcons = {
      hoja_aguda: sliceHoennSkillGrid(0, 0),
      patada_ignea: sliceHoennSkillGrid(1, 0),
      agua_lodosa: sliceHoennSkillGrid(2, 0),
      puno_meteoro: sliceHoennSkillGrid(3, 0),
      ascenso_draco: sliceHoennSkillGrid(0, 1),
      pulso_primigenio: sliceHoennSkillGrid(1, 1),
      filo_abismo: sliceHoennSkillGrid(2, 1),
      deseo_oculto: sliceHoennSkillGrid(3, 1),
      psicoataque: sliceHoennSkillGrid(0, 2),
      pulso_dragon: sliceHoennSkillGrid(1, 2),
      prisma_astral: sliceHoennSkillGrid(2, 2),
      rafaga_estratos: sliceHoennSkillGrid(3, 2),
      cero_absoluto: sliceHoennSkillGrid(0, 3),
      anillo_igneo: sliceHoennSkillGrid(1, 3),
      erupcion_solar: sliceHoennSkillGrid(2, 3),
      planta_feroz: sliceHoennSkillGrid(3, 3),
    };

    // Unique 1:1 icon mapping for all 78 TMs (tm01 - tm78), with Legendary TMs receiving the golden frame
    const tmIconUrls: Record<string, string> = {
      tm01: skillIconUrls.PLANTA,
      tm02: extraIcons.gigadrenado,
      tm04: skillIconUrls.FUEGO,
      tm05: extraIcons.colmillo_igneo,
      tm06: extraIcons.envite_igneo,
      tm07: skillIconUrls.AGUA,
      tm08: extraIcons.acua_cola,
      tm09: extraIcons.surf_torrencial,
      tm10: skillIconUrls.ELÉCTRICO,
      tm11: extraIcons.voltiocambio,
      tm13: skillIconUrls.VOLADOR,
      tm14: extraIcons.golpe_aereo,
      tm15: extraIcons.pajaro_osado,
      tm16: skillIconUrls.BICHO,
      tm17: extraIcons.ida_vuelta,
      tm19: skillIconUrls.VENENO,
      tm20: extraIcons.carga_toxica,
      tm21: extraIcons.lanza_mugre,
      tm22: skillIconUrls.TIERRA,
      tm23: extraIcons.terratemblor,
      tm25: skillIconUrls.ROCA,
      tm26: extraIcons.tumba_rocas,
      tm27: extraIcons.testarazo,
      tm28: skillIconUrls.PSÍQUICO,
      tm29: extraIcons.psicocorte,
      tm31: skillIconUrls.HIELO,
      tm32: extraIcons.colmillo_hielo,
      tm33: extraIcons.frio_polar,
      tm34: skillIconUrls.DRAGÓN,
      tm36: skillIconUrls.FANTASMA,
      tm37: extraIcons.infortunio,
      tm38: extraIcons.golpe_fantasma,
      tm39: skillIconUrls.SINIESTRO,
      tm40: extraIcons.tajo_umbrio,
      tm41: extraIcons.juego_sucio,
      tm42: skillIconUrls.ACERO,
      tm43: extraIcons.cabeza_hierro,
      tm44: extraIcons.canon_destello,
      tm45: skillIconUrls.LUCHA,
      tm46: extraIcons.a_bocajarro,
      tm47: skillIconUrls.HADA,
      tm48: extraIcons.carantona,
      tm49: skillIconUrls.NORMAL,
      tm69: hoennIcons.hoja_aguda,
      tm70: hoennIcons.patada_ignea,
      tm71: hoennIcons.agua_lodosa,
      ...(await (async () => {
        const pairs: [string, ElementType, string][] = [
          ['tm03', 'PLANTA', extraIcons.lluevehojas],
          ['tm12', 'ELÉCTRICO', extraIcons.voltio_cruel],
          ['tm18', 'BICHO', extraIcons.megacuerno],
          ['tm24', 'TIERRA', extraIcons.fuerza_telurica],
          ['tm30', 'PSÍQUICO', extraIcons.onda_suprema],
          ['tm35', 'DRAGÓN', extraIcons.enfado_draconico],
          ['tm50', 'NORMAL', extraIcons.giga_impacto],
          ['tm51', 'PLANTA', extraIcons.lluevehojas],
          ['tm52', 'FUEGO', extraIcons.lanzallamas],
          ['tm53', 'AGUA', extraIcons.hidrobomba],
          ['tm54', 'ELÉCTRICO', extraIcons.trueno],
          ['tm55', 'VOLADOR', extraIcons.pajaro_osado],
          ['tm56', 'BICHO', extraIcons.megacuerno],
          ['tm57', 'VENENO', extraIcons.lanza_mugre],
          ['tm58', 'TIERRA', extraIcons.terremoto],
          ['tm59', 'ROCA', extraIcons.testarazo],
          ['tm60', 'PSÍQUICO', extraIcons.onda_suprema],
          ['tm61', 'HIELO', extraIcons.frio_polar],
          ['tm62', 'DRAGÓN', extraIcons.enfado_draconico],
          ['tm63', 'FANTASMA', extraIcons.golpe_fantasma],
          ['tm64', 'SINIESTRO', extraIcons.juego_sucio],
          ['tm65', 'ACERO', extraIcons.canon_destello],
          ['tm66', 'LUCHA', extraIcons.a_bocajarro],
          ['tm67', 'HADA', extraIcons.carantona],
          ['tm68', 'NORMAL', extraIcons.giga_impacto],
          ['tm72', 'ACERO', hoennIcons.puno_meteoro],
          ['tm73', 'VOLADOR', hoennIcons.ascenso_draco],
          ['tm74', 'AGUA', hoennIcons.pulso_primigenio],
          ['tm75', 'TIERRA', hoennIcons.filo_abismo],
          ['tm76', 'ACERO', hoennIcons.deseo_oculto],
          ['tm77', 'PSÍQUICO', hoennIcons.psicoataque],
          ['tm78', 'DRAGÓN', hoennIcons.pulso_dragon],
        ];
        const entries = await Promise.all(
          pairs.map(async ([id, el, baseUrl]) => [id, await createLegendaryTmBadgeIcon(baseUrl, el)] as const)
        );
        return Object.fromEntries(entries);
      })()),
    };

    // Distinct icon mapping for base Pokémon species skills, high-level moves, and Hoenn signatures
    const moveIconUrls: Record<string, string> = {
      latigo_cepa: skillIconUrls.PLANTA,
      hoja_afilada: extraIcons.lluevehojas,
      rayo_solar: extraIcons.gigadrenado,
      tormenta_floral: hoennIcons.hoja_aguda,
      ascuas: skillIconUrls.FUEGO,
      lanzallamas: extraIcons.lanzallamas,
      llamarada: extraIcons.envite_igneo,
      erupcion_solar: hoennIcons.erupcion_solar,
      pistola_agua: skillIconUrls.AGUA,
      hidropulso: extraIcons.acua_cola,
      hidrobomba: extraIcons.hidrobomba,
      marejada_abisal: hoennIcons.agua_lodosa,
      impactrueno: skillIconUrls.ELÉCTRICO,
      rayo: extraIcons.voltiocambio,
      trueno: extraIcons.trueno,
      supernova_volt: hoennIcons.deseo_oculto,
      ataque_ala: skillIconUrls.VOLADOR,
      tajo_aereo: extraIcons.golpe_aereo,
      vendaval: extraIcons.pajaro_osado,
      rafaga_estratos: hoennIcons.rafaga_estratos,
      corte_furia: skillIconUrls.BICHO,
      tijera_x: extraIcons.ida_vuelta,
      zumbido: extraIcons.megacuerno,
      enjambre_alfa: hoennIcons.planta_feroz,
      picotazo_ven: skillIconUrls.VENENO,
      puya_nociva: extraIcons.carga_toxica,
      bomba_lodo: extraIcons.lanza_mugre,
      marea_acida: extraIcons.carga_toxica,
      bofeton_lodo: skillIconUrls.TIERRA,
      tierra_viva: extraIcons.fuerza_telurica,
      terremoto: extraIcons.terremoto,
      fisura_tectonica: hoennIcons.filo_abismo,
      lanzarrocas: skillIconUrls.ROCA,
      avalancha: extraIcons.tumba_rocas,
      roca_afilada: extraIcons.testarazo,
      meteoro_petreo: hoennIcons.puno_meteoro,
      confusion: skillIconUrls.PSÍQUICO,
      psicorrayo: extraIcons.psicocorte,
      psiquico: extraIcons.onda_suprema,
      distorsion_astral: hoennIcons.prisma_astral,
      canto_helado: skillIconUrls.HIELO,
      rayo_hielo: extraIcons.colmillo_hielo,
      ventisca: extraIcons.frio_polar,
      cero_absoluto: hoennIcons.cero_absoluto,
      furia_dragon: skillIconUrls.DRAGÓN,
      garra_dragon: extraIcons.enfado_draconico,
      cometa_draco: extraIcons.envite_igneo,
      aliento_estelar: hoennIcons.pulso_dragon,
      tinieblas: skillIconUrls.FANTASMA,
      bola_sombra: extraIcons.infortunio,
      garra_umb: extraIcons.golpe_fantasma,
      vacio_espectral: hoennIcons.psicoataque,
      mordisco: skillIconUrls.SINIESTRO,
      triturar: extraIcons.colmillo_igneo,
      pulso_umbrio: extraIcons.tajo_umbrio,
      filo_nocturno: extraIcons.juego_sucio,
      garra_metal: skillIconUrls.ACERO,
      cola_ferrea: extraIcons.cabeza_hierro,
      foco_respl: extraIcons.canon_destello,
      canon_orbital: hoennIcons.puno_meteoro,
      golpe_karate: skillIconUrls.LUCHA,
      demolicion: extraIcons.a_bocajarro,
      esfera_aural: extraIcons.voltio_cruel,
      fuerza_bruta: hoennIcons.patada_ignea,
      viento_feerico: skillIconUrls.HADA,
      brillo_magico: extraIcons.carantona,
      fuerza_lunar: extraIcons.onda_suprema,
      destello_real: hoennIcons.deseo_oculto,
      placaje: skillIconUrls.NORMAL,
      araniazo: extraIcons.tajo_umbrio,
      golpe_cabeza: extraIcons.cabeza_hierro,
      derribo: extraIcons.testarazo,
      hiperrayo: extraIcons.giga_impacto,
      pulso_maximo: hoennIcons.prisma_astral,
      // Firmas Hoenn
      planta_feroz: hoennIcons.planta_feroz,
      anillo_igneo: hoennIcons.anillo_igneo,
      hidrocanon: hoennIcons.agua_lodosa,
      resplandor_prism: hoennIcons.prisma_astral,
      giga_colapso: extraIcons.giga_impacto,
      testarazo_acero: hoennIcons.puno_meteoro,
      tornado_arena: hoennIcons.rafaga_estratos,
      oleaje_espejo: hoennIcons.pulso_primigenio,
      furia_estratos: hoennIcons.ascenso_draco,
      cometa_acero: hoennIcons.puno_meteoro,
      bola_neblina: hoennIcons.prisma_astral,
      resplandor: hoennIcons.deseo_oculto,
      pulso_primigenio_sig: hoennIcons.pulso_primigenio,
      filo_abismo_sig: hoennIcons.filo_abismo,
      ascenso_draco_sig: hoennIcons.ascenso_draco,
      deseo_oculto_sig: hoennIcons.deseo_oculto,
      psicoataque_sig: hoennIcons.psicoataque,
    };

    // Slice 3x3 Elemental Candy Sheets A + B normalized to uniform 96x96
    const caW = Math.floor(candyIconsAImg.width / 3);
    const caH = Math.floor(candyIconsAImg.height / 3);
    const sliceCandyA = (col: number, row: number) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          candyIconsAImg,
          col * caW + Math.round(caW * 0.045),
          row * caH + Math.round(caH * 0.045),
          Math.round(caW * 0.91),
          Math.round(caH * 0.91),
          232,
          { defringePasses: 2 }
        ),
        96,
        8
      ).toDataURL('image/png');
    const cbW = Math.floor(candyIconsBImg.width / 3);
    const cbH = Math.floor(candyIconsBImg.height / 3);
    const sliceCandyB = (col: number, row: number) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          candyIconsBImg,
          col * cbW + Math.round(cbW * 0.055),
          row * cbH + Math.round(cbH * 0.055),
          Math.round(cbW * 0.89),
          Math.round(cbH * 0.89),
          232,
          { defringePasses: 2 }
        ),
        96,
        8
      ).toDataURL('image/png');

    const candyUrls: Record<ElementType, string> = {
      PLANTA: sliceCandyA(0, 0),
      FUEGO: sliceCandyA(1, 0),
      AGUA: sliceCandyA(2, 0),
      ELÉCTRICO: sliceCandyA(0, 1),
      VOLADOR: sliceCandyA(1, 1),
      BICHO: sliceCandyA(2, 1),
      VENENO: sliceCandyA(0, 2),
      TIERRA: sliceCandyA(1, 2),
      ROCA: sliceCandyA(2, 2),
      PSÍQUICO: sliceCandyB(0, 0),
      HIELO: sliceCandyB(1, 0),
      DRAGÓN: sliceCandyB(2, 0),
      FANTASMA: sliceCandyB(0, 1),
      SINIESTRO: sliceCandyB(1, 1),
      ACERO: sliceCandyB(2, 1),
      LUCHA: sliceCandyB(0, 2),
      HADA: sliceCandyB(1, 2),
      NORMAL: sliceCandyB(2, 2),
    };

    // Slice 2x2 TM Discs normalized to uniform 96x96
    const tmW = Math.floor(tmDiscsImg.width / 2);
    const tmH = Math.floor(tmDiscsImg.height / 2);
    const sliceTm = (col: number, row: number) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          tmDiscsImg,
          col * tmW + Math.round(tmW * 0.035),
          row * tmH + Math.round(tmH * 0.035),
          Math.round(tmW * 0.93),
          Math.round(tmH * 0.93),
          232
        ),
        96,
        8
      ).toDataURL('image/png');
    const tmRarityUrls: Record<TmRarity, string> = {
      NORMAL: sliceTm(0, 0),
      RARO: sliceTm(1, 0),
      ÉPICO: sliceTm(0, 1),
      LEGENDARIO: sliceTm(1, 1),
    };

    // Slice 2x2 Timed Boost Icons Sheet
    const bsW = Math.floor(boostsImg.width / 2);
    const bsH = Math.floor(boostsImg.height / 2);
    const sliceBoost = (col: number, row: number) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          boostsImg,
          col * bsW + Math.round(bsW * 0.03),
          row * bsH + Math.round(bsH * 0.03),
          Math.round(bsW * 0.94),
          Math.round(bsH * 0.94),
          234
        ),
        96,
        8
      ).toDataURL('image/png');
    const boostUrls: Record<BoostKind, string> = {
      poke_exp: sliceBoost(0, 0),
      trainer_exp: sliceBoost(1, 0),
      capture: sliceBoost(0, 1),
      shiny: sliceBoost(1, 1),
    };

    const reviveUrls: Record<ReviveKind, string> = {
      revive_50: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(revive50Img, 0, 0, revive50Img.width, revive50Img.height, 232),
        96,
        8
      ).toDataURL('image/png'),
      revive_100: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(revive100Img, 0, 0, revive100Img.width, revive100Img.height, 232),
        96,
        8
      ).toDataURL('image/png'),
    };

    const statusHealUrls: Record<StatusHealKind, string> = {
      burn_heal: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(burnHealImg, 0, 0, burnHealImg.width, burnHealImg.height, 232),
        96,
        8
      ).toDataURL('image/png'),
      antidote: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(antidoteImg, 0, 0, antidoteImg.width, antidoteImg.height, 232),
        96,
        8
      ).toDataURL('image/png'),
    };

    const guildLogos: Record<string, string> = {
      orden_kanto: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          guildKantoImg,
          0,
          0,
          guildKantoImg.width,
          guildKantoImg.height,
          234,
          { defringePasses: 2 }
        ),
        128,
        6
      ).toDataURL('image/png'),
      guardianes_johto: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          guildJohtoImg,
          0,
          0,
          guildJohtoImg.width,
          guildJohtoImg.height,
          234,
          { defringePasses: 2 }
        ),
        128,
        6
      ).toDataURL('image/png'),
      vanguardia_shiny: normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          guildShinyImg,
          0,
          0,
          guildShinyImg.width,
          guildShinyImg.height,
          234,
          { defringePasses: 2 }
        ),
        128,
        6
      ).toDataURL('image/png'),
    };

    const masterKeyUrl = normalizeSquareIconCanvas(
      extractCellWithTransparentBg(
        masterKeyImg,
        0,
        0,
        masterKeyImg.width,
        masterKeyImg.height,
        232,
        { defringePasses: 2 }
      ),
      96,
      8
    ).toDataURL('image/png');

    // Slice 3x2 Stylized Clan Emblem Medals
    const ceW = Math.floor(clanEmblemsImg.width / 3);
    const ceH = Math.floor(clanEmblemsImg.height / 2);
    const sliceClanEmblem = (col: number, row: number) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          clanEmblemsImg,
          col * ceW + Math.round(ceW * 0.03),
          row * ceH + Math.round(ceH * 0.03),
          Math.round(ceW * 0.94),
          Math.round(ceH * 0.94),
          232,
          { defringePasses: 2 }
        ),
        96,
        6
      );
    const clanEmblemCanvases: Record<ClanEmblemId, HTMLCanvasElement> = {
      dragon: sliceClanEmblem(0, 0),
      phoenix: sliceClanEmblem(1, 0),
      crystal: sliceClanEmblem(2, 0),
      shadow: sliceClanEmblem(0, 1),
      crown: sliceClanEmblem(1, 1),
    };
    const clanEmblemUrls: Record<ClanEmblemId, string> = {
      dragon: clanEmblemCanvases.dragon.toDataURL('image/png'),
      phoenix: clanEmblemCanvases.phoenix.toDataURL('image/png'),
      crystal: clanEmblemCanvases.crystal.toDataURL('image/png'),
      shadow: clanEmblemCanvases.shadow.toDataURL('image/png'),
      crown: clanEmblemCanvases.crown.toDataURL('image/png'),
    };

    // Slice 3x3 Main Dock Menu Icons & 3x3 Sub-Menu Dock Icons
    const dmW = Math.floor(dockMainIconsImg.width / 3);
    const dmH = Math.floor(dockMainIconsImg.height / 3);
    const sliceDockMain = (col: number, row: number) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          dockMainIconsImg,
          col * dmW + Math.round(dmW * 0.03),
          row * dmH + Math.round(dmH * 0.03),
          Math.round(dmW * 0.94),
          Math.round(dmH * 0.94),
          232,
          { defringePasses: 2 }
        ),
        112,
        2
      ).toDataURL('image/png');
    const dsW = Math.floor(dockSubIconsImg.width / 3);
    const dsH = Math.floor(dockSubIconsImg.height / 3);
    const sliceDockSub = (col: number, row: number, extraOpts: ExtractBgOptions = {}) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          dockSubIconsImg,
          col * dsW + Math.round(dsW * 0.03),
          row * dsH + Math.round(dsH * 0.03),
          Math.round(dsW * 0.94),
          Math.round(dsH * 0.94),
          extraOpts.cleanInteriorPockets ? 224 : 232,
          { defringePasses: extraOpts.defringePasses ?? 2, ...extraOpts }
        ),
        112,
        2
      ).toDataURL('image/png');
    const sliceRankingTrophyClean = () => {
      const sx = 0 * dsW + Math.round(dsW * 0.03);
      const sy = 2 * dsH + Math.round(dsH * 0.03);
      const sw = Math.round(dsW * 0.94);
      const sh = Math.round(dsH * 0.94);
      const raw = document.createElement('canvas');
      raw.width = sw;
      raw.height = sh;
      const rCtx = raw.getContext('2d')!;
      rCtx.drawImage(dockSubIconsImg, sx, sy, sw, sh, 0, 0, sw, sh);

      const img = rCtx.getImageData(0, 0, sw, sh);
      const d = img.data;
      const visited = new Uint8Array(sw * sh);
      const queue = new Int32Array(sw * sh);
      let head = 0;
      let tail = 0;

      // Flood-fill outer white background AND warm pale-yellow halo outside the dark trophy outline
      const isOuterBgOrGlow = (idx: number) => {
        const p = idx * 4;
        const r = d[p];
        const g = d[p + 1];
        const b = d[p + 2];
        const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        return (
          (r >= 190 && g >= 184 && b >= 120) ||
          (r >= 182 && g >= 182 && b >= 182 && maxDiff < 38)
        );
      };
      const pushBg = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= sw || y >= sh) return;
        const idx = y * sw + x;
        if (!visited[idx] && isOuterBgOrGlow(idx)) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };

      for (let x = 0; x < sw; x++) {
        pushBg(x, 0);
        pushBg(x, sh - 1);
      }
      for (let y = 0; y < sh; y++) {
        pushBg(0, y);
        pushBg(sw - 1, y);
      }
      while (head < tail) {
        const cur = queue[head++];
        d[cur * 4 + 3] = 0;
        const cx = cur % sw;
        const cy = (cur - cx) / sw;
        pushBg(cx + 1, cy);
        pushBg(cx - 1, cy);
        pushBg(cx, cy + 1);
        pushBg(cx, cy - 1);
      }

      // Clear enclosed white/cream pockets inside the trophy handles and pedestal sides
      // while keeping tiny interior specular gleams on the front gold bowl & base.
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          const idx = y * sw + x;
          const p = idx * 4;
          if (d[p + 3] === 0) continue;
          const r = d[p];
          const g = d[p + 1];
          const b = d[p + 2];
          const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
          const inFrontBowlHighlight =
            x >= sw * 0.34 && x <= sw * 0.64 && y >= sh * 0.2 && y <= sh * 0.56;
          const inFrontBaseHighlight =
            x >= sw * 0.36 && x <= sw * 0.64 && y >= sh * 0.76 && y <= sh * 0.91;
          if (inFrontBowlHighlight || inFrontBaseHighlight) continue;

          const inHandleOrSideZone =
            x < sw * 0.32 ||
            x > sw * 0.68 ||
            (y > sh * 0.54 && y < sh * 0.78 && (x < sw * 0.42 || x > sw * 0.58));

          if (inHandleOrSideZone && r >= 170 && g >= 165 && b >= 120) {
            d[p + 3] = 0;
          } else if (r >= 200 && g >= 198 && b >= 175 && maxDiff < 34) {
            d[p + 3] = 0;
          }
        }
      }

      // Defringe 3 passes along edges against transparency so no pale rim sticks to dark outlines
      for (let pass = 0; pass < 3; pass++) {
        const toClear: number[] = [];
        const toSoften: number[] = [];
        for (let y = 1; y < sh - 1; y++) {
          for (let x = 1; x < sw - 1; x++) {
            const idx = y * sw + x;
            const p = idx * 4;
            if (d[p + 3] === 0) continue;
            const hasZeroNeighbor =
              d[(idx - 1) * 4 + 3] === 0 ||
              d[(idx + 1) * 4 + 3] === 0 ||
              d[(idx - sw) * 4 + 3] === 0 ||
              d[(idx + sw) * 4 + 3] === 0;
            if (!hasZeroNeighbor) continue;
            const r = d[p];
            const g = d[p + 1];
            const b = d[p + 2];
            const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
            if ((r >= 182 && g >= 176 && b >= 120) || (r >= 175 && g >= 175 && b >= 170 && maxDiff < 32)) {
              toClear.push(p);
            } else if (r >= 155 && g >= 152 && b >= 120 && maxDiff < 38) {
              toSoften.push(p);
            }
          }
        }
        for (const p of toClear) d[p + 3] = 0;
        for (const p of toSoften) d[p + 3] = Math.min(d[p + 3], 72);
      }

      rCtx.putImageData(img, 0, 0);

      // Trim tight around opaque trophy pixels before normalizing
      let minX = sw,
        minY = sh,
        maxX = 0,
        maxY = 0;
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if (d[(y * sw + x) * 4 + 3] > 28) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX > minX && maxY > minY) {
        const pad = 2;
        const cx0 = Math.max(0, minX - pad);
        const cy0 = Math.max(0, minY - pad);
        const cw = Math.min(sw - cx0, maxX - cx0 + 1 + pad);
        const ch = Math.min(sh - cy0, maxY - cy0 + 1 + pad);
        const trimmed = document.createElement('canvas');
        trimmed.width = cw;
        trimmed.height = ch;
        trimmed.getContext('2d')!.drawImage(raw, cx0, cy0, cw, ch, 0, 0, cw, ch);
        return normalizeSquareIconCanvas(trimmed, 112, 2).toDataURL('image/png');
      }
      return normalizeSquareIconCanvas(raw, 112, 2).toDataURL('image/png');
    };

    const keyFullSquareIcon = (img: HTMLImageElement, targetSize = 112) =>
      normalizeSquareIconCanvas(
        extractCellWithTransparentBg(img, 0, 0, img.width, img.height, 232, {
          defringePasses: 2,
        }),
        targetSize,
        2
      ).toDataURL('image/png');

    const rankMedalUrls: Record<1 | 2 | 3, string> = {
      1: keyFullSquareIcon(rankMedal1Img, 120),
      2: keyFullSquareIcon(rankMedal2Img, 120),
      3: keyFullSquareIcon(rankMedal3Img, 120),
    };

    const arenaStageUrl = arenaBattleStageSrc;
    const arenaComicVsUrl = arenaComicRivalrySrc;

    const vipTierUrls: Record<VipTierId, string> = {
      bronze: keyFullSquareIcon(vipBronzeImg, 128),
      gold: keyFullSquareIcon(vipGoldImg, 128),
      diamond: keyFullSquareIcon(vipDiamondImg, 128),
    };

    const dockIconUrls = {
      pokemon: sliceDockMain(0, 0),
      bag: sliceDockMain(1, 0),
      mail: sliceDockMain(2, 0),
      shop: sliceDockMain(0, 1),
      hunt: sliceDockMain(1, 1),
      city: sliceDockMain(2, 1),
      compete: sliceDockMain(0, 2),
      calendar: sliceDockMain(1, 2),
      pass: sliceDockMain(2, 2),
      sub_sheet: sliceDockSub(0, 0),
      sub_team: sliceDockSub(1, 0),
      sub_heal: sliceDockSub(2, 0),
      sub_village: sliceDockSub(0, 1),
      sub_market: keyFullSquareIcon(marketDockIconImg, 112),
      sub_clan: sliceDockSub(1, 1),
      sub_guild: sliceDockSub(2, 1),
      sub_ranking: sliceRankingTrophyClean(),
      sub_league: sliceDockSub(1, 2),
      sub_arena: sliceDockSub(2, 2),
      sub_vip: keyFullSquareIcon(vipDockIconImg, 112),
      sub_friends: keyFullSquareIcon(friendsDockIconImg, 112),
      sub_missions: keyFullSquareIcon(missionsDockIconImg, 112),
      sub_fusion: keyFullSquareIcon(fusionDockIconImg, 112),
      sub_vote: keyFullSquareIcon(voteDockIconImg, 112),
      sub_profession: '',
      league_hud: keyFullSquareIcon(leagueHudIconImg, 120),
    };

    const goldCoinUrl = extractCircularDarkBgEmblem(goldCoinImg, 96, 4).toDataURL('image/png');
    const bossEventIconUrl = extractCircularDarkBgEmblem(bossEventImg, 112, 2).toDataURL('image/png');

    const hudBannerUrls: Record<HeroBannerId, string> = {
      default: '',
      blizzard: hudBannerBlizzardSrc,
      lava: hudBannerLavaSrc,
      meadow: hudBannerMeadowSrc,
      dark_storm: hudBannerDarkStormSrc,
      meteor_shower: hudBannerMeteorSrc,
      christmas_eve: hudBannerChristmasSrc,
    };

    const sliceGridIcon = (
      sheet: HTMLImageElement,
      cols: number,
      rows: number,
      col: number,
      row: number,
      inset = 0.055,
      size = 96,
      pad = 4
    ) => {
      const cw = Math.floor(sheet.width / cols);
      const ch = Math.floor(sheet.height / rows);
      return normalizeSquareIconCanvas(
        extractCellWithTransparentBg(
          sheet,
          col * cw + Math.round(cw * inset),
          row * ch + Math.round(ch * inset),
          Math.round(cw * (1 - inset * 2)),
          Math.round(ch * (1 - inset * 2)),
          232,
          { defringePasses: 2 }
        ),
        size,
        pad
      ).toDataURL('image/png');
    };

    const hudMenuIconUrls: LoadedGameAssets['hudMenuIconUrls'] = {
      wardrobe: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 0, 0, 0.06, 96, 4),
      settings: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 1, 0, 0.06, 96, 4),
      pokedex: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 2, 0, 0.06, 96, 4),
      atlas: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 0, 1, 0.06, 96, 4),
      wiki: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 1, 1, 0.06, 96, 4),
      zoom_out: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 2, 1, 0.06, 96, 4),
      zoom_in: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 0, 2, 0.06, 96, 4),
      hunt_target: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 1, 2, 0.06, 96, 4),
      heal_shield: sliceGridIcon(hudMenuIconsSheetImg, 3, 3, 2, 2, 0.06, 96, 4),
    };

    const seasonIconUrls: Record<SeasonId, string> = {
      spring: sliceGridIcon(seasonIconsSheetImg, 2, 2, 0, 0, 0.055, 96, 4),
      summer: sliceGridIcon(seasonIconsSheetImg, 2, 2, 1, 0, 0.055, 96, 4),
      autumn: sliceGridIcon(seasonIconsSheetImg, 2, 2, 0, 1, 0.055, 96, 4),
      winter: sliceGridIcon(seasonIconsSheetImg, 2, 2, 1, 1, 0.055, 96, 4),
    };

    const weatherIconUrls: Record<WeatherId, string> = {
      sunny: sliceGridIcon(weatherIconsSheetImg, 3, 3, 0, 0, 0.06, 96, 4),
      rain: sliceGridIcon(weatherIconsSheetImg, 3, 3, 1, 0, 0.06, 96, 4),
      storm: sliceGridIcon(weatherIconsSheetImg, 3, 3, 2, 0, 0.06, 96, 4),
      snow: sliceGridIcon(weatherIconsSheetImg, 3, 3, 0, 1, 0.06, 96, 4),
      wind: sliceGridIcon(weatherIconsSheetImg, 3, 3, 1, 1, 0.06, 96, 4),
      clear: sliceGridIcon(weatherIconsSheetImg, 3, 3, 2, 1, 0.06, 96, 4),
    };

    const essenceUrls: Record<ElementType, string> = {
      PLANTA: createEssenceCrystalUrl('PLANTA'),
      FUEGO: createEssenceCrystalUrl('FUEGO'),
      AGUA: createEssenceCrystalUrl('AGUA'),
      ELÉCTRICO: createEssenceCrystalUrl('ELÉCTRICO'),
      VOLADOR: createEssenceCrystalUrl('VOLADOR'),
      BICHO: createEssenceCrystalUrl('BICHO'),
      VENENO: createEssenceCrystalUrl('VENENO'),
      TIERRA: createEssenceCrystalUrl('TIERRA'),
      ROCA: createEssenceCrystalUrl('ROCA'),
      PSÍQUICO: createEssenceCrystalUrl('PSÍQUICO'),
      HIELO: createEssenceCrystalUrl('HIELO'),
      DRAGÓN: createEssenceCrystalUrl('DRAGÓN'),
      FANTASMA: createEssenceCrystalUrl('FANTASMA'),
      SINIESTRO: createEssenceCrystalUrl('SINIESTRO'),
      ACERO: createEssenceCrystalUrl('ACERO'),
      LUCHA: createEssenceCrystalUrl('LUCHA'),
      HADA: createEssenceCrystalUrl('HADA'),
      NORMAL: createEssenceCrystalUrl('NORMAL'),
    };

    const santaCandyUrls: Record<SantaCandyKind, string> = {
      candy_mint: createSantaCandyIconUrl('candy_mint'),
      candy_star: createSantaCandyIconUrl('candy_star'),
      candy_ruby: createSantaCandyIconUrl('candy_ruby'),
    };

    const sliceOutlinedGridIcon = (
      sheet: HTMLImageElement,
      cols: number,
      rows: number,
      col: number,
      row: number,
      inset = 0.03,
      size = 96,
      pad = 4,
      cleanEnclosedPockets = false
    ) => {
      const cw = Math.floor(sheet.width / cols);
      const ch = Math.floor(sheet.height / rows);
      return normalizeSquareIconCanvas(
        extractCleanOutlinedIcon(
          sheet,
          col * cw + Math.round(cw * inset),
          row * ch + Math.round(ch * inset),
          Math.round(cw * (1 - inset * 2)),
          Math.round(ch * (1 - inset * 2)),
          cleanEnclosedPockets
        ),
        size,
        pad
      ).toDataURL('image/png');
    };

    const materialUrls: Record<ProfessionMaterialId, string> = {
      mat_tela_seda: sliceOutlinedGridIcon(professionMaterialsSheetImg, 3, 2, 0, 0, 0.03, 96, 5, false),
      mat_tinte_espectral: sliceOutlinedGridIcon(professionMaterialsSheetImg, 3, 2, 1, 0, 0.03, 96, 5, false),
      mat_hilo_oro: sliceOutlinedGridIcon(professionMaterialsSheetImg, 3, 2, 2, 0, 0.03, 96, 5, false),
      mat_nucleo_energia: sliceOutlinedGridIcon(professionMaterialsSheetImg, 3, 2, 0, 1, 0.03, 96, 5, false),
      mat_chatarra_acero: sliceOutlinedGridIcon(professionMaterialsSheetImg, 3, 2, 1, 1, 0.03, 96, 5, false),
      mat_cristal_forja: sliceOutlinedGridIcon(professionMaterialsSheetImg, 3, 2, 2, 1, 0.03, 96, 5, false),
    };

    const professionIconUrls: Record<'guild' | ProfessionId, string> = {
      guild: sliceOutlinedGridIcon(professionIconsSheetImg, 2, 2, 0, 0, 0.025, 112, 4, true),
      stylist: sliceOutlinedGridIcon(professionIconsSheetImg, 2, 2, 1, 0, 0.025, 112, 4, true),
      inventor: sliceOutlinedGridIcon(professionIconsSheetImg, 2, 2, 0, 1, 0.025, 112, 4, true),
      scientist: sliceOutlinedGridIcon(professionIconsSheetImg, 2, 2, 1, 1, 0.025, 112, 4, true),
    };
    dockIconUrls.sub_profession = professionIconUrls.guild;

    const loadedResult: LoadedGameAssets = {
      groundGrass,
      roads: {
        road1_grass,
        road2_grass,
        road3_grass,
        road4_grass,
        road5_grass,
        road1_ground,
        road2_ground,
        road3_ground,
        road4_ground,
        road5_ground,
      },
      bridges,
      stoneVBridge: buildSeamlessStoneVerticalBridge(bridges),
      assetsSource,
      waters: { water1, water8, water14 },
      trees,
      sanctuary,
      buildings,
      props,
      stamps,
      groundTiles,
      items,
      itemUrls,
      stoneUrls,
      heldUrls,
      berryUrls,
      skillIconUrls,
      tmIconUrls,
      moveIconUrls,
      candyUrls,
      santaCandyUrls,
      tmRarityUrls,
      boostUrls,
      reviveUrls,
      statusHealUrls,
      masterKeyUrl,
      guildLogos,
      arenaStageUrl,
      arenaComicVsUrl,
      vipTierUrls,
      rankMedalUrls,
      clanEmblemCanvases,
      clanEmblemUrls,
      goldCoinUrl,
      bossEventIconUrl,
      hudBannerUrls,
      hudMenuIconUrls,
      seasonIconUrls,
      weatherIconUrls,
      essenceUrls,
      materialUrls,
      professionIconUrls,
      dockIconUrls,
      characters,
      welcomeBetaBgUrl: welcomeBetaBgSrc,
      heroSprites,
      heroPortraitUrls,
      heroOutfitSprites,
      heroOutfitPortraits,
      propUrls,
      vfxBank,
    };
    onProgress?.(100);
    return loadedResult;
  })();

  return cachedAssetsPromise;
}

export function resolveHuntDropIconUrl(
  entry: Pick<HuntSessionDropEntry, 'kind' | 'id' | 'element'>,
  assets: LoadedGameAssets
): string {
  if (entry.kind === 'ball') {
    const ballKey = entry.id as keyof typeof assets.itemUrls;
    return assets.itemUrls[ballKey] ?? assets.itemUrls.poke;
  }
  if (entry.kind === 'potion') {
    return entry.id === 'super_potion' ? assets.itemUrls.super_potion : assets.itemUrls.potion;
  }
  if (entry.kind === 'stone') {
    return assets.stoneUrls[entry.id as EvoStoneId] ?? assets.dockIconUrls.bag;
  }
  if (entry.kind === 'essence') {
    return (entry.element && assets.essenceUrls?.[entry.element]) || assets.dockIconUrls.bag;
  }
  if (entry.kind === 'candy') {
    return (entry.element && assets.candyUrls?.[entry.element]) || assets.dockIconUrls.bag;
  }
  if (entry.kind === 'santa_candy') {
    return (
      assets.santaCandyUrls?.[entry.id as SantaCandyKind] ??
      assets.propUrls.santa_claus ??
      assets.dockIconUrls.bag
    );
  }
  if (entry.kind === 'berry') {
    return assets.berryUrls?.[entry.id as BerryId] || assets.dockIconUrls.bag;
  }
  if (entry.kind === 'tm') {
    return resolveSkillIconUrl(assets, entry.id, entry.element ?? 'NORMAL');
  }
  if (entry.kind === 'key') {
    return assets.masterKeyUrl;
  }
  if (entry.kind === 'material') {
    if (assets.materialUrls?.[entry.id as ProfessionMaterialId]) {
      return assets.materialUrls[entry.id as ProfessionMaterialId];
    }
    if (entry.id === 'mat_chatarra_acero') return assets.stoneUrls.stone_metal ?? assets.dockIconUrls.bag;
    if (entry.id === 'mat_nucleo_energia') return assets.essenceUrls?.ELÉCTRICO ?? assets.dockIconUrls.bag;
    if (entry.id === 'mat_tinte_espectral') return assets.essenceUrls?.FANTASMA ?? assets.dockIconUrls.bag;
    if (entry.id === 'mat_hilo_oro') return assets.goldCoinUrl;
    if (entry.id === 'mat_cristal_forja') return assets.stoneUrls.stone_shiny ?? assets.dockIconUrls.bag;
    return assets.essenceUrls?.PLANTA ?? assets.dockIconUrls.bag;
  }
  return assets.dockIconUrls.bag;
}
