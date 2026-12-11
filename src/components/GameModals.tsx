import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  Award,
  Backpack,
  BookOpen,
  CalendarDays,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  Crown,
  Download,
  Flame,
  Gift,
  Globe,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  Shield,
  Shirt,
  Snowflake,
  Sparkles,
  Store,
  Trash2,
  Trophy,
  Upload,
  User,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ActiveBoostState,
  ArenaState,
  AutoCaptureFilterConfig,
  AutoPotionChoice,
  BallKind,
  BoostItemId,
  BoostKind,
  BoxBagId,
  CarColorId,
  CharacterGender,
  ClanState,
  CreatureInstance,
  ElementType,
  FacingDirection,
  FriendEntry,
  GuildState,
  HeldItemId,
  HeroBannerId,
  HelperConfig,
  InventoryState,
  LanguageCode,
  MailMessage,
  ModalId,
  MountId,
  ProfessionMaterialId,
  RarityTier,
  ReviveKind,
  SantaCandyKind,
  SantaEventProgressState,
  SoundSettings,
  StatusHealKind,
  TrainerAuraId,
  TrainerOutfitId,
  VipDurationDays,
  VipState,
  VipTierId,
  WorldBossEventState,
} from '../data/gameTypes';
import { EVOLUTION_CHAINS, EVO_STONE_ORDER, EVO_STONES_CATALOG, getEvolutionsForSpecies } from '../data/evolutionData';
import {
  AURA_CATALOG,
  BATTLE_PASS_TIERS,
  BattlePassRewardDef,
  BERRIES_CATALOG,
  BERRY_ORDER,
  BOOST_CATALOG,
  BOOST_ORDER,
  BOX_BACKPACK_CATALOG,
  BOX_BASE_CAPACITY,
  CAR_MOUNT_COLORS,
  CHRISTMAS_HORSE_GEM_COST,
  ESSENCE_ELEMENTS,
  getMaxBoxCapacity,
  getPassExpRequired,
  GUILDS_CATALOG,
  HELD_ITEM_ORDER,
  HELD_ITEMS_CATALOG,
  HUD_BANNER_CATALOG,
  OUTFIT_CATALOG,
  POTION_CATALOG,
  POTION_ORDER,
  PREMIUM_PASS_GEM_COST,
  PROFESSION_MISSIONS,
  REVIVE_CATALOG,
  REVIVE_ORDER,
  SANTA_CANDY_DEFS,
  SANTA_EVENT_PHASES,
  STATUS_HEAL_CATALOG,
  STATUS_HEAL_ORDER,
  TM_BY_ID,
  TM_CATALOG,
  TM_RARITY_META,
  VIP_MOUNT_CATALOG,
  VIP_TIERS_CATALOG,
} from '../data/itemsCatalog';
import { computeCollectionBonuses } from '../data/missionsCatalog';
import { formatDurationCompact, localizeElement, localizeRarity, tr } from '../data/i18n';
import { getDefensiveMatchups } from '../data/typeChart';
import {
  ASSET_URLS,
  BALL_CONFIG,
  BALL_ORDER,
  computeEquippedCreatureStats,
  computePokemonStats,
  ELEMENT_COLORS,
  getPokemonAnimUrl,
  HUNT_ZONES,
  POKEMON_BY_SLUG,
  POKEMON_LIST,
  RARITY_CONFIG,
} from '../data/worldData';
import {
  drawMountFestiveTrailAura,
  drawSantaRainbowTrailAura,
  drawTrainerPowerAura,
} from '../engine/combatVfx';
import {
  drawChristmasHorseMount,
  drawConvertibleCarMount,
} from '../engine/mountRenderer';
import { LoadedGameAssets, resolveSkillIconUrl } from '../engine/spriteLoader';
import { CloudPublicTrainer } from '../lib/cloudSave';
import { PinkGemIcon } from './PinkGemIcon';
import { PurchaseConfirmModal, PurchaseConfirmRequest } from './PurchaseConfirmModal';
import { VipBadge } from './VipBadge';

function resolveBestiaryDropIcon(assets: LoadedGameAssets, dropId: string): string {
  if (dropId === 'poke_ball') return assets.itemUrls.poke;
  if (dropId === 'great_ball') return assets.itemUrls.great;
  if (dropId === 'ultra_ball') return assets.itemUrls.ultra;
  if (dropId === 'premier_ball') return assets.itemUrls.premier;
  if (dropId === 'pocion') return assets.itemUrls.potion;
  if (dropId === 'piedra_shiny') return assets.stoneUrls.stone_shiny;
  if (dropId.startsWith('esencia_')) {
    const key = dropId.replace('esencia_', '').toUpperCase() as ElementType;
    return assets.essenceUrls?.[key] ?? assets.skillIconUrls[key] ?? assets.itemUrls.potion;
  }
  if (dropId.startsWith('caramelo_')) {
    const key = dropId.replace('caramelo_', '').toUpperCase() as ElementType;
    return assets.candyUrls?.[key] ?? assets.itemUrls.potion;
  }
  if (dropId.startsWith('piedra_')) {
    const raw = dropId.replace('piedra_', '').toLowerCase();
    if (raw.includes('fuego')) return assets.stoneUrls.stone_fire;
    if (raw.includes('agua')) return assets.stoneUrls.stone_water;
    if (raw.includes('planta') || raw.includes('bicho')) return assets.stoneUrls.stone_leaf;
    if (raw.includes('eléctr') || raw.includes('electr')) return assets.stoneUrls.stone_thunder;
    if (raw.includes('hielo')) return assets.stoneUrls.stone_ice;
    if (raw.includes('psíq') || raw.includes('psiq') || raw.includes('hada')) return assets.stoneUrls.stone_moon;
    if (raw.includes('siniest') || raw.includes('fantasm') || raw.includes('venen')) return assets.stoneUrls.stone_dusk;
    if (raw.includes('acero') || raw.includes('roca') || raw.includes('tierra')) return assets.stoneUrls.stone_metal;
    return assets.stoneUrls.stone_sun;
  }
  return assets.itemUrls.poke;
}

interface ModalShellProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  onClose: () => void;
  maxWidth?: string;
  variant?: 'default' | 'vip';
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  icon,
  onClose,
  maxWidth = 'max-w-[920px]',
  variant = 'default',
  children,
}) => {
  const isVip = variant === 'vip';
  return (
    <div className="fixed inset-0 z-40 bg-slate-950/78 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className={`w-full ${maxWidth} max-h-[89vh] rounded-2xl overflow-hidden flex flex-col ${
          isVip
            ? 'border-2 border-amber-300/75 bg-[#071126] shadow-[0_0_52px_rgba(236,72,153,0.34),0_26px_76px_rgba(0,0,0,0.88)] ring-1 ring-pink-400/35'
            : 'modal-frame'
        }`}
      >
        <div
          className={`relative ${
            isVip ? 'h-20 border-b-2 border-amber-300/50' : 'h-16 border-b border-cyan-500/40'
          } px-5 flex items-center justify-between overflow-hidden shrink-0`}
        >
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt={title}
            className={`absolute inset-0 w-full h-full object-cover ${
              isVip ? 'opacity-25 saturate-150' : 'opacity-45'
            }`}
          />
          <div
            className={
              isVip
                ? 'absolute inset-0 bg-gradient-to-r from-[#240a34] via-[#13183d]/95 to-[#310f2c]/90'
                : 'absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/90 to-transparent'
            }
          />
          {isVip && (
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background:
                  'radial-gradient(circle at 18% 45%, rgba(251,191,36,0.22), transparent 48%), radial-gradient(circle at 82% 35%, rgba(244,114,182,0.26), transparent 52%)',
              }}
            />
          )}
          <div className="relative z-10 flex items-center gap-3.5">
            <div
              className={`rounded-2xl flex items-center justify-center p-1 overflow-hidden shrink-0 ${
                isVip
                  ? 'w-13 h-13 bg-gradient-to-b from-amber-300/25 via-pink-950/90 to-slate-950 border-2 border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.4)]'
                  : 'w-11 h-11 rounded-full bg-cyan-950/90 border-2 border-cyan-400 text-cyan-300'
              }`}
            >
              {icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  className={`font-display font-extrabold leading-tight ${
                    isVip
                      ? 'text-lg tracking-wide bg-gradient-to-r from-amber-200 via-pink-200 to-amber-300 bg-clip-text text-transparent drop-shadow'
                      : 'text-base text-white'
                  }`}
                >
                  {title}
                </h2>
                {isVip && (
                  <span className="px-2 py-0.5 rounded border border-amber-300/75 bg-gradient-to-r from-amber-500/25 to-pink-500/25 text-[9.5px] font-extrabold tracking-widest text-amber-200 uppercase">
                    CLUB EXCLUSIVO
                  </span>
                )}
              </div>
              <p className={`text-[11px] mt-0.5 ${isVip ? 'text-pink-100/90 font-medium' : 'text-slate-300'}`}>
                {subtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="relative z-10 w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer shadow-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div
          className={`flex-1 overflow-y-auto p-5 ${
            isVip
              ? 'bg-gradient-to-b from-[#0b1734] via-[#071329] to-[#050d1e]'
              : 'bg-[#061529]'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

const VipCrestEmblem: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="vipCrownGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id="vipGemPink" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fbcfe8" />
        <stop offset="45%" stopColor="#f472b6" />
        <stop offset="100%" stopColor="#be185d" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="21" fill="#1e1035" stroke="url(#vipCrownGold)" strokeWidth="2.2" />
    <path
      d="M11 30 L9 17 L17.5 22.5 L24 12 L30.5 22.5 L39 17 L37 30 Z"
      fill="url(#vipCrownGold)"
      stroke="#78350f"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <rect x="11" y="31.5" width="26" height="4.2" rx="1.8" fill="url(#vipCrownGold)" stroke="#78350f" strokeWidth="1.2" />
    <polygon points="24,18 28.2,23 24,28.5 19.8,23" fill="url(#vipGemPink)" stroke="#ffffff" strokeWidth="1" />
    <circle cx="9" cy="15.8" r="2" fill="#fef08a" />
    <circle cx="24" cy="10.8" r="2.3" fill="#fbcfe8" />
    <circle cx="39" cy="15.8" r="2" fill="#fef08a" />
  </svg>
);

const BackpackVipIcon: React.FC<{ variant: BoxBagId; className?: string }> = ({
  variant,
  className = 'w-16 h-16',
}) => {
  const isRoyal = variant === 'box_bag_100';
  const mainLight = isRoyal ? '#f43f5e' : '#22d3ee';
  const mainMid = isRoyal ? '#be123c' : '#0284c7';
  const mainDark = isRoyal ? '#881337' : '#0c4a6e';
  const trim = isRoyal ? '#fbbf24' : '#fde047';
  const pocket = isRoyal ? '#4c0519' : '#082f49';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`bagBody-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mainLight} />
          <stop offset="55%" stopColor={mainMid} />
          <stop offset="100%" stopColor={mainDark} />
        </linearGradient>
      </defs>
      {/* Top carry handle */}
      <path
        d="M23 15 C23 8.5 41 8.5 41 15"
        fill="none"
        stroke={trim}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Side utility pouches */}
      <rect x="7.5" y="29" width="7.5" height="19" rx="3.2" fill={pocket} stroke={trim} strokeWidth="1.4" />
      <rect x="49" y="29" width="7.5" height="19" rx="3.2" fill={pocket} stroke={trim} strokeWidth="1.4" />
      {/* Main backpack shell */}
      <rect
        x="13"
        y="15"
        width="38"
        height="40"
        rx="10"
        fill={`url(#bagBody-${variant})`}
        stroke="#020617"
        strokeWidth="2.2"
      />
      {/* Upper curved flap */}
      <path
        d="M13.5 24 C13.5 15 50.5 15 50.5 24 L48.5 32.5 C40 35 24 35 15.5 32.5 Z"
        fill={mainLight}
        stroke="#020617"
        strokeWidth="1.8"
      />
      {/* Leather/gold buckle straps */}
      <rect x="20" y="22" width="4.4" height="14" rx="1.5" fill="#451a03" stroke={trim} strokeWidth="1.1" />
      <rect x="39.6" y="22" width="4.4" height="14" rx="1.5" fill="#451a03" stroke={trim} strokeWidth="1.1" />
      <rect x="19.5" y="29" width="5.4" height="4.2" rx="1" fill={trim} />
      <rect x="39.1" y="29" width="5.4" height="4.2" rx="1" fill={trim} />
      {/* Front zippered storage compartment */}
      <rect x="19.5" y="38" width="25" height="13.5" rx="4" fill={pocket} stroke={trim} strokeWidth="1.5" />
      {/* Center emblem */}
      <circle cx="32" cy="27" r="4.6" fill="#0f172a" stroke={trim} strokeWidth="1.5" />
      <circle cx="32" cy="27" r="2.1" fill={isRoyal ? '#f472b6' : '#fef08a'} />
      {/* Capacity badge tag */}
      <rect x="22" y="40.8" width="20" height="8" rx="2.5" fill="#0f172a" />
      <text
        x="32"
        y="46.7"
        textAnchor="middle"
        fill={trim}
        fontSize="6.4"
        fontWeight="900"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        {isRoyal ? '+100' : '+50'}
      </text>
    </svg>
  );
};

export const HelperModal: React.FC<{
  assets: LoadedGameAssets;
  helper: HelperConfig;
  inventory: InventoryState;
  vipActive?: boolean;
  lang?: LanguageCode;
  onUpdate: (next: HelperConfig) => void;
  onOpenVip?: () => void;
  onClose: () => void;
}> = ({ assets, helper, inventory, vipActive = false, lang = 'es', onUpdate, onOpenVip, onClose }) => {
  const ToggleRow = ({
    checked,
    onChange,
    title,
    desc,
  }: {
    checked: boolean;
    onChange: (v: boolean) => void;
    title: string;
    desc: string;
  }) => (
    <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#0a2140] border border-cyan-500/25">
      <div>
        <div className="text-xs font-bold text-white">{title}</div>
        <div className="text-[11px] text-slate-400 mt-0.5">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
          checked ? 'bg-cyan-500' : 'bg-slate-700'
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  return (
    <ModalShell
      title={tr(lang, 'HELPER & AUTO-HUNT IDLE')}
      subtitle={tr(lang, 'Configura desplazamiento automático, combate, curación y captura (x1 a x5)')}
      icon={<img src={assets.dockIconUrls.hunt} alt="Helper" className="w-full h-full object-contain drop-shadow" />}
      onClose={onClose}
      maxWidth="max-w-[820px]"
    >
      <div className="space-y-3">
        {/* 1. Unified Auto-Hunt + Auto-Combat Toggle */}
        <ToggleRow
          checked={helper.enabled && helper.autoHunt}
          onChange={(v) => onUpdate({ ...helper, enabled: v, autoHunt: v })}
          title="Auto-Hunt (Combate y Desplazamiento Autónomo)"
          desc="Camina automáticamente por la zona, fija el primer objetivo atacado y usa habilidades en combate hasta derrotarlo."
        />

        {/* 2. Normal Auto-Capture (Excludes Shinys) */}
        {(() => {
          const normalEnabled = Boolean(helper.autoCaptureNormal ?? helper.autoCapture);
          const normalBall: BallKind = helper.normalBall ?? helper.selectedBall;
          const rawFilter = helper.normalFilter ?? helper.autoCaptureFilter ?? {
            mode: 'all',
            rarities: ['NORMAL', 'RARO', 'ÉPICO', 'LEGENDARIO'],
            minIvPct: 0,
          };
          const normFilter: AutoCaptureFilterConfig = {
            ...rawFilter,
            rarities: rawFilter.rarities.filter((r) => r !== 'SHINY'),
          };
          const normalRarityOptions: RarityTier[] = ['NORMAL', 'RARO', 'ÉPICO', 'LEGENDARIO'];
          const toggleNormalRarity = (r: RarityTier) => {
            const exists = normFilter.rarities.includes(r);
            const nextRarities = exists
              ? normFilter.rarities.filter((x) => x !== r)
              : [...normFilter.rarities, r];
            onUpdate({
              ...helper,
              normalFilter: { ...normFilter, rarities: nextRarities },
              autoCaptureFilter: { ...normFilter, rarities: nextRarities },
            });
          };

          return (
            <div
              className={`p-3.5 rounded-xl bg-[#0a2140] border space-y-3 ${
                vipActive ? 'border-cyan-500/35' : 'border-pink-500/40'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5 flex-wrap">
                    <span>Auto-Captura Normal (Excluye Shinys)</span>
                    {!vipActive && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-pink-300">
                        <Lock className="w-3 h-3" /> Solo VIP
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Solo captura Pokémon <strong className="text-white">Normales, Raros, Épicos o Legendarios</strong> tras derrotarlos (nunca atrapa variantes Shiny).
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!vipActive) {
                      if (onOpenVip) {
                        onClose();
                        onOpenVip();
                      }
                      return;
                    }
                    const nextV = !normalEnabled;
                    onUpdate({
                      ...helper,
                      autoCaptureNormal: nextV,
                      autoCapture: nextV || Boolean(helper.autoCaptureShiny),
                    });
                  }}
                  title={
                    vipActive
                      ? 'Activar o desactivar Auto-Captura Normal'
                      : 'Requiere Membresía VIP activa'
                  }
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                    vipActive && normalEnabled
                      ? 'bg-cyan-500'
                      : !vipActive
                        ? 'bg-slate-800 border border-pink-400/50 justify-center'
                        : 'bg-slate-700'
                  }`}
                >
                  {vipActive ? (
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        normalEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  ) : (
                    <Lock className="w-3 h-3 text-pink-300" />
                  )}
                </button>
              </div>

              {!vipActive && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-pink-950/45 border border-pink-400/45 text-[11px]">
                  <span className="text-pink-100 font-semibold">
                    Exclusivo VIP: adquiere cualquier membresía VIP para activar la Auto-Captura Normal y Shiny.
                  </span>
                  {onOpenVip && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenVip();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 text-slate-950 font-extrabold text-[10.5px] cursor-pointer whitespace-nowrap"
                    >
                      Activar VIP
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cyan-500/20">
                <span className="text-[11px] font-bold text-slate-200">
                  Filtro de captura normal:
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        ...helper,
                        normalFilter: { ...normFilter, mode: 'all' },
                        autoCaptureFilter: { ...normFilter, mode: 'all' },
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      normFilter.mode === 'all'
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                    }`}
                  >
                    Capturar Todo (No Shiny)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        ...helper,
                        normalFilter: { ...normFilter, mode: 'filter' },
                        autoCaptureFilter: { ...normFilter, mode: 'filter' },
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      normFilter.mode === 'filter'
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-300'
                    }`}
                  >
                    Filtrar Rareza e IVs
                  </button>
                </div>
              </div>

              {normFilter.mode === 'filter' && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {normalRarityOptions.map((r) => {
                      const cfg = RARITY_CONFIG[r];
                      const active = normFilter.rarities.includes(r);
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => toggleNormalRarity(r)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold cursor-pointer transition-all ${
                            active
                              ? `${cfg.badgeClass} ring-1 ring-white/30`
                              : 'bg-slate-950/70 border-slate-800 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          {active ? '✓ ' : ''}
                          {cfg.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/55 border border-cyan-500/20 rounded-xl p-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white">
                        IVs Mínimos (Normales):{' '}
                        <span className="font-mono-num text-amber-300">{normFilter.minIvPct}%+</span>
                      </div>
                      <div className="text-[11px] text-slate-300 leading-snug mt-0.5">
                        Solo lanza Poké Ball si la genética alcanza este porcentaje.
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={95}
                      step={5}
                      value={normFilter.minIvPct}
                      onChange={(e) => {
                        const nextF = { ...normFilter, minIvPct: Number(e.target.value) };
                        onUpdate({
                          ...helper,
                          normalFilter: nextF,
                          autoCaptureFilter: nextF,
                        });
                      }}
                      className="w-full sm:w-52 accent-amber-400 cursor-pointer shrink-0"
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-cyan-500/20">
                <div className="text-[11px] font-bold text-cyan-200 mb-2">
                  POKÉ BALL PARA NORMALES (x1 – x5)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {BALL_ORDER.map((key) => {
                    const cfg = BALL_CONFIG[key];
                    const count = inventory.balls[key];
                    const selected = normalBall === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          onUpdate({ ...helper, normalBall: key, selectedBall: key })
                        }
                        className={`p-2 rounded-xl border flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                          selected
                            ? key === 'premier'
                              ? 'bg-pink-950/60 border-pink-300 ring-1 ring-pink-300'
                              : 'bg-sky-900/70 border-cyan-300 ring-1 ring-cyan-300'
                            : 'bg-slate-950/70 border-slate-700 hover:border-cyan-500/50'
                        }`}
                      >
                        <img
                          src={assets.itemUrls[key]}
                          alt={cfg.label}
                          className="w-7 h-7 object-contain pixelated"
                        />
                        <span className="font-mono-num text-[11px] font-bold text-white">x{count}</span>
                        <span className="text-[10px] font-bold text-slate-200">{cfg.label}</span>
                        <span className="text-[9px] font-extrabold text-amber-300">
                          {cfg.rateLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* 3. Shiny-Only Auto-Capture */}
        {(() => {
          const shinyEnabled = Boolean(helper.autoCaptureShiny);
          const shinyBall: BallKind = helper.shinyBall ?? 'ultra';
          const shinyMinIv = helper.shinyMinIvPct ?? 0;
          return (
            <div
              className={`p-3.5 rounded-xl bg-gradient-to-br from-amber-950/35 via-[#0a2140] to-[#0a2140] border space-y-3 ${
                vipActive ? 'border-amber-400/55' : 'border-pink-500/45'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5 flex-wrap">
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Auto-Captura Solo Variante Shiny</span>
                    {!vipActive && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-pink-300">
                        <Lock className="w-3 h-3" /> Solo VIP
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Reserva una Poké Ball dedicada exclusivamente para variantes <strong className="text-amber-200">Shiny</strong> que derrotes en cacería.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!vipActive) {
                      if (onOpenVip) {
                        onClose();
                        onOpenVip();
                      }
                      return;
                    }
                    const nextV = !shinyEnabled;
                    onUpdate({
                      ...helper,
                      autoCaptureShiny: nextV,
                      autoCapture: nextV || Boolean(helper.autoCaptureNormal),
                    });
                  }}
                  title={
                    vipActive
                      ? 'Activar o desactivar Auto-Captura Shiny'
                      : 'Requiere Membresía VIP activa'
                  }
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                    vipActive && shinyEnabled
                      ? 'bg-amber-400'
                      : !vipActive
                        ? 'bg-slate-800 border border-pink-400/50 justify-center'
                        : 'bg-slate-700'
                  }`}
                >
                  {vipActive ? (
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        shinyEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  ) : (
                    <Lock className="w-3 h-3 text-pink-300" />
                  )}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2.5 border-t border-amber-400/20">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white">
                    IVs Mínimos (Shiny):{' '}
                    <span className="font-mono-num text-amber-300">{shinyMinIv}%+</span>
                  </div>
                  <div className="text-[11px] text-slate-300 leading-snug mt-0.5">
                    En <strong className="text-amber-200">0%</strong> intenta capturar a TODOS los Shiny (incluso 0% IV); súbelo para exigir mayor % IV.
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={95}
                  step={5}
                  value={shinyMinIv}
                  onChange={(e) =>
                    onUpdate({ ...helper, shinyMinIvPct: Number(e.target.value) })
                  }
                  className="w-full sm:w-52 accent-amber-400 cursor-pointer shrink-0"
                />
              </div>

              <div className="pt-2 border-t border-amber-400/20">
                <div className="text-[11px] font-bold text-amber-200 mb-2">
                  POKÉ BALL EXCLUSIVA PARA SHINYS
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {BALL_ORDER.map((key) => {
                    const cfg = BALL_CONFIG[key];
                    const count = inventory.balls[key];
                    const selected = shinyBall === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onUpdate({ ...helper, shinyBall: key })}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                          selected
                            ? 'bg-amber-950/65 border-amber-300 ring-1 ring-amber-300'
                            : 'bg-slate-950/70 border-slate-700 hover:border-amber-400/60'
                        }`}
                      >
                        <img
                          src={assets.itemUrls[key]}
                          alt={cfg.label}
                          className="w-7 h-7 object-contain pixelated"
                        />
                        <span className="font-mono-num text-[11px] font-bold text-white">x{count}</span>
                        <span className="text-[10px] font-bold text-slate-200">{cfg.label}</span>
                        <span className="text-[9px] font-extrabold text-amber-300">
                          {cfg.rateLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        <ToggleRow
          checked={helper.downgradeBall}
          onChange={(v) => onUpdate({ ...helper, downgradeBall: v })}
          title="Si la Poké Ball elegida se acaba, usar la siguiente disponible"
          desc="Alterna entre Master, Premier, Ultra, Super y Poké Ball para no detener la captura."
        />

        <ToggleRow
          checked={helper.autoPotion}
          onChange={(v) => onUpdate({ ...helper, autoPotion: v })}
          title="Auto-Curación con Pociones"
          desc="Consume Poción Curativa (+40% PS) o Súper Poción (+80% PS) cuando tu Pokémon baja del umbral."
        />

        <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/25 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <img
                src={
                  helper.autoPotionChoice === 'potion_80'
                    ? assets.itemUrls.super_potion
                    : assets.itemUrls.potion
                }
                alt="Poción"
                className="w-9 h-9 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-white">Umbral de Auto-Curación (hasta 100%)</div>
                <div className="text-[11px] text-slate-300 leading-snug mt-0.5">
                  Curar automáticamente al bajar de{' '}
                  <span className="text-emerald-300 font-extrabold font-mono-num">{helper.autoHealPct}%</span> de PS
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={helper.autoHealPct}
                onChange={(e) => onUpdate({ ...helper, autoHealPct: Number(e.target.value) })}
                className="w-44 sm:w-52 accent-cyan-400 cursor-pointer"
              />
              <span className="font-mono-num text-xs font-extrabold text-emerald-300 w-10 text-right">
                {helper.autoHealPct}%
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-cyan-500/20">
            <div className="text-[10px] font-bold text-cyan-300 uppercase mb-1.5">
              Poción Preferida en Combate
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'potion_40' as AutoPotionChoice,
                    label: 'Poción +40%',
                    sub: `x${inventory.potions}`,
                    icon: assets.itemUrls.potion,
                  },
                  {
                    id: 'potion_80' as AutoPotionChoice,
                    label: 'Súper +80%',
                    sub: `x${inventory.superPotions ?? 0}`,
                    icon: assets.itemUrls.super_potion,
                  },
                  {
                    id: 'smart' as AutoPotionChoice,
                    label: 'Inteligente',
                    sub: '40% / 80% Auto',
                    icon: assets.itemUrls.super_potion,
                  },
                ] as const
              ).map((opt) => {
                const chosen = (helper.autoPotionChoice ?? 'smart') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate({ ...helper, autoPotionChoice: opt.id })}
                    className={`p-2 rounded-lg border flex items-center gap-2 text-left cursor-pointer ${
                      chosen
                        ? 'bg-emerald-950/65 border-emerald-300 ring-1 ring-emerald-300'
                        : 'bg-slate-950/70 border-slate-700 hover:border-cyan-400'
                    }`}
                  >
                    <img src={opt.icon} alt={opt.label} className="w-6 h-6 object-contain shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-white truncate">{opt.label}</div>
                      <div className="text-[9px] font-mono-num text-emerald-300">{opt.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <ToggleRow
          checked={helper.autoRevive ?? false}
          onChange={(v) => onUpdate({ ...helper, autoRevive: v })}
          title="Auto-Revivir Pokémon Debilitado"
          desc="Consume automáticamente una poción Revivir si tu Pokémon cae a 0 PS para seguir cazando."
        />

        <div className="p-3.5 rounded-xl bg-[#0a2140] border border-amber-400/30 space-y-2.5">
          <div className="text-xs font-bold text-amber-300">
            MODELO DE REVIVIR PREFERIDO
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {REVIVE_ORDER.map((rk) => {
              const def = REVIVE_CATALOG[rk];
              const count = inventory.revives?.[rk] ?? 0;
              const selected = (helper.selectedRevive ?? 'revive_50') === rk;
              return (
                <button
                  key={rk}
                  type="button"
                  onClick={() => onUpdate({ ...helper, selectedRevive: rk })}
                  className={`p-2.5 rounded-xl border flex items-center gap-3 text-left cursor-pointer transition-all ${
                    selected
                      ? 'bg-amber-950/55 border-amber-300 ring-1 ring-amber-300'
                      : 'bg-slate-950/70 border-slate-700 hover:border-amber-400/60'
                  }`}
                >
                  <img
                    src={assets.reviveUrls[rk]}
                    alt={def.name}
                    className="w-9 h-9 object-contain shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white truncate">{def.name}</span>
                      <span className="font-mono-num text-xs font-bold text-amber-300">x{count}</span>
                    </div>
                    <div className="text-[10px] text-emerald-300 font-semibold">{def.shortEffect}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <ToggleRow
          checked={helper.downgradeRevive ?? true}
          onChange={(v) => onUpdate({ ...helper, downgradeRevive: v })}
          title="Si el Revivir elegido se agota, usar el otro disponible"
          desc="Alterna entre Revivir (50%) y Revivir Máximo (100%) automáticamente en combate."
        />

        <ToggleRow
          checked={helper.autoStatusHeal ?? true}
          onChange={(v) => onUpdate({ ...helper, autoStatusHeal: v })}
          title="Auto-Curar Estados (Antiquemar / Antídoto)"
          desc="Consume automáticamente Antiquemar o Antídoto cuando tu Pokémon sufre Quemadura o Envenenamiento."
        />
      </div>
    </ModalShell>
  );
};

export const TeamModal: React.FC<{
  assets: LoadedGameAssets;
  creatures: CreatureInstance[];
  activeUid: string | null;
  inventory?: InventoryState;
  maxBoxCapacity?: number;
  lang?: LanguageCode;
  onSetActive: (uid: string) => void;
  onToggleTeam: (uid: string) => void;
  onOpenSheet: (uid: string) => void;
  onReviveCreature?: (uid: string, kind: ReviveKind) => void;
  onUseStatusHeal?: (kind: StatusHealKind, targetUid?: string) => void;
  onRelease: (uid: string) => void;
  onOpenVipShop?: () => void;
  onClose: () => void;
}> = ({
  assets,
  creatures,
  activeUid,
  inventory,
  maxBoxCapacity = BOX_BASE_CAPACITY,
  lang = 'es',
  onSetActive,
  onToggleTeam,
  onOpenSheet,
  onReviveCreature,
  onUseStatusHeal,
  onRelease,
  onOpenVipShop,
  onClose,
}) => {
  const team = creatures
    .filter((c) => c.inTeam)
    .sort((a, b) => (a.uid === activeUid ? -1 : b.uid === activeUid ? 1 : 0));
  const box = creatures.filter((c) => !c.inTeam);

  const renderCard = (c: CreatureInstance) => {
    const sp = POKEMON_BY_SLUG[c.speciesSlug] ?? POKEMON_BY_SLUG.scyther;
    const isAct = c.uid === activeUid;
    const rarityMeta = RARITY_CONFIG[c.rarity];

    return (
      <div
        key={c.uid}
        className={`rounded-xl p-3 border flex items-center gap-3 relative transition-colors ${
          isAct
            ? 'bg-sky-900/50 border-cyan-400 ring-1 ring-cyan-300'
            : 'bg-[#0a2140] border-cyan-500/35'
        }`}
      >
        <div className="relative shrink-0 rounded-xl bg-slate-950/75 border border-slate-700/80 p-1">
          <img
            src={getPokemonAnimUrl(c.speciesSlug, c.isShiny)}
            alt={c.nickname}
            onClick={() => onOpenSheet(c.uid)}
            className="w-13 h-13 object-contain pixelated cursor-pointer"
          />
          <img
            src={assets.itemUrls[c.caughtBall]}
            alt={BALL_CONFIG[c.caughtBall].label}
            title={`Capturado en ${BALL_CONFIG[c.caughtBall].label}`}
            className="w-5 h-5 object-contain pixelated absolute -bottom-1 -right-1 drop-shadow"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-sm text-amber-300 truncate">
              {c.nickname}
            </span>
            <span className="font-mono-num text-xs font-bold text-cyan-200">Nv.{c.level}</span>
          </div>
          <div className="flex items-center flex-wrap gap-1 mt-0.5 text-[10px]">
            <span className={`px-1.5 py-0.5 rounded border font-bold leading-tight ${rarityMeta.badgeClass}`}>
              {localizeRarity(lang, c.rarity)}
            </span>
            {c.isShiny && c.rarity !== 'SHINY' && (
              <span className="px-1.5 py-0.5 rounded border border-white/90 bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 text-slate-950 font-extrabold leading-tight shadow-[0_0_8px_rgba(253,224,71,0.4)]">
                Shiny
              </span>
            )}
            {c.hasRainbowGlow && (
              <span className="px-1.5 py-0.5 rounded border border-white/85 bg-gradient-to-r from-rose-500 via-amber-300 via-emerald-300 to-cyan-400 text-slate-950 font-extrabold leading-tight shadow-[0_0_8px_rgba(244,114,182,0.4)]">
                Rainbow
              </span>
            )}
            {c.caughtBall === 'master' && (
              <span className="px-1.5 py-0.5 rounded border border-purple-300 bg-gradient-to-r from-purple-700 via-fuchsia-600 to-violet-700 text-white font-extrabold leading-tight shadow-[0_0_8px_rgba(192,132,252,0.4)]">
                Master
              </span>
            )}
            {c.statusEffect === 'burn' && (
              <span className="px-1.5 py-0.5 rounded border border-orange-400 bg-orange-950/90 text-orange-300 font-extrabold leading-tight">
                QUEMADO
              </span>
            )}
            {c.statusEffect === 'poison' && (
              <span className="px-1.5 py-0.5 rounded border border-purple-400 bg-purple-950/90 text-purple-300 font-extrabold leading-tight">
                ENVENENADO
              </span>
            )}
            <span className="text-slate-300 truncate">{sp.elements.map((e) => localizeElement(lang, e)).join(' · ')}</span>
          </div>
          <div className="flex items-center flex-wrap gap-1.5 mt-2">
            <button
              onClick={() => onOpenSheet(c.uid)}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-600 hover:border-cyan-400 text-[11px] font-semibold text-white cursor-pointer"
            >
              Ficha
            </button>
            {c.inTeam ? (
              <>
                <button
                  onClick={() => onSetActive(c.uid)}
                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                    isAct
                      ? 'bg-emerald-700 text-white'
                      : 'bg-sky-700 hover:bg-sky-600 text-white'
                  }`}
                >
                  {isAct ? 'Activo' : 'Elegir'}
                </button>
                <button
                  type="button"
                  disabled={team.length <= 1}
                  onClick={() => onToggleTeam(c.uid)}
                  title={
                    team.length <= 1
                      ? 'Debes conservar al menos 1 Pokémon en tu equipo activo'
                      : 'Pasar a la Caja de Reserva'
                  }
                  className="px-2 py-1 rounded bg-slate-900/90 border border-cyan-500/35 hover:border-amber-300/75 disabled:opacity-40 disabled:cursor-not-allowed text-[10px] font-semibold text-cyan-200 hover:text-amber-200 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Archive className="w-3 h-3" />
                  <span>Pasar a Caja</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => onToggleTeam(c.uid)}
                className="px-2 py-1 rounded bg-sky-700 hover:bg-sky-600 text-[11px] font-bold text-white cursor-pointer"
              >
                + Al equipo
              </button>
            )}
            {c.hp <= 0 && onReviveCreature && inventory && (
              <div className="flex items-center gap-1">
                {REVIVE_ORDER.map((rk) => {
                  const cnt = inventory.revives?.[rk] ?? 0;
                  return (
                    <button
                      key={rk}
                      disabled={cnt <= 0}
                      onClick={() => onReviveCreature(c.uid, rk)}
                      title={`${REVIVE_CATALOG[rk].name} (x${cnt})`}
                      className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 hover:bg-amber-500/35 disabled:opacity-40 text-[10px] font-bold text-amber-200 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <img src={assets.reviveUrls[rk]} alt="" className="w-3.5 h-3.5 object-contain" />
                      <span>{rk === 'revive_100' ? '100%' : '50%'}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {c.statusEffect && onUseStatusHeal && inventory && (() => {
              const sk: StatusHealKind = c.statusEffect === 'burn' ? 'burn_heal' : 'antidote';
              const cnt = inventory.statusHeals?.[sk] ?? 0;
              return (
                <button
                  type="button"
                  disabled={cnt <= 0}
                  onClick={() => onUseStatusHeal(sk, c.uid)}
                  title={`Curar con ${STATUS_HEAL_CATALOG[sk].name} (x${cnt})`}
                  className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 hover:bg-emerald-500/35 disabled:opacity-40 text-[10px] font-bold text-emerald-200 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <img src={assets.statusHealUrls[sk]} alt="" className="w-3.5 h-3.5 object-contain" />
                  <span>Curar</span>
                </button>
              );
            })()}
            {creatures.length > 1 && (!c.locked || c.uid.startsWith('starter-')) && (
              <button
                onClick={() => onRelease(c.uid)}
                className="p-1 rounded bg-rose-950/70 border border-rose-500/50 text-rose-300 hover:text-white cursor-pointer ml-auto"
                title={c.uid.startsWith('starter-') ? 'Liberar Pokémon Inicial' : 'Liberar'}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const boxRatioPct = Math.min(100, Math.round((box.length / Math.max(1, maxBoxCapacity)) * 100));
  const isBoxFull = box.length >= maxBoxCapacity;

  return (
    <ModalShell
      title={tr(lang, 'EQUIPO Y CAJA PC POKÉMON')}
      subtitle={`${tr(lang, 'Equipo activo')} (${team.length}/6) · ${tr(lang, 'Caja de Reserva')} (${box.length}/${maxBoxCapacity})`}
      icon={<img src={assets.dockIconUrls.sub_team} alt="Equipo y Caja" className="w-full h-full object-contain drop-shadow" />}
      onClose={onClose}
    >
      <div className="space-y-5">
        <div>
          <h3 className="font-display font-bold text-xs tracking-wider text-cyan-300 mb-2.5">
            EQUIPO ACTIVO ({team.length}/6)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">{team.map(renderCard)}</div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2.5">
              <h3 className="font-display font-bold text-xs tracking-wider text-slate-200">
                CAJA DE RESERVA ({box.length}/{maxBoxCapacity})
              </h3>
              <div className="w-28 h-2 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    isBoxFull ? 'bg-rose-500' : boxRatioPct >= 85 ? 'bg-amber-400' : 'bg-cyan-400'
                  }`}
                  style={{ width: `${boxRatioPct}%` }}
                />
              </div>
            </div>
            {onOpenVipShop && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenVipShop();
                }}
                className="px-2.5 py-1 rounded-lg bg-pink-950/75 hover:bg-pink-900/80 border border-pink-400/60 text-[10.5px] font-extrabold text-pink-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Backpack className="w-3.5 h-3.5 text-amber-300" />
                <span>Ampliar Caja en Tienda VIP</span>
              </button>
            )}
          </div>
          {isBoxFull && (
            <div className="mb-3 p-2.5 rounded-xl bg-rose-950/55 border border-rose-400/60 text-[11px] text-rose-200 flex items-center justify-between gap-2 flex-wrap">
              <span>
                ¡Tu Caja de Reserva alcanzó su límite de {maxBoxCapacity} espacios! Libera Pokémon o adquiere Mochilas (+50 / +100 slots) en Tienda VIP.
              </span>
            </div>
          )}
          {box.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-950/50 border border-slate-800 text-center text-xs text-slate-400">
              Aún no hay Pokémon en la caja. ¡Explora las zonas desde el Atlas para capturar!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">{box.map(renderCard)}</div>
          )}
        </div>
      </div>
    </ModalShell>
  );
};

export const CalendarModal: React.FC<{
  assets: LoadedGameAssets;
  claimedDays: number[];
  lastCalendarClaimAt?: number;
  lang?: LanguageCode;
  onClaimDay: (day: number) => void;
  onClose: () => void;
}> = ({ assets, claimedDays, lastCalendarClaimAt = 0, lang = 'es', onClaimDay, onClose }) => {
  const days = Array.from({ length: 24 }, (_, i) => i + 1);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const nextClaimAt = lastCalendarClaimAt > 0 ? lastCalendarClaimAt + 86_400_000 : 0;
  const cooldownMs = Math.max(0, nextClaimAt - nowMs);
  const canClaimToday = cooldownMs <= 0;

  useEffect(() => {
    if (cooldownMs <= 0) return;
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [cooldownMs]);

  return (
    <ModalShell
      title={tr(lang, 'CALENDARIO DIARIO')}
      subtitle={tr(lang, 'Una recompensa cada 24 horas — progreso mensual acumulable')}
      icon={<img src={assets.dockIconUrls.calendar} alt="Calendario" className="w-full h-full object-contain drop-shadow" />}
      onClose={onClose}
    >
      <div
        className={`mb-3.5 px-3.5 py-2.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
          canClaimToday
            ? 'bg-emerald-950/55 border-emerald-400/60 text-emerald-200'
            : 'bg-amber-950/50 border-amber-400/55 text-amber-200'
        }`}
      >
        <div className="flex items-center gap-2 font-bold">
          <Clock className="w-4 h-4 shrink-0" />
          <span>
            {canClaimToday
              ? tr(lang, '¡Recompensa diaria disponible hoy! Pulsa el día iluminado para reclamarla.')
              : tr(lang, `Próxima recompensa disponible en ${formatDurationCompact(cooldownMs)} (bloqueo de 24h)`)}
          </span>
        </div>
        <span className="font-mono-num text-[11px] font-extrabold px-2 py-0.5 rounded bg-slate-950/80 border border-white/15">
          {claimedDays.length}/24 días
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
        {days.map((day) => {
          const claimed = claimedDays.includes(day);
          const isToday = day === claimedDays.length + 1;
          const isReadyToday = isToday && canClaimToday;
          const isMilestone = day % 6 === 0;
          const isPotionDay = !isMilestone && day % 3 === 0;
          const rewardLabel = isMilestone
            ? '1 Gema + 3 Premier + 1 Metal'
            : isPotionDay
              ? '15 Pociones'
              : `${(day * 1200).toLocaleString('es-ES')} Oro`;
          return (
            <button
              key={day}
              disabled={claimed || !isReadyToday}
              onClick={() => onClaimDay(day)}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[104px] ${
                claimed
                  ? 'bg-emerald-950/40 border-emerald-500/50 opacity-80'
                  : isReadyToday
                    ? 'bg-amber-950/50 border-amber-400 ring-1 ring-amber-400 cursor-pointer hover:brightness-110'
                    : isToday
                      ? 'bg-slate-900/90 border-amber-500/40 opacity-80 cursor-not-allowed'
                      : 'bg-[#0a2140] border-slate-700/80 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-mono-num text-[11px] font-bold text-slate-300">Día {day}</span>
                {claimed && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                {isToday && !claimed && (
                  <span className={`text-[9px] font-bold ${isReadyToday ? 'text-amber-300' : 'text-slate-400'}`}>
                    {isReadyToday ? 'RECLAMAR' : formatDurationCompact(cooldownMs)}
                  </span>
                )}
              </div>

              <div className="my-1.5 flex items-center justify-center gap-1.5">
                {isMilestone ? (
                  <>
                    <div className="w-7 h-7 rounded-lg bg-slate-950/80 border border-pink-400/50 flex items-center justify-center p-1">
                      <PinkGemIcon className="w-4 h-4" />
                    </div>
                    <div className="w-7 h-7 rounded-lg bg-slate-950/80 border border-pink-400/50 flex items-center justify-center p-1">
                      <img
                        src={assets.itemUrls.premier}
                        alt="Premier Ball"
                        className="w-full h-full object-contain pixelated"
                      />
                    </div>
                    <div className="w-7 h-7 rounded-lg bg-slate-950/80 border border-slate-500/60 flex items-center justify-center p-1">
                      <img
                        src={assets.stoneUrls.stone_metal}
                        alt="Rev. Metálico"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </>
                ) : isPotionDay ? (
                  <div className="w-9 h-9 rounded-lg bg-slate-950/80 border border-emerald-400/50 flex items-center justify-center p-1">
                    <img
                      src={assets.itemUrls.potion}
                      alt="Pociones"
                      className="w-full h-full object-contain pixelated"
                    />
                  </div>
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-slate-950/80 border border-amber-400/45 flex items-center justify-center p-1">
                    <img src={assets.goldCoinUrl} alt="Oro" className="w-6 h-6 object-contain drop-shadow" />
                  </div>
                )}
              </div>

              <div className="text-[11px] font-bold text-amber-200 leading-tight text-center w-full">
                {rewardLabel}
              </div>
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
};

const PassRewardIcon: React.FC<{
  reward: BattlePassRewardDef;
  assets: LoadedGameAssets;
}> = ({ reward, assets }) => {
  const wrapClass =
    'w-11 h-11 rounded-xl bg-slate-950/75 border border-white/15 flex items-center justify-center p-1.5 shrink-0 relative overflow-hidden';

  switch (reward.kind) {
    case 'ball':
      return (
        <div className={wrapClass}>
          <img
            src={assets.itemUrls[reward.ball]}
            alt={reward.label}
            className="w-full h-full object-contain drop-shadow"
          />
        </div>
      );
    case 'potion':
      return (
        <div className={wrapClass}>
          <img
            src={assets.itemUrls.potion}
            alt={reward.label}
            className="w-full h-full object-contain drop-shadow"
          />
        </div>
      );
    case 'stone':
      return (
        <div className={wrapClass}>
          <img
            src={assets.stoneUrls[reward.stoneId]}
            alt={reward.label}
            className="w-full h-full object-contain drop-shadow"
          />
        </div>
      );
    case 'berry':
      return (
        <div className={wrapClass}>
          <img
            src={assets.berryUrls[reward.berryId]}
            alt={reward.label}
            className="w-full h-full object-contain drop-shadow"
          />
        </div>
      );
    case 'held':
      return (
        <div className={wrapClass}>
          <img
            src={assets.heldUrls[reward.heldId]}
            alt={reward.label}
            className="w-full h-full object-contain drop-shadow"
          />
        </div>
      );
    case 'tm': {
      const tm = TM_BY_ID[reward.tmId];
      return (
        <div className={wrapClass}>
          <img
            src={assets.tmRarityUrls[tm?.rarity ?? 'RARO']}
            alt={reward.label}
            className="w-full h-full object-contain drop-shadow"
          />
        </div>
      );
    }
    case 'boost': {
      const def = BOOST_CATALOG[reward.boostId];
      return (
        <div className={`${wrapClass} border-amber-400/50`}>
          <img
            src={assets.boostUrls[def.kind]}
            alt={reward.label}
            className="w-full h-full object-contain drop-shadow"
          />
          <span className="font-mono-num absolute bottom-0.5 right-0.5 bg-slate-950/95 border border-amber-400/70 rounded px-1 text-[8px] font-extrabold text-amber-300 leading-tight">
            {def.tierBadge}
          </span>
        </div>
      );
    }
    case 'gems':
      return (
        <div className={wrapClass}>
          <PinkGemIcon className="w-7 h-7" />
        </div>
      );
    case 'master_key':
      return (
        <div className={wrapClass}>
          <img
            src={assets.masterKeyUrl}
            alt="Llave Maestra"
            className="w-full h-full object-contain drop-shadow"
          />
        </div>
      );
    case 'gold':
    default:
      return (
        <div className={wrapClass}>
          <img src={assets.goldCoinUrl} alt="Oro" className="w-7 h-7 object-contain drop-shadow" />
        </div>
      );
  }
};

export const BattlePassModal: React.FC<{
  assets: LoadedGameAssets;
  passLevel: number;
  passExp: number;
  gems: number;
  premiumUnlocked: boolean;
  claimedFreeTiers: number[];
  claimedPremiumTiers: number[];
  lang?: LanguageCode;
  onUnlockPremium: () => void;
  onClaimFreeTier: (tier: number) => void;
  onClaimPremiumTier: (tier: number) => void;
  onClaimAllPass: () => void;
  onClose: () => void;
}> = ({
  assets,
  passLevel,
  passExp,
  gems,
  premiumUnlocked,
  claimedFreeTiers,
  claimedPremiumTiers,
  lang = 'es',
  onUnlockPremium,
  onClaimFreeTier,
  onClaimPremiumTier,
  onClaimAllPass,
  onClose,
}) => {
  const [pendingPurchase, setPendingPurchase] = useState<PurchaseConfirmRequest | null>(null);
  const reqExp = getPassExpRequired(passLevel);
  const expPct = Math.min(100, Math.round((passExp / reqExp) * 100));
  const claimableCount = useMemo(() => {
    let total = 0;
    for (const row of BATTLE_PASS_TIERS) {
      if (passLevel >= row.tier && !claimedFreeTiers.includes(row.tier)) total += 1;
      if (premiumUnlocked && passLevel >= row.tier && !claimedPremiumTiers.includes(row.tier)) {
        total += 1;
      }
    }
    return total;
  }, [passLevel, premiumUnlocked, claimedFreeTiers, claimedPremiumTiers]);

  return (
    <>
    <ModalShell
      title={tr(lang, 'PASE DE TEMPORADA · 50 NIVELES')}
      subtitle={tr(lang, 'Sube cazando y capturando Pokémon — Pase Free y Pase Premium con Gemas Rosadas')}
      icon={<img src={assets.dockIconUrls.pass} alt="Pase de Temporada" className="w-full h-full object-contain drop-shadow" />}
      onClose={onClose}
      maxWidth="max-w-[1140px]"
    >
      {/* Top Status & Premium Unlock Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 mb-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-cyan-500/30 to-sky-900/50 border border-cyan-400/60 flex flex-col items-center justify-center shrink-0">
            <span className="text-[9px] font-bold text-cyan-200 leading-none">NIVEL</span>
            <span className="font-mono-num font-extrabold text-lg text-amber-300 leading-tight">
              {passLevel}
            </span>
          </div>
          <div className="min-w-[200px]">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-cyan-200">Progreso Nivel {Math.min(50, passLevel)} / 50</span>
              <span className="font-mono-num text-[11px] text-slate-300">
                {passLevel >= 50 ? 'MÁXIMO' : `${passExp} / ${reqExp} EXP`}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-amber-400 transition-all duration-200"
                style={{ width: `${passLevel >= 50 ? 100 : expPct}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              +2 EXP combate · +5 EXP captura (progreso balanceado)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="font-mono-num px-3 py-1.5 rounded-lg bg-slate-950/90 border border-pink-500/50 text-xs font-bold text-pink-200 flex items-center gap-1.5">
            <PinkGemIcon className="w-4 h-4" />
            <span>{gems} Gemas Rosadas</span>
          </div>

          {claimableCount > 0 && (
            <button
              onClick={onClaimAllPass}
              className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer transition-colors"
            >
              Reclamar Todo ({claimableCount})
            </button>
          )}

          {premiumUnlocked ? (
            <div className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-pink-600/35 to-fuchsia-600/35 border border-pink-400 text-pink-200 font-extrabold text-xs flex items-center gap-1.5">
              <Check className="w-4 h-4 text-pink-300" />
              <span>Pase Premium Activo</span>
            </div>
          ) : (
            <button
              onClick={() =>
                setPendingPurchase({
                  title: 'CONFIRMAR PASE PREMIUM',
                  categoryLabel: 'PASE DE TEMPORADA · 50 NIVELES',
                  itemName: 'Pase de Temporada Premium',
                  description:
                    'Desbloquea el carril completo de recompensas Premium hasta el nivel 50.',
                  effects: [
                    'Reclama de inmediato los premios Premium de todos tus niveles alcanzados.',
                    'Incluye Gemas Rosadas, Boosts VIP, MTs, Equipamiento y 1× Llave Maestra al Nv.50.',
                    'Permanece activo durante toda la temporada.',
                  ],
                  iconUrl: assets.dockIconUrls.pass,
                  currency: 'gems',
                  unitCost: PREMIUM_PASS_GEM_COST,
                  currentBalance: gems,
                  confirmLabel: `Activar Premium (${PREMIUM_PASS_GEM_COST} Gemas)`,
                  onConfirm: () => onUnlockPremium(),
                })
              }
              disabled={gems < PREMIUM_PASS_GEM_COST}
              className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:from-pink-400 hover:to-fuchsia-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(236,72,153,0.35)]"
            >
              <PinkGemIcon className="w-4 h-4" />
              <span>Desbloquear Premium ({PREMIUM_PASS_GEM_COST} Gemas Rosadas)</span>
            </button>
          )}
        </div>
      </div>

      {/* Synchronized Dual Horizontal Tracks (Free & Premium) */}
      <div className="rounded-xl bg-[#07172e] border border-cyan-500/30 p-3">
        <div className="overflow-x-auto pb-2">
          <div className="inline-flex flex-col gap-3 min-w-max">
            {/* Row 1: PASE FREE */}
            <div className="flex items-stretch gap-2.5">
              <div className="sticky left-0 z-10 w-28 h-28 shrink-0 rounded-xl bg-gradient-to-b from-cyan-950 to-slate-950 border border-cyan-400/60 p-2.5 flex flex-col items-center justify-center text-center shadow-lg">
                <span className="text-[10px] font-extrabold tracking-widest text-cyan-300 uppercase">
                  Carril 1
                </span>
                <span className="font-display font-extrabold text-sm text-white mt-0.5">
                  PASE FREE
                </span>
                <span className="font-mono-num text-[10px] text-cyan-200/80 mt-1">
                  {claimedFreeTiers.length}/50
                </span>
              </div>

              {BATTLE_PASS_TIERS.map(({ tier, free }) => {
                const unlocked = passLevel >= tier;
                const claimed = claimedFreeTiers.includes(tier);
                const canClaim = unlocked && !claimed;
                return (
                  <button
                    key={`free-${tier}`}
                    type="button"
                    disabled={!canClaim}
                    onClick={() => onClaimFreeTier(tier)}
                    title={`Nivel ${tier} Free: ${free.label}`}
                    className={`w-28 h-28 shrink-0 rounded-xl border p-2 flex flex-col items-center justify-between text-center transition-all ${
                      claimed
                        ? 'bg-emerald-950/45 border-emerald-500/55 cursor-default'
                        : canClaim
                          ? 'bg-sky-900/55 border-cyan-300 hover:border-amber-300 hover:-translate-y-0.5 cursor-pointer shadow-[0_0_14px_rgba(34,211,238,0.28)]'
                          : 'bg-[#0a2140]/80 border-slate-800 opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[10px] font-mono-num font-bold">
                      <span className="text-amber-300">Nv.{tier}</span>
                      {claimed ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : !unlocked ? (
                        <Lock className="w-3 h-3 text-slate-500" />
                      ) : (
                        <span className="text-[9px] font-extrabold text-cyan-300">LISTO</span>
                      )}
                    </div>

                    <div className="flex items-center justify-center flex-1">
                      <PassRewardIcon reward={free} assets={assets} />
                    </div>

                    <div className="w-full text-[10px] font-bold leading-tight text-white truncate">
                      {free.label}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Row 2: PASE PREMIUM */}
            <div className="flex items-stretch gap-2.5">
              <div className="sticky left-0 z-10 w-28 h-28 shrink-0 rounded-xl bg-gradient-to-b from-pink-950 via-fuchsia-950 to-slate-950 border border-pink-400/75 p-2.5 flex flex-col items-center justify-center text-center shadow-lg">
                <span className="text-[10px] font-extrabold tracking-widest text-pink-300 uppercase">
                  Carril 2
                </span>
                <span className="font-display font-extrabold text-sm text-white mt-0.5">
                  PREMIUM
                </span>
                <span className="font-mono-num text-[10px] text-pink-200/85 mt-1 flex items-center gap-1">
                  {premiumUnlocked ? (
                    `${claimedPremiumTiers.length}/50`
                  ) : (
                    <>
                      <PinkGemIcon className="w-3.5 h-3.5" />
                      {PREMIUM_PASS_GEM_COST}
                    </>
                  )}
                </span>
              </div>

              {BATTLE_PASS_TIERS.map(({ tier, premium }) => {
                const unlocked = premiumUnlocked && passLevel >= tier;
                const claimed = claimedPremiumTiers.includes(tier);
                const canClaim = unlocked && !claimed;
                return (
                  <button
                    key={`prem-${tier}`}
                    type="button"
                    disabled={!canClaim}
                    onClick={() => onClaimPremiumTier(tier)}
                    title={`Nivel ${tier} Premium: ${premium.label}`}
                    className={`w-28 h-28 shrink-0 rounded-xl border p-2 flex flex-col items-center justify-between text-center transition-all ${
                      claimed
                        ? 'bg-emerald-950/45 border-emerald-500/55 cursor-default'
                        : canClaim
                          ? 'bg-gradient-to-b from-pink-900/55 to-fuchsia-950/75 border-pink-400 hover:border-amber-300 hover:-translate-y-0.5 cursor-pointer shadow-[0_0_14px_rgba(244,114,182,0.3)]'
                          : 'bg-[#121633]/85 border-pink-950/70 opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[10px] font-mono-num font-bold">
                      <span className="text-pink-300">Nv.{tier}</span>
                      {claimed ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : !unlocked ? (
                        <Lock className="w-3 h-3 text-pink-400/60" />
                      ) : (
                        <span className="text-[9px] font-extrabold text-amber-300">LISTO</span>
                      )}
                    </div>

                    <div className="flex items-center justify-center flex-1">
                      <PassRewardIcon reward={premium} assets={assets} />
                    </div>

                    <div className="w-full text-[10px] font-bold leading-tight text-pink-100 truncate">
                      {premium.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
          <span>Desliza horizontalmente para recorrer los 50 niveles de ambos carriles.</span>
          <span className="text-pink-300 font-semibold">
            Nivel 50 Premium: 1× Llave Maestra
          </span>
        </div>
      </div>
    </ModalShell>
    <PurchaseConfirmModal
      assets={assets}
      request={pendingPurchase}
      onCancel={() => setPendingPurchase(null)}
    />
    </>
  );
};

export interface ShopBuyPayload {
  category:
    | 'ball'
    | 'potion'
    | 'revive'
    | 'status_heal'
    | 'master_key'
    | 'tm'
    | 'berry';
  id: string;
  cost: number;
  qty?: number;
}

export interface ShopSellPayload {
  category: 'tm' | 'stone' | 'held' | 'berry' | 'revive' | 'status_heal';
  id: string;
  qty: number;
  unitGold: number;
}

export const GeneralGameModal: React.FC<{
  assets: LoadedGameAssets;
  modal: ModalId;
  initialBagTab?: 'balls' | 'boosts' | 'stones' | 'tms' | 'items' | 'essences' | 'candies';
  inventory: InventoryState;
  activeBoosts: ActiveBoostState;
  gold: number;
  gems: number;
  discoveredSpecies: Set<string>;
  shinyDiscoveredSpecies?: Set<string>;
  heroGender: CharacterGender;
  mailbox: MailMessage[];
  creatures?: CreatureInstance[];
  lastSavedAt: string | null;
  currentUsername?: string | null;
  currentUserEmail?: string | null;
  selectedServerLabel?: string;
  lang?: LanguageCode;
  onChangeLang?: (lang: LanguageCode) => void;
  soundSettings?: SoundSettings;
  onChangeSoundSettings?: (next: SoundSettings) => void;
  isSafeHub?: boolean;
  onReturnToVillage?: () => void;
  onActivateBoost: (boostId: BoostItemId) => void;
  onUseStatusHeal?: (kind: StatusHealKind, targetUid?: string) => void;
  onChangeHeroGender: (gender: CharacterGender) => void;
  onBuyShopItem: (payload: ShopBuyPayload) => void;
  onSellShopItem: (payload: ShopSellPayload) => void;
  onMarkMailRead: (mailId: string) => void;
  onClaimMailReward: (mailId: string) => void;
  onOpenCreatureFromMail: (uid: string) => void;
  onSaveNow: () => void;
  onExportBackup?: () => void;
  onImportBackup?: (file: File) => void;
  onLogoutAccount?: () => void;
  onResetSave: () => void;
  friends?: FriendEntry[];
  activeFriendId?: string | null;
  onSelectFriend?: (friendId: string) => void;
  friendsStatusNote?: { ok: boolean; text: string } | null;
  onAddFriend?: (name: string) => void;
  onRemoveFriend?: (friendId: string) => void;
  onSendFriendMessage?: (friendId: string, text: string) => void;
  knownUsernames?: string[];
  cloudTrainers?: CloudPublicTrainer[];
  cloudTrainersLoading?: boolean;
  onRefreshCloudTrainers?: () => void;
  isCloudSession?: boolean;
  worldBossState?: WorldBossEventState;
  onAdminSendGiftMail?: (payload: {
    recipient: string;
    gold: number;
    gems: number;
    message: string;
  }) => { ok: boolean; note: string } | Promise<{ ok: boolean; note: string }>;
  onAdminStartWorldBoss?: (options?: { includeNpcs?: boolean; enterZone?: boolean }) => void;
  onClose: () => void;
}> = ({
  assets,
  modal,
  initialBagTab = 'balls',
  inventory,
  activeBoosts,
  gold,
  gems,
  discoveredSpecies,
  shinyDiscoveredSpecies,
  heroGender,
  mailbox,
  creatures = [],
  lastSavedAt,
  currentUsername,
  currentUserEmail,
  selectedServerLabel = 'Beta Oficial V2.0',
  lang = 'es',
  onChangeLang,
  soundSettings = { musicVol: 45, sfxVol: 70, muted: false },
  onChangeSoundSettings,
  isSafeHub = true,
  onReturnToVillage,
  onActivateBoost,
  onUseStatusHeal,
  onChangeHeroGender,
  onBuyShopItem,
  onSellShopItem,
  onMarkMailRead,
  onClaimMailReward,
  onOpenCreatureFromMail,
  onSaveNow,
  onExportBackup,
  onImportBackup,
  onLogoutAccount,
  onResetSave,
  friends = [],
  activeFriendId = null,
  onSelectFriend,
  friendsStatusNote = null,
  onAddFriend,
  onRemoveFriend,
  onSendFriendMessage,
  knownUsernames = [],
  cloudTrainers = [],
  cloudTrainersLoading = false,
  onRefreshCloudTrainers,
  isCloudSession = false,
  worldBossState,
  onAdminSendGiftMail,
  onAdminStartWorldBoss,
  onClose,
}) => {
  const [bagTab, setBagTab] = useState<
    'balls' | 'boosts' | 'stones' | 'tms' | 'items' | 'essences' | 'candies'
  >(initialBagTab);
  const [bagOnlyOwned, setBagOnlyOwned] = useState(true);
  const [shopTab, setShopTab] = useState<'balls' | 'tms' | 'items' | 'sell'>('balls');
  const [mailFilter, setMailFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [buyQuantities, setBuyQuantities] = useState<Record<string, number>>({});
  const [sellQuantities, setSellQuantities] = useState<Record<string, number>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingShopPurchase, setPendingShopPurchase] = useState<PurchaseConfirmRequest | null>(null);
  const [friendNameInput, setFriendNameInput] = useState('');
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(activeFriendId);
  const [friendMsgInput, setFriendMsgInput] = useState('');
  const [adminGiftRecipient, setAdminGiftRecipient] = useState('');
  const [adminGiftGold, setAdminGiftGold] = useState('0');
  const [adminGiftGems, setAdminGiftGems] = useState('0');
  const [adminGiftMessage, setAdminGiftMessage] = useState(
    '¡Regalo oficial enviado por el Administrador!'
  );
  const [adminGiftStatus, setAdminGiftStatus] = useState<{ ok: boolean; note: string } | null>(null);
  const [adminGiftSending, setAdminGiftSending] = useState(false);
  const [adminBossIncludeNpcs, setAdminBossIncludeNpcs] = useState<boolean>(
    worldBossState?.includeNpcs ?? true
  );
  const backupFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (modal === 'bag') {
      setBagTab(initialBagTab);
    }
  }, [modal, initialBagTab]);

  useEffect(() => {
    if (friends.length === 0) {
      setSelectedFriendId(null);
    } else if (!selectedFriendId || !friends.some((f) => f.id === selectedFriendId)) {
      setSelectedFriendId(friends[0].id);
    }
  }, [friends, selectedFriendId]);

  useEffect(() => {
    if (modal === 'friends' && selectedFriendId) {
      onSelectFriend?.(selectedFriendId);
    }
  }, [modal, selectedFriendId, onSelectFriend]);

  useEffect(() => {
    if (modal === 'friends' && isCloudSession) {
      onRefreshCloudTrainers?.();
    }
  }, [modal, isCloudSession, onRefreshCloudTrainers]);

  const effectiveShinySet = useMemo(() => {
    const next = new Set(shinyDiscoveredSpecies ?? []);
    for (const c of creatures) {
      if (c.isShiny || c.hasRainbowGlow) {
        next.add(c.speciesSlug);
      }
    }
    return next;
  }, [shinyDiscoveredSpecies, creatures]);

  const [dexFilter, setDexFilter] = useState<'ALL' | 1 | 2 | 3 | 'SEEN' | 'SHINY'>('ALL');
  const [dexSearch, setDexSearch] = useState('');
  const [dexPage, setDexPage] = useState(1);
  const [selectedDexSlug, setSelectedDexSlug] = useState<string | null>(null);
  const [dexPreviewShiny, setDexPreviewShiny] = useState(false);

  const filteredDex = useMemo(() => {
    const q = dexSearch.trim().toLowerCase();
    return POKEMON_LIST.filter((sp) => {
      if (dexFilter === 1 && sp.gen !== 1) return false;
      if (dexFilter === 2 && sp.gen !== 2) return false;
      if (dexFilter === 3 && sp.gen !== 3) return false;
      if (dexFilter === 'SEEN' && !discoveredSpecies.has(sp.slug)) return false;
      if (dexFilter === 'SHINY' && !effectiveShinySet.has(sp.slug)) return false;
      if (q && !sp.name.toLowerCase().includes(q) && !sp.dexNum.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [dexFilter, dexSearch, discoveredSpecies, effectiveShinySet]);

  const dexPageSize = 48;
  const totalDexPages = Math.max(1, Math.ceil(filteredDex.length / dexPageSize));
  const safeDexPage = Math.min(dexPage, totalDexPages);
  const visibleDex = filteredDex.slice(
    (safeDexPage - 1) * dexPageSize,
    safeDexPage * dexPageSize
  );

  if (modal === 'bag') {
    const totalOwnedTms = Object.values(inventory.tms).reduce((a, b) => a + b, 0);
    const totalBoosts = BOOST_ORDER.reduce((acc, id) => acc + (inventory.boosts?.[id] ?? 0), 0);
    const totalCandies = ESSENCE_ELEMENTS.reduce((acc, el) => acc + (inventory.candies?.[el] ?? 0), 0);
    const displayedTms = bagOnlyOwned
      ? TM_CATALOG.filter((tm) => (inventory.tms[tm.id] ?? 0) > 0)
      : TM_CATALOG;
    const displayedBoosts = bagOnlyOwned
      ? BOOST_ORDER.filter((id) => (inventory.boosts?.[id] ?? 0) > 0)
      : BOOST_ORDER;
    const displayedStones = bagOnlyOwned
      ? EVO_STONE_ORDER.filter((id) => (inventory.stones[id] ?? 0) > 0)
      : EVO_STONE_ORDER;
    const displayedHeld = bagOnlyOwned
      ? HELD_ITEM_ORDER.filter((id) => (inventory.heldItems[id] ?? 0) > 0)
      : HELD_ITEM_ORDER;
    const displayedBerries = bagOnlyOwned
      ? BERRY_ORDER.filter((id) => (inventory.berries[id] ?? 0) > 0)
      : BERRY_ORDER;
    const displayedEssences = bagOnlyOwned
      ? ESSENCE_ELEMENTS.filter((el) => (inventory.essences[el] ?? 0) > 0)
      : ESSENCE_ELEMENTS;
    const displayedCandies = bagOnlyOwned
      ? ESSENCE_ELEMENTS.filter((el) => (inventory.candies?.[el] ?? 0) > 0)
      : ESSENCE_ELEMENTS;

    return (
      <>
      <ModalShell
        title="MOCHILA EXPANDIDA DEL ENTRENADOR"
        subtitle="Todos tus objetos se apilan en un mismo slot por tipo para evitar aglomeración"
        icon={<img src={assets.dockIconUrls.bag} alt="Mochila" className="w-full h-full object-contain drop-shadow" />}
        onClose={onClose}
        maxWidth="max-w-[1040px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-cyan-500/25">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'balls', label: 'Balls y Pociones' },
                { id: 'boosts', label: `Potenciadores (${totalBoosts})` },
                { id: 'stones', label: 'Piedras Evolutivas' },
                { id: 'tms', label: `MTs (${totalOwnedTms})` },
                { id: 'items', label: 'Objetos y Bayas' },
                { id: 'essences', label: 'Esencias (18)' },
                { id: 'candies', label: `Caramelos (${totalCandies})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setBagTab(t.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  bagTab === t.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {bagTab !== 'balls' && (
            <button
              type="button"
              onClick={() => setBagOnlyOwned((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                bagOnlyOwned
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
              }`}
            >
              {bagOnlyOwned ? 'Solo disponibles (x1+)' : 'Mostrando catálogo completo'}
            </button>
          )}
        </div>

        {bagTab === 'balls' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
            {BALL_ORDER.map((ballKey) => {
              const cfg = BALL_CONFIG[ballKey];
              return (
                <div
                  key={ballKey}
                  className={`p-3 rounded-xl bg-[#0a2140] border flex items-center justify-between gap-2 ${
                    ballKey === 'premier' ? 'border-pink-400/60' : 'border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={assets.itemUrls[ballKey]}
                      alt={cfg.label}
                      className="w-9 h-9 object-contain pixelated shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{cfg.label}</div>
                      <div className="text-[10px] text-slate-300">{cfg.rateLabel}</div>
                    </div>
                  </div>
                  <span className="font-mono-num font-bold text-amber-300 text-sm shrink-0">
                    x{inventory.balls[ballKey]}
                  </span>
                </div>
              );
            })}

            <div className="p-3 rounded-xl bg-[#0a2140] border border-sky-400/50 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={assets.itemUrls.potion}
                  alt="Poción Curativa"
                  className="w-9 h-9 object-contain pixelated shrink-0"
                />
                <div>
                  <div className="font-bold text-white">Poción Curativa</div>
                  <div className="text-[10px] text-sky-300">+40% PS</div>
                </div>
              </div>
              <span className="font-mono-num font-bold text-sky-300 text-sm">
                x{inventory.potions}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#0a2140] border border-emerald-400/55 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={assets.itemUrls.super_potion}
                  alt="Súper Poción"
                  className="w-9 h-9 object-contain shrink-0"
                />
                <div>
                  <div className="font-bold text-white">Súper Poción</div>
                  <div className="text-[10px] text-emerald-300">+80% PS</div>
                </div>
              </div>
              <span className="font-mono-num font-bold text-emerald-300 text-sm">
                x{inventory.superPotions ?? 0}
              </span>
            </div>

            {REVIVE_ORDER.map((rk) => {
              const def = REVIVE_CATALOG[rk];
              return (
                <div
                  key={rk}
                  className="p-3 rounded-xl bg-[#0a2140] border border-amber-400/45 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={assets.reviveUrls[rk]}
                      alt={def.name}
                      className="w-9 h-9 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{def.name}</div>
                      <div className="text-[10px] text-amber-300">{def.shortEffect}</div>
                    </div>
                  </div>
                  <span className="font-mono-num font-bold text-amber-300 text-sm shrink-0">
                    x{inventory.revives?.[rk] ?? 0}
                  </span>
                </div>
              );
            })}

            {STATUS_HEAL_ORDER.map((sk) => {
              const def = STATUS_HEAL_CATALOG[sk];
              const cnt = inventory.statusHeals?.[sk] ?? 0;
              return (
                <div
                  key={sk}
                  className="p-3 rounded-xl bg-[#0a2140] border border-orange-400/45 flex items-center justify-between gap-2"
                  title={def.description}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={assets.statusHealUrls[sk]}
                      alt={def.name}
                      className="w-9 h-9 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{def.name}</div>
                      <div className="text-[10px] text-cyan-300">{def.shortEffect}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-num font-bold text-amber-300 text-sm">
                      x{cnt}
                    </span>
                    {onUseStatusHeal && (
                      <button
                        type="button"
                        disabled={cnt <= 0}
                        onClick={() => onUseStatusHeal(sk)}
                        className="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-[10px] cursor-pointer disabled:cursor-not-allowed"
                      >
                        Usar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="sm:col-span-2 md:col-span-3 p-3 rounded-xl bg-[#0a2140] border border-amber-400/50 flex justify-between items-center">
              <span className="flex items-center gap-2.5 text-amber-200 font-bold">
                <img
                  src={assets.masterKeyUrl}
                  alt="Llave Maestra"
                  className="w-7 h-7 object-contain shrink-0 drop-shadow"
                />
                <span>Llave Maestra Legendaria (Desbloquea Santuarios Legendarios)</span>
              </span>
              <span className="font-mono-num font-bold text-amber-300 text-sm">
                x{inventory.masterKeys}
              </span>
            </div>
          </div>
        )}

        {bagTab === 'stones' && (
          displayedStones.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#0a2140]/70 border border-slate-700 text-center text-xs text-slate-400">
              No tienes Piedras Evolutivas todavía. Pulsa «Solo disponibles» arriba para ver las 10 piedras existentes.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {displayedStones.map((id) => {
                const st = EVO_STONES_CATALOG[id];
                const count = inventory.stones[id] ?? 0;
                return (
                  <div
                    key={id}
                    className={`p-3 rounded-xl bg-[#0a2140] border flex items-center gap-3 ${
                      count > 0 ? 'border-cyan-400/50' : 'border-slate-800 opacity-70'
                    }`}
                  >
                    <img
                      src={assets.stoneUrls[id]}
                      alt={st.name}
                      className="w-11 h-11 object-contain shrink-0 bg-slate-950/60 rounded-lg p-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-white truncate">{st.name}</span>
                        <span className="font-mono-num text-xs font-extrabold text-amber-300">
                          x{count}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 mt-0.5 line-clamp-2">{st.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {bagTab === 'tms' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-300">
              Equipa tus MTs desde la Ficha de cualquier Pokémon (5 ranuras). MTs repetidas se acumulan automáticamente en un solo slot.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {displayedTms.map((tm) => {
                const count = inventory.tms[tm.id] ?? 0;
                const rMeta = TM_RARITY_META[tm.rarity];
                return (
                  <div
                    key={tm.id}
                    className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
                      count > 0
                        ? `bg-[#0a2140] ${rMeta.borderClass}`
                        : 'bg-slate-950/55 border-slate-800 opacity-65'
                    }`}
                  >
                    <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-950/90 border border-white/15 shrink-0">
                      <img
                        src={resolveSkillIconUrl(assets, tm.id, tm.element)}
                        alt={tm.name}
                        className="w-full h-full object-cover block"
                      />
                      <img
                        src={assets.tmRarityUrls[tm.rarity]}
                        alt={tm.code}
                        className="w-4 h-4 object-contain absolute -bottom-0.5 -right-0.5 bg-slate-950 rounded-full p-0.5 border border-slate-600"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-white truncate">
                          {tm.code} · {tm.name}
                        </span>
                        <span className="font-mono-num text-xs font-extrabold text-amber-300">
                          x{count}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] mt-0.5 flex-wrap">
                        <span className={`font-bold ${ELEMENT_COLORS[tm.element].text}`}>
                          {tm.element}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className={rMeta.textClass}>{rMeta.label}</span>
                        <span className="text-slate-500">·</span>
                        <span className="text-slate-300 font-mono-num">P{tm.power}</span>
                        <span className="text-slate-500">·</span>
                        <span className="text-cyan-300 font-mono-num">Recarga {tm.cooldown}s</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {bagTab === 'items' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-display font-bold text-xs text-cyan-300 mb-2">
                OBJETOS EQUIPABLES (2 RANURAS POR POKÉMON)
              </h3>
              {displayedHeld.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#0a2140]/60 border border-slate-800 text-xs text-slate-400">
                  Sin objetos equipables aún. Consíguelos en Tienda VIP (Gemas Rosadas) o en el Pase de Temporada.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {displayedHeld.map((id) => {
                    const def = HELD_ITEMS_CATALOG[id];
                    const cnt = inventory.heldItems[id] ?? 0;
                    return (
                      <div
                        key={id}
                        className="p-3 rounded-xl bg-[#0a2140] border border-amber-400/40 flex items-center gap-3"
                      >
                        <div className="w-11 h-11 rounded-lg bg-slate-950/75 border border-white/10 flex items-center justify-center p-1 shrink-0">
                          <img
                            src={assets.heldUrls[id]}
                            alt={def.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-white truncate">{def.name}</span>
                            <span className="font-mono-num text-xs font-extrabold text-amber-300">
                              x{cnt}
                            </span>
                          </div>
                          <div className="text-[10px] font-bold text-emerald-300">{def.shortEffect}</div>
                          <p className="text-[10px] text-slate-300 mt-0.5">{def.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-display font-bold text-xs text-emerald-300 mb-2">
                BAYAS TÁCTICAS (1 RANURA POR POKÉMON)
              </h3>
              {displayedBerries.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#0a2140]/60 border border-slate-800 text-xs text-slate-400">
                  Sin bayas disponibles todavía.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {displayedBerries.map((id) => {
                    const b = BERRIES_CATALOG[id];
                    const cnt = inventory.berries[id] ?? 0;
                    return (
                      <div
                        key={id}
                        className="p-3 rounded-xl bg-[#0a2140] border border-emerald-400/40 flex items-center gap-3"
                      >
                        <div className="w-11 h-11 rounded-lg bg-slate-950/75 border border-white/10 flex items-center justify-center p-1 shrink-0">
                          <img
                            src={assets.berryUrls[id]}
                            alt={b.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-white truncate">{b.name}</span>
                            <span className="font-mono-num text-xs font-extrabold text-amber-300">
                              x{cnt}
                            </span>
                          </div>
                          <div className="text-[10px] font-bold text-emerald-300">{b.shortEffect}</div>
                          <p className="text-[10px] text-slate-300 mt-0.5">{b.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {inventory.materials.length > 0 && (
              <div>
                <h3 className="font-display font-bold text-xs text-amber-300 mb-2">
                  MATERIALES DE EXPLORACIÓN (APILADOS POR TIPO)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {inventory.materials.map((mat) => {
                    const matIcon = assets.materialUrls?.[mat.id as ProfessionMaterialId];
                    return (
                      <div
                        key={mat.id}
                        className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/30 flex items-center gap-2.5"
                      >
                        {matIcon && (
                          <div className="w-10 h-10 rounded-lg bg-slate-950/80 border border-white/15 flex items-center justify-center p-1 shrink-0">
                            <img src={matIcon} alt={mat.name} className="w-full h-full object-contain" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-white truncate">{mat.name}</span>
                            <span className="font-mono-num text-xs font-extrabold text-amber-300 shrink-0">
                              x{mat.count}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-300 mt-0.5 line-clamp-2">{mat.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {bagTab === 'boosts' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-300">
              Activa o extiende tus Bonos de EXP Pokémon, EXP de Entrenador, Captura o Aparición Shiny. Los potenciadores del mismo tipo y duración se acumulan en un único slot.
            </p>
            {displayedBoosts.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#0a2140]/70 border border-slate-700 text-center text-xs text-slate-400">
                No tienes potenciadores guardados en la mochila ahora mismo. Consíguelos en Tienda VIP, Pase de Temporada o VIP, o pulsa «Solo disponibles» arriba para ver todo el catálogo.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {displayedBoosts.map((id) => {
                  const def = BOOST_CATALOG[id];
                  const cnt = inventory.boosts?.[id] ?? 0;
                  const activeSlot = activeBoosts[def.kind];
                  const nowSnap = Date.now();
                  const isRunningKind = Boolean(activeSlot && activeSlot.expiresAt > nowSnap);
                  const minsLeft = isRunningKind
                    ? Math.max(1, Math.ceil((activeSlot!.expiresAt - nowSnap) / 60000))
                    : 0;
                  return (
                    <div
                      key={id}
                      className={`p-3 rounded-xl bg-[#0a2140] border flex flex-col justify-between gap-2.5 ${
                        cnt > 0 ? def.accentClass : 'border-slate-800 opacity-75'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="w-11 h-11 rounded-xl bg-slate-950/75 border border-white/15 flex items-center justify-center p-1.5 shrink-0 relative">
                          <img
                            src={assets.boostUrls[def.kind]}
                            alt={def.name}
                            className="w-full h-full object-contain"
                          />
                          <span className="font-mono-num absolute bottom-0.5 right-0.5 bg-slate-950/95 border border-amber-400/70 rounded px-1 text-[8px] font-extrabold text-amber-300 leading-tight">
                            {def.tierBadge}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-white truncate">{def.name}</span>
                            <span className="font-mono-num text-xs font-extrabold text-amber-300 shrink-0">
                              x{cnt}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                            {def.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                        <span className="text-[10px] font-semibold text-cyan-300">
                          {isRunningKind ? `Activo (~${minsLeft}m rest.)` : 'Inactivo'}
                        </span>
                        <button
                          type="button"
                          disabled={cnt <= 0}
                          onClick={() => onActivateBoost(id)}
                          className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-[11px] cursor-pointer disabled:cursor-not-allowed transition-colors"
                        >
                          {isRunningKind ? 'Extender' : 'Activar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {bagTab === 'essences' && (
          displayedEssences.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#0a2140]/70 border border-slate-700 text-center text-xs text-slate-400">
              Sin esencias disponibles ahora mismo. Caza Pokémon salvajes para obtenerlas.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {displayedEssences.map((el) => {
                const cnt = inventory.essences[el] ?? 0;
                return (
                  <div
                    key={el}
                    className="p-2.5 rounded-xl bg-[#0a2140] border border-cyan-500/30 flex flex-col items-center text-center gap-1.5"
                  >
                    <img
                      src={assets.skillIconUrls[el]}
                      alt={el}
                      className="w-9 h-9 object-contain bg-slate-950/70 rounded-lg p-1"
                    />
                    <div className={`text-[10px] font-bold ${ELEMENT_COLORS[el].text}`}>{el}</div>
                    <span className="font-mono-num text-xs font-extrabold text-amber-300">x{cnt}</span>
                  </div>
                );
              })}
            </div>
          )
        )}

        {bagTab === 'candies' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-300">
              Caramelos por tipo (exclusivos de botín en caza, sin venta en tienda). Úsalos en la Ficha de un Pokémon de su mismo tipo para ganar +1 punto por caramelo en hasta 3 stats aleatorios (máximo 50 puntos en total).
            </p>
            {displayedCandies.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#0a2140]/70 border border-slate-700 text-center text-xs text-slate-400">
                Sin caramelos disponibles ahora mismo. Caza Pokémon salvajes para conseguirlos.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {displayedCandies.map((el) => {
                  const cnt = inventory.candies?.[el] ?? 0;
                  return (
                    <div
                      key={el}
                      className={`p-2.5 rounded-xl bg-[#0a2140] border flex flex-col items-center text-center gap-1.5 ${
                        cnt > 0 ? 'border-fuchsia-400/55' : 'border-cyan-500/25 opacity-80'
                      }`}
                    >
                      <img
                        src={assets.candyUrls[el]}
                        alt={`Caramelo ${el}`}
                        className="w-10 h-10 object-contain bg-slate-950/70 rounded-lg p-1"
                      />
                      <div className={`text-[10px] font-bold ${ELEMENT_COLORS[el].text}`}>
                        Caramelo {el}
                      </div>
                      <span className="font-mono-num text-xs font-extrabold text-amber-300">
                        x{cnt}
                      </span>
                      <div className="text-[9px] text-slate-400 leading-tight">
                        +1 pt aleatorio (máx. 3 stats)
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </ModalShell>
      <PurchaseConfirmModal
        assets={assets}
        request={pendingShopPurchase}
        onCancel={() => setPendingShopPurchase(null)}
      />
      </>
    );
  }

  if (modal === 'shop') {
    const getBuyQty = (key: string) => Math.max(1, Math.min(999, buyQuantities[key] ?? 1));
    const setBuyQty = (key: string, nextVal: number) =>
      setBuyQuantities((prev) => ({
        ...prev,
        [key]: Math.max(1, Math.min(999, Number.isFinite(nextVal) ? Math.floor(nextVal) : 1)),
      }));

    const renderBuyFooter = (
      itemKey: string,
      category: ShopBuyPayload['category'],
      id: string,
      unitCost: number,
      meta: {
        name: string;
        desc: string;
        iconUrl: string;
        owned: number;
        categoryLabel: string;
        effects?: string[];
      }
    ) => {
      const qty = getBuyQty(itemKey);
      const totalCost = unitCost * qty;
      return (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setBuyQty(itemKey, qty - 1)}
              className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-extrabold text-white cursor-pointer"
            >
              -
            </button>
            <input
              type="number"
              min={1}
              max={999}
              value={qty}
              onChange={(e) => setBuyQty(itemKey, Number(e.target.value) || 1)}
              className="w-12 h-7 text-center rounded-lg bg-slate-950 border border-cyan-500/35 text-xs font-mono-num font-bold text-white"
            />
            <button
              type="button"
              onClick={() => setBuyQty(itemKey, qty + 1)}
              className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-extrabold text-white cursor-pointer"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={!isSafeHub || gold < totalCost}
            onClick={() =>
              setPendingShopPurchase({
                title: 'CONFIRMAR COMPRA · TIENDA',
                categoryLabel: meta.categoryLabel,
                itemName: meta.name,
                description: meta.desc,
                effects: meta.effects,
                iconUrl: meta.iconUrl,
                currency: 'gold',
                unitCost,
                currentBalance: gold,
                ownedCount: meta.owned,
                allowQuantity: true,
                initialQty: qty,
                maxQty: 999,
                onConfirm: (confirmedQty) =>
                  onBuyShopItem({
                    category,
                    id,
                    cost: unitCost * confirmedQty,
                    qty: confirmedQty,
                  }),
              })
            }
            className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
            <span className="font-mono-num">{totalCost.toLocaleString('es-ES')}</span>
          </button>
        </div>
      );
    };

    const ballShopItems = BALL_ORDER.map((k) => ({
      key: k,
      name: BALL_CONFIG[k].label,
      rateLabel: BALL_CONFIG[k].rateLabel,
      cost: BALL_CONFIG[k].cost,
      desc: BALL_CONFIG[k].desc,
      owned: inventory.balls[k] ?? 0,
      iconUrl: assets.itemUrls[k],
    }));

    return (
      <>
      <ModalShell
        title={tr(lang, 'TIENDA POKÉMON DE VILLA BRISA')}
        subtitle={`Saldo disponible: ${gold.toLocaleString('es-ES')} Oro · ${gems} Gemas Rosadas`}
        icon={<img src={assets.dockIconUrls.shop} alt="Tienda" className="w-full h-full object-contain drop-shadow" />}
        onClose={onClose}
        maxWidth="max-w-[1040px]"
      >
        {!isSafeHub && (
          <div className="mb-3.5 p-3.5 rounded-xl bg-gradient-to-r from-amber-950/75 via-[#181632] to-rose-950/60 border border-amber-400/65 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/70 flex items-center justify-center shrink-0">
                <Store className="w-4 h-4 text-amber-300" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-amber-200">
                  {tr(lang, 'Compras deshabilitadas en zona de caza')}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  {tr(lang, 'Debes regresar al Centro de Villa Brisa para comprar en la tienda del Centro Pokémon.')}
                </div>
              </div>
            </div>
            {onReturnToVillage && (
              <button
                type="button"
                onClick={() => {
                  onReturnToVillage();
                  onClose();
                }}
                className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{tr(lang, 'Volver a Villa Brisa')}</span>
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3 pb-3 border-b border-cyan-500/25">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'balls', label: 'Balls y Pociones' },
                { id: 'tms', label: 'MTs (Norm.–Épica)' },
                { id: 'items', label: 'Bayas Tácticas' },
                { id: 'sell', label: 'Vender (Canjear Oro)' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setShopTab(t.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  shopTab === t.id
                    ? t.id === 'sell'
                      ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                      : 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/90 border border-amber-400/45 flex items-center gap-1.5 text-xs font-mono-num font-bold text-amber-200">
              <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
              <span>{gold.toLocaleString('es-ES')} Oro</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/90 border border-pink-400/45 flex items-center gap-1.5 text-xs font-mono-num font-bold text-pink-200">
              <PinkGemIcon className="w-4 h-4" />
              <span>{gems.toLocaleString('es-ES')}</span>
            </div>
          </div>
        </div>

        {shopTab === 'balls' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/70 via-[#0a2140] to-[#0a2140] border border-amber-400/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400 p-1.5 flex items-center justify-center shrink-0">
                  <img
                    src={assets.masterKeyUrl}
                    alt="Llave Maestra"
                    className="w-full h-full object-contain drop-shadow"
                  />
                </div>
                <div>
                  <div className="font-bold text-sm text-amber-200">Llave Maestra Legendaria</div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Requisito para desbloquear Santuarios Legendarios y cazar Pokémon Legendarios.
                  </div>
                </div>
              </div>
              {inventory.masterKeys > 0 ? (
                <span className="px-3.5 py-2 rounded-lg bg-emerald-800/70 border border-emerald-400 text-emerald-100 font-bold text-xs flex items-center gap-1.5 shrink-0">
                  <Check className="w-4 h-4" />
                  <span>Desbloqueada</span>
                </span>
              ) : (
                <button
                  disabled={!isSafeHub || gold < 25000}
                  onClick={() =>
                    setPendingShopPurchase({
                      title: 'CONFIRMAR COMPRA · LLAVE MAESTRA',
                      categoryLabel: 'OBJETO LEGENDARIO',
                      itemName: 'Llave Maestra Legendaria',
                      description:
                        'Requisito permanente para entrar a Santuarios Legendarios y capturar Pokémon Legendarios.',
                      effects: [
                        'Desbloquea el acceso a las zonas de Santuario Legendario.',
                        'Objeto único permanente por cuenta.',
                      ],
                      iconUrl: assets.masterKeyUrl,
                      currency: 'gold',
                      unitCost: 25000,
                      currentBalance: gold,
                      ownedCount: inventory.masterKeys,
                      allowQuantity: false,
                      onConfirm: () =>
                        onBuyShopItem({ category: 'master_key', id: 'master_key', cost: 25000, qty: 1 }),
                    })
                  }
                  className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shrink-0"
                >
                  <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
                  <span className="font-mono-num">25.000</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ballShopItems.map((it) => (
                <div
                  key={it.key}
                  className={`p-3.5 rounded-xl bg-[#0a2140] border flex flex-col justify-between gap-2.5 ${
                    it.key === 'premier' ? 'border-pink-400/60' : 'border-cyan-500/35'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={it.iconUrl}
                      alt={it.name}
                      className="w-11 h-11 object-contain pixelated shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm text-white truncate">{it.name}</span>
                        <span className="text-[10px] font-extrabold text-amber-300 shrink-0">
                          ({it.rateLabel})
                        </span>
                        <span className="font-mono-num text-[10px] font-bold text-cyan-300 ml-auto">
                          x{it.owned} · {it.cost.toLocaleString('es-ES')} c/u
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{it.desc}</div>
                    </div>
                  </div>
                  {renderBuyFooter(`ball:${it.key}`, 'ball', it.key, it.cost, {
                    name: it.name,
                    desc: it.desc,
                    iconUrl: it.iconUrl,
                    owned: it.owned,
                    categoryLabel: 'TIENDA DE POKÉ BALLS',
                    effects: [`Efectividad de captura: ${it.rateLabel}`],
                  })}
                </div>
              ))}

              {POTION_ORDER.map((pk) => {
                const pDef = POTION_CATALOG[pk];
                const owned =
                  pk === 'super_potion' ? inventory.superPotions ?? 0 : inventory.potions;
                return (
                  <div
                    key={pk}
                    className={`p-3.5 rounded-xl bg-[#0a2140] border flex flex-col justify-between gap-2.5 ${
                      pk === 'super_potion' ? 'border-emerald-400/55' : 'border-sky-400/45'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={assets.itemUrls[pk]}
                        alt={pDef.name}
                        className="w-11 h-11 object-contain shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-sm text-white truncate">{pDef.name}</span>
                          <span className="text-[10px] font-extrabold text-emerald-300 shrink-0">
                            ({pDef.shortEffect})
                          </span>
                          <span className="font-mono-num text-[10px] font-bold text-cyan-300 ml-auto">
                            x{owned} · {pDef.cost} c/u
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{pDef.description}</div>
                      </div>
                    </div>
                    {renderBuyFooter(`potion:${pk}`, 'potion', pk, pDef.cost, {
                      name: pDef.name,
                      desc: pDef.description,
                      iconUrl: assets.itemUrls[pk],
                      owned,
                      categoryLabel: 'POCIONES DE CURACIÓN',
                      effects: [pDef.shortEffect],
                    })}
                  </div>
                );
              })}

              {REVIVE_ORDER.map((rk) => {
                const def = REVIVE_CATALOG[rk];
                const owned = inventory.revives?.[rk] ?? 0;
                return (
                  <div
                    key={rk}
                    className="p-3.5 rounded-xl bg-[#0a2140] border border-amber-400/50 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={assets.reviveUrls[rk]}
                        alt={def.name}
                        className="w-11 h-11 object-contain shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-white truncate">{def.name}</span>
                          <span className="font-mono-num text-[10px] font-bold text-cyan-300 ml-auto shrink-0">
                            x{owned} · {def.cost.toLocaleString('es-ES')} c/u
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{def.description}</div>
                      </div>
                    </div>
                    {renderBuyFooter(`revive:${rk}`, 'revive', rk, def.cost, {
                      name: def.name,
                      desc: def.description,
                      iconUrl: assets.reviveUrls[rk],
                      owned,
                      categoryLabel: 'REVIVIRES',
                      effects: [def.shortEffect],
                    })}
                  </div>
                );
              })}

              {STATUS_HEAL_ORDER.map((sk) => {
                const def = STATUS_HEAL_CATALOG[sk];
                const owned = inventory.statusHeals?.[sk] ?? 0;
                return (
                  <div
                    key={sk}
                    className={`p-3.5 rounded-xl bg-[#0a2140] border flex flex-col justify-between gap-2.5 ${
                      sk === 'burn_heal' ? 'border-orange-400/50' : 'border-purple-400/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={assets.statusHealUrls[sk]}
                        alt={def.name}
                        className="w-11 h-11 object-contain shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-white truncate">{def.name}</span>
                          <span className="font-mono-num text-[10px] font-bold text-cyan-300 ml-auto shrink-0">
                            x{owned} · {def.cost.toLocaleString('es-ES')} c/u
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{def.description}</div>
                      </div>
                    </div>
                    {renderBuyFooter(`status_heal:${sk}`, 'status_heal', sk, def.cost, {
                      name: def.name,
                      desc: def.description,
                      iconUrl: assets.statusHealUrls[sk],
                      owned,
                      categoryLabel: 'CURAS DE ESTADO',
                      effects: [def.shortEffect],
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {shopTab === 'tms' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-[#0a2140]/85 border border-cyan-500/35 text-[11px] text-slate-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                La Tienda Oficial ofrece <strong className="text-cyan-300">MTs Normales, Raras y Épicas base</strong>. Las <strong className="text-emerald-300">MTs de Hoenn (MT69–MT78)</strong>, <strong className="text-amber-300">MTs Legendarias</strong> y <strong className="text-emerald-300">Piedras Evolutivas</strong> solo caen en caza y Arena PvP.
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {TM_CATALOG.filter((tm) => !tm.hoennExclusive && tm.rarity !== 'LEGENDARIO').map((tm) => {
                const owned = inventory.tms[tm.id] ?? 0;
                const rMeta = TM_RARITY_META[tm.rarity];
                return (
                  <div
                    key={tm.id}
                    className={`p-3.5 rounded-xl bg-[#0a2140] border flex flex-col justify-between gap-2.5 ${rMeta.borderClass}`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-950/85 border border-white/15 shrink-0">
                        <img
                          src={resolveSkillIconUrl(assets, tm.id, tm.element)}
                          alt={tm.name}
                          className="w-full h-full object-cover block"
                        />
                        <img
                          src={assets.tmRarityUrls[tm.rarity]}
                          alt={tm.code}
                          className="w-4 h-4 object-contain absolute -bottom-0.5 -right-0.5 bg-slate-950 rounded-full p-0.5 border border-slate-600"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-white truncate">
                            {tm.code} · {tm.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] mt-0.5 flex-wrap">
                          <span className={`font-bold ${ELEMENT_COLORS[tm.element].text}`}>
                            {tm.element}
                          </span>
                          <span className="text-slate-500">·</span>
                          <span className={rMeta.textClass}>{rMeta.label}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-cyan-300 font-mono-num">Recarga {tm.cooldown}s</span>
                          <span className="text-slate-500">·</span>
                          <span className="font-mono-num text-amber-300">x{owned}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-300 line-clamp-2">{tm.description}</p>
                    {renderBuyFooter(`tm:${tm.id}`, 'tm', tm.id, tm.cost, {
                      name: `${tm.code} · ${tm.name}`,
                      desc: tm.description,
                      iconUrl: resolveSkillIconUrl(assets, tm.id, tm.element),
                      owned,
                      categoryLabel: `MÁQUINA TÉCNICA · ${rMeta.label.toUpperCase()}`,
                      effects: [
                        `Tipo ${tm.element} · Potencia ${tm.power} · Recarga ${tm.cooldown}s`,
                      ],
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {shopTab === 'items' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-gradient-to-r from-pink-950/60 via-[#0a2140] to-amber-950/45 border border-pink-400/50 text-[11px] text-slate-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                El <strong className="text-amber-300">Equipamiento Pokémon</strong> y los <strong className="text-pink-300">Potenciadores (Boosts)</strong> se adquieren exclusivamente en <strong className="text-white">Tienda VIP</strong> con Gemas Rosadas o en el Pase.
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BERRY_ORDER.map((id) => {
                const b = BERRIES_CATALOG[id];
                const owned = inventory.berries[id] ?? 0;
                return (
                  <div
                    key={id}
                    className="p-3.5 rounded-xl bg-[#0a2140] border border-emerald-400/45 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-slate-950/75 border border-white/10 flex items-center justify-center p-1 shrink-0">
                        <img
                          src={assets.berryUrls[id]}
                          alt={b.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-white truncate">
                            {b.name}{' '}
                            <span className="text-emerald-300">({b.shortEffect})</span>
                          </span>
                          <span className="font-mono-num text-[10px] text-cyan-300 shrink-0">
                            x{owned} · {b.cost.toLocaleString('es-ES')} c/u
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5">{b.description}</div>
                      </div>
                    </div>
                    {renderBuyFooter(`berry:${id}`, 'berry', id, b.cost, {
                      name: b.name,
                      desc: b.description,
                      iconUrl: assets.berryUrls[id],
                      owned,
                      categoryLabel: 'BAYAS TÁCTICAS',
                      effects: [b.shortEffect],
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {shopTab === 'sell' && (() => {
          type SellRow = {
            key: string;
            category: ShopSellPayload['category'];
            id: string;
            title: string;
            subtitle: string;
            owned: number;
            unitGold: number;
            iconUrl: string;
            badgeUrl?: string;
            borderClass: string;
          };
          const rows: SellRow[] = [
            ...TM_CATALOG.filter((tm) => (inventory.tms[tm.id] ?? 0) > 0).map((tm) => ({
              key: `tm:${tm.id}`,
              category: 'tm' as const,
              id: tm.id,
              title: `${tm.code} · ${tm.name}`,
              subtitle: `${tm.element} · ${TM_RARITY_META[tm.rarity].label}`,
              owned: inventory.tms[tm.id] ?? 0,
              unitGold: Math.max(200, Math.round(tm.cost * 0.45)),
              iconUrl: resolveSkillIconUrl(assets, tm.id, tm.element),
              badgeUrl: assets.tmRarityUrls[tm.rarity],
              borderClass: TM_RARITY_META[tm.rarity].borderClass,
            })),
            ...EVO_STONE_ORDER.filter((id) => (inventory.stones[id] ?? 0) > 0).map((id) => {
              const st = EVO_STONES_CATALOG[id];
              return {
                key: `stone:${id}`,
                category: 'stone' as const,
                id,
                title: st.name,
                subtitle: 'Piedra Evolutiva',
                owned: inventory.stones[id] ?? 0,
                unitGold: Math.max(150, Math.round(st.cost * 0.5)),
                iconUrl: assets.stoneUrls[id],
                borderClass: 'border-cyan-500/40',
              };
            }),
            ...HELD_ITEM_ORDER.filter((id) => (inventory.heldItems[id] ?? 0) > 0).map((id) => {
              const def = HELD_ITEMS_CATALOG[id];
              return {
                key: `held:${id}`,
                category: 'held' as const,
                id,
                title: def.name,
                subtitle: def.shortEffect,
                owned: inventory.heldItems[id] ?? 0,
                unitGold: Math.max(150, Math.round(def.cost * 0.5)),
                iconUrl: assets.heldUrls[id],
                borderClass: 'border-amber-400/45',
              };
            }),
            ...BERRY_ORDER.filter((id) => (inventory.berries[id] ?? 0) > 0).map((id) => {
              const b = BERRIES_CATALOG[id];
              return {
                key: `berry:${id}`,
                category: 'berry' as const,
                id,
                title: b.name,
                subtitle: b.shortEffect,
                owned: inventory.berries[id] ?? 0,
                unitGold: Math.max(100, Math.round(b.cost * 0.5)),
                iconUrl: assets.berryUrls[id],
                borderClass: 'border-emerald-400/45',
              };
            }),
            ...REVIVE_ORDER.filter((rk) => (inventory.revives?.[rk] ?? 0) > 0).map((rk) => {
              const rv = REVIVE_CATALOG[rk];
              return {
                key: `revive:${rk}`,
                category: 'revive' as const,
                id: rk,
                title: rv.name,
                subtitle: rv.shortEffect,
                owned: inventory.revives?.[rk] ?? 0,
                unitGold: Math.max(300, Math.round(rv.cost * 0.5)),
                iconUrl: assets.reviveUrls[rk],
                borderClass: 'border-amber-400/45',
              };
            }),
            ...STATUS_HEAL_ORDER.filter((sk) => (inventory.statusHeals?.[sk] ?? 0) > 0).map((sk) => {
              const sh = STATUS_HEAL_CATALOG[sk];
              return {
                key: `status_heal:${sk}`,
                category: 'status_heal' as const,
                id: sk,
                title: sh.name,
                subtitle: sh.shortEffect,
                owned: inventory.statusHeals?.[sk] ?? 0,
                unitGold: Math.max(150, Math.round(sh.cost * 0.5)),
                iconUrl: assets.statusHealUrls[sk],
                borderClass: sk === 'burn_heal' ? 'border-orange-400/45' : 'border-purple-400/45',
              };
            }),
          ];

          const getQty = (key: string, maxOwned: number) =>
            Math.max(1, Math.min(maxOwned, sellQuantities[key] ?? 1));
          const setQty = (key: string, nextVal: number, maxOwned: number) =>
            setSellQuantities((prev) => ({
              ...prev,
              [key]: Math.max(1, Math.min(maxOwned, nextVal)),
            }));

          return rows.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#0a2140] border border-cyan-500/25 text-center text-xs text-slate-300">
              No tienes MTs, Piedras, Objetos ni Bayas en la mochila para vender en este momento.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {rows.map((row) => {
                const qty = getQty(row.key, row.owned);
                const totalGold = qty * row.unitGold;
                return (
                  <div
                    key={row.key}
                    className={`p-3.5 rounded-xl bg-[#0a2140] border flex flex-col justify-between gap-3 ${row.borderClass}`}
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-11 h-11 rounded-lg bg-slate-950/75 border border-white/10 flex items-center justify-center p-1 shrink-0">
                          <img
                            src={row.iconUrl}
                            alt={row.title}
                            className="w-full h-full object-contain"
                          />
                          {row.badgeUrl && (
                            <img
                              src={row.badgeUrl}
                              alt=""
                              className="w-4 h-4 object-contain absolute -bottom-1 -right-1 bg-slate-950 rounded-full p-0.5 border border-slate-600"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{row.title}</div>
                          <div className="text-[10px] text-slate-300 truncate">{row.subtitle}</div>
                          <div className="text-[10px] text-cyan-300 font-mono-num">
                            Acumulados: x{row.owned} · {row.unitGold.toLocaleString('es-ES')} Oro c/u
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setQty(row.key, qty - 1, row.owned)}
                          className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-extrabold text-white cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={row.owned}
                          value={qty}
                          onChange={(e) =>
                            setQty(row.key, Number(e.target.value) || 1, row.owned)
                          }
                          className="w-12 h-7 text-center rounded-lg bg-slate-950 border border-cyan-500/35 text-xs font-mono-num font-bold text-white"
                        />
                        <button
                          type="button"
                          onClick={() => setQty(row.key, qty + 1, row.owned)}
                          className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-extrabold text-white cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => setQty(row.key, row.owned, row.owned)}
                          className="px-2 h-7 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-[10px] font-bold text-amber-300 cursor-pointer"
                        >
                          Máx
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onSellShopItem({
                            category: row.category,
                            id: row.id,
                            qty,
                            unitGold: row.unitGold,
                          });
                          setQty(row.key, 1, Math.max(1, row.owned - qty));
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
                        <span>+{totalGold.toLocaleString('es-ES')} Oro</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </ModalShell>
      <PurchaseConfirmModal
        assets={assets}
        request={pendingShopPurchase}
        onCancel={() => setPendingShopPurchase(null)}
      />
      </>
    );
  }

  if (modal === 'bestiary') {
    const selectedSp = selectedDexSlug ? POKEMON_BY_SLUG[selectedDexSlug] ?? null : null;
    const selectedZone = selectedSp
      ? HUNT_ZONES.find((z) => z.id === selectedSp.huntZoneId)
      : null;
    const selectedMatchups = selectedSp ? getDefensiveMatchups(selectedSp.elements) : null;
    const zeroStats100 = selectedSp
      ? computePokemonStats(
          selectedSp.baseStats,
          { ps: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, vel: 0 },
          { ps: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, vel: 0 },
          100,
          '',
          ''
        )
      : null;
    const maxStats100 = selectedSp
      ? computePokemonStats(
          selectedSp.baseStats,
          { ps: 31, atk: 31, def: 31, spAtk: 31, spDef: 31, vel: 31 },
          { ps: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, vel: 0 },
          100,
          '',
          ''
        )
      : null;

    const colBonuses = computeCollectionBonuses(discoveredSpecies, effectiveShinySet);

    return (
      <ModalShell
        title="POKÉDEX VERIFICADA · KANTO, JOHTO & HOENN (#001–#386)"
        subtitle={`Registrados: ${discoveredSpecies.size} / ${POKEMON_LIST.length} · Shiny Dex: ${colBonuses.shinyCount} · Bonos Permanentes`}
        icon={<img src={assets.dockIconUrls.pokemon} alt="Pokédex" className="w-full h-full object-contain drop-shadow" />}
        onClose={onClose}
        maxWidth="max-w-[1100px]"
      >
        <div className="mb-3.5 p-3 rounded-xl bg-gradient-to-r from-[#0a2140] via-[#0d284d] to-[#0a2140] border border-amber-400/40 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 border border-cyan-500/35 text-cyan-200 font-bold">
              Kanto: <span className="font-mono-num text-white">{colBonuses.kantoCount}/151</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 border border-emerald-500/35 text-emerald-200 font-bold">
              Johto: <span className="font-mono-num text-white">{colBonuses.johtoCount}/100</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 border border-sky-500/35 text-sky-200 font-bold">
              Hoenn: <span className="font-mono-num text-white">{colBonuses.hoennCount}/135</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 border border-fuchsia-500/45 text-fuchsia-200 font-bold">
              ✨ Shiny Dex: <span className="font-mono-num text-amber-300">{colBonuses.shinyCount}</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono-num font-extrabold">
            <span className="text-slate-300 mr-0.5 font-sans font-bold">Bonos Colección:</span>
            <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-400/40 text-cyan-200">
              +{colBonuses.expBonusPct}% EXP
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-400/40 text-amber-200">
              +{colBonuses.goldBonusPct}% Oro
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-400/40 text-rose-200">
              +{colBonuses.damageBonusPct}% Daño
            </span>
            <span className="px-2 py-0.5 rounded bg-fuchsia-950 border border-fuchsia-400/40 text-fuchsia-200">
              +{colBonuses.shinyRateBonusPct}% Shiny
            </span>
          </div>
        </div>
        {selectedSp && zeroStats100 && maxStats100 && selectedMatchups && (() => {
          const isRegistered = discoveredSpecies.has(selectedSp.slug);
          const isShinyRegistered = effectiveShinySet.has(selectedSp.slug);
          const ownedInstances = creatures.filter((c) => c.speciesSlug === selectedSp.slug);
          const bestOwned = ownedInstances.reduce<CreatureInstance | null>((best, cur) => {
            if (!best) return cur;
            if (cur.level !== best.level) return cur.level > best.level ? cur : best;
            return cur.geneticsPct > best.geneticsPct ? cur : best;
          }, null);
          const preEvos = Object.entries(EVOLUTION_CHAINS)
            .filter(([, rules]) => rules.some((r) => r.targetSlug === selectedSp.slug))
            .map(([sourceSlug, rules]) => {
              const matchedRule = rules.find((r) => r.targetSlug === selectedSp.slug)!;
              return { sourceSlug, rule: matchedRule };
            });
          const nextEvos = getEvolutionsForSpecies(selectedSp.slug);

          return (
            <div className="mb-4 p-4 rounded-2xl bg-gradient-to-br from-[#0a2140] via-[#091c37] to-[#08172d] border border-cyan-400/60 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/25 pb-3 mb-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-20 h-20 rounded-xl bg-slate-950/85 border border-cyan-500/40 flex items-center justify-center relative shrink-0 overflow-hidden">
                    <img
                      src={getPokemonAnimUrl(selectedSp.slug, dexPreviewShiny)}
                      alt={selectedSp.name}
                      className="w-16 h-16 object-contain pixelated"
                    />
                    {isShinyRegistered && (
                      <span
                        title="Desbloqueado en Shiny Dex"
                        className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400/20 border border-amber-300/70 flex items-center justify-center"
                      >
                        <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono-num text-xs font-bold text-cyan-300">
                        {selectedSp.dexNum}
                      </span>
                      <span className="font-display font-extrabold text-lg text-white">
                        {selectedSp.name}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-950/80 border border-cyan-500/35 text-[10px] font-bold text-cyan-200">
                        {selectedSp.gen === 1
                          ? 'Kanto · Gen 1'
                          : selectedSp.gen === 2
                            ? 'Johto · Gen 2'
                            : 'Hoenn · Gen 3'}
                      </span>
                      {selectedSp.isLegendary && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-[10px] font-bold text-amber-300">
                          LEGENDARIO
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          isRegistered
                            ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                            : 'bg-slate-900/90 border-slate-700 text-slate-400'
                        }`}
                      >
                        {isRegistered ? '✓ Registrado' : 'Sin capturar'}
                      </span>
                      {isShinyRegistered && (
                        <span className="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/60 text-[10px] font-bold text-fuchsia-200">
                          ✨ Shiny Dex
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      {selectedSp.elements.map((el) => (
                        <span
                          key={el}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${ELEMENT_COLORS[el].bg}`}
                        >
                          {el}
                        </span>
                      ))}
                      <span className="text-[11px] text-slate-300 ml-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-cyan-400" />
                        <span>
                          Hábitat:{' '}
                          <strong className="text-white">
                            {selectedZone?.name ?? selectedSp.huntZoneId}
                          </strong>{' '}
                          (Nv.{selectedSp.huntLevel})
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDexPreviewShiny((v) => !v)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      dexPreviewShiny
                        ? 'bg-amber-500 text-slate-950 border-amber-300'
                        : 'bg-slate-900 text-amber-300 border-amber-500/50 hover:bg-slate-800'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{dexPreviewShiny ? 'Viendo Shiny' : 'Ver Shiny'}</span>
                  </button>
                  <button
                    onClick={() => setSelectedDexSlug(null)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cerrar ficha
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                {/* Columna Izquierda: Stats Base + Efectividad Defensiva completa */}
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-cyan-500/25">
                    <div className="flex items-center justify-between mb-2.5 gap-2">
                      <span className="text-sm font-bold text-cyan-300">
                        STATS BASE OFICIALES (BST {selectedSp.bst})
                      </span>
                      <span className="text-xs font-semibold text-slate-200">
                        Nv.100 (0 vs 31 IV)
                      </span>
                    </div>
                    <div className="space-y-2">
                      {(
                        [
                          { label: 'PS', base: selectedSp.baseStats.ps, min: zeroStats100.ps, max: maxStats100.ps, bar: 'bg-emerald-400' },
                          { label: 'ATQ', base: selectedSp.baseStats.atk, min: zeroStats100.atk, max: maxStats100.atk, bar: 'bg-orange-400' },
                          { label: 'DEF', base: selectedSp.baseStats.def, min: zeroStats100.def, max: maxStats100.def, bar: 'bg-amber-400' },
                          { label: 'AT.ESP', base: selectedSp.baseStats.spAtk, min: zeroStats100.spAtk, max: maxStats100.spAtk, bar: 'bg-sky-400' },
                          { label: 'DEF.ESP', base: selectedSp.baseStats.spDef, min: zeroStats100.spDef, max: maxStats100.spDef, bar: 'bg-cyan-400' },
                          { label: 'VEL', base: selectedSp.baseStats.vel, min: zeroStats100.vel, max: maxStats100.vel, bar: 'bg-pink-400' },
                        ] as const
                      ).map((row) => (
                        <div key={row.label} className="flex items-center gap-2 text-[13px]">
                          <span className="w-18 font-semibold text-slate-200 text-xs">{row.label}</span>
                          <span className="font-mono-num w-9 font-extrabold text-white text-right">
                            {row.base}
                          </span>
                          <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${row.bar}`}
                              style={{ width: `${Math.min(100, (row.base / 180) * 100)}%` }}
                            />
                          </div>
                          <span className="font-mono-num w-28 text-right text-xs font-semibold text-slate-200">
                            {row.min}–<strong className="text-amber-300 font-extrabold">{row.max}</strong>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-cyan-300">EFECTIVIDAD DEFENSIVA</span>
                      <span className="text-xs text-slate-300">Al recibir ataques</span>
                    </div>

                    <div>
                      <div className="text-xs font-extrabold text-rose-300 mb-1.5">
                        Debilidades ({selectedMatchups.weaknesses.length})
                      </div>
                      {selectedMatchups.weaknesses.length === 0 ? (
                        <span className="text-xs text-slate-400">Sin debilidades elementales.</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5 text-xs">
                          {selectedMatchups.weaknesses.map((w) => (
                            <span
                              key={`w-${w.element}`}
                              className={`px-2 py-0.5 rounded font-bold text-white ${ELEMENT_COLORS[w.element].bg}`}
                            >
                              {w.element} x{w.mult}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="text-xs font-extrabold text-emerald-300 mb-1.5">
                        Resistencias ({selectedMatchups.resistances.length})
                      </div>
                      {selectedMatchups.resistances.length === 0 ? (
                        <span className="text-xs text-slate-400">Sin resistencias elementales.</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5 text-xs">
                          {selectedMatchups.resistances.map((r) => (
                            <span
                              key={`r-${r.element}`}
                              className={`px-2 py-0.5 rounded font-bold text-white opacity-95 ${ELEMENT_COLORS[r.element].bg}`}
                            >
                              {r.element} x{r.mult}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {selectedMatchups.immunities.length > 0 && (
                      <div>
                        <div className="text-xs font-extrabold text-amber-300 mb-1.5">
                          Inmunidades ({selectedMatchups.immunities.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-xs">
                          {selectedMatchups.immunities.map((el) => (
                            <span
                              key={`i-${el}`}
                              className={`px-2 py-0.5 rounded font-bold text-white border border-amber-300/60 ${ELEMENT_COLORS[el].bg}`}
                            >
                              {el} x0
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Columna Derecha: Tu Registro, Movimientos, Botín de Zona y Línea Evolutiva */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                      <div className="text-[9.5px] uppercase tracking-wide text-slate-400 font-bold">
                        Poder Base
                      </div>
                      <div className="font-mono-num text-sm font-extrabold text-amber-300 mt-0.5">
                        {selectedSp.basePower}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                      <div className="text-[9.5px] uppercase tracking-wide text-slate-400 font-bold">
                        Nivel Zona
                      </div>
                      <div className="font-mono-num text-sm font-extrabold text-cyan-300 mt-0.5">
                        Nv.{selectedSp.huntLevel}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                      <div className="text-[9.5px] uppercase tracking-wide text-slate-400 font-bold">
                        Categoría
                      </div>
                      <div className="text-xs font-extrabold text-white mt-0.5 truncate">
                        {selectedSp.isLegendary ? 'Legendario' : 'Salvaje'}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950/70 border border-cyan-500/25">
                      <div className="text-[9.5px] uppercase tracking-wide text-slate-400 font-bold">
                        En Tu Cuenta
                      </div>
                      <div className="font-mono-num text-xs font-extrabold text-emerald-300 mt-0.5 truncate">
                        {ownedInstances.length > 0 && bestOwned
                          ? `×${ownedInstances.length} · Nv.${bestOwned.level} (${bestOwned.geneticsPct}%)`
                          : 'Ninguno'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-cyan-300 mb-1.5">MOVIMIENTOS PRINCIPALES</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {selectedSp.skills.slice(0, 4).map((sk) => (
                        <div
                          key={sk.id}
                          className="p-2 rounded-lg bg-slate-950/75 border border-slate-800 text-[11px] flex items-center gap-2"
                        >
                          <img
                            src={resolveSkillIconUrl(assets, sk.id, sk.element)}
                            alt={sk.name}
                            className="w-7 h-7 rounded-lg object-cover shrink-0 border border-white/15"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">{sk.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {sk.element} · P{sk.power}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-cyan-300 mb-1.5">BOTÍN DE ZONA</div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSp.drops.map((d) => (
                        <span
                          key={d.id}
                          className="px-2 py-1 rounded-lg bg-slate-950/85 border border-slate-700 text-[10px] text-slate-200 inline-flex items-center gap-1.5"
                        >
                          <img
                            src={resolveBestiaryDropIcon(assets, d.id)}
                            alt={d.name}
                            className="w-4 h-4 object-contain pixelated shrink-0"
                          />
                          <span>
                            {d.name} ({d.rate})
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-emerald-300 mb-1.5">LÍNEA EVOLUTIVA</div>
                    {preEvos.length === 0 && nextEvos.length === 0 ? (
                      <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[10.5px] text-slate-400">
                        Especie única / Sin línea evolutiva adicional registrada.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {preEvos.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {preEvos.map(({ sourceSlug, rule }) => {
                              const prevSp = POKEMON_BY_SLUG[sourceSlug];
                              const stone = EVO_STONES_CATALOG[rule.stoneId];
                              if (!prevSp) return null;
                              return (
                                <button
                                  key={`pre-${sourceSlug}`}
                                  type="button"
                                  onClick={() => setSelectedDexSlug(sourceSlug)}
                                  className="p-2 rounded-lg bg-slate-950/85 border border-cyan-500/35 hover:border-cyan-300 flex items-center gap-2 text-left cursor-pointer transition-colors"
                                  title={`Ver pre-evolución ${prevSp.name} en la Pokédex`}
                                >
                                  <img
                                    src={getPokemonAnimUrl(prevSp.slug, dexPreviewShiny)}
                                    alt={prevSp.name}
                                    className="w-9 h-9 object-contain pixelated shrink-0"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[9.5px] font-bold text-cyan-300 uppercase">
                                      Evoluciona de
                                    </div>
                                    <div className="font-bold text-[11px] text-white truncate">
                                      {prevSp.dexNum} {prevSp.name}
                                    </div>
                                    <div className="text-[9.5px] text-slate-400 truncate">
                                      Nv.{rule.minLevel} · {stone.name}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {nextEvos.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {nextEvos.map((ev) => {
                              const targetSp = POKEMON_BY_SLUG[ev.targetSlug];
                              const stone = EVO_STONES_CATALOG[ev.stoneId];
                              if (!targetSp) return null;
                              return (
                                <button
                                  key={`${ev.targetSlug}-${ev.stoneId}`}
                                  type="button"
                                  onClick={() => setSelectedDexSlug(ev.targetSlug)}
                                  className="p-2 rounded-lg bg-slate-950/85 border border-emerald-500/40 hover:border-cyan-300 flex items-center gap-2 text-left cursor-pointer transition-colors"
                                  title={`Ver ficha de ${targetSp.name} en la Pokédex`}
                                >
                                  <img
                                    src={getPokemonAnimUrl(targetSp.slug, dexPreviewShiny)}
                                    alt={targetSp.name}
                                    className="w-9 h-9 object-contain pixelated shrink-0"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[9.5px] font-bold text-emerald-300 uppercase">
                                      Evoluciona a
                                    </div>
                                    <div className="font-bold text-[11px] text-white truncate">
                                      {targetSp.dexNum} {targetSp.name}
                                    </div>
                                    <div className="flex items-center gap-1 text-[10px] text-emerald-300 mt-0.5 truncate">
                                      <img
                                        src={assets.stoneUrls[ev.stoneId]}
                                        alt={stone.name}
                                        className="w-3.5 h-3.5 object-contain pixelated shrink-0"
                                      />
                                      <span className="truncate">
                                        Nv.{ev.minLevel} · {stone.name}
                                      </span>
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'ALL', label: `Todos (${POKEMON_LIST.length})` },
                { id: 1, label: 'Gen 1 Kanto (151)' },
                { id: 2, label: 'Gen 2 Johto (100)' },
                { id: 3, label: 'Gen 3 Hoenn (135)' },
                { id: 'SEEN', label: `Capturados (${discoveredSpecies.size})` },
                { id: 'SHINY', label: `✨ Shiny Dex (${effectiveShinySet.size})` },
              ] as const
            ).map((tab) => (
              <button
                key={String(tab.id)}
                onClick={() => {
                  setDexFilter(tab.id);
                  setDexPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  dexFilter === tab.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-500/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={dexSearch}
                onChange={(e) => {
                  setDexSearch(e.target.value);
                  setDexPage(1);
                }}
                placeholder="Buscar Pokémon..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-cyan-400 focus:outline-none w-44"
              />
            </div>

            <span className="font-mono-num text-xs text-slate-300">
              {safeDexPage}/{totalDexPages}
            </span>
            <button
              disabled={safeDexPage <= 1}
              onClick={() => setDexPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded bg-slate-900 border border-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={safeDexPage >= totalDexPages}
              onClick={() => setDexPage((p) => Math.min(totalDexPages, p + 1))}
              className="p-1.5 rounded bg-slate-900 border border-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {visibleDex.map((sp) => {
            const seen = discoveredSpecies.has(sp.slug);
            const hasShiny = effectiveShinySet.has(sp.slug);
            const isSelected = selectedDexSlug === sp.slug;
            return (
              <button
                key={sp.slug}
                onClick={() => {
                  setSelectedDexSlug(sp.slug);
                  if (dexFilter === 'SHINY') setDexPreviewShiny(true);
                }}
                className={`p-2.5 rounded-xl border flex flex-col gap-1 text-left cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-sky-900/70 border-cyan-300 ring-1 ring-cyan-300'
                    : hasShiny
                      ? 'bg-[#1a153a] border-fuchsia-400/55 hover:border-amber-300'
                      : seen
                        ? 'bg-[#0a2140] border-cyan-500/40 hover:border-cyan-300'
                        : 'bg-slate-950/60 border-slate-800 opacity-85 hover:opacity-100 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-mono-num text-[11px] font-bold text-cyan-300">{sp.dexNum}</span>
                  <div className="flex items-center gap-1">
                    {hasShiny && (
                      <span className="text-[10px]" title="Registrado en Shiny Dex">
                        ✨
                      </span>
                    )}
                    <span className="font-mono-num text-[9px] font-bold text-amber-300">BST {sp.bst}</span>
                  </div>
                </div>
                <div className="h-20 w-full flex items-center justify-center bg-slate-950/60 rounded-lg">
                  <img
                    src={getPokemonAnimUrl(sp.slug, dexFilter === 'SHINY')}
                    alt={sp.name}
                    className={`w-16 h-16 object-contain pixelated ${seen || hasShiny ? '' : 'brightness-75 opacity-80'}`}
                  />
                </div>
                <div className="w-full">
                  <div className="font-display font-bold text-xs text-white truncate">{sp.name}</div>
                  <div className={`text-[10px] font-bold truncate ${ELEMENT_COLORS[sp.elements[0]].text}`}>
                    {sp.elements.join(' / ')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </ModalShell>
    );
  }

  if (modal === 'settings') {
    const isCreatorDmencia =
      (currentUsername ?? '').trim().toLowerCase() === 'dmencia24' ||
      (currentUserEmail ?? '').trim().toLowerCase() === 'sorprehero2027@gmail.com';
    return (
      <ModalShell
        title={tr(
          lang,
          isCreatorDmencia ? 'PERSONAJE, CONTROLES Y GUARDADO' : 'OPCIONES Y CONTROLES'
        )}
        subtitle={tr(
          lang,
          isCreatorDmencia
            ? 'Idioma, sonido, apariencia y respaldo de partida'
            : 'Idioma, sonido, cuenta y controles del entrenador'
        )}
        icon={<Settings className="w-4 h-4" />}
        onClose={onClose}
        maxWidth="max-w-[740px]"
      >
        <div className="space-y-4">
          {/* Language & Audio Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex flex-col justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-300 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-cyan-300 uppercase">
                    {tr(lang, 'Idioma / Language')}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {tr(lang, 'Cambia el idioma de menús y HUD al instante.')}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeLang?.('es')}
                  className={`py-1.5 px-2.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                    lang === 'es'
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                  }`}
                >
                  🇪🇸 Español
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang?.('pt-BR')}
                  className={`py-1.5 px-2.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                    lang === 'pt-BR'
                      ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-emerald-300'
                  }`}
                >
                  🇧🇷 Português (BR)
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {soundSettings.muted ? (
                    <VolumeX className="w-4 h-4 text-rose-400 shrink-0" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-amber-300 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-amber-300 uppercase">
                    {tr(lang, 'Audio y Sonido')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSoundSettings?.({
                      ...soundSettings,
                      muted: !soundSettings.muted,
                    })
                  }
                  className={`px-2.5 py-0.5 rounded-lg border text-[10px] font-bold cursor-pointer ${
                    soundSettings.muted
                      ? 'bg-rose-950/80 border-rose-400 text-rose-200'
                      : 'bg-emerald-950/70 border-emerald-400/60 text-emerald-200'
                  }`}
                >
                  {soundSettings.muted ? 'Silenciado' : 'Activo'}
                </button>
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-200 font-semibold w-28 shrink-0">
                    {tr(lang, 'Volumen Música')}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={soundSettings.muted ? 0 : soundSettings.musicVol}
                    onChange={(e) =>
                      onChangeSoundSettings?.({
                        ...soundSettings,
                        muted: false,
                        musicVol: Number(e.target.value),
                      })
                    }
                    className="flex-1 accent-cyan-400 cursor-pointer"
                  />
                  <span className="font-mono-num text-cyan-200 font-bold w-9 text-right">
                    {soundSettings.muted ? 0 : soundSettings.musicVol}%
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-200 font-semibold w-28 shrink-0">
                    {tr(lang, 'Volumen Efectos')}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={soundSettings.muted ? 0 : soundSettings.sfxVol}
                    onChange={(e) =>
                      onChangeSoundSettings?.({
                        ...soundSettings,
                        muted: false,
                        sfxVol: Number(e.target.value),
                      })
                    }
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <span className="font-mono-num text-amber-300 font-bold w-9 text-right">
                    {soundSettings.muted ? 0 : soundSettings.sfxVol}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {isCreatorDmencia ? (
            <>
              <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-cyan-300">APARIENCIA DEL ENTRENADOR</div>
                  <div className="text-[11px] text-slate-300">
                    Animación direccional completa (abajo, arriba, izquierda y derecha)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onChangeHeroGender('male')}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                      heroGender === 'male'
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    ♂ Entrenador Chico
                  </button>
                  <button
                    onClick={() => onChangeHeroGender('female')}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                      heroGender === 'female'
                        ? 'bg-pink-400 text-slate-950 border-pink-200'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    ♀ Entrenadora Chica
                  </button>
                </div>
              </div>

              {/* LocalStorage Save Persistence & JSON Backup Card (Creator Only) */}
              <div className="p-3.5 rounded-xl bg-[#0a2140] border border-emerald-400/45 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-emerald-300">
                      GUARDADO AUTOMÁTICO Y RESPALDO DE PARTIDA
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Cuenta: <span className="font-bold text-white">{currentUsername ?? 'Invitado'}</span> · Servidor:{' '}
                      <span className="font-bold text-amber-300">{selectedServerLabel}</span>
                      {lastSavedAt ? ` · Guardado: ${lastSavedAt}` : ''}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={onSaveNow}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Guardar ahora</span>
                    </button>
                    {onLogoutAccount && (
                      <button
                        type="button"
                        onClick={onLogoutAccount}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/45 hover:border-amber-300 text-cyan-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Cambiar Cuenta</span>
                      </button>
                    )}
                    {!confirmReset ? (
                      <button
                        onClick={() => setConfirmReset(true)}
                        className="px-3 py-1.5 rounded-lg bg-rose-950/70 border border-rose-500/60 hover:bg-rose-900 text-rose-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reiniciar</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setConfirmReset(false);
                            onResetSave();
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs cursor-pointer"
                        >
                          Confirmar Borrado
                        </button>
                        <button
                          onClick={() => setConfirmReset(false)}
                          className="px-2 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {(onExportBackup || onImportBackup) && (
                  <div className="pt-2.5 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] text-slate-300">
                      Descarga un archivo <span className="text-amber-300 font-bold">.JSON</span> con tu progreso o restaura un respaldo anterior.
                    </div>
                    <div className="flex items-center gap-2">
                      {onExportBackup && (
                        <button
                          type="button"
                          onClick={onExportBackup}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Exportar Respaldo</span>
                        </button>
                      )}
                      {onImportBackup && (
                        <>
                          <input
                            ref={backupFileInputRef}
                            type="file"
                            accept=".json,application/json"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                onImportBackup(file);
                              }
                              e.target.value = '';
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => backupFileInputRef.current?.click()}
                            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Restaurar Respaldo</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Admin Controls Panel ONLY for Founder Account dmencia24 */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-pink-950/35 via-[#0a2140] to-amber-950/25 border border-pink-400/55 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-pink-400/25">
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="text-xs font-extrabold text-pink-200 uppercase tracking-wide">
                      PANEL ADMINISTRADOR (ID: dmencia24)
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-amber-200 bg-amber-950/60 border border-amber-400/40 px-2 py-0.5 rounded">
                    Control Exclusivo
                  </span>
                </div>

                {/* 1. Trigger World Boss Event Now */}
                {onAdminStartWorldBoss && (
                  <div className="p-3 rounded-xl bg-slate-950/75 border border-amber-400/40 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>Evento Boss Mundial Legendario Shiny</span>
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5">
                          Estado actual:{' '}
                          <strong className="text-white uppercase">
                            {worldBossState?.status ?? 'idle'}
                          </strong>
                          {worldBossState?.bossName ? ` · Boss: ${worldBossState.bossName} Shiny` : ''}
                        </div>
                      </div>

                      <div className="inline-flex rounded-lg bg-slate-900 border border-slate-700 p-0.5 text-[10.5px] font-bold">
                        <button
                          type="button"
                          onClick={() => setAdminBossIncludeNpcs(true)}
                          className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                            adminBossIncludeNpcs
                              ? 'bg-amber-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          Con NPCs
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminBossIncludeNpcs(false)}
                          className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                            !adminBossIncludeNpcs
                              ? 'bg-cyan-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          Sin NPCs (Solo)
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onAdminStartWorldBoss({
                            includeNpcs: adminBossIncludeNpcs,
                            enterZone: false,
                          })
                        }
                        className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-200 font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        Iniciar Evento Ahora
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onAdminStartWorldBoss({
                            includeNpcs: adminBossIncludeNpcs,
                            enterZone: true,
                          });
                          onClose();
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-rose-400 hover:brightness-110 text-slate-950 font-extrabold text-xs cursor-pointer shadow-[0_0_16px_rgba(251,191,36,0.35)] whitespace-nowrap"
                      >
                        Generar Zona y Entrar
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. Send Mail Gift to Any Trainer */}
                {onAdminSendGiftMail && (
                  <div className="p-3 rounded-xl bg-slate-950/75 border border-pink-400/35 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-pink-200 flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                        <span>Enviar Regalo por Correo (Oro y Diamantes Rosas)</span>
                      </div>
                      {isCloudSession && onRefreshCloudTrainers && (
                        <button
                          type="button"
                          onClick={onRefreshCloudTrainers}
                          disabled={cloudTrainersLoading}
                          className="px-2 py-0.5 rounded bg-slate-900 border border-cyan-500/40 hover:border-cyan-300 text-[10px] font-bold text-cyan-200 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className={`w-3 h-3 ${cloudTrainersLoading ? 'animate-spin' : ''}`} />
                          <span>{cloudTrainersLoading ? 'Buscando...' : 'Actualizar jugadores'}</span>
                        </button>
                      )}
                    </div>

                    {!isCloudSession && (
                      <div className="px-2.5 py-1.5 rounded-lg bg-amber-950/55 border border-amber-400/45 text-[10.5px] text-amber-200">
                        Estás en modo local. Para enviar regalos a compañeros desde otros dispositivos, entra con{' '}
                        <strong>Continuar con Google</strong> (sorprehero2027@gmail.com).
                      </div>
                    )}

                    {cloudTrainers.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-emerald-300 font-semibold">
                          Jugadores en la nube ({cloudTrainers.length}):
                        </span>
                        {cloudTrainers.map((ct) => (
                          <button
                            key={ct.uid}
                            type="button"
                            onClick={() => setAdminGiftRecipient(ct.playerName)}
                            title={`UID: ${ct.uid}`}
                            className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer transition-colors ${
                              adminGiftRecipient.trim().toLowerCase() === ct.playerName.trim().toLowerCase() ||
                              adminGiftRecipient.trim() === ct.uid
                                ? 'bg-pink-500 text-slate-950 border-pink-200'
                                : 'bg-slate-900 text-emerald-100 border-emerald-500/35 hover:border-pink-400'
                            }`}
                          >
                            {ct.playerName} · Nv.{ct.playerLevel}
                          </button>
                        ))}
                      </div>
                    )}

                    {knownUsernames.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 font-semibold">
                          Cuentas locales:
                        </span>
                        {knownUsernames.map((uname) => (
                          <button
                            key={uname}
                            type="button"
                            onClick={() => setAdminGiftRecipient(uname)}
                            className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer transition-colors ${
                              adminGiftRecipient.trim().toLowerCase() === uname.toLowerCase()
                                ? 'bg-pink-500 text-slate-950 border-pink-200'
                                : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-pink-400'
                            }`}
                          >
                            {uname}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <label className="text-[10.5px] font-bold text-slate-300 space-y-1">
                        <span>Nombre o UID del Entrenador</span>
                        <input
                          type="text"
                          value={adminGiftRecipient}
                          onChange={(e) => setAdminGiftRecipient(e.target.value)}
                          placeholder="Ej: nombre en juego"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 focus:border-pink-400 text-xs text-white outline-none"
                        />
                      </label>
                      <label className="text-[10.5px] font-bold text-amber-200 space-y-1">
                        <span>Cantidad de Oro</span>
                        <input
                          type="number"
                          min={0}
                          value={adminGiftGold}
                          onChange={(e) => setAdminGiftGold(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 focus:border-amber-400 text-xs font-mono-num text-amber-300 outline-none"
                        />
                      </label>
                      <label className="text-[10.5px] font-bold text-pink-200 space-y-1">
                        <span>Diamantes Rosas</span>
                        <input
                          type="number"
                          min={0}
                          value={adminGiftGems}
                          onChange={(e) => setAdminGiftGems(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 focus:border-pink-400 text-xs font-mono-num text-pink-200 outline-none"
                        />
                      </label>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        maxLength={180}
                        value={adminGiftMessage}
                        onChange={(e) => setAdminGiftMessage(e.target.value)}
                        placeholder="Mensaje breve para el jugador..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 focus:border-pink-400 text-xs text-white outline-none"
                      />
                      <button
                        type="button"
                        disabled={adminGiftSending}
                        onClick={async () => {
                          if (adminGiftSending) return;
                          setAdminGiftSending(true);
                          setAdminGiftStatus(null);
                          try {
                            const res = await onAdminSendGiftMail({
                              recipient: adminGiftRecipient,
                              gold: Math.max(0, Math.floor(Number(adminGiftGold) || 0)),
                              gems: Math.max(0, Math.floor(Number(adminGiftGems) || 0)),
                              message: adminGiftMessage,
                            });
                            setAdminGiftStatus(res);
                            if (res.ok) {
                              setAdminGiftGold('0');
                              setAdminGiftGems('0');
                            }
                          } finally {
                            setAdminGiftSending(false);
                          }
                        }}
                        className="px-4 py-1.5 rounded-lg bg-pink-500 hover:bg-pink-400 disabled:opacity-60 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{adminGiftSending ? 'Enviando...' : 'Enviar Regalo'}</span>
                      </button>
                    </div>

                    {adminGiftStatus && (
                      <div
                        className={`p-2 rounded-lg border text-[11px] font-bold ${
                          adminGiftStatus.ok
                            ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
                            : 'bg-rose-950/60 border-rose-400/50 text-rose-200'
                        }`}
                      >
                        {adminGiftStatus.note}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            onLogoutAccount && (
              <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-cyan-300">CUENTA DEL ENTRENADOR</div>
                  <div className="text-[11px] text-slate-300">
                    Cuenta: <span className="font-bold text-white">{currentUsername ?? 'Invitado'}</span> · Servidor:{' '}
                    <span className="font-bold text-amber-300">{selectedServerLabel}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLogoutAccount}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/45 hover:border-amber-300 text-cyan-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Cambiar Cuenta</span>
                </button>
              </div>
            )
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { key: 'WASD / Flechas', desc: 'Mueve a tu entrenador libremente; tu compañero Pokémon te sigue a 2 metros.' },
              { key: 'Auto-Hunt en HUD', desc: 'Activa o configura el Auto-Hunt directamente desde el panel superior izquierdo.' },
              { key: 'Clic / Arrastrar ratón', desc: 'Haz clic para caminar o arrastra para explorar; la cámara sigue al entrenador.' },
              { key: 'Espacio / Tecla C', desc: 'Espacio centra la cámara; C regresa al Centro de Curación de Villa Brisa.' },
              { key: 'Teclas 1 - 6 / Clic', desc: 'Lanza movimientos y MTs equipadas o selecciona Pokémon salvajes.' },
              { key: 'Tecla E / Q', desc: 'Lanza Poké Ball [E] (x1–x5; Premier da Brillo Rainbow) o usa Poción [Q].' },
            ].map((c) => (
              <div key={c.key} className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/30">
                <div className="font-mono-num font-bold text-cyan-300">{c.key}</div>
                <div className="text-slate-300 mt-1">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </ModalShell>
    );
  }

  if (modal === 'friends') {
    const selectedFriend =
      friends.find((f) => f.id === selectedFriendId) ?? friends[0] ?? null;

    const existingFriendNames = new Set(friends.map((f) => f.name.trim().toLowerCase()));
    const selfLower = (currentUsername ?? '').trim().toLowerCase();
    const suggestedCloudTrainers = cloudTrainers
      .filter((t) => {
        const low = t.playerName.trim().toLowerCase();
        return low && low !== selfLower && !existingFriendNames.has(low);
      })
      .slice(0, 8);

    const handleSubmitFriend = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = friendNameInput.trim();
      if (!trimmed || !onAddFriend) return;
      onAddFriend(trimmed);
      setFriendNameInput('');
    };

    const handleSubmitMessage = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = friendMsgInput.trim();
      if (!trimmed || !selectedFriend || !onSendFriendMessage) return;
      onSendFriendMessage(selectedFriend.id, trimmed);
      setFriendMsgInput('');
    };

    return (
      <ModalShell
        title="AMIGOS Y MENSAJERÍA"
        subtitle={
          isCloudSession
            ? 'Agrega entrenadores reales en la nube y conversa en tiempo real'
            : 'Inicia sesión con Google o correo verificado para conectar y chatear con amigos reales'
        }
        icon={
          <img
            src={assets.dockIconUrls.sub_friends}
            alt="Amigos"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain drop-shadow"
          />
        }
        onClose={onClose}
        maxWidth="max-w-[860px]"
      >
        <div className="space-y-3.5 text-xs">
          {!isCloudSession && (
            <div className="p-3 rounded-xl bg-amber-950/45 border border-amber-400/55 text-amber-200 flex items-center justify-between gap-2">
              <span>
                La lista de Amigos y el chat privado funcionan en la nube entre jugadores reales. Inicia sesión con <strong className="text-white">Continuar con Google</strong> para agregar a tus compañeros.
              </span>
            </div>
          )}

          {friendsStatusNote && (
            <div
              className={`px-3 py-2 rounded-xl border text-xs font-semibold ${
                friendsStatusNote.ok
                  ? 'bg-emerald-950/45 border-emerald-400/60 text-emerald-200'
                  : 'bg-rose-950/50 border-rose-400/60 text-rose-200'
              }`}
            >
              {friendsStatusNote.text}
            </div>
          )}

          <form
            onSubmit={handleSubmitFriend}
            className="p-3 rounded-xl bg-[#0a2140] border border-emerald-500/35 flex flex-wrap items-center gap-2"
          >
            <div className="flex items-center gap-2 text-emerald-300 font-bold shrink-0">
              <UserPlus className="w-4 h-4" />
              <span>Agregar Entrenador:</span>
            </div>
            <input
              type="text"
              value={friendNameInput}
              maxLength={24}
              disabled={!isCloudSession}
              onChange={(e) => setFriendNameInput(e.target.value)}
              placeholder={
                isCloudSession
                  ? 'Escribe el nombre exacto del entrenador...'
                  : 'Requiere sesión con Google...'
              }
              className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-slate-950/85 border border-cyan-500/35 text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!isCloudSession || !friendNameInput.trim()}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-extrabold flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Agregar</span>
            </button>
          </form>

          {isCloudSession && suggestedCloudTrainers.length > 0 && (
            <div className="px-3 py-2 rounded-xl bg-slate-950/65 border border-cyan-500/25 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 mr-1">
                Entrenadores en la nube:
              </span>
              {suggestedCloudTrainers.map((t) => (
                <button
                  key={t.uid}
                  type="button"
                  onClick={() => onAddFriend?.(t.playerName)}
                  className="px-2 py-1 rounded-lg bg-[#0a2140] hover:bg-cyan-900/60 border border-cyan-500/35 text-[11px] font-semibold text-slate-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{t.playerName}</span>
                  <span className="font-mono-num text-[10px] text-amber-300">Nv.{t.playerLevel}</span>
                  <UserPlus className="w-3 h-3 text-emerald-300" />
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 min-h-[340px]">
            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/30 p-2.5 flex flex-col gap-2 max-h-[380px] overflow-y-auto">
              <div className="px-1.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center justify-between">
                <span>Lista de Amigos</span>
                <span className="font-mono-num text-emerald-300">{friends.length}</span>
              </div>
              {friends.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-slate-400 gap-2">
                  <Users className="w-8 h-8 text-slate-600" />
                  <p>Aún no tienes amigos agregados.</p>
                  <p className="text-[11px] text-slate-500">
                    {isCloudSession
                      ? 'Escribe el nombre de un entrenador o elige uno sugerido arriba.'
                      : 'Conéctate con Google para añadir amigos reales.'}
                  </p>
                </div>
              ) : (
                friends.map((friend) => {
                  const isSel = selectedFriend?.id === friend.id;
                  const statusDotClass =
                    friend.status === 'En línea'
                      ? 'bg-emerald-400'
                      : friend.status === 'Cazando'
                        ? 'bg-amber-400'
                        : friend.status === 'Desconectado'
                          ? 'bg-slate-500'
                          : 'bg-rose-400';
                  const statusTextClass =
                    friend.status === 'En línea'
                      ? 'text-emerald-300'
                      : friend.status === 'Desconectado'
                        ? 'text-slate-400'
                        : 'text-amber-300';
                  return (
                    <div
                      key={friend.id}
                      onClick={() => setSelectedFriendId(friend.id)}
                      className={`p-2 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-cyan-950/80 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                          : 'bg-slate-950/60 border-cyan-500/20 hover:border-cyan-400/50'
                      }`}
                    >
                      <div className="relative w-10 h-10 rounded-full bg-slate-900 border border-cyan-500/40 flex items-center justify-center overflow-hidden shrink-0">
                        <img
                          src={getPokemonAnimUrl(friend.aceSlug)}
                          alt={friend.name}
                          className="w-8 h-8 object-contain"
                        />
                        <span
                          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-slate-950 ${statusDotClass}`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-white truncate flex items-center gap-1.5">
                          <span>{friend.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-300 flex items-center gap-1.5">
                          <span className={statusTextClass}>{friend.status}</span>
                          <span>·</span>
                          <span className="font-mono-num text-amber-300">Nv.{friend.level}</span>
                        </div>
                      </div>
                      {onRemoveFriend && (
                        <button
                          type="button"
                          title="Eliminar amigo"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveFriend(friend.id);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/30 flex flex-col overflow-hidden max-h-[380px]">
              {!selectedFriend ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 gap-2">
                  <Mail className="w-9 h-9 text-slate-600" />
                  <div className="font-bold text-slate-300">Selecciona o agrega un amigo</div>
                  <p className="text-[11px] text-slate-500 max-w-xs">
                    Podrás enviar mensajes privados en tiempo real, saludar con emojis y coordinar intercambios o clanes.
                  </p>
                </div>
              ) : (
                <>
                  <div className="px-3.5 py-2.5 bg-slate-950/70 border-b border-cyan-500/25 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={getPokemonAnimUrl(selectedFriend.aceSlug)}
                        alt={selectedFriend.name}
                        className="w-7 h-7 object-contain"
                      />
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{selectedFriend.name}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded border ${
                              selectedFriend.status === 'En línea'
                                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                                : 'bg-slate-800/80 border-slate-600/60 text-slate-300'
                            }`}
                          >
                            {selectedFriend.status}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Entrenador Nv.{selectedFriend.level} · Conectado desde {selectedFriend.addedAt}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {selectedFriend.messages.length === 0 && selectedFriend.lastMessageText ? (
                      <div className="text-[11px] text-slate-400 italic text-center py-4">
                        {selectedFriend.lastMessageText}
                      </div>
                    ) : (
                      selectedFriend.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${msg.isMine ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[80%] px-3 py-2 rounded-2xl text-xs leading-snug ${
                              msg.isMine
                                ? 'bg-cyan-600/85 text-white rounded-br-sm border border-cyan-300/40'
                                : 'bg-slate-900/90 text-slate-100 rounded-bl-sm border border-slate-700'
                            }`}
                          >
                            <div className="text-[10px] font-bold opacity-80 mb-0.5 flex items-center justify-between gap-3">
                              <span>{msg.sender}</span>
                              <span className="font-mono-num">{msg.timestamp}</span>
                            </div>
                            <div className="break-words">{msg.text}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-2.5 bg-slate-950/70 border-t border-cyan-500/25 space-y-1.5">
                    <div className="flex items-center gap-1 flex-wrap">
                      {['👋', '🔥', '✨', '🤝', '🏆', '⚔️', '💎', '😄'].map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setFriendMsgInput((prev) => `${prev}${emoji}`)}
                          className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                    <form onSubmit={handleSubmitMessage} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={friendMsgInput}
                        maxLength={200}
                        onChange={(e) => setFriendMsgInput(e.target.value)}
                        placeholder={`Escribir mensaje a ${selectedFriend.name}...`}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/35 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-300"
                      />
                      <button
                        type="submit"
                        disabled={!friendMsgInput.trim()}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-extrabold flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Enviar</span>
                      </button>
                    </form>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </ModalShell>
    );
  }

  // Mailbox Modal (filters + mini reward icon previews + claim)
  const orderedMails = [...mailbox].reverse();
  const unreadMailCount = orderedMails.filter((m) => !m.read).length;
  const readMailCount = orderedMails.length - unreadMailCount;
  const filteredMails = orderedMails.filter((m) =>
    mailFilter === 'unread' ? !m.read : mailFilter === 'read' ? m.read : true
  );

  return (
    <ModalShell
      title={tr(lang, 'CORREO DEL ENTRENADOR')}
      subtitle={tr(lang, 'Avisos de Evolución, recompensas de Liga y comunicados oficiales')}
      icon={<img src={assets.dockIconUrls.mail} alt="Correo" className="w-full h-full object-contain drop-shadow" />}
      onClose={onClose}
      maxWidth="max-w-[740px]"
    >
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-cyan-500/25">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: `${tr(lang, 'Todos')} (${orderedMails.length})` },
                { id: 'unread', label: `${tr(lang, 'No leídos')} (${unreadMailCount})` },
                { id: 'read', label: `${tr(lang, 'Leídos')} (${readMailCount})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setMailFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                  mailFilter === f.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {unreadMailCount > 0 && (
            <button
              type="button"
              onClick={() => orderedMails.filter((m) => !m.read).forEach((m) => onMarkMailRead(m.id))}
              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-cyan-500/40 hover:border-cyan-300 text-cyan-200 text-[11px] font-bold cursor-pointer"
            >
              Marcar todo leído
            </button>
          )}
        </div>

        {filteredMails.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-slate-400">
            {mailFilter === 'unread'
              ? 'No tienes correos sin leer en este momento.'
              : mailFilter === 'read'
                ? 'Aún no hay correos marcados como leídos.'
                : 'Tu bandeja de correo está vacía.'}
          </div>
        ) : (
          filteredMails.map((msg) => {
            const rewardBallEntries = msg.reward?.balls
              ? (Object.entries(msg.reward.balls) as [BallKind, number][]).filter(
                  ([, cnt]) => Number(cnt) > 0
                )
              : [];
            return (
              <div
                key={msg.id}
                onClick={() => !msg.read && onMarkMailRead(msg.id)}
                className={`p-3.5 rounded-xl border transition-all ${
                  msg.kind === 'evolution'
                    ? 'bg-amber-950/25 border-amber-400/60'
                    : msg.read
                      ? 'bg-[#0a2140] border-cyan-500/30 opacity-90'
                      : 'bg-sky-950/55 border-cyan-300/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-amber-300">
                    {!msg.read && <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />}
                    <span>{msg.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono-num shrink-0">
                    {msg.sender} · {msg.timestamp}
                  </span>
                </div>

                <p className="text-slate-200 mt-1.5 leading-relaxed">{msg.body}</p>

                {msg.reward && (
                  <div className="mt-2.5 p-2 rounded-lg bg-slate-950/75 border border-cyan-500/25 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold text-cyan-300 uppercase mr-1">
                      Premios:
                    </span>
                    {msg.reward.gold ? (
                      <div className="px-2 py-1 rounded-md bg-slate-900 border border-amber-400/45 flex items-center gap-1.5">
                        <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
                        <span className="font-mono-num text-[11px] font-bold text-amber-200">
                          +{msg.reward.gold.toLocaleString('es-ES')}
                        </span>
                      </div>
                    ) : null}
                    {msg.reward.gems ? (
                      <div className="px-2 py-1 rounded-md bg-slate-900 border border-pink-400/45 flex items-center gap-1.5">
                        <PinkGemIcon className="w-3.5 h-3.5" />
                        <span className="font-mono-num text-[11px] font-bold text-pink-200">
                          +{msg.reward.gems}
                        </span>
                      </div>
                    ) : null}
                    {msg.reward.stone ? (
                      <div
                        className="px-2 py-1 rounded-md bg-slate-900 border border-cyan-400/45 flex items-center gap-1.5"
                        title={EVO_STONES_CATALOG[msg.reward.stone].name}
                      >
                        <img
                          src={assets.stoneUrls[msg.reward.stone]}
                          alt={EVO_STONES_CATALOG[msg.reward.stone].name}
                          className="w-4 h-4 object-contain pixelated shrink-0"
                        />
                        <span className="text-[11px] font-bold text-cyan-200">
                          +1 {EVO_STONES_CATALOG[msg.reward.stone].name}
                        </span>
                      </div>
                    ) : null}
                    {msg.reward.tmId && TM_BY_ID[msg.reward.tmId] ? (
                      <div
                        className="px-2 py-1 rounded-md bg-slate-900 border border-fuchsia-400/45 flex items-center gap-1.5"
                        title={TM_BY_ID[msg.reward.tmId].name}
                      >
                        <img
                          src={resolveSkillIconUrl(
                            assets,
                            msg.reward.tmId,
                            TM_BY_ID[msg.reward.tmId].element
                          )}
                          alt={TM_BY_ID[msg.reward.tmId].name}
                          className="w-4 h-4 object-cover rounded shrink-0"
                        />
                        <span className="text-[11px] font-bold text-fuchsia-200">
                          {TM_BY_ID[msg.reward.tmId].code} · {TM_BY_ID[msg.reward.tmId].name}
                        </span>
                      </div>
                    ) : null}
                    {rewardBallEntries.map(([ballKind, cnt]) => (
                      <div
                        key={ballKind}
                        className="px-2 py-1 rounded-md bg-slate-900 border border-sky-400/45 flex items-center gap-1.5"
                        title={BALL_CONFIG[ballKind].label}
                      >
                        <img
                          src={assets.itemUrls[ballKind]}
                          alt={BALL_CONFIG[ballKind].label}
                          className="w-4 h-4 object-contain pixelated shrink-0"
                        />
                        <span className="font-mono-num text-[11px] font-bold text-sky-200">
                          x{cnt} {BALL_CONFIG[ballKind].label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  {msg.kind === 'evolution' && msg.relatedCreatureUid && (() => {
                    const relCreature = creatures.find((c) => c.uid === msg.relatedCreatureUid);
                    const targetSlugFromId = msg.id.startsWith('evo-')
                      ? msg.id.slice(`evo-${msg.relatedCreatureUid}-`.length)
                      : null;
                    const stillEvolvable = relCreature
                      ? getEvolutionsForSpecies(relCreature.speciesSlug).some(
                          (r) =>
                            relCreature.level >= r.minLevel &&
                            (!targetSlugFromId || r.targetSlug === targetSlugFromId)
                        )
                      : false;
                    return stillEvolvable ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onMarkMailRead(msg.id);
                          onOpenCreatureFromMail(msg.relatedCreatureUid!);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ir a Ficha y Evolucionar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-emerald-300/85 font-bold text-xs flex items-center gap-1.5 opacity-75 cursor-not-allowed"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Ya Evolucionado</span>
                      </button>
                    );
                  })()}

                  {msg.reward && !msg.rewardClaimed && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMarkMailRead(msg.id);
                        onClaimMailReward(msg.id);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>Reclamar Recompensa</span>
                    </button>
                  )}

                  {msg.reward && msg.rewardClaimed && (
                    <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Recompensa reclamada
                    </span>
                  )}

                  {!msg.read && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMarkMailRead(msg.id);
                      }}
                      className="ml-auto px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-300 text-[11px] font-semibold cursor-pointer"
                    >
                      Marcar leído
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </ModalShell>
  );
};

export const WardrobeModal: React.FC<{
  assets: LoadedGameAssets;
  heroGender: CharacterGender;
  heroOutfit: TrainerOutfitId;
  heroAura: TrainerAuraId;
  heroBanner?: HeroBannerId;
  gems: number;
  vipActive: boolean;
  unlockedOutfits: TrainerOutfitId[];
  unlockedAuras?: TrainerAuraId[];
  unlockedBanners?: HeroBannerId[];
  unlockedBoxBags?: BoxBagId[];
  unlockedMounts?: MountId[];
  equippedMount?: MountId;
  boxUsedCount?: number;
  maxBoxCapacity?: number;
  inventory: InventoryState;
  activeBoosts: ActiveBoostState;
  onChangeHeroGender: (gender: CharacterGender) => void;
  onUnlockOutfit: (outfit: TrainerOutfitId) => void;
  onSelectOutfit: (outfit: TrainerOutfitId) => void;
  onUnlockAura?: (aura: TrainerAuraId) => void;
  onSelectAura: (aura: TrainerAuraId) => void;
  onUnlockHeroBanner?: (banner: HeroBannerId) => void;
  onSelectHeroBanner?: (banner: HeroBannerId) => void;
  onBuyVipBoxBag?: (bagId: BoxBagId) => void;
  onBuyVipMount?: (mountId: MountId) => void;
  onEquipMount?: (mountId: MountId) => void;
  onBuyHeldItemVip: (id: HeldItemId, qty?: number) => void;
  onBuyBoostVip: (id: BoostItemId, qty?: number) => void;
  onOpenVip: () => void;
  onClose: () => void;
}> = ({
  assets,
  heroGender,
  heroOutfit,
  heroAura,
  heroBanner = 'default',
  gems,
  vipActive,
  unlockedOutfits,
  unlockedAuras = ['none'],
  unlockedBanners = ['default'],
  unlockedBoxBags = [],
  unlockedMounts = [],
  equippedMount = 'none',
  boxUsedCount = 0,
  maxBoxCapacity = BOX_BASE_CAPACITY,
  inventory,
  activeBoosts,
  onChangeHeroGender,
  onUnlockOutfit,
  onSelectOutfit,
  onUnlockAura,
  onSelectAura,
  onUnlockHeroBanner,
  onSelectHeroBanner,
  onBuyVipBoxBag,
  onBuyVipMount,
  onEquipMount,
  onBuyHeldItemVip,
  onBuyBoostVip,
  onOpenVip,
  onClose,
}) => {
  const [vipShopTab, setVipShopTab] = useState<'outfits' | 'bags_mounts' | 'held' | 'boosts'>('outfits');
  const [previewOutfit, setPreviewOutfit] = useState<TrainerOutfitId>(heroOutfit);
  const [previewBanner, setPreviewBanner] = useState<HeroBannerId>(heroBanner);
  const [facing, setFacing] = useState<FacingDirection>('down');
  const [horseFacing, setHorseFacing] = useState<FacingDirection>('right');
  const [pendingPurchase, setPendingPurchase] = useState<PurchaseConfirmRequest | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setPreviewBanner(heroBanner);
  }, [heroBanner]);

  useEffect(() => {
    if (!vipActive || vipShopTab !== 'outfits') return;
    const seq = [0, 1, 2, 1];
    let tick = 0;
    const drawFrame = () => {
      const cvs = previewCanvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;
      const bank =
        assets.heroOutfitSprites?.[previewOutfit]?.[heroGender] ??
        assets.heroSprites[heroGender];
      const frames = bank[facing];
      const frame = frames[seq[Math.floor(tick / 3) % 4]];
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.imageSmoothingEnabled = false;
      const sh = 136;
      const sw = (frame.width / frame.height) * sh;
      const dx = Math.round((cvs.width - sw) / 2);
      const dy = Math.round((cvs.height - sh) / 2) + 8;
      const footX = cvs.width / 2;
      const footY = dy + sh;
      const nowMs = performance.now();

      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.beginPath();
      ctx.ellipse(footX, footY - 4, 34, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      drawTrainerPowerAura(ctx, footX, footY, sh, heroAura, nowMs, 'back');
      if (previewOutfit === 'santa_noel') {
        drawSantaRainbowTrailAura(ctx, footX, footY, sh, facing, true, nowMs, 'back');
      }
      ctx.drawImage(frame, dx, dy, sw, sh);
      if (previewOutfit === 'santa_noel') {
        drawSantaRainbowTrailAura(ctx, footX, footY, sh, facing, true, nowMs, 'front');
      }
      drawTrainerPowerAura(ctx, footX, footY, sh, heroAura, nowMs, 'front');
    };

    drawFrame();
    const timer = setInterval(() => {
      tick += 1;
      drawFrame();
    }, 75);
    return () => clearInterval(timer);
  }, [assets, previewOutfit, heroGender, facing, heroAura, vipShopTab, vipActive]);

  const selectedDef = OUTFIT_CATALOG.find((o) => o.id === previewOutfit) ?? OUTFIT_CATALOG[0];
  const previewBannerDef =
    HUD_BANNER_CATALOG.find((b) => b.id === previewBanner) ?? HUD_BANNER_CATALOG[0];
  const previewBannerUrl =
    previewBanner !== 'default' ? assets.hudBannerUrls?.[previewBanner] : undefined;
  const previewBannerAnim =
    previewBanner === 'blizzard' || previewBanner === 'dark_storm'
      ? 'animate-hud-banner-flash'
      : previewBanner === 'meteor_shower'
        ? 'animate-hud-banner-meteor'
        : previewBanner !== 'default'
          ? 'animate-hud-banner-drift'
          : '';
  const dirButtons: { id: FacingDirection; label: string }[] = [
    { id: 'down', label: 'Frente' },
    { id: 'left', label: 'Izquierda' },
    { id: 'right', label: 'Derecha' },
    { id: 'up', label: 'Espalda' },
  ];

  const selectedIsUnlocked =
    selectedDef.gemCost === 0 || unlockedOutfits.includes(selectedDef.id);
  const selectedIsEquipped = selectedIsUnlocked && heroOutfit === selectedDef.id;
  const selectedCanAfford = gems >= selectedDef.gemCost;

  if (!vipActive) {
    return (
      <ModalShell
        title="TIENDA VIP"
        subtitle="Exclusiva para entrenadores con Membresía VIP activa"
        variant="vip"
        icon={
          <div className="w-full h-full flex items-center justify-center bg-pink-950/70 rounded-lg">
            <Lock className="w-5 h-5 text-amber-200" />
          </div>
        }
        onClose={onClose}
        maxWidth="max-w-[680px]"
      >
        <div className="p-6 rounded-2xl bg-gradient-to-b from-[#0b1f3d] via-[#0d1633] to-pink-950/40 border-2 border-amber-300/55 text-center space-y-5 shadow-xl">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-slate-950/90 border-2 border-amber-300/75 flex items-center justify-center shadow-[0_0_28px_rgba(236,72,153,0.38)]">
            <VipCrestEmblem className="w-12 h-12" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <h3 className="font-display font-extrabold text-xl text-amber-200">
              Tienda VIP Bloqueada
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed">
              Adquiere cualquier membresía VIP (Bronce, Oro o Diamante · 7, 30 o 60 días) para
              desbloquear automáticamente el acceso completo a la Tienda VIP: atuendos, banners,
              mochilas de almacenamiento, montura navideña y equipamiento exclusivo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
            <div className="p-3 rounded-xl bg-slate-950/75 border border-cyan-500/35">
              <div className="text-xs font-extrabold text-cyan-300 flex items-center gap-1.5">
                <Shirt className="w-3.5 h-3.5" /> Atuendos y Banners
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Viste atuendos exclusivos con auras y previsualiza banners animados.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/75 border border-amber-400/35">
              <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                <Backpack className="w-3.5 h-3.5" /> Mochilas y Caballo
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Amplía tu Caja (+50 / +100 slots) y monta el Caballo Navideño Real.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/75 border border-pink-400/35">
              <div className="text-xs font-extrabold text-pink-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Boosts y Equipo VIP
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Potenciadores de EXP, Captura, Shiny y objetos competitivos.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVip();
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-400 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(236,72,153,0.4)] whitespace-nowrap"
            >
              <Crown className="w-4 h-4" />
              <span>Ir a Membresía VIP</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-200 font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              Cerrar
            </button>
          </div>
        </div>
      </ModalShell>
    );
  }

  const openOutfitUnlockConfirm = (outfit: (typeof OUTFIT_CATALOG)[number]) => {
    const displayName = heroGender === 'female' ? outfit.femaleName : outfit.maleName;
    const portraitUrl =
      assets.heroOutfitPortraits?.[outfit.id]?.[heroGender] ??
      assets.heroPortraitUrls[heroGender];
    const layers = heroGender === 'female' ? outfit.layersFemale : outfit.layersMale;
    setPendingPurchase({
      title: 'CONFIRMAR COMPRA · ATUENDO VIP',
      categoryLabel: 'VESTUARIO EXCLUSIVO',
      itemName: displayName,
      description: outfit.tagline,
      effects: layers,
      iconUrl: portraitUrl,
      currency: 'gems',
      unitCost: outfit.gemCost,
      currentBalance: gems,
      extraNote: 'El atuendo se desbloqueará permanentemente para tu entrenador.',
      onConfirm: () => onUnlockOutfit(outfit.id),
    });
  };

  const openAuraUnlockConfirm = (aura: (typeof AURA_CATALOG)[number]) => {
    setPendingPurchase({
      title: 'CONFIRMAR COMPRA · AURA POWER',
      categoryLabel: 'AURA ANIMADA VIP',
      itemName: aura.name,
      description: aura.tagline,
      effects: [
        'Visible alrededor de tu entrenador en el mapa de caza.',
        'También se muestra en tu tarjeta y ficha de entrenador.',
      ],
      previewNode: (
        <div
          className="w-11 h-11 rounded-xl border border-white/30"
          style={{
            background:
              aura.id === 'power_obsidian'
                ? 'radial-gradient(circle at 50% 60%, #e2e8f0 0%, #334155 24%, #090d16 58%, #020617 100%)'
                : aura.id === 'shadow_blue' || aura.id === 'shadow_red' || aura.id === 'shadow_fuchsia'
                  ? `radial-gradient(circle at 50% 60%, ${aura.coreHex} 0%, ${aura.secondaryHex} 28%, ${aura.primaryHex} 66%, #030712 100%)`
                  : `radial-gradient(circle at 50% 65%, ${aura.coreHex}, ${aura.secondaryHex} 50%, ${aura.primaryHex})`,
          }}
        />
      ),
      currency: 'gems',
      unitCost: aura.gemCost,
      currentBalance: gems,
      onConfirm: () => onUnlockAura?.(aura.id),
    });
  };

  const openBannerUnlockConfirm = (bn: (typeof HUD_BANNER_CATALOG)[number]) => {
    const bgUrl = bn.id !== 'default' ? assets.hudBannerUrls?.[bn.id] : undefined;
    setPendingPurchase({
      title: 'CONFIRMAR COMPRA · BANNER HUD',
      categoryLabel: 'BANNER ANIMADO VIP',
      itemName: bn.name,
      description: bn.tagline,
      effects: ['Personaliza el banner de tu perfil, vista previa VIP y HUD superior con animación continua.'],
      previewNode: bgUrl ? (
        <img src={bgUrl} alt={bn.name} className="w-full h-full object-cover rounded-lg" />
      ) : undefined,
      currency: 'gems',
      unitCost: bn.gemCost,
      currentBalance: gems,
      onConfirm: () => {
        onUnlockHeroBanner?.(bn.id);
        setPreviewBanner(bn.id);
      },
    });
  };

  const openBoxBagConfirm = (bag: (typeof BOX_BACKPACK_CATALOG)[number]) => {
    setPendingPurchase({
      title: 'CONFIRMAR COMPRA · MOCHILA VIP',
      categoryLabel: 'EXPANSIÓN DE CAJA PC',
      itemName: bag.name,
      description: bag.tagline,
      effects: [
        `Aumenta permanentemente la capacidad máxima de tu Caja de Reserva en +${bag.extraSlots} Pokémon.`,
        `Capacidad actual: ${maxBoxCapacity} → Nueva capacidad: ${maxBoxCapacity + bag.extraSlots}.`,
      ],
      previewNode: <BackpackVipIcon variant={bag.id} className="w-12 h-12" />,
      currency: 'gems',
      unitCost: bag.gemCost,
      currentBalance: gems,
      onConfirm: () => onBuyVipBoxBag?.(bag.id),
    });
  };

  const horseMountDef = VIP_MOUNT_CATALOG[0];

  const openHorseMountConfirm = () => {
    setPendingPurchase({
      title: 'CONFIRMAR COMPRA · MONTURA VIP',
      categoryLabel: 'MONTURA NAVIDEÑA EXCLUSIVA',
      itemName: horseMountDef.name,
      description: horseMountDef.tagline,
      effects: [
        '+28% Velocidad de viaje y caza sin estorbar a tu Pokémon compañero.',
        'Incluye silla festiva con acebo, riendas animadas y rastro de aura navideña.',
      ],
      previewNode: (
        <HorseMountPreviewCanvas
          assets={assets}
          heroGender={heroGender}
          heroOutfit={heroOutfit}
          facing="right"
          animate={false}
          width={76}
          height={66}
          scale={0.62}
        />
      ),
      currency: 'gems',
      unitCost: CHRISTMAS_HORSE_GEM_COST,
      currentBalance: gems,
      onConfirm: () => onBuyVipMount?.('christmas_horse'),
    });
  };

  const tabItems: { id: 'outfits' | 'bags_mounts' | 'held' | 'boosts'; label: string; icon: React.ReactNode }[] = [
    { id: 'outfits', label: 'Atuendos, Auras y Banners', icon: <Shirt className="w-3.5 h-3.5" /> },
    { id: 'bags_mounts', label: 'Mochilas y Monturas', icon: <Backpack className="w-3.5 h-3.5" /> },
    { id: 'held', label: 'Equipamiento Pokémon', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'boosts', label: 'Potenciadores VIP', icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  const horseUnlocked = unlockedMounts.includes('christmas_horse');

  return (
    <>
    <ModalShell
      title="TIENDA VIP"
      subtitle={`Saldo disponible: ${gems.toLocaleString('es-ES')} Gemas Rosadas · Atuendos, Banners, Mochilas, Montura Real y Equipo VIP`}
      variant="vip"
      icon={<VipCrestEmblem className="w-10 h-10" />}
      onClose={onClose}
      maxWidth="max-w-[1100px]"
    >
      {/* Premium VIP Cover Strip */}
      <div className="mb-4 p-3 rounded-2xl bg-gradient-to-r from-[#240d38]/90 via-[#121d42]/95 to-[#290c2b]/90 border border-amber-300/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {tabItems.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setVipShopTab(t.id)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
                vipShopTab === t.id
                  ? 'bg-gradient-to-r from-amber-300 via-pink-400 to-fuchsia-500 text-slate-950 border-amber-200 shadow-[0_0_16px_rgba(244,114,182,0.45)]'
                  : 'bg-slate-950/80 text-slate-200 border-amber-300/25 hover:border-amber-300/70 hover:text-amber-200'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/60 flex items-center gap-2 text-xs font-mono-num font-extrabold text-pink-200 shadow-[0_0_14px_rgba(236,72,153,0.25)] shrink-0">
          <PinkGemIcon className="w-4 h-4" />
          <span>{gems.toLocaleString('es-ES')} Gemas Rosadas</span>
        </div>
      </div>

      {vipShopTab === 'outfits' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Live 4-Direction Animated Sprite + Live Banner Preview */}
          <div className="md:col-span-5 md:sticky md:top-0 self-start p-4 rounded-2xl bg-gradient-to-b from-[#0b1d40] to-[#061124] border-2 border-amber-300/45 shadow-lg flex flex-col items-center justify-between gap-3">
            <div className="w-full flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onChangeHeroGender('male')}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                  heroGender === 'male'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                }`}
              >
                ♂ Entrenador Chico
              </button>
              <button
                type="button"
                onClick={() => onChangeHeroGender('female')}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                  heroGender === 'female'
                    ? 'bg-pink-400 text-slate-950 border-pink-200'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-pink-300'
                }`}
              >
                ♀ Entrenadora Chica
              </button>
            </div>

            <div className="w-full h-56 rounded-xl bg-gradient-to-b from-[#0b2749] via-[#081d38] to-[#051224] border-2 border-amber-300/40 flex items-center justify-center relative overflow-hidden shadow-inner">
              {previewBannerUrl ? (
                <div
                  className={`absolute inset-0 bg-cover bg-center ${previewBannerAnim}`}
                  style={{ backgroundImage: `url(${previewBannerUrl})` }}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-b from-[#0b2749] via-[#081d38] to-[#051224]" />
              )}
              {previewBanner === 'meteor_shower' && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <span className="animate-meteor-streak absolute top-4 left-1/4 w-14 h-[2px] rounded-full bg-gradient-to-r from-amber-200 via-orange-400 to-transparent" />
                  <span
                    className="animate-meteor-streak absolute top-10 left-2/3 w-16 h-[2px] rounded-full bg-gradient-to-r from-cyan-200 via-sky-400 to-transparent"
                    style={{ animationDelay: '0.95s' }}
                  />
                </div>
              )}
              {previewBanner === 'christmas_eve' && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <span className="animate-pulse absolute top-4 left-1/4 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_#fde047]" />
                  <span
                    className="animate-pulse absolute top-10 right-1/4 w-2 h-2 rounded-full bg-emerald-200 shadow-[0_0_10px_#34d399]"
                    style={{ animationDelay: '0.7s' }}
                  />
                  <span
                    className="animate-pulse absolute bottom-8 left-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#ffffff]"
                    style={{ animationDelay: '1.2s' }}
                  />
                </div>
              )}
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 62%, ${selectedDef.accentHex}33, rgba(3, 10, 24, 0.56) 72%)`,
                }}
              />
              <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between gap-1.5 pointer-events-none">
                <span className="px-2 py-0.5 rounded bg-slate-950/80 border border-amber-300/45 text-[9.5px] font-extrabold text-amber-200 truncate">
                  Banner: {previewBannerDef.name}
                </span>
                {previewOutfit === 'santa_noel' && (
                  <span className="px-2 py-0.5 rounded bg-rose-950/85 border border-rose-300/60 text-[9px] font-extrabold text-rose-100 shrink-0">
                    Aura Arcoíris Noel
                  </span>
                )}
              </div>
              <canvas
                ref={previewCanvasRef}
                width={200}
                height={208}
                className="relative z-10 pixelated mt-2"
              />
            </div>

            <div className="w-full grid grid-cols-4 gap-1.5">
              {dirButtons.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setFacing(d.id)}
                  className={`py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                    facing === d.id
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400/60'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="w-full p-3 rounded-xl bg-slate-950/80 border border-amber-300/25 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-amber-300 truncate">
                  {heroGender === 'female' ? selectedDef.femaleName : selectedDef.maleName}
                </span>
                {!selectedIsUnlocked && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pink-950/80 border border-pink-400/60 text-[10px] font-bold text-pink-200 shrink-0">
                    <PinkGemIcon className="w-3.5 h-3.5" />
                    <span>{selectedDef.gemCost}</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300">{selectedDef.tagline}</p>
              <ul className="pt-1 space-y-0.5 text-[10px] text-cyan-200">
                {(heroGender === 'female' ? selectedDef.layersFemale : selectedDef.layersMale).map(
                  (line) => (
                    <li key={line}>• {line}</li>
                  )
                )}
              </ul>
            </div>

            {selectedIsUnlocked ? (
              <button
                type="button"
                onClick={() => onSelectOutfit(selectedDef.id)}
                className={`w-full py-2 rounded-lg font-extrabold text-xs cursor-pointer transition-colors ${
                  selectedIsEquipped
                    ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                }`}
              >
                {selectedIsEquipped ? '✓ Atuendo Activo' : 'Equipar Atuendo'}
              </button>
            ) : (
              <button
                type="button"
                disabled={!selectedCanAfford}
                onClick={() => openOutfitUnlockConfirm(selectedDef)}
                className="w-full py-2 rounded-lg font-extrabold text-xs flex items-center justify-center gap-1.5 bg-gradient-to-r from-pink-500 to-fuchsia-500 hover:brightness-110 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white cursor-pointer disabled:cursor-not-allowed transition-all"
              >
                <PinkGemIcon className="w-4 h-4" />
                <span>Desbloquear ({selectedDef.gemCost} Gemas Rosadas)</span>
              </button>
            )}
          </div>

          {/* Selectable Outfit Cards + Power-Up Auras + Banners */}
          <div className="md:col-span-7 md:max-h-[62vh] md:overflow-y-auto md:pr-1.5 space-y-4">
            <div className="p-3.5 rounded-2xl bg-[#081732] border-2 border-cyan-400/35 space-y-2.5 shadow">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-cyan-400/20">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-300/60 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-cyan-300" />
                  </span>
                  <span className="font-display font-extrabold text-xs tracking-wider text-cyan-200 uppercase">
                    Auras Power VIP
                  </span>
                </div>
                <span className="text-[10px] text-amber-200/90 font-semibold">
                  Dorada y Sombras Ondulantes exclusivas
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AURA_CATALOG.map((aura) => {
                  const isUnlocked = aura.gemCost === 0 || unlockedAuras.includes(aura.id);
                  const isEquipped = isUnlocked && heroAura === aura.id;
                  const canAfford = gems >= aura.gemCost;
                  const inProfession = PROFESSION_MISSIONS.some(
                    (m) => m.category === 'aura' && m.rewardId === aura.id
                  );
                  const isShadowVariant =
                    aura.id === 'power_obsidian' ||
                    aura.id === 'shadow_blue' ||
                    aura.id === 'shadow_red' ||
                    aura.id === 'shadow_fuchsia';
                  return (
                    <button
                      key={aura.id}
                      type="button"
                      disabled={!isUnlocked && !canAfford}
                      onClick={() => {
                        if (isUnlocked) {
                          onSelectAura(aura.id);
                        } else {
                          openAuraUnlockConfirm(aura);
                        }
                      }}
                      className={`p-2 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                        isEquipped
                          ? 'bg-sky-900/60 border-amber-400 ring-1 ring-amber-400 cursor-pointer'
                          : isUnlocked || canAfford
                            ? 'bg-[#0a2140] border-cyan-500/30 hover:border-cyan-300 cursor-pointer'
                            : 'bg-[#08172b] border-slate-700/75 opacity-65 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-5 h-5 rounded-md border shrink-0 ${
                            isShadowVariant ? 'border-slate-300/75' : 'border-white/25'
                          }`}
                          style={{
                            background:
                              aura.id === 'none'
                                ? 'linear-gradient(135deg, #1e293b, #334155)'
                                : aura.id === 'power_obsidian'
                                  ? 'radial-gradient(circle at 50% 60%, #e2e8f0 0%, #334155 24%, #090d16 58%, #020617 100%)'
                                  : isShadowVariant
                                    ? `radial-gradient(circle at 50% 60%, ${aura.coreHex} 0%, ${aura.secondaryHex} 28%, ${aura.primaryHex} 66%, #030712 100%)`
                                    : `radial-gradient(circle at 50% 65%, ${aura.coreHex}, ${aura.secondaryHex} 50%, ${aura.primaryHex})`,
                          }}
                        />
                        <span className="font-display font-bold text-[11px] text-white leading-tight truncate">
                          {aura.name}
                        </span>
                      </div>
                      <p className="text-[9.5px] text-slate-300 leading-snug line-clamp-2">
                        {aura.tagline}
                      </p>
                      <div className="flex items-center justify-between gap-1 flex-wrap">
                        {isUnlocked ? (
                          <span
                            className={`inline-block px-1.5 py-0.5 rounded border text-[9px] font-bold ${
                              isEquipped
                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                                : aura.badgeClass
                            }`}
                          >
                            {isEquipped ? '✓ ACTIVA' : 'EQUIPAR'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border bg-pink-950/85 border-pink-400/70 text-[9px] font-extrabold text-pink-200">
                            <PinkGemIcon className="w-3 h-3" />
                            <span>{aura.gemCost} Gemas</span>
                          </span>
                        )}
                        {aura.gemCost > 0 && (
                          <span
                            className={`text-[8.5px] font-bold ${
                              inProfession ? 'text-emerald-300' : 'text-pink-300'
                            }`}
                          >
                            {inProfession ? 'También en Estilista' : 'Exclusiva Gemas'}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {(onSelectHeroBanner || onUnlockHeroBanner) && (
              <div className="p-3.5 rounded-2xl bg-[#081732] border-2 border-amber-400/45 space-y-2.5 shadow">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-amber-400/25">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-300/70 flex items-center justify-center">
                      <Crown className="w-4 h-4 text-amber-300" />
                    </span>
                    <span className="font-display font-extrabold text-xs tracking-wider text-amber-200 uppercase">
                      Banners Ilustrativos HUD (Vista Previa en Vivo)
                    </span>
                  </div>
                  <span className="text-[10px] text-pink-200 font-bold">
                    Toca para previsualizar o comprar
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {HUD_BANNER_CATALOG.map((bn) => {
                    const isUnlocked =
                      bn.gemCost === 0 || unlockedBanners.includes(bn.id);
                    const isEquipped = isUnlocked && heroBanner === bn.id;
                    const isPreviewed = previewBanner === bn.id;
                    const canAfford = gems >= bn.gemCost;
                    const bgUrl = bn.id !== 'default' ? assets.hudBannerUrls?.[bn.id] : undefined;
                    const inProfession = PROFESSION_MISSIONS.some(
                      (m) => m.category === 'banner' && m.rewardId === bn.id
                    );
                    const animClass =
                      bn.id === 'blizzard' || bn.id === 'dark_storm'
                        ? 'animate-hud-banner-flash'
                        : bn.id === 'meteor_shower'
                          ? 'animate-hud-banner-meteor'
                          : bn.id !== 'default'
                            ? 'animate-hud-banner-drift'
                            : '';
                    return (
                      <div
                        key={bn.id}
                        onClick={() => setPreviewBanner(bn.id)}
                        className={`relative overflow-hidden p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 min-h-[88px] cursor-pointer ${
                          isEquipped
                            ? 'border-amber-400 ring-1 ring-amber-400'
                            : isPreviewed
                              ? 'border-cyan-300 ring-1 ring-cyan-300'
                              : 'border-cyan-500/35 hover:border-pink-300'
                        }`}
                      >
                        {bgUrl ? (
                          <div
                            className={`absolute inset-0 bg-cover bg-center ${animClass}`}
                            style={{ backgroundImage: `url(${bgUrl})` }}
                          />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-r from-[#071830] via-[#0b2749] to-[#071830]" />
                        )}
                        {bn.id === 'meteor_shower' && (
                          <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <span className="animate-meteor-streak absolute top-1 left-1/3 w-10 h-[2px] rounded-full bg-gradient-to-r from-amber-200 via-orange-400 to-transparent" />
                            <span
                              className="animate-meteor-streak absolute top-3 left-2/3 w-12 h-[2px] rounded-full bg-gradient-to-r from-cyan-200 via-sky-400 to-transparent"
                              style={{ animationDelay: '1.1s' }}
                            />
                          </div>
                        )}
                        {bn.id === 'christmas_eve' && (
                          <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <span className="animate-pulse absolute top-2 left-1/4 w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_#fde047]" />
                            <span
                              className="animate-pulse absolute bottom-3 right-1/4 w-1.5 h-1.5 rounded-full bg-emerald-200 shadow-[0_0_8px_#34d399]"
                              style={{ animationDelay: '0.7s' }}
                            />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-slate-950/60" />
                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-xs text-white drop-shadow truncate">
                            {bn.name}
                          </span>
                          {isUnlocked ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewBanner(bn.id);
                                onSelectHeroBanner?.(bn.id);
                              }}
                              className={`px-2 py-0.5 rounded border text-[9px] font-extrabold shrink-0 cursor-pointer ${
                                isEquipped
                                  ? 'bg-emerald-500/35 border-emerald-300 text-emerald-100'
                                  : bn.accentClass
                              }`}
                            >
                              {isEquipped ? '✓ ACTIVO' : 'EQUIPAR'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewBanner(bn.id);
                                openBannerUnlockConfirm(bn);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-pink-950/90 hover:bg-pink-800/90 disabled:opacity-55 border-pink-400/80 text-[9px] font-extrabold text-pink-200 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <PinkGemIcon className="w-3 h-3" />
                              <span>{bn.gemCost} · COMPRAR</span>
                            </button>
                          )}
                        </div>
                        <p className="relative z-10 text-[10px] text-slate-200/95 leading-snug line-clamp-2 drop-shadow">
                          {bn.tagline}
                        </p>
                        <div className="relative z-10 flex items-center justify-between gap-1 text-[9px] font-extrabold drop-shadow">
                          <span className="text-cyan-200">
                            {isPreviewed ? '👁 En vista previa' : 'Clic para previsualizar'}
                          </span>
                          {bn.gemCost > 0 && (
                            <span className={inProfession ? 'text-emerald-300' : 'text-pink-300'}>
                              {inProfession ? 'También en Estilista' : 'Exclusivo Gemas'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-[#081732] border-2 border-pink-400/35 space-y-2.5 shadow">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-pink-400/20">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-pink-500/20 border border-pink-300/60 flex items-center justify-center">
                    <Shirt className="w-4 h-4 text-pink-300" />
                  </span>
                  <span className="font-display font-extrabold text-xs tracking-wider text-pink-200 uppercase">
                    Catálogo de Atuendos Exclusivos
                  </span>
                </div>
                <span className="text-[10px] text-slate-300 font-semibold">
                  Incluye Traje Navidad con Aura Arcoíris
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
                {OUTFIT_CATALOG.map((outfit) => {
                  const isUnlocked = outfit.gemCost === 0 || unlockedOutfits.includes(outfit.id);
                  const isEquipped = isUnlocked && heroOutfit === outfit.id;
                  const isPreviewed = previewOutfit === outfit.id;
                  const canAfford = gems >= outfit.gemCost;
                  const displayName = heroGender === 'female' ? outfit.femaleName : outfit.maleName;
                  const portraitUrl =
                    assets.heroOutfitPortraits?.[outfit.id]?.[heroGender] ??
                    assets.heroPortraitUrls[heroGender];
                  const layers = heroGender === 'female' ? outfit.layersFemale : outfit.layersMale;

                  return (
                    <div
                      key={outfit.id}
                      onClick={() => setPreviewOutfit(outfit.id)}
                      className={`p-3 rounded-xl border flex flex-col justify-between gap-2 cursor-pointer transition-all ${
                        isEquipped
                          ? 'bg-sky-900/55 border-amber-400 ring-1 ring-amber-400'
                          : isPreviewed
                            ? 'bg-[#0c274d] border-cyan-300'
                            : 'bg-[#0a2140] border-cyan-500/35 hover:border-cyan-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="w-12 h-12 rounded-xl bg-slate-950/85 border border-white/15 flex items-center justify-center p-1 shrink-0">
                          <img
                            src={portraitUrl}
                            alt={displayName}
                            className="w-10 h-10 object-contain pixelated"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-display font-bold text-xs text-white truncate">
                              {displayName}
                            </span>
                          </div>
                          {isUnlocked ? (
                            <span
                              className={`inline-block mt-1 px-2 py-0.5 rounded border text-[9px] font-bold ${outfit.badgeClass}`}
                            >
                              {isEquipped ? 'EQUIPADO' : 'DISPONIBLE'}
                            </span>
                          ) : (
                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[9px] font-bold bg-pink-950/80 border-pink-400/65 text-pink-200">
                                <PinkGemIcon className="w-3 h-3" />
                                <span>{outfit.gemCost} Gemas Rosadas</span>
                              </span>
                              <span
                                className={`text-[9px] font-bold ${
                                  PROFESSION_MISSIONS.some(
                                    (m) => m.category === 'outfit' && m.rewardId === outfit.id
                                  )
                                    ? 'text-emerald-300'
                                    : 'text-pink-300'
                                }`}
                              >
                                {PROFESSION_MISSIONS.some(
                                  (m) => m.category === 'outfit' && m.rewardId === outfit.id
                                )
                                  ? 'También en Estilista'
                                  : 'Exclusivo Gemas'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="text-[10.5px] text-slate-300 leading-snug line-clamp-2">
                        {outfit.tagline}
                      </p>

                      <div className="space-y-0.5 text-[9.5px] text-slate-300 bg-slate-950/60 rounded-lg p-2 border border-white/5">
                        {layers.map((l) => (
                          <div key={l} className="truncate text-cyan-200/90">
                            • {l}
                          </div>
                        ))}
                      </div>

                      {isUnlocked ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewOutfit(outfit.id);
                            onSelectOutfit(outfit.id);
                          }}
                          className={`w-full py-1.5 rounded-lg font-extrabold text-[11px] cursor-pointer transition-colors ${
                            isEquipped
                              ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
                              : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          }`}
                        >
                          {isEquipped ? '✓ Atuendo Activo' : 'Equipar Atuendo'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewOutfit(outfit.id);
                            openOutfitUnlockConfirm(outfit);
                          }}
                          className="w-full py-1.5 rounded-lg font-extrabold text-[11px] flex items-center justify-center gap-1.5 bg-pink-500 hover:bg-pink-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 cursor-pointer disabled:cursor-not-allowed transition-colors"
                        >
                          <PinkGemIcon className="w-3.5 h-3.5" />
                          <span>Desbloquear ({outfit.gemCost} Gemas)</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {vipShopTab === 'bags_mounts' && (
        <div className="space-y-4">
          {/* Mochilas de Almacenamiento VIP */}
          <div className="p-4 rounded-2xl bg-[#081732] border-2 border-cyan-400/45 space-y-3 shadow">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-cyan-400/20">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-300/70 flex items-center justify-center">
                  <Backpack className="w-4 h-4 text-cyan-300" />
                </span>
                <div>
                  <h3 className="font-display font-extrabold text-sm text-cyan-200 uppercase tracking-wide">
                    Mochilas de Almacenamiento (Caja PC)
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Tu Caja PC base tiene límite de {BOX_BASE_CAPACITY} Pokémon. Compra ambas mochilas para ampliarla hasta {getMaxBoxCapacity(['box_bag_50', 'box_bag_100'])}.
                  </p>
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-400/50 text-xs font-mono-num font-extrabold text-cyan-200">
                Caja Actual: {boxUsedCount} / {maxBoxCapacity}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {BOX_BACKPACK_CATALOG.map((bag) => {
                const owned = unlockedBoxBags.includes(bag.id);
                const canAfford = gems >= bag.gemCost;
                return (
                  <div
                    key={bag.id}
                    className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 transition-all ${
                      owned
                        ? 'bg-emerald-950/30 border-emerald-400/65'
                        : `bg-gradient-to-br from-[#0b2345] to-[#081833] ${bag.id === 'box_bag_100' ? 'border-amber-400/65' : 'border-cyan-400/65'}`
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-20 h-20 rounded-2xl bg-slate-950/90 border-2 border-amber-300/45 flex items-center justify-center p-1.5 shrink-0 shadow-inner">
                        <BackpackVipIcon variant={bag.id} className="w-16 h-16 drop-shadow" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display font-extrabold text-sm text-white truncate">
                            {bag.name}
                          </h4>
                          <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/65 text-[10px] font-mono-num font-extrabold text-amber-200 shrink-0">
                            +{bag.extraSlots} Slots
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">{bag.tagline}</p>
                        <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-cyan-200 pt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Permanente · Se suma a tu Caja de Reserva</span>
                        </div>
                      </div>
                    </div>

                    {owned ? (
                      <div className="w-full py-2 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-200 font-extrabold text-xs text-center">
                        ✓ Mochila Adquirida (+{bag.extraSlots} Espacios Activos)
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford || !onBuyVipBoxBag}
                        onClick={() => openBoxBagConfirm(bag)}
                        className="w-full py-2 rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-500 hover:brightness-110 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(236,72,153,0.3)]"
                      >
                        <PinkGemIcon className="w-4 h-4" />
                        <span>Comprar Mochila ({bag.gemCost} Gemas Rosadas)</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Montura VIP: Caballo Navideño Real */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#210d2a] via-[#101c3d] to-[#0a2138] border-2 border-amber-300/60 space-y-3 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-amber-300/25">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-300/75 flex items-center justify-center">
                  <Crown className="w-4 h-4 text-amber-300" />
                </span>
                <div>
                  <h3 className="font-display font-extrabold text-sm text-amber-200 uppercase tracking-wide">
                    Montura Exclusiva VIP · {horseMountDef.name}
                  </h3>
                  <p className="text-[11px] text-rose-100/90">
                    Corcel festivo con silla carmesí y oro, acebo, riendas y rastro luminoso navideño.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-pink-950/85 border border-pink-400/70 text-xs font-extrabold text-pink-200">
                <PinkGemIcon className="w-3.5 h-3.5" />
                <span>{CHRISTMAS_HORSE_GEM_COST} Gemas Rosadas</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5 p-3 rounded-xl bg-slate-950/80 border border-amber-300/35 flex flex-col items-center gap-2">
                <HorseMountPreviewCanvas
                  assets={assets}
                  heroGender={heroGender}
                  heroOutfit={heroOutfit}
                  facing={horseFacing}
                  animate
                  width={220}
                  height={126}
                  scale={1.1}
                />
                <div className="w-full grid grid-cols-4 gap-1">
                  {dirButtons.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setHorseFacing(d.id)}
                      className={`py-1 rounded text-[10px] font-bold border cursor-pointer ${
                        horseFacing === d.id
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-7 space-y-3">
                <p className="text-xs text-slate-200 leading-relaxed">
                  {horseMountDef.tagline}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-xl bg-slate-950/75 border border-cyan-400/30 text-cyan-200 font-semibold">
                    ⚡ +28% Velocidad de viaje y caza activa
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/75 border border-amber-300/35 text-amber-200 font-semibold">
                    ✨ Rastro navideño de aurora y destellos dorados
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/75 border border-rose-400/35 text-rose-200 font-semibold">
                    🐎 Animación fluida en 4 direcciones con riendas
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/75 border border-emerald-400/35 text-emerald-200 font-semibold">
                    🤝 Compatible con tu Pokémon compañero
                  </div>
                </div>

                {horseUnlocked ? (
                  <button
                    type="button"
                    onClick={() =>
                      onEquipMount?.(
                        equippedMount === 'christmas_horse' ? 'none' : 'christmas_horse'
                      )
                    }
                    className={`w-full py-2.5 rounded-xl font-extrabold text-xs cursor-pointer transition-colors ${
                      equippedMount === 'christmas_horse'
                        ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    {equippedMount === 'christmas_horse'
                      ? '✓ Caballo Equipado (Clic para Desmontar)'
                      : 'Equipar Caballo Navideño Real'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={gems < CHRISTMAS_HORSE_GEM_COST || !onBuyVipMount}
                    onClick={openHorseMountConfirm}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-pink-500 to-fuchsia-500 hover:brightness-110 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-slate-950 disabled:border disabled:border-slate-700 font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-[0_0_20px_rgba(251,191,36,0.3)]"
                  >
                    <PinkGemIcon className="w-4 h-4" />
                    <span>Desbloquear Caballo Navideño ({CHRISTMAS_HORSE_GEM_COST} Gemas Rosadas)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {vipShopTab === 'held' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-[#081732] border-2 border-amber-400/40 text-xs text-slate-200 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-300/60 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-amber-300" />
            </span>
            <span>
              Compra <strong className="text-amber-300">Equipamiento de Combate</strong> con <strong className="text-pink-300">Gemas Rosadas</strong>. Una vez en tu Mochila podrás equiparlos en las 2 ranuras de cualquier Pokémon.
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {HELD_ITEM_ORDER.map((id) => {
              const def = HELD_ITEMS_CATALOG[id];
              const owned = inventory.heldItems[id] ?? 0;
              const canAfford = gems >= def.gemCost;
              return (
                <div
                  key={id}
                  className="p-3.5 rounded-xl bg-[#0a2140] border-2 border-amber-400/45 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-950/85 border border-white/15 flex items-center justify-center p-1.5 shrink-0">
                      <img src={assets.heldUrls[id]} alt={def.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display font-bold text-xs text-white truncate">{def.name}</span>
                        <span className="font-mono-num text-[10px] font-extrabold text-cyan-300 shrink-0">
                          x{owned}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-emerald-300 mt-0.5">{def.shortEffect}</div>
                      <p className="text-[10.5px] text-slate-300 mt-1 leading-snug">{def.description}</p>
                      <div
                        className={`text-[9.5px] font-bold mt-1 ${
                          PROFESSION_MISSIONS.some(
                            (m) => m.category === 'held' && m.rewardId === id
                          )
                            ? 'text-amber-300'
                            : 'text-pink-300'
                        }`}
                      >
                        {PROFESSION_MISSIONS.some(
                          (m) => m.category === 'held' && m.rewardId === id
                        )
                          ? 'También forjable en Inventor'
                          : 'Exclusivo Gemas Rosadas'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() =>
                      setPendingPurchase({
                        title: 'CONFIRMAR COMPRA · EQUIPAMIENTO',
                        categoryLabel: 'OBJETO EQUIPABLE VIP',
                        itemName: def.name,
                        description: def.description,
                        effects: [
                          def.shortEffect,
                          'Se guarda en tu Mochila para equipar en tus Pokémon.',
                        ],
                        iconUrl: assets.heldUrls[id],
                        currency: 'gems',
                        unitCost: def.gemCost,
                        currentBalance: gems,
                        ownedCount: owned,
                        allowQuantity: true,
                        maxQty: 20,
                        onConfirm: (qty) => onBuyHeldItemVip(id, qty),
                      })
                    }
                    className="w-full py-2 rounded-lg bg-pink-500 hover:bg-pink-400 disabled:bg-slate-800 disabled:text-slate-500 text-white disabled:border disabled:border-slate-700 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <PinkGemIcon className="w-4 h-4" />
                    <span>Comprar ({def.gemCost} Gemas Rosadas)</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {vipShopTab === 'boosts' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-[#081732] border-2 border-pink-400/45 text-xs text-slate-200 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-pink-500/20 border border-pink-300/60 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-pink-300" />
            </span>
            <span>
              Los <strong className="text-pink-300">Potenciadores (Boosts)</strong> solo se consiguen aquí en <strong className="text-white">Tienda VIP</strong>, en el <strong className="text-amber-300">VIP</strong> o en el <strong className="text-cyan-300">Pase de Temporada</strong>. Se guardan en tu Mochila para activarlos cuando quieras.
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {BOOST_ORDER.map((id) => {
              const def = BOOST_CATALOG[id];
              const owned = inventory.boosts?.[id] ?? 0;
              const activeSlot = activeBoosts[def.kind];
              const isRunning = Boolean(activeSlot && activeSlot.expiresAt > Date.now());
              const canAfford = gems >= def.gemCost;
              return (
                <div
                  key={id}
                  className={`p-3.5 rounded-xl bg-[#0a2140] border-2 flex flex-col justify-between gap-3 ${def.accentClass}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="relative w-12 h-12 rounded-xl bg-slate-950/85 border border-white/15 flex items-center justify-center p-1.5 shrink-0">
                      <img src={assets.boostUrls[def.kind]} alt={def.name} className="w-full h-full object-contain" />
                      <span className="font-mono-num absolute -bottom-1 -right-1 px-1 rounded bg-slate-950 border border-amber-400 text-[9px] font-extrabold text-amber-300">
                        {def.tierBadge}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display font-bold text-xs text-white truncate">{def.name}</span>
                        <span className="font-mono-num text-[10px] font-extrabold text-cyan-300 shrink-0">
                          x{owned}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-amber-300 mt-0.5">
                        Duración: {def.tierBadge} {isRunning ? '· Activo' : ''}
                      </div>
                      <p className="text-[10.5px] text-slate-300 mt-1 leading-snug">{def.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() =>
                      setPendingPurchase({
                        title: 'CONFIRMAR COMPRA · POTENCIADOR',
                        categoryLabel: 'BOOST VIP',
                        itemName: def.name,
                        description: def.description,
                        effects: [
                          `Duración por unidad: ${def.tierBadge}`,
                          'Se guarda en Mochila → Potenciadores para activarlo cuando quieras.',
                        ],
                        iconUrl: assets.boostUrls[def.kind],
                        currency: 'gems',
                        unitCost: def.gemCost,
                        currentBalance: gems,
                        ownedCount: owned,
                        allowQuantity: true,
                        maxQty: 20,
                        onConfirm: (qty) => onBuyBoostVip(id, qty),
                      })
                    }
                    className="w-full py-2 rounded-lg bg-pink-500 hover:bg-pink-400 disabled:bg-slate-800 disabled:text-slate-500 text-white disabled:border disabled:border-slate-700 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <PinkGemIcon className="w-4 h-4" />
                    <span>Comprar ({def.gemCost} Gemas Rosadas)</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ModalShell>
    <PurchaseConfirmModal
      assets={assets}
      request={pendingPurchase}
      onCancel={() => setPendingPurchase(null)}
    />
    </>
  );
};

export const VipModal: React.FC<{
  assets: LoadedGameAssets;
  gems: number;
  vipState: VipState;
  currentDay: number;
  onBuyVipTier: (tierId: VipTierId, days: VipDurationDays) => void;
  onClaimVipDaily: () => void;
  onOpenVipShop?: () => void;
  onClose: () => void;
}> = ({
  assets,
  gems,
  vipState,
  currentDay,
  onBuyVipTier,
  onClaimVipDaily,
  onOpenVipShop,
  onClose,
}) => {
  const [selectedDurations, setSelectedDurations] = useState<Record<VipTierId, VipDurationDays>>({
    bronze: 30,
    gold: 30,
    diamond: 30,
  });
  const [pendingPurchase, setPendingPurchase] = useState<PurchaseConfirmRequest | null>(null);

  const nowMs = Date.now();
  const tierOrder: Record<VipTierId, number> = { bronze: 1, gold: 2, diamond: 3 };
  const isVipActive = Boolean(vipState.activeTier && vipState.expiresAt > nowMs);
  const activeRank = isVipActive && vipState.activeTier ? tierOrder[vipState.activeTier] : 0;
  const activeTierDef = isVipActive
    ? VIP_TIERS_CATALOG.find((t) => t.id === vipState.activeTier) ?? null
    : null;
  const remainingMs = isVipActive ? Math.max(0, vipState.expiresAt - nowMs) : 0;
  const dailyAvailable = Boolean(activeTierDef && vipState.claimedDailyDay < currentDay);

  const renderRewardChip = (rw: BattlePassRewardDef, key: string) => {
    let iconUrl = assets.dockIconUrls.bag;
    if (rw.kind === 'ball') iconUrl = assets.itemUrls[rw.ball] ?? iconUrl;
    else if (rw.kind === 'potion') iconUrl = assets.itemUrls.potion;
    else if (rw.kind === 'stone') iconUrl = assets.stoneUrls[rw.stoneId] ?? iconUrl;
    else if (rw.kind === 'berry') iconUrl = assets.berryUrls[rw.berryId] ?? iconUrl;
    else if (rw.kind === 'held') iconUrl = assets.heldUrls[rw.heldId] ?? iconUrl;
    else if (rw.kind === 'boost') iconUrl = assets.boostUrls[BOOST_CATALOG[rw.boostId].kind];
    else if (rw.kind === 'master_key') iconUrl = assets.masterKeyUrl;
    else if (rw.kind === 'tm') {
      const tm = TM_BY_ID[rw.tmId];
      if (tm) iconUrl = resolveSkillIconUrl(assets, tm.id, tm.element);
    }

    return (
      <div
        key={key}
        className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-950/85 border border-white/10 text-[10px]"
      >
        {rw.kind === 'gold' ? (
          <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
        ) : rw.kind === 'gems' ? (
          <PinkGemIcon className="w-3.5 h-3.5" />
        ) : (
          <img src={iconUrl} alt={rw.label} className="w-4 h-4 object-contain shrink-0" />
        )}
        <span className="text-slate-100 font-semibold truncate">{rw.label}</span>
      </div>
    );
  };

  return (
    <>
    <ModalShell
      title="MEMBRESÍA VIP POKEIDLEVE"
      subtitle={`Tus Gemas Rosadas: ${gems.toLocaleString('es-ES')} · Elige planes de 7, 30 o 60 días · Desbloquea Tienda VIP e Insignia en tu nick`}
      icon={<img src={assets.dockIconUrls.sub_vip} alt="VIP" className="w-full h-full object-contain drop-shadow" />}
      onClose={onClose}
      maxWidth="max-w-[1100px]"
    >
      <div className="space-y-4">
        {/* Active VIP Status & Daily Chest */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/55 via-[#0a2140] to-pink-950/45 border border-amber-400/55 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {activeTierDef ? (
              <img
                src={assets.vipTierUrls[activeTierDef.id]}
                alt={activeTierDef.name}
                className="w-12 h-12 object-contain rounded-xl bg-slate-950/80 p-1 border border-amber-400/60 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-slate-950/80 border border-slate-700 flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6 text-slate-400" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {activeTierDef ? (
                  <>
                    <VipBadge tier={activeTierDef.id} assets={assets} />
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                      ACTIVO · {formatDurationCompact(remainingMs)} restantes
                    </span>
                  </>
                ) : (
                  <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-amber-300">
                    SIN MEMBRESÍA VIP ACTIVA
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-200 mt-1">
                {activeTierDef
                  ? `Bonos activos: +${activeTierDef.goldBonusPct}% Oro · +${activeTierDef.expBonusPct}% EXP · +${activeTierDef.captureBonusPct}% Captura · +${activeTierDef.shinyBonusPct}% Shiny · Tienda VIP y Auto-Captura habilitadas`
                  : 'Compra cualquier rango (7, 30 o 60 días) para habilitar al instante la Tienda VIP, la Auto-Captura del Helper (Normal y Shiny) y la insignia Vip con corona junto a tu nick.'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/90 border border-pink-400/50 flex items-center gap-1.5 text-xs font-mono-num font-extrabold text-pink-200">
              <PinkGemIcon className="w-4 h-4" />
              <span>{gems.toLocaleString('es-ES')}</span>
            </div>
            {activeTierDef && onOpenVipShop && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenVipShop();
                }}
                className="px-3 py-2 rounded-lg bg-pink-500 hover:bg-pink-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Shirt className="w-3.5 h-3.5" />
                <span>Abrir Tienda VIP</span>
              </button>
            )}
            {activeTierDef && (
              <button
                type="button"
                disabled={!dailyAvailable}
                onClick={onClaimVipDaily}
                className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Gift className="w-4 h-4" />
                <span>{dailyAvailable ? 'Reclamar Cofre Diario VIP' : 'Cofre Diario Reclamado'}</span>
              </button>
            )}
          </div>
        </div>

        {/* 3 VIP Tier Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {VIP_TIERS_CATALOG.map((tier) => {
            const rank = tierOrder[tier.id];
            const isHigherOwned = activeRank > rank;
            const isCurrent = isVipActive && vipState.activeTier === tier.id;
            const chosenDays = selectedDurations[tier.id] ?? 30;
            const selectedOpt =
              tier.durationOptions.find((d) => d.days === chosenDays) ?? tier.durationOptions[1];
            const canAfford = gems >= selectedOpt.gemCost;
            const dailyBallLabel = BALL_CONFIG[tier.dailyReward.balls.kind].label;
            const dailyBoostDef = tier.dailyReward.boostId
              ? BOOST_CATALOG[tier.dailyReward.boostId]
              : null;

            return (
              <div
                key={tier.id}
                className={`p-4 rounded-2xl border-2 bg-gradient-to-b ${tier.accentBg} flex flex-col justify-between gap-3.5 transition-all ${
                  isCurrent ? `${tier.accentBorder} ring-2 ring-amber-300/60` : tier.accentBorder
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-2xl bg-slate-950/90 border border-white/15 p-1.5 flex items-center justify-center shrink-0 shadow-lg">
                      <img
                        src={assets.vipTierUrls[tier.id]}
                        alt={tier.name}
                        className="w-full h-full object-contain drop-shadow"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-cyan-300">
                          {tier.badgeLabel}
                        </span>
                        <VipBadge tier={tier.id} assets={assets} compact />
                      </div>
                      <div className={`font-display font-extrabold text-base mt-0.5 ${tier.textClass}`}>
                        {tier.name}
                      </div>
                      <div className="text-[11px] text-slate-300 leading-snug">{tier.subtitle}</div>
                    </div>
                  </div>

                  {/* Duration Selector (7d / 30d / 60d) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-300">
                      <span>ELIGE DURACIÓN DEL PLAN</span>
                      <span className="font-mono-num text-pink-200 flex items-center gap-1">
                        <PinkGemIcon className="w-3.5 h-3.5" />
                        <span>{selectedOpt.gemCost} Gemas</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {tier.durationOptions.map((opt) => {
                        const activeOpt = opt.days === selectedOpt.days;
                        return (
                          <button
                            key={opt.days}
                            type="button"
                            onClick={() =>
                              setSelectedDurations((prev) => ({
                                ...prev,
                                [tier.id]: opt.days,
                              }))
                            }
                            className={`py-1.5 px-1.5 rounded-lg border text-center cursor-pointer transition-all ${
                              activeOpt
                                ? 'bg-pink-500/25 border-pink-300 text-white ring-1 ring-pink-300/70'
                                : 'bg-slate-950/80 border-slate-700 text-slate-300 hover:border-pink-400/60'
                            }`}
                          >
                            <div className="text-[10.5px] font-extrabold leading-tight">
                              {opt.shortLabel === '7d' ? '7 Días' : opt.shortLabel === '30d' ? '30 Días' : '60 Días'}
                            </div>
                            <div className="font-mono-num text-[10px] font-bold text-pink-300 mt-0.5 flex items-center justify-center gap-0.5">
                              <span>{opt.gemCost}</span>
                              <PinkGemIcon className="w-3 h-3" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Passive Perks */}
                  <div className="grid grid-cols-2 gap-1.5 p-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-[10px] font-bold">
                    <span className="text-amber-300">+{tier.goldBonusPct}% Oro en Caza</span>
                    <span className="text-cyan-300">+{tier.expBonusPct}% EXP Pokémon</span>
                    <span className="text-emerald-300">+{tier.captureBonusPct}% Tasa Captura</span>
                    <span className="text-pink-300">+{tier.shinyBonusPct}% Aparición Shiny</span>
                  </div>

                  {/* Detailed Tier Benefits */}
                  <ul className="space-y-1 px-2.5 py-2 rounded-xl bg-slate-950/60 border border-cyan-500/25 text-[10.5px] text-slate-200">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-1.5 leading-snug">
                        <Check className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Daily Chest preview */}
                  <div className="text-[10.5px] text-amber-200 font-semibold px-2.5 py-1.5 rounded-lg bg-amber-950/35 border border-amber-400/30 flex items-center gap-2">
                    <img
                      src={assets.itemUrls[tier.dailyReward.balls.kind]}
                      alt={dailyBallLabel}
                      className="w-4 h-4 object-contain shrink-0"
                    />
                    <span>
                      Cofre Diario: +{tier.dailyReward.gold.toLocaleString('es-ES')} Oro · +{tier.dailyReward.balls.amount} {dailyBallLabel} · +{tier.dailyReward.superPotions} Súper Poción{dailyBoostDef ? ` · +1 ${dailyBoostDef.shortLabel}` : ''}
                    </span>
                  </div>

                  {/* Instant Pack Rewards with detailed icons */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-extrabold text-cyan-300 uppercase">
                      Pack de Bienvenida + Tienda VIP
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {tier.rewards.map((rw, idx) => renderRewardChip(rw, `${tier.id}-rw-${idx}`))}
                    </div>
                  </div>
                </div>

                {isHigherOwned ? (
                  <div className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-extrabold text-xs flex items-center justify-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>Rango Superior Activo</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() =>
                      setPendingPurchase({
                        title: isCurrent ? 'EXTENDER MEMBRESÍA VIP' : 'ACTIVAR MEMBRESÍA VIP',
                        categoryLabel: `${tier.name.toUpperCase()} · ${selectedOpt.days} DÍAS`,
                        itemName: `${tier.name} (${selectedOpt.days} Días)`,
                        description: tier.subtitle,
                        effects: [
                          `+${tier.goldBonusPct}% Oro · +${tier.expBonusPct}% EXP · +${tier.captureBonusPct}% Captura · +${tier.shinyBonusPct}% Shiny`,
                          ...tier.perks.slice(0, 3),
                        ],
                        iconUrl: assets.vipTierUrls[tier.id],
                        currency: 'gems',
                        unitCost: selectedOpt.gemCost,
                        currentBalance: gems,
                        extraNote: isCurrent
                          ? `Se sumarán +${selectedOpt.days} días adicionales a tu rango VIP actual.`
                          : 'Desbloquea inmediatamente la Tienda VIP, Auto-Captura y tu Pack de Bienvenida.',
                        confirmLabel: isCurrent
                          ? `Extender +${selectedOpt.shortLabel} (${selectedOpt.gemCost} Gemas)`
                          : `Activar ${selectedOpt.shortLabel} (${selectedOpt.gemCost} Gemas)`,
                        onConfirm: () => onBuyVipTier(tier.id, selectedOpt.days),
                      })
                    }
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-pink-500 to-amber-400 hover:brightness-110 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(236,72,153,0.3)] whitespace-nowrap"
                  >
                    <PinkGemIcon className="w-4 h-4" />
                    <span>
                      {isCurrent
                        ? `Extender +${selectedOpt.shortLabel} (${selectedOpt.gemCost} Gemas)`
                        : `Activar ${selectedOpt.shortLabel} (${selectedOpt.gemCost} Gemas)`}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ModalShell>
    <PurchaseConfirmModal
      assets={assets}
      request={pendingPurchase}
      onCancel={() => setPendingPurchase(null)}
    />
    </>
  );
};

const SantaCandyIllustration: React.FC<{ kind: SantaCandyKind; className?: string }> = ({
  kind,
  className = 'w-14 h-14',
}) => {
  const uid = kind;
  const bgStops =
    kind === 'candy_mint'
      ? ['#134e4a', '#052e2b']
      : kind === 'candy_star'
        ? ['#422006', '#1e102f']
        : ['#3b0764', '#082f49'];

  return (
    <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
      <defs>
        <pattern
          id={`xmasStripe-${uid}`}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="5" height="10" fill="#dc2626" />
          <rect x="5" width="3" height="10" fill="#f8fafc" />
          <rect x="8" width="2" height="10" fill="#15803d" />
        </pattern>
        <radialGradient id={`xmasBg-${uid}`} cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor={bgStops[0]} />
          <stop offset="100%" stopColor={bgStops[1]} />
        </radialGradient>
      </defs>

      {/* Marco Navideño exterior con bastón rayado y borde dorado */}
      <rect x="2" y="2" width="68" height="68" rx="14" fill="#090d16" />
      <rect x="4" y="4" width="64" height="64" rx="12" fill={`url(#xmasStripe-${uid})`} />
      <rect x="8.5" y="8.5" width="55" height="55" rx="9" fill="#facc15" />
      <rect x="10.5" y="10.5" width="51" height="51" rx="7.5" fill={`url(#xmasBg-${uid})`} />

      {/* Copos de nieve sutiles dentro del marco */}
      <circle cx="17" cy="18" r="1.3" fill="#ffffff" opacity="0.75" />
      <circle cx="55" cy="19" r="1.5" fill="#e0f2fe" opacity="0.8" />
      <circle cx="18" cy="54" r="1.4" fill="#fde047" opacity="0.75" />
      <circle cx="54" cy="53" r="1.2" fill="#ffffff" opacity="0.75" />

      {/* Contenido dulce navideño */}
      {kind === 'candy_mint' && (
        <g>
          <path
            d="M29 55 V29 C29 18 45 16 48 26 C49 29 46 32 43 32"
            fill="none"
            stroke="#090d16"
            strokeWidth="12.5"
            strokeLinecap="round"
          />
          <path
            d="M29 55 V29 C29 18 45 16 48 26 C49 29 46 32 43 32"
            fill="none"
            stroke="#f8fafc"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M29 51 V44 M29 38 V32 M33 22 L38 20 M45 23 L48 28"
            fill="none"
            stroke="#ef4444"
            strokeWidth="8.5"
            strokeLinecap="butt"
          />
          <path
            d="M29 44 V41 M29 32 V29 M38 20 L41 21"
            fill="none"
            stroke="#10b981"
            strokeWidth="8.5"
            strokeLinecap="butt"
          />
          {/* Lazo rojo navideño */}
          <path d="M29 38 L20 33 L20 43 Z M29 38 L38 33 L38 43 Z" fill="#dc2626" stroke="#090d16" strokeWidth="1.4" />
          <circle cx="29" cy="38" r="3" fill="#facc15" stroke="#090d16" strokeWidth="1.3" />
        </g>
      )}

      {kind === 'candy_star' && (
        <g>
          <polygon
            points="36,15 41.2,26.5 53.5,28 44.5,36.5 46.8,48.5 36,42.5 25.2,48.5 27.5,36.5 18.5,28 30.8,26.5"
            fill="#facc15"
            stroke="#090d16"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon
            points="36,20.5 39.5,28.5 48,29.5 41.8,35.2 43.3,43.5 36,39.4 28.7,43.5 30.2,35.2 24,29.5 32.5,28.5"
            fill="#fef08a"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          {/* Moño rojo navideño */}
          <rect x="30.5" y="46" width="11" height="5.5" rx="2.2" fill="#dc2626" stroke="#090d16" strokeWidth="1.4" />
          <circle cx="36" cy="48.8" r="2.2" fill="#fef08a" stroke="#090d16" strokeWidth="1" />
        </g>
      )}

      {kind === 'candy_ruby' && (
        <g>
          {/* Alas de envoltura polar */}
          <path d="M22 38 L13 30 L15.5 38 L13 46 Z" fill="#38bdf8" stroke="#090d16" strokeWidth="1.6" />
          <path d="M50 38 L59 30 L56.5 38 L59 46 Z" fill="#38bdf8" stroke="#090d16" strokeWidth="1.6" />
          {/* Corona dorada de esfera navideña */}
          <rect x="31" y="18" width="10" height="6" rx="2" fill="#fbbf24" stroke="#090d16" strokeWidth="1.5" />
          <circle cx="36" cy="16.5" r="2.5" fill="none" stroke="#fde047" strokeWidth="1.6" />
          {/* Esfera bombón rubí */}
          <circle cx="36" cy="38.5" r="14" fill="#e11d48" stroke="#090d16" strokeWidth="2.2" />
          <path d="M25 38.5 Q36 45 47 38.5" fill="none" stroke="#e0f2fe" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="31" cy="31.5" r="2.4" fill="#fff1f2" opacity="0.9" />
        </g>
      )}

      {/* Muérdago y bayas rojas en las esquinas del marco navideño */}
      <g>
        <ellipse cx="13" cy="8.5" rx="6.5" ry="3.1" transform="rotate(18 13 8.5)" fill="#16a34a" stroke="#052e16" strokeWidth="1.2" />
        <ellipse cx="8.5" cy="13.5" rx="6.5" ry="3.1" transform="rotate(72 8.5 13.5)" fill="#16a34a" stroke="#052e16" strokeWidth="1.2" />
        <circle cx="7.5" cy="7.5" r="2.3" fill="#ef4444" stroke="#450a0a" strokeWidth="1" />
        <circle cx="11.5" cy="9.2" r="2.2" fill="#ef4444" stroke="#450a0a" strokeWidth="1" />
        <circle cx="8.8" cy="11.8" r="2.2" fill="#ef4444" stroke="#450a0a" strokeWidth="1" />
      </g>
      <g>
        <ellipse cx="59" cy="63.5" rx="6.5" ry="3.1" transform="rotate(18 59 63.5)" fill="#16a34a" stroke="#052e16" strokeWidth="1.2" />
        <ellipse cx="63.5" cy="58.5" rx="6.5" ry="3.1" transform="rotate(72 63.5 58.5)" fill="#16a34a" stroke="#052e16" strokeWidth="1.2" />
        <circle cx="64.5" cy="64.5" r="2.3" fill="#ef4444" stroke="#450a0a" strokeWidth="1" />
        <circle cx="60.5" cy="62.8" r="2.2" fill="#ef4444" stroke="#450a0a" strokeWidth="1" />
        <circle cx="63.2" cy="60.2" r="2.2" fill="#ef4444" stroke="#450a0a" strokeWidth="1" />
      </g>
    </svg>
  );
};

const CarMountPreviewCanvas: React.FC<{
  assets: LoadedGameAssets;
  heroGender: CharacterGender;
  heroOutfit: TrainerOutfitId;
  color: CarColorId;
  facing?: FacingDirection;
  animate?: boolean;
  width?: number;
  height?: number;
  scale?: number;
  className?: string;
}> = ({
  assets,
  heroGender,
  heroOutfit,
  color,
  facing = 'right',
  animate = true,
  width = 164,
  height = 92,
  scale = 1.18,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let disposed = false;
    const startMs = performance.now();

    const draw = () => {
      if (disposed) return;
      const cvs = canvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.imageSmoothingEnabled = false;
      const elapsed = performance.now() - startMs;
      const bank =
        assets.heroOutfitSprites?.[heroOutfit]?.[heroGender] ??
        assets.heroSprites[heroGender];
      const heroFrame = bank[facing][1];
      const cx = Math.round(cvs.width / 2);
      const cy = Math.round(cvs.height * 0.78);

      if (animate) {
        drawMountFestiveTrailAura(ctx, cx, cy, facing, 'holiday_convertible', true, elapsed, scale);
      }

      drawConvertibleCarMount(ctx, {
        x: cx,
        y: cy,
        facing,
        color,
        heroFrame,
        heroSh: 76,
        isMoving: animate,
        walkCycle: elapsed * 0.008,
        nowMs: elapsed,
        scale,
      });

      if (animate) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [assets, heroGender, heroOutfit, color, facing, animate, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={className}
    />
  );
};

const HorseMountPreviewCanvas: React.FC<{
  assets: LoadedGameAssets;
  heroGender: CharacterGender;
  heroOutfit: TrainerOutfitId;
  facing?: FacingDirection;
  animate?: boolean;
  width?: number;
  height?: number;
  scale?: number;
  className?: string;
}> = ({
  assets,
  heroGender,
  heroOutfit,
  facing = 'right',
  animate = true,
  width = 164,
  height = 96,
  scale = 1.08,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let disposed = false;
    const startMs = performance.now();

    const draw = () => {
      if (disposed) return;
      const cvs = canvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.imageSmoothingEnabled = false;
      const elapsed = performance.now() - startMs;
      const bank =
        assets.heroOutfitSprites?.[heroOutfit]?.[heroGender] ??
        assets.heroSprites[heroGender];
      const heroFrame = bank[facing][1];
      const cx = Math.round(cvs.width / 2);
      const cy = Math.round(cvs.height * 0.86);

      if (animate) {
        drawMountFestiveTrailAura(ctx, cx, cy, facing, 'christmas_horse', true, elapsed, scale);
      }

      drawChristmasHorseMount(ctx, {
        x: cx,
        y: cy,
        facing,
        heroFrame,
        heroSh: 78,
        isMoving: animate,
        walkCycle: elapsed * 0.0085,
        nowMs: elapsed,
        scale,
      });

      if (animate) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [assets, heroGender, heroOutfit, facing, animate, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={className}
    />
  );
};

export const TrainerProfileModal: React.FC<{
  assets: LoadedGameAssets;
  playerName: string;
  playerLevel: number;
  playerHp: number;
  playerMaxHp: number;
  playerExpPct: number;
  heroGender: CharacterGender;
  heroOutfit: TrainerOutfitId;
  unlockedMounts?: MountId[];
  equippedMount?: MountId;
  mountColor?: CarColorId;
  gold: number;
  gems: number;
  creatures: CreatureInstance[];
  discoveredCount: number;
  discoveredSpecies?: Set<string>;
  shinyDiscoveredSpecies?: Set<string>;
  arenaState: ArenaState;
  guildState: GuildState;
  clanState?: ClanState;
  vipState?: VipState;
  passLevel: number;
  activeBoosts: ActiveBoostState;
  currentZoneName: string;
  onOpenWardrobe: () => void;
  onOpenVip?: () => void;
  onOpenSantaEvent?: () => void;
  onEquipMount?: (mountId: MountId) => void;
  onSelectMountColor?: (color: CarColorId) => void;
  onRenamePlayer?: (newName: string) => { ok: boolean; error?: string } | void;
  onClose: () => void;
}> = ({
  assets,
  playerName,
  playerLevel,
  playerHp,
  playerMaxHp,
  playerExpPct,
  heroGender,
  heroOutfit,
  unlockedMounts = [],
  equippedMount = 'none',
  mountColor = 'red',
  gold,
  gems,
  creatures,
  discoveredCount,
  discoveredSpecies,
  shinyDiscoveredSpecies,
  arenaState,
  guildState,
  clanState,
  vipState,
  passLevel,
  activeBoosts,
  currentZoneName,
  onOpenWardrobe,
  onOpenVip,
  onOpenSantaEvent,
  onEquipMount,
  onSelectMountColor,
  onRenamePlayer,
  onClose,
}) => {
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState(playerName);
  const [renameError, setRenameError] = useState<string | null>(null);
  const outfitDef = OUTFIT_CATALOG.find((o) => o.id === heroOutfit) ?? OUTFIT_CATALOG[0];
  const outfitName = heroGender === 'female' ? outfitDef.femaleName : outfitDef.maleName;
  const activeTeam = creatures.filter((c) => c.inTeam);
  const teamPower = activeTeam.reduce((acc, c) => {
    const sp = POKEMON_BY_SLUG[c.speciesSlug];
    if (!sp) return acc;
    const st = computeEquippedCreatureStats(c, sp);
    return acc + st.ps + st.atk + st.def + st.spAtk + st.spDef + st.vel;
  }, 0);
  const shinyCount = creatures.filter((c) => c.isShiny).length;
  const profileShinySet = useMemo(() => {
    const next = new Set(shinyDiscoveredSpecies ?? []);
    for (const c of creatures) {
      if (c.isShiny || c.hasRainbowGlow) next.add(c.speciesSlug);
    }
    return next;
  }, [shinyDiscoveredSpecies, creatures]);
  const profileCollection = useMemo(() => {
    const baseSet = discoveredSpecies ?? new Set(creatures.map((c) => c.speciesSlug));
    return computeCollectionBonuses(baseSet, profileShinySet);
  }, [discoveredSpecies, creatures, profileShinySet]);
  const activeGuild = GUILDS_CATALOG.find((g) => g.id === guildState.joinedGuildId) ?? null;
  const nowMs = Date.now();
  const activeVipTier =
    vipState?.activeTier && vipState.expiresAt > nowMs ? vipState.activeTier : null;
  const activeVipTierDef = activeVipTier
    ? VIP_TIERS_CATALOG.find((t) => t.id === activeVipTier) ?? null
    : null;
  const vipRemainingMs = activeVipTier && vipState ? Math.max(0, vipState.expiresAt - nowMs) : 0;
  const runningBoosts = (['poke_exp', 'trainer_exp', 'capture', 'shiny'] as BoostKind[])
    .map((k) => ({ kind: k, state: activeBoosts[k] }))
    .filter((b) => b.state && b.state.expiresAt > nowMs);

  return (
    <ModalShell
      title="TARJETA DE ENTRENADOR"
      subtitle={`Licencia Oficial · ${currentZoneName}`}
      icon={
        <img
          src={
            assets.heroOutfitPortraits?.[heroOutfit]?.[heroGender] ??
            assets.heroPortraitUrls[heroGender]
          }
          alt={playerName}
          className="w-full h-full object-contain pixelated"
        />
      }
      onClose={onClose}
      maxWidth="max-w-[820px]"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Avatar & Identity */}
        <div className="md:col-span-5 p-4 rounded-xl bg-[#0a2140] border-2 border-cyan-400/50 flex flex-col items-center text-center gap-3">
          <div
            className={`w-28 h-28 rounded-2xl bg-gradient-to-b from-sky-900 to-slate-950 border-2 ${
              heroGender === 'female' ? 'border-pink-400' : 'border-cyan-400'
            } flex items-center justify-center p-2 shadow-lg`}
          >
            <img
              src={
                assets.heroOutfitPortraits?.[heroOutfit]?.[heroGender] ??
                assets.heroPortraitUrls[heroGender]
              }
              alt={playerName}
              className="w-24 h-24 object-contain pixelated"
            />
          </div>

          <div className="w-full">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {activeVipTier && <VipBadge tier={activeVipTier} assets={assets} />}
              <h3 className="font-display font-extrabold text-xl text-white">{playerName}</h3>
            </div>
            <div className="text-xs font-semibold text-cyan-300 mt-0.5">
              {heroGender === 'female' ? '♀ Entrenadora' : '♂ Entrenador'} · Atuendo: {outfitName}
            </div>
            <div className="flex items-center justify-center gap-2 flex-wrap mt-1.5">
              <span className="inline-block px-3 py-0.5 rounded border border-amber-400/70 bg-slate-950/80 font-mono-num text-xs font-extrabold text-amber-300">
                Nivel {playerLevel}
              </span>
              {activeVipTierDef && (
                <span className="inline-block px-2.5 py-0.5 rounded border border-pink-400/60 bg-pink-950/50 font-mono-num text-[10.5px] font-bold text-pink-200">
                  {activeVipTierDef.name} · {formatDurationCompact(vipRemainingMs)}
                </span>
              )}
            </div>

            {onRenamePlayer && (
              <div className="mt-2.5">
                {!isRenaming ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRenameDraft(playerName);
                      setRenameError(null);
                      setIsRenaming(true);
                    }}
                    className="mx-auto px-3 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-pink-400/55 text-[11px] font-bold text-pink-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Pencil className="w-3 h-3 text-cyan-300" />
                    <span>Cambiar Nombre · 5</span>
                    <PinkGemIcon className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="mt-1.5 p-2.5 rounded-xl bg-slate-950/90 border border-pink-400/55 space-y-2 text-left">
                    <div className="flex items-center justify-between text-[10px] font-bold text-pink-200">
                      <span>Nuevo Nombre (2–16 caracteres)</span>
                      <span className="flex items-center gap-1 font-mono-num">
                        <span>Costo: 5</span>
                        <PinkGemIcon className="w-3 h-3" />
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={16}
                      value={renameDraft}
                      onChange={(e) => {
                        setRenameDraft(e.target.value);
                        if (renameError) setRenameError(null);
                      }}
                      placeholder="Nuevo nombre de entrenador"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#07162c] border border-cyan-500/45 focus:border-pink-400 focus:outline-none text-xs font-bold text-white"
                    />
                    {renameError && (
                      <div className="text-[10.5px] font-bold text-rose-300">{renameError}</div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={gems < 5}
                        onClick={() => {
                          const trimmed = renameDraft.trim().replace(/\s+/g, ' ').slice(0, 16);
                          if (trimmed.length < 2) {
                            setRenameError('El nombre debe tener al menos 2 caracteres.');
                            return;
                          }
                          if (trimmed === playerName) {
                            setRenameError('Escribe un nombre distinto al actual.');
                            return;
                          }
                          if (gems < 5) {
                            setRenameError('Necesitas al menos 5 Gemas Rosadas.');
                            return;
                          }
                          const res = onRenamePlayer(trimmed);
                          if (res && res.ok === false) {
                            setRenameError(res.error ?? 'No se pudo cambiar el nombre.');
                            return;
                          }
                          setIsRenaming(false);
                          setRenameError(null);
                        }}
                        className="flex-1 py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-fuchsia-500 hover:brightness-110 disabled:opacity-50 text-white font-extrabold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{gems >= 5 ? 'Confirmar (5 Gemas)' : 'Faltan Gemas'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsRenaming(false);
                          setRenameError(null);
                        }}
                        aria-label="Cancelar cambio de nombre"
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="w-full space-y-2 text-[11px]">
            <div>
              <div className="flex justify-between mb-0.5">
                <span className="font-bold text-emerald-300">PS Entrenador</span>
                <span className="font-mono-num text-slate-200">{playerHp}/{playerMaxHp}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                  style={{ width: `${Math.round((playerHp / playerMaxHp) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-0.5">
                <span className="font-bold text-violet-300">EXP de Nivel</span>
                <span className="font-mono-num text-slate-200">{playerExpPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-400"
                  style={{ width: `${playerExpPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="w-full space-y-2">
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {activeVipTier ? <Shirt className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>{activeVipTier ? 'Abrir Tienda VIP' : 'Tienda VIP (Requiere VIP)'}</span>
            </button>
            {onOpenVip && (
              <button
                type="button"
                onClick={onOpenVip}
                className="w-full py-1.5 rounded-xl bg-pink-950/60 hover:bg-pink-900/70 border border-pink-400/60 text-pink-200 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-amber-300" />
                <span>{activeVipTier ? 'Gestionar Membresía VIP' : 'Activar Membresía VIP'}</span>
              </button>
            )}
          </div>

          {/* Mounts Selector Box ("Monturas") */}
          <div className="w-full p-3 rounded-xl bg-slate-950/75 border border-rose-400/45 text-left space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-300 uppercase tracking-wide">
                <Car className="w-3.5 h-3.5 text-rose-400" />
                <span>Monturas ({unlockedMounts.length}/2)</span>
              </div>
              {unlockedMounts.length > 0 ? (
                <span className="text-[10px] font-bold text-emerald-300">
                  {equippedMount === 'none' ? 'Desmontado' : 'Montura Activa'}
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-400">Santa / Tienda VIP</span>
              )}
            </div>

            {/* 1. Exotic Convertible Car */}
            {unlockedMounts.includes('holiday_convertible') ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#081b35] border border-cyan-500/30">
                  <CarMountPreviewCanvas
                    assets={assets}
                    heroGender={heroGender}
                    heroOutfit={heroOutfit}
                    color={mountColor}
                    facing="right"
                    animate={equippedMount === 'holiday_convertible'}
                    width={108}
                    height={58}
                    scale={0.84}
                    className="shrink-0 rounded bg-slate-950/70"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] font-extrabold text-white truncate">
                      Deportivo Exótico
                    </div>
                    <div className="text-[10px] text-cyan-200">+28% Vel. · Placa NOEL-25</div>
                    <button
                      type="button"
                      onClick={() =>
                        onEquipMount?.(
                          equippedMount === 'holiday_convertible' ? 'none' : 'holiday_convertible'
                        )
                      }
                      className={`w-full py-1 px-2 rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                        equippedMount === 'holiday_convertible'
                          ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200 hover:bg-emerald-500/35'
                          : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      }`}
                    >
                      {equippedMount === 'holiday_convertible' ? '✓ Equipado (Desmontar)' : 'Equipar Auto'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1.5 px-1">
                  <span className="text-[10px] font-bold text-slate-300">Color:</span>
                  <div className="flex items-center gap-1.5">
                    {CAR_MOUNT_COLORS.map((c) => {
                      const active = mountColor === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          title={c.name}
                          onClick={() => onSelectMountColor?.(c.id)}
                          className={`w-5 h-5 rounded-md border-2 ${c.swatchClass} cursor-pointer transition-transform ${
                            active
                              ? 'scale-110 ring-2 ring-amber-300'
                              : 'opacity-80 hover:opacity-100'
                          }`}
                          aria-label={c.name}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#081b35]/80 border border-slate-700/80">
                <div className="opacity-65 shrink-0">
                  <CarMountPreviewCanvas
                    assets={assets}
                    heroGender={heroGender}
                    heroOutfit={heroOutfit}
                    color="red"
                    facing="right"
                    animate={false}
                    width={92}
                    height={50}
                    scale={0.72}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[10.5px] font-bold text-slate-200 leading-snug">
                    Deportivo Descapotable
                  </div>
                  <div className="text-[9.5px] text-slate-400">
                    Completa las 3 fases de caramelos en Villa Brisa.
                  </div>
                  {onOpenSantaEvent && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSantaEvent();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-600/85 hover:bg-rose-500 text-white text-[10px] font-extrabold cursor-pointer"
                    >
                      Ir al Evento de Santa
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 2. Christmas Horse Mount */}
            {unlockedMounts.includes('christmas_horse') ? (
              <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#1d0e24]/85 border border-amber-300/45">
                <HorseMountPreviewCanvas
                  assets={assets}
                  heroGender={heroGender}
                  heroOutfit={heroOutfit}
                  facing="right"
                  animate={equippedMount === 'christmas_horse'}
                  width={124}
                  height={82}
                  scale={0.78}
                  className="shrink-0 rounded bg-slate-950/70"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[11px] font-extrabold text-amber-200 truncate">
                    Caballo Navideño Real
                  </div>
                  <div className="text-[10px] text-cyan-200">+28% Vel. · Aura Festiva</div>
                  <button
                    type="button"
                    onClick={() =>
                      onEquipMount?.(
                        equippedMount === 'christmas_horse' ? 'none' : 'christmas_horse'
                      )
                    }
                    className={`w-full py-1 px-2 rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                      equippedMount === 'christmas_horse'
                        ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200 hover:bg-emerald-500/35'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    {equippedMount === 'christmas_horse' ? '✓ Equipado (Desmontar)' : 'Equipar Caballo'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#081b35]/80 border border-slate-700/80">
                <div className="opacity-65 shrink-0">
                  <HorseMountPreviewCanvas
                    assets={assets}
                    heroGender={heroGender}
                    heroOutfit={heroOutfit}
                    facing="right"
                    animate={false}
                    width={110}
                    height={74}
                    scale={0.7}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[10.5px] font-bold text-amber-200 leading-snug">
                    Caballo Navideño Real
                  </div>
                  <div className="text-[9.5px] text-slate-400">
                    Disponible en Tienda VIP ({CHRISTMAS_HORSE_GEM_COST} Gemas Rosadas).
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenWardrobe();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-pink-600/85 hover:bg-pink-500 text-white text-[10px] font-extrabold cursor-pointer"
                  >
                    Ver en Tienda VIP
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Full Stats & Progression */}
        <div className="md:col-span-7 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-[#0a2140] border border-amber-400/45 flex items-center gap-2.5">
              <img src={assets.goldCoinUrl} alt="Oro" className="w-5 h-5 object-contain shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold">ORO DISPONIBLE</div>
                <div className="font-mono-num text-base font-extrabold text-amber-300">
                  {gold.toLocaleString('es-ES')}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0a2140] border border-pink-400/45 flex items-center gap-2.5">
              <PinkGemIcon className="w-5 h-5" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold">GEMAS ROSADAS</div>
                <div className="font-mono-num text-base font-extrabold text-pink-300">
                  {gems.toLocaleString('es-ES')}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35">
              <div className="text-[10px] text-cyan-300 font-bold">POKÉDEX</div>
              <div className="font-mono-num text-base font-extrabold text-white mt-0.5">
                {discoveredCount} / {POKEMON_LIST.length}
              </div>
              <div className="text-[10px] text-slate-400">Especies registradas</div>
            </div>

            <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35">
              <div className="text-[10px] text-cyan-300 font-bold">CAPTURADOS</div>
              <div className="font-mono-num text-base font-extrabold text-white mt-0.5">
                {creatures.length}
              </div>
              <div className="text-[10px] text-amber-300">{shinyCount} Shiny</div>
            </div>

            <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35">
              <div className="text-[10px] text-cyan-300 font-bold">PODER EQUIPO</div>
              <div className="font-mono-num text-base font-extrabold text-emerald-300 mt-0.5">
                {teamPower.toLocaleString('es-ES')}
              </div>
              <div className="text-[10px] text-slate-400">{activeTeam.length}/6 activos</div>
            </div>

            <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35">
              <div className="text-[10px] text-cyan-300 font-bold flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-300" /> MEDALLAS LIGA
              </div>
              <div className="font-mono-num text-base font-extrabold text-amber-300 mt-0.5">
                {arenaState.defeatedLeaderIds.length} / 8
              </div>
              <div className="text-[10px] text-slate-400">Líderes vencidos</div>
            </div>

            <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35">
              <div className="text-[10px] text-cyan-300 font-bold flex items-center gap-1">
                <Shield className="w-3 h-3 text-sky-300" /> ARENA PVP
              </div>
              <div className="font-mono-num text-base font-extrabold text-white mt-0.5">
                {arenaState.elo} ELO
              </div>
              <div className="text-[10px] text-slate-300 font-mono-num">
                {arenaState.wins}V · {arenaState.losses}D · Racha {arenaState.streak}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35">
              <div className="text-[10px] text-cyan-300 font-bold flex items-center gap-1">
                <Award className="w-3 h-3 text-fuchsia-300" /> PASE TEMPORADA
              </div>
              <div className="font-mono-num text-base font-extrabold text-white mt-0.5">
                Nivel {passLevel} / 50
              </div>
              <div className="text-[10px] text-slate-400">Temporada activa</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex items-center justify-between gap-3">
            {activeGuild ? (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={assets.guildLogos[activeGuild.id]}
                    alt={activeGuild.name}
                    className="w-10 h-10 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      Gremio: {activeGuild.name} (Nv.{guildState.guildLevel})
                    </div>
                    <div className="text-[10px] text-emerald-300 truncate">
                      {activeGuild.bonusLabel}
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                  {guildState.contributionPoints} pts
                </span>
              </>
            ) : (
              <div className="text-xs text-slate-300">
                Sin Gremio activo · Únete a uno desde <strong className="text-cyan-300">Gremio</strong> para obtener bonos permanentes.
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex items-center justify-between gap-3">
            {clanState?.activeClan ? (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={assets.clanEmblemUrls[clanState.activeClan.emblem]}
                    alt={clanState.activeClan.name}
                    className="w-9 h-9 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      Clan: <span className="text-amber-300">[{clanState.activeClan.tag}]</span>{' '}
                      {clanState.activeClan.name} (Nv.{clanState.activeClan.level})
                    </div>
                    <div className="text-[10px] text-cyan-300 truncate">
                      {clanState.activeClan.members.length}/{clanState.activeClan.maxMembers} miembros · Líder: {clanState.activeClan.leaderName}
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-emerald-300 shrink-0">
                  {clanState.contributionPoints} pts
                </span>
              </>
            ) : (
              <div className="text-xs text-slate-300">
                Sin Clan · Únete o funda tu propio Clan (Nv. 25+) desde <strong className="text-amber-300">Competir → Clan</strong>.
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-[#0a2140] border border-amber-400/35 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[10px] font-bold text-amber-300">
                COLECCIÓN REGIONAL & SHINY DEX ({profileCollection.shinyCount} Shiny únicas)
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-num font-bold">
                <span className="text-cyan-200">+{profileCollection.expBonusPct}% EXP</span>
                <span className="text-amber-200">+{profileCollection.goldBonusPct}% Oro</span>
                <span className="text-rose-200">+{profileCollection.damageBonusPct}% Daño</span>
                <span className="text-fuchsia-200">+{profileCollection.shinyRateBonusPct}% Shiny</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
              <div className="px-2 py-1 rounded bg-slate-950/70 border border-cyan-500/25 flex justify-between">
                <span className="text-slate-300">Kanto</span>
                <span className="font-mono-num font-bold text-white">{profileCollection.kantoCount}/151</span>
              </div>
              <div className="px-2 py-1 rounded bg-slate-950/70 border border-emerald-500/25 flex justify-between">
                <span className="text-slate-300">Johto</span>
                <span className="font-mono-num font-bold text-white">{profileCollection.johtoCount}/100</span>
              </div>
              <div className="px-2 py-1 rounded bg-slate-950/70 border border-sky-500/25 flex justify-between">
                <span className="text-slate-300">Hoenn</span>
                <span className="font-mono-num font-bold text-white">{profileCollection.hoennCount}/135</span>
              </div>
              <div className="px-2 py-1 rounded bg-slate-950/70 border border-fuchsia-500/30 flex justify-between">
                <span className="text-slate-300">Shiny Dex</span>
                <span className="font-mono-num font-bold text-amber-300">{profileCollection.shinyCount}</span>
              </div>
            </div>
            {profileCollection.unlockedMilestones.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {profileCollection.unlockedMilestones.map((badge) => (
                  <span
                    key={badge.id}
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                      badge.iconKind === 'shiny'
                        ? 'bg-fuchsia-950/60 border-fuchsia-400/50 text-fuchsia-200'
                        : badge.iconKind === 'hoenn'
                          ? 'bg-sky-950/60 border-sky-400/50 text-sky-200'
                          : badge.iconKind === 'johto'
                            ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
                            : 'bg-cyan-950/60 border-cyan-400/50 text-cyan-200'
                    }`}
                  >
                    🏅 {badge.title} ({badge.bonusLabel})
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-slate-400">
                Alcanza 50%/100% de Kanto, Johto o Hoenn, o 5 Shiny únicas para desbloquear medallas y bonos permanentes.
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35">
            <div className="text-[10px] font-bold text-cyan-300 mb-1.5">POTENCIADORES ACTIVOS</div>
            {runningBoosts.length === 0 ? (
              <div className="text-xs text-slate-400">Ningún potenciador temporal activo ahora mismo.</div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {runningBoosts.map(({ kind, state }) => {
                  const mins = Math.max(1, Math.ceil((state!.expiresAt - nowMs) / 60000));
                  return (
                    <div
                      key={kind}
                      className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-amber-400/50 flex items-center gap-1.5 text-xs"
                    >
                      <img src={assets.boostUrls[kind]} alt={state!.label} className="w-4 h-4 object-contain" />
                      <span className="text-amber-200 font-bold">{state!.label}</span>
                      <span className="font-mono-num text-cyan-300">({mins}m)</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

export const SantaEventModal: React.FC<{
  assets: LoadedGameAssets;
  playerName: string;
  heroGender: CharacterGender;
  heroOutfit: TrainerOutfitId;
  santaEvent: SantaEventProgressState;
  unlockedMounts: MountId[];
  mountColor: CarColorId;
  onClaimPhase: (phase: 1 | 2 | 3) => void;
  onSelectMountColor: (color: CarColorId) => void;
  onEquipMount: (mountId: MountId) => void;
  onClose: () => void;
}> = ({
  assets,
  playerName,
  heroGender,
  heroOutfit,
  santaEvent,
  unlockedMounts,
  mountColor,
  onClaimPhase,
  onSelectMountColor,
  onEquipMount,
  onClose,
}) => {
  const [previewFacing, setPreviewFacing] = useState<FacingDirection>('right');
  const carUnlocked = unlockedMounts.includes('holiday_convertible');
  const claimedSet = new Set(santaEvent.claimedPhases);
  const completedPhasesCount = claimedSet.size;
  const totalCandiesFound =
    (santaEvent.candies.candy_mint ?? 0) +
    (santaEvent.candies.candy_star ?? 0) +
    (santaEvent.candies.candy_ruby ?? 0);

  return (
    <ModalShell
      title="EVENTO DE NAVIDAD · LOS CARAMELOS DE SANTA"
      subtitle="Misión Especial de 3 Fases en Villa Brisa · Premio Mayor Exclusivo"
      icon={
        <img
          src={assets.propUrls.santa_claus}
          alt="Santa Claus"
          className="w-full h-full object-contain pixelated"
        />
      }
      onClose={onClose}
      maxWidth="max-w-[940px]"
    >
      <div className="space-y-4">
        {/* Festive Hero Story + Interactive Grand Prize Car Preview */}
        <div className="relative overflow-hidden rounded-2xl border border-rose-400/55 bg-gradient-to-br from-[#2d0c18] via-[#0c203e] to-[#082422] p-4 sm:p-5 shadow-[0_14px_38px_rgba(0,0,0,0.55)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <div className="flex items-end justify-center gap-1.5 shrink-0 px-3 py-2.5 rounded-xl bg-slate-950/70 border border-amber-300/35">
                <img
                  src={assets.propUrls.christmas_sleigh}
                  alt="Trineo de Navidad"
                  className="w-24 h-16 object-contain pixelated drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                />
                <img
                  src={assets.propUrls.santa_claus}
                  alt="Santa Claus"
                  className="w-14 h-18 object-contain pixelated drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                />
              </div>

              <div className="flex-1 text-center sm:text-left space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-rose-500/25 border border-rose-400/60 text-[10px] font-extrabold uppercase tracking-wider text-rose-100">
                    <Snowflake className="w-3 h-3 text-sky-300" />
                    <span>Evento Activo · Diciembre</span>
                  </span>
                  <span className="font-mono-num text-[11px] font-extrabold text-amber-300">
                    Fases: {completedPhasesCount}/3 · Dulces Navideños: {totalCandiesFound}/12
                  </span>
                </div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-amber-200 leading-tight">
                  ¡Ayuda a Santa Claus, {playerName}!
                </h3>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Unos Pokémon traviesos de tipo <strong className="text-emerald-300">Planta</strong>,{' '}
                  <strong className="text-yellow-300">Eléctrico</strong> y{' '}
                  <strong className="text-cyan-300">Hielo</strong> asaltaron el trineo de Santa y se
                  llevaron sus <strong className="text-rose-200">12 dulces navideños de evento</strong>{' '}
                  (objetos únicos de Navidad, distintos a los caramelos de estadísticas). Derrota Pokémon salvajes de esos tipos para recuperarlos por drop y
                  reclama cada fase en orden para llevarte su{' '}
                  <strong className="text-emerald-300">Banner Nochebuena Aurora</strong> y su{' '}
                  <strong className="text-amber-300">Descapotable Deportivo</strong>.
                </p>
              </div>
            </div>

            {/* Grand Prize Car Showcase */}
            <div className="lg:col-span-5 p-3 rounded-xl bg-slate-950/75 border border-amber-400/50 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-300 uppercase tracking-wide">
                  <Car className="w-4 h-4 text-rose-400" />
                  <span>Gran Premio · Montura Única</span>
                </div>
                <span className="text-[10px] font-bold text-cyan-200">
                  {carUnlocked ? '✓ Desbloqueado' : 'Fase 3/3'}
                </span>
              </div>

              <div className="rounded-lg bg-gradient-to-b from-[#0f294a] to-[#061326] border border-cyan-500/30 flex flex-col items-center py-1.5 px-2">
                <CarMountPreviewCanvas
                  assets={assets}
                  heroGender={heroGender}
                  heroOutfit={heroOutfit}
                  color={mountColor}
                  facing={previewFacing}
                  animate
                  width={184}
                  height={82}
                  scale={1.1}
                />
                <div className="text-[11px] font-extrabold text-white mt-0.5">
                  Descapotable Deportivo Navideño
                </div>
                <div className="text-[10px] text-slate-300">
                  4 Colores · +28% Velocidad · Compatible con Caza y Compañero
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {CAR_MOUNT_COLORS.map((c) => {
                    const active = mountColor === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        title={c.name}
                        onClick={() => onSelectMountColor(c.id)}
                        className={`w-6 h-6 rounded-md border-2 ${c.swatchClass} cursor-pointer transition-transform ${
                          active ? 'scale-110 ring-2 ring-amber-300' : 'opacity-80 hover:opacity-100'
                        }`}
                        aria-label={c.name}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center gap-1">
                  {(['down', 'right', 'up', 'left'] as FacingDirection[]).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => setPreviewFacing(dir)}
                      className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold cursor-pointer border ${
                        previewFacing === dir
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}
                    >
                      {dir === 'down' ? 'Frente' : dir === 'up' ? 'Atrás' : dir === 'left' ? 'Izq' : 'Der'}
                    </button>
                  ))}
                </div>
              </div>

              {carUnlocked && (
                <button
                  type="button"
                  onClick={() => onEquipMount('holiday_convertible')}
                  className="w-full py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-slate-950 font-extrabold text-[11px] cursor-pointer"
                >
                  Equipar Descapotable Ahora
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3 Playable Quest Phases */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SANTA_EVENT_PHASES.map((phase) => {
            const candyDef = SANTA_CANDY_DEFS[phase.candyId];
            const collected = Math.min(phase.requiredCount, santaEvent.candies[phase.candyId] ?? 0);
            const pct = Math.round((collected / phase.requiredCount) * 100);
            const isClaimed = claimedSet.has(phase.phase);
            const prevClaimed = phase.phase === 1 || claimedSet.has(phase.phase - 1);
            const canClaim = !isClaimed && prevClaimed && collected >= phase.requiredCount;
            const elemStyle = ELEMENT_COLORS[phase.targetElement];
            const heldDef = HELD_ITEMS_CATALOG[phase.rewards.heldItemId];
            const boostDef = BOOST_CATALOG[phase.rewards.boostId];
            const ballEntries = Object.entries(phase.rewards.balls) as [BallKind, number][];

            return (
              <div
                key={phase.phase}
                className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between gap-3 transition-all ${
                  isClaimed
                    ? 'bg-[#08242a]/85 border-emerald-400/65'
                    : canClaim
                      ? 'bg-[#102648] border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.22)]'
                      : 'bg-[#0a2140] border-cyan-500/35'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#3a0b17] via-[#0d2d24] to-[#2e0914] border-2 border-red-400/75 shadow-[0_0_12px_rgba(248,113,113,0.25)] flex items-center justify-center shrink-0 p-1">
                      <SantaCandyIllustration kind={phase.candyId} className="w-full h-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                          {phase.difficultyLabel}
                        </span>
                        {isClaimed && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <h4 className="font-display font-extrabold text-[13px] text-white leading-snug mt-0.5">
                        {phase.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[9.5px] font-extrabold ${elemStyle.bg} ${elemStyle.border} text-white`}
                        >
                          Tipo {phase.targetElement}
                        </span>
                        <span className="text-[10px] font-semibold text-cyan-200">
                          {candyDef.dropRateLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-950/65 border border-rose-400/25 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-rose-100 truncate">{candyDef.name}</span>
                      <span className="font-mono-num font-extrabold text-amber-300 shrink-0">
                        {collected} / {phase.requiredCount}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-semibold text-emerald-300">
                      Item de Evento Navidad (Marco Festivo)
                    </div>
                    <div className="h-2 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isClaimed ? '#34d399' : candyDef.accentHex,
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-300 leading-snug">
                      <strong className="text-sky-200">Dónde cazar:</strong> {candyDef.zoneHint}
                    </div>
                  </div>

                  {/* Phase Rewards */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Recompensas de Fase {phase.phase}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                      <div className="px-2 py-1 rounded-lg bg-slate-950/75 border border-amber-400/35 flex items-center gap-1.5">
                        <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                        <span className="font-mono-num font-extrabold text-amber-300 truncate">
                          +{phase.rewards.gold.toLocaleString('es-ES')}
                        </span>
                      </div>
                      <div className="px-2 py-1 rounded-lg bg-slate-950/75 border border-pink-400/35 flex items-center gap-1.5">
                        <PinkGemIcon className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-mono-num font-extrabold text-pink-200">
                          +{phase.rewards.gems} Gemas
                        </span>
                      </div>
                      {ballEntries.map(([bKey, bQty]) => (
                        <div
                          key={bKey}
                          className="px-2 py-1 rounded-lg bg-slate-950/75 border border-cyan-400/30 flex items-center gap-1.5"
                        >
                          <img
                            src={assets.itemUrls[bKey]}
                            alt={BALL_CONFIG[bKey].label}
                            className="w-4 h-4 object-contain shrink-0"
                          />
                          <span className="font-mono-num font-bold text-slate-100 truncate">
                            {bQty}× {BALL_CONFIG[bKey].label.replace(' Ball', '')}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1 text-[10.5px]">
                      <div className="px-2 py-1 rounded-lg bg-slate-950/75 border border-violet-400/35 flex items-center gap-1.5">
                        {assets.heldUrls?.[phase.rewards.heldItemId] ? (
                          <img
                            src={assets.heldUrls[phase.rewards.heldItemId]}
                            alt={heldDef.name}
                            className="w-4 h-4 object-contain shrink-0"
                          />
                        ) : (
                          <Shield className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                        )}
                        <span className="font-bold text-violet-200 truncate">
                          Equipo: {heldDef.name} ({heldDef.shortEffect})
                        </span>
                      </div>
                      <div className="px-2 py-1 rounded-lg bg-slate-950/75 border border-sky-400/35 flex items-center gap-1.5">
                        <img
                          src={assets.boostUrls[boostDef.kind]}
                          alt={boostDef.name}
                          className="w-4 h-4 object-contain shrink-0"
                        />
                        <span className="font-bold text-sky-200 truncate">
                          Boost: {boostDef.name}
                        </span>
                      </div>
                      {phase.rewards.unlocksBannerId && (() => {
                        const bnDef = HUD_BANNER_CATALOG.find(
                          (b) => b.id === phase.rewards.unlocksBannerId
                        );
                        const bnUrl = assets.hudBannerUrls?.[phase.rewards.unlocksBannerId];
                        return (
                          <div className="relative overflow-hidden px-2 py-1.5 rounded-lg border border-emerald-400/75 flex items-center gap-2 bg-slate-950">
                            {bnUrl && (
                              <div
                                className="absolute inset-0 bg-cover bg-center opacity-55"
                                style={{ backgroundImage: `url(${bnUrl})` }}
                              />
                            )}
                            <div className="absolute inset-0 bg-slate-950/45" />
                            <Sparkles className="relative z-10 w-3.5 h-3.5 text-emerald-300 shrink-0" />
                            <span className="relative z-10 font-extrabold text-emerald-100 drop-shadow truncate">
                              + Banner Navideño: {bnDef?.name ?? 'Nochebuena Aurora'}
                            </span>
                          </div>
                        );
                      })()}
                      {phase.rewards.unlocksCarMount && (
                        <div className="px-2 py-1 rounded-lg bg-gradient-to-r from-rose-950/90 to-amber-950/80 border border-amber-400/70 flex items-center gap-1.5">
                          <Car className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span className="font-extrabold text-amber-200">
                            + Montura Descapotable (4 Colores)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canClaim}
                  onClick={() => onClaimPhase(phase.phase)}
                  className={`w-full py-2 rounded-xl font-display font-extrabold text-xs transition-all ${
                    isClaimed
                      ? 'bg-emerald-950/80 border border-emerald-400/60 text-emerald-300 cursor-default'
                      : canClaim
                        ? 'bg-gradient-to-r from-rose-500 via-red-500 to-amber-400 hover:brightness-110 text-white border border-amber-200 shadow-lg cursor-pointer'
                        : 'bg-slate-900/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isClaimed
                    ? '✓ Recompensa Reclamada'
                    : !prevClaimed
                      ? `Completa primero la Fase ${phase.phase - 1}`
                      : collected < phase.requiredCount
                        ? `Faltan ${phase.requiredCount - collected} dulces navideños`
                        : `Reclamar Fase ${phase.phase}`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Info Strip */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-950/75 border border-rose-400/35">
          <div className="text-[11px] text-slate-300 flex items-center gap-2">
            <Gift className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              Tip: También puedes encontrar el <strong className="text-rose-200">Traje Navideño de Santa / Noel</strong> exclusivo en la{' '}
              <strong className="text-amber-300">Tienda VIP</strong> por <strong className="text-pink-300">35 Gemas Rosadas</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-display font-extrabold text-xs border border-slate-500/70 cursor-pointer shrink-0"
          >
            Volver al Mapa
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

