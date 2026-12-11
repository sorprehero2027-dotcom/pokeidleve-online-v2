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
  critProgress?: number; // 0 = none, 0..1 = elastic impact squash/pop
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
 * Classifies any of the 386 species across Gen 1-3 into its anatomical movement profile,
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
  strideLift: number;
  hoverAmp: number;
  leanAngle: number;
}

function getElementKinematics(primary: ElementType): ElementKinematics {
  switch (primary) {
    case 'ELÉCTRICO':
      return { freqMult: 1.15, breathScale: 1.0, strideLift: 1.05, hoverAmp: 0.75, leanAngle: 0.042 };
    case 'FUEGO':
      return { freqMult: 1.08, breathScale: 1.15, strideLift: 1.0, hoverAmp: 0.75, leanAngle: 0.038 };
    case 'LUCHA':
      return { freqMult: 1.1, breathScale: 1.12, strideLift: 1.05, hoverAmp: 0.6, leanAngle: 0.045 };
    case 'DRAGÓN':
      return { freqMult: 0.98, breathScale: 1.12, strideLift: 1.0, hoverAmp: 1.05, leanAngle: 0.035 };
    case 'VOLADOR':
      return { freqMult: 1.08, breathScale: 0.95, strideLift: 1.05, hoverAmp: 1.15, leanAngle: 0.04 };
    case 'PSÍQUICO':
    case 'HADA':
      return { freqMult: 0.9, breathScale: 0.92, strideLift: 0.9, hoverAmp: 1.25, leanAngle: 0.025 };
    case 'FANTASMA':
    case 'SINIESTRO':
      return { freqMult: 0.92, breathScale: 1.0, strideLift: 0.95, hoverAmp: 1.2, leanAngle: 0.032 };
    case 'AGUA':
      return { freqMult: 0.98, breathScale: 1.05, strideLift: 0.95, hoverAmp: 1.0, leanAngle: 0.03 };
    case 'HIELO':
    case 'ACERO':
    case 'ROCA':
    case 'TIERRA':
      return { freqMult: 0.85, breathScale: 1.05, strideLift: 0.82, hoverAmp: 0.65, leanAngle: 0.024 };
    case 'PLANTA':
    case 'BICHO':
      return { freqMult: 1.0, breathScale: 1.04, strideLift: 0.95, hoverAmp: 0.85, leanAngle: 0.028 };
    case 'VENENO':
    case 'NORMAL':
    default:
      return { freqMult: 0.96, breathScale: 1.0, strideLift: 0.92, hoverAmp: 0.8, leanAngle: 0.028 };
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
 * Renders the full cohesive Pokémon sprite frame anchored firmly at `(x, y)` without
 * chopping limbs into separate rectangles. Synchronizes idle breathing, grounded stride,
 * aerial/aquatic glide, and decisive combat wind-up/lunge while preserving every species'
 * silhouette, crisp pixel outline, and anatomical integrity.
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

  const rawW =
    frame instanceof HTMLCanvasElement ? frame.width : frame.naturalWidth || frame.width || 48;
  const rawH =
    frame instanceof HTMLCanvasElement ? frame.height : frame.naturalHeight || frame.height || 48;
  if (rawW <= 1 || rawH <= 1) return;

  const bMinX = bounds.minX;
  const bMaxX = bounds.maxX;
  const bMaxY = bounds.maxY;
  const anchorCenterX = (bMinX + bMaxX) * 0.5;

  const archetype = resolvePokemonRigArchetype(slug, elements);
  const elemK = getElementKinematics(elements[0] ?? 'NORMAL');
  const reduced = isReducedMotionPreferred(nowMs);

  const motionScale = defeatedDim ? 0.15 : reduced ? 0.25 : 1.0;
  const clampedSpeed = Math.max(0.15, Math.min(1.0, moveSpeedRatio));

  // Calm idle breathing & moderate velocity-coupled stride cadence
  const idleFreq = 0.0029 * elemK.freqMult;
  const walkFreq = (0.0078 + clampedSpeed * 0.0042) * elemK.freqMult;
  const phaseIdle = nowMs * idleFreq + seedOffset;
  const phaseWalk = nowMs * walkFreq + seedOffset * 1.15;

  const breath = Math.sin(phaseIdle);
  const stepWave = Math.sin(phaseWalk);
  const stepArc = Math.abs(stepWave); // 0 when planted on ground, 1 at peak stride
  const stepPlant = 1 - stepArc;

  let tx = 0;
  let ty = 0;
  let rotRad = 0;
  let sx = 1 + breath * 0.013 * elemK.breathScale * motionScale;
  let sy = 1 - breath * 0.016 * elemK.breathScale * motionScale;

  // Cohesive locomotion kinematics tailored per body type (zero trembling, zero card wobble)
  if (
    archetype === 'winged_avian' ||
    archetype === 'mystic_levitate' ||
    archetype === 'aquatic_swim'
  ) {
    const hoverBase = archetype === 'mystic_levitate' ? -2.2 : archetype === 'winged_avian' ? -2.0 : -1.0;
    const hoverBob =
      Math.sin(phaseIdle * 1.12) *
      (isMoving ? 2.1 : 1.6) *
      elemK.hoverAmp *
      motionScale;
    ty += hoverBase * motionScale + hoverBob;
    if (isMoving) {
      rotRad -= (0.048 + clampedSpeed * 0.022) * motionScale;
      ty -= clampedSpeed * 1.2 * motionScale;
    } else {
      rotRad += Math.sin(phaseIdle * 0.65) * 0.014 * motionScale;
    }
  } else if (isMoving) {
    // Grounded walk/trot synchronized smoothly to travel direction (native faces left -> -X is forward)
    const maxLift =
      archetype === 'compact_elastic'
        ? 2.4
        : archetype === 'serpent_crawler'
          ? 1.2
          : 1.75;
    ty -= stepArc * maxLift * elemK.strideLift * motionScale;
    // Slight ground-contact weight absorption when paw/foot plants down
    sy *= 1 - stepPlant * 0.022 * motionScale;
    sx *= 1 + stepPlant * 0.016 * motionScale;
    // Consistent subtle forward lean into movement (never side-to-side rocking!)
    const forwardTilt = -(elemK.leanAngle + clampedSpeed * 0.018) * motionScale;
    const strideMicroPitch =
      archetype === 'quadruped_beast'
        ? Math.cos(phaseWalk * 2) * 0.01 * motionScale
        : archetype === 'serpent_crawler'
          ? Math.sin(phaseWalk) * 0.018 * motionScale
          : 0;
    rotRad += forwardTilt + strideMicroPitch;
    if (archetype === 'quadruped_beast') {
      tx -= stepArc * 0.65 * scale * motionScale;
    }
  }

  // Subtle, crisp 2-stage combat strike animation (gentle windup + controlled forward lunge)
  if (attackProgress > 0 && !defeatedDim) {
    const p = Math.max(0, Math.min(1, attackProgress));
    if (p < 0.26) {
      const w = Math.sin((p / 0.26) * Math.PI * 0.5);
      tx += w * 1.1 * scale * motionScale;
      rotRad += w * 0.022 * motionScale;
      sy *= 1 - w * 0.03 * motionScale;
      sx *= 1 + w * 0.025 * motionScale;
    } else {
      const s = Math.sin(((p - 0.26) / 0.74) * Math.PI);
      tx -= s * 2.6 * scale * motionScale;
      ty -= s * 0.7 * scale * motionScale;
      rotRad -= s * 0.042 * motionScale;
      sx *= 1 + s * 0.025 * motionScale;
      sy *= 1 - s * 0.02 * motionScale;
    }
  }

  // Elastic volume-preserving impact squash on critical strike
  if (critProgress > 0) {
    const critWave = Math.sin(Math.max(0, Math.min(1, critProgress)) * Math.PI);
    sy *= 1 - critWave * 0.11;
    sx *= 1 + critWave * 0.12;
  }

  const drawOffX = -anchorCenterX * scale;
  const drawOffY = (-rawH + (rawH - bMaxY)) * scale + 1;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x + (faceRight ? -tx : tx), y + ty);
  if (faceRight) {
    ctx.scale(-1, 1);
  }
  if (rotRad !== 0) {
    ctx.rotate(rotRad);
  }
  if (sx !== 1 || sy !== 1) {
    ctx.scale(sx, sy);
  }
  ctx.drawImage(frame, drawOffX, drawOffY, rawW * scale, rawH * scale);
  ctx.restore();
}
