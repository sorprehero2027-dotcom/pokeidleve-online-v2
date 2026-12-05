import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  LogOut,
  Minus,
  Package,
  Plus,
  Shield,
  Sparkles,
  Swords,
  UserCheck,
  X,
} from 'lucide-react';
import {
  BallKind,
  CharacterGender,
  ElementType,
  HeroBannerId,
  HeldItemId,
  InventoryState,
  ProfessionCraftJob,
  ProfessionId,
  ProfessionMaterialId,
  ProfessionMissionDef,
  ProfessionRewardKind,
  TrainerAuraId,
  TrainerOutfitId,
} from '../data/gameTypes';
import {
  AURA_CATALOG,
  HELD_ITEMS_CATALOG,
  HUD_BANNER_CATALOG,
  OUTFIT_CATALOG,
  PROFESSION_CRAFT_DURATION_MS,
  PROFESSION_MATERIALS_CATALOG,
  PROFESSION_MATERIAL_ORDER,
  PROFESSION_META,
  PROFESSION_MIN_TRAINER_LEVEL,
  PROFESSION_MISSIONS,
} from '../data/itemsCatalog';
import { ASSET_URLS, BALL_CONFIG } from '../data/worldData';
import { LoadedGameAssets } from '../engine/spriteLoader';

export interface ProfessionsModalProps {
  assets: LoadedGameAssets;
  playerLevel: number;
  activeProfession: ProfessionId | null;
  professionCraftJob: ProfessionCraftJob | null;
  heroGender: CharacterGender;
  heroOutfit: TrainerOutfitId;
  heroAura: TrainerAuraId;
  heroBanner: HeroBannerId;
  unlockedOutfits: TrainerOutfitId[];
  unlockedAuras: TrainerAuraId[];
  unlockedBanners: HeroBannerId[];
  inventory: InventoryState;
  totalDefeats: number;
  onJoinProfession: (profId: ProfessionId) => void;
  onLeaveProfession: () => void;
  onClaimMission: (missionId: string, batchCount?: number) => void;
  onCollectCraft?: () => void;
  onEquipOutfit: (outfitId: TrainerOutfitId) => void;
  onEquipAura: (auraId: TrainerAuraId) => void;
  onEquipBanner: (bannerId: HeroBannerId) => void;
  onClose: () => void;
}

function formatCraftCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ProfessionsModal: React.FC<ProfessionsModalProps> = ({
  assets,
  playerLevel,
  activeProfession,
  professionCraftJob,
  heroGender,
  heroOutfit,
  heroAura,
  heroBanner,
  unlockedOutfits,
  unlockedAuras,
  unlockedBanners,
  inventory,
  totalDefeats,
  onJoinProfession,
  onLeaveProfession,
  onClaimMission,
  onCollectCraft,
  onEquipOutfit,
  onEquipAura,
  onEquipBanner,
  onClose,
}) => {
  const [activeProf, setActiveProf] = useState<ProfessionId>(
    () => professionCraftJob?.profession ?? activeProfession ?? 'stylist'
  );
  const [stylistFilter, setStylistFilter] = useState<'all' | 'outfit' | 'aura' | 'banner'>('all');
  const [craftQtyById, setCraftQtyById] = useState<Record<string, number>>({});
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!professionCraftJob) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [professionCraftJob]);

  const activeCraftRemainingMs = professionCraftJob
    ? Math.max(0, professionCraftJob.completesAt - nowMs)
    : 0;
  const activeCraftTotalMs = professionCraftJob
    ? Math.max(1000, professionCraftJob.completesAt - professionCraftJob.startedAt || PROFESSION_CRAFT_DURATION_MS)
    : PROFESSION_CRAFT_DURATION_MS;
  const activeCraftProgressPct = professionCraftJob
    ? Math.min(100, Math.max(2, Math.round(((activeCraftTotalMs - activeCraftRemainingMs) / activeCraftTotalMs) * 100)))
    : 0;
  const activeCraftCountdown = formatCraftCountdown(activeCraftRemainingMs);
  const isCraftReadyToCollect = Boolean(professionCraftJob && activeCraftRemainingMs <= 0);

  const meetsLevelReq = playerLevel >= PROFESSION_MIN_TRAINER_LEVEL;
  const isCurrentTabJoined = activeProfession === activeProf;

  const materialCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const m of inventory.materials ?? []) {
      map[m.id] = (map[m.id] ?? 0) + (m.count ?? 0);
    }
    return map;
  }, [inventory.materials]);

  const getReqOwned = (req: ProfessionMissionDef['requirements'][number]): number => {
    if (req.kind === 'material') return materialCountMap[req.id] ?? 0;
    if (req.kind === 'essence') return inventory.essences[req.id as ElementType] ?? 0;
    if (req.kind === 'stone') return (inventory.stones as Record<string, number>)[req.id] ?? 0;
    return 0;
  };

  const getReqIcon = (req: ProfessionMissionDef['requirements'][number]): string => {
    if (req.kind === 'essence') {
      return assets.essenceUrls?.[req.id as ElementType] ?? assets.dockIconUrls.bag;
    }
    if (req.kind === 'stone') {
      return (assets.stoneUrls as Record<string, string>)?.[req.id] ?? assets.dockIconUrls.bag;
    }
    if (assets.materialUrls?.[req.id as ProfessionMaterialId]) {
      return assets.materialUrls[req.id as ProfessionMaterialId];
    }
    if (req.id === 'mat_chatarra_acero') return assets.stoneUrls?.stone_metal ?? assets.dockIconUrls.bag;
    if (req.id === 'mat_nucleo_energia') return assets.essenceUrls?.ELÉCTRICO ?? assets.dockIconUrls.bag;
    if (req.id === 'mat_tinte_espectral') return assets.essenceUrls?.FANTASMA ?? assets.dockIconUrls.bag;
    if (req.id === 'mat_hilo_oro') return assets.goldCoinUrl;
    if (req.id === 'mat_cristal_forja') return assets.stoneUrls?.stone_shiny ?? assets.dockIconUrls.bag;
    return assets.essenceUrls?.PLANTA ?? assets.dockIconUrls.bag;
  };

  const isCosmeticUnlocked = (m: ProfessionMissionDef): boolean => {
    if (m.category === 'outfit') return unlockedOutfits.includes(m.rewardId as TrainerOutfitId);
    if (m.category === 'aura') return unlockedAuras.includes(m.rewardId as TrainerAuraId);
    if (m.category === 'banner') return unlockedBanners.includes(m.rewardId as HeroBannerId);
    return false;
  };

  const isCosmeticEquipped = (m: ProfessionMissionDef): boolean => {
    if (m.category === 'outfit') return heroOutfit === m.rewardId;
    if (m.category === 'aura') return heroAura === m.rewardId;
    if (m.category === 'banner') return heroBanner === m.rewardId;
    return false;
  };

  const getMaxCraftableSets = (m: ProfessionMissionDef): number => {
    if (m.category !== 'ball' || !m.repeatable) return 1;
    let maxSets = 25;
    for (const req of m.requirements) {
      const owned = getReqOwned(req);
      const possible = Math.floor(owned / Math.max(1, req.count));
      if (possible < maxSets) maxSets = possible;
    }
    return Math.max(1, maxSets);
  };

  const getBatchQty = (m: ProfessionMissionDef): number => {
    if (m.category !== 'ball' || !m.repeatable) return 1;
    const raw = craftQtyById[m.id] ?? 1;
    return Math.max(1, Math.min(25, raw));
  };

  const canClaimMission = (m: ProfessionMissionDef, batchQty = 1): boolean => {
    if (!meetsLevelReq) return false;
    if (activeProfession !== m.profession) return false;
    const isInstantBall = m.profession === 'scientist' && m.category === 'ball';
    if (!isInstantBall && professionCraftJob !== null) return false;
    if (!m.repeatable && isCosmeticUnlocked(m)) return false;
    if (m.minDefeats && totalDefeats < m.minDefeats) return false;
    return m.requirements.every((req) => getReqOwned(req) >= req.count * batchQty);
  };

  const visibleMissions = useMemo(() => {
    return PROFESSION_MISSIONS.filter((m) => {
      if (m.profession !== activeProf) return false;
      if (activeProf === 'stylist' && stylistFilter !== 'all') {
        return m.category === stylistFilter;
      }
      return true;
    });
  }, [activeProf, stylistFilter]);

  const stylistReadyCount = PROFESSION_MISSIONS.filter(
    (m) => m.profession === 'stylist' && canClaimMission(m)
  ).length;
  const inventorReadyCount = PROFESSION_MISSIONS.filter(
    (m) => m.profession === 'inventor' && canClaimMission(m)
  ).length;
  const scientistReadyCount = PROFESSION_MISSIONS.filter(
    (m) => m.profession === 'scientist' && canClaimMission(m)
  ).length;

  const stylistCounts = useMemo(() => {
    const st = PROFESSION_MISSIONS.filter((m) => m.profession === 'stylist');
    return {
      all: st.length,
      outfit: st.filter((m) => m.category === 'outfit').length,
      aura: st.filter((m) => m.category === 'aura').length,
      banner: st.filter((m) => m.category === 'banner').length,
    };
  }, []);

  const categoryBadgeLabel = (cat: ProfessionRewardKind) => {
    if (cat === 'outfit') return 'Atuendo';
    if (cat === 'aura') return 'Aura Power';
    if (cat === 'banner') return 'Banner HUD';
    if (cat === 'ball') return 'Poké Ball';
    return 'Equipamiento';
  };

  const renderRewardPreview = (m: ProfessionMissionDef, batchQty: number) => {
    if (m.category === 'outfit') {
      const outfitDef = OUTFIT_CATALOG.find((o) => o.id === m.rewardId);
      const portraitUrl =
        assets.heroOutfitPortraits?.[m.rewardId as TrainerOutfitId]?.[heroGender] ??
        assets.heroPortraitUrls[heroGender];
      const displayName = outfitDef
        ? heroGender === 'female'
          ? outfitDef.femaleName
          : outfitDef.maleName
        : m.title;
      return (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 rounded-xl bg-slate-950/90 border border-emerald-400/45 flex items-center justify-center p-1 shrink-0 shadow-inner">
            <img src={portraitUrl} alt={displayName} className="w-12 h-12 object-contain pixelated" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              {categoryBadgeLabel(m.category)}
            </div>
            <div className="font-display font-extrabold text-sm text-white truncate">
              {displayName}
            </div>
            <div className="text-[10.5px] text-slate-300 line-clamp-2 leading-snug mt-0.5">
              {outfitDef?.tagline ?? m.subtitle}
            </div>
          </div>
        </div>
      );
    }

    if (m.category === 'aura') {
      const auraDef = AURA_CATALOG.find((a) => a.id === m.rewardId);
      return (
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-14 h-14 rounded-xl border border-cyan-400/50 flex items-center justify-center shrink-0 shadow-inner"
            style={{
              background: auraDef
                ? `radial-gradient(circle at 50% 60%, ${auraDef.coreHex}, ${auraDef.secondaryHex} 48%, ${auraDef.primaryHex} 82%, #020617)`
                : '#0f172a',
            }}
          >
            <Sparkles className="w-6 h-6 text-white drop-shadow" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
              {categoryBadgeLabel(m.category)}
            </div>
            <div className="font-display font-extrabold text-sm text-white truncate">
              {auraDef?.name ?? m.title}
            </div>
            <div className="text-[10.5px] text-slate-300 line-clamp-2 leading-snug mt-0.5">
              {auraDef?.tagline ?? m.subtitle}
            </div>
          </div>
        </div>
      );
    }

    if (m.category === 'banner') {
      const bnDef = HUD_BANNER_CATALOG.find((b) => b.id === m.rewardId);
      const bgUrl =
        m.rewardId !== 'default'
          ? assets.hudBannerUrls?.[m.rewardId as Exclude<HeroBannerId, 'default'>]
          : undefined;
      return (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-16 h-14 rounded-xl border border-emerald-400/50 overflow-hidden relative shrink-0 bg-slate-950">
            {bgUrl && (
              <img
                src={bgUrl}
                alt={bnDef?.name ?? m.title}
                className={`w-full h-full object-cover ${
                  m.rewardId === 'meteor_shower' ? 'animate-hud-banner-meteor' : 'animate-hud-banner-drift'
                }`}
              />
            )}
            {m.rewardId === 'meteor_shower' && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <span className="animate-meteor-streak absolute top-1 left-1/3 w-8 h-[1.5px] rounded-full bg-gradient-to-r from-amber-200 via-orange-400 to-transparent" />
                <span
                  className="animate-meteor-streak absolute top-4 left-2/3 w-9 h-[1.5px] rounded-full bg-gradient-to-r from-cyan-200 via-sky-400 to-transparent"
                  style={{ animationDelay: '1s' }}
                />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              {categoryBadgeLabel(m.category)}
            </div>
            <div className="font-display font-extrabold text-sm text-white truncate">
              {bnDef?.name ?? m.title}
            </div>
            <div className="text-[10.5px] text-slate-300 line-clamp-2 leading-snug mt-0.5">
              {bnDef?.tagline ?? m.subtitle}
            </div>
          </div>
        </div>
      );
    }

    if (m.category === 'ball') {
      const ballId = m.rewardId as BallKind;
      const ballDef = BALL_CONFIG[ballId];
      const ownedBall = inventory.balls[ballId] ?? 0;
      const baseQty = m.rewardCount ?? 1;
      const totalOutQty = baseQty * batchQty;
      return (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 rounded-xl bg-slate-950/90 border border-cyan-400/55 flex items-center justify-center p-2 shrink-0 shadow-inner relative">
            <img
              src={assets.itemUrls[ballId] ?? assets.dockIconUrls.bag}
              alt={ballDef?.label ?? m.title}
              className="w-full h-full object-contain drop-shadow"
            />
            <span className="font-mono-num absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-400 text-[9px] font-extrabold text-cyan-200">
              ×{totalOutQty}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                Laboratorio · ×{totalOutQty} {ballDef?.label ?? 'Poké Ball'}
              </span>
              <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                En mochila: x{ownedBall}
              </span>
            </div>
            <div className="font-display font-extrabold text-sm text-white truncate">
              {ballDef?.label ?? m.title}
            </div>
            <div className="text-[10.5px] text-slate-300 line-clamp-2 leading-snug mt-0.5">
              {m.subtitle}
            </div>
          </div>
        </div>
      );
    }

    const heldDef = HELD_ITEMS_CATALOG[m.rewardId as HeldItemId];
    const ownedCount = inventory.heldItems[m.rewardId as HeldItemId] ?? 0;
    return (
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-14 h-14 rounded-xl bg-slate-950/90 border border-amber-400/55 flex items-center justify-center p-2 shrink-0 shadow-inner">
          <img
            src={assets.heldUrls[m.rewardId as HeldItemId]}
            alt={heldDef?.name ?? m.title}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              {heldDef?.shortEffect ?? categoryBadgeLabel(m.category)}
            </span>
            <span className="font-mono-num text-[10px] font-bold text-cyan-300 shrink-0">
              En mochila: x{ownedCount}
            </span>
          </div>
          <div className="font-display font-extrabold text-sm text-white truncate">
            {heldDef?.name ?? m.title}
          </div>
          <div className="text-[10.5px] text-slate-300 line-clamp-2 leading-snug mt-0.5">
            {heldDef?.description ?? m.subtitle}
          </div>
        </div>
      </div>
    );
  };

  const headerEmblemUrl = activeProfession
    ? assets.professionIconUrls[activeProfession]
    : assets.professionIconUrls.guild;

  return (
    <div
      className="fixed inset-0 z-40 bg-slate-950/78 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="modal-frame w-full max-w-[1060px] max-h-[90vh] rounded-2xl overflow-hidden flex flex-col border border-cyan-500/45 shadow-[0_24px_70px_rgba(2,6,23,0.92)] text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with standardized banner artwork background matching game modal shells */}
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Gremio de Profesiones Villa Brisa"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/90 to-transparent" />

          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-cyan-950/90 border-2 border-cyan-400 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-[0_0_16px_rgba(34,211,238,0.28)]">
              <img
                src={headerEmblemUrl}
                alt="Gremio de Profesiones"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base sm:text-lg tracking-wide text-white leading-tight truncate">
                GREMIO DE PROFESIONES · VILLA BRISA
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                Elige 1 profesión desde Entrenador Nv. {PROFESSION_MIN_TRAINER_LEVEL} y transforma materiales de Hunt en equipo, cosméticos o Poké Balls.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="relative z-10 w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="Cerrar profesiones"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profession Selector + Sub-filters */}
        <div className="px-5 py-3 bg-[#06162b] border-b border-cyan-500/25 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                {
                  id: 'stylist' as ProfessionId,
                  label: 'Estilista y Sastre',
                  ready: stylistReadyCount,
                  activeStyle:
                    'bg-emerald-500/25 border-emerald-400 text-emerald-100 shadow-[0_0_14px_rgba(16,185,129,0.22)]',
                  hoverStyle: 'hover:border-emerald-400/50',
                  badgeBg: 'bg-emerald-400',
                },
                {
                  id: 'inventor' as ProfessionId,
                  label: 'Inventor',
                  ready: inventorReadyCount,
                  activeStyle:
                    'bg-amber-500/25 border-amber-400 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.22)]',
                  hoverStyle: 'hover:border-amber-400/50',
                  badgeBg: 'bg-amber-400',
                },
                {
                  id: 'scientist' as ProfessionId,
                  label: 'Científico',
                  ready: scientistReadyCount,
                  activeStyle:
                    'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.25)]',
                  hoverStyle: 'hover:border-cyan-400/50',
                  badgeBg: 'bg-cyan-400',
                },
              ]
            ).map((tab) => {
              const isJoinedTab = activeProfession === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveProf(tab.id);
                    setConfirmLeaveOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl border font-display font-extrabold text-xs flex items-center gap-2 cursor-pointer transition-all ${
                    activeProf === tab.id
                      ? tab.activeStyle
                      : `bg-[#0a2140] border-slate-700 text-slate-300 ${tab.hoverStyle}`
                  }`}
                >
                  <img
                    src={assets.professionIconUrls[tab.id]}
                    alt={tab.label}
                    className="w-5 h-5 object-contain shrink-0 drop-shadow"
                  />
                  <span>{tab.label}</span>
                  {isJoinedTab && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/70 text-[9px] font-extrabold text-emerald-200">
                      Activa
                    </span>
                  )}
                  {tab.ready > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded ${tab.badgeBg} text-slate-950 font-mono-num text-[10px] font-extrabold`}
                    >
                      {tab.ready}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeProf === 'stylist' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'all', label: `Todo (${stylistCounts.all})` },
                  { id: 'outfit', label: `Atuendos (${stylistCounts.outfit})` },
                  { id: 'aura', label: `Auras (${stylistCounts.aura})` },
                  { id: 'banner', label: `Banner HUD (${stylistCounts.banner})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStylistFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                    stylistFilter === f.id
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100'
                      : 'bg-slate-900/75 border-slate-700 text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4 bg-[#051224]/95">
          {/* Trainer Enrollment & Level 50 / Max 1 Profession Gate Banner */}
          <div
            className={`p-3.5 rounded-xl border flex items-center justify-between flex-wrap gap-3 ${
              !meetsLevelReq
                ? 'bg-amber-950/40 border-amber-400/55'
                : isCurrentTabJoined
                  ? 'bg-emerald-950/35 border-emerald-400/55'
                  : 'bg-[#081d38] border-cyan-400/45'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-xl bg-slate-950/90 border border-white/15 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src={assets.professionIconUrls[activeProf]}
                  alt={PROFESSION_META[activeProf].name}
                  className="w-full h-full object-contain drop-shadow"
                />
              </div>
              <div className="min-w-0">
                {!meetsLevelReq ? (
                  <>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Requisito de Profesión: Entrenador Nv. {PROFESSION_MIN_TRAINER_LEVEL} (Tu nivel: {playerLevel} / {PROFESSION_MIN_TRAINER_LEVEL})
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Alcanza el Nivel {PROFESSION_MIN_TRAINER_LEVEL} de Entrenador para aceptar una profesión (máximo 1 profesión activa a la vez).
                    </p>
                  </>
                ) : activeProfession === null ? (
                  <>
                    <div className="text-xs font-extrabold text-cyan-200">
                      Sin profesión asignada (Máx. 1 profesión por jugador)
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Acepta <strong className={PROFESSION_META[activeProf].accentText}>{PROFESSION_META[activeProf].name}</strong> para habilitar sus creaciones y mostrarla en tu menú Ciudad.
                    </p>
                  </>
                ) : isCurrentTabJoined ? (
                  <>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                      <UserCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Profesión Activa: {PROFESSION_META[activeProf].name} (1 / 1)</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Ya puedes fabricar y reclamar todas las entregas de esta especialidad. También puedes salir si deseas elegir otra.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Ya perteneces a {PROFESSION_META[activeProfession].name} (Máx. 1 profesión activa)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Solo puedes tener 1 profesión activa por jugador. Sal de tu profesión actual si quieres cambiarte a {PROFESSION_META[activeProf].name}.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {!meetsLevelReq ? (
                <div className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-amber-400/50 text-[11px] font-extrabold text-amber-300 font-mono-num">
                  Nv. {playerLevel} / {PROFESSION_MIN_TRAINER_LEVEL}
                </div>
              ) : activeProfession === null ? (
                <button
                  type="button"
                  onClick={() => onJoinProfession(activeProf)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-display font-extrabold text-xs shadow-[0_4px_14px_rgba(16,185,129,0.3)] cursor-pointer transition-all"
                >
                  Aceptar Profesión: {PROFESSION_META[activeProf].shortName}
                </button>
              ) : isCurrentTabJoined ? (
                !confirmLeaveOpen ? (
                  <button
                    type="button"
                    onClick={() => setConfirmLeaveOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-400/65 text-rose-200 font-display font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Salir de Profesión</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmLeaveOpen(false);
                        onLeaveProfession();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-display font-extrabold text-[11px] cursor-pointer"
                    >
                      Sí, abandonar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmLeaveOpen(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-[11px] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                )
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveProf(activeProfession)}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-cyan-100 font-display font-extrabold text-xs cursor-pointer"
                  >
                    Ir a {PROFESSION_META[activeProfession].shortName}
                  </button>
                  <button
                    type="button"
                    onClick={onLeaveProfession}
                    className="px-3 py-1.5 rounded-xl bg-rose-950/75 hover:bg-rose-900 border border-rose-400/55 text-rose-200 font-bold text-[11px] cursor-pointer"
                  >
                    Salir de actual
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Active 5-Minute Craft Job Banner */}
          {professionCraftJob && (
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#0a2342] via-[#0c2848] to-[#081d38] border border-amber-400/65 shadow-[0_0_20px_rgba(251,191,36,0.16)] flex flex-col gap-2.5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-950/90 border border-amber-400/60 flex items-center justify-center p-1.5 shrink-0">
                    <img
                      src={assets.professionIconUrls[professionCraftJob.profession]}
                      alt={PROFESSION_META[professionCraftJob.profession].name}
                      className="w-full h-full object-contain drop-shadow"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isCraftReadyToCollect
                          ? 'Fabricación finalizada · Lista para recoger'
                          : `Fabricando en ${PROFESSION_META[professionCraftJob.profession].shortName}`}
                      </span>
                    </div>
                    <div className="font-display font-extrabold text-sm text-white truncate">
                      {professionCraftJob.title}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono-num px-3 py-1.5 rounded-xl bg-slate-950/90 border border-amber-400/60 text-xs font-extrabold text-amber-300">
                    {isCraftReadyToCollect ? '00:00 · ¡Listo!' : activeCraftCountdown}
                  </span>
                  {isCraftReadyToCollect && onCollectCraft && (
                    <button
                      type="button"
                      onClick={onCollectCraft}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-display font-extrabold text-xs cursor-pointer shadow-[0_4px_14px_rgba(16,185,129,0.3)]"
                    >
                      Recoger Creación
                    </button>
                  )}
                </div>
              </div>
              <div className="h-2 rounded-full bg-slate-950/90 border border-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${activeCraftProgressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Hunt Materials Satchel with Real Stylized Icons */}
          <div className="p-3.5 rounded-xl bg-[#071932] border border-cyan-500/30 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-200 uppercase tracking-wide">
                <Package className="w-4 h-4 text-cyan-300" />
                <span>Materiales de Recolección en Hunt</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
                <Swords className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  Cazas totales:{' '}
                  <strong className="font-mono-num text-amber-300">
                    {totalDefeats.toLocaleString('es-ES')}
                  </strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {PROFESSION_MATERIAL_ORDER.map((matId) => {
                const def = PROFESSION_MATERIALS_CATALOG[matId];
                const cnt = materialCountMap[matId] ?? 0;
                const matIcon = assets.materialUrls?.[matId];
                return (
                  <div
                    key={matId}
                    title={`${def.description} · Drop: ${def.dropHint}`}
                    className={`p-2 rounded-xl border flex items-center gap-2.5 ${def.accentClass}`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-slate-950/85 border border-white/15 flex items-center justify-center p-1 shrink-0 shadow-inner">
                      <img
                        src={matIcon ?? assets.dockIconUrls.bag}
                        alt={def.name}
                        className="w-full h-full object-contain drop-shadow"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-extrabold text-white truncate">
                          {def.name}
                        </span>
                        <span className="font-mono-num text-xs font-extrabold text-amber-300 shrink-0">
                          x{cnt}
                        </span>
                      </div>
                      <div className="text-[9.5px] text-slate-300/90 leading-tight line-clamp-2 mt-0.5">
                        {def.dropHint}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Profession Exclusive Scope Note */}
          <div className="px-3.5 py-2.5 rounded-xl bg-[#091d38] border border-pink-400/30 flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-200">
            {activeProf === 'stylist' ? (
              <span>
                <strong className="text-emerald-300">Estilista y Sastre (5 min por creación):</strong> Fabricación de atuendos, 3 auras y los banners animados <strong>Pradera Viva</strong> y <strong>Lluvia de Meteoros</strong>. Las <strong className="text-amber-300">Auras Dorada y Negra (Sombra)</strong> y los otros <strong className="text-pink-300">3 Banners HUD</strong> siguen exclusivos por Gemas Rosadas.
              </span>
            ) : activeProf === 'scientist' ? (
              <span>
                <strong className="text-cyan-300">Científico (Síntesis instantánea):</strong> Crea lotes múltiples de <strong>Poké Balls, Super Balls, Ultra Balls, Premier Balls y Master Balls</strong> al instante con materiales ligeros de Hunt usando el selector de cantidad.
              </span>
            ) : (
              <span>
                <strong className="text-amber-300">Inventor (5 min por creación):</strong> Forja <strong>Restos</strong>, <strong>Casco Dentado</strong> y <strong>Cinta Elección</strong> cuantas veces quieras con materiales de Hunt. <strong className="text-pink-300">Vidasfera, Banda Focus y Cinturón Experto</strong> siguen exclusivos por Gemas Rosadas.
              </span>
            )}
          </div>

          {/* Mission Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {visibleMissions.map((m) => {
              const isBallRecipe = m.category === 'ball' && Boolean(m.repeatable);
              const isThisCrafting = professionCraftJob?.missionId === m.id;
              const isOtherCrafting =
                !isBallRecipe && professionCraftJob !== null && !isThisCrafting;
              const batchQty = getBatchQty(m);
              const maxCraftable = getMaxCraftableSets(m);
              const unlocked = isCosmeticUnlocked(m);
              const equipped = isCosmeticEquipped(m);
              const defeatsOk = !m.minDefeats || totalDefeats >= m.minDefeats;
              const reqsOk = m.requirements.every((r) => getReqOwned(r) >= r.count * batchQty);
              const ready =
                meetsLevelReq &&
                activeProfession === m.profession &&
                (isBallRecipe || professionCraftJob === null) &&
                (m.repeatable || !unlocked) &&
                defeatsOk &&
                reqsOk;

              const setBatch = (nextVal: number) => {
                const clamped = Math.max(1, Math.min(25, Math.floor(nextVal)));
                setCraftQtyById((prev) => ({ ...prev, [m.id]: clamped }));
              };

              return (
                <div
                  key={m.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-all ${
                    isThisCrafting
                      ? 'bg-[#0b2747] border-amber-400 shadow-[0_0_22px_rgba(251,191,36,0.22)]'
                      : unlocked && !m.repeatable
                        ? 'bg-[#081d36]/85 border-emerald-400/45'
                        : ready
                          ? 'bg-[#0a2542] border-amber-400/75 shadow-[0_0_20px_rgba(251,191,36,0.14)]'
                          : 'bg-[#0a2140] border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">{renderRewardPreview(m, batchQty)}</div>
                    <div className="shrink-0">
                      {isThisCrafting ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-amber-500/20 border-amber-400 text-[9.5px] font-mono-num font-extrabold text-amber-200">
                          <Clock className="w-3 h-3" />
                          <span>{isCraftReadyToCollect ? '¡Listo!' : activeCraftCountdown}</span>
                        </span>
                      ) : unlocked && !m.repeatable ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-emerald-500/20 border-emerald-400 text-[9.5px] font-extrabold text-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Obtenido</span>
                        </span>
                      ) : m.repeatable ? (
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[9.5px] font-extrabold ${
                            activeProf === 'scientist'
                              ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                              : 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                          }`}
                        >
                          {activeProf === 'scientist' ? 'Instantáneo' : 'Forja 5m'}
                        </span>
                      ) : ready ? (
                        <span className="inline-block px-2 py-0.5 rounded border bg-emerald-500/20 border-emerald-400 text-[9.5px] font-extrabold text-emerald-200">
                          Listo (5m)
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded border bg-slate-900 border-slate-600 text-[9.5px] font-bold text-slate-300">
                          5 min
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Scientist Quantity Selector */}
                  {isBallRecipe && (
                    <div className="px-2.5 py-2 rounded-xl bg-slate-950/75 border border-cyan-500/30 flex items-center justify-between flex-wrap gap-2">
                      <span className="text-[10.5px] font-extrabold text-cyan-200 uppercase tracking-wide">
                        Cantidad de lotes:
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setBatch(batchQty - 1)}
                          disabled={batchQty <= 1}
                          className="w-6 h-6 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer disabled:opacity-40"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-num min-w-[34px] text-center text-xs font-extrabold text-amber-300">
                          ×{batchQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setBatch(batchQty + 1)}
                          disabled={batchQty >= 25}
                          className="w-6 h-6 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer disabled:opacity-40"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        {[1, 3, 5, 10].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setBatch(preset)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono-num font-extrabold border cursor-pointer transition-colors ${
                              batchQty === preset
                                ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100'
                                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400/50'
                            }`}
                          >
                            ×{preset}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setBatch(maxCraftable)}
                          className="px-1.5 py-0.5 rounded text-[10px] font-extrabold border bg-amber-500/15 border-amber-400/55 text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                          title="Seleccionar máximo posible según tus materiales (hasta ×25)"
                        >
                          Máx
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Requirements Checklist */}
                  {(!unlocked || m.repeatable) && (
                    <div className="space-y-1.5 bg-slate-950/65 rounded-xl p-2.5 border border-white/5">
                      {m.minDefeats && (
                        <div className="flex items-center justify-between text-[11px] pb-1 border-b border-slate-800/80">
                          <span className="text-slate-300 flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-cyan-300" />
                            <span>Pokémon derrotados en Hunt</span>
                          </span>
                          <span
                            className={`font-mono-num font-extrabold ${
                              defeatsOk ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {Math.min(totalDefeats, m.minDefeats)} / {m.minDefeats}
                            {defeatsOk ? ' ✓' : ''}
                          </span>
                        </div>
                      )}
                      {m.requirements.map((req) => {
                        const needed = req.count * batchQty;
                        const owned = getReqOwned(req);
                        const ok = owned >= needed;
                        const pct = Math.min(100, Math.round((owned / Math.max(1, needed)) * 100));
                        return (
                          <div key={`${m.id}-${req.id}`} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="flex items-center gap-1.5 text-slate-200 font-semibold truncate">
                                <img
                                  src={getReqIcon(req)}
                                  alt={req.label}
                                  className="w-4 h-4 object-contain shrink-0"
                                />
                                <span className="truncate">{req.label}</span>
                              </span>
                              <span
                                className={`font-mono-num font-extrabold shrink-0 ${
                                  ok ? 'text-emerald-300' : 'text-slate-300'
                                }`}
                              >
                                {owned} / {needed}
                                {ok ? ' ✓' : ''}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  ok
                                    ? 'bg-emerald-400'
                                    : 'bg-gradient-to-r from-cyan-500 to-sky-400'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Action Button */}
                  {isThisCrafting ? (
                    <div className="space-y-1.5">
                      <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500"
                          style={{ width: `${activeCraftProgressPct}%` }}
                        />
                      </div>
                      <button
                        type="button"
                        disabled={!isCraftReadyToCollect}
                        onClick={() => {
                          if (isCraftReadyToCollect && onCollectCraft) onCollectCraft();
                        }}
                        className={`w-full py-2 rounded-xl font-display font-extrabold text-xs transition-all flex items-center justify-center gap-1.5 ${
                          isCraftReadyToCollect
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 cursor-pointer'
                            : 'bg-amber-500/15 border border-amber-400/60 text-amber-200 cursor-wait font-mono-num'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {isCraftReadyToCollect
                            ? 'Recoger Creación'
                            : `En fabricación · ${activeCraftCountdown}`}
                        </span>
                      </button>
                    </div>
                  ) : unlocked && !m.repeatable ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (m.category === 'outfit') onEquipOutfit(m.rewardId as TrainerOutfitId);
                        else if (m.category === 'aura') onEquipAura(m.rewardId as TrainerAuraId);
                        else if (m.category === 'banner') onEquipBanner(m.rewardId as HeroBannerId);
                      }}
                      className={`w-full py-2 rounded-xl font-display font-extrabold text-xs cursor-pointer transition-all ${
                        equipped
                          ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
                          : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                      }`}
                    >
                      {equipped ? '✓ Equipado actualmente' : 'Equipar ahora'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => onClaimMission(m.id, batchQty)}
                      className={`w-full py-2 rounded-xl font-display font-extrabold text-xs transition-all ${
                        ready
                          ? activeProf === 'inventor'
                            ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-[0_4px_14px_rgba(251,191,36,0.3)] cursor-pointer'
                            : activeProf === 'scientist'
                              ? 'bg-gradient-to-r from-cyan-500 to-sky-400 hover:from-cyan-400 hover:to-sky-300 text-slate-950 shadow-[0_4px_14px_rgba(34,211,238,0.3)] cursor-pointer'
                              : 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-[0_4px_14px_rgba(16,185,129,0.3)] cursor-pointer'
                          : 'bg-slate-800/80 border border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {!meetsLevelReq
                        ? `Requiere Entrenador Nv. ${PROFESSION_MIN_TRAINER_LEVEL}`
                        : activeProfession !== m.profession
                          ? activeProfession === null
                            ? `Acepta ${PROFESSION_META[m.profession].shortName} arriba para crear`
                            : `Exclusivo de ${PROFESSION_META[m.profession].shortName}`
                          : isOtherCrafting
                            ? `Mesa ocupada · ${activeCraftCountdown}`
                            : ready
                              ? activeProf === 'inventor'
                                ? 'Forjar Equipamiento (5:00)'
                                : activeProf === 'scientist'
                                  ? `Sintetizar ${(m.rewardCount ?? 1) * batchQty}× ${BALL_CONFIG[m.rewardId as BallKind]?.label ?? 'Poké Ball'}`
                                  : 'Iniciar Fabricación (5:00)'
                              : 'Reúne los requisitos en Hunt'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
