import React, { useEffect, useRef, useState } from 'react';
import { Shirt, Sparkles, UserPlus } from 'lucide-react';
import {
  CharacterGender,
  FacingDirection,
  TrainerOutfitId,
} from '../data/gameTypes';
import { OUTFIT_CATALOG } from '../data/itemsCatalog';
import { ELEMENT_COLORS, getPokemonAnimUrl, POKEMON_BY_SLUG } from '../data/worldData';
import { LoadedGameAssets } from '../engine/spriteLoader';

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

export const CharacterCreationModal: React.FC<CharacterCreationModalProps> = ({
  assets,
  defaultName = 'Entrenador',
  defaultGender = 'male',
  defaultOutfit = 'classic',
  onComplete,
}) => {
  const [name, setName] = useState(defaultName);
  const [gender, setGender] = useState<CharacterGender>(defaultGender);
  const [outfit, setOutfit] = useState<TrainerOutfitId>(defaultOutfit);
  const [facing, setFacing] = useState<FacingDirection>('down');
  const [starterSlug, setStarterSlug] = useState<StarterSlug>('charmander');
  const [nameError, setNameError] = useState<string | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const seq = [0, 1, 2, 1];
    let step = 0;
    const draw = () => {
      const cvs = previewCanvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;
      const bank =
        assets.heroOutfitSprites?.[outfit]?.[gender] ?? assets.heroSprites[gender];
      const frames = bank[facing];
      const frame = frames[seq[step % 4]];
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.imageSmoothingEnabled = false;
      const sh = 140;
      const sw = (frame.width / frame.height) * sh;
      const dx = Math.round((cvs.width - sw) / 2);
      const dy = Math.round((cvs.height - sh) / 2) + 4;
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(cvs.width / 2, dy + sh - 4, 34, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(frame, dx, dy, sw, sh);
    };
    draw();
    const timer = setInterval(() => {
      step += 1;
      draw();
    }, 240);
    return () => clearInterval(timer);
  }, [assets, gender, outfit, facing]);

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

  return (
    <div className="fixed inset-0 z-50 bg-[#040d1a]/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="modal-frame w-full max-w-[960px] rounded-2xl overflow-hidden flex flex-col border-2 border-cyan-400/75 shadow-[0_0_50px_rgba(6,182,212,0.22)]"
      >
        <div className="px-6 py-4 bg-gradient-to-r from-[#061830] via-[#092446] to-[#061830] border-b border-cyan-500/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg text-white leading-tight">
                CREACIÓN DE ENTRENADOR · VILLA BRISA
              </h1>
              <p className="text-xs text-cyan-200/80">
                Personaliza tu nombre, género, atuendo inicial y elige tu Pokémon Nv. 5
              </p>
            </div>
          </div>
          <span className="font-mono-num text-[11px] font-bold text-amber-300 bg-slate-950/80 border border-amber-400/40 px-2.5 py-1 rounded-lg">
            PokeIdleVe · Beta Oficial V2.0
          </span>
        </div>

        <div className="p-5 sm:p-6 bg-[#061529] grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left: Trainer Name, Gender, Outfit Selector & Live Animated Sprite */}
          <div className="md:col-span-5 p-4 rounded-xl bg-[#091f3d] border border-cyan-500/35 flex flex-col gap-3">
            <div>
              <label
                htmlFor="trainer-name-input"
                className="block text-[11px] font-extrabold text-cyan-300 uppercase tracking-wider mb-1"
              >
                Nombre del Entrenador
              </label>
              <input
                id="trainer-name-input"
                type="text"
                maxLength={16}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                placeholder="Tu nombre..."
                className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-cyan-500/50 focus:border-amber-300 focus:outline-none text-sm font-bold text-white"
              />
              {nameError && (
                <p className="text-[11px] text-rose-400 font-semibold mt-1">{nameError}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-extrabold cursor-pointer transition-colors ${
                  gender === 'male'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                }`}
              >
                ♂ Chico
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-extrabold cursor-pointer transition-colors ${
                  gender === 'female'
                    ? 'bg-pink-400 text-slate-950 border-pink-200'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-pink-300'
                }`}
              >
                ♀ Chica
              </button>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-amber-300 uppercase tracking-wider mb-1.5">
                <Shirt className="w-3.5 h-3.5" />
                <span>Elige tu Atuendo Inicial</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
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
                      className={`p-1.5 rounded-lg border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                        selected
                          ? 'bg-sky-900/75 border-amber-400 ring-1 ring-amber-300'
                          : 'bg-slate-950/70 border-slate-700 hover:border-cyan-400'
                      }`}
                    >
                      <img
                        src={portrait}
                        alt={label}
                        className="w-9 h-9 object-contain pixelated"
                      />
                      <span className="text-[9px] font-bold text-white truncate w-full text-center leading-tight">
                        {label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[9.5px] text-pink-200/80 mt-1">
                Más atuendos especiales (As Pokémon, Akatsuki, Aventurero y Ranger) disponibles en el Vestidor.
              </p>
            </div>

            <div className="w-full h-44 rounded-xl bg-gradient-to-b from-[#0d2a50] via-[#081d38] to-[#051224] border border-cyan-500/25 flex items-center justify-center relative overflow-hidden">
              <canvas
                ref={previewCanvasRef}
                width={170}
                height={168}
                className="relative z-10 pixelated"
              />
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {dirButtons.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setFacing(d.id)}
                  className={`py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    facing === d.id
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400/60'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Starter Pokémon Selector */}
          <div className="md:col-span-7 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider">
                  Elige tu Pokémon Inicial (Nv. 5)
                </span>
                <span className="text-[11px] text-amber-300 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Rareza aleatoria (Nunca Shiny)</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {STARTER_SLUGS.map((slug) => {
                  const sp = POKEMON_BY_SLUG[slug];
                  if (!sp) return null;
                  const selected = starterSlug === slug;
                  const mainEl = sp.elements[0];
                  const elStyle = ELEMENT_COLORS[mainEl];

                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => setStarterSlug(slug)}
                      className={`p-3.5 rounded-xl border-2 text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-all ${
                        selected
                          ? 'bg-sky-900/65 border-amber-400 ring-1 ring-amber-400 -translate-y-0.5 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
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

                      <div className="h-24 w-full rounded-lg bg-slate-950/75 border border-white/10 flex items-center justify-center">
                        <img
                          src={getPokemonAnimUrl(slug, false)}
                          alt={sp.name}
                          className="w-20 h-20 object-contain pixelated"
                        />
                      </div>

                      <div>
                        <div className="font-display font-extrabold text-sm text-white">
                          {sp.name}
                        </div>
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

            <div className="p-3.5 rounded-xl bg-[#091f3d] border border-cyan-500/30 text-xs text-slate-300 space-y-1">
              <div className="font-bold text-white">
                Punto de inicio: Frente al Centro de Curación · Villa Brisa
              </div>
              <p className="text-[11px] text-slate-300/90">
                Empezarás desde 0 (Entrenador Nv. 1) con el atuendo elegido desbloqueado. Al entrar se sorteará la rareza inicial de tu compañero (Normal, Raro, Épico o Legendario, sin posibilidad de Shiny).
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-display font-extrabold text-sm tracking-wide cursor-pointer shadow-[0_0_24px_rgba(251,191,36,0.35)] active:scale-[0.99] transition-all"
            >
              ¡Comenzar Aventura en Villa Brisa!
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
