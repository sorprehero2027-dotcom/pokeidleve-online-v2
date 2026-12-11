import { CarColorId, FacingDirection } from '../data/gameTypes';
import { CAR_MOUNT_COLORS } from '../data/itemsCatalog';

export interface CarMountRenderParams {
  x: number;
  y: number;
  facing: FacingDirection;
  color: CarColorId;
  heroFrame?: HTMLCanvasElement | null;
  heroSh?: number;
  isMoving?: boolean;
  walkCycle?: number;
  nowMs?: number;
  scale?: number;
}

export interface HorseMountRenderParams {
  x: number;
  y: number;
  facing: FacingDirection;
  heroFrame?: HTMLCanvasElement | null;
  heroSh?: number;
  isMoving?: boolean;
  walkCycle?: number;
  nowMs?: number;
  scale?: number;
}

function getCarPalette(color: CarColorId) {
  return CAR_MOUNT_COLORS.find((c) => c.id === color) ?? CAR_MOUNT_COLORS[0];
}

function drawSpokedWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  angle: number,
  caliperHex = '#ef4444'
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Low-profile sport tire
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tire sidewall highlight ring
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
  ctx.stroke();

  // Dark gunmetal forged brake disc background
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.fill();

  // Painted brake caliper peeking inside
  ctx.fillStyle = caliperHex;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.56, -0.55, 0.55);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  // Diamond-cut alloy Y-spokes
  ctx.rotate(angle);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = Math.max(1.15, r * 0.14);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64);
    ctx.stroke();
  }

  // Rim outer lip & gold center lock
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.21, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the trainer deeply seated inside a mount cockpit or astride a saddle,
 * clipping lower legs cleanly below `clipBottomY` so the character sits IN the
 * vehicle rather than standing above it.
 */
function drawSeatedDriver(
  ctx: CanvasRenderingContext2D,
  heroFrame: HTMLCanvasElement,
  cx: number,
  seatBaseY: number,
  heroSh: number,
  clipBottomY: number
) {
  const sw = (heroFrame.width / Math.max(1, heroFrame.height)) * heroSh;
  const topY = seatBaseY - heroSh;
  const clipTop = topY - 14;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - sw * 0.9, clipTop, sw * 1.8, Math.max(12, clipBottomY - clipTop));
  ctx.clip();
  ctx.drawImage(heroFrame, cx - sw / 2, topY, sw, heroSh);
  ctx.restore();
}

function drawChristmasLicensePlate(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  showText = true
) {
  ctx.save();
  // Brushed gold-trimmed dark evergreen Christmas plate
  ctx.fillStyle = '#064e3b';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 1.8);
  ctx.fill();
  ctx.stroke();

  // Tiny crimson ribbon header bar
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(cx - w / 2 + 1, cy - h / 2 + 1, w - 2, Math.max(1.5, h * 0.22));

  if (showText) {
    ctx.fillStyle = '#fef3c7';
    ctx.font = `900 ${Math.max(5.5, h * 0.64)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOEL-25', cx, cy + 1);
  }
  ctx.restore();
}

/**
 * Renders a sleek Corvette / Lamborghini / Jaguar-inspired open-top exotic supercar
 * in 4 directions with deep cockpit seating, tight tire/chassis drop shadow,
 * aero vents, and a festive Christmas rear license plate ('NOEL-25').
 */
export function drawConvertibleCarMount(
  ctx: CanvasRenderingContext2D,
  params: CarMountRenderParams
): void {
  const {
    x,
    y,
    facing,
    color,
    heroFrame,
    heroSh = 76,
    isMoving = false,
    walkCycle = 0,
    nowMs = 0,
    scale = 1,
  } = params;

  const pal = getCarPalette(color);
  const wheelSpin = isMoving ? walkCycle * 1.05 : 0;
  const engineBob = isMoving
    ? Math.sin(nowMs * 0.024) * 0.85
    : Math.sin(nowMs * 0.0045) * 0.25;
  const caliperHex = color === 'red' ? '#facc15' : '#ef4444';

  ctx.save();
  ctx.translate(x, y);
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }

  const isHorizontal = facing === 'left' || facing === 'right';

  if (isHorizontal) {
    const dir = facing === 'left' ? -1 : 1;

    // Tight chassis + tire contact shadow glued beneath the low-slung body
    ctx.fillStyle = 'rgba(2, 6, 23, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 45, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-25, 0, 11, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(25, 0, 11, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, engineBob);
    ctx.scale(dir, 1);

    // Exhaust motion puffs
    if (isMoving) {
      for (let i = 0; i < 2; i++) {
        const phase = (nowMs * 0.0085 + i * 0.5) % 1;
        ctx.fillStyle = `rgba(226, 232, 240, ${(0.38 * (1 - phase)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(-44 - phase * 14, -7.5 - phase * 5, 2.5 + phase * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Carbon-fiber lower ground-effects splitter & rear diffuser
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.roundRect(-43, -9, 88, 4.2, 2);
    ctx.fill();

    // Recessed cockpit tub & sport bucket headrest behind driver
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-17, -25, 31, 13, 4);
    ctx.fill();

    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-16, -29, 8.5, 11, 3);
    ctx.fill();
    ctx.stroke();

    // Seated driver tucked low into cockpit so waist/legs sit behind door sill
    if (heroFrame) {
      ctx.save();
      ctx.scale(dir, 1);
      drawSeatedDriver(ctx, heroFrame, dir * -2, 13, heroSh * 0.77, -17);
      ctx.restore();
    }

    // Exotic wedge supercar body shell (low Corvette/Lambo/Jaguar profile)
    const bodyGrad = ctx.createLinearGradient(0, -30, 0, -6);
    bodyGrad.addColorStop(0, pal.highlightHex);
    bodyGrad.addColorStop(0.26, pal.primaryHex);
    bodyGrad.addColorStop(0.75, pal.darkHex);
    bodyGrad.addColorStop(1, '#090d16');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-42, -7.5);
    ctx.lineTo(-43, -18.5);
    ctx.lineTo(-35, -24.5); // sculpted rear deck
    ctx.lineTo(-16, -24.5);
    ctx.lineTo(-12, -17.5); // low cockpit door cut
    ctx.lineTo(13, -17.5);
    ctx.lineTo(18, -23.5); // cowl shoulder
    ctx.quadraticCurveTo(34, -22, 44.5, -12.5); // aggressive wedge nose
    ctx.lineTo(43.5, -7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gloss hood specular crease
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-34, -22.5);
    ctx.lineTo(-17, -22.5);
    ctx.moveTo(19, -21.2);
    ctx.quadraticCurveTo(33, -19.8, 41, -13.5);
    ctx.stroke();

    // Aggressive Lamborghini/Corvette side intake scoop
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(-14, -15.5);
    ctx.lineTo(-3, -14.5);
    ctx.lineTo(-6, -9.5);
    ctx.lineTo(-16, -9.5);
    ctx.closePath();
    ctx.fill();

    // Gold/silver holiday speed stripe & festive holly emblem on front fender
    ctx.fillStyle = pal.stripeHex;
    ctx.fillRect(-35, -16, 17, 1.9);
    ctx.fillRect(19, -15.5, 19, 1.9);

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(26, -18.8, 2.0, 0, Math.PI * 2);
    ctx.arc(28.8, -18.3, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color === 'red' ? '#fde047' : '#ef4444';
    ctx.beginPath();
    ctx.arc(27.4, -18.8, 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Sleek carbon rear GT wing & side rear Christmas plate edge
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = pal.stripeHex;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-40, -24.5);
    ctx.lineTo(-45, -28.5);
    ctx.lineTo(-37, -28.5);
    ctx.lineTo(-34, -24.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rear license plate edge accent on rear bumper
    drawChristmasLicensePlate(ctx, -41.5, -12, 4.2, 4.4, false);

    // Sharp LED headlight + optional beam
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(35, -16);
    ctx.lineTo(42.5, -13.5);
    ctx.lineTo(39, -12);
    ctx.closePath();
    ctx.fill();
    if (isMoving) {
      const beam = ctx.createLinearGradient(43, -14, 72, -14);
      beam.addColorStop(0, 'rgba(254, 249, 195, 0.36)');
      beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(43, -15);
      ctx.lineTo(72, -21);
      ctx.lineTo(72, -7);
      ctx.lineTo(43, -12);
      ctx.closePath();
      ctx.fill();
    }

    // Ruby LED taillight blade
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-43.2, -19.2, 3.6, 3.2);

    // Steeply raked exotic frameless windshield IN FRONT of seated driver
    ctx.fillStyle = 'rgba(186, 230, 253, 0.56)';
    ctx.beginPath();
    ctx.moveTo(15, -22.5);
    ctx.lineTo(6, -34.5);
    ctx.lineTo(9.5, -34.5);
    ctx.lineTo(18.5, -22.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(15.5, -22.5);
    ctx.lineTo(6.5, -34.5);
    ctx.stroke();

    // Sculpted wheel wells + larger forged alloy wheels
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(-25, -7, 10.6, Math.PI, 0);
    ctx.arc(25, -7, 10.6, Math.PI, 0);
    ctx.fill();
    drawSpokedWheel(ctx, -25, -7, 9.1, wheelSpin, caliperHex);
    drawSpokedWheel(ctx, 25, -7, 9.1, wheelSpin, caliperHex);

    ctx.restore();
  } else {
    // Vertical ('down' or 'up') exotic supercar 3/4 view
    const isFront = facing === 'down';

    // Tight chassis shadow directly under body & wheels
    ctx.fillStyle = 'rgba(2, 6, 23, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 29, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, engineBob);

    // Wide flared staggered tires
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-29, -42, 7.5, 13, 3);
    ctx.roundRect(21.5, -42, 7.5, 13, 3);
    ctx.roundRect(-30, -17, 8.5, 14, 3);
    ctx.roundRect(21.5, -17, 8.5, 14, 3);
    ctx.fill();
    ctx.stroke();

    // Sculpted tapered supercar silhouette
    const vGrad = ctx.createLinearGradient(-26, -50, 26, -2);
    vGrad.addColorStop(0, pal.highlightHex);
    vGrad.addColorStop(0.32, pal.primaryHex);
    vGrad.addColorStop(1, pal.darkHex);

    ctx.fillStyle = vGrad;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    if (isFront) {
      // Wide rear haunches tapering cleanly toward aggressive front splitter
      ctx.moveTo(-24, -46);
      ctx.quadraticCurveTo(0, -51, 24, -46);
      ctx.lineTo(27, -20);
      ctx.quadraticCurveTo(25, -5, 17, -4);
      ctx.lineTo(-17, -4);
      ctx.quadraticCurveTo(-25, -5, -27, -20);
      ctx.closePath();
    } else {
      // Tapered nose ahead, muscular wide rear haunches nearest camera
      ctx.moveTo(-18, -48);
      ctx.quadraticCurveTo(0, -52, 18, -48);
      ctx.lineTo(26, -24);
      ctx.quadraticCurveTo(28, -6, 22, -4);
      ctx.lineTo(-22, -4);
      ctx.quadraticCurveTo(-28, -6, -26, -24);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();

    // Side mirrors
    ctx.fillStyle = pal.darkHex;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(-27.5, isFront ? -24 : -33, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(27.5, isFront ? -24 : -33, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dual racing stripes & hood louver vents
    ctx.fillStyle = pal.stripeHex;
    ctx.fillRect(-4.2, -48, 3.0, 42);
    ctx.fillRect(1.2, -48, 3.0, 42);

    // Open cockpit tub & sport bucket headrests
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-17.5, -36, 35, 20, 6);
    ctx.fill();

    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(-13.5, isFront ? -35 : -23, 10.5, 6.5, 2.4);
    ctx.roundRect(3, isFront ? -35 : -23, 10.5, 6.5, 2.4);
    ctx.fill();
    ctx.stroke();

    // Seated driver deep inside the cabin
    if (heroFrame) {
      drawSeatedDriver(ctx, heroFrame, 0, 14, heroSh * 0.77, isFront ? -18 : -17);
    }

    if (isFront) {
      // Swept exotic windshield glass across cowl in front of driver
      ctx.fillStyle = 'rgba(186, 230, 253, 0.58)';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-18, -21);
      ctx.quadraticCurveTo(0, -17, 18, -21);
      ctx.lineTo(15.5, -25.5);
      ctx.quadraticCurveTo(0, -22, -15.5, -25.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Front carbon splitter grille & twin angular LED headlights
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.roundRect(-13, -7.5, 26, 3.8, 1.8);
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(-22, -10);
      ctx.lineTo(-14, -7.5);
      ctx.lineTo(-16.5, -12);
      ctx.closePath();
      ctx.moveTo(22, -10);
      ctx.lineTo(14, -7.5);
      ctx.lineTo(16.5, -12);
      ctx.closePath();
      ctx.fill();

      // Festive holly badge on front nose
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(-1.5, -11.5, 1.8, 0, Math.PI * 2);
      ctx.arc(1.5, -11.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -11.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Rear view: carbon diffuser, GT wing, LED blades, quad exhausts & NOEL-25 plate
      ctx.fillStyle = 'rgba(186, 230, 253, 0.48)';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-17.5, -39, 35, 4.5, 2.2);
      ctx.fill();
      ctx.stroke();

      // Carbon GT rear spoiler
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = pal.stripeHex;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-24.5, -15.5, 49, 4.4, 1.8);
      ctx.fill();
      ctx.stroke();

      // Sculpted Y-blade LED taillights
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.roundRect(-22.5, -9.8, 10, 2.8, 1.3);
      ctx.roundRect(12.5, -9.8, 10, 2.8, 1.3);
      ctx.fill();

      // Festive Rear Christmas License Plate ('NOEL-25')
      drawChristmasLicensePlate(ctx, 0, -7.8, 20, 7.2, true);

      // Quad chrome exhaust tips in dark rear diffuser
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-19, -4.5, 38, 2.6);
      ctx.fillStyle = '#cbd5e1';
      for (const ex of [-15, -10.5, 10.5, 15]) {
        ctx.beginPath();
        ctx.arc(ex, -3.2, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renders a stylized Christmas Noble Horse mount with crimson-gold holiday saddle blanket,
 * holly/jingle-bell breastplate, leather bridle & reins, animated 4-leg gallop stride,
 * flowing mane/tail, and the equipped trainer cleanly seated astride across all 4 directions.
 */
export function drawChristmasHorseMount(
  ctx: CanvasRenderingContext2D,
  params: HorseMountRenderParams
): void {
  const {
    x,
    y,
    facing,
    heroFrame,
    heroSh = 78,
    isMoving = false,
    walkCycle = 0,
    nowMs = 0,
    scale = 1,
  } = params;

  const phase = isMoving ? walkCycle * 1.18 : nowMs * 0.0022;
  const strideA = isMoving ? Math.sin(phase) : 0;
  const strideB = isMoving ? Math.sin(phase + Math.PI * 0.65) : 0;
  const gallopBob = isMoving
    ? Math.abs(Math.sin(phase)) * -3.0
    : Math.sin(nowMs * 0.0034) * 0.45;
  const tailWave = isMoving
    ? Math.sin(nowMs * 0.015) * 4.6
    : Math.sin(nowMs * 0.004) * 1.8;
  const neckNod = isMoving ? Math.sin(phase) * 2.1 : Math.sin(nowMs * 0.0028) * 0.6;

  ctx.save();
  ctx.translate(x, y);
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }

  const isHorizontal = facing === 'left' || facing === 'right';

  if (isHorizontal) {
    const dir = facing === 'left' ? -1 : 1;

    // Ground hoof shadow beneath horse
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.beginPath();
    ctx.ellipse(2 * dir, -1, 36, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, gallopBob);
    ctx.scale(dir, 1);

    // Realistic articulated multi-joint equine hind leg (stifle -> gaskin -> backward-angled hock -> cannon -> fetlock -> hoof)
    const drawHindLeg = (
      hipX: number,
      hipY: number,
      swing: number,
      coatColor: string,
      shadowColor: string,
      isFar: boolean
    ) => {
      const lift = isMoving ? Math.max(0, swing) * 4.4 : 0;
      const forward = swing * 11.5;
      const stifleX = hipX + 3.5 + swing * 2.5;
      const stifleY = hipY + 7.5;
      const hockX = hipX - 4.2 + swing * 5.2;
      const hockY = hipY + 13.5 - lift * 0.35;
      const fetlockX = hipX - 0.5 + forward * 0.88;
      const fetlockY = -4.2 - lift;
      const hoofX = hipX + 1.5 + forward;
      const hoofY = -1.2 - lift * 0.85;

      // Muscular upper thigh / gaskin taper
      ctx.fillStyle = coatColor;
      ctx.strokeStyle = '#1c100a';
      ctx.lineWidth = isFar ? 1.3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(hipX - 4.8, hipY - 1);
      ctx.quadraticCurveTo(hipX + 5.5, hipY, stifleX + 2.2, stifleY);
      ctx.lineTo(hockX + 2.4, hockY);
      ctx.lineTo(hockX - 2.1, hockY - 0.5);
      ctx.quadraticCurveTo(hipX - 6.2, hipY + 6, hipX - 4.8, hipY - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Slender cannon bone & pastern
      ctx.strokeStyle = '#1c100a';
      ctx.lineWidth = isFar ? 4.4 : 4.9;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(hockX + 0.2, hockY - 0.5);
      ctx.lineTo(fetlockX, fetlockY);
      ctx.lineTo(hoofX, hoofY);
      ctx.stroke();

      ctx.strokeStyle = shadowColor;
      ctx.lineWidth = isFar ? 2.5 : 3.0;
      ctx.stroke();

      // White winter sock / fetlock + contoured equine hoof
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(fetlockX - 1.9, fetlockY - 0.5, 3.8, 3.0, 1);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(hoofX - 2.2, hoofY + 1.4);
      ctx.lineTo(hoofX + 3.0, hoofY + 1.4);
      ctx.lineTo(hoofX + 2.0, hoofY - 1.4);
      ctx.lineTo(hoofX - 1.7, hoofY - 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    // Realistic articulated equine foreleg (shoulder -> forearm -> carpus knee -> cannon -> fetlock -> hoof)
    const drawForeLeg = (
      shX: number,
      shY: number,
      swing: number,
      coatColor: string,
      shadowColor: string,
      isFar: boolean
    ) => {
      const lift = isMoving ? Math.max(0, swing) * 4.8 : 0;
      const reach = swing * 12.2;
      const kneeX = shX + reach * 0.52;
      const kneeY = shY + 11.2 - lift * 0.45;
      // Carpus flexes rearward subtly when lifted
      const flexBack = lift > 0.8 ? -2.4 : 0;
      const fetlockX = shX + reach * 0.86 + flexBack * 0.5;
      const fetlockY = -4.0 - lift;
      const hoofX = shX + reach + 1.4;
      const hoofY = -1.2 - lift * 0.85;

      // Muscular forearm tapering toward knee
      ctx.fillStyle = coatColor;
      ctx.strokeStyle = '#1c100a';
      ctx.lineWidth = isFar ? 1.3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(shX - 3.6, shY - 1);
      ctx.lineTo(shX + 4.1, shY);
      ctx.lineTo(kneeX + 2.1, kneeY);
      ctx.lineTo(kneeX - 2.0, kneeY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Slender fore-cannon & pastern
      ctx.strokeStyle = '#1c100a';
      ctx.lineWidth = isFar ? 4.2 : 4.7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(kneeX, kneeY - 0.5);
      ctx.lineTo(fetlockX, fetlockY);
      ctx.lineTo(hoofX, hoofY);
      ctx.stroke();

      ctx.strokeStyle = shadowColor;
      ctx.lineWidth = isFar ? 2.4 : 2.9;
      ctx.stroke();

      // White winter sock + sloped equine hoof
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(fetlockX - 1.8, fetlockY - 0.5, 3.7, 2.9, 1);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(hoofX - 2.1, hoofY + 1.4);
      ctx.lineTo(hoofX + 3.0, hoofY + 1.4);
      ctx.lineTo(hoofX + 2.0, hoofY - 1.4);
      ctx.lineTo(hoofX - 1.6, hoofY - 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    // Far-side legs (shaded chestnut behind barrel)
    drawHindLeg(-18.5, -24.5, -strideA, '#5c2614', '#451a03', true);
    drawForeLeg(18.5, -24.5, strideB, '#5c2614', '#451a03', true);

    // Flowing multi-strand cream-silver winter horse tail
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-24, -33);
    ctx.bezierCurveTo(
      -35 - Math.abs(tailWave) * 0.4,
      -34 + tailWave * 0.3,
      -43 - Math.abs(tailWave),
      -20 + tailWave * 0.7,
      -41 - Math.abs(tailWave) * 0.7,
      -7 + tailWave * 0.4
    );
    ctx.quadraticCurveTo(-34 - Math.abs(tailWave) * 0.4, -10 + tailWave * 0.25, -30, -21);
    ctx.quadraticCurveTo(-27, -26, -23, -27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tail hair strand shading lines
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-27, -30);
    ctx.quadraticCurveTo(-37 - Math.abs(tailWave) * 0.6, -21 + tailWave * 0.4, -38 - Math.abs(tailWave) * 0.5, -10);
    ctx.stroke();

    // Sculpted anatomical equine torso: rounded croup, gentle saddle hollow, prominent withers, deep breast & tucked flank
    const coatGrad = ctx.createLinearGradient(0, -40, 0, -16);
    coatGrad.addColorStop(0, '#c2590c');
    coatGrad.addColorStop(0.45, '#9a3412');
    coatGrad.addColorStop(1, '#5c220e');
    ctx.fillStyle = coatGrad;
    ctx.strokeStyle = '#1c100a';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-19, -36); // croup top
    ctx.bezierCurveTo(-11, -37.5, -5, -33.5, 2, -34.2); // loin & saddle back hollow
    ctx.quadraticCurveTo(10, -35.5, 16, -39.5); // withers crest
    ctx.quadraticCurveTo(23, -38, 25.5, -31); // shoulder slope
    ctx.bezierCurveTo(28.5, -24.5, 24.5, -17.5, 15.5, -17.5); // deep muscular chest
    ctx.bezierCurveTo(5, -17.0, -5, -17.2, -13.5, -19.2); // ribcage & flank tuck
    ctx.quadraticCurveTo(-23.5, -21.5, -24.8, -28.5); // stifle / rear haunch
    ctx.quadraticCurveTo(-25.2, -34.5, -19, -36); // rounded buttock
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle coat muscle sheen along ribcage & shoulder
    ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
    ctx.beginPath();
    ctx.ellipse(-2, -26, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Near-side articulated legs in foreground
    drawHindLeg(-16.5, -24, strideA, '#9a3412', '#7c2d12', false);
    drawForeLeg(19.5, -24, -strideB, '#9a3412', '#7c2d12', false);

    // Rich crimson & gold-trimmed Christmas saddle blanket & leather girth
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-13, -35);
    ctx.quadraticCurveTo(-3, -33.2, 8.5, -35.2);
    ctx.lineTo(10.5, -21.5);
    ctx.quadraticCurveTo(-1, -20.2, -14, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Girth strap around horse chest
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(4.5, -21.5);
    ctx.lineTo(4.5, -17.3);
    ctx.stroke();

    // Holly berry emblem embroidered on Christmas saddle pad
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(-8.5, -26.5, 2.3, 0, Math.PI * 2);
    ctx.arc(-5.2, -25.8, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-6.8, -26.6, 1.25, 0, Math.PI * 2);
    ctx.fill();

    // Full 1.0x Normal-Size Rider seated naturally astride the saddle!
    if (heroFrame) {
      ctx.save();
      ctx.scale(dir, 1);
      drawSeatedDriver(ctx, heroFrame, dir * -2, 0, heroSh, -8.5);
      ctx.restore();
    }

    // Saddle cantle & pommel bolster framing the seated rider
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-10.5, -36.5, 16, 4.6, 2.2);
    ctx.fill();
    ctx.stroke();

    // Stirrup leather & silver stirrup beneath rider's boot
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, -32);
    ctx.lineTo(-2.5, -11.5);
    ctx.stroke();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-5.2, -12.2, 5.8, 3.6, 1.2);
    ctx.stroke();

    // Muscular Arched Equine Neck & Chiseled Horse Head
    ctx.save();
    ctx.translate(18, -32);
    ctx.rotate((neckNod * Math.PI) / 180);

    // Festive red Christmas breast collar + golden sleigh bell
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-6, 7);
    ctx.lineTo(6.5, 11.5);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(6.5, 12.2, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flowing layered cream-ivory mane along arched neck crest
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(0, -18, 9, -25.5);
    ctx.lineTo(13, -17);
    ctx.quadraticCurveTo(6, -10, 2, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Arched neck + chiseled equine skull, ears, bridge of nose & soft muzzle
    const headGrad = ctx.createLinearGradient(0, -28, 25, 10);
    headGrad.addColorStop(0, '#c2590c');
    headGrad.addColorStop(0.55, '#9a3412');
    headGrad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#1c100a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-3, 9); // neck base underside
    ctx.quadraticCurveTo(1, -9, 10, -22); // arched crest to poll
    ctx.lineTo(11.5, -29.5); // far ear
    ctx.lineTo(13.8, -24.5);
    ctx.lineTo(15.2, -30.5); // near ear
    ctx.lineTo(17.6, -23.5); // brow
    ctx.lineTo(27.2, -14.2); // nasal bridge to upper muzzle
    ctx.quadraticCurveTo(28.5, -10.5, 25.0, -8.8); // soft rounded nose/lips
    ctx.lineTo(20.5, -9.2); // chin groove
    ctx.quadraticCurveTo(17.5, -7.2, 13.8, -9.5); // jaw jowl
    ctx.quadraticCurveTo(10.5, 0, 7.5, 9.5); // muscular throat & chest line
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White blaze, gentle nostril, expressive dark eye with specular glint
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(23.5, -13.6, 2.5, 1.3, 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(25.4, -11.4, 1.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(17.8, -18.2, 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(18.2, -18.6, 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Leather bridle cheek-strap, noseband & reins extending back to rider's hands
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(24.0, -12.6);
    ctx.lineTo(21.2, -9.4); // noseband
    ctx.moveTo(15.4, -22.2);
    ctx.lineTo(15.0, -10.5); // cheek-strap
    ctx.moveTo(15.2, -15.5);
    ctx.lineTo(22.6, -11.2); // bit strap
    ctx.stroke();

    ctx.strokeStyle = '#5c2614';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(22.2, -10.6);
    ctx.quadraticCurveTo(8, -6, -15, -2); // reins looping neatly to rider hands
    ctx.stroke();

    // Festive red holly ribbon near browband
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(15.2, -21.5, 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  } else {
    // Vertical ('down' or 'up') horse + full-size 1.0x rider view
    const isFront = facing === 'down';

    // Hoof ground shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 19, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, gallopBob);

    // Alternating left/right articulated legs with visible knees, white fetlocks & sloped hooves
    const leftLift = isMoving ? Math.max(0, strideA) * 4.5 : 0;
    const rightLift = isMoving ? Math.max(0, -strideA) * 4.5 : 0;

    for (const [lx, lift] of [
      [-8.5, leftLift],
      [8.5, rightLift],
    ] as const) {
      // Upper forearm / haunch
      ctx.fillStyle = '#9a3412';
      ctx.strokeStyle = '#1c100a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx - 3.6, -21);
      ctx.lineTo(lx + 3.6, -21);
      ctx.lineTo(lx + 2.4, -10 - lift * 0.5);
      ctx.lineTo(lx - 2.4, -10 - lift * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Slender cannon leg
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.roundRect(lx - 2.3, -11.5 - lift * 0.7, 4.6, 9.5, 1.6);
      ctx.fill();
      ctx.stroke();

      // White winter fetlock + dark hoof
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(lx - 2.2, -4.8 - lift * 0.85, 4.4, 2.3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(lx - 2.6, -2.5 - lift * 0.85, 5.2, 2.3);
    }

    // Muscular horse chest / barrel silhouette
    const vCoat = ctx.createLinearGradient(-15, -35, 15, -14);
    vCoat.addColorStop(0, '#c2590c');
    vCoat.addColorStop(0.55, '#9a3412');
    vCoat.addColorStop(1, '#5c220e');
    ctx.fillStyle = vCoat;
    ctx.strokeStyle = '#1c100a';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(0, -25, 15.2, 11.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crimson-gold Christmas saddle blanket wrapping horse's sides
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-15.8, -34.5, 31.6, 12.5, 4.5);
    ctx.fill();
    ctx.stroke();

    // Side stirrups visible flanking the saddle pad
    for (const sx of [-14.5, 14.5]) {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(sx - 2.1, -15, 4.2, 3.2, 1);
      ctx.stroke();
    }

    if (isFront) {
      // Full 1.0x Normal-Size Rider seated astride behind horse's withers/neck
      if (heroFrame) {
        drawSeatedDriver(ctx, heroFrame, 0, 1, heroSh, -9);
      }

      // Festive red chest harness + golden sleigh bell on horse breast
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-11.5, -27);
      ctx.quadraticCurveTo(0, -17, 11.5, -27);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -21.2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Collected Horse Neck & Chiseled Front-Facing Head (positioned at chest/waist height -20..-42 so rider face/torso stays 100% clear)
      ctx.save();
      ctx.translate(0, neckNod * 0.45);

      ctx.fillStyle = '#9a3412';
      ctx.strokeStyle = '#1c100a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7.2, -23);
      ctx.lineTo(-8.2, -37.5);
      ctx.lineTo(-9.5, -44.5); // left ear
      ctx.lineTo(-3.8, -39.5);
      ctx.lineTo(3.8, -39.5);
      ctx.lineTo(9.5, -44.5); // right ear
      ctx.lineTo(8.2, -37.5);
      ctx.lineTo(7.2, -23);
      ctx.quadraticCurveTo(4.8, -18.2, 0, -18.0); // sculpted front muzzle
      ctx.quadraticCurveTo(-4.8, -18.2, -7.2, -23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White blaze down forehead to muzzle
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(0, -27.8, 2.0, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cream forelock tuft + holly bow
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(0, -39.2, 4.2, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(-4.2, -39.2, 1.7, 0, Math.PI * 2);
      ctx.fill();

      // Horse eyes, nostrils & leather bridle muzzle strap + reins
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-4.9, -34.0, 1.35, 0, Math.PI * 2);
      ctx.arc(4.9, -34.0, 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.arc(-2.3, -21.2, 0.9, 0, Math.PI * 2);
      ctx.arc(2.3, -21.2, 0.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.roundRect(-5.6, -25.8, 11.2, 3.2, 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5.6, -24.5);
      ctx.quadraticCurveTo(-11, -30, -8.5, -37);
      ctx.moveTo(5.6, -24.5);
      ctx.quadraticCurveTo(11, -30, 8.5, -37);
      ctx.stroke();

      ctx.restore();
    } else {
      // Rear ('up') view: horse ears & cream mane crest visible ahead, full 1.0x rider seated clearly in saddle, flowing multi-strand tail behind
      ctx.fillStyle = '#9a3412';
      ctx.strokeStyle = '#1c100a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, -34);
      ctx.lineTo(-9, -46);
      ctx.lineTo(-3.2, -41);
      ctx.lineTo(3.2, -41);
      ctx.lineTo(9, -46);
      ctx.lineTo(7, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cream mane crest
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.roundRect(-3, -42, 6, 11, 2.8);
      ctx.fill();

      // Full 1.0x Normal-Size Rider seated astride
      if (heroFrame) {
        drawSeatedDriver(ctx, heroFrame, 0, 1, heroSh, -9);
      }

      // Festive gold-trimmed saddle cantle & flowing tail cascading behind
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-11, -29.5, 22, 5.8, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -25.5);
      ctx.quadraticCurveTo(tailWave, -15, tailWave * 0.75, -3);
      ctx.quadraticCurveTo(-3.5 + tailWave * 0.4, -7, -2.2, -23.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
}
