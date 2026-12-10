import React, { useState } from 'react';
import { Gift } from 'lucide-react';
import welcomeBetaBgFallbackUrl from '../assets/images/welcome_beta_v2_bg_1796791579524.jpg';
import { HeldItemId } from '../data/gameTypes';
import { HELD_ITEMS_CATALOG } from '../data/itemsCatalog';
import { LoadedGameAssets } from '../engine/spriteLoader';
import { PinkGemIcon } from './PinkGemIcon';

interface WelcomeBetaModalProps {
  assets: LoadedGameAssets;
  playerName: string;
  onClaimReward: () => HeldItemId;
  onClose: () => void;
}

export const WelcomeBetaModal: React.FC<WelcomeBetaModalProps> = ({
  assets,
  playerName,
  onClaimReward,
  onClose,
}) => {
  const [claimedHeldItemId, setClaimedHeldItemId] = useState<HeldItemId | null>(null);

  const handleClaim = () => {
    if (claimedHeldItemId) return;
    const rolled = onClaimReward();
    setClaimedHeldItemId(rolled);
  };

  const claimedEquipDef = claimedHeldItemId ? HELD_ITEMS_CATALOG[claimedHeldItemId] : null;
  const claimedEquipUrl = claimedHeldItemId ? assets.heldUrls[claimedHeldItemId] : null;
  const bgSrc = assets.welcomeBetaBgUrl || welcomeBetaBgFallbackUrl;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-slate-950/82 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-beta-v2-title"
    >
      <div className="relative w-full max-w-[760px] overflow-hidden rounded-2xl border border-amber-300/35 bg-[#061428] shadow-[0_28px_80px_rgba(2,6,23,0.92)]">
        {/* Background artwork band (pre-decoded in spriteLoader for instant paint) */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#061428]">
          <img
            src={bgSrc}
            alt="Entrenadores frente a Pokémon de las tres generaciones"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="h-full w-full object-cover object-center select-none"
          />

          {/* Top & bottom scrims keep crest and footer crisp while leaving the middle trainers/Pokémon bright */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#041022]/90 via-[#041022]/12 to-[#041022]/95"
          />

          {/* Stylized game crest & subtle Beta Oficial V2.0 welcome header */}
          <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-amber-200/90 drop-shadow-[0_2px_6px_rgba(2,6,23,0.95)]">
                <span className="h-[1px] w-7 bg-gradient-to-r from-transparent to-amber-300/80" />
                <span>Beta Oficial V2.0</span>
                <span className="h-[1px] w-7 bg-gradient-to-l from-transparent to-amber-300/80" />
              </div>

              <h1
                id="welcome-beta-v2-title"
                className="mt-1 font-display text-2xl sm:text-4xl font-black tracking-tight text-white drop-shadow-[0_4px_14px_rgba(2,6,23,0.98)]"
              >
                <span className="bg-gradient-to-b from-amber-100 via-amber-300 to-orange-400 bg-clip-text text-transparent">
                  PokeIdle
                </span>
                <span className="bg-gradient-to-b from-cyan-100 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
                  Ve
                </span>
              </h1>

              <p className="mt-1.5 max-w-lg text-[12px] sm:text-[13px] leading-snug text-slate-100/95 drop-shadow-[0_2px_8px_rgba(2,6,23,0.98)]">
                ¡Bienvenido, <span className="font-bold text-amber-200">{playerName}</span>! Un mundo vivo con especies de{' '}
                <span className="font-semibold text-emerald-200">3 generaciones</span> aguarda tus capturas desde Kanto hasta Hoenn.
              </p>
            </div>

            <div className="h-4" aria-hidden="true" />
          </div>
        </div>

        {/* Lower reward showcase dock — detailed crisp item icons + enlarged Rainbow claim CTA */}
        <div className="relative z-10 -mt-3 border-t border-amber-400/30 bg-gradient-to-b from-[#0f172a]/98 via-[#0b1322] to-[#070b14] px-4 pb-4 pt-3.5 sm:px-6 sm:pb-5">
          <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 font-semibold text-amber-200">
              <Gift className="h-4 w-4 text-amber-300" />
              <span>Obsequio de Bienvenida por tu Primer Comienzo</span>
            </div>
            <span className="text-[10px] font-medium text-emerald-300/85">
              {claimedHeldItemId ? 'Recompensa entregada' : 'Exclusivo nuevo entrenador'}
            </span>
          </div>

          {/* 4 Detailed Reward Cards */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {/* 100 Pink Diamonds */}
            <div className="flex items-center gap-2.5 rounded-xl border border-pink-400/35 bg-slate-900/80 px-3 py-2.5 shadow-inner">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-pink-300/35 bg-pink-500/14">
                <PinkGemIcon className="h-8 w-8 drop-shadow-[0_2px_8px_rgba(244,114,182,0.55)]" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-sm font-black tabular-nums text-pink-200">
                  ×100
                </div>
                <div className="truncate text-[11px] font-bold text-slate-100">
                  Diamantes Rosas
                </div>
              </div>
            </div>

            {/* 10 Master Balls */}
            <div className="flex items-center gap-2.5 rounded-xl border border-purple-400/35 bg-slate-900/80 px-3 py-2.5 shadow-inner">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-purple-300/35 bg-purple-500/14">
                <img
                  src={assets.itemUrls.master}
                  alt="Master Ball"
                  className="h-8 w-8 object-contain drop-shadow-[0_2px_8px_rgba(192,132,252,0.5)]"
                />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-sm font-black tabular-nums text-purple-200">
                  ×10
                </div>
                <div className="truncate text-[11px] font-bold text-slate-100">
                  Master Ball
                </div>
              </div>
            </div>

            {/* 10 Premier Balls */}
            <div className="flex items-center gap-2.5 rounded-xl border border-rose-300/35 bg-slate-900/80 px-3 py-2.5 shadow-inner">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-rose-200/30 bg-rose-500/12">
                <img
                  src={assets.itemUrls.premier}
                  alt="Premier Ball"
                  className="h-8 w-8 object-contain drop-shadow-[0_2px_8px_rgba(251,113,133,0.45)]"
                />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-sm font-black tabular-nums text-rose-100">
                  ×10
                </div>
                <div className="truncate text-[11px] font-bold text-slate-100">
                  Premier Ball
                </div>
              </div>
            </div>

            {/* 1 Random Pokemon Equipment (static crisp 2D pixel chest emblem until claimed, zero cycling lag) */}
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 shadow-inner transition-colors ${
                claimedHeldItemId
                  ? 'border-amber-300/65 bg-amber-950/35'
                  : 'border-amber-400/35 bg-slate-900/80'
              }`}
            >
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-300/40 bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-slate-950">
                {claimedHeldItemId && claimedEquipUrl ? (
                  <img
                    src={claimedEquipUrl}
                    alt={claimedEquipDef?.name ?? 'Equipamiento obtenido'}
                    className="h-8 w-8 object-contain drop-shadow-[0_2px_10px_rgba(251,191,36,0.65)]"
                  />
                ) : (
                  <svg viewBox="0 0 16 16" className="h-8 w-8 drop-shadow-[0_2px_6px_rgba(251,191,36,0.45)]" shapeRendering="crispEdges">
                    <rect x="2" y="4" width="12" height="9" fill="#92400e" />
                    <rect x="2" y="3" width="12" height="3" fill="#b45309" />
                    <rect x="1" y="6" width="14" height="2" fill="#facc15" />
                    <rect x="4" y="3" width="2" height="10" fill="#fbbf24" />
                    <rect x="10" y="3" width="2" height="10" fill="#fbbf24" />
                    <rect x="7" y="6" width="2" height="3" fill="#fef08a" />
                    <rect x="11" y="1" width="1" height="2" fill="#fde047" />
                    <rect x="10" y="2" width="3" height="1" fill="#fde047" />
                  </svg>
                )}
              </div>
              <div className="min-w-0">
                <div className="font-mono text-sm font-black tabular-nums text-amber-200">
                  ×1
                </div>
                <div className="truncate text-[11px] font-bold text-slate-100">
                  {claimedEquipDef ? claimedEquipDef.name : 'Equipo Aleatorio'}
                </div>
                {claimedEquipDef && (
                  <div className="truncate text-[9px] font-semibold text-amber-300/90">
                    {claimedEquipDef.shortEffect}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Enlarged Rainbow Claim Button flanked by two detailed Gift icons (no Sparkles logo) */}
          <div className="mt-4 flex flex-col items-center justify-center gap-1.5">
            {!claimedHeldItemId ? (
              <button
                type="button"
                onClick={handleClaim}
                className="btn-rainbow-claim inline-flex items-center justify-center gap-3 rounded-2xl border-2 border-white/85 px-6 sm:px-8 py-3 text-sm sm:text-base font-display font-black tracking-wide text-slate-950 transition-all duration-150 hover:scale-[1.02] hover:brightness-105 active:scale-[0.98] cursor-pointer"
              >
                <Gift className="h-5 w-5 shrink-0 text-slate-950 drop-shadow-[0_1px_2px_rgba(255,255,255,0.75)]" strokeWidth={2.5} />
                <span className="drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
                  Recibe tu Recompensa por Jugar Esta Beta Oficial V2
                </span>
                <Gift className="h-5 w-5 shrink-0 text-slate-950 drop-shadow-[0_1px_2px_rgba(255,255,255,0.75)]" strokeWidth={2.5} />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-200/85 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-7 py-2.5 text-sm font-display font-black tracking-wide text-slate-950 shadow-[0_8px_24px_rgba(251,191,36,0.45)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] cursor-pointer"
              >
                <span>¡Entrar a Villa Brisa!</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
