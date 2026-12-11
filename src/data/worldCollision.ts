import {
  BiomeStampKind,
  BiomeStampPlacement,
  HuntZoneDef,
  RiverChannel,
  RoadPoint,
  RoadSegment,
  WalkableShallowZone,
} from './gameTypes';

export const STAMP_SPRITE_BASE_SIZE = 512;

export const GROUND_POOL_STAMPS: ReadonlySet<BiomeStampKind> = new Set([
  'lava_pool',
  'coral_pool',
]);

export const STAMP_FOOTPRINT_METRICS: Record<
  BiomeStampKind,
  { halfW: number; topH: number; botTrim: number }
> = {
  lava_rock: { halfW: 0.44, topH: 0.88, botTrim: 0.08 },
  lava_pool: { halfW: 0.44, topH: 0.82, botTrim: 0.1 },
  obsidian_spire: { halfW: 0.44, topH: 0.9, botTrim: 0.06 },
  lava_arch: { halfW: 0.46, topH: 0.88, botTrim: 0.06 },
  ice_sheet: { halfW: 0.45, topH: 0.45, botTrim: 0.0 },
  ice_crystals: { halfW: 0.4, topH: 0.88, botTrim: 0.06 },
  frost_boulder: { halfW: 0.44, topH: 0.82, botTrim: 0.08 },
  ice_obelisk: { halfW: 0.28, topH: 0.88, botTrim: 0.05 },
  lily_shallows: { halfW: 0.45, topH: 0.45, botTrim: 0.0 },
  coral_pool: { halfW: 0.44, topH: 0.88, botTrim: 0.06 },
  tall_thicket: { halfW: 0.45, topH: 0.45, botTrim: 0.0 },
  moss_monolith: { halfW: 0.46, topH: 0.9, botTrim: 0.04 },
  cliff_moss: { halfW: 0.46, topH: 0.88, botTrim: 0.06 },
  volcanic_rim: { halfW: 0.46, topH: 0.86, botTrim: 0.08 },
  glacier_ridge: { halfW: 0.46, topH: 0.84, botTrim: 0.08 },
  river_rocks: { halfW: 0.45, topH: 0.85, botTrim: 0.06 },
};

export function getRiverCenterAt(rv: RiverChannel, alongCoord: number): number {
  const amp = rv.curveAmp ?? 0;
  const freq = rv.curveFreq ?? 2.0;
  const phase = rv.curvePhase ?? 0;
  if (rv.h > rv.w) {
    const t = Math.max(0, Math.min(1, (alongCoord - rv.y) / Math.max(1, rv.h)));
    const base = rv.x + rv.w * 0.5;
    if (amp === 0) return base;
    return (
      base +
      amp * Math.sin(t * Math.PI * freq + phase) +
      amp * 0.24 * Math.cos(t * Math.PI * (freq * 2.05) - phase * 0.8)
    );
  } else {
    const t = Math.max(0, Math.min(1, (alongCoord - rv.x) / Math.max(1, rv.w)));
    const base = rv.y + rv.h * 0.5;
    if (amp === 0) return base;
    return (
      base +
      amp * Math.sin(t * Math.PI * freq + phase) +
      amp * 0.22 * Math.cos(t * Math.PI * (freq * 2.05) - phase * 0.8)
    );
  }
}

export function getRiverHalfThicknessAt(rv: RiverChannel, alongCoord: number): number {
  const amp = rv.curveAmp ?? 0;
  const phase = rv.curvePhase ?? 0;
  if (rv.h > rv.w) {
    const t = Math.max(0, Math.min(1, (alongCoord - rv.y) / Math.max(1, rv.h)));
    const mod = amp !== 0 ? 1 + 0.13 * Math.sin(t * Math.PI * 3.4 + phase * 1.3) : 1;
    return rv.w * 0.5 * mod;
  } else {
    const t = Math.max(0, Math.min(1, (alongCoord - rv.x) / Math.max(1, rv.w)));
    const mod = amp !== 0 ? 1 + 0.13 * Math.sin(t * Math.PI * 3.4 + phase * 1.3) : 1;
    return rv.h * 0.5 * mod;
  }
}

export function isPointInRiverChannel(
  rv: RiverChannel,
  x: number,
  y: number,
  pad = 0
): boolean {
  if (rv.shape === 'pond') {
    const cx = rv.x + rv.w * 0.5;
    const cy = rv.y + rv.h * 0.5;
    const rx = Math.max(1, rv.w * 0.5 + pad);
    const ry = Math.max(1, rv.h * 0.5 + pad);
    const dx = x - cx;
    const dy = y - cy;
    const ang = Math.atan2(dy, dx);
    const phase = rv.curvePhase ?? 0;
    const mod =
      1 +
      0.08 * Math.sin(ang * 3 + phase) +
      0.05 * Math.cos(ang * 5 - phase * 1.4);
    const nx = dx / (rx * mod);
    const ny = dy / (ry * mod);
    return nx * nx + ny * ny <= 1;
  }

  if (rv.h > rv.w) {
    if (y < rv.y - pad || y > rv.y + rv.h + pad) return false;
    const cy = Math.max(rv.y, Math.min(rv.y + rv.h, y));
    const center = getRiverCenterAt(rv, cy);
    const halfW = getRiverHalfThicknessAt(rv, cy);
    return Math.abs(x - center) <= halfW + pad;
  }

  if (x < rv.x - pad || x > rv.x + rv.w + pad) return false;
  const cx = Math.max(rv.x, Math.min(rv.x + rv.w, x));
  const center = getRiverCenterAt(rv, cx);
  const halfH = getRiverHalfThicknessAt(rv, cx);
  return Math.abs(y - center) <= halfH + pad;
}

export function buildRiverPolygonPoints(
  rv: RiverChannel,
  pad = 0,
  steps = 44
): RoadPoint[] {
  if (rv.shape === 'pond') {
    const cx = rv.x + rv.w * 0.5;
    const cy = rv.y + rv.h * 0.5;
    const rx = Math.max(8, rv.w * 0.5 + pad);
    const ry = Math.max(8, rv.h * 0.5 + pad);
    const phase = rv.curvePhase ?? 0;
    const pts: RoadPoint[] = [];
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const mod =
        1 +
        0.08 * Math.sin(ang * 3 + phase) +
        0.05 * Math.cos(ang * 5 - phase * 1.4);
      pts.push({
        x: cx + Math.cos(ang) * rx * mod,
        y: cy + Math.sin(ang) * ry * mod,
      });
    }
    return pts;
  }

  const ptsLeft: RoadPoint[] = [];
  const ptsRight: RoadPoint[] = [];
  if (rv.h > rv.w) {
    const y0 = rv.y - pad;
    const y1 = rv.y + rv.h + pad;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const y = y0 + (y1 - y0) * frac;
      const cy = Math.max(rv.y, Math.min(rv.y + rv.h, y));
      const c = getRiverCenterAt(rv, cy);
      const hw = getRiverHalfThicknessAt(rv, cy) + pad;
      ptsLeft.push({ x: c - hw, y });
      ptsRight.push({ x: c + hw, y });
    }
  } else {
    const x0 = rv.x - pad;
    const x1 = rv.x + rv.w + pad;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const x = x0 + (x1 - x0) * frac;
      const cx = Math.max(rv.x, Math.min(rv.x + rv.w, x));
      const c = getRiverCenterAt(rv, cx);
      const hh = getRiverHalfThicknessAt(rv, cx) + pad;
      ptsLeft.push({ x, y: c - hh });
      ptsRight.push({ x, y: c + hh });
    }
  }
  return [...ptsLeft, ...ptsRight.reverse()];
}

export function buildOrganicBlobPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  steps = 28
): RoadPoint[] {
  const pts: RoadPoint[] = [];
  for (let i = 0; i < steps; i++) {
    const ang = (i / steps) * Math.PI * 2;
    const mod =
      1 +
      0.085 * Math.sin(ang * 3 + seed) +
      0.055 * Math.cos(ang * 5 - seed * 1.7) +
      0.03 * Math.sin(ang * 7 + seed * 0.6);
    pts.push({
      x: cx + Math.cos(ang) * rx * mod,
      y: cy + Math.sin(ang) * ry * mod,
    });
  }
  return pts;
}

export function isPointInShallowZone(
  sh: WalkableShallowZone,
  x: number,
  y: number,
  pad = 0
): boolean {
  if (sh.shape === 'rect') {
    return (
      x > sh.x - pad &&
      x < sh.x + sh.w + pad &&
      y > sh.y - pad &&
      y < sh.y + sh.h + pad
    );
  }
  const cx = sh.x + sh.w * 0.5;
  const cy = sh.y + sh.h * 0.5;
  const rx = Math.max(12, sh.w * 0.5 + pad);
  const ry = Math.max(12, sh.h * 0.5 + pad);
  const dx = x - cx;
  const dy = y - cy;
  const ang = Math.atan2(dy, dx);
  const seed = (sh.x * 0.013 + sh.y * 0.019) % (Math.PI * 2);
  const mod =
    1 +
    0.085 * Math.sin(ang * 3 + seed) +
    0.055 * Math.cos(ang * 5 - seed * 1.7);
  const nx = dx / (rx * mod);
  const ny = dy / (ry * mod);
  return nx * nx + ny * ny <= 1;
}

export function distanceToPolyline(points: RoadPoint[], x: number, y: number): number {
  if (points.length === 0) return Infinity;
  if (points.length === 1) return Math.hypot(x - points[0].x, y - points[0].y);
  let minD = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const lenSq = vx * vx + vy * vy;
    let t = 0;
    if (lenSq > 0.001) {
      t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / lenSq));
    }
    const px = a.x + vx * t;
    const py = a.y + vy * t;
    const d = Math.hypot(x - px, y - py);
    if (d < minD) minD = d;
  }
  return minD;
}

export function isPointOnRoadSegment(rd: RoadSegment, x: number, y: number): boolean {
  if (rd.kind === 'trail' && rd.points && rd.points.length >= 2) {
    const halfW = (rd.width ?? 64) * 0.52;
    return distanceToPolyline(rd.points, x, y) <= halfW;
  }
  if (rd.kind === 'hstrip') {
    const xEnd = rd.x2 ?? rd.x + 400;
    return x >= rd.x - 16 && x <= xEnd + 16 && Math.abs(y - rd.y) <= 28;
  }
  if (rd.kind === 'vstrip') {
    const yEnd = rd.y2 ?? rd.y + 400;
    return y >= rd.y - 16 && y <= yEnd + 16 && Math.abs(x - rd.x) <= 24;
  }
  return Math.abs(x - rd.x) <= 44 && Math.abs(y - rd.y) <= 44;
}

export function getStampBlockBox(
  st: BiomeStampPlacement,
  pad: { x?: number; top?: number; bot?: number } = {}
): { left: number; right: number; top: number; bottom: number } {
  const sc = st.scale ?? 0.64;
  const dw = STAMP_SPRITE_BASE_SIZE * sc;
  const dh = STAMP_SPRITE_BASE_SIZE * sc;
  const m = STAMP_FOOTPRINT_METRICS[st.kind] ?? { halfW: 0.45, topH: 0.88, botTrim: 0.06 };
  const padX = pad.x ?? 34;
  const padTop = pad.top ?? 18;
  const padBot = pad.bot ?? 26;
  return {
    left: st.x - dw * m.halfW - padX,
    right: st.x + dw * m.halfW + padX,
    top: st.y - dh * m.topH - padTop,
    bottom: st.y - dh * m.botTrim + padBot,
  };
}

export function isBlockedForPokemon(zone: HuntZoneDef, x: number, y: number): boolean {
  if (
    x < 280 ||
    x > zone.worldWidth - 280 ||
    y < 260 ||
    y > zone.worldHeight - 250
  ) {
    return true;
  }

  for (const rv of zone.rivers) {
    if (isPointInRiverChannel(rv, x, y, 75)) {
      return true;
    }
  }

  for (const sh of zone.walkableShallows ?? []) {
    if (sh.kind === 'thicket' && isPointInShallowZone(sh, x, y, 40)) {
      return true;
    }
  }

  for (const st of zone.stamps ?? []) {
    if (st.walkable) continue;
    const box = getStampBlockBox(st);
    if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) {
      return true;
    }
  }

  for (const t of zone.trees) {
    const k = (t.scale ?? 1.35) / 1.35;
    if (
      Math.abs(x - t.x) < Math.round(94 * k) &&
      y > t.y - Math.round(156 * k) &&
      y < t.y + 36
    ) {
      return true;
    }
  }

  for (const b of zone.bushes) {
    const k = (b.scale ?? 2.0) / 2.0;
    if (
      Math.abs(x - b.x) < Math.round(72 * k) &&
      y > b.y - Math.round(86 * k) &&
      y < b.y + 34
    ) {
      return true;
    }
  }

  for (const p of zone.props) {
    if (Math.abs(x - p.x) < 88 && y > p.y - 104 && y < p.y + 42) {
      return true;
    }
  }

  return false;
}
