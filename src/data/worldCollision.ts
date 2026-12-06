import { BiomeStampKind, BiomeStampPlacement, HuntZoneDef } from './gameTypes';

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
    if (
      x > rv.x - 75 &&
      x < rv.x + rv.w + 75 &&
      y > rv.y - 75 &&
      y < rv.y + rv.h + 75
    ) {
      return true;
    }
  }

  for (const sh of zone.walkableShallows ?? []) {
    if (sh.kind === 'thicket') {
      if (
        x > sh.x - 45 &&
        x < sh.x + sh.w + 45 &&
        y > sh.y - 45 &&
        y < sh.y + sh.h + 45
      ) {
        return true;
      }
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
