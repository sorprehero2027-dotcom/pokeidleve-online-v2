import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Compass,
  Flame,
  Lock,
  ScrollText,
  Sparkles,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { PinkGemIcon } from './PinkGemIcon';
import { BallKind, ModalId } from '../data/gameTypes';
import { LEAGUE_LEADERS } from '../data/itemsCatalog';
import {
  ACHIEVEMENT_MILESTONES,
  BADGE_CASE_MILESTONES,
  COLLECTION_MILESTONES,
  computeCollectionBonuses,
  DAILY_MISSIONS,
  ensureCurrentDailyMissions,
  evaluateAchievementProgress,
  evaluateCollectionProgress,
  evaluateDailyProgress,
  evaluateStoryProgress,
  formatMissionRewardSummary,
  MissionItemDef,
  MissionLiveContext,
  STORY_MISSIONS,
} from '../data/missionsCatalog';
import { ASSET_URLS, ELEMENT_COLORS } from '../data/worldData';
import { LoadedGameAssets } from '../engine/spriteLoader';

export type MissionClaimKind = 'story' | 'daily' | 'achievement' | 'badge_milestone' | 'collection';

interface MissionsModalProps {
  assets: LoadedGameAssets;
  ctx: MissionLiveContext;
  onClaimReward: (kind: MissionClaimKind, id: string) => void;
  onNavigateAction: (modal: ModalId, extra?: string) => void;
  onClose: () => void;
}

const GymBadgeEmblemSvg: React.FC<{ leaderId: string; unlocked: boolean }> = ({
  leaderId,
  unlocked,
}) => {
  const cls = `w-14 h-14 transition-all ${
    unlocked ? 'opacity-100 drop-shadow-[0_4px_10px_rgba(251,191,36,0.35)]' : 'opacity-40 grayscale'
  }`;
  switch (leaderId) {
    case 'leader_brock':
      return (
        <svg viewBox="0 0 64 64" className={cls}>
          <defs>
            <linearGradient id="bRockOuter" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="45%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="bRockCore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <polygon points="32,3 59,19 52,55 12,55 5,19" fill="url(#bRockOuter)" stroke="#f8fafc" strokeWidth="2.2" />
          <polygon points="32,9 53,22 47,50 17,50 11,22" fill="url(#bRockCore)" stroke="#334155" strokeWidth="1.5" />
          <polygon points="32,9 32,32 53,22" fill="rgba(255,255,255,0.28)" />
          <polygon points="32,16 44,25 40,44 24,44 20,25" fill="#1e293b" opacity="0.45" />
          <polygon points="32,18 41,25 38,41 26,41 23,25" fill="#e2e8f0" opacity="0.22" />
        </svg>
      );
    case 'leader_misty':
      return (
        <svg viewBox="0 0 64 64" className={cls}>
          <defs>
            <linearGradient id="bCascade" x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="42%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
            <radialGradient id="bCascadeRim" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d="M32 4 C47 22 55 33 55 43 A23 23 0 0 1 9 43 C9 33 17 22 32 4 Z" fill="#e0f2fe" stroke="#bae6fd" strokeWidth="1.8" />
          <path d="M32 7 C45 23 52 33 52 42 A20 20 0 0 1 12 42 C12 33 19 23 32 7 Z" fill="url(#bCascade)" />
          <path d="M32 10 C41 23 46 31 46 39 A14 14 0 0 1 18 39 C18 31 23 23 32 10 Z" fill="url(#bCascadeRim)" />
          <path d="M21 40 A11 11 0 0 0 34 51" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'leader_surge':
      return (
        <svg viewBox="0 0 64 64" className={cls}>
          <defs>
            <linearGradient id="bThunderGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <radialGradient id="bThunderCore" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fff7ed" />
              <stop offset="45%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#c2410c" />
            </radialGradient>
          </defs>
          <polygon points="32,3 39,19 58,15 46,31 59,45 40,45 32,61 24,45 5,45 18,31 6,15 25,19" fill="url(#bThunderGold)" stroke="#fef08a" strokeWidth="2" />
          <polygon points="32,12 37,24 50,21 41,31 49,40 37,40 32,52 27,40 15,40 23,31 14,21 27,24" fill="#d97706" opacity="0.4" />
          <circle cx="32" cy="32" r="10.5" fill="url(#bThunderCore)" stroke="#fef3c7" strokeWidth="1.8" />
          <path d="M33 24 L28 32 H33 L30 40 L37 31 H32 Z" fill="#fef9c3" />
        </svg>
      );
    case 'leader_erika':
      return (
        <svg viewBox="0 0 64 64" className={cls}>
          <defs>
            <radialGradient id="bPrismCenter" cx="35%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#ca8a04" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="27" fill="none" stroke="#fef08a" strokeWidth="1.8" opacity="0.65" />
          <circle cx="32" cy="14" r="10.5" fill="#fb7185" stroke="#ffe4e6" strokeWidth="1.5" />
          <circle cx="49" cy="24" r="10.5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.5" />
          <circle cx="44" cy="45" r="10.5" fill="#34d399" stroke="#d1fae5" strokeWidth="1.5" />
          <circle cx="20" cy="45" r="10.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
          <circle cx="15" cy="24" r="10.5" fill="#c084fc" stroke="#f3e8ff" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="11" fill="url(#bPrismCenter)" stroke="#ffffff" strokeWidth="2.2" />
          <circle cx="29" cy="29" r="3" fill="#ffffff" opacity="0.75" />
        </svg>
      );
    case 'leader_sabrina':
      return (
        <svg viewBox="0 0 64 64" className={cls}>
          <defs>
            <linearGradient id="bPsyRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5d0fe" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#581c87" />
            </linearGradient>
            <radialGradient id="bPsyGem" cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#eab308" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="26" fill="url(#bPsyRing)" stroke="#fae8ff" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="20" fill="none" stroke="#f3e8ff" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.75" />
          <circle cx="32" cy="32" r="14" fill="url(#bPsyGem)" stroke="#ffffff" strokeWidth="2" />
          <path d="M25 27 Q32 21 39 27" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'leader_blaine':
      return (
        <svg viewBox="0 0 64 64" className={cls}>
          <defs>
            <linearGradient id="bVolcanoOuter" x1="0.3" y1="0" x2="0.7" y2="1">
              <stop offset="0%" stopColor="#fecaca" />
              <stop offset="35%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
            <linearGradient id="bVolcanoCore" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>
          <path d="M32 4 C43 16 54 24 51 41 C49 53 41 59 32 59 C23 59 15 53 13 41 C10 24 21 16 32 4 Z" fill="url(#bVolcanoOuter)" stroke="#fecaca" strokeWidth="2.2" />
          <path d="M32 18 C39 26 44 33 41 45 C39 51 36 53 32 53 C28 53 25 51 23 45 C20 33 25 26 32 18 Z" fill="url(#bVolcanoCore)" stroke="#fef08a" strokeWidth="1.5" />
          <path d="M32 28 C35 33 37 37 36 44 C35 47 33 48 32 48 C31 48 29 47 28 44 C27 37 29 33 32 28 Z" fill="#fffbeb" opacity="0.75" />
        </svg>
      );
    case 'leader_lance':
      return (
        <svg viewBox="0 0 64 64" className={cls}>
          <defs>
            <linearGradient id="bDragonRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e0e7ff" />
              <stop offset="45%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
            <linearGradient id="bDragonGem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
          </defs>
          <polygon points="32,4 58,23 45,59 19,59 6,23" fill="url(#bDragonRim)" stroke="#c7d2fe" strokeWidth="2.2" />
          <polygon points="32,10 51,25 41,53 23,53 13,25" fill="#312e81" />
          <polygon points="32,14 45,28 32,50 19,28" fill="url(#bDragonGem)" stroke="#e0f2fe" strokeWidth="1.6" />
          <polygon points="32,14 45,28 32,31" fill="rgba(255,255,255,0.42)" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={cls}>
          <defs>
            <linearGradient id="bChampGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="45%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <path d="M9 46 L14 16 L26 29 L32 8 L38 29 L50 16 L55 46 Z" fill="url(#bChampGold)" stroke="#fef3c7" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="11" y="47" width="42" height="8" rx="3" fill="#b45309" stroke="#fde68a" strokeWidth="1.6" />
          <circle cx="32" cy="8" r="3" fill="#fef08a" />
          <circle cx="14" cy="16" r="2.5" fill="#fef08a" />
          <circle cx="50" cy="16" r="2.5" fill="#fef08a" />
          <polygon points="32,29 37,35 32,41 27,35" fill="#ef4444" stroke="#fecaca" strokeWidth="1.2" />
        </svg>
      );
  }
};

export const MissionsModal: React.FC<MissionsModalProps> = ({
  assets,
  ctx,
  onClaimReward,
  onNavigateAction,
  onClose,
}) => {
  const [tab, setTab] = useState<'story' | 'daily' | 'achievements' | 'collection' | 'badges'>('story');

  const normMissions = useMemo(() => ensureCurrentDailyMissions(ctx.missions), [ctx.missions]);

  const collectionStats = useMemo(() => {
    const shinySlugsFromTeam = ctx.creatures
      .filter((c) => c.isShiny || c.hasRainbowGlow)
      .map((c) => c.speciesSlug);
    const stats = computeCollectionBonuses(ctx.discoveredSpecies ?? [], shinySlugsFromTeam);
    const effectiveShinyCount = Math.max(stats.shinyCount, ctx.shinyDiscoveredCount ?? 0);
    // Recompute if shinyDiscoveredCount exceeds current creatures count
    if (effectiveShinyCount > stats.shinyCount) {
      const padded = Array.from({ length: effectiveShinyCount }, (_, idx) => {
        const keys = ['bulbasaur', 'ivysaur', 'venusaur', 'charmander', 'charmeleon', 'charizard', 'squirtle', 'wartortle', 'blastoise', 'caterpie', 'metapod', 'butterfree', 'weedle', 'kakuna', 'beedrill', 'pidgey'];
        return keys[idx] ?? `pikachu`;
      });
      return computeCollectionBonuses(ctx.discoveredSpecies ?? [], padded);
    }
    return stats;
  }, [ctx.discoveredSpecies, ctx.creatures, ctx.shinyDiscoveredCount]);

  const counts = useMemo(() => {
    const storyReady = STORY_MISSIONS.filter(
      (m) => !normMissions.claimedStoryIds.includes(m.id) && evaluateStoryProgress(m.id, ctx) >= m.target
    ).length;
    const dailyReady = DAILY_MISSIONS.filter(
      (m) => !normMissions.daily.claimedIds.includes(m.id) && evaluateDailyProgress(m.id, ctx) >= m.target
    ).length;
    const achReady = ACHIEVEMENT_MILESTONES.filter(
      (m) =>
        !normMissions.claimedAchievementIds.includes(m.id) &&
        evaluateAchievementProgress(m.id, ctx) >= m.target
    ).length;
    const claimedCol = normMissions.claimedCollectionIds ?? [];
    const collectionReady = COLLECTION_MILESTONES.filter(
      (m) => !claimedCol.includes(m.id) && evaluateCollectionProgress(m.id, ctx) >= m.target
    ).length;
    const badgesReady = BADGE_CASE_MILESTONES.filter(
      (m) =>
        !normMissions.claimedBadgeRewardIds.includes(m.id) &&
        ctx.arenaState.defeatedLeaderIds.length >= m.target
    ).length;
    return { storyReady, dailyReady, achReady, collectionReady, badgesReady };
  }, [normMissions, ctx]);

  const renderRewardChips = (m: MissionItemDef) => {
    const items: React.ReactNode[] = [];
    if (m.reward.gold) {
      items.push(
        <span
          key="gold"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 font-mono-num"
        >
          <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
          {m.reward.gold.toLocaleString('es-ES')}
        </span>
      );
    }
    if (m.reward.gems) {
      items.push(
        <span
          key="gems"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-300 font-mono-num"
        >
          <PinkGemIcon className="w-3.5 h-3.5" />
          {m.reward.gems}
        </span>
      );
    }
    if (m.reward.potions) {
      items.push(
        <span
          key="potions"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-200 font-mono-num"
        >
          <img src={assets.itemUrls.potion} alt="Poción" className="w-4 h-4 object-contain" />
          ×{m.reward.potions}
        </span>
      );
    }
    if (m.reward.superPotions) {
      items.push(
        <span
          key="super"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-200 font-mono-num"
        >
          <img
            src={assets.itemUrls.super_potion}
            alt="Súper Poción"
            className="w-4 h-4 object-contain"
          />
          ×{m.reward.superPotions}
        </span>
      );
    }
    if (m.reward.balls) {
      for (const [k, qty] of Object.entries(m.reward.balls)) {
        if (!qty) continue;
        const bk = k as BallKind;
        items.push(
          <span
            key={bk}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-200 font-mono-num"
          >
            <img src={assets.itemUrls[bk]} alt={bk} className="w-4 h-4 object-contain" />
            ×{qty}
          </span>
        );
      }
    }
    if (m.reward.masterKeys) {
      items.push(
        <span
          key="mkey"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-200 font-mono-num"
        >
          <img src={assets.masterKeyUrl} alt="Llave Maestra" className="w-4 h-4 object-contain shrink-0" />
          ×{m.reward.masterKeys} Llave
        </span>
      );
    }
    if (m.reward.passExp) {
      items.push(
        <span
          key="pexp"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-300 font-mono-num"
        >
          +{m.reward.passExp} EXP Pase
        </span>
      );
    }
    return items;
  };

  const renderMissionCard = (
    m: MissionItemDef,
    kind: MissionClaimKind,
    progressRaw: number,
    claimed: boolean,
    isCurrentGuided = false
  ) => {
    const progress = Math.min(m.target, Math.max(0, progressRaw));
    const completed = progress >= m.target;
    const pct = Math.min(100, Math.round((progress / Math.max(1, m.target)) * 100));

    return (
      <div
        key={m.id}
        className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          claimed
            ? 'bg-slate-950/55 border-slate-800 opacity-75'
            : completed
              ? 'bg-emerald-950/35 border-emerald-400/75 shadow-[0_0_16px_rgba(16,185,129,0.18)]'
              : isCurrentGuided
                ? 'bg-[#0b274b] border-amber-400/80 shadow-[0_0_16px_rgba(251,191,36,0.18)]'
                : 'bg-[#0a2140] border-cyan-500/30'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {m.order !== undefined && (
              <span className="font-mono-num text-[11px] font-extrabold text-amber-300">
                {String(m.order).padStart(2, '0')}.
              </span>
            )}
            <span className="font-display font-bold text-sm text-white">{m.title}</span>
            {m.permanentBonusLabel && (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-[10px] font-extrabold text-amber-200">
                Bono: {m.permanentBonusLabel}
              </span>
            )}
            {isCurrentGuided && !claimed && !completed && (
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                · Activa
              </span>
            )}
            {claimed && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                <Check className="w-3 h-3" /> Completada
              </span>
            )}
          </div>
          <p className="text-xs text-slate-300">{m.description}</p>
          {m.hint && !claimed && (
            <p className="text-[11px] text-cyan-300/90">{m.hint}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <div className="flex items-center gap-2 min-w-[160px] flex-1 max-w-[260px]">
              <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all duration-200 ${
                    completed ? 'bg-emerald-400' : 'bg-cyan-400'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-mono-num text-[11px] font-bold text-slate-200">
                {progress}/{m.target}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {renderRewardChips(m)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {claimed ? (
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              Reclamada
            </span>
          ) : completed ? (
            <button
              type="button"
              onClick={() => onClaimReward(kind, m.id)}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Reclamar
            </button>
          ) : m.actionModal ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateAction(
                  m.actionModal!,
                  m.actionModal === 'compete' ? 'league' : undefined
                );
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-400/50 text-cyan-200 font-bold text-xs cursor-pointer"
            >
              {m.actionLabel ?? 'Ir'}
            </button>
          ) : (
            <span className="px-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-slate-400 text-[11px] font-semibold">
              En progreso
            </span>
          )}
        </div>
      </div>
    );
  };

  const firstUnclaimedStoryId =
    STORY_MISSIONS.find((m) => !normMissions.claimedStoryIds.includes(m.id))?.id ?? null;

  const unlockedBadges = ctx.arenaState.defeatedLeaderIds.length;

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="modal-frame w-full max-w-[940px] max-h-[88vh] rounded-2xl overflow-hidden flex flex-col">
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Misiones y Medallas"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/90 to-transparent" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-cyan-950/90 border-2 border-amber-400 flex items-center justify-center p-1 overflow-hidden shrink-0">
              <img
                src={assets.dockIconUrls.sub_missions}
                alt="Misiones"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-base text-white leading-tight">
                MISIONES, LOGROS Y MEDALLAS
              </h2>
              <p className="text-[11px] text-slate-300">
                Ruta guiada de aventura, retos diarios y vitrina de Gimnasios ({unlockedBadges}/8 Medallas)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative z-10 w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-3 pb-2 bg-[#071a33] border-b border-cyan-500/25 flex flex-wrap items-center gap-2 shrink-0">
          {(
            [
              {
                id: 'story',
                label: 'Ruta Guiada',
                icon: <Compass className="w-3.5 h-3.5" />,
                badge: counts.storyReady,
              },
              {
                id: 'daily',
                label: 'Misiones Diarias',
                icon: <Flame className="w-3.5 h-3.5" />,
                badge: counts.dailyReady,
              },
              {
                id: 'achievements',
                label: 'Logros',
                icon: <Trophy className="w-3.5 h-3.5" />,
                badge: counts.achReady,
              },
              {
                id: 'collection',
                label: 'Colección & Shiny Dex',
                icon: <BookOpen className="w-3.5 h-3.5" />,
                badge: counts.collectionReady,
              },
              {
                id: 'badges',
                label: `Medallas (${unlockedBadges}/8)`,
                icon: <Award className="w-3.5 h-3.5" />,
                badge: counts.badgesReady,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                tab === t.id
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'bg-slate-900/80 border border-cyan-500/30 text-slate-200 hover:border-cyan-300'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge > 0 && (
                <span className="font-mono-num px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#061529] space-y-3">
          {tab === 'story' && (
            <>
              <div className="p-3 rounded-xl bg-[#0a2140] border border-amber-400/35 flex items-center gap-3 text-xs text-slate-200">
                <ScrollText className="w-5 h-5 text-amber-300 shrink-0" />
                <div>
                  <span className="font-bold text-amber-200">Cadena de Misiones Guiadas:</span>{' '}
                  avanza paso a paso desde tu primera cacería hasta convertirte en Campeón de PokeIdleVe.
                </div>
              </div>
              {STORY_MISSIONS.map((m) =>
                renderMissionCard(
                  m,
                  'story',
                  evaluateStoryProgress(m.id, ctx),
                  normMissions.claimedStoryIds.includes(m.id),
                  m.id === firstUnclaimedStoryId
                )
              )}
            </>
          )}

          {tab === 'daily' && (
            <>
              <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-400/35 flex items-center justify-between gap-3 text-xs text-slate-200">
                <div>
                  <span className="font-bold text-cyan-200">Retos Diarios ({normMissions.daily.dayKey}):</span>{' '}
                  se reinician automáticamente cada nuevo día con recompensas de Oro, Balls, EXP de Pase y Gemas.
                </div>
              </div>
              {DAILY_MISSIONS.map((m) =>
                renderMissionCard(
                  m,
                  'daily',
                  evaluateDailyProgress(m.id, ctx),
                  normMissions.daily.claimedIds.includes(m.id)
                )
              )}
            </>
          )}

          {tab === 'achievements' && (
            <>
              <div className="p-3 rounded-xl bg-[#0a2140] border border-violet-400/35 text-xs text-slate-200">
                <span className="font-bold text-violet-200">Logros Permanentes:</span>{' '}
                metas de medio y largo plazo que premian tu colección, combates, evoluciones, Arena y Clan.
              </div>
              {ACHIEVEMENT_MILESTONES.map((m) =>
                renderMissionCard(
                  m,
                  'achievement',
                  evaluateAchievementProgress(m.id, ctx),
                  normMissions.claimedAchievementIds.includes(m.id)
                )
              )}
            </>
          )}

          {tab === 'collection' && (
            <>
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#0a2140] via-[#0d284d] to-[#0a2140] border border-amber-400/45 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-amber-200">
                      COLECCIÓN REGIONAL & SHINY DEX · BONOS PERMANENTES
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Los bonos pasivos se activan automáticamente al alcanzar cada meta de Kanto, Johto, Hoenn o Shiny Dex.
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-mono-num font-extrabold">
                    <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-400/50 text-cyan-200">
                      +{collectionStats.expBonusPct}% EXP
                    </span>
                    <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-400/50 text-amber-200">
                      +{collectionStats.goldBonusPct}% Oro
                    </span>
                    <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-400/50 text-rose-200">
                      +{collectionStats.damageBonusPct}% Daño
                    </span>
                    <span className="px-2 py-0.5 rounded bg-fuchsia-950 border border-fuchsia-400/50 text-fuchsia-200">
                      +{collectionStats.shinyRateBonusPct}% Shiny
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-cyan-500/30 flex items-center justify-between">
                    <span className="text-cyan-200 font-bold">Kanto</span>
                    <span className="font-mono-num font-extrabold text-white">
                      {collectionStats.kantoCount}/{collectionStats.kantoTotal}
                    </span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-emerald-500/30 flex items-center justify-between">
                    <span className="text-emerald-200 font-bold">Johto</span>
                    <span className="font-mono-num font-extrabold text-white">
                      {collectionStats.johtoCount}/{collectionStats.johtoTotal}
                    </span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-sky-500/30 flex items-center justify-between">
                    <span className="text-sky-200 font-bold">Hoenn</span>
                    <span className="font-mono-num font-extrabold text-white">
                      {collectionStats.hoennCount}/{collectionStats.hoennTotal}
                    </span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-fuchsia-500/35 flex items-center justify-between">
                    <span className="text-fuchsia-200 font-bold">Shiny Dex</span>
                    <span className="font-mono-num font-extrabold text-amber-300">
                      {Math.max(collectionStats.shinyCount, ctx.shinyDiscoveredCount ?? 0)} especies
                    </span>
                  </div>
                </div>
              </div>
              {COLLECTION_MILESTONES.map((m) =>
                renderMissionCard(
                  m,
                  'collection',
                  evaluateCollectionProgress(m.id, ctx),
                  (normMissions.claimedCollectionIds ?? []).includes(m.id)
                )
              )}
            </>
          )}

          {tab === 'badges' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {LEAGUE_LEADERS.map((leader) => {
                  const unlocked = ctx.arenaState.defeatedLeaderIds.includes(leader.id);
                  const elTextClass = ELEMENT_COLORS[leader.specialty]?.text ?? 'text-cyan-300';
                  return (
                    <div
                      key={leader.id}
                      className={`p-3.5 rounded-xl border flex flex-col items-center text-center gap-2 ${
                        unlocked
                          ? 'bg-[#0b274b] border-amber-400/75 shadow-[0_0_16px_rgba(251,191,36,0.16)]'
                          : 'bg-slate-950/70 border-slate-800'
                      }`}
                    >
                      <div className="relative">
                        <GymBadgeEmblemSvg leaderId={leader.id} unlocked={unlocked} />
                        {!unlocked && (
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center">
                            <Lock className="w-3 h-3 text-slate-400" />
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="font-display font-extrabold text-xs text-white">
                          {leader.badgeName}
                        </div>
                        <div className="text-[11px] text-slate-300">
                          {leader.name} ·{' '}
                          <span className={`font-bold ${elTextClass}`}>
                            {leader.specialty}
                          </span>
                        </div>
                        <div className="font-mono-num text-[10px] text-slate-400 mt-0.5">
                          Nv. Rec. {leader.recommendedLevel}
                        </div>
                      </div>
                      {unlocked ? (
                        <span className="mt-auto inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                          <Check className="w-3.5 h-3.5" /> Conquistada
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigateAction('compete', 'league');
                          }}
                          className="mt-auto w-full py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Swords className="w-3 h-3" /> Desafiar
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-cyan-500/25">
                <div className="text-xs font-extrabold text-amber-200 uppercase tracking-wider">
                  Bonos de Vitrina de Medallas
                </div>
                {BADGE_CASE_MILESTONES.map((m) =>
                  renderMissionCard(
                    m,
                    'badge_milestone',
                    unlockedBadges,
                    normMissions.claimedBadgeRewardIds.includes(m.id)
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const formatMissionClaimSummary = formatMissionRewardSummary;
