import { ElementType } from '../data/gameTypes';
import { SpriteOpaqueBounds } from './spriteLoader';

export type PokemonRigArchetype =
  | 'winged_avian'
  | 'mystic_levitate'
  | 'aquatic_swim'
  | 'serpent_crawler'
  | 'quadruped_beast'
  | 'compact_elastic'
  | 'martial_biped';

export interface ArticulatedDrawOptions {
  slug: string;
  elements: ElementType[];
  frame: HTMLCanvasElement | HTMLImageElement;
  bounds: SpriteOpaqueBounds;
  x: number;
  y: number;
  scale: number;
  faceRight: boolean;
  nowMs: number;
  seedOffset?: number;
  isMoving?: boolean;
  moveSpeedRatio?: number;
  attackProgress?: number; // 0 = idle/walk, 0..1 = strike pulse
  critProgress?: number;   // 0 = none, 0..1 = elastic impact squash/pop
  defeatedDim?: boolean;
  hitFlash?: boolean;
  tintOverlayColor?: string;
}

const WINGED_AVIAN_SLUGS = new Set([
  'butterfree', 'beedrill', 'pidgey', 'pidgeotto', 'pidgeot', 'spearow', 'fearow',
  'zubat', 'golbat', 'venomoth', 'farfetchd', 'scyther', 'aerodactyl', 'articuno',
  'zapdos', 'moltres', 'charizard', 'dragonite', 'hoothoot', 'noctowl', 'ledyba',
  'ledian', 'crobat', 'togetic', 'natu', 'xatu', 'yanma', 'murkrow', 'gligar',
  'scizor', 'delibird', 'skarmory', 'lugia', 'ho-oh', 'beautifly', 'dustox',
  'taillow', 'swellow', 'wingull', 'pelipper', 'masquerain', 'ninjask', 'shedinja',
  'vibrava', 'flygon', 'swablu', 'altaria', 'tropius', 'salamence', 'latias',
  'latios',
]);

const MYSTIC_LEVITATE_SLUGS = new Set([
  'abra', 'kadabra', 'alakazam', 'gastly', 'haunter', 'gengar', 'magnemite', 'magneton',
  'koffing', 'weezing', 'staryu', 'starmie', 'voltorb', 'electrode', 'porygon',
  'porygon2', 'mewtwo', 'mew', 'unown', 'misdreavus', 'wobbuffet', 'celebi',
  'ralts', 'kirlia', 'gardevoir', 'sableye', 'meditite', 'medicham', 'spoink',
  'grumpig', 'lunatone', 'solrock', 'baltoy', 'claydol', 'castform', 'shuppet',
  'banette', 'duskull', 'dusclops', 'chimecho', 'beldum', 'metang', 'jirachi',
  'deoxys', 'mr-mime', 'jynx',
]);

const AQUATIC_SWIM_SLUGS = new Set([
  'horsea', 'seadra', 'kingdra', 'goldeen', 'seaking', 'magikarp', 'gyarados',
  'lapras', 'vaporeon', 'tentacool', 'tentacruel', 'seel', 'dewgong', 'shellder',
  'cloyster', 'omanyte', 'omastar', 'kabuto', 'kabutops', 'chinchou', 'lanturn',
  'qwilfish', 'remoraid', 'octillery', 'mantine', 'suicune', 'carvanha', 'sharpedo',
  'wailmer', 'wailord', 'barboach', 'whiscash', 'feebas', 'milotic', 'gorebyss',
  'huntail', 'relicanth', 'luvdisc', 'kyogre', 'spheal', 'sealeo', 'walrein',
  'clamperl', 'corphish', 'crawdaunt', 'poliwag', 'lotad', 'surskit',
]);

const SERPENT_CRAWLER_SLUGS = new Set([
  'caterpie', 'metapod', 'weedle', 'kakuna', 'ekans', 'arbok', 'onix', 'steelix',
  'dratini', 'dragonair', 'sentret', 'furret', 'dunsparce', 'wurmple', 'silcoon',
  'cascoon', 'seviper', 'rayquaza',
]);

const QUADRUPED_BEAST_SLUGS = new Set([
  'bulbasaur', 'ivysaur', 'venusaur', 'rattata', 'raticate', 'nidoran-f', 'nidorina',
  'nidoran-m', 'nidorino', 'vulpix', 'ninetales', 'paras', 'parasect', 'growlithe',
  'arcanine', 'ponyta', 'rapidash', 'doduo', 'dodrio', 'krabby', 'kingler',
  'rhyhorn', 'rhydon', 'tauros', 'eevee', 'jolteon', 'flareon', 'chikorita',
  'bayleef', 'meganium', 'cyndaquil', 'quilava', 'spinarak', 'ariados', 'espeon',
  'umbreon', 'girafarig', 'swinub', 'piloswine', 'houndour', 'houndoom', 'phanpy',
  'donphan', 'stantler', 'miltank', 'raikou', 'entei', 'mudkip', 'poochyena',
  'mightyena', 'zigzagoon', 'linoone', 'electrike', 'manectric', 'numel', 'camerupt',
  'torkoal', 'trapinch', 'skitty', 'delcatty', 'absol', 'aron', 'lairon',
  'metagross', 'groudon',
]);

const COMPACT_ELASTIC_SLUGS = new Set([
  'jigglypuff', 'oddish', 'gloom', 'vileplume', 'venonat', 'diglett', 'dugtrio',
  'bellsprout', 'weepinbell', 'exeggcute', 'tangela', 'ditto', 'cleffa', 'igglybuff',
  'togepi', 'hoppip', 'skiploom', 'jumpluff', 'sunkern', 'sunflora', 'wooper',
  'pineco', 'forretress', 'shuckle', 'slugma', 'magcargo', 'corsola', 'seedot',
  'shroomish', 'azurill', 'gulpin', 'swalot', 'cacnea', 'wynaut', 'snorunt',
  'glalie', 'nosepass', 'lileep', 'cradily', 'anorith', 'shelgon', 'nincada',
]);

/**
 * Classifies any of the 386 species across Gen 1-3 into its anatomical rigging profile,
 * consulting curated species anatomy sets first and falling back cleanly by ElementType.
 */
export function resolvePokemonRigArchetype(
  slug: string,
  elements: ElementType[]
): PokemonRigArchetype {
  if (WINGED_AVIAN_SLUGS.has(slug)) return 'winged_avian';
  if (SERPENT_CRAWLER_SLUGS.has(slug)) return 'serpent_crawler';
  if (MYSTIC_LEVITATE_SLUGS.has(slug)) return 'mystic_levitate';
  if (AQUATIC_SWIM_SLUGS.has(slug)) return 'aquatic_swim';
  if (QUADRUPED_BEAST_SLUGS.has(slug)) return 'quadruped_beast';
  if (COMPACT_ELASTIC_SLUGS.has(slug)) return 'compact_elastic';

  const primary = elements[0] ?? 'NORMAL';
  const has = (t: ElementType) => elements.includes(t);
  if (has('VOLADOR')) return 'winged_avian';
  if (primary === 'PSÍQUICO' || primary === 'FANTASMA' || primary === 'HADA') {
    return 'mystic_levitate';
  }
  if (primary === 'AGUA') return 'aquatic_swim';
  if (primary === 'ROCA' || primary === 'TIERRA') return 'quadruped_beast';
  return 'martial_biped';
}

interface ElementKinematics {
  freqMult: number;
  breathScale: number;
  limbAmp: number;
  levitateAmp: number;
  postureLean: number;
}

function getElementKinematics(primary: ElementType): ElementKinematics {
  switch (primary) {
    case 'ELÉCTRICO':
      return { freqMult: 1.28, breathScale: 1.0, limbAmp: 1.18, levitateAmp: 0.7, postureLean: 0.045 };
    case 'FUEGO':
      return { freqMult: 1.12, breathScale: 1.24, limbAmp: 1.15, levitateAmp: 0.65, postureLean: 0.04 };
    case 'LUCHA':
      return { freqMult: 1.18, breathScale: 1.18, limbAmp: 1.32, levitateAmp: 0.5, postureLean: 0.055 };
    case 'DRAGÓN':
      return { freqMult: 1.02, breathScale: 1.22, limbAmp: 1.22, levitateAmp: 1.1, postureLean: 0.035 };
    case 'VOLADOR':
      return { freqMult: 1.22, breathScale: 0.95, limbAmp: 1.35, levitateAmp: 1.25, postureLean: 0.03 };
    case 'PSÍQUICO':
    case 'HADA':
      return { freqMult: 0.92, breathScale: 0.9, limbAmp: 1.05, levitateAmp: 1.38, postureLean: 0.015 };
    case 'FANTASMA':
    case 'SINIESTRO':
      return { freqMult: 0.96, breathScale: 1.05, limbAmp: 1.16, levitateAmp: 1.32, postureLean: 0.035 };
    case 'AGUA':
      return { freqMult: 1.06, breathScale: 1.1, limbAmp: 1.18, levitateAmp: 1.05, postureLean: 0.02 };
    case 'HIELO':
    case 'ACERO':
    case 'ROCA':
    case 'TIERRA':
      return { freqMult: 0.84, breathScale: 1.12, limbAmp: 0.92, levitateAmp: 0.55, postureLean: 0.02 };
    case 'PLANTA':
    case 'BICHO':
      return { freqMult: 1.08, breathScale: 1.06, limbAmp: 1.12, levitateAmp: 0.85, postureLean: 0.025 };
    case 'VENENO':
    case 'NORMAL':
    default:
      return { freqMult: 1.0, breathScale: 1.0, limbAmp: 1.05, levitateAmp: 0.75, postureLean: 0.025 };
  }
}

let cachedReduceMotion = false;
let lastReduceCheckMs = 0;
function isReducedMotionPreferred(nowMs: number): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  if (nowMs - lastReduceCheckMs > 4000) {
    lastReduceCheckMs = nowMs;
    cachedReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return cachedReduceMotion;
}

/**
 * Draws an articulated multi-part Pokemon onto `ctx` (head, torso breathing core,
 * independent left/right wings or arms/claws, and alternating grounded stride feet
 * or sinuous spine ribbons), eliminating rigid whole-box bouncing and preserving
 * pixel-crisp edges. Can also draw onto an offscreen silhouette canvas for aura outlines.
 */
export function renderArticulatedPokemonParts(
  ctx: CanvasRenderingContext2D,
  opts: ArticulatedDrawOptions
): void {
  const {
    slug,
    elements,
    frame,
    bounds,
    x,
    y,
    scale,
    faceRight,
    nowMs,
    seedOffset = 0,
    isMoving = false,
    moveSpeedRatio = 0.5,
    attackProgress = 0,
    critProgress = 0,
    defeatedDim = false,
  } = opts;

  const rawW = frame instanceof HTMLCanvasElement ? frame.width : frame.naturalWidth || frame.width || 48;
  const rawH = frame instanceof HTMLCanvasElement ? frame.height : frame.naturalHeight || frame.height || 48;
  if (rawW <= 1 || rawH <= 1) return;

  const bw = Math.max(4, bounds.w);
  const bh = Math.max(4, bounds.h);
  const bMinX = bounds.minX;
  const bMinY = bounds.minY;
  const bMaxX = bounds.maxX;
  const bMaxY = bounds.maxY;

  const archetype = resolvePokemonRigArchetype(slug, elements);
  const elemK = getElementKinematics(elements[0] ?? 'NORMAL');
  const reduced = isReducedMotionPreferred(nowMs);

  const motionScale = defeatedDim ? 0.15 : reduced ? 0.25 : 1.0;
  const idleFreq = 0.0042 * elemK.freqMult;
  const walkFreq = (0.0115 + moveSpeedRatio * 0.0065) * elemK.freqMult;
  const phaseIdle = nowMs * idleFreq + seedOffset;
  const phaseWalk = nowMs * walkFreq + seedOffset * 1.3;

  // Responsive combat strike & crit squash factors
  const strikeWave = attackProgress > 0 ? Math.sin(attackProgress * Math.PI) : 0;
  const critWave = critProgress > 0 ? Math.sin(critProgress * Math.PI) : 0;

  // Base visual coordinate alignment (feet planted neatly on anchor (x, y))
  const anchorCenterX = (bMinX + bMaxX) * 0.5;
  const baseWorldScale = scale;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y);
  if (faceRight) {
    ctx.scale(-1, 1);
  }

  // Elastic volume-preserving impact squash on critical strike
  if (critWave !== 0) {
    const sy = 1 - critWave * 0.14;
    const sx = 1 + critWave * 0.16;
    ctx.scale(sx, sy);
  }

  // Fallback for ultra-tiny sprites where strip cuts <3px would collapse
  if (bw < 16 || bh < 16) {
    const breath = 1 + Math.sin(phaseIdle) * 0.03 * motionScale;
    const drawOffX = -anchorCenterX * baseWorldScale;
    const drawOffY = (-rawH + (rawH - bMaxY)) * baseWorldScale + 1;
    ctx.scale(1 / breath, breath);
    ctx.drawImage(frame, drawOffX, drawOffY, rawW * baseWorldScale, rawH * baseWorldScale);
    ctx.restore();
    return;
  }

  // Helper converting source-canvas box into local anchored world coordinates
  const toLocalX = (srcX: number) => (srcX - anchorCenterX) * baseWorldScale;
  const toLocalY = (srcY: number) => (srcY - bMaxY) * baseWorldScale + 1;

  // Draw a cleanly clamped source slice transformed around a local pivot
  const drawCutPart = (
    sx0: number,
    sy0: number,
    sx1: number,
    sy1: number,
    tx: number,
    ty: number,
    rotRad = 0,
    scaleX = 1,
    scaleY = 1,
    pivotFracX = 0.5,
    pivotFracY = 0.5
  ) => {
    const cx0 = Math.max(0, Math.floor(sx0));
    const cy0 = Math.max(0, Math.floor(sy0));
    const cx1 = Math.min(rawW, Math.ceil(sx1));
    const cy1 = Math.min(rawH, Math.ceil(sy1));
    const sw = cx1 - cx0;
    const sh = cy1 - cy0;
    if (sw <= 0 || sh <= 0) return;

    const dx = toLocalX(cx0);
    const dy = toLocalY(cy0);
    const dw = sw * baseWorldScale;
    const dh = sh * baseWorldScale;
    const px = dx + dw * pivotFracX;
    const py = dy + dh * pivotFracY;

    ctx.save();
    ctx.translate(px + tx, py + ty);
    if (rotRad !== 0) ctx.rotate(rotRad);
    if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
    ctx.drawImage(frame, cx0, cy0, sw, sh, -dw * pivotFracX, -dh * pivotFracY, dw, dh);
    ctx.restore();
  };

  const forwardAttackShift = -strikeWave * 5.2 * baseWorldScale; // sprite native faces left -> -X is forward

  // --- ARCHETYPE 1 & 2: WINGED AVIAN / MARTIAL BIPED (Full Lateral Extremity + Head + Torso + Feet Stride) ---
  if (archetype === 'winged_avian' || archetype === 'martial_biped') {
    const isAvian = archetype === 'winged_avian';
    const wingBandL = bMinX + bw * (isAvian ? 0.27 : 0.25);
    const wingBandR = bMaxX - bw * (isAvian ? 0.27 : 0.25);
    const centerInnerL = wingBandL - Math.max(1.8, bw * 0.045);
    const centerInnerR = wingBandR + Math.max(1.8, bw * 0.045);

    const headCutY = bMinY + bh * 0.36;
    const torsoTopY = headCutY - Math.max(2, bh * 0.055);
    const hipCutY = bMinY + bh * 0.69;
    const legTopY = hipCutY - Math.max(2, bh * 0.055);
    const midFootX = anchorCenterX;

    // Breathing & Levitation/Hover baseline
    const breathWave = Math.sin(phaseIdle);
    const torsoScaleX = 1 + breathWave * 0.032 * elemK.breathScale * motionScale;
    const torsoScaleY = 1 - breathWave * 0.024 * elemK.breathScale * motionScale;
    const avianHoverY = isAvian
      ? (Math.sin(phaseIdle * 1.35) * (isMoving ? 3.4 : 2.6) - (isMoving ? 3.2 : 1.5)) * elemK.levitateAmp * motionScale
      : 0;
    const walkLean = isMoving ? -elemK.postureLean * (0.7 + moveSpeedRatio * 0.6) * motionScale : 0;

    // Alternating Foot Stride (grounded rather than floating whole sprite!)
    const strideX = isMoving && !isAvian ? Math.cos(phaseWalk) * 2.8 * elemK.limbAmp * motionScale : 0;
    const liftL = isMoving ? Math.max(0, Math.sin(phaseWalk)) * (isAvian ? 1.6 : 2.6) * motionScale : 0;
    const liftR = isMoving ? Math.max(0, -Math.sin(phaseWalk)) * (isAvian ? 1.6 : 2.6) * motionScale : 0;

    // Wing / Arm Kinematics
    const flapCycle = isAvian
      ? Math.sin(isMoving ? phaseWalk * 1.18 : phaseIdle * 1.65)
      : Math.sin(isMoving ? phaseWalk : phaseIdle * 1.05);
    const armAmp = elemK.limbAmp * motionScale;
    const leftLimbRot = isAvian
      ? (-0.18 * flapCycle - strikeWave * 0.28) * armAmp
      : (isMoving ? flapCycle * 0.2 : Math.sin(phaseIdle) * 0.075) * armAmp - strikeWave * 0.42;
    const rightLimbRot = isAvian
      ? (0.18 * flapCycle + strikeWave * 0.24) * armAmp
      : (isMoving ? -flapCycle * 0.2 : -Math.sin(phaseIdle) * 0.075) * armAmp + strikeWave * 0.18;
    const leftLimbY = isAvian
      ? -flapCycle * 3.1 * armAmp + avianHoverY
      : (isMoving ? -flapCycle * 1.4 : Math.sin(phaseIdle) * 1.1) * armAmp;
    const rightLimbY = isAvian
      ? -flapCycle * 3.1 * armAmp + avianHoverY
      : (isMoving ? flapCycle * 1.4 : Math.sin(phaseIdle) * 1.1) * armAmp;
    const strikeReachX = !isAvian ? -strikeWave * 4.5 * baseWorldScale : -strikeWave * 2.5 * baseWorldScale;

    // Head bob & predator focus tilt
    const headTilt = (isMoving ? Math.sin(phaseWalk * 2) * 0.025 : Math.sin(phaseIdle - 0.6) * 0.04) * motionScale - strikeWave * 0.09;
    const headBobY = (breathWave * 1.15 - (isMoving ? Math.abs(Math.sin(phaseWalk)) * 1.1 : 0)) * motionScale + avianHoverY;
    const torsoTx = forwardAttackShift * 0.55;
    const torsoTy = breathWave * 0.55 * motionScale + avianHoverY;

    // 1. Back/Trailing Limb (Right side on left-facing sprite)
    drawCutPart(
      wingBandR - 2,
      bMinY + bh * (isAvian ? 0.04 : 0.18),
      bMaxX,
      bMinY + bh * (isAvian ? 0.78 : 0.75),
      torsoTx + (isAvian ? 0.5 : 0),
      rightLimbY,
      rightLimbRot,
      1,
      1,
      0.16,
      0.34
    );

    // 2. Grounded Right & Left Lower Stride / Legs / Tail base
    drawCutPart(
      midFootX - 1.5,
      legTopY,
      centerInnerR,
      bMaxY,
      -strideX + torsoTx * 0.2,
      -liftR + avianHoverY * 0.75,
      isMoving ? Math.sin(phaseWalk) * 0.06 * motionScale : 0,
      1,
      1,
      0.5,
      0.18
    );
    drawCutPart(
      centerInnerL,
      legTopY,
      midFootX + 1.5,
      bMaxY,
      strideX + torsoTx * 0.2,
      -liftL + avianHoverY * 0.75,
      isMoving ? -Math.sin(phaseWalk) * 0.06 * motionScale : 0,
      1,
      1,
      0.5,
      0.18
    );

    // 3. Breathing Core Torso
    drawCutPart(
      centerInnerL,
      torsoTopY,
      centerInnerR,
      hipCutY,
      torsoTx,
      torsoTy,
      walkLean - strikeWave * 0.06,
      torsoScaleX,
      torsoScaleY,
      0.5,
      0.55
    );

    // 4. Head / Crest / Ears (nodding cleanly atop torso neck pivot)
    drawCutPart(
      centerInnerL - bw * 0.03,
      bMinY,
      centerInnerR + bw * 0.03,
      headCutY,
      forwardAttackShift * 0.75,
      headBobY,
      headTilt + walkLean,
      1,
      1,
      0.5,
      0.86
    );

    // 5. Front/Lead Wing or Striking Arm (Left flank on left-facing sprite)
    drawCutPart(
      bMinX,
      bMinY + bh * (isAvian ? 0.04 : 0.18),
      wingBandL + 2,
      bMinY + bh * (isAvian ? 0.78 : 0.75),
      torsoTx + strikeReachX,
      leftLimbY,
      leftLimbRot,
      1,
      1,
      0.84,
      0.34
    );

    ctx.restore();
    return;
  }

  // --- ARCHETYPE 3: MYSTIC LEVITATE (Zero-G Orbital Drift + Floating Arms/Aura + Ethereal Head Tilt) ---
  if (archetype === 'mystic_levitate') {
    const hoverY = Math.sin(phaseIdle * 1.15) * 3.6 * elemK.levitateAmp * motionScale - 2.2 * motionScale;
    const hoverX = Math.cos(phaseIdle * 0.75) * 1.6 * motionScale;
    const wingBandL = bMinX + bw * 0.25;
    const wingBandR = bMaxX - bw * 0.25;
    const centerL = wingBandL - Math.max(1.8, bw * 0.04);
    const centerR = wingBandR + Math.max(1.8, bw * 0.04);
    const headCutY = bMinY + bh * 0.38;
    const torsoTopY = headCutY - Math.max(2, bh * 0.05);
    const lowerCutY = bMinY + bh * 0.68;

    const armFloatL = Math.sin(phaseIdle * 1.15 - 0.85) * 3.2 * elemK.limbAmp * motionScale;
    const armFloatR = Math.sin(phaseIdle * 1.15 - 1.65) * 3.2 * elemK.limbAmp * motionScale;
    const lean = (isMoving ? -0.08 * moveSpeedRatio : Math.sin(phaseIdle * 0.7) * 0.03) * motionScale;

    // Back trailing arm / orb
    drawCutPart(
      wingBandR - 2,
      bMinY + bh * 0.15,
      bMaxX,
      bMinY + bh * 0.82,
      hoverX + forwardAttackShift * 0.5,
      hoverY + armFloatR,
      Math.sin(phaseIdle - 1.2) * 0.11 * motionScale,
      1,
      1,
      0.15,
      0.42
    );

    // Floating lower wisps / robes / tail
    drawCutPart(
      centerL,
      lowerCutY - 2.2,
      centerR,
      bMaxY,
      hoverX * 1.2 + (isMoving ? 2.4 : 0),
      hoverY * 0.9 + Math.sin(phaseIdle - 1.1) * 1.4 * motionScale,
      Math.sin(phaseIdle - 0.9) * 0.05 * motionScale + lean,
      1,
      1,
      0.5,
      0.2
    );

    // Core chest
    const breath = 1 + Math.sin(phaseIdle) * 0.028 * motionScale;
    drawCutPart(
      centerL,
      torsoTopY,
      centerR,
      lowerCutY,
      hoverX + forwardAttackShift * 0.6,
      hoverY,
      lean - strikeWave * 0.05,
      breath,
      1 / breath,
      0.5,
      0.5
    );

    // Head / Psychic crest
    drawCutPart(
      centerL - bw * 0.02,
      bMinY,
      centerR + bw * 0.02,
      headCutY,
      hoverX * 0.85 + forwardAttackShift * 0.85,
      hoverY + Math.sin(phaseIdle + 0.5) * 1.2 * motionScale,
      Math.sin(phaseIdle * 0.8) * 0.045 * motionScale + lean - strikeWave * 0.07,
      1,
      1,
      0.5,
      0.85
    );

    // Lead floating arm / telekinetic hand
    drawCutPart(
      bMinX,
      bMinY + bh * 0.15,
      wingBandL + 2,
      bMinY + bh * 0.82,
      hoverX + forwardAttackShift * 1.25,
      hoverY + armFloatL,
      -Math.sin(phaseIdle - 0.4) * 0.12 * motionScale - strikeWave * 0.34,
      1,
      1,
      0.85,
      0.42
    );

    ctx.restore();
    return;
  }

  // --- ARCHETYPE 4 & 5: AQUATIC SWIM / SERPENT CRAWLER (Multi-Band Fluid S-Wave Spine) ---
  if (archetype === 'aquatic_swim' || archetype === 'serpent_crawler') {
    const isSwim = archetype === 'aquatic_swim';
    const bands = 4;
    const overlap = Math.max(2, bh * 0.055);
    const waveSpeed = isMoving ? phaseWalk * 0.92 : phaseIdle * 1.35;
    const waveAmpX = (isMoving ? 2.9 : 1.7) * elemK.limbAmp * motionScale;
    const waveAmpY = (isSwim ? 2.2 : 1.15) * motionScale;

    for (let i = bands - 1; i >= 0; i--) {
      const f0 = i / bands;
      const f1 = (i + 1) / bands;
      const sy0 = bMinY + bh * f0 - (i > 0 ? overlap : 0);
      const sy1 = bMinY + bh * f1 + (i < bands - 1 ? overlap : 0);
      const wave = Math.sin(waveSpeed - i * 0.95);
      const bandLean = i === 0 ? -strikeWave * 0.09 : Math.cos(waveSpeed - i * 0.95) * 0.042 * motionScale;
      const bandTx = wave * waveAmpX * (0.45 + i * 0.25) + forwardAttackShift * (1 - i * 0.22);
      const bandTy =
        (isSwim ? Math.sin(phaseIdle * 1.2 - i * 0.5) * waveAmpY : -Math.max(0, wave) * 0.9 * motionScale) +
        (i === 1 ? Math.sin(phaseIdle) * 0.5 * motionScale : 0);
      const breathBand = i === 1 ? 1 + Math.sin(phaseIdle) * 0.03 * motionScale : 1;

      drawCutPart(
        bMinX,
        sy0,
        bMaxX,
        sy1,
        bandTx,
        bandTy,
        bandLean,
        breathBand,
        1 / breathBand,
        0.5,
        0.5
      );
    }
    ctx.restore();
    return;
  }

  // --- ARCHETYPE 6: QUADRUPED BEAST (Front Shoulder/Head Trot + Chest Breathe + Alternating Paw Stride) ---
  if (archetype === 'quadruped_beast') {
    const headBandY = bMinY + bh * 0.39;
    const bodyBotY = bMinY + bh * 0.72;
    const overlapY = Math.max(2, bh * 0.055);
    const breathWave = Math.sin(phaseIdle);
    const gallop = isMoving ? Math.sin(phaseWalk) : 0;
    const gallopCos = isMoving ? Math.cos(phaseWalk) : 0;

    // Grounded forelegs (front) vs hindlegs (rear) split at center X
    const strideAmp = 2.6 * elemK.limbAmp * motionScale;
    const foreLift = isMoving ? Math.max(0, gallop) * 2.5 * motionScale : 0;
    const hindLift = isMoving ? Math.max(0, -gallop) * 2.5 * motionScale : 0;

    // Hind legs (right side of left-facing sprite)
    drawCutPart(
      anchorCenterX - 2,
      bodyBotY - overlapY,
      bMaxX,
      bMaxY,
      -gallopCos * strideAmp + forwardAttackShift * 0.25,
      -hindLift,
      isMoving ? gallop * 0.07 * motionScale : 0,
      1,
      1,
      0.5,
      0.16
    );
    // Fore legs (left side)
    drawCutPart(
      bMinX,
      bodyBotY - overlapY,
      anchorCenterX + 2,
      bMaxY,
      gallopCos * strideAmp + forwardAttackShift * 0.45,
      -foreLift,
      isMoving ? -gallop * 0.07 * motionScale : 0,
      1,
      1,
      0.5,
      0.16
    );

    // Muscular barrel torso
    const torsoScaleX = 1 + breathWave * 0.032 * elemK.breathScale * motionScale;
    const torsoScaleY = 1 - breathWave * 0.022 * elemK.breathScale * motionScale;
    drawCutPart(
      bMinX,
      headBandY - overlapY,
      bMaxX,
      bodyBotY,
      forwardAttackShift * 0.65,
      (breathWave * 0.6 - (isMoving ? Math.abs(gallop) * 0.9 : 0)) * motionScale,
      (isMoving ? gallop * 0.035 : 0) * motionScale - strikeWave * 0.07,
      torsoScaleX,
      torsoScaleY,
      0.45,
      0.55
    );

    // Alert Head / Mane / Ears (front-upper slice)
    drawCutPart(
      bMinX,
      bMinY,
      bMinX + bw * 0.68,
      headBandY,
      forwardAttackShift * 0.95,
      (breathWave * 1.15 - (isMoving ? Math.abs(gallop) * 1.2 : 0)) * motionScale,
      (isMoving ? -gallop * 0.045 : Math.sin(phaseIdle - 0.5) * 0.038) * motionScale - strikeWave * 0.09,
      1,
      1,
      0.62,
      0.8
    );

    // Rear Crest / Tail tip (back-upper slice)
    drawCutPart(
      bMinX + bw * 0.62,
      bMinY,
      bMaxX,
      headBandY,
      forwardAttackShift * 0.45 + Math.sin(phaseIdle * 1.6) * 1.5 * motionScale,
      breathWave * 0.8 * motionScale,
      Math.sin(phaseIdle * 1.6) * 0.08 * motionScale,
      1,
      1,
      0.2,
      0.8
    );

    ctx.restore();
    return;
  }

  // --- ARCHETYPE 7: COMPACT ELASTIC (Pod/Round/Blob — Seamless 3-Ribbon Squash & Crown Sway) ---
  const cCut1 = bMinY + bh * 0.34;
  const cCut2 = bMinY + bh * 0.69;
  const cOverlap = Math.max(2, bh * 0.06);
  const cBreath = Math.sin(phaseIdle);
  const cWalk = isMoving ? Math.sin(phaseWalk) : 0;

  // Lower base grounded cleanly
  drawCutPart(
    bMinX,
    cCut2 - cOverlap,
    bMaxX,
    bMaxY,
    (isMoving ? Math.cos(phaseWalk) * 1.8 : 0) * motionScale + forwardAttackShift * 0.35,
    (isMoving ? -Math.max(0, cWalk) * 1.6 : 0) * motionScale,
    0,
    1 + cBreath * 0.025 * motionScale,
    1 - cBreath * 0.02 * motionScale,
    0.5,
    0.75
  );

  // Mid elastic core
  drawCutPart(
    bMinX,
    cCut1 - cOverlap,
    bMaxX,
    cCut2 + cOverlap * 0.4,
    forwardAttackShift * 0.7,
    (cBreath * 0.7 - (isMoving ? Math.abs(cWalk) * 1.1 : 0)) * motionScale,
    (isMoving ? -0.045 : 0) * motionScale - strikeWave * 0.07,
    1 + cBreath * 0.036 * elemK.breathScale * motionScale,
    1 - cBreath * 0.03 * elemK.breathScale * motionScale,
    0.5,
    0.55
  );

  // Crown / Leaf / Ears / Cap
  drawCutPart(
    bMinX,
    bMinY,
    bMaxX,
    cCut1 + cOverlap * 0.5,
    forwardAttackShift * 0.9,
    (cBreath * 1.3 - (isMoving ? Math.abs(cWalk) * 1.4 : 0)) * motionScale,
    (Math.sin(phaseIdle * 1.2 - 0.5) * 0.06 + (isMoving ? cWalk * 0.05 : 0)) * motionScale - strikeWave * 0.1,
    1,
    1,
    0.5,
    0.85
  );

  ctx.restore();
}
