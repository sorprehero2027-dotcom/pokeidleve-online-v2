import {
  BallThrowEffect,
  CombatEffect,
  ElementType,
  FacingDirection,
  MountId,
  TrainerAuraId,
} from '../data/gameTypes';
import { ELEMENT_COLORS } from '../data/worldData';
import type { LoadedGameAssets } from './spriteLoader';

export function drawTrainerPowerAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spriteH: number,
  auraId: TrainerAuraId | undefined,
  nowMs: number,
  layer: 'back' | 'front'
) {
  if (!auraId || auraId === 'none') return;

  const scale = Math.max(0.75, spriteH / 70);
  const pxUnit = Math.max(2, Math.round(2.4 * scale));
  const snap = (v: number) => Math.round(v / pxUnit) * pxUnit;

  const SHADOW_AURA_THEMES: Partial<
    Record<
      TrainerAuraId,
      {
        groundFill: string;
        groundOuter: string;
        groundInner: string;
        spineEven: string;
        spineOdd: string;
        bodyFill: string;
        bodyStroke: string;
        coreFilament: string;
        sparkFill: string;
        sparkStrokeEven: string;
        sparkStrokeOdd: string;
        tendrilDark: string;
        tendrilRim: string;
      }
    >
  > = {
    power_obsidian: {
      groundFill: 'rgba(3, 5, 10, 0.52)',
      groundOuter: '#cbd5e1',
      groundInner: '#05070c',
      spineEven: '#e2e8f0',
      spineOdd: '#94a3b8',
      bodyFill: '#05070b',
      bodyStroke: '#1e293b',
      coreFilament: '#e2e8f0',
      sparkFill: '#05070b',
      sparkStrokeEven: '#cbd5e1',
      sparkStrokeOdd: '#475569',
      tendrilDark: '#040609',
      tendrilRim: '#e2e8f0',
    },
    shadow_blue: {
      groundFill: 'rgba(8, 22, 58, 0.52)',
      groundOuter: '#7dd3fc',
      groundInner: '#0a1f5c',
      spineEven: '#bae6fd',
      spineOdd: '#38bdf8',
      bodyFill: '#0a2263',
      bodyStroke: '#2563eb',
      coreFilament: '#93c5fd',
      sparkFill: '#0f2b7a',
      sparkStrokeEven: '#7dd3fc',
      sparkStrokeOdd: '#3b82f6',
      tendrilDark: '#071b4f',
      tendrilRim: '#7dd3fc',
    },
    shadow_red: {
      groundFill: 'rgba(52, 6, 14, 0.54)',
      groundOuter: '#fda4af',
      groundInner: '#5e0814',
      spineEven: '#fecdd3',
      spineOdd: '#f87171',
      bodyFill: '#5a0814',
      bodyStroke: '#dc2626',
      coreFilament: '#fda4af',
      sparkFill: '#7f1d1d',
      sparkStrokeEven: '#fecaca',
      sparkStrokeOdd: '#ef4444',
      tendrilDark: '#4c0510',
      tendrilRim: '#fda4af',
    },
    shadow_fuchsia: {
      groundFill: 'rgba(56, 7, 52, 0.54)',
      groundOuter: '#f5d0fe',
      groundInner: '#6b0a5e',
      spineEven: '#fae8ff',
      spineOdd: '#f472b6',
      bodyFill: '#640858',
      bodyStroke: '#d946ef',
      coreFilament: '#f5d0fe',
      sparkFill: '#86198f',
      sparkStrokeEven: '#fae8ff',
      sparkStrokeOdd: '#ec4899',
      tendrilDark: '#4a044e',
      tendrilRim: '#f5d0fe',
    },
  };

  const shadowTheme = SHADOW_AURA_THEMES[auraId];
  if (shadowTheme) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;

    const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.0055);
    const rx = (23 + pulse * 3) * scale;
    const ry = (8.5 + pulse * 1.3) * scale;

    if (layer === 'back') {
      // Sleek undulating ground vortex ring with razor shadow core + softly translucent lines
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = shadowTheme.groundFill;
      ctx.beginPath();
      ctx.ellipse(x, y - 1, rx * 0.96, ry * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = shadowTheme.groundOuter;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = Math.max(1.1, 1.35 * scale);
      ctx.beginPath();
      ctx.ellipse(x, y - 1, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = shadowTheme.groundInner;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = Math.max(2.2, 2.7 * scale);
      ctx.beginPath();
      ctx.ellipse(x, y - 1, rx * 0.84, ry * 0.82, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 6 fine, sharply defined undulating serpentine ribbons curving gracefully upward
      const ribbons = [
        { baseOff: -18, h: 48, amp: 5.5, freq: 0.14, phase: 0.0, w: 3.4 },
        { baseOff: -11, h: 62, amp: 4.8, freq: 0.12, phase: 1.1, w: 4.0 },
        { baseOff: -4, h: 70, amp: 3.6, freq: 0.11, phase: 2.3, w: 3.8 },
        { baseOff: 4, h: 68, amp: 3.6, freq: 0.11, phase: 3.7, w: 3.8 },
        { baseOff: 11, h: 60, amp: 4.8, freq: 0.12, phase: 4.8, w: 4.0 },
        { baseOff: 18, h: 46, amp: 5.5, freq: 0.14, phase: 5.6, w: 3.4 },
      ];

      ribbons.forEach((rb, idx) => {
        const flow = nowMs * 0.0052 + rb.phase;
        const steps = 14;
        const maxH = rb.h * scale;
        const leftPts: { px: number; py: number }[] = [];
        const rightPts: { px: number; py: number }[] = [];
        const spinePts: { px: number; py: number }[] = [];

        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const py = y - 2 * scale - t * maxH;
          const wave =
            Math.sin(t * Math.PI * 2.2 - flow) * rb.amp * (0.45 + t * 0.85) * scale +
            Math.cos(t * Math.PI * 3.6 - flow * 1.25) * 1.8 * scale;
          const flare = (rb.baseOff * (1 + t * 0.18)) * scale;
          const cx = x + flare + wave;
          const halfW = Math.max(0.4, (1 - Math.pow(t, 1.35)) * rb.w * scale);
          spinePts.push({ px: cx, py });
          leftPts.push({ px: cx - halfW, py });
          rightPts.push({ px: cx + halfW, py });
        }

        // Outer crisp rim hairline (slightly softer transparency)
        ctx.globalAlpha = 0.38;
        ctx.strokeStyle = idx % 2 === 0 ? shadowTheme.spineEven : shadowTheme.spineOdd;
        ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        spinePts.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        });
        ctx.stroke();

        // Main stylized undulating flame-ribbon polygon
        ctx.globalAlpha = 0.64;
        ctx.fillStyle = shadowTheme.bodyFill;
        ctx.strokeStyle = shadowTheme.bodyStroke;
        ctx.lineWidth = 1.1 * scale;
        ctx.beginPath();
        leftPts.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        });
        for (let i = rightPts.length - 1; i >= 0; i--) {
          ctx.lineTo(rightPts[i].px, rightPts[i].py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Razor-thin luminous core filament running along the inner spine
        ctx.globalAlpha = 0.32;
        ctx.strokeStyle = shadowTheme.coreFilament;
        ctx.lineWidth = Math.max(0.75, 0.9 * scale);
        ctx.beginPath();
        for (let i = 1; i < spinePts.length - 2; i++) {
          const pt = spinePts[i];
          if (i === 1) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        }
        ctx.stroke();
      });
    } else {
      // Fine foreground undulating crescent wisps & crisp diamond sparks
      for (let i = 0; i < 6; i++) {
        const cycle = (nowMs * 0.0017 + i * 0.167) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const wx = x + side * (14 + ((i * 5) % 13)) * scale + Math.sin(cycle * Math.PI * 3 + i) * 3.5 * scale;
        const wy = y - 6 * scale - cycle * 60 * scale;
        const fade = cycle < 0.2 ? cycle / 0.2 : 1 - (cycle - 0.2) / 0.8;
        const r = (2.6 + (i % 2) * 0.9) * scale * Math.max(0.35, 1 - cycle * 0.5);

        ctx.globalAlpha = Math.max(0, fade * 0.68);
        ctx.fillStyle = shadowTheme.sparkFill;
        ctx.strokeStyle = i % 2 === 0 ? shadowTheme.sparkStrokeEven : shadowTheme.sparkStrokeOdd;
        ctx.lineWidth = 1.05 * scale;
        ctx.beginPath();
        ctx.moveTo(wx, wy - r * 1.45);
        ctx.lineTo(wx + r * 0.72, wy);
        ctx.lineTo(wx, wy + r * 1.45);
        ctx.lineTo(wx - r * 0.72, wy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Two fine orbiting curved tendrils skimming the foreground base
      for (let a = 0; a < 2; a++) {
        const ang = nowMs * 0.0036 + a * Math.PI;
        const startA = ang;
        const endA = ang + 0.85;
        ctx.globalAlpha = 0.56;
        ctx.strokeStyle = shadowTheme.tendrilDark;
        ctx.lineWidth = 2.6 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.ellipse(x, y - 1, rx * 0.95, ry * 0.95, 0, startA, endA);
        ctx.stroke();

        ctx.globalAlpha = 0.44;
        ctx.strokeStyle = shadowTheme.tendrilRim;
        ctx.lineWidth = 1.0 * scale;
        ctx.beginPath();
        ctx.ellipse(x, y - 1, rx * 0.95, ry * 0.95, 0, startA + 0.1, endA - 0.1);
        ctx.stroke();
      }
    }

    ctx.restore();
    return;
  }

  const palette =
    auraId === 'power_gold'
      ? { primary: '#d97706', secondary: '#facc15', core: '#fef9c3', rim: '#78350f' }
      : auraId === 'power_crimson'
        ? { primary: '#dc2626', secondary: '#fb923c', core: '#fef08a', rim: '#450a0a' }
        : auraId === 'power_violet'
          ? { primary: '#7c3aed', secondary: '#c084fc', core: '#f5d0fe', rim: '#2e1065' }
          : { primary: '#0284c7', secondary: '#22d3ee', core: '#e0f2fe', rim: '#082f49' };

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (layer === 'back') {
    const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.0065);

    // Dual ground stepped pixel energy ring with crisp dark rim & orbiting runes
    const rx = snap((22 + pulse * 3.5) * scale);
    const ry = snap((8.5 + pulse * 1.4) * scale);
    ctx.strokeStyle = palette.rim;
    ctx.lineWidth = pxUnit * 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = pxUnit * 1.3;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = palette.core;
    ctx.lineWidth = Math.max(1.5, pxUnit * 0.65);
    ctx.beginPath();
    ctx.ellipse(x, y - 1, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = palette.primary;
    ctx.globalAlpha = 0.34 + pulse * 0.12;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, rx * 0.88, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rising crisp pixel-art aura columns & stepped side horns framing trainer (Sprite Fusion Power-Up style, zero sprite blinking)
    const columns = [-19, -12, -5, 0, 5, 12, 19];
    columns.forEach((colOff, idx) => {
      const phase = ((nowMs * 0.0062 + idx * 0.17) % 1);
      const colX = snap(x + colOff * scale);
      const heightProfile = idx === 3 ? 58 : idx === 2 || idx === 4 ? 50 : idx === 1 || idx === 5 ? 41 : 30;
      const maxH = heightProfile * scale;
      const colH = snap(maxH * (0.66 + Math.sin(phase * Math.PI) * 0.36));
      const baseY = snap(y - 2 * scale - phase * 7 * scale);
      const wRim = pxUnit * (idx === 3 ? 5 : idx === 2 || idx === 4 ? 4 : 3);
      const wOuter = Math.max(pxUnit * 2, wRim - pxUnit);
      const wInner = Math.max(pxUnit, wOuter - pxUnit);

      // Dark pixel outline silhouette for crisp definition against grass/lava/ice
      ctx.globalAlpha = 0.52 * (1 - phase * 0.35);
      ctx.fillStyle = palette.rim;
      ctx.fillRect(colX - wRim / 2, baseY - colH * 0.78, wRim, colH * 0.78);

      // Stepped primary & secondary energy flame body
      ctx.globalAlpha = 0.84 * (1 - phase * 0.3);
      ctx.fillStyle = palette.primary;
      ctx.fillRect(colX - wOuter / 2, baseY - colH * 0.76, wOuter, colH * 0.76);
      ctx.fillRect(colX - wInner / 2, baseY - colH, wInner, colH * 0.34);

      ctx.globalAlpha = 0.9 * (1 - phase * 0.28);
      ctx.fillStyle = palette.secondary;
      ctx.fillRect(colX - wInner / 2, baseY - colH * 0.68, wInner, colH * 0.6);

      ctx.globalAlpha = 0.95 * (1 - phase * 0.35);
      ctx.fillStyle = palette.core;
      ctx.fillRect(colX - pxUnit * 0.5, baseY - colH * 0.42, pxUnit, colH * 0.3);
    });
  } else {
    // Crisp foreground base energy crown + upward pixel sparks around aura perimeter
    const baseSparkCount = 4;
    for (let b = 0; b < baseSparkCount; b++) {
      const ang = nowMs * 0.0038 + (b * Math.PI * 2) / baseSparkCount;
      const bx = snap(x + Math.cos(ang) * 20 * scale);
      const by = snap(y - 1 + Math.sin(ang) * 7 * scale);
      ctx.globalAlpha = 0.86;
      ctx.fillStyle = palette.rim;
      ctx.fillRect(bx - pxUnit, by - pxUnit, pxUnit * 2, pxUnit * 2);
      ctx.fillStyle = palette.core;
      ctx.fillRect(bx - pxUnit * 0.5, by - pxUnit * 0.5, pxUnit, pxUnit);
    }

    for (let i = 0; i < 8; i++) {
      const cycle = ((nowMs * 0.0019 + i * 0.125) % 1);
      const side = i % 2 === 0 ? -1 : 1;
      const sx = snap(x + side * (13 + ((i * 5) % 14)) * scale + Math.sin(cycle * 5 + i) * 2 * scale);
      const sy = snap(y - 5 * scale - cycle * 62 * scale);
      const fade = cycle < 0.2 ? cycle / 0.2 : 1 - (cycle - 0.2) / 0.8;

      ctx.globalAlpha = Math.max(0, fade * 0.95);
      ctx.fillStyle = palette.rim;
      ctx.fillRect(sx - pxUnit, sy - pxUnit, pxUnit * 2.3, pxUnit * 2.3);
      ctx.fillStyle = i % 3 === 0 ? palette.core : palette.secondary;
      ctx.fillRect(sx - pxUnit * 0.6, sy - pxUnit * 0.6, pxUnit * 1.4, pxUnit * 1.4);
    }
  }

  ctx.restore();
}

function getTrailVector(facing: FacingDirection): { dx: number; dy: number } {
  switch (facing) {
    case 'left':
      return { dx: 1, dy: 0.08 };
    case 'right':
      return { dx: -1, dy: 0.08 };
    case 'up':
      return { dx: 0, dy: 1 };
    case 'down':
    default:
      return { dx: 0, dy: -1 };
  }
}

/**
 * Subtle built-in Christmas rainbow prism aura & drifting snow-star trail
 * for trainers wearing the Santa / Noel festive outfit.
 */
export function drawSantaRainbowTrailAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spriteH: number,
  facing: FacingDirection,
  isMoving: boolean,
  nowMs: number,
  layer: 'back' | 'front'
): void {
  const scale = Math.max(0.72, spriteH / 76);
  const hue = (nowMs * 0.09) % 360;
  const vec = getTrailVector(facing);

  ctx.save();
  if (layer === 'back') {
    // Soft translucent prism halo under boots
    const rx = (21 + Math.sin(nowMs * 0.005) * 2) * scale;
    const ry = 7.5 * scale;
    const haloGrad = ctx.createRadialGradient(x, y - 2 * scale, 2, x, y - 2 * scale, rx * 1.15);
    haloGrad.addColorStop(0, `hsla(${hue}, 92%, 74%, 0.24)`);
    haloGrad.addColorStop(0.55, `hsla(${(hue + 115) % 360}, 88%, 70%, 0.15)`);
    haloGrad.addColorStop(1, 'hsla(0, 0%, 100%, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, rx * 1.2, ry * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = `hsl(${hue}, 92%, 72%)`;
    ctx.lineWidth = Math.max(1.1, 1.35 * scale);
    ctx.beginPath();
    ctx.ellipse(x, y - 1, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle trailing pastel rainbow ribbon & stardust motes
    const trailSpan = (isMoving ? 34 : 18) * scale;
    for (let i = 0; i < 5; i++) {
      const cycle = (nowMs * (isMoving ? 0.0022 : 0.0012) + i * 0.2) % 1;
      const dist = cycle * trailSpan;
      const sway = Math.sin(cycle * Math.PI * 2.5 + i * 1.3) * 7 * scale;
      const px = x + vec.dx * dist + (facing === 'up' || facing === 'down' ? sway : 0);
      const py =
        y -
        (8 + ((i * 7) % 24)) * scale +
        vec.dy * dist * 0.45 -
        cycle * 14 * scale +
        (facing === 'left' || facing === 'right' ? sway * 0.35 : 0);
      const fade = cycle < 0.2 ? cycle / 0.2 : 1 - (cycle - 0.2) / 0.8;
      const r = (2.1 + (i % 2) * 0.7) * scale * (1 - cycle * 0.35);

      ctx.globalAlpha = Math.max(0, fade * 0.48);
      ctx.fillStyle = `hsl(${(hue + i * 54) % 360}, 95%, 76%)`;
      ctx.beginPath();
      ctx.arc(px, py, r * 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = Math.max(0, fade * 0.72);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px - r * 0.45, py - r * 0.45, r * 0.9, r * 0.9);
    }
  } else {
    // Tiny front festive snowflakes / prism glints
    for (let i = 0; i < 3; i++) {
      const cycle = (nowMs * 0.0014 + i * 0.33) % 1;
      const ang = nowMs * 0.0028 + i * 2.1;
      const px = x + Math.cos(ang) * 16 * scale;
      const py = y - 10 * scale - cycle * 44 * scale;
      const fade = Math.sin(cycle * Math.PI);
      ctx.globalAlpha = Math.max(0, fade * 0.52);
      ctx.fillStyle = i === 1 ? '#fef08a' : `hsl(${(hue + i * 120) % 360}, 92%, 78%)`;
      ctx.beginPath();
      ctx.arc(px, py, 1.6 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Subtle trailing Christmas aurora & snow/gold sparkles emitted behind
 * the Supercar and Christmas Horse mounts.
 */
export function drawMountFestiveTrailAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: FacingDirection,
  mountId: Exclude<MountId, 'none'>,
  isMoving: boolean,
  nowMs: number,
  scale = 1
): void {
  const vec = getTrailVector(facing);
  const hue = (nowMs * 0.08) % 360;
  const originOffset = mountId === 'holiday_convertible' ? 26 * scale : 20 * scale;
  const trailLen = (isMoving ? 48 : 22) * scale;

  ctx.save();
  // Soft festive ribbon aura on ground
  if (isMoving) {
    const startX = x + vec.dx * originOffset;
    const startY = y - 5 * scale + vec.dy * originOffset * 0.35;
    const endX = x + vec.dx * (originOffset + trailLen);
    const endY = y - 5 * scale + vec.dy * (originOffset + trailLen) * 0.35;
    const grad = ctx.createLinearGradient(startX, startY, endX, endY);
    grad.addColorStop(0, `hsla(${hue}, 90%, 70%, 0.28)`);
    grad.addColorStop(0.5, 'rgba(253, 224, 71, 0.18)');
    grad.addColorStop(1, 'rgba(248, 113, 113, 0)');
    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.lineWidth = (mountId === 'holiday_convertible' ? 12 : 10) * scale;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }

  // Sparkling holiday trail motes
  const count = isMoving ? 7 : 4;
  for (let i = 0; i < count; i++) {
    const cycle = (nowMs * (isMoving ? 0.0026 : 0.0012) + i / count) % 1;
    const dist = originOffset * 0.65 + cycle * trailLen;
    const spread = Math.sin(cycle * Math.PI * 2 + i * 1.7) * 9 * scale;
    const px = x + vec.dx * dist + (facing === 'up' || facing === 'down' ? spread : 0);
    const py =
      y -
      (6 + (i % 3) * 5) * scale +
      vec.dy * dist * 0.38 -
      cycle * 10 * scale +
      (facing === 'left' || facing === 'right' ? spread * 0.4 : 0);
    const fade = cycle < 0.2 ? cycle / 0.2 : 1 - (cycle - 0.2) / 0.8;
    const r = (2.2 + (i % 2) * 0.8) * scale * (1 - cycle * 0.35);

    ctx.globalAlpha = Math.max(0, fade * (isMoving ? 0.62 : 0.36));
    ctx.fillStyle =
      i % 3 === 0
        ? '#fde047'
        : i % 3 === 1
          ? `hsl(${(hue + i * 45) % 360}, 92%, 76%)`
          : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

type VfxArchetype =
  | 'vortex_storm'
  | 'beam_cannon'
  | 'slash_cut'
  | 'x_slash'
  | 'claw_rake'
  | 'whip_tail'
  | 'fang_bite'
  | 'lightning_strike'
  | 'wave_surge'
  | 'seismic_rock'
  | 'fire_blast'
  | 'lunar_burst'
  | 'drain_orb'
  | 'orb_projectile'
  | 'bubble_burst'
  | 'martial_impact'
  | 'shadow_phase'
  | 'meteor_nova';

function resolveArchetype(ef: CombatEffect): VfxArchetype {
  const sid = ef.skillId ?? '';
  switch (sid) {
    case 'vendaval':
    case 'ventisca':
    case 'tm03':
    case 'tm33':
    case 'viento_feerico':
      return 'vortex_storm';
    case 'rayo_solar':
    case 'lanzallamas':
    case 'hidrobomba':
    case 'psicorrayo':
    case 'rayo_hielo':
    case 'hiperrayo':
    case 'furia_dragon':
    case 'tm34':
    case 'tinieblas':
    case 'tm44':
    case 'foco_respl':
    case 'pistola_agua':
      return 'beam_cannon';
    case 'tijera_x':
      return 'x_slash';
    case 'garra_dragon':
    case 'garra_umb':
    case 'garra_metal':
      return 'claw_rake';
    case 'tm01':
    case 'hoja_afilada':
    case 'tajo_aereo':
    case 'corte_furia':
    case 'tm29':
    case 'tm40':
    case 'tm49':
    case 'tm14':
    case 'tm17':
    case 'tm36':
      return 'slash_cut';
    case 'latigo_cepa':
    case 'tm08':
    case 'cola_ferrea':
    case 'ataque_ala':
      return 'whip_tail';
    case 'tm05':
    case 'tm32':
    case 'mordisco':
    case 'triturar':
    case 'tm16':
    case 'tm13':
    case 'picotazo_ven':
    case 'puya_nociva':
      return 'fang_bite';
    case 'trueno':
    case 'rayo':
    case 'impactrueno':
    case 'tm10':
    case 'tm11':
    case 'tm12':
      return 'lightning_strike';
    case 'tm09':
    case 'hidropulso':
    case 'pulso_umbrio':
    case 'zumbido':
    case 'tm47':
    case 'tm28':
    case 'tm20':
      return 'wave_surge';
    case 'terremoto':
    case 'tierra_viva':
    case 'tm23':
    case 'tm24':
    case 'avalancha':
    case 'roca_afilada':
    case 'lanzarrocas':
    case 'tm25':
    case 'tm26':
    case 'tm27':
      return 'seismic_rock';
    case 'llamarada':
    case 'tm06':
      return 'fire_blast';
    case 'fuerza_lunar':
    case 'brillo_magico':
      return 'lunar_burst';
    case 'cometa_draco':
    case 'tm30':
    case 'psiquico':
    case 'tm35':
    case 'tm50':
    case 'tm15':
      return 'meteor_nova';
    case 'tm02':
      return 'drain_orb';
    case 'tm07':
      return 'bubble_burst';
    case 'tm37':
    case 'tm38':
    case 'tm39':
    case 'tm41':
      return 'shadow_phase';
    case 'ascuas':
    case 'tm04':
    case 'bomba_lodo':
    case 'tm21':
    case 'tm22':
    case 'bofeton_lodo':
    case 'tm19':
    case 'bola_sombra':
    case 'esfera_aural':
    case 'canto_helado':
    case 'tm31':
    case 'confusion':
    case 'tm48':
      return 'orb_projectile';
    case 'golpe_karate':
    case 'demolicion':
    case 'tm45':
    case 'tm46':
    case 'tm42':
    case 'tm43':
    case 'tm18':
    case 'placaje':
    case 'ataque_rapido':
    case 'tm66':
      return 'martial_impact';
    case 'tm51':
    case 'tm53':
    case 'tm55':
    case 'tm61':
      return 'vortex_storm';
    case 'tm52':
    case 'tm60':
    case 'tm62':
    case 'tm68':
      return 'meteor_nova';
    case 'tm54':
      return 'lightning_strike';
    case 'tm56':
    case 'tm64':
    case 'tm65':
      return 'x_slash';
    case 'tm57':
    case 'tm63':
      return 'shadow_phase';
    case 'tm58':
    case 'tm59':
      return 'seismic_rock';
    case 'tm67':
      return 'lunar_burst';
    case 'tm69':
    case 'tormenta_floral':
    case 'tm73':
    case 'ascenso_draco_sig':
    case 'furia_estratos':
    case 'rafaga_estratos':
    case 'tornado_arena':
      return 'vortex_storm';
    case 'tm70':
    case 'anillo_igneo':
    case 'erupcion_solar':
    case 'fuerza_bruta':
      return 'fire_blast';
    case 'tm71':
    case 'tm74':
    case 'pulso_primigenio_sig':
    case 'marejada_abisal':
    case 'hidrocanon':
    case 'oleaje_espejo':
      return 'wave_surge';
    case 'tm72':
    case 'cometa_acero':
    case 'meteoro_petreo':
    case 'canon_orbital':
    case 'tm76':
    case 'deseo_oculto_sig':
    case 'tm77':
    case 'psicoataque_sig':
    case 'tm78':
    case 'aliento_estelar':
      return 'meteor_nova';
    case 'tm75':
    case 'filo_abismo_sig':
    case 'fisura_tectonica':
    case 'testarazo_acero':
      return 'seismic_rock';
    case 'supernova_volt':
      return 'lightning_strike';
    case 'enjambre_alfa':
    case 'filo_nocturno':
      return 'x_slash';
    case 'marea_acida':
    case 'vacio_espectral':
      return 'shadow_phase';
    case 'distorsion_astral':
    case 'resplandor_prism':
    case 'bola_neblina':
    case 'resplandor':
    case 'destello_real':
    case 'pulso_maximo':
      return 'lunar_burst';
    case 'cero_absoluto':
      return 'vortex_storm';
    case 'planta_feroz':
      return 'whip_tail';
    case 'giga_colapso':
      return 'martial_impact';
    default:
      if (ef.targeting === 'Área') return 'wave_surge';
      return 'orb_projectile';
  }
}

function drawOutlinedStroke(
  ctx: CanvasRenderingContext2D,
  drawPath: () => void,
  width: number,
  fillHex: string,
  outlineHex = '#070b14',
  coreHex = '#ffffff'
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outlineHex;
  ctx.lineWidth = width + 4.5;
  ctx.beginPath();
  drawPath();
  ctx.stroke();

  ctx.strokeStyle = fillHex;
  ctx.lineWidth = width;
  ctx.beginPath();
  drawPath();
  ctx.stroke();

  if (width >= 4) {
    ctx.strokeStyle = coreHex;
    ctx.lineWidth = Math.max(1.8, width * 0.36);
    ctx.beginPath();
    drawPath();
    ctx.stroke();
  }
}

function drawStarSpark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fillHex: string,
  outlineHex = '#090d16'
) {
  ctx.fillStyle = fillHex;
  ctx.strokeStyle = outlineHex;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? radius : radius * 0.34;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawGroundRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  strokeHex: string,
  width: number
) {
  ctx.strokeStyle = '#070b14';
  ctx.lineWidth = width + 3;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = strokeHex;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawAnimatedSprite(
  ctx: CanvasRenderingContext2D,
  frames: HTMLCanvasElement[],
  x: number,
  y: number,
  progress: number,
  targetSize: number,
  rotation = 0,
  loops = 1
) {
  if (!frames || frames.length === 0) return;
  const idx = Math.min(
    frames.length - 1,
    Math.floor(((progress * loops) % 1) * frames.length)
  );
  const frame = frames[idx] ?? frames[0];
  const aspect = frame.width / Math.max(1, frame.height);
  const dw = aspect >= 1 ? targetSize : targetSize * aspect;
  const dh = aspect >= 1 ? targetSize / aspect : targetSize;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y);
  if (rotation !== 0) ctx.rotate(rotation);
  ctx.drawImage(frame, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function drawIceSpellBurst(
  ctx: CanvasRenderingContext2D,
  frames: HTMLCanvasElement[] | undefined,
  tx: number,
  ty: number,
  sx: number,
  sy: number,
  progress: number,
  fade: number,
  isAoE: boolean
) {
  // Inspired by pixel-art ice-spell-effect-01: sharp crystalline ice spears erupting + frost burst + pixel shards
  const groundY = ty + 18;
  drawGroundRing(ctx, tx, groundY, (isAoE ? 28 : 18) + progress * 34, '#38bdf8', 2.8 * fade);
  drawGroundRing(ctx, tx, groundY, 12 + progress * 22, '#e0f2fe', 1.8 * fade);

  const spikeCount = isAoE ? 5 : 3;
  for (let i = 0; i < spikeCount; i++) {
    const offset = (i - (spikeCount - 1) / 2) * (isAoE ? 15 : 13);
    const localP = Math.max(0, Math.min(1, progress * 2.1 - Math.abs(i - 1) * 0.08));
    const h = (isAoE ? 46 : 38) * Math.sin(localP * Math.PI * 0.85);
    const w = i === Math.floor(spikeCount / 2) ? 10 : 7;
    const bx = tx + offset;
    const by = groundY - 2;

    if (h > 4) {
      ctx.fillStyle = '#0c4a6e';
      ctx.beginPath();
      ctx.moveTo(bx - w - 2, by);
      ctx.lineTo(bx, by - h - 3);
      ctx.lineTo(bx + w + 2, by);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(bx - w, by);
      ctx.lineTo(bx, by - h);
      ctx.lineTo(bx + w, by);
      ctx.closePath();
      ctx.fill();

      // Lit icy left facet + snow-white crest
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(bx - w, by);
      ctx.lineTo(bx, by - h);
      ctx.lineTo(bx + 1, by);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 1.5, by - h + 3, 3, Math.max(3, h * 0.35));
    }
  }

  if (frames && frames.length > 0) {
    const travel = Math.min(1, progress * 1.6);
    if (!isAoE && travel < 0.92) {
      drawAnimatedSprite(
        ctx,
        frames,
        sx + (tx - sx) * travel,
        sy + (ty - sy) * travel,
        progress,
        36,
        Math.atan2(ty - sy, tx - sx)
      );
    }
    drawAnimatedSprite(ctx, frames, tx, ty - 6, progress, isAoE ? 54 : 44, progress * 1.4, 2);
  }
}

/**
 * Renders Sprite-Sheet Powered VFX (25+ distinct MTs/skills) with brief crisp impact,
 * falling back smoothly to outlined vector archetypes for any remaining skills.
 */
function tryDrawSheetSkillVfx(
  ctx: CanvasRenderingContext2D,
  ef: CombatEffect,
  progress: number,
  fade: number,
  assets: LoadedGameAssets
): boolean {
  const bank = assets.vfxBank;
  if (!bank) return false;
  const sid = ef.skillId ?? '';
  const tx = ef.x;
  const ty = ef.y - 24;
  const sx = ef.sourceX ?? tx - 85;
  const sy = (ef.sourceY ?? ef.y) - 24;
  const dx = tx - sx;
  const dy = ty - sy;
  const angle = Math.atan2(dy, dx);

  switch (sid) {
    // 1. Corte Cepa / Hoja Afilada
    case 'tm01':
    case 'hoja_afilada': {
      for (let i = 0; i < 3; i++) {
        const tp = Math.max(0, Math.min(1, progress * 1.9 - i * 0.12));
        const px = sx + dx * tp + (i - 1) * 7;
        const py = sy + dy * tp - Math.sin(tp * Math.PI) * 14 + (i - 1) * 4;
        drawAnimatedSprite(ctx, bank.leafBlade, px, py, progress + i * 0.2, 30, angle + progress * 9 + i, 2);
      }
      if (progress > 0.35) {
        drawAnimatedSprite(ctx, bank.leafRing, tx, ty, (progress - 0.35) / 0.65, 52, 0, 1);
      }
      return true;
    }

    // 2. Gigadrenado
    case 'tm02': {
      drawGroundRing(ctx, tx, ty + 14, 16 + progress * 34, '#22c55e', 2.6 * fade);
      drawAnimatedSprite(ctx, bank.leafRing, tx, ty, progress, 56, progress * 4, 2);
      const backP = Math.min(1, progress * 1.2);
      for (let i = 0; i < 4; i++) {
        const t = Math.max(0, Math.min(1, backP - i * 0.1));
        const px = tx + (sx - tx) * t;
        const py = ty + (sy - ty) * t - Math.sin(t * Math.PI) * 20;
        drawAnimatedSprite(ctx, bank.leafBlade.slice(1, 4), px, py, progress, 20, t * 6, 2);
      }
      return true;
    }

    // 3. Lluevehojas / Viento Feérico
    case 'tm03':
    case 'viento_feerico': {
      drawGroundRing(ctx, tx, ty + 16, 18 + progress * 42, sid === 'tm03' ? '#22c55e' : '#f472b6', 2.8 * fade);
      drawAnimatedSprite(ctx, bank.leafRing, tx, ty - 6, progress, 74, progress * 5, 2);
      for (let i = 0; i < 5; i++) {
        const ang = (Math.PI * 2 * i) / 5 + progress * 7;
        const px = tx + Math.cos(ang) * (18 + progress * 24);
        const py = ty - 28 + progress * 34 + Math.sin(ang) * 10;
        if (sid === 'tm03') {
          drawAnimatedSprite(ctx, bank.leafBlade, px, py, progress, 24, ang, 2);
        } else {
          drawStarSpark(ctx, px, py, 5.5 * fade, '#f9a8d4');
        }
      }
      return true;
    }

    // 4. Ascua Ígnea / Ascuas
    case 'tm04':
    case 'ascuas': {
      const travel = Math.min(1, progress * 1.75);
      const px = sx + dx * travel;
      const py = sy + dy * travel - Math.sin(travel * Math.PI) * 14;
      if (travel < 0.9) {
        drawAnimatedSprite(ctx, bank.fireTongue, px, py, progress, 44, angle + Math.PI / 2, 2);
      }
      if (progress > 0.28) {
        drawAnimatedSprite(ctx, bank.fireTongue, tx, ty - 6, (progress - 0.28) / 0.72, 62, 0, 1);
      }
      return true;
    }

    // 5. Envite Ígneo / Lanzallamas / Llamarada
    case 'tm06':
    case 'lanzallamas':
    case 'llamarada': {
      drawGroundRing(ctx, tx, ty + 16, 18 + progress * 40, '#f97316', 3 * fade);
      drawAnimatedSprite(ctx, bank.fireBurst, tx, ty - 10, progress, sid === 'lanzallamas' ? 80 : 90, 0, 1);
      if (sid === 'lanzallamas') {
        const midX = sx + dx * 0.52;
        const midY = sy + dy * 0.52;
        drawAnimatedSprite(ctx, bank.fireTongue, midX, midY, progress, 48, angle + Math.PI / 2, 2);
      }
      return true;
    }

    // 6. Rayo Burbuja
    case 'tm07': {
      const travel = Math.min(1, progress * 1.65);
      for (let i = 0; i < 5; i++) {
        const t = Math.max(0, Math.min(1, travel - i * 0.08));
        const px = sx + dx * t + Math.sin(i * 2 + progress * 8) * 9;
        const py = sy + dy * t - Math.sin(t * Math.PI) * 16 + (i - 2) * 5;
        drawAnimatedSprite(ctx, bank.waterBubble, px, py, progress + i * 0.15, 24 + (i % 2) * 8, 0, 1);
      }
      drawGroundRing(ctx, tx, ty + 12, 14 + progress * 30, '#38bdf8', 2.4 * fade);
      return true;
    }

    // 7. Surf Torrencial / Hidropulso / Hidrobomba
    case 'tm09':
    case 'hidropulso':
    case 'hidrobomba': {
      const wx = sx + dx * Math.min(1, progress * 1.25);
      const wy = sy + dy * Math.min(1, progress * 1.25);
      drawAnimatedSprite(ctx, bank.waterWave, wx, wy - 4, progress, sid === 'tm09' ? 105 : 88, 0, 1);
      drawGroundRing(ctx, tx, ty + 14, 18 + progress * 44, '#0ea5e9', 2.8 * fade);
      return true;
    }

    // 8. Rayo / Trueno / Voltio Cruel / Chispazo
    case 'rayo':
    case 'trueno':
    case 'tm10':
    case 'tm11':
    case 'tm12':
    case 'impactrueno': {
      drawGroundRing(ctx, tx, ty + 16, 16 + progress * 42, '#facc15', 3 * fade);
      drawAnimatedSprite(ctx, bank.lightningBolt.slice(2, 3), tx, ty - 28, progress, 118, 0, 1);
      drawAnimatedSprite(ctx, bank.lightningBolt.slice(0, 2), tx, ty + 6, progress, 52, 0, 3);
      return true;
    }

    // 9. Puya Nociva / Picotazo Venenoso
    case 'puya_nociva':
    case 'picotazo_ven': {
      const tp = Math.min(1, progress * 1.85);
      const px = sx + dx * tp;
      const py = sy + dy * tp;
      if (tp < 0.92) {
        drawAnimatedSprite(ctx, bank.poisonDart, px, py, progress, 42, angle, 2);
      }
      if (progress > 0.3) {
        drawAnimatedSprite(ctx, bank.poisonBurst, tx, ty, (progress - 0.3) / 0.7, 54, progress * 2, 1);
      }
      return true;
    }

    // 10. Ácido Corrosivo (MT19)
    case 'tm19': {
      drawAnimatedSprite(ctx, bank.crossPoison, tx, ty, progress, 54, 0, 1);
      drawAnimatedSprite(ctx, bank.gastroAcid, tx, ty + 6, progress, 50, 0, 1);
      return true;
    }

    // 11. Carga Tóxica / Lanza Mugre / Bomba Lodo
    case 'tm20':
    case 'tm21':
    case 'bomba_lodo': {
      const tp = Math.min(1, progress * 1.7);
      if (sid !== 'tm20' && tp < 0.9) {
        drawAnimatedSprite(
          ctx,
          bank.gastroAcid.slice(0, 3),
          sx + dx * tp,
          sy + dy * tp - Math.sin(tp * Math.PI) * 16,
          progress,
          36,
          0,
          2
        );
      }
      drawAnimatedSprite(ctx, bank.poisonGas, tx, ty - 4, progress, 70, 0, 1);
      return true;
    }

    // 12. Disparo Lodo / Terratemblor / Fuerza Telúrica
    case 'tm22':
    case 'tm23':
    case 'tm24':
    case 'terremoto': {
      drawAnimatedSprite(ctx, bank.earthMud, tx, ty - 8, progress, sid === 'tm22' ? 76 : 94, 0, 1);
      if (sid !== 'tm22') {
        drawGroundRing(ctx, tx, ty + 16, 20 + progress * 48, '#d97706', 3 * fade);
        drawAnimatedSprite(ctx, bank.rockBoulder, tx + 18, ty - progress * 16, progress, 34, progress * 3, 1);
      }
      return true;
    }

    // 13. Pedrada / Tumba Rocas / Avalancha / Lanzarrocas
    case 'tm25':
    case 'tm26':
    case 'avalancha':
    case 'lanzarrocas': {
      const count = sid === 'tm25' || sid === 'lanzarrocas' ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const dropP = Math.max(0, Math.min(1, progress * 1.75 - i * 0.14));
        const rx = tx + (i - (count - 1) / 2) * 24;
        const ry = ty - 62 * (1 - dropP) + 6;
        drawAnimatedSprite(ctx, bank.rockBoulder, rx, ry, progress + i * 0.2, 38, dropP * 2.2, 1);
      }
      if (progress > 0.35) {
        drawAnimatedSprite(ctx, bank.rockDust, tx, ty + 12, (progress - 0.35) / 0.65, 58, 0, 1);
      }
      return true;
    }

    // 14. Garra Umbría / Garra Dragón
    case 'garra_umb':
    case 'garra_dragon': {
      const frames = sid === 'garra_dragon' ? bank.goldClaw : bank.darkClaw;
      const scalePop = 0.72 + Math.min(1, progress * 2.2) * 0.38;
      drawAnimatedSprite(ctx, frames, tx, ty, progress, 68 * scalePop, -0.18, 1);
      return true;
    }

    // 15. Psicocorte / Tajo Umbrío / Sombra Vil / Corte Veloz
    case 'tm29':
    case 'tm36':
    case 'tm40':
    case 'tm49': {
      drawAnimatedSprite(ctx, bank.darkSlash, tx, ty, progress, 72, angle * 0.35, 1);
      drawStarSpark(ctx, tx, ty, 8 * fade, sid === 'tm29' ? '#f472b6' : sid === 'tm49' ? '#e2e8f0' : '#c084fc');
      return true;
    }

    // 16. Onda Mental Suprema / Bola Sombra / Psíquico
    case 'tm30':
    case 'bola_sombra':
    case 'psiquico': {
      const t = Math.min(1, progress * 1.85);
      if (sid === 'bola_sombra' && t < 0.85) {
        drawAnimatedSprite(ctx, bank.shadowOrb.slice(0, 2), sx + dx * t, sy + dy * t, progress, 44, 0, 2);
      }
      drawAnimatedSprite(ctx, bank.shadowOrb, tx, ty, progress, sid === 'tm30' ? 92 : 76, 0, 1);
      return true;
    }

    // 17. Golpe Fantasma
    case 'tm38': {
      drawGroundRing(ctx, tx, ty + 14, 16 + progress * 36, '#8b5cf6', 2.8 * fade);
      drawAnimatedSprite(ctx, bank.ghostFlame, tx - 14, ty - progress * 16, progress, 54, 0, 2);
      drawAnimatedSprite(ctx, bank.ghostFlame, tx + 14, ty - progress * 20, progress + 0.3, 54, 0, 2);
      return true;
    }

    // 18. Infortunio / Finta Oscura / Tinieblas
    case 'tm37':
    case 'tm39':
    case 'tinieblas': {
      drawAnimatedSprite(ctx, bank.phantomEyes, tx, ty - 8, progress, 74, 0, 1);
      return true;
    }

    // 19. Juego Sucio / Pulso Umbrío
    case 'tm41':
    case 'pulso_umbrio': {
      drawGroundRing(ctx, tx, ty + 14, 18 + progress * 40, '#71717a', 2.6 * fade);
      drawAnimatedSprite(ctx, bank.darkSmoke, tx, ty - 4, progress, 76, 0, 1);
      return true;
    }

    // 20. Hielo (Nieve Polvo, Colmillo Hielo, Frío Polar, Ventisca, Rayo Hielo, Canto Helado)
    case 'tm31':
    case 'tm32':
    case 'tm33':
    case 'ventisca':
    case 'rayo_hielo':
    case 'canto_helado': {
      drawIceSpellBurst(
        ctx,
        bank.iceCrystal,
        tx,
        ty,
        sx,
        sy,
        progress,
        fade,
        sid === 'tm33' || sid === 'ventisca'
      );
      return true;
    }

    // 21. Fuerza Lunar / Brillo Mágico / Carantoña / Voz Cautivadora
    case 'fuerza_lunar':
    case 'brillo_magico':
    case 'tm47':
    case 'tm48': {
      drawAnimatedSprite(ctx, bank.holySwordMoon, tx, ty - 8, progress, sid === 'tm48' ? 82 : 72, sid === 'tm48' ? 0.25 : 0, 1);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 + progress * 2.5;
        drawStarSpark(
          ctx,
          tx + Math.cos(a) * (16 + progress * 34),
          ty + Math.sin(a) * (12 + progress * 24),
          5 * fade,
          '#fbcfe8'
        );
      }
      return true;
    }

    // 22. Látigo Cepa / Rayo Solar
    case 'latigo_cepa':
    case 'rayo_solar': {
      drawGroundRing(ctx, tx, ty + 14, 16 + progress * 36, '#22c55e', 2.6 * fade);
      if (sid === 'rayo_solar') {
        const len = Math.max(44, Math.hypot(dx, dy));
        const grow = Math.min(1, progress * 3.2);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(angle);
        drawOutlinedStroke(ctx, () => {
          ctx.moveTo(0, 0);
          ctx.lineTo(len * grow, 0);
        }, 18 * fade, '#4ade80', '#052e16', '#fef9c3');
        ctx.restore();
        drawAnimatedSprite(ctx, bank.leafRing, tx, ty - 4, progress, 78, progress * 3, 2);
      } else {
        const tp = Math.min(1, progress * 2);
        drawOutlinedStroke(ctx, () => {
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo((sx + tx) / 2, Math.min(sy, ty) - 24, sx + dx * tp, sy + dy * tp);
        }, 5.5 * fade, '#22c55e', '#052e16', '#bbf7d0');
        drawAnimatedSprite(ctx, bank.leafBlade, tx, ty, progress, 42, angle, 1);
      }
      return true;
    }

    // 23. Pistola Agua / Acua Cola (MT08)
    case 'pistola_agua':
    case 'tm08': {
      const tp = Math.min(1, progress * 1.9);
      drawAnimatedSprite(ctx, bank.waterBubble, sx + dx * tp, sy + dy * tp, progress, 36, 0, 2);
      if (progress > 0.25) {
        drawAnimatedSprite(ctx, bank.waterWave, tx, ty, (progress - 0.25) / 0.75, sid === 'tm08' ? 76 : 62, sid === 'tm08' ? -0.3 : 0, 1);
      }
      return true;
    }

    // 24. Volador & Bicho (Ataque Ala, Tajo Aéreo, Vendaval, Corte Furia, Tijera X, Zumbido, MT13-18)
    case 'ataque_ala':
    case 'tajo_aereo':
    case 'vendaval':
    case 'corte_furia':
    case 'tijera_x':
    case 'zumbido':
    case 'tm13':
    case 'tm14':
    case 'tm15':
    case 'tm16':
    case 'tm17':
    case 'tm18': {
      const isWind = sid === 'vendaval' || sid === 'tajo_aereo' || sid === 'tm15' || sid === 'zumbido';
      const isX = sid === 'tijera_x' || sid === 'tm17' || sid === 'tm14';
      const color = sid.startsWith('tm16') || sid.startsWith('tm17') || sid.startsWith('tm18') || sid === 'corte_furia' || sid === 'tijera_x' || sid === 'zumbido'
        ? '#84cc16'
        : '#7dd3fc';
      drawAnimatedSprite(ctx, bank.darkSlash, tx, ty, progress, isWind ? 82 : 68, isX ? Math.PI / 4 : angle * 0.4, 1);
      if (isX) {
        drawAnimatedSprite(ctx, bank.darkSlash, tx, ty, progress, 68, -Math.PI / 4, 1);
      }
      drawGroundRing(ctx, tx, ty + 14, 16 + progress * (isWind ? 46 : 30), color, 2.5 * fade);
      return true;
    }

    // 25. Tierra & Roca restantes (Bofetón Lodo, Tierra Viva, Testarazo MT27, Roca Afilada)
    case 'bofeton_lodo':
    case 'tierra_viva':
    case 'tm27':
    case 'roca_afilada': {
      if (sid === 'bofeton_lodo' || sid === 'tierra_viva') {
        drawAnimatedSprite(ctx, bank.earthMud, tx, ty - 6, progress, sid === 'tierra_viva' ? 88 : 66, 0, 1);
      } else {
        drawAnimatedSprite(ctx, bank.rockBoulder, tx, ty - 14 * (1 - progress), progress, 54, progress * 2, 1);
        drawAnimatedSprite(ctx, bank.rockDust, tx, ty + 10, progress, 70, 0, 1);
      }
      drawGroundRing(ctx, tx, ty + 16, 18 + progress * 40, '#d97706', 2.8 * fade);
      return true;
    }

    // 26. Psíquico & Dragón (Confusión, Psicorrayo, Onda Mental MT28, Furia Dragón, Cometa Draco, Dragoaliento MT34, Enfado MT35)
    case 'confusion':
    case 'psicorrayo':
    case 'tm28':
    case 'furia_dragon':
    case 'cometa_draco':
    case 'tm34':
    case 'tm35': {
      const isDragon = sid === 'furia_dragon' || sid === 'cometa_draco' || sid === 'tm34' || sid === 'tm35';
      drawGroundRing(ctx, tx, ty + 14, 18 + progress * 44, isDragon ? '#a855f7' : '#ec4899', 2.8 * fade);
      drawAnimatedSprite(
        ctx,
        isDragon ? bank.goldClaw : bank.shadowOrb,
        tx,
        ty - 4,
        progress,
        sid === 'cometa_draco' || sid === 'tm35' ? 92 : 70,
        isDragon ? progress * 1.2 : 0,
        1
      );
      if (sid === 'cometa_draco' || sid === 'tm35') {
        drawAnimatedSprite(ctx, bank.fireBurst, tx, ty - 18, progress, 74, 0, 1);
      }
      return true;
    }

    // 27. Siniestro, Acero, Lucha & Normal (Mordisco, Triturar, Colmillo MT05, Puño Bala MT42, Cabeza Hierro MT43, Cañón MT44, Lucha MT45/46, Normal)
    case 'mordisco':
    case 'triturar':
    case 'tm05':
    case 'tm42':
    case 'tm43':
    case 'tm44':
    case 'garra_metal':
    case 'foco_respl':
    case 'cola_ferrea':
    case 'golpe_karate':
    case 'demolicion':
    case 'esfera_aural':
    case 'tm45':
    case 'tm46':
    case 'placaje':
    case 'ataque_rapido':
    case 'hiperrayo':
    case 'tm50': {
      const isBite = sid === 'mordisco' || sid === 'triturar' || sid === 'tm05';
      const isUltimate = sid === 'hiperrayo' || sid === 'tm50' || sid === 'tm44' || sid === 'foco_respl' || sid === 'esfera_aural';
      if (isBite) {
        drawAnimatedSprite(ctx, sid === 'tm05' ? bank.fireTongue : bank.darkClaw, tx, ty, progress, 72, 0, 1);
      } else if (isUltimate) {
        drawGroundRing(ctx, tx, ty + 16, 20 + progress * 52, '#fbbf24', 3.4 * fade);
        drawAnimatedSprite(ctx, bank.holySwordMoon, tx, ty - 10, progress, 88, progress * 1.8, 1);
        drawAnimatedSprite(ctx, bank.rockDust, tx, ty + 8, progress, 74, 0, 1);
      } else {
        const tp = Math.min(1, progress * 2.1);
        drawAnimatedSprite(ctx, bank.goldClaw, sx + dx * tp, sy + dy * tp, progress, 58, angle * 0.4, 1);
        drawAnimatedSprite(ctx, bank.rockDust, tx, ty + 8, progress, 60, 0, 1);
      }
      return true;
    }

    // 28. NUEVAS 18 MTs LEGENDARIAS DE ÉLITE (tm51 - tm68) — Animaciones Tibia/Pixel de alta definición
    case 'tm51': {
      // Ira de la Naturaleza (Planta): pilares esmeralda + anillos de hojas + espinas radiales
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 58, '#22c55e', 3.4 * fade);
      drawAnimatedSprite(ctx, bank.leafRing, tx, ty - 6, progress, 98, progress * 3.8, 2);
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6 + progress * 2.1;
        const px = tx + Math.cos(ang) * (18 + progress * 34);
        const py = ty + 8 + Math.sin(ang) * (10 + progress * 16);
        const ph = 28 * Math.sin(Math.min(1, progress * 1.45) * Math.PI);
        ctx.fillStyle = '#052e16';
        ctx.fillRect(px - 4, py - ph - 2, 8, ph + 4);
        ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#86efac';
        ctx.fillRect(px - 2.5, py - ph, 5, ph);
      }
      return true;
    }

    case 'tm52': {
      // Impacto Meteoro (Fuego): meteoro magmático descendente + cráter explosivo multi-capa
      const impactP = Math.min(1, progress * 1.85);
      const mx = tx - 72 * (1 - impactP);
      const my = ty - 115 * (1 - impactP);
      drawOutlinedStroke(ctx, () => {
        ctx.moveTo(mx - 24, my - 34);
        ctx.lineTo(mx, my);
      }, 11 * fade, '#f97316', '#431407', '#fef08a');
      if (impactP < 0.94) {
        drawAnimatedSprite(ctx, bank.fireBurst, mx, my, progress, 64, progress * 4, 2);
      }
      if (progress > 0.34) {
        const p2 = (progress - 0.34) / 0.66;
        drawGroundRing(ctx, tx, ty + 16, 20 + p2 * 64, '#ef4444', 4 * fade);
        drawAnimatedSprite(ctx, bank.fireBurst, tx, ty - 8, p2, 112, 0, 1);
        drawAnimatedSprite(ctx, bank.rockDust, tx, ty + 10, p2, 82, 0, 1);
      }
      return true;
    }

    case 'tm53': {
      // Maelstrom Abisal (Agua): vórtice marino doble + géiser central
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 58, '#0284c7', 3.6 * fade);
      drawGroundRing(ctx, tx, ty + 12, 12 + progress * 34, '#bae6fd', 2.4 * fade);
      drawAnimatedSprite(ctx, bank.waterWave, tx, ty - 4, progress, 108, progress * 2.2, 2);
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 + progress * 6;
        drawAnimatedSprite(ctx, bank.waterBubble, tx + Math.cos(ang) * 28, ty + Math.sin(ang) * 14 - progress * 26, progress, 30, 0, 2);
      }
      return true;
    }

    case 'tm54': {
      // Cadena de Relámpagos (Eléctrico): 3 arcos voltaicos desde el cielo + cadena hasta el objetivo
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 54, '#facc15', 3.4 * fade);
      for (let b = -1; b <= 1; b++) {
        const bx = tx + b * 24;
        drawOutlinedStroke(ctx, () => {
          ctx.moveTo(bx + b * 8, ty - 95);
          ctx.lineTo(bx - b * 6, ty - 48);
          ctx.lineTo(bx + b * 10, ty - 18);
          ctx.lineTo(tx, ty + 6);
        }, 4.5 * fade, '#fde047', '#090d16', '#ffffff');
      }
      drawAnimatedSprite(ctx, bank.lightningBolt, tx, ty - 28, progress, 105, 0, 2);
      return true;
    }

    case 'tm55':
    case 'tm56': {
      // Tifón Celestial (Volador) / Enjambre Imperial (Bicho)
      const isBug = sid === 'tm56';
      drawGroundRing(ctx, tx, ty + 16, 20 + progress * 54, isBug ? '#84cc16' : '#38bdf8', 3.2 * fade);
      drawAnimatedSprite(ctx, bank.darkSlash, tx, ty - 6, progress, 92, progress * 5, 2);
      for (let s = 0; s < 5; s++) {
        const ang = (s * Math.PI * 2) / 5 + progress * 6.5;
        const rad = 16 + Math.sin(progress * Math.PI) * 26;
        drawStarSpark(
          ctx,
          tx + Math.cos(ang) * rad,
          ty - progress * 26 + Math.sin(ang) * rad * 0.55,
          6.5 * fade,
          isBug ? '#bef264' : '#e0f2fe',
          '#090d16'
        );
      }
      return true;
    }

    case 'tm57': {
      // Plaga Carmesí (Veneno): géiseres tóxicos + niebla venenosa
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 56, '#c026d3', 3.4 * fade);
      drawAnimatedSprite(ctx, bank.poisonGas, tx, ty - 10, progress, 102, 0, 2);
      drawAnimatedSprite(ctx, bank.poisonBurst, tx, ty + 4, progress, 78, progress * 2.5, 2);
      return true;
    }

    case 'tm58':
    case 'tm59': {
      // Falla Tectónica (Tierra) / Púas de Obsidiana (Roca): picos eruptivos + onda sísmica
      const isRock = sid === 'tm59';
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 62, isRock ? '#a8a29e' : '#f59e0b', 3.8 * fade);
      const spikes = 5;
      for (let i = 0; i < spikes; i++) {
        const ox = (i - 2) * 16;
        const h = 44 * Math.sin(Math.min(1, progress * 1.9 - Math.abs(i - 2) * 0.1) * Math.PI);
        if (h > 4) {
          ctx.fillStyle = isRock ? '#1c1917' : '#451a03';
          ctx.beginPath();
          ctx.moveTo(tx + ox - 9, ty + 16);
          ctx.lineTo(tx + ox, ty + 16 - h - 4);
          ctx.lineTo(tx + ox + 9, ty + 16);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = isRock ? '#78716c' : '#d97706';
          ctx.beginPath();
          ctx.moveTo(tx + ox - 6.5, ty + 16);
          ctx.lineTo(tx + ox, ty + 16 - h);
          ctx.lineTo(tx + ox + 6.5, ty + 16);
          ctx.closePath();
          ctx.fill();
        }
      }
      drawAnimatedSprite(ctx, isRock ? bank.rockBoulder : bank.earthMud, tx, ty - 8, progress, 92, 0, 1);
      drawAnimatedSprite(ctx, bank.rockDust, tx, ty + 12, progress, 84, 0, 1);
      return true;
    }

    case 'tm60':
    case 'tm67':
    case 'tm68': {
      // Singularidad Astral (Psíquico) / Resplandor Estelar (Hada) / Colapso Supremo (Normal)
      const col = sid === 'tm60' ? '#e879f9' : sid === 'tm67' ? '#f472b6' : '#f8fafc';
      drawGroundRing(ctx, tx, ty + 16, 20 + progress * 64, col, 3.8 * fade);
      drawGroundRing(ctx, tx, ty + 14, 10 + (1 - progress) * 44, '#fef08a', 2.4 * fade);
      drawAnimatedSprite(ctx, bank.holySwordMoon, tx, ty - 8, progress, 106, progress * 3.2, 2);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + progress * 3.4;
        const r = 14 + Math.sin(progress * Math.PI) * 38;
        drawStarSpark(ctx, tx + Math.cos(a) * r, ty - 4 + Math.sin(a) * r * 0.72, 7.2 * fade, col);
      }
      return true;
    }

    case 'tm61': {
      // Invierno Eterno (Hielo): pilares y cristales glaciales supremos
      drawIceSpellBurst(ctx, bank.iceCrystal, tx, ty, sx, sy, progress, fade, true);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + progress * 4;
        drawStarSpark(ctx, tx + Math.cos(a) * 30, ty - 16 + Math.sin(a) * 16, 5.5 * fade, '#e0f2fe', '#0c4a6e');
      }
      return true;
    }

    case 'tm62':
    case 'tm63': {
      // Juicio Dracónico (Dragón) / Juicio Espectral (Fantasma)
      const isGhost = sid === 'tm63';
      drawGroundRing(ctx, tx, ty + 16, 24 + progress * 60, isGhost ? '#8b5cf6' : '#a855f7', 3.8 * fade);
      drawAnimatedSprite(ctx, isGhost ? bank.shadowOrb : bank.goldClaw, tx, ty - 8, progress, 106, progress * 2, 2);
      drawAnimatedSprite(ctx, isGhost ? bank.ghostFlame : bank.fireBurst, tx, ty - 14, progress, 84, 0, 1);
      return true;
    }

    case 'tm64':
    case 'tm65': {
      // Golpe del Verdugo (Siniestro) / Forja Orbital (Acero): doble tajo cruzado + destellos
      const isSteel = sid === 'tm65';
      drawGroundRing(ctx, tx, ty + 16, 20 + progress * 52, isSteel ? '#cbd5e1' : '#f43f5e', 3.2 * fade);
      drawAnimatedSprite(ctx, bank.darkSlash, tx, ty - 6, progress, 96, Math.PI / 4, 1);
      drawAnimatedSprite(ctx, bank.darkSlash, tx, ty - 6, progress, 96, -Math.PI / 4, 1);
      if (isSteel) {
        drawAnimatedSprite(ctx, bank.holySwordMoon, tx, ty - 14, progress, 84, progress * 2.8, 1);
      } else {
        drawAnimatedSprite(ctx, bank.darkClaw, tx, ty, progress, 86, 0, 1);
      }
      return true;
    }

    case 'tm66': {
      // Puño Cataclismo (Lucha): embestida sónica dorada + explosión en anillo
      const tp = Math.min(1, progress * 2.2);
      drawOutlinedStroke(ctx, () => {
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + dx * tp, sy + dy * tp);
      }, 7 * fade, '#fb923c', '#450a0a', '#fef08a');
      drawAnimatedSprite(ctx, bank.goldClaw, tx, ty - 4, progress, 94, angle * 0.3, 1);
      drawAnimatedSprite(ctx, bank.rockDust, tx, ty + 12, progress, 88, 0, 1);
      return true;
    }

    // 29. 10 MTs EMBLEMÁTICAS DE HOENN (tm69 - tm78) + FIRMAS HOENN + MOVIMIENTOS NV 95-120
    case 'tm69':
    case 'tormenta_floral':
    case 'planta_feroz': {
      // Hoja Aguda / Tormenta Floral / Planta Feroz: cuchillas esmeralda en espiral + ráfaga creciente
      const h = bank.hoenn;
      const isFeroz = sid === 'planta_feroz';
      const spin = progress * (isFeroz ? 4.2 : 6.4);
      drawGroundRing(ctx, tx, ty + 16, 20 + progress * 56, '#10b981', 3.4 * fade);
      if (h?.[0]) {
        drawAnimatedSprite(ctx, [h[0]], tx, ty - 6, progress, isFeroz ? 112 : 98, spin, 1);
      }
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + spin;
        const rad = 16 + Math.sin(progress * Math.PI) * 28;
        if (h?.[14]) {
          drawAnimatedSprite(
            ctx,
            [h[14]],
            tx + Math.cos(ang) * rad,
            ty - 4 + Math.sin(ang) * rad * 0.65,
            progress,
            44,
            ang + Math.PI / 2,
            1
          );
        }
      }
      if (isFeroz && h?.[3]) {
        drawAnimatedSprite(ctx, [h[3]], tx, ty - 14, progress, 84, -spin * 0.4, 1);
      }
      return true;
    }

    case 'tm70':
    case 'anillo_igneo':
    case 'erupcion_solar': {
      // Patada Ígnea / Anillo Ígneo / Erupción Solar: estela meteórica + explosión ígnea + chispas magma
      const h = bank.hoenn;
      const tp = Math.min(1, progress * 2.15);
      drawOutlinedStroke(ctx, () => {
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + dx * tp, sy + dy * tp);
      }, 6 * fade, '#fb923c', '#431407', '#fef08a');
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 60, '#f97316', 3.6 * fade);
      if (h?.[1]) {
        drawAnimatedSprite(ctx, [h[1]], tx, ty - 8, progress, sid === 'tm70' ? 98 : 114, progress * 1.6, 1);
      }
      if (h?.[13]) {
        drawAnimatedSprite(ctx, [h[13]], tx, ty - 12 - progress * 18, progress, 92, -progress * 2.2, 1);
      }
      return true;
    }

    case 'tm71':
    case 'hidrocanon':
    case 'marejada_abisal': {
      // Agua Lodosa / Hidrocañón / Marejada Abisal: vórtice marino-tectónico + chorro presurizado
      const h = bank.hoenn;
      drawGroundRing(ctx, tx, ty + 16, 20 + progress * 62, '#0ea5e9', 3.6 * fade);
      const travel = Math.min(1, progress * 1.7);
      if (sid === 'hidrocanon' && travel < 0.92) {
        drawOutlinedStroke(ctx, () => {
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + dx * travel, sy + dy * travel);
        }, 12 * fade, '#0284c7', '#082f49', '#e0f2fe');
      }
      if (h?.[2]) {
        drawAnimatedSprite(ctx, [h[2]], tx, ty - 6, progress, 108, progress * 2.6, 1);
      }
      if (h?.[12]) {
        drawAnimatedSprite(ctx, [h[12]], tx, ty + 2, progress, 76 * (0.7 + progress * 0.5), 0, 1);
      }
      return true;
    }

    case 'tm72':
    case 'cometa_acero':
    case 'meteoro_petreo':
    case 'canon_orbital': {
      // Puño Meteoro / Cometa Estelar / Meteoro Pétreo / Cañón Orbital: descenso orbital + onda sónica plateada
      const h = bank.hoenn;
      const imp = Math.min(1, progress * 1.9);
      const mx = tx - 78 * (1 - imp);
      const my = ty - 120 * (1 - imp);
      drawOutlinedStroke(ctx, () => {
        ctx.moveTo(mx - 24, my - 34);
        ctx.lineTo(mx, my);
      }, 8 * fade, '#94a3b8', '#0f172a', '#e0f2fe');
      if (h?.[4]) {
        drawAnimatedSprite(ctx, [h[4]], imp < 0.94 ? mx : tx, imp < 0.94 ? my : ty - 6, progress, 102, angle * 0.25, 1);
      }
      if (progress > 0.3 && h?.[12]) {
        const p2 = (progress - 0.3) / 0.7;
        drawGroundRing(ctx, tx, ty + 16, 20 + p2 * 64, '#38bdf8', 3.6 * fade);
        drawAnimatedSprite(ctx, [h[12]], tx, ty - 4, p2, 108 * (0.65 + p2 * 0.45), p2 * 2, 1);
      }
      return true;
    }

    case 'tm73':
    case 'ascenso_draco_sig':
    case 'furia_estratos':
    case 'rafaga_estratos':
    case 'tornado_arena': {
      // Ascenso Draco / Furia Estratos / Ráfaga Estratos / Tornado Arena: picado esmeralda-dorado + ciclón radial
      const h = bank.hoenn;
      const dive = Math.min(1, progress * 2.0);
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 66, sid === 'tornado_arena' ? '#d97706' : '#10b981', 3.8 * fade);
      if (h?.[5]) {
        drawAnimatedSprite(ctx, [h[5]], tx, ty - 50 * (1 - dive) - 6, progress, 118, progress * 2.4, 1);
      }
      if (h?.[14]) {
        drawAnimatedSprite(ctx, [h[14]], tx, ty - 4, progress, 94, -progress * 5.2, 1);
      }
      return true;
    }

    case 'tm74':
    case 'pulso_primigenio_sig':
    case 'oleaje_espejo': {
      // Pulso Primigenio / Oleaje Espejo: orbe oceánico abisal + ondas gemelas iridiscentes
      const h = bank.hoenn;
      drawGroundRing(ctx, tx, ty + 16, 24 + progress * 68, '#0284c7', 4.2 * fade);
      drawGroundRing(ctx, tx, ty + 14, 14 + progress * 44, '#7dd3fc', 2.6 * fade);
      if (h?.[6]) {
        drawAnimatedSprite(ctx, [h[6]], tx, ty - 8, progress, 116 * (0.75 + Math.sin(progress * Math.PI) * 0.35), progress * 1.5, 1);
      }
      if (h?.[11]) {
        drawAnimatedSprite(ctx, [h[11]], tx, ty - 6, progress, 96, -progress * 2.0, 1);
      }
      return true;
    }

    case 'tm75':
    case 'filo_abismo_sig':
    case 'fisura_tectonica':
    case 'testarazo_acero': {
      // Filo del Abismo / Fisura Tectónica / Impacto Férreo: cuchillas magmáticas ascendentes + fractura sísmica
      const h = bank.hoenn;
      drawGroundRing(ctx, tx, ty + 16, 24 + progress * 68, '#dc2626', 4.2 * fade);
      if (h?.[7]) {
        const rise = Math.sin(Math.min(1, progress * 1.45) * Math.PI * 0.65);
        drawAnimatedSprite(ctx, [h[7]], tx, ty + 10 - rise * 22, progress, 118, 0, 1);
      }
      if (h?.[13]) {
        drawAnimatedSprite(ctx, [h[13]], tx, ty - 14 - progress * 24, progress, 98, progress * 1.8, 1);
      }
      return true;
    }

    case 'tm76':
    case 'deseo_oculto_sig':
    case 'destello_real':
    case 'resplandor': {
      // Deseo Oculto / Destello Real / Resplandor: constelación dorada descendente + estallido celestial
      const h = bank.hoenn;
      const starY = ty - 92 * Math.max(0, 1 - progress * 2.1);
      drawGroundRing(ctx, tx, ty + 16, 20 + progress * 64, '#facc15', 3.8 * fade);
      if (h?.[15]) {
        drawAnimatedSprite(ctx, [h[15]], tx, starY, progress, 82, progress * 3.5, 1);
      }
      if (progress > 0.25 && h?.[8]) {
        const p2 = (progress - 0.25) / 0.75;
        drawAnimatedSprite(ctx, [h[8]], tx, ty - 8, p2, 118 * (0.7 + p2 * 0.4), -p2 * 1.4, 1);
      }
      return true;
    }

    case 'tm77':
    case 'psicoataque_sig':
    case 'distorsion_astral':
    case 'resplandor_prism':
    case 'bola_neblina': {
      // Psicoataque / Distorsión Astral / Agujero Astral / Bola Neblina: hélice cósmica ADN + explosión prismática
      const h = bank.hoenn;
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 66, '#e879f9', 3.8 * fade);
      const beamGrow = Math.min(1, progress * 2.1);
      drawOutlinedStroke(ctx, () => {
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + dx * beamGrow, sy + dy * beamGrow);
      }, 9 * fade, '#ec4899', '#3b0764', '#fdf4ff');
      if (h?.[9]) {
        drawAnimatedSprite(ctx, [h[9]], tx, ty - 8, progress, 112, angle * 0.3 + progress * 2.2, 1);
      }
      if (h?.[11]) {
        drawAnimatedSprite(ctx, [h[11]], tx, ty - 4, progress, 94, -progress * 2.8, 1);
      }
      return true;
    }

    case 'tm78':
    case 'aliento_estelar': {
      // Pulso Dragón / Aliento Estelar: anillos dracónicos concéntricos + chispa estelar
      const h = bank.hoenn;
      const tp = Math.min(1, progress * 1.9);
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 62, '#a855f7', 3.8 * fade);
      if (h?.[10]) {
        drawAnimatedSprite(ctx, [h[10]], sx + dx * tp, sy + dy * tp - 4, progress, 84, angle, 1);
        drawAnimatedSprite(ctx, [h[10]], tx, ty - 6, progress, 114 * (0.75 + progress * 0.35), progress * 2.4, 1);
      }
      if (h?.[15]) {
        drawAnimatedSprite(ctx, [h[15]], tx, ty - 10, progress, 72, -progress * 3, 1);
      }
      return true;
    }

    case 'supernova_volt':
    case 'pulso_maximo': {
      // Supernova Volt / Pulso Máximo: núcleo sónico + descarga radial de alto voltaje
      const h = bank.hoenn;
      const isVolt = sid === 'supernova_volt';
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 64, isVolt ? '#facc15' : '#f8fafc', 3.8 * fade);
      if (h?.[12]) {
        drawAnimatedSprite(ctx, [h[12]], tx, ty - 6, progress, 114 * (0.65 + progress * 0.5), progress * 3.5, 1);
      }
      if (h?.[8]) {
        drawAnimatedSprite(ctx, [h[8]], tx, ty - 10, progress, 88, -progress * 2.5, 1);
      }
      return true;
    }

    case 'cero_absoluto': {
      // Cero Absoluto: cristales glaciales + onda sónica helada
      const h = bank.hoenn;
      drawIceSpellBurst(ctx, bank.iceCrystal, tx, ty, sx, sy, progress, fade, true);
      if (h?.[12]) {
        drawAnimatedSprite(ctx, [h[12]], tx, ty - 6, progress, 100, progress * 2.4, 1);
      }
      return true;
    }

    case 'enjambre_alfa':
    case 'filo_nocturno':
    case 'marea_acida':
    case 'vacio_espectral':
    case 'fuerza_bruta':
    case 'giga_colapso': {
      // Habilidades maestras Nv 94-105 restantes con combinación única Hoenn + elemental
      const h = bank.hoenn;
      const ringCol =
        sid === 'enjambre_alfa'
          ? '#84cc16'
          : sid === 'marea_acida'
            ? '#c026d3'
            : sid === 'vacio_espectral'
              ? '#8b5cf6'
              : sid === 'filo_nocturno'
                ? '#f43f5e'
                : '#fb923c';
      drawGroundRing(ctx, tx, ty + 16, 22 + progress * 60, ringCol, 3.6 * fade);
      if (sid === 'enjambre_alfa' || sid === 'filo_nocturno') {
        if (h?.[14]) {
          drawAnimatedSprite(ctx, [h[14]], tx, ty - 6, progress, 96, Math.PI / 4 + progress * 2, 1);
          drawAnimatedSprite(ctx, [h[14]], tx, ty - 6, progress, 96, -Math.PI / 4 - progress * 2, 1);
        }
      } else if (sid === 'marea_acida' || sid === 'vacio_espectral') {
        if (h?.[9]) {
          drawAnimatedSprite(ctx, [h[9]], tx, ty - 6, progress, 102, progress * 2.8, 1);
        }
        drawAnimatedSprite(ctx, sid === 'marea_acida' ? bank.poisonGas : bank.ghostFlame, tx, ty - 8, progress, 82, 0, 1);
      } else {
        if (h?.[13]) {
          drawAnimatedSprite(ctx, [h[13]], tx, ty - 6, progress, 108, progress * 1.8, 1);
        }
        if (h?.[12]) {
          drawAnimatedSprite(ctx, [h[12]], tx, ty + 2, progress, 94, -progress * 2.2, 1);
        }
      }
      return true;
    }

    default:
      return false;
  }
}

export function drawCombatVfx(
  ctx: CanvasRenderingContext2D,
  ef: CombatEffect,
  progress: number,
  nowMs: number,
  assets?: LoadedGameAssets
) {
  const tx = ef.x;
  const ty = ef.y - 24;
  const sx = ef.sourceX ?? tx - 85;
  const sy = (ef.sourceY ?? ef.y) - 24;
  const dx = tx - sx;
  const dy = ty - sy;
  const angle = Math.atan2(dy, dx);
  const fade = Math.max(0, 1 - Math.pow(progress, 1.85));
  const sid = ef.skillId ?? '';

  ctx.save();
  ctx.globalAlpha = fade;

  // Heal NPC / Sanctuary fluid pixel-art VFX (modeled after spritefusion.com/pixel-art-vfx/heal)
  if (ef.element === 'HEAL') {
    const r = 18 + progress * 44;
    const px = 2.5;
    drawGroundRing(ctx, tx, ty + 18, r * 0.96, '#10b981', 3.2 * fade);
    drawGroundRing(ctx, tx, ty + 18, r * 0.62, '#a7f3d0', 2.2 * fade);

    // Rising vertical pixel light pillars (mint/emerald stepped shafts)
    const pillars = [-18, -9, 0, 9, 18];
    pillars.forEach((offX, idx) => {
      const pPhase = Math.max(0, Math.min(1, progress * 1.4 - (idx % 3) * 0.12));
      const pH = Math.round((26 + (idx === 2 ? 32 : 18)) * Math.sin(pPhase * Math.PI));
      const pW = idx === 2 ? 7 : 5;
      if (pH > 4) {
        const bx = Math.round(tx + offX);
        const by = Math.round(ty + 18 - progress * 22);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.48)';
        ctx.fillRect(bx - pW / 2 - 1, by - pH, pW + 2, pH);
        ctx.fillStyle = 'rgba(167, 243, 208, 0.78)';
        ctx.fillRect(bx - pW / 2 + 1, by - pH + 2, Math.max(2, pW - 2), pH - 2);
      }
    });

    // Floating crisp pixel-art '+' crosses & golden-mint sparkles
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + progress * 3.6;
      const rad = 16 + Math.sin(progress * Math.PI) * 14;
      const cx = Math.round(tx + Math.cos(ang) * rad);
      const cy = Math.round(ty + 14 - progress * 56 + Math.sin(ang) * 7);
      if (i % 3 === 2) {
        ctx.fillStyle = '#064e3b';
        ctx.fillRect(cx - px, cy - px, px * 2, px * 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx - px * 0.6, cy - px * 0.6, px * 1.2, px * 1.2);
      } else {
        ctx.fillStyle = '#064e3b';
        ctx.fillRect(cx - 2.5, cy - 6, 5, 12);
        ctx.fillRect(cx - 6, cy - 2.5, 12, 5);
        ctx.fillStyle = i % 2 === 0 ? '#6ee7b7' : '#d1fae5';
        ctx.fillRect(cx - 1.5, cy - 5, 3, 10);
        ctx.fillRect(cx - 5, cy - 1.5, 10, 3);
      }
    }
    ctx.restore();
    return;
  }

  if (ef.element === 'CAPTURE' || ef.element === 'RAINBOW') {
    const isRb = ef.element === 'RAINBOW';
    const sparkRadius = 12 + Math.sin(progress * Math.PI) * 14;

    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + progress * 3.2;
      const px = tx + Math.cos(ang) * sparkRadius;
      const py = ty + 2 + Math.sin(ang) * sparkRadius;
      drawStarSpark(
        ctx,
        px,
        py,
        (isRb ? 4.8 : 3.8) * fade + 1,
        isRb ? `hsl(${(i * 60 + progress * 360) % 360}, 95%, 68%)` : '#fde68a'
      );
    }
    ctx.restore();
    return;
  }

  // First try sprite-based combat VFX for our 25+ curated skills / MTs
  if (assets && tryDrawSheetSkillVfx(ctx, ef, progress, fade, assets)) {
    ctx.restore();
    return;
  }

  const baseHex = ELEMENT_COLORS[ef.element as ElementType]?.hex ?? '#f97316';
  const archetype = resolveArchetype(ef);

  switch (archetype) {
    case 'vortex_storm': {
      drawGroundRing(ctx, tx, ty + 20, 22 + progress * 44, baseHex, 3 * fade);
      const rings = 6;
      for (let r = 0; r < rings; r++) {
        const frac = r / (rings - 1);
        const yOff = 20 - frac * 84;
        const rx = (18 + frac * 46) * (0.7 + progress * 0.45);
        const ry = rx * 0.34;
        const spin = progress * 11 + r * 0.85;
        const cx = tx + Math.sin(spin) * 5;
        const cy = ty + yOff;
        drawOutlinedStroke(
          ctx,
          () => {
            ctx.ellipse(cx, cy, rx, ry, 0, spin, spin + Math.PI * 1.48);
          },
          (4.4 - frac * 1.1) * fade,
          r % 2 === 0 ? baseHex : '#e0f2fe',
          '#09101f',
          '#ffffff'
        );
      }
      for (let p = 0; p < 14; p++) {
        const orbit = (p / 14) * Math.PI * 2 + progress * 10.5;
        const heightFrac = (p % 6) / 5;
        const rad = 20 + heightFrac * 42;
        const px = tx + Math.cos(orbit) * rad;
        const py = ty + 16 - heightFrac * 74 + Math.sin(orbit) * rad * 0.28;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(orbit);
        if (ef.element === 'PLANTA' || sid === 'tm03') {
          ctx.fillStyle = p % 2 === 0 ? '#22c55e' : '#86efac';
          ctx.strokeStyle = '#052e16';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, 7.5, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (ef.element === 'HIELO' || sid === 'tm33') {
          ctx.fillStyle = p % 2 === 0 ? '#7dd3fc' : '#f0f9ff';
          ctx.strokeStyle = '#0c4a6e';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(4.5, 0);
          ctx.lineTo(0, 6);
          ctx.lineTo(-4.5, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (ef.element === 'HADA') {
          drawStarSpark(ctx, 0, 0, 5.2, '#f9a8d4');
        } else {
          ctx.fillStyle = '#f1f5f9';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.4;
          ctx.fillRect(-6, -1.8, 12, 3.6);
          ctx.strokeRect(-6, -1.8, 12, 3.6);
        }
        ctx.restore();
      }
      break;
    }

    case 'beam_cannon': {
      const len = Math.max(44, Math.hypot(dx, dy));
      const grow = Math.min(1, progress * 3.5);
      const isHeavy =
        sid === 'hiperrayo' ||
        sid === 'hidrobomba' ||
        sid === 'rayo_solar' ||
        sid === 'tm44' ||
        sid === 'tm34';
      const beamW = ((isHeavy ? 22 : 16) + Math.sin(progress * Math.PI) * 9) * fade;

      ctx.fillStyle = baseHex;
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, (isHeavy ? 15 : 11) * fade, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle);

      ctx.strokeStyle = '#070b14';
      ctx.lineWidth = beamW + 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * grow, 0);
      ctx.stroke();

      ctx.strokeStyle = baseHex;
      ctx.lineWidth = beamW;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * grow, 0);
      ctx.stroke();

      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = beamW * 0.46;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * grow, 0);
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const rp = ((progress * 2.4 + i * 0.25) % 1) * len * grow;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 4.2 * fade;
        ctx.beginPath();
        ctx.ellipse(rp, 0, 5, beamW * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = sid === 'tm44' ? '#e2e8f0' : '#fef08a';
        ctx.lineWidth = 2.2 * fade;
        ctx.beginPath();
        ctx.ellipse(rp, 0, 5, beamW * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      const burstR = 16 + progress * (isHeavy ? 52 : 42);
      ctx.fillStyle = baseHex;
      ctx.globalAlpha = fade * 0.6;
      ctx.beginPath();
      ctx.arc(tx, ty, burstR * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = fade;
      drawOutlinedStroke(
        ctx,
        () => ctx.arc(tx, ty, burstR, 0, Math.PI * 2),
        3.2 * fade,
        '#ffffff',
        '#090d16',
        baseHex
      );
      break;
    }

    case 'x_slash': {
      const size = 32 + progress * 24;
      const drawBlade = (rot: number, delay: number) => {
        const localP = Math.max(0, Math.min(1, (progress - delay) * 2.3));
        if (localP <= 0) return;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(rot);
        drawOutlinedStroke(
          ctx,
          () => {
            ctx.moveTo(-size, 0);
            ctx.lineTo(-size + size * 2 * localP, 0);
          },
          9 * fade,
          baseHex,
          '#070b14',
          '#ffffff'
        );
        ctx.restore();
      };
      drawBlade(-Math.PI / 4, 0);
      drawBlade(Math.PI / 4, 0.12);
      if (progress > 0.25) {
        drawStarSpark(ctx, tx, ty, 12 * fade, '#fef08a');
      }
      break;
    }

    case 'claw_rake': {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(-0.42);
      const span = 30;
      const drawP = Math.min(1, progress * 2.5);
      for (let c = -1; c <= 1; c++) {
        const cy = c * 11.5;
        drawOutlinedStroke(
          ctx,
          () => {
            ctx.moveTo(-span, cy);
            ctx.quadraticCurveTo(0, cy - 10, -span + span * 2 * drawP, cy);
          },
          6.5 * fade,
          baseHex,
          '#090d16',
          '#ffffff'
        );
      }
      ctx.restore();
      break;
    }

    case 'slash_cut': {
      const r = 24 + progress * 36;
      const sweepOffset = sid === 'tm29' || sid === 'tm40' ? 0.35 : 0;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(angle + progress * 1.3 + sweepOffset);
      drawOutlinedStroke(
        ctx,
        () => ctx.arc(0, 0, r, -0.92, 0.92),
        9.5 * fade,
        baseHex,
        '#070b14',
        '#ffffff'
      );
      ctx.restore();

      for (let i = 0; i < 6; i++) {
        const ang = angle + (i - 2.5) * 0.45;
        const dist = 14 + progress * 48;
        drawStarSpark(
          ctx,
          tx + Math.cos(ang) * dist,
          ty + Math.sin(ang) * dist,
          4.5 * fade,
          i % 2 === 0 ? baseHex : '#ffffff'
        );
      }
      break;
    }

    case 'whip_tail': {
      const whipGrow = Math.min(1, progress * 2.3);
      drawOutlinedStroke(
        ctx,
        () => {
          ctx.moveTo(sx, sy);
          const steps = 14;
          for (let i = 1; i <= steps; i++) {
            const t = (i / steps) * whipGrow;
            const bx = sx + dx * t;
            const by = sy + dy * t + Math.sin(t * Math.PI * 3 + progress * 13) * 19 * (1 - t * 0.35);
            ctx.lineTo(bx, by);
          }
        },
        6.5 * fade,
        baseHex,
        '#070b14',
        '#e0f2fe'
      );
      if (progress > 0.28) {
        drawGroundRing(ctx, tx, ty + 10, 12 + (progress - 0.28) * 56, baseHex, 3 * fade);
      }
      break;
    }

    case 'fang_bite': {
      const clamp = progress < 0.44 ? progress / 0.44 : 1 - (progress - 0.44) * 0.32;
      const gap = (1 - Math.min(1, clamp * 1.1)) * 30;
      const drawJaw = (dir: -1 | 1) => {
        ctx.fillStyle = baseHex;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 2.6;
        const baseY = ty + dir * (16 + gap);
        ctx.beginPath();
        for (let f = -2; f <= 2; f++) {
          const fx = tx + f * 10.5;
          const tipY = baseY - dir * (f === 0 ? 20 : 14);
          ctx.moveTo(fx - 5, baseY);
          ctx.lineTo(fx, tipY);
          ctx.lineTo(fx + 5, baseY);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2 * fade;
        ctx.stroke();
      };
      drawJaw(-1);
      drawJaw(1);
      if (progress > 0.34) {
        drawOutlinedStroke(
          ctx,
          () => ctx.arc(tx, ty, 12 + (progress - 0.34) * 52, 0, Math.PI * 2),
          3.2 * fade,
          '#fef08a',
          '#090d16',
          baseHex
        );
      }
      break;
    }

    case 'lightning_strike': {
      const drawBolt = (x1: number, y1: number, x2: number, y2: number, seed: number) => {
        ctx.moveTo(x1, y1);
        const segs = 7;
        for (let i = 1; i < segs; i++) {
          const t = i / segs;
          const jx = Math.sin(seed + i * 19 + nowMs * 0.04) * 18 * (1 - t * 0.35);
          ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t);
        }
        ctx.lineTo(x2, y2);
      };
      drawGroundRing(ctx, tx, ty + 16, 16 + progress * 48, '#fde047', 3.2 * fade);
      drawOutlinedStroke(
        ctx,
        () => drawBolt(tx + 10, ty - 145, tx, ty + 6, 3),
        7 * fade,
        '#facc15',
        '#090d16',
        '#ffffff'
      );
      break;
    }

    case 'wave_surge': {
      for (let w = 0; w < 3; w++) {
        const wp = (progress + w * 0.22) % 1;
        drawGroundRing(
          ctx,
          tx,
          ty + 8,
          20 + wp * 72,
          w % 2 === 0 ? baseHex : '#ffffff',
          3.2 * (1 - wp) * fade
        );
      }
      break;
    }

    case 'seismic_rock': {
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 + 0.3;
        const len = 26 + progress * 56;
        drawOutlinedStroke(
          ctx,
          () => {
            ctx.moveTo(tx, ty + 16);
            ctx.lineTo(tx + Math.cos(ang) * len, ty + 16 + Math.sin(ang) * len * 0.5);
          },
          3.4 * fade,
          ef.element === 'TIERRA' ? '#d97706' : '#a8a29e',
          '#1c1917',
          '#fde68a'
        );
      }
      break;
    }

    case 'fire_blast': {
      drawGroundRing(ctx, tx, ty + 18, 18 + progress * 48, '#f97316', 3.4 * fade);
      const r = 20 + progress * 44;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(progress * 1.15);
      for (let arm = 0; arm < 5; arm++) {
        const a = (Math.PI * 2 * arm) / 5 - Math.PI / 2;
        drawOutlinedStroke(
          ctx,
          () => {
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          },
          8 * fade,
          '#f97316',
          '#431407',
          '#fef08a'
        );
      }
      ctx.restore();
      break;
    }

    case 'lunar_burst': {
      const orbY = ty - 52 * Math.max(0, 1 - progress * 2.1);
      const burst = 16 + progress * 48;
      ctx.fillStyle = '#fbcfe8';
      ctx.strokeStyle = '#500724';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(tx, orbY, 17 * (1 - progress * 0.3), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawOutlinedStroke(ctx, () => ctx.arc(tx, ty, burst, 0, Math.PI * 2), 3.6 * fade, '#f472b6', '#3b0764', '#fdf2f8');
      break;
    }

    case 'meteor_nova': {
      const impact = Math.min(1, progress * 1.9);
      for (let m = 0; m < 3; m++) {
        const mp = Math.max(0, Math.min(1, (progress - m * 0.11) * 2.25));
        const ox = tx + (m - 1) * 28;
        const oy = ty + (m === 1 ? -4 : 7);
        const mx = ox - 76 * (1 - mp);
        const my = oy - 118 * (1 - mp);
        drawOutlinedStroke(
          ctx,
          () => {
            ctx.moveTo(mx - 26, my - 36);
            ctx.lineTo(mx, my);
          },
          8.5 * fade,
          baseHex,
          '#090d16',
          '#fef08a'
        );
      }
      if (impact > 0.32) {
        drawGroundRing(ctx, tx, ty + 10, 18 + (progress - 0.2) * 82, baseHex, 4.5 * fade);
      }
      break;
    }

    case 'drain_orb': {
      const backP = Math.min(1, progress * 1.15);
      drawGroundRing(ctx, tx, ty + 12, 18 + progress * 34, '#4ade80', 2.6 * fade);
      for (let i = 0; i < 6; i++) {
        const t = Math.max(0, Math.min(1, backP - i * 0.08));
        const px = tx + (sx - tx) * t;
        const py = ty + (sy - ty) * t - Math.sin(t * Math.PI) * 24;
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'bubble_burst': {
      const travel = Math.min(1, progress * 1.65);
      for (let b = 0; b < 7; b++) {
        const t = Math.max(0, Math.min(1, travel - b * 0.07));
        const px = sx + dx * t;
        const py = sy + dy * t - Math.sin(t * Math.PI) * 18 + (b - 3) * 4;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.strokeStyle = '#082f49';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'shadow_phase': {
      drawGroundRing(ctx, tx, ty + 14, 16 + progress * 44, '#a78bfa', 3 * fade);
      for (let i = 0; i < 4; i++) {
        const ang = (Math.PI * 2 * i) / 4 + progress * 4.8;
        const dist = (1 - Math.min(1, progress * 1.4)) * 52 + 8;
        ctx.fillStyle = i % 2 === 0 ? '#7c3aed' : '#1e1b4b';
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(tx + Math.cos(ang) * dist, ty + Math.sin(ang) * dist * 0.72, 11 * fade, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'martial_impact': {
      const rush = Math.min(1, progress * 2.25);
      drawOutlinedStroke(
        ctx,
        () => {
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + dx * rush, sy + dy * rush);
        },
        4.2 * fade,
        '#ffffff',
        '#090d16',
        baseHex
      );
      const bursts = sid === 'tm46' || sid === 'tm42' ? 3 : 1;
      for (let b = 0; b < bursts; b++) {
        const bp = Math.max(0, progress - b * 0.13);
        drawOutlinedStroke(
          ctx,
          () => ctx.arc(tx + (b - 1) * 14, ty + (b % 2 === 0 ? -6 : 8), 10 + bp * 40, 0, Math.PI * 2),
          4.2 * fade,
          b === 1 ? '#fef08a' : baseHex,
          '#090d16',
          '#ffffff'
        );
      }
      break;
    }

    case 'orb_projectile':
    default: {
      const t = Math.min(1, progress * 1.85);
      const px = sx + dx * t;
      const py = sy + dy * t - Math.sin(t * Math.PI) * 15;
      if (t < 0.96) {
        ctx.fillStyle = baseHex;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      if (progress > 0.34) {
        const p2 = (progress - 0.34) / 0.66;
        drawOutlinedStroke(
          ctx,
          () => ctx.arc(tx, ty, 13 + p2 * 48, 0, Math.PI * 2),
          4 * fade,
          baseHex,
          '#090d16',
          '#ffffff'
        );
      }
      break;
    }
  }

  ctx.restore();
}

/**
 * Animación de lanzamiento de Poké Ball desde el entrenador hacia el Pokémon salvaje
 * y badge estilo cómic ("¡ATRAPADO!" / "¡ESCAPÓ!") durante ~1.5 segundos.
 */
export function drawBallThrowVfx(
  ctx: CanvasRenderingContext2D,
  ef: BallThrowEffect,
  assets: LoadedGameAssets | undefined,
  nowMs: number
) {
  const elapsed = nowMs - ef.createdAt;
  if (elapsed < 0 || elapsed > ef.durationMs) return;

  const p = elapsed / ef.durationMs;
  const ballImg = assets?.items?.[ef.ball];

  if (ef.mode === 'deploy') {
    const throwPhaseEnd = 0.48;
    ctx.save();

    if (p < throwPhaseEnd) {
      const t = Math.min(1, p / throwPhaseEnd);
      const easeT = 1 - Math.pow(1 - t, 1.35);
      const arcLift = Math.sin(t * Math.PI) * 38;
      const startY = ef.startY - 22;
      const landY = ef.targetY - 6;
      const bx = ef.startX + (ef.targetX - ef.startX) * easeT;
      const by = startY + (landY - startY) * easeT - arcLift;

      // Sombra sutil proyectada en el suelo siguiendo la trayectoria
      const floorY = ef.startY - 2 + (landY - (ef.startY - 2)) * easeT;
      ctx.globalAlpha = 0.16 + 0.16 * (1 - Math.sin(t * Math.PI));
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.ellipse(bx, floorY + 2, 7 + easeT * 3, 3.2 + easeT * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Estela luminosa delicada
      for (let s = 1; s <= 4; s++) {
        const st = Math.max(0, t - s * 0.075);
        const sEase = 1 - Math.pow(1 - st, 1.35);
        const sx = ef.startX + (ef.targetX - ef.startX) * sEase;
        const sy = startY + (landY - startY) * sEase - Math.sin(st * Math.PI) * 38;
        ctx.globalAlpha = (1 - s * 0.22) * 0.5;
        ctx.fillStyle = s % 2 === 0 ? '#bae6fd' : '#fef08a';
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.4, 3.6 - s * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 0.96;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(t * Math.PI * 3.5);
      if (ballImg) {
        ctx.drawImage(ballImg, -11, -11, 22, 22);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      const postP = (p - throwPhaseEnd) / (1 - throwPhaseEnd);
      const tx = ef.targetX;
      const ty = ef.targetY - 6;

      // Onda elíptica expansiva en el suelo al desplegarse el Pokémon
      const rippleFade = Math.max(0, 1 - postP);
      ctx.globalAlpha = rippleFade * 0.62;
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2.2 - postP * 1.1;
      ctx.beginPath();
      ctx.ellipse(tx, ty + 2, 10 + postP * 28, 4.5 + postP * 12, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = rippleFade * 0.42;
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(tx, ty + 2, 6 + postP * 19, 3 + postP * 8, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Destello suave de invocación ascendente
      if (postP < 0.52) {
        const flashP = postP / 0.52;
        const grad = ctx.createRadialGradient(tx, ty - 6, 1, tx, ty - 6, 16 + flashP * 16);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(1 - flashP) * 0.72})`);
        grad.addColorStop(0.5, `rgba(125, 211, 252, ${(1 - flashP) * 0.42})`);
        grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(tx, ty - 6, 16 + flashP * 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Poké Ball asentándose y desvaneciéndose suavemente tras abrirse
      if (ballImg && postP < 0.46) {
        const ballFade = 1 - postP / 0.46;
        const settleHop = Math.sin((postP / 0.46) * Math.PI) * 5;
        ctx.globalAlpha = ballFade * 0.92;
        ctx.save();
        ctx.translate(tx, ty - settleHop);
        ctx.scale(1 + postP * 0.25, 1 + postP * 0.25);
        ctx.drawImage(ballImg, -10.5, -10.5, 21, 21);
        ctx.restore();
      }

      // Destellos finos ascendentes sin texto invasivo
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + postP * 0.8;
        const sx = tx + Math.cos(ang) * (8 + postP * 16);
        const sy = ty - postP * 22 - (i % 2) * 5;
        ctx.globalAlpha = Math.max(0, 1 - postP * 1.1) * 0.78;
        ctx.fillStyle = i % 2 === 0 ? '#e0f2fe' : '#fef08a';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 * (1 - postP * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    return;
  }

  const throwPhaseEnd = 0.44;

  ctx.save();

  if (p < throwPhaseEnd) {
    const t = Math.min(1, p / throwPhaseEnd);
    const arcLift = Math.sin(t * Math.PI) * 56;
    const bx = ef.startX + (ef.targetX - ef.startX) * t;
    const by = ef.startY - 26 + (ef.targetY - 24 - (ef.startY - 26)) * t - arcLift;

    // Estela de puntos luminosos detrás de la Poké Ball
    for (let s = 1; s <= 4; s++) {
      const st = Math.max(0, t - s * 0.08);
      const sx = ef.startX + (ef.targetX - ef.startX) * st;
      const sy = ef.startY - 26 + (ef.targetY - 24 - (ef.startY - 26)) * st - Math.sin(st * Math.PI) * 56;
      ctx.globalAlpha = (1 - s * 0.2) * 0.72;
      ctx.fillStyle = ef.captured ? '#fde047' : '#bae6fd';
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(2, 5.5 - s), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(t * Math.PI * 5);
    if (ballImg) {
      ctx.drawImage(ballImg, -14, -14, 28, 28);
    } else {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else {
    const postP = (p - throwPhaseEnd) / (1 - throwPhaseEnd);
    const fadeOut = postP > 0.78 ? Math.max(0, 1 - (postP - 0.78) / 0.22) : 1;
    const tx = ef.targetX;
    const ty = ef.targetY - 24;

    // Destello radial breve de impacto
    if (postP < 0.35) {
      const flashP = postP / 0.35;
      ctx.globalAlpha = (1 - flashP) * 0.85;
      ctx.strokeStyle = ef.captured ? '#fde047' : '#f87171';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(tx, ty, 12 + flashP * 34, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Poké Ball rebotando sutilmente
    if (ballImg && postP < 0.48) {
      const bounce = Math.abs(Math.sin(postP * Math.PI * 3)) * 8 * (1 - postP);
      ctx.globalAlpha = 1 - postP * 1.4;
      ctx.save();
      ctx.translate(tx, ty - bounce);
      ctx.rotate(Math.sin(postP * 20) * 0.28);
      ctx.drawImage(ballImg, -13, -13, 26, 26);
      ctx.restore();
    }

    // Letrero estilo cómic "¡ATRAPADO!" o "¡ESCAPÓ!" con pop elástico y estallido de cómic
    const popScale = postP < 0.16 ? 0.55 + (postP / 0.16) * 0.58 : postP < 0.28 ? 1.13 - ((postP - 0.16) / 0.12) * 0.13 : 1;
    const floatY = ty - 26 - postP * 22;
    const label = ef.captured ? '¡ATRAPADO!' : '¡ESCAPÓ!';

    ctx.globalAlpha = fadeOut;
    ctx.save();
    ctx.translate(tx, floatY);
    ctx.scale(popScale, popScale);

    // Fondo cómic puntiagudo (starburst)
    const spikes = 12;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI) / spikes;
      const rx = i % 2 === 0 ? 58 : 44;
      const ry = i % 2 === 0 ? 22 : 15;
      const px = Math.cos(ang) * rx;
      const py = Math.sin(ang) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = ef.captured ? '#059669' : '#dc2626';
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#090d16';
    ctx.stroke();

    // Borde interno luminoso del cómic
    ctx.strokeStyle = ef.captured ? '#fde047' : '#fed7aa';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Tipografía cómic con contorno negro grueso y sombra
    ctx.font = '900 13px "Fredoka", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#090d16';
    ctx.strokeText(label, 0, 1);
    ctx.fillStyle = ef.captured ? '#fef08a' : '#ffffff';
    ctx.fillText(label, 0, 1);

    ctx.restore();
  }

  ctx.restore();
}

