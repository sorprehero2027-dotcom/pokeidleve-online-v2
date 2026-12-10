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

function getCarPalette(color: CarColorId) {
  return CAR_MOUNT_COLORS.find((c) => c.id === color) ?? CAR_MOUNT_COLORS[0];
}

function drawSpokedWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  angle: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Rubber tire
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Metallic alloy rim
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();

  // Spinning 5-spoke center
  ctx.rotate(angle);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = Math.max(1.2, r * 0.16);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56);
    ctx.stroke();
  }

  // Gold center cap
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeatedDriver(
  ctx: CanvasRenderingContext2D,
  heroFrame: HTMLCanvasElement,
  cx: number,
  seatY: number,
  heroSh: number,
  clipBottomY: number
) {
  const sw = (heroFrame.width / Math.max(1, heroFrame.height)) * heroSh;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - sw, seatY - heroSh - 12, sw * 2, Math.max(16, clipBottomY - (seatY - heroSh - 12)));
  ctx.clip();
  ctx.drawImage(heroFrame, cx - sw / 2, seatY - heroSh, sw, heroSh);
  ctx.restore();
}

/**
 * Renders a stylized top-down convertible sports car mount in 4 directions
 * with the equipped trainer seated cleanly in the open cockpit.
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
  const wheelSpin = isMoving ? walkCycle * 0.95 : 0;
  const engineBob = isMoving ? Math.sin(nowMs * 0.022) * 1.15 : Math.sin(nowMs * 0.004) * 0.35;

  ctx.save();
  ctx.translate(x, y);
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }

  const isHorizontal = facing === 'left' || facing === 'right';

  if (isHorizontal) {
    const dir = facing === 'left' ? -1 : 1;

    // Ground drop shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 40, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, engineBob);
    ctx.scale(dir, 1);

    // Exhaust puff particles when driving
    if (isMoving) {
      for (let i = 0; i < 2; i++) {
        const phase = ((nowMs * 0.008 + i * 0.5) % 1);
        ctx.fillStyle = `rgba(226, 232, 240, ${(0.45 * (1 - phase)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(-41 - phase * 14, -9 - phase * 6, 3 + phase * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rear lower chassis + dark interior well
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-36, -24, 72, 16, 6);
    ctx.fill();

    // Tan / Burgundy sport bucket seats
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-17, -33, 13, 14, 4);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Seated trainer inside open cockpit (unflipped back to natural left/right draw)
    if (heroFrame) {
      ctx.save();
      ctx.scale(dir, 1);
      drawSeatedDriver(ctx, heroFrame, dir * -2, -5, heroSh * 0.88, -14);
      ctx.restore();
    }

    // Lower sleek sports car body shell
    const bodyGrad = ctx.createLinearGradient(0, -32, 0, -6);
    bodyGrad.addColorStop(0, pal.highlightHex);
    bodyGrad.addColorStop(0.28, pal.primaryHex);
    bodyGrad.addColorStop(1, pal.darkHex);

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-37, -11);
    ctx.lineTo(-39, -22);
    ctx.quadraticCurveTo(-36, -28, -22, -29);
    ctx.lineTo(-14, -27);
    ctx.lineTo(-10, -20);
    ctx.lineTo(14, -20);
    ctx.lineTo(18, -28);
    ctx.quadraticCurveTo(33, -27, 40, -19);
    ctx.lineTo(39, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Side racing accent stripe & holiday gold trim
    ctx.fillStyle = pal.stripeHex;
    ctx.fillRect(-34, -18, 22, 2.6);
    ctx.fillRect(16, -18, 19, 2.6);

    // Chrome side door line & handle
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-10, -17);
    ctx.lineTo(13, -17);
    ctx.stroke();

    // Raked chrome windshield
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(15, -26);
    ctx.lineTo(7, -39);
    ctx.stroke();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.beginPath();
    ctx.moveTo(15, -26);
    ctx.lineTo(7, -39);
    ctx.lineTo(11, -39);
    ctx.lineTo(18, -26);
    ctx.closePath();
    ctx.fill();

    // Headlight + warm beam & rear ruby taillight + twin chrome spoiler/exhaust
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(37.5, -19.5, 3.2, 2.4, -0.25, 0, Math.PI * 2);
    ctx.fill();
    if (isMoving) {
      const beam = ctx.createLinearGradient(39, -20, 68, -20);
      beam.addColorStop(0, 'rgba(254, 249, 195, 0.42)');
      beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(39, -21);
      ctx.lineTo(68, -28);
      ctx.lineTo(68, -11);
      ctx.lineTo(39, -17);
      ctx.closePath();
      ctx.fill();
    }

    // Taillight & rear spoiler lip
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-39.5, -22, 3, 4.5);
    ctx.fillStyle = pal.darkHex;
    ctx.fillRect(-41, -30, 8, 3);

    // Subtle festive holly bow emblem on front fender
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(24, -22, 2.2, 0, Math.PI * 2);
    ctx.arc(27, -21.5, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color === 'red' ? '#fde047' : '#ef4444';
    ctx.beginPath();
    ctx.arc(25.5, -22, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Front & rear alloy wheels
    drawSpokedWheel(ctx, -23, -8, 9.2, wheelSpin);
    drawSpokedWheel(ctx, 24, -8, 9.2, wheelSpin);

    ctx.restore();
  } else {
    // Vertical ('down' or 'up') 3/4 top-down convertible view
    const isFront = facing === 'down';

    // Ground shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, engineBob);

    // Wheel arches / protruding sport tires
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-29, -42, 7, 14, 3);
    ctx.roundRect(22, -42, 7, 14, 3);
    ctx.roundRect(-30, -18, 8, 15, 3);
    ctx.roundRect(22, -18, 8, 15, 3);
    ctx.fill();
    ctx.stroke();

    // Car body shell
    const vGrad = ctx.createLinearGradient(-26, -50, 26, -2);
    vGrad.addColorStop(0, pal.highlightHex);
    vGrad.addColorStop(0.35, pal.primaryHex);
    vGrad.addColorStop(1, pal.darkHex);

    ctx.fillStyle = vGrad;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-26, -50, 52, 46, 12);
    ctx.fill();
    ctx.stroke();

    // Center racing stripe
    ctx.fillStyle = pal.stripeHex;
    ctx.fillRect(-3.2, -49, 6.4, 44);

    // Open cockpit interior well
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-18, -36, 36, 22, 6);
    ctx.fill();

    // Dual leather headrests
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-14, isFront ? -35 : -23, 11, 7, 2.5);
    ctx.roundRect(3, isFront ? -35 : -23, 11, 7, 2.5);
    ctx.fill();

    // Seated trainer in driver seat
    if (heroFrame) {
      drawSeatedDriver(ctx, heroFrame, 0, -2, heroSh * 0.88, -14);
    }

    if (isFront) {
      // Curved glass windshield across lower cockpit rim
      ctx.fillStyle = 'rgba(186, 230, 253, 0.6)';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-19, -22, 38, 6, 3);
      ctx.fill();
      ctx.stroke();

      // Chrome front grille & warm headlights
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-11, -8, 22, 4, 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(-18, -9, 4.5, 2.6, 0, 0, Math.PI * 2);
      ctx.ellipse(18, -9, 4.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Windshield frame at top of cockpit + rear trunk spoiler & ruby taillights
      ctx.fillStyle = 'rgba(186, 230, 253, 0.5)';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-19, -40, 38, 5, 3);
      ctx.fill();
      ctx.stroke();

      // Rear trunk spoiler
      ctx.fillStyle = pal.darkHex;
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-24, -14, 48, 5, 2);
      ctx.fill();
      ctx.stroke();

      // Ruby taillights + dual chrome exhaust tips
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.roundRect(-21, -8, 9, 3.4, 1.5);
      ctx.roundRect(12, -8, 9, 3.4, 1.5);
      ctx.fill();

      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(-11, -3.5, 2.2, 0, Math.PI * 2);
      ctx.arc(11, -3.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  ctx.restore();
}
