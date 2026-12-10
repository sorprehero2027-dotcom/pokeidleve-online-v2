import React, { useEffect, useRef, useState } from 'react';
import {
  Dices,
  Pause,
  Play,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { BIOME_FRONT_BANNERS } from '../data/biomeBanners';
import {
  CharacterGender,
  FacingDirection,
  TrainerOutfitId,
} from '../data/gameTypes';
import { OUTFIT_CATALOG } from '../data/itemsCatalog';
import { ELEMENT_COLORS, getPokemonAnimUrl, POKEMON_BY_SLUG } from '../data/worldData';
import {
  getPokemonSpriteFrameWithBounds,
  LoadedGameAssets,
} from '../engine/spriteLoader';

const PixelCompassIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="5" y="1" width="6" height="1" fill="#fbbf24" />
    <rect x="4" y="2" width="1" height="1" fill="#f59e0b" />
    <rect x="11" y="2" width="1" height="1" fill="#f59e0b" />
    <rect x="5" y="2" width="6" height="1" fill="#451a03" />
    <rect x="3" y="3" width="10" height="10" fill="#1e293b" />
    <rect x="4" y="3" width="8" height="1" fill="#fbbf24" />
    <rect x="4" y="12" width="8" height="1" fill="#b45309" />
    <rect x="2" y="5" width="1" height="6" fill="#f59e0b" />
    <rect x="13" y="5" width="1" height="6" fill="#f59e0b" />
    <rect x="4" y="4" width="8" height="8" fill="#0f172a" />
    <rect x="5" y="5" width="6" height="6" fill="#134e4a" />
    <rect x="7" y="4" width="2" height="1" fill="#fde047" />
    <rect x="7" y="11" width="2" height="1" fill="#fde047" />
    <rect x="4" y="7" width="1" height="2" fill="#fde047" />
    <rect x="11" y="7" width="1" height="2" fill="#fde047" />
    <rect x="8" y="5" width="2" height="2" fill="#ef4444" />
    <rect x="9" y="5" width="1" height="1" fill="#fca5a5" />
    <rect x="7" y="7" width="2" height="2" fill="#fde047" />
    <rect x="6" y="9" width="2" height="2" fill="#f8fafc" />
    <rect x="6" y="10" width="1" height="1" fill="#94a3b8" />
  </svg>
);

const PixelHealingCenterIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="5" width="12" height="3" fill="#dc2626" />
    <rect x="3" y="4" width="10" height="1" fill="#ef4444" />
    <rect x="4" y="3" width="8" height="1" fill="#f8fafc" />
    <rect x="2" y="8" width="12" height="6" fill="#f1f5f9" />
    <rect x="2" y="13" width="12" height="1" fill="#94a3b8" />
    <rect x="7" y="4" width="2" height="2" fill="#ffffff" />
    <rect x="6" y="5" width="4" height="1" fill="#fde047" />
    <rect x="6" y="9" width="4" height="5" fill="#0284c7" />
    <rect x="7" y="10" width="2" height="4" fill="#38bdf8" />
    <rect x="3" y="9" width="2" height="2" fill="#7dd3fc" />
    <rect x="11" y="9" width="2" height="2" fill="#7dd3fc" />
    <rect x="1" y="12" width="1" height="2" fill="#16a34a" />
    <rect x="14" y="12" width="1" height="2" fill="#16a34a" />
  </svg>
);

const PixelAutoHuntIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="11" y="1" width="1" height="3" fill="#fbbf24" />
    <rect x="10" y="1" width="1" height="1" fill="#fde047" />
    <rect x="3" y="3" width="10" height="11" fill="#334155" />
    <rect x="2" y="4" width="1" height="9" fill="#1e293b" />
    <rect x="13" y="4" width="1" height="9" fill="#1e293b" />
    <rect x="4" y="4" width="8" height="6" fill="#064e3b" />
    <rect x="5" y="5" width="6" height="4" fill="#10b981" />
    <rect x="6" y="6" width="4" height="2" fill="#6ee7b7" />
    <rect x="7" y="6" width="2" height="1" fill="#ef4444" />
    <rect x="7" y="7" width="2" height="1" fill="#ffffff" />
    <rect x="4" y="11" width="3" height="2" fill="#fbbf24" />
    <rect x="9" y="11" width="1" height="1" fill="#38bdf8" />
    <rect x="11" y="11" width="1" height="1" fill="#f43f5e" />
    <rect x="9" y="12" width="3" height="1" fill="#94a3b8" />
  </svg>
);

const PixelMysteryRewardIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="5" y="1" width="1" height="2" fill="#fbbf24" />
    <rect x="7" y="1" width="2" height="2" fill="#fde047" />
    <rect x="10" y="1" width="1" height="2" fill="#fbbf24" />
    <rect x="5" y="3" width="6" height="1" fill="#b45309" />
    <rect x="5" y="4" width="6" height="1" fill="#fef3c7" />
    <rect x="4" y="5" width="8" height="2" fill="#fef9c3" />
    <rect x="3" y="7" width="10" height="5" fill="#fde68a" />
    <rect x="4" y="12" width="8" height="2" fill="#f59e0b" />
    <rect x="5" y="14" width="6" height="1" fill="#92400e" />
    <rect x="5" y="7" width="2" height="2" fill="#10b981" />
    <rect x="9" y="9" width="2" height="2" fill="#10b981" />
    <rect x="7" y="5" width="2" height="1" fill="#34d399" />
    <rect x="6" y="10" width="2" height="2" fill="#34d399" />
  </svg>
);

export type StarterSlug = 'bulbasaur' | 'charmander' | 'squirtle';

interface CharacterCreationModalProps {
  assets: LoadedGameAssets;
  defaultName?: string;
  defaultGender?: CharacterGender;
  defaultOutfit?: TrainerOutfitId;
  onComplete: (choice: {
    playerName: string;
    gender: CharacterGender;
    outfit: TrainerOutfitId;
    starterSlug: StarterSlug;
  }) => void;
}

const STARTER_SLUGS: StarterSlug[] = ['bulbasaur', 'charmander', 'squirtle'];
const DEFAULT_CREATION_BG =
  './assets/aistudio/Gemini_Generated_Image_eq2p5keq2p5keq2p_33f27e72.jfif';

const TRAINER_NAME_IDEAS_MALE = [
  'RedBrisa',
  'AshKanto',
  'LeoAventura',
  'KaiSol',
  'DanteViento',
  'MaxEstelar',
];

const TRAINER_NAME_IDEAS_FEMALE = [
  'AuraBrisa',
  'LunaKanto',
  'NiaEstelar',
  'MayaSol',
  'IrisViento',
  'KoraLuz',
];

const DIRECTION_CYCLE: FacingDirection[] = ['down', 'left', 'up', 'right'];

export const CharacterCreationModal: React.FC<CharacterCreationModalProps> = ({
  assets,
  defaultName = 'Entrenador',
  defaultGender = 'male',
  defaultOutfit = 'classic',
  onComplete,
}) => {
  const [name, setName] = useState(defaultName);
  const [gender, setGender] = useState<CharacterGender>(defaultGender);
  const [outfit, setOutfit] = useState<TrainerOutfitId>(
    OUTFIT_CATALOG.slice(0, 4).some((o) => o.id === defaultOutfit) ? defaultOutfit : 'classic'
  );
  const [facing, setFacing] = useState<FacingDirection>('down');
  const [starterSlug, setStarterSlug] = useState<StarterSlug>('charmander');
  const [nameError, setNameError] = useState<string | null>(null);

  // Interactive preview customization controls
  const [isWalking, setIsWalking] = useState(true);
  const [autoTurn, setAutoTurn] = useState(false);
  const [showCompanionGlow, setShowCompanionGlow] = useState(true);

  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedOutfitDef =
    OUTFIT_CATALOG.find((o) => o.id === outfit) ?? OUTFIT_CATALOG[0];
  const selectedStarterDef = POKEMON_BY_SLUG[starterSlug] ?? POKEMON_BY_SLUG.charmander;
  const starterAccent = ELEMENT_COLORS[selectedStarterDef.elements[0]] ?? ELEMENT_COLORS.FUEGO;

  // Auto turntable rotation when enabled
  useEffect(() => {
    if (!autoTurn) return;
    const id = setInterval(() => {
      setFacing((prev) => {
        const idx = DIRECTION_CYCLE.indexOf(prev);
        return DIRECTION_CYCLE[(idx + 1) % DIRECTION_CYCLE.length];
      });
    }, 1350);
    return () => clearInterval(id);
  }, [autoTurn]);

  // Living animated backdrop behind the Character Creation dialog
  useEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 0.6180339) % 1,
      y: (i * 0.381966) % 1,
      vx: ((i % 3) - 1) * 0.005 + 0.004,
      vy: -(0.007 + (i % 4) * 0.003),
      size: 1.6 + (i % 3) * 0.9,
      phase: i * 0.9,
      warm: i % 2 === 0,
    }));

    let rafId = 0;
    let lastNow = performance.now();

    const syncSize = () => {
      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      const nw = Math.max(320, Math.round(window.innerWidth * dpr));
      const nh = Math.max(240, Math.round(window.innerHeight * dpr));
      if (canvas.width !== nw || canvas.height !== nh) {
        canvas.width = nw;
        canvas.height = nh;
      }
    };

    syncSize();
    window.addEventListener('resize', syncSize);

    const drawBg = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const t = now * 0.001;

      syncSize();
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Drifting Auroras Boreales ribbons across the upper sky behind the modal
      const auroras = [
        { baseY: h * 0.19, amp: h * 0.045, bandH: h * 0.23, speed: 0.34, phase: 0, colors: ['rgba(52, 211, 153, 0)', 'rgba(52, 211, 153, 0.24)', 'rgba(34, 211, 238, 0.18)', 'rgba(52, 211, 153, 0)'] },
        { baseY: h * 0.26, amp: h * 0.055, bandH: h * 0.26, speed: 0.26, phase: 2.1, colors: ['rgba(34, 211, 238, 0)', 'rgba(16, 185, 129, 0.19)', 'rgba(168, 85, 247, 0.17)', 'rgba(34, 211, 238, 0)'] },
        { baseY: h * 0.14, amp: h * 0.036, bandH: h * 0.19, speed: 0.42, phase: 4.3, colors: ['rgba(110, 231, 183, 0)', 'rgba(45, 212, 191, 0.2)', 'rgba(192, 132, 252, 0.14)', 'rgba(110, 231, 183, 0)'] },
      ];
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const a of auroras) {
        const animT = reduceMotion ? 0 : t * a.speed;
        const grad = ctx.createLinearGradient(0, a.baseY - a.bandH * 0.6, 0, a.baseY + a.bandH * 0.7);
        grad.addColorStop(0, a.colors[0]);
        grad.addColorStop(0.32, a.colors[1]);
        grad.addColorStop(0.68, a.colors[2]);
        grad.addColorStop(1, a.colors[3]);
        ctx.fillStyle = grad;
        ctx.beginPath();
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const rx = (i / steps) * w;
          const waveTop =
            a.baseY -
            a.bandH * 0.36 +
            Math.sin(animT + i * 0.55 + a.phase) * a.amp +
            Math.cos(animT * 0.7 + i * 0.9) * a.amp * 0.45;
          if (i === 0) ctx.moveTo(rx, waveTop);
          else ctx.lineTo(rx, waveTop);
        }
        for (let i = steps; i >= 0; i--) {
          const rx = (i / steps) * w;
          const waveBot =
            a.baseY +
            a.bandH * 0.48 +
            Math.sin(animT * 0.85 + i * 0.5 + a.phase + 0.8) * a.amp * 0.9;
          ctx.lineTo(rx, waveBot);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Subtle aurora vertical shimmer curtains & horizon rays
      if (!reduceMotion) {
        for (let i = 0; i < 5; i++) {
          const cx = w * (0.12 + i * 0.19) + Math.sin(t * 0.25 + i * 1.4) * w * 0.035;
          const beam = ctx.createLinearGradient(cx, 0, cx + w * 0.04, h * 0.78);
          beam.addColorStop(0, i % 2 === 0 ? 'rgba(52, 211, 153, 0.11)' : 'rgba(56, 189, 248, 0.09)');
          beam.addColorStop(0.45, 'rgba(167, 243, 208, 0.04)');
          beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.035, 0);
          ctx.lineTo(cx + w * 0.035, 0);
          ctx.lineTo(cx + w * 0.1, h * 0.78);
          ctx.lineTo(cx - w * 0.02, h * 0.78);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Drifting golden fireflies & aurora dust motes across the backdrop
      for (const p of particles) {
        if (!reduceMotion) {
          p.x += (p.vx + Math.sin(t * 0.65 + p.phase) * 0.004) * dt;
          p.y += p.vy * dt;
          if (p.y < -0.02) {
            p.y = 1.02;
            p.x = (p.x + 0.29) % 1;
          }
          if (p.x > 1.02) p.x = -0.02;
          if (p.x < -0.02) p.x = 1.02;
        }
        const px = p.x * w;
        const py = p.y * h;
        const alpha = reduceMotion ? 0.55 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.4 + p.phase));
        const r = p.size * (w / 1280);
        const halo = ctx.createRadialGradient(px, py, 0, px, py, r * 3.8);
        halo.addColorStop(
          0,
          p.warm
            ? `rgba(253, 224, 71, ${(0.75 * alpha).toFixed(3)})`
            : `rgba(110, 231, 183, ${(0.68 * alpha).toFixed(3)})`
        );
        halo.addColorStop(1, 'rgba(103, 232, 249, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, r * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(drawBg);
    };

    rafId = requestAnimationFrame(drawBg);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  // Real-time 60fps Live Trainer + Companion Showcase Stage
  useEffect(() => {
    const cvs = previewCanvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const seq = [0, 1, 2, 1];
    let rafId = 0;

    const accentColor =
      starterSlug === 'bulbasaur'
        ? '#34d399'
        : starterSlug === 'charmander'
          ? '#fb923c'
          : '#38bdf8';

    const grassTufts = Array.from({ length: 42 }, (_, i) => ({
      x: 6 + ((i * 8.6 + (i % 3) * 3) % 348),
      yOffset: (i % 5) * 9,
      h: 7 + (i % 4) * 3,
      phase: i * 0.52,
      tone: i % 3,
      hasFlower: i % 7 === 0,
      flowerColor: i % 14 === 0 ? '#fde047' : i % 21 === 0 ? '#f8fafc' : '#67e8f9',
    }));

    const drawStage = (now: number) => {
      const w = cvs.width;
      const h = cvs.height;
      const t = now * 0.001;

      ctx.clearRect(0, 0, w, h);

      // 1. Scenic Meadow Sky with subtle northern aurora mist
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      skyGrad.addColorStop(0, '#072244');
      skyGrad.addColorStop(0.55, '#0e3c68');
      skyGrad.addColorStop(1, '#145478');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Delicate Aurora wave in showcase sky
      const auroraGrad = ctx.createLinearGradient(0, 8, w, 58);
      auroraGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
      auroraGrad.addColorStop(0.35, 'rgba(52, 211, 153, 0.22)');
      auroraGrad.addColorStop(0.68, 'rgba(56, 189, 248, 0.18)');
      auroraGrad.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      for (let ax = 0; ax <= w; ax += 24) {
        const ay = 26 + Math.sin(ax * 0.025 + (reduceMotion ? 0 : t * 0.9)) * 7;
        ctx.lineTo(ax, ay);
      }
      ctx.lineTo(w, 64);
      ctx.lineTo(0, 64);
      ctx.closePath();
      ctx.fill();

      // Soft horizon light bloom
      const sunY = h * 0.35;
      const sunGrad = ctx.createRadialGradient(w * 0.5, sunY, 4, w * 0.5, sunY, 74);
      sunGrad.addColorStop(0, 'rgba(167, 243, 208, 0.24)');
      sunGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant distant rolling silhouette hills
      ctx.fillStyle = '#0c3040';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.67);
      ctx.quadraticCurveTo(w * 0.26, h * 0.53, w * 0.55, h * 0.62);
      ctx.quadraticCurveTo(w * 0.82, h * 0.54, w, h * 0.64);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Drifting mini painted clouds inside showcase
      for (let c = 0; c < 3; c++) {
        const cx = ((c * 110 + (reduceMotion ? 0 : t * (7 + c * 3))) % (w + 90)) - 45;
        const cy = 20 + c * 15;
        ctx.fillStyle = 'rgba(226, 232, 240, 0.11)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 26 + c * 6, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Lush Layered Villa Brisa Meadow Floor
      const floorY = h * 0.66;
      const hillGrad = ctx.createLinearGradient(0, floorY - 10, 0, h);
      hillGrad.addColorStop(0, '#1c6b42');
      hillGrad.addColorStop(0.42, '#114d35');
      hillGrad.addColorStop(1, '#072226');
      ctx.fillStyle = hillGrad;
      ctx.beginPath();
      ctx.moveTo(0, floorY + 8);
      ctx.quadraticCurveTo(w * 0.5, floorY - 12, w, floorY + 6);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Sunlit meadow crest rim
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, floorY + 8);
      ctx.quadraticCurveTo(w * 0.5, floorY - 12, w, floorY + 6);
      ctx.stroke();

      // Rich layered swaying meadow grass clusters + wildflowers + breeze highlights
      const bladeColors = ['#22c55e', '#4ade80', '#16a34a'];
      for (const gt of grassTufts) {
        const baseY = floorY + 8 + gt.yOffset;
        const breeze = reduceMotion
          ? 0
          : Math.sin(t * 2.4 + gt.phase) * 3.2 + Math.cos(t * 1.1 + gt.x * 0.04) * 1.4;
        ctx.lineCap = 'round';

        // Main left/center/right blades of the tuft
        for (let b = -1; b <= 1; b++) {
          ctx.strokeStyle = bladeColors[(gt.tone + b + 3) % 3];
          ctx.globalAlpha = b === 0 ? 0.78 : 0.58;
          ctx.lineWidth = b === 0 ? 1.8 : 1.3;
          const bx = gt.x + b * 2.4;
          const bh = gt.h - Math.abs(b) * 2;
          ctx.beginPath();
          ctx.moveTo(bx, baseY);
          ctx.quadraticCurveTo(
            bx + breeze * 0.45 + b * 1.1,
            baseY - bh * 0.55,
            bx + breeze + b * 2.2,
            baseY - bh
          );
          ctx.stroke();
        }

        if (gt.hasFlower) {
          const fx = gt.x + breeze * 0.9;
          const fy = baseY - gt.h - 1;
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = gt.flowerColor;
          ctx.beginPath();
          ctx.arc(fx, fy, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // 3. Glowing pedestal ring under trainer & companion
      const trainerX = Math.round(w * 0.39);
      const trainerFootY = Math.round(h * 0.87);
      const compX = Math.round(w * 0.68);
      const compFootY = Math.round(h * 0.86);

      if (showCompanionGlow) {
        const pulse = reduceMotion ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3.2);
        ctx.save();
        ctx.strokeStyle = accentColor;
        ctx.globalAlpha = 0.35 + pulse * 0.25;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(w * 0.52, trainerFootY - 2, 92 + pulse * 4, 16, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Rising elemental sparkles around pedestal
        for (let s = 0; s < 6; s++) {
          const cyc = reduceMotion ? s * 0.16 : (t * 0.45 + s * 0.167) % 1;
          const sx = w * 0.25 + ((s * 43 + Math.sin(cyc * Math.PI * 2 + s) * 14) % (w * 0.56));
          const sy = trainerFootY - 6 - cyc * 95;
          const fade = cyc < 0.2 ? cyc / 0.2 : 1 - (cyc - 0.2) / 0.8;
          ctx.fillStyle = accentColor;
          ctx.globalAlpha = Math.max(0, fade * 0.65);
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Draw Animated Trainer
      const bank =
        assets.heroOutfitSprites?.[outfit]?.[gender] ?? assets.heroSprites[gender];
      const frames = bank[facing];
      const frameIdx =
        isWalking && !reduceMotion ? seq[Math.floor(now / 210) % 4] : 1;
      const frame = frames[frameIdx];

      ctx.imageSmoothingEnabled = false;
      const sh = 122;
      const sw = (frame.width / frame.height) * sh;
      const stepLift = isWalking && !reduceMotion && frameIdx !== 1 ? 2 : 0;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(trainerX, trainerFootY - 2, 28, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(
        frame,
        Math.round(trainerX - sw / 2),
        Math.round(trainerFootY - sh - stepLift),
        sw,
        sh
      );

      // 5. Draw Live Companion Pokémon beside Trainer
      const compRes = getPokemonSpriteFrameWithBounds(starterSlug, false, now);
      if (compRes) {
        const { frame: pFrame, bounds } = compRes;
        const rawW = pFrame.width || 48;
        const rawH = pFrame.height || 48;
        const pScale = 1.48;
        const pW = rawW * pScale;
        const pH = rawH * pScale;
        const offX = -((bounds.minX + bounds.maxX) * 0.5) * pScale;
        const offY = -pH + (rawH - bounds.maxY) * pScale + 2;
        const bob = reduceMotion ? 0 : Math.sin(t * 3.8) * 2.5;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.beginPath();
        ctx.ellipse(compX, compFootY - 2, 23, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(compX, compFootY - 2 + bob);
        ctx.drawImage(pFrame, offX, offY, pW, pH);
        ctx.restore();
      }

      // 6. Foreground meadow grass blades framing trainer & companion feet
      for (let fg = 0; fg < 16; fg++) {
        const fx = 10 + fg * 22;
        const fy = h - 4;
        const breeze = reduceMotion ? 0 : Math.sin(t * 2.7 + fg * 0.7) * 3.4;
        ctx.strokeStyle = fg % 2 === 0 ? '#4ade80' : '#22c55e';
        ctx.globalAlpha = 0.48;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(fx + breeze * 0.5, fy - 7, fx + breeze, fy - 12 - (fg % 3) * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(drawStage);
    };

    rafId = requestAnimationFrame(drawStage);
    return () => cancelAnimationFrame(rafId);
  }, [assets, gender, outfit, facing, starterSlug, isWalking, showCompanionGlow]);

  const handleSuggestName = () => {
    const pool = gender === 'female' ? TRAINER_NAME_IDEAS_FEMALE : TRAINER_NAME_IDEAS_MALE;
    const filtered = pool.filter((candidate) => candidate !== name);
    const pick = filtered[Math.floor(Math.random() * filtered.length)] ?? pool[0];
    setName(pick);
    if (nameError) setNameError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setNameError('Escribe un nombre de al menos 2 caracteres.');
      return;
    }
    setNameError(null);
    onComplete({
      playerName: cleaned.slice(0, 16),
      gender,
      outfit,
      starterSlug,
    });
  };

  const dirButtons: { id: FacingDirection; label: string }[] = [
    { id: 'down', label: 'Frente' },
    { id: 'left', label: 'Izq.' },
    { id: 'right', label: 'Der.' },
    { id: 'up', label: 'Espalda' },
  ];

  const outfitLayers =
    gender === 'female' ? selectedOutfitDef.layersFemale : selectedOutfitDef.layersMale;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-[#090f14]">
      {/* Rich Living Villa Brisa Panoramic Backdrop + Northern Lights */}
      <img
        src={DEFAULT_CREATION_BG}
        alt=""
        aria-hidden="true"
        className="animate-creation-horizon pointer-events-none fixed inset-0 w-full h-full object-cover blur-sm opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(16,185,129,0.16),rgba(10,16,22,0.84)_74%)]"
      />
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 modal-frame w-full max-w-[1020px] rounded-2xl overflow-hidden flex flex-col border-2 border-amber-300/60 shadow-[0_24px_68px_rgba(0,0,0,0.78)] my-auto"
      >
        {/* Stylized Header Bar with Custom Villa Brisa Emblem & Spacious Poke Display Title */}
        <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-[#102422] via-[#162d30] to-[#1a2219] border-b border-amber-400/40 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Custom Villa Brisa Crest Icon */}
            <div className="relative w-13 h-13 rounded-2xl bg-gradient-to-br from-emerald-950/90 via-amber-950/60 to-slate-950 border-2 border-amber-300/75 shadow-[0_0_20px_rgba(251,191,36,0.28)] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
                <defs>
                  <linearGradient id="vbCrestSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0f766e" />
                  </linearGradient>
                  <linearGradient id="vbCrestRoof" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
                <path
                  d="M24 4 L40 10 V24 C40 34 32 41 24 44 C16 41 8 34 8 24 V10 Z"
                  fill="url(#vbCrestSky)"
                  stroke="#fde047"
                  strokeWidth="2.4"
                />
                <path d="M13 28 Q24 22 35 28 L35 34 Q24 40 13 34 Z" fill="#10b981" />
                <path d="M16 24 L24 14 L32 24 Z" fill="url(#vbCrestRoof)" stroke="#451a03" strokeWidth="1.4" />
                <rect x="19" y="24" width="10" height="8" rx="1" fill="#fef3c7" stroke="#451a03" strokeWidth="1.3" />
                <circle cx="24" cy="28" r="2.2" fill="#ef4444" stroke="#0f172a" strokeWidth="0.9" />
                <path d="M24 7 L25.4 10.2 L28.8 10.6 L26.2 12.8 L26.9 16.1 L24 14.4 L21.1 16.1 L21.8 12.8 L19.2 10.6 L22.6 10.2 Z" fill="#fef08a" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <h1 className="poke-title-arcade font-display font-black text-2xl sm:text-3xl tracking-wide leading-none select-none">
                CREACIÓN DE PERSONAJE
              </h1>
              <p className="text-xs sm:text-[13px] text-emerald-100/90 leading-snug">
                Define tu identidad y compañero Pokémon antes de iniciar tu aventura en Villa Brisa
              </p>
            </div>
          </div>
          <div className="text-right flex flex-col items-end gap-1 shrink-0">
            <span className="poke-wordmark-yellow font-display font-black text-2xl sm:text-3xl tracking-wider leading-none select-none">
              POKEIDLEVE
            </span>
            <span className="font-mono-num text-[11px] font-bold text-amber-300">
              Beta Oficial V2.0
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6 bg-[#0d161d]/95 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Identity, Initial Outfits & Live Animated Duo Stage */}
          <div className="lg:col-span-6 p-4 rounded-xl bg-[#131e25] border border-emerald-500/30 flex flex-col gap-3.5">
            {/* Trainer Name + Sugerencia + Name Tip */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="trainer-name-input"
                  className="text-[11px] font-extrabold text-cyan-300 uppercase tracking-wider"
                >
                  Nombre de Entrenador
                </label>
                <button
                  type="button"
                  onClick={handleSuggestName}
                  className="text-[11px] font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Dices className="w-3.5 h-3.5" />
                  <span>Sugerir nombre</span>
                </button>
              </div>
              <input
                id="trainer-name-input"
                type="text"
                maxLength={16}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                placeholder="Ej: RedBrisa (2–16 caracteres)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-950/90 border border-cyan-500/45 focus:border-amber-300 focus:outline-none text-sm font-bold text-white"
              />
              {nameError ? (
                <p className="text-[11px] text-rose-400 font-semibold mt-1">{nameError}</p>
              ) : (
                <p className="text-[10.5px] text-slate-300/85 mt-1">
                  Tip: Será visible en el mapa global y ranking · Puedes cambiarlo luego en tu Tarjeta por 5 Gemas.
                </p>
              )}
            </div>

            {/* Gender Selector */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-1.5 rounded-lg border text-xs font-extrabold cursor-pointer transition-colors ${
                  gender === 'male'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-950/75 text-slate-300 border-slate-700 hover:border-cyan-400'
                }`}
              >
                ♂ Entrenador Chico
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-1.5 rounded-lg border text-xs font-extrabold cursor-pointer transition-colors ${
                  gender === 'female'
                    ? 'bg-pink-400 text-slate-950 border-pink-200'
                    : 'bg-slate-950/75 text-slate-300 border-slate-700 hover:border-pink-300'
                }`}
              >
                ♀ Entrenadora Chica
              </button>
            </div>

            {/* Outfits Section */}
            <div className="relative p-3 rounded-xl bg-[#101920]/90 border border-amber-400/30 space-y-2.5 overflow-hidden">
              <img
                src={BIOME_FRONT_BANNERS.autumn}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-15 select-none"
              />
              <div className="relative z-10 flex items-center justify-between gap-2 min-h-[24px]">
                <span className="text-[11px] font-extrabold text-amber-300 uppercase tracking-wider">
                  Atuendos Iniciales
                </span>
                <span className="text-[11px] font-bold text-emerald-200 truncate">
                  {gender === 'female' ? selectedOutfitDef.femaleName : selectedOutfitDef.maleName}
                </span>
              </div>

              <div className="relative z-10 grid grid-cols-4 gap-2">
                {OUTFIT_CATALOG.slice(0, 4).map((o) => {
                  const selected = outfit === o.id;
                  const label = gender === 'female' ? o.femaleName : o.maleName;
                  const portrait =
                    assets.heroOutfitPortraits?.[o.id]?.[gender] ??
                    assets.heroPortraitUrls[gender];
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setOutfit(o.id)}
                      title={label}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                        selected
                          ? 'bg-emerald-950/85 border-amber-400 ring-1 ring-amber-300 -translate-y-0.5 shadow-[0_0_12px_rgba(251,191,36,0.22)]'
                          : 'bg-slate-950/75 border-slate-700/85 hover:border-amber-300/70'
                      }`}
                    >
                      <img
                        src={portrait}
                        alt={label}
                        className="w-10 h-10 object-contain pixelated"
                      />
                      <span className="text-[10px] font-bold text-white truncate w-full text-center leading-tight">
                        {label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative z-10 text-[10.5px] text-slate-200 leading-snug border-t border-white/10 pt-2 space-y-1">
                <div className="font-semibold text-amber-100">{selectedOutfitDef.tagline}</div>
                <div className="text-[10px] text-slate-300">
                  Incluye: {outfitLayers.join(' · ')}
                </div>
              </div>
            </div>

            {/* Live Scenic Meadow Duo Preview Stage + Animation Controls */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/90">
                  Pradera · Villa Brisa
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setIsWalking((w) => !w)}
                    className={`px-2 py-1 rounded-md border text-[10px] font-bold cursor-pointer transition-colors flex items-center gap-1 ${
                      isWalking
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950/70 border-slate-700 text-slate-300'
                    }`}
                  >
                    {isWalking ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isWalking ? 'Caminando' : 'Quieto'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoTurn((a) => !a)}
                    className={`px-2 py-1 rounded-md border text-[10px] font-bold cursor-pointer transition-colors flex items-center gap-1 ${
                      autoTurn
                        ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                        : 'bg-slate-950/70 border-slate-700 text-slate-300'
                    }`}
                    title="Girar entrenador automáticamente"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>360°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCompanionGlow((g) => !g)}
                    className={`px-2 py-1 rounded-md border text-[10px] font-bold cursor-pointer transition-colors flex items-center gap-1 ${
                      showCompanionGlow
                        ? 'bg-sky-500/25 border-sky-300 text-sky-100'
                        : 'bg-slate-950/70 border-slate-700 text-slate-300'
                    }`}
                    title="Mostrar aura elemental de escenario"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Aura</span>
                  </button>
                </div>
              </div>

              <div className="w-full h-44 rounded-xl border border-cyan-400/35 flex items-center justify-center relative overflow-hidden bg-[#061529]">
                <canvas
                  ref={previewCanvasRef}
                  width={360}
                  height={176}
                  className="w-full h-full object-cover pixelated"
                />
                <div className="pointer-events-none absolute top-2 left-2.5 text-[10px] font-bold text-white/90 drop-shadow">
                  {name.trim() || 'Entrenador'} · {selectedStarterDef.name}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {dirButtons.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setAutoTurn(false);
                      setFacing(d.id);
                    }}
                    className={`py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                      facing === d.id
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-950/80 text-slate-300 border-slate-700 hover:border-amber-400/60'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Starter Selection, Adventure Tips & Launch CTA */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                  Elige tu Pokémon Inicial · Nv. 5
                </span>
                <span className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Rareza aleatoria al iniciar</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {STARTER_SLUGS.map((slug) => {
                  const sp = POKEMON_BY_SLUG[slug];
                  if (!sp) return null;
                  const selected = starterSlug === slug;
                  const mainEl = sp.elements[0];
                  const elStyle = ELEMENT_COLORS[mainEl];
                  const firstSkill = sp.skills[0];
                  const starterSceneUrl =
                    slug === 'bulbasaur'
                      ? BIOME_FRONT_BANNERS.meadow
                      : slug === 'charmander'
                        ? BIOME_FRONT_BANNERS.volcanic
                        : BIOME_FRONT_BANNERS.water;
                  const starterCardTone =
                    slug === 'bulbasaur'
                      ? selected
                        ? 'bg-emerald-950/70 border-emerald-400 ring-1 ring-emerald-300 shadow-[0_0_22px_rgba(16,185,129,0.28)]'
                        : 'bg-[#121d1a] border-emerald-500/35 hover:border-emerald-400'
                      : slug === 'charmander'
                        ? selected
                          ? 'bg-orange-950/70 border-amber-400 ring-1 ring-amber-300 shadow-[0_0_22px_rgba(251,146,60,0.28)]'
                          : 'bg-[#1f1614] border-orange-500/35 hover:border-amber-400'
                        : selected
                          ? 'bg-sky-950/75 border-cyan-300 ring-1 ring-cyan-300 shadow-[0_0_22px_rgba(56,189,248,0.28)]'
                          : 'bg-[#111c24] border-sky-500/35 hover:border-cyan-400';

                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => setStarterSlug(slug)}
                      className={`p-3.5 rounded-xl border-2 text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-all ${
                        selected ? '-translate-y-0.5' : ''
                      } ${starterCardTone}`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="font-mono-num px-1.5 py-0.5 rounded bg-slate-950/85 border border-white/15 text-[11px] font-extrabold text-amber-200 shrink-0">
                          {sp.dexNum}
                        </span>
                        <span className="font-mono-num text-[10.5px] font-bold text-amber-300 shrink-0">
                          Nv. 5
                        </span>
                      </div>

                      <div className="h-26 w-full rounded-lg bg-slate-950/90 border border-white/15 flex items-center justify-center relative overflow-hidden">
                        <img
                          src={starterSceneUrl}
                          alt={`Hábitat ${sp.name}`}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-slate-950/25"
                        />
                        {selected && (
                          <div
                            className="absolute inset-0 opacity-35"
                            style={{
                              background: `radial-gradient(circle at 50% 60%, ${starterAccent.hex}, transparent 72%)`,
                            }}
                          />
                        )}
                        <img
                          src={getPokemonAnimUrl(slug, false)}
                          alt={sp.name}
                          className="relative z-10 w-20 h-20 object-contain pixelated drop-shadow-[0_6px_10px_rgba(0,0,0,0.85)]"
                        />
                      </div>

                      <div>
                        <div className="font-display font-extrabold text-sm text-white">
                          {sp.name}
                        </div>
                        <div className={`text-[11px] font-extrabold tracking-wide mt-0.5 ${elStyle.text}`}>
                          {sp.elements.join(' · ')}
                        </div>
                        {firstSkill && (
                          <div className="text-[10.5px] text-slate-200/85 truncate mt-0.5">
                            Técnica: {firstSkill.name}
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 mt-1.5 text-[10.5px] font-mono-num text-slate-300">
                          <span>PS {sp.baseStats.ps}</span>
                          <span>ATQ {sp.baseStats.atk}</span>
                          <span>AT.E {sp.baseStats.spAtk}</span>
                          <span>VEL {sp.baseStats.vel}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Villa Brisa Arrival & Idle Gameplay Tips with Crisp Large 2D Pixel-Art Icons */}
            <div className="relative rounded-xl bg-[#141c22] border border-amber-400/40 overflow-hidden">
              {/* Scenic Villa Brisa Winter Banner Header */}
              <div className="relative px-4 py-2.5 border-b border-amber-400/30 flex items-center gap-3 overflow-hidden">
                <img
                  src={BIOME_FRONT_BANNERS.village}
                  alt="Villa Brisa"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35 select-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0f171f]/95 via-[#132028]/80 to-[#141c22]/90"
                />
                <div className="relative z-10 w-12 h-12 rounded-xl bg-slate-950/85 border border-amber-300/60 flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
                  <PixelCompassIcon className="w-10 h-10" />
                </div>
                <div className="relative z-10">
                  <div className="text-sm font-display font-black text-amber-300 uppercase tracking-wider leading-tight">
                    Guía de Recibimiento · Villa Brisa
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-200/90">
                    Tu punto de partida seguro con eventos navideños activos
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-3 text-[13px] sm:text-sm text-slate-100 leading-relaxed">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-400/45 flex items-center justify-center shrink-0">
                    <PixelHealingCenterIcon className="w-10 h-10" />
                  </div>
                  <span>
                    <strong className="text-white">Punto de llegada:</strong> Centro de Curación de Villa Brisa (Zona Segura). Tu atuendo inicial elegido queda desbloqueado desde el primer minuto.
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-400/45 flex items-center justify-center shrink-0">
                    <PixelAutoHuntIcon className="w-10 h-10" />
                  </div>
                  <span>
                    <strong className="text-white">Tip de progreso:</strong> Activa el <strong className="text-amber-200">Ayudante Auto-Hunt</strong> al entrar a una ruta de caza para combatir, usar pociones y capturar Pokémon automáticamente.
                  </span>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex items-start gap-3 text-xs sm:text-[13px] text-slate-200/95">
                  <div className="w-12 h-12 rounded-xl bg-amber-950/60 border border-amber-400/45 flex items-center justify-center shrink-0">
                    <PixelMysteryRewardIcon className="w-10 h-10" />
                  </div>
                  <span>
                    Tu inicial recibe al entrar una <strong className="text-amber-200">rareza aleatoria</strong> (Normal, Raro, Épico o Legendario; nunca Shiny). Más atuendos especiales —incluyendo Armada, Doctor y Luchador— te esperan en el Vestidor.
                  </span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-display font-extrabold text-sm tracking-wide cursor-pointer shadow-[0_0_24px_rgba(251,191,36,0.35)] active:scale-[0.99] transition-all"
            >
              ¡Comenzar Aventura en Villa Brisa!
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
