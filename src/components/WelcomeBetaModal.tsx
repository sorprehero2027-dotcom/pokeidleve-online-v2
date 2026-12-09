import React, { useEffect, useState } from 'react';
import { Gift, Sparkles } from 'lucide-react';
import welcomeBetaBgUrl from '../assets/images/welcome_beta_v2_bg_1796791579524.jpg';
import { HeldItemId } from '../data/gameTypes';
import { HELD_ITEM_ORDER, HELD_ITEMS_CATALOG } from '../data/itemsCatalog';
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
  const [previewIdx, setPreviewIdx] = useState(0);

  // Subtle rotating preview of possible random equipment before the player claims
  useEffect(() => {
    if (claimedHeldItemId) return;
    const id = window.setInterval(() => {
      setPreviewIdx((prev) => (prev + 1) % HELD_ITEM_ORDER.length);
    }, 950);
    return () => window.clearInterval(id);
  }, [claimedHeldItemId]);

  const handleClaim = () => {
    if (claimedHeldItemId) return;
    const rolled = onClaimReward();
    setClaimedHeldItemId(rolled);
  };

  const activeEquipId: HeldItemId =
    claimedHeldItemId ?? HELD_ITEM_ORDER[previewIdx % HELD_ITEM_ORDER.length];
  const activeEquipDef = HELD_ITEMS_CATALOG[activeEquipId];
  const activeEquipUrl = assets.heldUrls[activeEquipId];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-slate-950/82 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-beta-v2-title"
    >
      <div className="relative w-full max-w-[760px] overflow-hidden rounded-2xl border border-amber-300/35 bg-[#061428] shadow-[0_28px_80px_rgba(2,6,23,0.92)]">
        {/* Background artwork band preserving full 16:9 panoramic clarity of both trainers & 3-Gen world */}
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <img
            src={welcomeBetaBgUrl}
            alt="Entrenadores frente a Pokémon de las tres generaciones"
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

        {/* Lower reward showcase dock — detailed crisp item icons + compact stylized claim CTA */}
        <div className="relative z-10 -mt-3 border-t border-cyan-400/20 bg-gradient-to-b from-[#071830]/98 via-[#051226] to-[#030b18] px-4 pb-4 pt-3.5 sm:px-6 sm:pb-5">
          <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 font-semibold text-cyan-200">
              <Gift className="h-3.5 w-3.5 text-amber-300" />
              <span>Obsequio de Bienvenida por tu Primer Comienzo</span>
            </div>
            <span className="text-[10px] font-medium text-slate-400">
              {claimedHeldItemId ? 'Recompensa entregada' : 'Exclusivo nuevo entrenador'}
            </span>
          </div>

          {/* 4 Detailed Reward Cards */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {/* 100 Pink Diamonds */}
            <div className="flex items-center gap-2.5 rounded-xl border border-pink-400/30 bg-slate-900/75 px-3 py-2.5 shadow-inner">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-pink-300/30 bg-pink-500/12">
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
            <div className="flex items-center gap-2.5 rounded-xl border border-purple-400/35 bg-slate-900/75 px-3 py-2.5 shadow-inner">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-purple-300/30 bg-purple-500/12">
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
            <div className="flex items-center gap-2.5 rounded-xl border border-rose-300/30 bg-slate-900/75 px-3 py-2.5 shadow-inner">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-rose-200/25 bg-rose-500/10">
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

            {/* 1 Random Pokemon Equipment */}
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 shadow-inner transition-colors ${
                claimedHeldItemId
                  ? 'border-amber-300/60 bg-amber-950/35'
                  : 'border-amber-400/30 bg-slate-900/75'
              }`}
            >
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-300/35 bg-amber-500/12">
                {activeEquipUrl && (
                  <img
                    src={activeEquipUrl}
                    alt={claimedHeldItemId ? activeEquipDef.name : 'Equipamiento aleatorio'}
                    className={`h-8 w-8 object-contain transition-all duration-300 ${
                      claimedHeldItemId
                        ? 'scale-105 opacity-100 drop-shadow-[0_2px_10px_rgba(251,191,36,0.6)]'
                        : 'opacity-80'
                    }`}
                  />
                )}
                {!claimedHeldItemId && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-amber-300/70 bg-amber-500 text-[9px] font-black text-slate-950 shadow">
                    ?
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="font-mono text-sm font-black tabular-nums text-amber-200">
                  ×1
                </div>
                <div className="truncate text-[11px] font-bold text-slate-100">
                  {claimedHeldItemId ? activeEquipDef.name : 'Equipo Random'}
                </div>
                {claimedHeldItemId && (
                  <div className="truncate text-[9px] font-semibold text-amber-300/90">
                    {activeEquipDef.shortEffect}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Compact Stylized Action Button */}
          <div className="mt-3.5 flex flex-col items-center justify-center gap-1.5">
            {!claimedHeldItemId ? (
              <button
                type="button"
                onClick={handleClaim}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300/70 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-4 py-2 text-xs font-extrabold tracking-wide text-slate-950 shadow-[0_6px_22px_rgba(16,185,129,0.42)] transition-all duration-150 hover:brightness-110 active:scale-[0.98] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>Recibe tu Recompensa por Jugar Esta Beta Oficial V2</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-200/75 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-5 py-2 text-xs font-black tracking-wide text-slate-950 shadow-[0_6px_22px_rgba(251,191,36,0.42)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] cursor-pointer"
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
