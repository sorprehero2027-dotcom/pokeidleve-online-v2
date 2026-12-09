import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Dices,
  Footprints,
  Pause,
  Play,
  RotateCw,
  Shirt,
  Sparkles,
  Sun,
  UserPlus,
} from 'lucide-react';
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

export type StarterSlug = 'bulbasaur' | 'charmander' | 'squirtle';
type StageBackdropMode = 'meadow' | 'sunrise' | 'twilight';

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
  const [stageMode, setStageMode] = useState<StageBackdropMode>('meadow');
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

      // Soft upper horizon light rays
      if (!reduceMotion) {
        for (let i = 0; i < 4; i++) {
          const cx = w * (0.18 + i * 0.22) + Math.sin(t * 0.22 + i) * w * 0.03;
          const beam = ctx.createLinearGradient(cx, 0, cx + w * 0.06, h * 0.85);
          beam.addColorStop(0, 'rgba(253, 224, 71, 0.09)');
          beam.addColorStop(0.55, 'rgba(56, 189, 248, 0.04)');
          beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.05, 0);
          ctx.lineTo(cx + w * 0.05, 0);
          ctx.lineTo(cx + w * 0.14, h * 0.85);
          ctx.lineTo(cx - w * 0.02, h * 0.85);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Drifting golden fireflies & breeze motes across the backdrop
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
            : `rgba(103, 232, 249, ${(0.65 * alpha).toFixed(3)})`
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

    const stagePalettes: Record<
      StageBackdropMode,
      { skyTop: string; skyBot: string; hill: string; glow: string }
    > = {
      meadow: {
        skyTop: '#0b2b52',
        skyBot: '#12416e',
        hill: '#0e3c3c',
        glow: '#34d399',
      },
      sunrise: {
        skyTop: '#1d2752',
        skyBot: '#5b3949',
        hill: '#19352b',
        glow: '#fbbf24',
      },
      twilight: {
        skyTop: '#0a1636',
        skyBot: '#1e1b4b',
        hill: '#0b2538',
        glow: '#38bdf8',
      },
    };

    const accentColor =
      starterSlug === 'bulbasaur'
        ? '#34d399'
        : starterSlug === 'charmander'
          ? '#fb923c'
          : '#38bdf8';

    const drawStage = (now: number) => {
      const w = cvs.width;
      const h = cvs.height;
      const t = now * 0.001;
      const pal = stagePalettes[stageMode];

      ctx.clearRect(0, 0, w, h);

      // 1. Scenic gradient sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      skyGrad.addColorStop(0, pal.skyTop);
      skyGrad.addColorStop(1, pal.skyBot);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft horizon sun / moonlight bloom
      const sunY = stageMode === 'sunrise' ? h * 0.44 : h * 0.34;
      const sunR = stageMode === 'sunrise' ? 88 : 64;
      const sunGrad = ctx.createRadialGradient(w * 0.5, sunY, 4, w * 0.5, sunY, sunR);
      sunGrad.addColorStop(
        0,
        stageMode === 'sunrise' ? 'rgba(254, 240, 138, 0.36)' : 'rgba(186, 230, 253, 0.2)'
      );
      sunGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);

      // Drifting mini painted clouds inside showcase
      for (let c = 0; c < 3; c++) {
        const cx = ((c * 110 + (reduceMotion ? 0 : t * (7 + c * 3))) % (w + 90)) - 45;
        const cy = 22 + c * 17;
        ctx.fillStyle = 'rgba(226, 232, 240, 0.1)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 26 + c * 6, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Villa Brisa Meadow Floor
      const floorY = h * 0.68;
      const hillGrad = ctx.createLinearGradient(0, floorY - 10, 0, h);
      hillGrad.addColorStop(0, pal.hill);
      hillGrad.addColorStop(1, '#061524');
      ctx.fillStyle = hillGrad;
      ctx.beginPath();
      ctx.moveTo(0, floorY + 8);
      ctx.quadraticCurveTo(w * 0.5, floorY - 12, w, floorY + 6);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Gentle swaying meadow grass blades along backdrop rim
      ctx.strokeStyle = pal.glow;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.4;
      for (let gx = 12; gx < w - 10; gx += 16) {
        const sway = reduceMotion ? 0 : Math.sin(t * 2.1 + gx * 0.12) * 3;
        ctx.beginPath();
        ctx.moveTo(gx, floorY + 6);
        ctx.quadraticCurveTo(gx + sway * 0.5, floorY - 2, gx + sway, floorY - 7 - (gx % 5));
        ctx.stroke();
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

      rafId = requestAnimationFrame(drawStage);
    };

    rafId = requestAnimationFrame(drawStage);
    return () => cancelAnimationFrame(rafId);
  }, [assets, gender, outfit, facing, starterSlug, isWalking, stageMode, showCompanionGlow]);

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

  const backdropOptions: { id: StageBackdropMode; label: string }[] = [
    { id: 'meadow', label: 'Pradera' },
    { id: 'sunrise', label: 'Amanecer' },
    { id: 'twilight', label: 'Noche' },
  ];

  const outfitLayers =
    gender === 'female' ? selectedOutfitDef.layersFemale : selectedOutfitDef.layersMale;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-[#041022]">
      {/* Rich Living Villa Brisa Panoramic Backdrop (no empty void!) */}
      <img
        src={DEFAULT_CREATION_BG}
        alt=""
        aria-hidden="true"
        className="animate-creation-horizon pointer-events-none fixed inset-0 w-full h-full object-cover blur-md opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(251,191,36,0.14),rgba(4,16,34,0.84)_70%)]"
      />
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 modal-frame w-full max-w-[1000px] rounded-2xl overflow-hidden flex flex-col border-2 border-cyan-400/75 shadow-[0_24px_68px_rgba(0,0,0,0.72)] my-auto"
      >
        {/* Header Bar */}
        <div className="px-5 sm:px-6 py-3.5 bg-gradient-to-r from-[#071b36] via-[#0b2a52] to-[#071b36] border-b border-cyan-500/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/90 border border-cyan-400/75 flex items-center justify-center text-cyan-300 shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-base sm:text-lg text-white leading-tight">
                RECIBIMIENTO EN VILLA BRISA
              </h1>
              <p className="text-xs text-cyan-200/85">
                Define tu identidad, atuendo inicial y compañero Pokémon antes de iniciar tu aventura
              </p>
            </div>
          </div>
          <div className="text-right font-mono-num text-[11px] font-bold text-amber-300">
            PokeIdleVe · Beta Oficial V2.0
          </div>
        </div>

        <div className="p-4 sm:p-6 bg-[#061529]/95 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Identity, Initial Outfits & Live Animated Duo Stage */}
          <div className="lg:col-span-6 p-4 rounded-xl bg-[#091e3a] border border-cyan-500/35 flex flex-col gap-3.5">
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

            {/* Initial Outfits Section with Active Style Breakdown */}
            <div className="p-3 rounded-xl bg-slate-950/55 border border-cyan-500/25 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-300 uppercase tracking-wider">
                  <Shirt className="w-3.5 h-3.5" />
                  <span>Primeros Atuendos (Gratis al iniciar)</span>
                </div>
                <span className="text-[10px] font-bold text-cyan-200 truncate">
                  {gender === 'female' ? selectedOutfitDef.femaleName : selectedOutfitDef.maleName}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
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
                          ? 'bg-sky-900/75 border-amber-400 ring-1 ring-amber-300 -translate-y-0.5'
                          : 'bg-[#081a34] border-slate-700/80 hover:border-cyan-400'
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

              <div className="text-[10.5px] text-slate-300 leading-snug border-t border-white/10 pt-2 space-y-1">
                <div className="font-semibold text-cyan-100">{selectedOutfitDef.tagline}</div>
                <div className="text-[10px] text-slate-400">
                  Incluye: {outfitLayers.join(' · ')}
                </div>
              </div>
            </div>

            {/* Live Scenic Duo Preview Stage + Animation Controls */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1">
                  {backdropOptions.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setStageMode(b.id)}
                      className={`px-2 py-1 rounded-md border text-[10px] font-bold cursor-pointer transition-colors flex items-center gap-1 ${
                        stageMode === b.id
                          ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                          : 'bg-slate-950/70 border-slate-700 text-slate-300 hover:border-cyan-500/60'
                      }`}
                    >
                      <Sun className="w-3 h-3" />
                      <span>{b.label}</span>
                    </button>
                  ))}
                </div>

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
                <span className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider">
                  Elige tu Pokémon Inicial · Nv. 5
                </span>
                <span className="text-[11px] text-amber-300 font-semibold flex items-center gap-1">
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

                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => setStarterSlug(slug)}
                      className={`p-3.5 rounded-xl border-2 text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-all ${
                        selected
                          ? 'bg-sky-900/65 border-amber-400 ring-1 ring-amber-400 -translate-y-0.5 shadow-[0_0_20px_rgba(251,191,36,0.24)]'
                          : 'bg-[#091f3d] border-cyan-500/30 hover:border-cyan-300'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-mono-num text-[11px] font-bold text-cyan-300">
                          {sp.dexNum}
                        </span>
                        <span className={`text-[10px] font-extrabold ${elStyle.text}`}>
                          {sp.elements.join(' · ')}
                        </span>
                      </div>

                      <div className="h-24 w-full rounded-lg bg-slate-950/80 border border-white/10 flex items-center justify-center relative overflow-hidden">
                        {selected && (
                          <div
                            className="absolute inset-0 opacity-25"
                            style={{
                              background: `radial-gradient(circle at 50% 60%, ${starterAccent.hex}, transparent 72%)`,
                            }}
                          />
                        )}
                        <img
                          src={getPokemonAnimUrl(slug, false)}
                          alt={sp.name}
                          className="relative z-10 w-20 h-20 object-contain pixelated"
                        />
                      </div>

                      <div>
                        <div className="font-display font-extrabold text-sm text-white">
                          {sp.name}
                        </div>
                        {firstSkill && (
                          <div className="text-[10px] text-cyan-200/85 truncate mt-0.5">
                            Técnica: {firstSkill.name}
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 mt-1.5 text-[10px] font-mono-num text-slate-300">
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

            {/* Villa Brisa Arrival & Idle Gameplay Tips */}
            <div className="p-4 rounded-xl bg-[#091e3a] border border-cyan-500/35 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                <Compass className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>Guía de Recibimiento · Villa Brisa</span>
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-200 leading-relaxed">
                <div className="flex items-start gap-2">
                  <Footprints className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">Punto de llegada:</strong> Centro de Curación de Villa Brisa (Zona Segura). Tu atuendo inicial elegido queda desbloqueado desde el primer minuto.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">Tip de progreso:</strong> Activa el <strong className="text-cyan-200">Ayudante Auto-Hunt</strong> al entrar a una ruta de caza para combatir, usar pociones y capturar Pokémon automáticamente.
                  </span>
                </div>
              </div>

              <div className="pt-1 border-t border-white/10 text-[10.5px] text-slate-300/90">
                Tu inicial recibe al entrar una rareza aleatoria (Normal, Raro, Épico o Legendario; nunca Shiny). Más atuendos especiales —incluyendo Armada, Doctor y Luchador— te esperan en el Vestidor.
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
