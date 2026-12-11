import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ShieldAlert as AfkAlertIcon,
  X as AfkCloseIcon,
} from 'lucide-react';
import { AtlasModal } from './components/AtlasModal';
import {
  CharacterCreationModal,
  StarterSlug,
} from './components/CharacterCreationModal';
import { CompeteGuildModal, CompeteTab } from './components/CompeteGuildModal';
import { CreatureSheetModal } from './components/CreatureSheetModal';
import {
  EvolutionCinematicEvent,
  EvolutionCinematicModal,
} from './components/EvolutionCinematicModal';
import {
  BattlePassModal,
  CalendarModal,
  GeneralGameModal,
  HelperModal,
  SantaEventModal,
  ShopBuyPayload,
  ShopSellPayload,
  TeamModal,
  TrainerProfileModal,
  VipModal,
  WardrobeModal,
} from './components/GameModals';
import { HudOverlay } from './components/HudOverlay';
import { IntroScreen } from './components/IntroScreen';
import { IvFusionModal } from './components/IvFusionModal';
import {
  MarketModal,
  PublishItemPayload,
  PublishPokemonPayload,
} from './components/MarketModal';
import { MissionClaimKind, MissionsModal } from './components/MissionsModal';
import { ProfessionsModal } from './components/ProfessionsModal';
import { VoteModal } from './components/VoteModal';
import { WelcomeBetaModal } from './components/WelcomeBetaModal';
import { WikiModal } from './components/WikiModal';
import { WorldBossModal } from './components/WorldBossModal';
import { WorldCanvas } from './components/WorldCanvas';
import { isBlockedForPokemon } from './data/worldCollision';
import {
  ActiveBoostState,
  ArenaState,
  AutoCaptureFilterConfig,
  BallKind,
  BallThrowEffect,
  BaseStatsBlock,
  BerryId,
  BoostItemId,
  BoostKind,
  BoxBagId,
  CarColorId,
  CharacterGender,
  ChatLinkedPokemon,
  ChatMessage,
  ClanDef,
  ClanEmblemId,
  ClanInviteRecord,
  ClanMember,
  ClanPassiveKind,
  ClanState,
  CombatEffect,
  CreatureInstance,
  DockMenuGroup,
  ElementType,
  EvoStoneId,
  FacingDirection,
  FloatingCombatText,
  FriendChatMessage,
  FriendEntry,
  GuildState,
  HeldItemId,
  HeroBannerId,
  HelperConfig,
  HuntSessionDropEntry,
  HuntSessionStats,
  HuntZoneDef,
  InventoryState,
  LanguageCode,
  MailMessage,
  MarketBid,
  MarketCurrency,
  MarketListing,
  MarketSaleMode,
  MarketSoldRecord,
  MissionsProgressState,
  ModalId,
  MountId,
  ProfessionCraftJob,
  ProfessionId,
  RarityTier,
  RemotePlayerPresence,
  ReviveKind,
  SantaCandyKind,
  SantaEventProgressState,
  ServerId,
  SoundSettings,
  StatusAilment,
  StatusHealKind,
  TrainerAuraId,
  TrainerOutfitId,
  UserAccountRecord,
  VipDurationDays,
  VipState,
  VipTierId,
  WildBannerEvent,
  WildMonsterEntity,
  WorldBossDamageEntry,
  WorldBossEventState,
  WorldBossRaiderEntity,
} from './data/gameTypes';
import {
  EVO_STONES_CATALOG,
  elementToStoneId,
  getEvolutionsForSpecies,
} from './data/evolutionData';
import {
  AURA_CATALOG,
  BATTLE_PASS_TIERS,
  BattlePassRewardDef,
  BERRIES_CATALOG,
  BERRY_DURATION_MS,
  BERRY_ORDER,
  BOOST_CATALOG,
  BOX_BACKPACK_CATALOG,
  CANDY_MAX_PER_STAT,
  CANDY_MAX_POINTS,
  CANDY_MAX_STATS,
  CANDY_STAT_META,
  CAR_MOUNT_COLORS,
  CHRISTMAS_HORSE_GEM_COST,
  CLAN_CREATE_GOLD_COST,
  CLAN_CREATE_MIN_LEVEL,
  CLAN_MAX_MEMBERS,
  CLAN_PASSIVES,
  CLAN_WEEKLY_CHALLENGES,
  computeClanEffectiveLevel,
  computeClanWeeklyChestReward,
  createDefaultSantaEventState,
  DEFAULT_GUILD_DONORS,
  ensureCurrentClanWeekly,
  ESSENCE_ELEMENTS,
  getCreatureCandySummary,
  getDailyWorldWeather,
  getElementWeatherMultiplier,
  getMaxBoxCapacity,
  getPassExpRequired,
  HELD_ITEMS_CATALOG,
  HUD_BANNER_CATALOG,
  LEAGUE_LEADERS,
  LeagueLeaderDef,
  normalizeSantaEventState,
  OUTFIT_CATALOG,
  POTION_CATALOG,
  PREMIUM_PASS_GEM_COST,
  PROFESSION_CRAFT_DURATION_MS,
  PROFESSION_META,
  PROFESSION_MIN_TRAINER_LEVEL,
  PROFESSION_MISSIONS,
  REVIVE_CATALOG,
  rollProfessionMaterialDrop,
  rollRandomWelcomeHeldItem,
  rollSantaCandyDrop,
  SANTA_CANDY_DEFS,
  SANTA_EVENT_PHASES,
  selectHuntTmDrop,
  STATUS_HEAL_CATALOG,
  TM_BY_ID,
  TM_CATALOG,
  VIP_TIERS_CATALOG,
} from './data/itemsCatalog';
import {
  ACHIEVEMENT_MILESTONES,
  BADGE_CASE_MILESTONES,
  COLLECTION_MILESTONES,
  computeCollectionBonuses,
  countClaimableMissions,
  createFreshMissionsState,
  DAILY_MISSIONS,
  ensureCurrentDailyMissions,
  evaluateAchievementProgress,
  evaluateCollectionProgress,
  evaluateDailyProgress,
  evaluateStoryProgress,
  formatMissionRewardSummary,
  getActiveGuidedStoryMission,
  MissionLiveContext,
  MissionRewardPayload,
  normalizeMissionsState,
  STORY_MISSIONS,
} from './data/missionsCatalog';
import { formatDurationCompact } from './data/i18n';
import { getTypeEffectiveness } from './data/typeChart';
import {
  ASSET_URLS,
  BALL_CONFIG,
  computeEquippedCreatureStats,
  computeWildCombatStats,
  createCreatureInstance,
  createDefaultBerries,
  createDefaultBoosts,
  createDefaultCandies,
  createDefaultEssences,
  createDefaultHeldItems,
  createDefaultRevives,
  createDefaultStatusHeals,
  createDefaultStones,
  createInitialMarketListings,
  ELEMENT_COLORS,
  getCreatureCombatSkills,
  getPokemonAnimUrl,
  HUNT_ZONES,
  INITIAL_CREATURES,
  INITIAL_INVENTORY,
  POKEMON_BY_SLUG,
  POKEMON_LIST,
  RARITY_CONFIG,
  WORLD_BOSS_ROTATION_SLUGS,
} from './data/worldData';
import { soundEngine } from './engine/soundEngine';
import {
  loadAllGameAssets,
  LoadedGameAssets,
  resolveHuntDropIconUrl,
} from './engine/spriteLoader';
import {
  AfkHuntCheckpoint,
  BackgroundHuntSimResult,
  BackgroundHuntSummary,
  MAX_AFK_HUNT_SECONDS,
  MIN_BACKGROUND_CATCHUP_SECONDS,
  MIN_OFFLINE_AFK_CLAIM_SECONDS,
  simulateBackgroundHuntElapsed,
} from './engine/backgroundHuntEngine';
import {
  auth,
  registerWithEmailPassword,
  reloadCurrentAuthUser,
  resendVerificationEmailForCurrentUser,
  sendCloudPasswordReset,
  signInWithEmailPassword,
  signInWithGooglePopup,
  signOutFirebase,
} from './lib/firebase';
import {
  CloudAdminGiftRecord,
  CloudPublicTrainer,
  ensureCloudUserProfile,
  fetchCloudTrainerLeaderboard,
  fetchCloudTrainersForGift,
  findCloudTrainerByName,
  loadCloudTrainerSave,
  markCloudAdminGiftClaimed,
  saveCloudTrainerSave,
  sendCloudAdminGift,
  subscribeUnclaimedCloudGifts,
  updateCloudUserDisplayName,
} from './lib/cloudSave';
import {
  acceptCloudMarketBid,
  buyCloudMarketListing,
  cancelCloudMarketListing,
  CloudMarketDeliveryRecord,
  formatListingLabel,
  markCloudMarketDeliveryClaimed,
  placeCloudMarketBid,
  publishCloudMarketListing,
  subscribeActiveCloudMarketListings,
  subscribeUnclaimedMarketDeliveries,
} from './lib/marketCloud';
import {
  CloudFriendThreadRecord,
  createCloudClan,
  createOrOpenCloudFriendThread,
  deleteCloudFriendThread,
  donateToCloudClan,
  inviteTrainerToCloudClan,
  joinCloudClan,
  leaveOrDisbandCloudClan,
  manageCloudClanMember,
  renameCloudClanMember,
  sendCloudFriendDirectMessage,
  subscribeCloudClanById,
  subscribeCloudClans,
  subscribeCloudFriendMessages,
  subscribeCloudFriendThreads,
} from './lib/socialCloud';

const LEGACY_SAVE_KEY = 'pokeidleve_save_v1';
const ACCOUNTS_KEY = 'pokeidleve_accounts_v1';
const SESSION_KEY = 'pokeidleve_session_v1';
const PENDING_GIFTS_STORAGE_KEY = 'pokeidleve_pending_gifts_v1';
const PENDING_CLOUD_META_KEY = 'pokeidleve_pending_cloud_meta_v1';

interface PendingCloudMeta {
  email: string;
  username: string;
  gender: CharacterGender;
}

function savePendingCloudMeta(meta: PendingCloudMeta): void {
  try {
    localStorage.setItem(PENDING_CLOUD_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

function loadPendingCloudMeta(): PendingCloudMeta | null {
  try {
    const raw = localStorage.getItem(PENDING_CLOUD_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.email === 'string' &&
      typeof parsed.username === 'string'
    ) {
      return {
        email: parsed.email,
        username: parsed.username,
        gender: parsed.gender === 'female' ? 'female' : 'male',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function clearPendingCloudMeta(): void {
  try {
    localStorage.removeItem(PENDING_CLOUD_META_KEY);
  } catch {
    // ignore
  }
}

function mapCloudAuthErrorMessage(
  err: unknown,
  context: 'login' | 'register' | 'reset'
): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg = err instanceof Error ? err.message : String(err);
  if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
    return 'El acceso con correo aún no está activado en Firebase Console (Authentication → Sign-in method → Correo electrónico/contraseña). Usa Google mientras se activa.';
  }
  if (code === 'auth/email-already-in-use' || msg.includes('email-already-in-use')) {
    return 'Ese correo ya está registrado en la nube. Inicia sesión o usa "¿Olvidaste tu contraseña?".';
  }
  if (code === 'auth/weak-password' || msg.includes('weak-password')) {
    return 'La contraseña en la nube debe tener al menos 6 caracteres.';
  }
  if (code === 'auth/invalid-email' || msg.includes('invalid-email')) {
    return 'El formato del correo electrónico no es válido.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found' ||
    msg.includes('invalid-credential')
  ) {
    return context === 'reset'
      ? 'No encontramos una cuenta en la nube con ese correo.'
      : 'Correo o contraseña incorrectos.';
  }
  if (code === 'auth/too-many-requests' || msg.includes('too-many-requests')) {
    return 'Demasiados intentos seguidos. Espera un minuto antes de volver a intentarlo.';
  }
  if (context === 'register') {
    return 'No se pudo completar el registro en la nube. Intenta de nuevo.';
  }
  if (context === 'reset') {
    return 'No se pudo enviar el correo de recuperación. Verifica tu dirección e intenta de nuevo.';
  }
  return 'No se pudo iniciar sesión en la nube. Verifica tus datos e intenta de nuevo.';
}

function loadPendingGiftsMap(): Record<string, MailMessage[]> {
  try {
    const raw = localStorage.getItem(PENDING_GIFTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, MailMessage[]>) : {};
  } catch {
    return {};
  }
}

function enqueuePendingGiftMail(targetUsername: string, mail: MailMessage): void {
  const key = targetUsername.trim().toLowerCase();
  if (!key) return;
  try {
    const map = loadPendingGiftsMap();
    const list = Array.isArray(map[key]) ? map[key] : [];
    map[key] = [mail, ...list].slice(0, 30);
    localStorage.setItem(PENDING_GIFTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

function consumePendingGiftMailsForAccount(username: string): MailMessage[] {
  const key = username.trim().toLowerCase();
  if (!key) return [];
  try {
    const map = loadPendingGiftsMap();
    const pending = Array.isArray(map[key]) ? map[key] : [];
    if (pending.length === 0) return [];
    delete map[key];
    localStorage.setItem(PENDING_GIFTS_STORAGE_KEY, JSON.stringify(map));
    return pending;
  } catch {
    return [];
  }
}

function getAccountSaveKey(username: string, serverId: ServerId = 'official_beta'): string {
  return `pokeidleve_save_v1_${username.trim().toLowerCase()}_${serverId}`;
}

function loadStoredAccounts(): UserAccountRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a): a is UserAccountRecord =>
        Boolean(a && typeof a.username === 'string' && typeof a.password === 'string')
    );
  } catch {
    return [];
  }
}

function persistStoredAccounts(accounts: UserAccountRecord[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

function loadStoredSessionUsername(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw && raw.trim() ? raw.trim() : null;
  } catch {
    return null;
  }
}

function persistStoredSessionUsername(username: string | null): void {
  try {
    if (username) localStorage.setItem(SESSION_KEY, username);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

interface SavedGameState {
  version: number;
  savedAt: string;
  playerName?: string;
  hasCreatedCharacter?: boolean;
  welcomeBetaV2Claimed?: boolean;
  currentZoneId: string;
  heroGender: CharacterGender;
  heroOutfit?: TrainerOutfitId;
  heroAura?: TrainerAuraId;
  heroBanner?: HeroBannerId;
  unlockedOutfits?: TrainerOutfitId[];
  unlockedAuras?: TrainerAuraId[];
  unlockedBanners?: HeroBannerId[];
  unlockedBoxBags?: BoxBagId[];
  heroX: number;
  heroY: number;
  playerLevel: number;
  playerHp: number;
  playerExpPct: number;
  gold: number;
  gems: number;
  dmenciaBonusGranted?: boolean;
  creatures: CreatureInstance[];
  activeCreatureUid: string;
  inventory: InventoryState;
  activeBoosts?: ActiveBoostState;
  discoveredSpecies: string[];
  shinyDiscoveredSpecies?: string[];
  openedChests: string[];
  helper: HelperConfig;
  claimedDays: number[];
  passLevel: number;
  passExp: number;
  claimedPassTiers: number[];
  premiumPassUnlocked: boolean;
  claimedPremiumTiers: number[];
  mailbox: MailMessage[];
  guildState: GuildState;
  clanState?: ClanState;
  arenaState: ArenaState;
  vipState?: VipState;
  language?: LanguageCode;
  soundSettings?: SoundSettings;
  lastCalendarClaimAt?: number;
  defeatedLegendaryUntil?: Record<string, number>;
  marketSoldHistory?: MarketSoldRecord[];
  friends?: FriendEntry[];
  missions?: MissionsProgressState;
  afkHuntCheckpoint?: AfkHuntCheckpoint;
  activeProfession?: ProfessionId | null;
  professionCraftJob?: ProfessionCraftJob | null;
  santaEvent?: SantaEventProgressState;
  unlockedMounts?: MountId[];
  equippedMount?: MountId;
  mountColor?: CarColorId;
  lastVoteAt?: number;
  totalVotes?: number;
}

function createEmptyActiveBoosts(): ActiveBoostState {
  return {
    poke_exp: null,
    trainer_exp: null,
    capture: null,
    shiny: null,
  };
}

function normalizeActiveBoosts(raw?: Partial<ActiveBoostState>): ActiveBoostState {
  const now = Date.now();
  const base = createEmptyActiveBoosts();
  const kinds: BoostKind[] = ['poke_exp', 'trainer_exp', 'capture', 'shiny'];
  for (const k of kinds) {
    const slot = raw?.[k];
    if (slot && typeof slot.expiresAt === 'number' && slot.expiresAt > now) {
      base[k] = slot;
    }
  }
  return base;
}

const BURN_DURATION_MS = 8000;
const POISON_DURATION_MS = 9000;
const STAT_DEBUFF_DURATION_MS = 5500;

function getActiveShinyBonusPct(boosts: ActiveBoostState): number {
  const slot = boosts.shiny;
  if (!slot || slot.expiresAt <= Date.now()) return 0;
  return slot.powerPct;
}

const DEFAULT_AUTO_CAPTURE_FILTER: AutoCaptureFilterConfig = {
  mode: 'all',
  rarities: ['NORMAL', 'RARO', 'ÉPICO', 'LEGENDARIO'],
  minIvPct: 0,
};

function matchesWildAutoCaptureFilter(
  m: WildMonsterEntity,
  filter?: AutoCaptureFilterConfig
): boolean {
  if (!filter || filter.mode !== 'filter') return true;
  const rarityMatch =
    filter.rarities.includes(m.rarity) ||
    (m.isShiny && filter.rarities.includes('SHINY'));
  const ivMatch = (m.geneticsPct ?? 50) >= (filter.minIvPct ?? 0);
  return rarityMatch && ivMatch;
}

const DEFAULT_HELPER: HelperConfig = {
  enabled: true,
  autoHunt: true,
  autoCapture: false,
  autoCaptureFilter: DEFAULT_AUTO_CAPTURE_FILTER,
  autoCaptureNormal: false,
  normalBall: 'great',
  normalFilter: DEFAULT_AUTO_CAPTURE_FILTER,
  autoCaptureShiny: false,
  shinyBall: 'ultra',
  shinyMinIvPct: 0,
  autoPotion: true,
  autoPotionChoice: 'smart',
  selectedBall: 'great',
  downgradeBall: true,
  autoHealPct: 45,
  autoRevive: false,
  selectedRevive: 'revive_50',
  downgradeRevive: true,
  autoStatusHeal: true,
};

const DEFAULT_GUILD_STATE: GuildState = {
  joinedGuildId: null,
  guildLevel: 1,
  guildExp: 0,
  contributionPoints: 0,
  lastSupplyDay: 0,
};

const DEFAULT_CLAN_STATE: ClanState = {
  activeClan: null,
  contributionPoints: 0,
  lastChestDay: 0,
};

function getClanPassiveBonusPct(clan: ClanDef | null, kind: ClanPassiveKind): number {
  if (!clan || clan.passive !== kind) return 0;
  const def = CLAN_PASSIVES.find((p) => p.id === kind);
  if (!def) return 0;
  return def.basePct + Math.max(0, clan.level - 1) * def.perLvPct;
}

const DEFAULT_ARENA_STATE: ArenaState = {
  elo: 1050,
  wins: 0,
  losses: 0,
  streak: 0,
  defeatedLeaderIds: [],
};

const DEFAULT_VIP_STATE: VipState = {
  activeTier: null,
  purchasedAt: 0,
  expiresAt: 0,
  durationDays: undefined,
  claimedDailyDay: 0,
};

function createInitialMailbox(): MailMessage[] {
  return [
    {
      id: 'mail-welcome-launch',
      title: '¡Bienvenido a PokeIdleVe Online!',
      sender: 'Liga Pokémon · Villa Brisa',
      body: 'Tu aventura en Villa Brisa está lista. Ya están disponibles las 50 MTs elementales, 9 Piedras Evolutivas, Objetos Equipables, Bayas, Liga Pokémon y Arena PvP. ¡Reclama tu paquete de inicio con 100 Poké Balls, 50 Super Balls, 20 Ultra Balls y 10 Premier Balls!',
      timestamp: 'Hoy · 12:00',
      read: false,
      kind: 'reward',
      rewardClaimed: false,
      reward: {
        gold: 3500,
        gems: 3,
        stone: 'stone_fire',
        tmId: 'tm05',
        balls: { poke: 100, great: 50, ultra: 20, premier: 10 },
      },
    },
  ];
}

function mergeEvolutionMails(
  prevMail: MailMessage[],
  creatureList: CreatureInstance[]
): MailMessage[] {
  let next = prevMail;
  for (const c of creatureList) {
    const sp = POKEMON_BY_SLUG[c.speciesSlug];
    if (!sp) continue;
    const evos = getEvolutionsForSpecies(c.speciesSlug);
    for (const rule of evos) {
      if (c.level < rule.minLevel) continue;
      const mailId = `evo-${c.uid}-${rule.targetSlug}`;
      if (next.some((m) => m.id === mailId)) continue;
      const targetSp = POKEMON_BY_SLUG[rule.targetSlug];
      if (!targetSp) continue;
      const stoneDef = EVO_STONES_CATALOG[rule.stoneId];
      const note: MailMessage = {
        id: mailId,
        title: `¡${c.nickname} puede evolucionar a ${targetSp.name}!`,
        sender: 'Laboratorio Evolutivo',
        body: `Tu ${c.nickname} (${sp.name}) alcanzó el Nv.${c.level} (requisito Nv.${rule.minLevel}). Abre su ficha y usa 1× ${stoneDef.name}${c.isShiny ? ' + 1× Piedra Shiny' : ''} para evolucionarlo a ${targetSp.name}.`,
        timestamp: new Date().toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        read: false,
        kind: 'evolution',
        relatedCreatureUid: c.uid,
      };
      next = [note, ...next];
    }
  }
  return next;
}

function canInflictStatus(
  targetElements: ElementType[],
  status: StatusAilment
): boolean {
  if (status === 'burn') {
    return !targetElements.includes('FUEGO');
  }
  return !targetElements.includes('VENENO') && !targetElements.includes('ACERO');
}

function normalizeCreature(c: CreatureInstance): CreatureInstance {
  const sp = POKEMON_BY_SLUG[c.speciesSlug] ?? POKEMON_BY_SLUG.scyther;
  const now = Date.now();
  const hasValidBerry =
    Boolean(c.berry && c.berry in BERRY_DURATION_MS) &&
    (typeof c.berryExpiresAt !== 'number' || c.berryExpiresAt > now);
  return {
    ...c,
    statusEffect:
      c.statusEffect === 'burn' || c.statusEffect === 'poison'
        ? c.statusEffect
        : null,
    statusUntil:
      (c.statusEffect === 'burn' || c.statusEffect === 'poison')
        ? c.statusUntil ?? now + BURN_DURATION_MS
        : undefined,
    essenceBonusPct: c.essenceBonusPct ?? 0,
    candyStats: c.candyStats ? { ...c.candyStats } : {},
    ivFusionStats: Array.isArray(c.ivFusionStats) ? [...c.ivFusionStats].slice(0, 2) : undefined,
    equippedTms: Array.isArray(c.equippedTms)
      ? [...c.equippedTms, null, null, null, null, null].slice(0, 5)
      : [null, null, null, null, null],
    equippedItems: Array.isArray(c.equippedItems)
      ? [...c.equippedItems, null, null].slice(0, 2)
      : [null, null],
    berry: hasValidBerry ? c.berry : null,
    berryExpiresAt: hasValidBerry
      ? typeof c.berryExpiresAt === 'number'
        ? c.berryExpiresAt
        : now + (BERRY_DURATION_MS[c.berry as BerryId] ?? 20 * 60_000)
      : undefined,
    nickname: c.nickname || sp.name,
  };
}

function mergeMaterialSlots(
  list: InventoryState['materials']
): InventoryState['materials'] {
  const byId = new Map<string, InventoryState['materials'][number]>();
  for (const item of list) {
    if (!item?.id) continue;
    const prev = byId.get(item.id);
    if (prev) {
      prev.count += Math.max(0, item.count ?? 0);
    } else {
      byId.set(item.id, { ...item, count: Math.max(0, item.count ?? 0) });
    }
  }
  return Array.from(byId.values());
}

function normalizeInventory(raw?: Partial<InventoryState>): InventoryState {
  const rawMats =
    Array.isArray(raw?.materials) && raw.materials.length > 0
      ? raw.materials
      : INITIAL_INVENTORY.materials;
  return {
    balls: { ...INITIAL_INVENTORY.balls, ...(raw?.balls ?? {}) },
    potions: raw?.potions ?? INITIAL_INVENTORY.potions,
    superPotions: raw?.superPotions ?? INITIAL_INVENTORY.superPotions ?? 0,
    revives: { ...createDefaultRevives(), ...(raw?.revives ?? {}) },
    statusHeals: { ...createDefaultStatusHeals(), ...(raw?.statusHeals ?? {}) },
    masterKeys: raw?.masterKeys ?? INITIAL_INVENTORY.masterKeys,
    stones: { ...createDefaultStones(), ...(raw?.stones ?? {}) },
    heldItems: { ...createDefaultHeldItems(), ...(raw?.heldItems ?? {}) },
    berries: { ...createDefaultBerries(), ...(raw?.berries ?? {}) },
    tms: { ...(raw?.tms ?? INITIAL_INVENTORY.tms) },
    essences: { ...createDefaultEssences(), ...(raw?.essences ?? {}) },
    candies: { ...createDefaultCandies(), ...(raw?.candies ?? {}) },
    boosts: { ...createDefaultBoosts(), ...(raw?.boosts ?? {}) },
    materials: mergeMaterialSlots(rawMats),
  };
}

const VALID_OUTFITS: TrainerOutfitId[] = [
  'classic',
  'royal',
  'tuxedo',
  'knight',
  'akatsuki',
  'epic_adventurer',
  'poke_ace',
  'poke_ranger',
  'astronaut',
  'pikachu_hoodie',
  'pirate',
  'sailor',
  'armada',
  'doctor',
  'brawler',
  'santa_noel',
];

const VALID_MOUNTS: MountId[] = ['none', 'holiday_convertible', 'christmas_horse'];
const VALID_BOX_BAGS: BoxBagId[] = ['box_bag_50', 'box_bag_100'];
const VALID_CAR_COLORS: CarColorId[] = ['red', 'blue', 'white', 'green'];

const VALID_AURAS: TrainerAuraId[] = [
  'none',
  'power_cyan',
  'power_gold',
  'power_crimson',
  'power_violet',
  'power_obsidian',
  'shadow_blue',
  'shadow_red',
  'shadow_fuchsia',
];

const VALID_BANNERS: HeroBannerId[] = [
  'default',
  'blizzard',
  'lava',
  'meadow',
  'dark_storm',
  'meteor_shower',
  'christmas_eve',
];

const VALID_PROFESSIONS: ProfessionId[] = ['stylist', 'inventor', 'scientist'];

function createFreshSaveState(
  username = 'Entrenador',
  gender: CharacterGender = 'male'
): SavedGameState {
  const cleanUser = username.trim().slice(0, 16) || 'Entrenador';
  const isDmenciaFounder = cleanUser.toLowerCase() === 'dmencia24';
  return {
    version: 1,
    savedAt: new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    playerName: cleanUser,
    hasCreatedCharacter: false,
    welcomeBetaV2Claimed: false,
    currentZoneId: 'villa_brisa',
    heroGender: gender,
    heroOutfit: 'classic',
    heroAura: 'none',
    heroBanner: 'default',
    unlockedOutfits: ['classic'],
    unlockedAuras: ['none'],
    unlockedBanners: ['default'],
    unlockedBoxBags: [],
    heroX: 720,
    heroY: 515,
    playerLevel: 1,
    playerHp: 3440,
    playerExpPct: 0,
    gold: 3500,
    gems: isDmenciaFounder ? 1000 : 5,
    dmenciaBonusGranted: isDmenciaFounder,
    creatures: INITIAL_CREATURES.map(normalizeCreature),
    activeCreatureUid: INITIAL_CREATURES[0].uid,
    inventory: normalizeInventory({ ...INITIAL_INVENTORY, tms: {} }),
    activeBoosts: createEmptyActiveBoosts(),
    discoveredSpecies: [],
    shinyDiscoveredSpecies: [],
    openedChests: [],
    helper: { ...DEFAULT_HELPER },
    claimedDays: [],
    passLevel: 1,
    passExp: 0,
    claimedPassTiers: [],
    premiumPassUnlocked: false,
    claimedPremiumTiers: [],
    mailbox: createInitialMailbox(),
    guildState: { ...DEFAULT_GUILD_STATE },
    clanState: { ...DEFAULT_CLAN_STATE },
    arenaState: { ...DEFAULT_ARENA_STATE },
    vipState: { ...DEFAULT_VIP_STATE },
    language: 'es',
    soundSettings: { musicVol: 45, sfxVol: 70, muted: false },
    lastCalendarClaimAt: 0,
    defeatedLegendaryUntil: {},
    marketSoldHistory: [],
    friends: [],
    missions: createFreshMissionsState(),
    activeProfession: null,
    professionCraftJob: null,
    santaEvent: createDefaultSantaEventState(),
    unlockedMounts: [],
    equippedMount: 'none',
    mountColor: 'red',
  };
}

function parseSavedStateObject(
  rawObj: unknown,
  accountHint?: string
): SavedGameState | null {
  if (!rawObj || typeof rawObj !== 'object') return null;
  const parsed = rawObj as Partial<SavedGameState>;
  if (!Array.isArray(parsed.creatures)) return null;

  const zoneExists = HUNT_ZONES.some((z) => z.id === parsed.currentZoneId);
  const creatures =
    parsed.creatures.length > 0
      ? parsed.creatures.map(normalizeCreature)
      : INITIAL_CREATURES.map(normalizeCreature);
  const savedOutfit: TrainerOutfitId = VALID_OUTFITS.includes(
    parsed.heroOutfit as TrainerOutfitId
  )
    ? (parsed.heroOutfit as TrainerOutfitId)
    : 'classic';
  const savedAura: TrainerAuraId = VALID_AURAS.includes(
    parsed.heroAura as TrainerAuraId
  )
    ? (parsed.heroAura as TrainerAuraId)
    : 'none';
  const savedBanner: HeroBannerId = VALID_BANNERS.includes(
    parsed.heroBanner as HeroBannerId
  )
    ? (parsed.heroBanner as HeroBannerId)
    : 'default';
  const rawUnlocked: TrainerOutfitId[] = Array.isArray(parsed.unlockedOutfits)
    ? parsed.unlockedOutfits.filter((o): o is TrainerOutfitId =>
        VALID_OUTFITS.includes(o as TrainerOutfitId)
      )
    : ['classic', savedOutfit];
  const unlockedSet = new Set<TrainerOutfitId>(['classic', ...rawUnlocked]);
  const rawUnlockedAuras: TrainerAuraId[] = Array.isArray(parsed.unlockedAuras)
    ? parsed.unlockedAuras.filter((a): a is TrainerAuraId =>
        VALID_AURAS.includes(a as TrainerAuraId)
      )
    : ['none', ...(savedAura !== 'none' ? [savedAura] : [])];
  const unlockedAuraSet = new Set<TrainerAuraId>(['none', ...rawUnlockedAuras]);
  const resolvedAura: TrainerAuraId = unlockedAuraSet.has(savedAura)
    ? savedAura
    : 'none';
  const rawUnlockedBanners: HeroBannerId[] = Array.isArray(parsed.unlockedBanners)
    ? parsed.unlockedBanners.filter((b): b is HeroBannerId =>
        VALID_BANNERS.includes(b as HeroBannerId)
      )
    : ['default'];
  const unlockedBannerSet = new Set<HeroBannerId>(['default', ...rawUnlockedBanners]);
  const resolvedBanner: HeroBannerId = unlockedBannerSet.has(savedBanner)
    ? savedBanner
    : 'default';
  const candidateFounder = (accountHint ?? parsed.playerName ?? '')
    .trim()
    .toLowerCase();
  const isDmenciaFounder = candidateFounder === 'dmencia24';
  const bonusAlreadyGranted = Boolean(parsed.dmenciaBonusGranted);
  const rawGems = typeof parsed.gems === 'number' ? parsed.gems : 5;
  const resolvedGems =
    isDmenciaFounder && !bonusAlreadyGranted
      ? Math.max(rawGems, 1000)
      : rawGems;
  const resolvedBonusGranted = bonusAlreadyGranted || isDmenciaFounder;

  return {
    version: parsed.version ?? 1,
    savedAt: parsed.savedAt ?? new Date().toLocaleTimeString('es-ES'),
    playerName:
      typeof parsed.playerName === 'string' && parsed.playerName.trim()
        ? parsed.playerName.trim().slice(0, 16)
        : 'Entrenador',
    hasCreatedCharacter: parsed.hasCreatedCharacter ?? true,
    welcomeBetaV2Claimed:
      typeof parsed.welcomeBetaV2Claimed === 'boolean'
        ? parsed.welcomeBetaV2Claimed
        : (parsed.hasCreatedCharacter ?? true),
    currentZoneId: zoneExists ? parsed.currentZoneId! : 'villa_brisa',
    heroGender: parsed.heroGender === 'female' ? 'female' : 'male',
    heroOutfit: savedOutfit,
    heroAura: resolvedAura,
    heroBanner: resolvedBanner,
    unlockedOutfits: Array.from(unlockedSet),
    unlockedAuras: Array.from(unlockedAuraSet),
    unlockedBanners: Array.from(unlockedBannerSet),
    unlockedBoxBags: Array.isArray(parsed.unlockedBoxBags)
      ? Array.from(
          new Set(
            parsed.unlockedBoxBags.filter((b): b is BoxBagId =>
              VALID_BOX_BAGS.includes(b as BoxBagId)
            )
          )
        )
      : [],
    activeProfession: VALID_PROFESSIONS.includes(parsed.activeProfession as ProfessionId)
      ? (parsed.activeProfession as ProfessionId)
      : null,
    professionCraftJob:
      parsed.professionCraftJob &&
      typeof parsed.professionCraftJob === 'object' &&
      typeof parsed.professionCraftJob.missionId === 'string' &&
      PROFESSION_MISSIONS.some((m) => m.id === parsed.professionCraftJob?.missionId) &&
      typeof parsed.professionCraftJob.startedAt === 'number' &&
      Number.isFinite(parsed.professionCraftJob.startedAt) &&
      typeof parsed.professionCraftJob.completesAt === 'number' &&
      Number.isFinite(parsed.professionCraftJob.completesAt)
        ? {
            missionId: parsed.professionCraftJob.missionId,
            profession: parsed.professionCraftJob.profession,
            category: parsed.professionCraftJob.category,
            rewardId: parsed.professionCraftJob.rewardId,
            title: parsed.professionCraftJob.title,
            startedAt: parsed.professionCraftJob.startedAt,
            completesAt: parsed.professionCraftJob.completesAt,
          }
        : null,
    santaEvent: normalizeSantaEventState(parsed.santaEvent),
    unlockedMounts: Array.isArray(parsed.unlockedMounts)
      ? Array.from(
          new Set(
            parsed.unlockedMounts.filter(
              (m): m is MountId => VALID_MOUNTS.includes(m as MountId) && m !== 'none'
            )
          )
        )
      : [],
    equippedMount:
      VALID_MOUNTS.includes(parsed.equippedMount as MountId) &&
      Array.isArray(parsed.unlockedMounts) &&
      parsed.unlockedMounts.includes(parsed.equippedMount as MountId)
        ? (parsed.equippedMount as MountId)
        : 'none',
    mountColor: VALID_CAR_COLORS.includes(parsed.mountColor as CarColorId)
      ? (parsed.mountColor as CarColorId)
      : 'red',
    heroX:
      typeof parsed.heroX === 'number' ? parsed.heroX : HUNT_ZONES[0].spawnX,
    heroY:
      typeof parsed.heroY === 'number' ? parsed.heroY : HUNT_ZONES[0].spawnY,
    playerLevel: typeof parsed.playerLevel === 'number' ? parsed.playerLevel : 1,
    playerHp: typeof parsed.playerHp === 'number' ? parsed.playerHp : 3440,
    playerExpPct:
      typeof parsed.playerExpPct === 'number' ? parsed.playerExpPct : 0,
    gold: typeof parsed.gold === 'number' ? parsed.gold : 3500,
    gems: resolvedGems,
    dmenciaBonusGranted: resolvedBonusGranted,
    creatures,
    activeCreatureUid:
      parsed.activeCreatureUid &&
      creatures.some((c) => c.uid === parsed.activeCreatureUid)
        ? parsed.activeCreatureUid
        : creatures[0].uid,
    inventory: normalizeInventory(parsed.inventory),
    activeBoosts: normalizeActiveBoosts(parsed.activeBoosts),
    discoveredSpecies: Array.isArray(parsed.discoveredSpecies)
      ? parsed.discoveredSpecies
      : [],
    shinyDiscoveredSpecies: Array.isArray(parsed.shinyDiscoveredSpecies)
      ? parsed.shinyDiscoveredSpecies
      : creatures
          .filter((c) => c.isShiny || c.hasRainbowGlow)
          .map((c) => c.speciesSlug),
    openedChests: Array.isArray(parsed.openedChests) ? parsed.openedChests : [],
    helper: {
      ...DEFAULT_HELPER,
      ...(parsed.helper ?? {}),
      autoStatusHeal: parsed.helper?.autoStatusHeal ?? true,
      autoCaptureNormal:
        parsed.helper?.autoCaptureNormal ??
        (parsed.helper?.autoCaptureShiny ? false : Boolean(parsed.helper?.autoCapture)),
      normalBall:
        parsed.helper?.normalBall ?? parsed.helper?.selectedBall ?? 'great',
      normalFilter: {
        ...DEFAULT_AUTO_CAPTURE_FILTER,
        ...(parsed.helper?.normalFilter ?? parsed.helper?.autoCaptureFilter ?? {}),
        rarities: (
          parsed.helper?.normalFilter?.rarities ??
          parsed.helper?.autoCaptureFilter?.rarities ??
          DEFAULT_AUTO_CAPTURE_FILTER.rarities
        ).filter((r) => r !== 'SHINY'),
      },
      autoCaptureShiny: parsed.helper?.autoCaptureShiny ?? false,
      shinyBall: parsed.helper?.shinyBall ?? 'ultra',
      shinyMinIvPct: parsed.helper?.shinyMinIvPct ?? 0,
      autoPotionChoice: parsed.helper?.autoPotionChoice ?? 'smart',
      autoCaptureFilter: {
        ...DEFAULT_AUTO_CAPTURE_FILTER,
        ...(parsed.helper?.autoCaptureFilter ?? {}),
      },
    },
    claimedDays: Array.isArray(parsed.claimedDays) ? parsed.claimedDays : [],
    passLevel: typeof parsed.passLevel === 'number' ? Math.min(50, parsed.passLevel) : 1,
    passExp: typeof parsed.passExp === 'number' ? parsed.passExp : 0,
    claimedPassTiers: Array.isArray(parsed.claimedPassTiers)
      ? parsed.claimedPassTiers
      : [],
    premiumPassUnlocked: Boolean(parsed.premiumPassUnlocked),
    claimedPremiumTiers: Array.isArray(parsed.claimedPremiumTiers)
      ? parsed.claimedPremiumTiers
      : [],
    mailbox:
      Array.isArray(parsed.mailbox) && parsed.mailbox.length > 0
        ? parsed.mailbox
            .filter((m) => m.id !== 'mail-guide-types')
            .map((m) =>
              m.id === 'mail-welcome-launch' && !m.rewardClaimed
                ? {
                    ...m,
                    body: 'Tu aventura en Villa Brisa está lista. Ya están disponibles las 50 MTs elementales, 9 Piedras Evolutivas, Objetos Equipables, Bayas, Liga Pokémon y Arena PvP. ¡Reclama tu paquete de inicio con 100 Poké Balls, 50 Super Balls, 20 Ultra Balls y 10 Premier Balls!',
                    reward: {
                      ...(m.reward ?? {}),
                      gold: 3500,
                      gems: 3,
                      stone: 'stone_fire',
                      tmId: 'tm05',
                      balls: { poke: 100, great: 50, ultra: 20, premier: 10 },
                    },
                  }
                : m
            )
        : createInitialMailbox(),
    guildState: { ...DEFAULT_GUILD_STATE, ...(parsed.guildState ?? {}) },
    clanState: parsed.clanState
      ? ensureCurrentClanWeekly({
          activeClan: parsed.clanState.activeClan ?? null,
          contributionPoints: parsed.clanState.contributionPoints ?? 0,
          lastChestDay: parsed.clanState.lastChestDay ?? 0,
          weekly: parsed.clanState.weekly,
        })
      : ensureCurrentClanWeekly({ ...DEFAULT_CLAN_STATE }),
    arenaState: { ...DEFAULT_ARENA_STATE, ...(parsed.arenaState ?? {}) },
    vipState: parsed.vipState
      ? (() => {
          const tier = parsed.vipState.activeTier ?? null;
          const pAt = parsed.vipState.purchasedAt ?? 0;
          const legacyExp =
            typeof parsed.vipState.expiresAt === 'number'
              ? parsed.vipState.expiresAt
              : tier
                ? (pAt || Date.now()) + 30 * 86_400_000
                : 0;
          const stillValid = Boolean(tier && legacyExp > Date.now());
          return {
            activeTier: stillValid ? tier : null,
            purchasedAt: stillValid ? pAt : 0,
            expiresAt: stillValid ? legacyExp : 0,
            durationDays: stillValid ? parsed.vipState.durationDays ?? 30 : undefined,
            claimedDailyDay: parsed.vipState.claimedDailyDay ?? 0,
          };
        })()
      : { ...DEFAULT_VIP_STATE },
    language: parsed.language === 'pt-BR' ? 'pt-BR' : 'es',
    soundSettings: {
      musicVol:
        typeof parsed.soundSettings?.musicVol === 'number'
          ? parsed.soundSettings.musicVol
          : 45,
      sfxVol:
        typeof parsed.soundSettings?.sfxVol === 'number'
          ? parsed.soundSettings.sfxVol
          : 70,
      muted: Boolean(parsed.soundSettings?.muted),
    },
    lastCalendarClaimAt:
      typeof parsed.lastCalendarClaimAt === 'number'
        ? parsed.lastCalendarClaimAt
        : 0,
    defeatedLegendaryUntil:
      parsed.defeatedLegendaryUntil &&
      typeof parsed.defeatedLegendaryUntil === 'object'
        ? parsed.defeatedLegendaryUntil
        : {},
    marketSoldHistory: Array.isArray(parsed.marketSoldHistory)
      ? parsed.marketSoldHistory
      : [],
    friends: Array.isArray(parsed.friends) ? parsed.friends : [],
    missions: normalizeMissionsState(parsed.missions, {
      arenaWins: parsed.arenaState?.wins ?? 0,
      openedChestsCount: Array.isArray(parsed.openedChests)
        ? parsed.openedChests.length
        : 0,
    }),
    afkHuntCheckpoint:
      parsed.afkHuntCheckpoint &&
      typeof parsed.afkHuntCheckpoint === 'object' &&
      typeof parsed.afkHuntCheckpoint.zoneId === 'string' &&
      typeof parsed.afkHuntCheckpoint.lastActiveAt === 'number'
        ? {
            zoneId: parsed.afkHuntCheckpoint.zoneId,
            autoHuntActive: Boolean(parsed.afkHuntCheckpoint.autoHuntActive),
            lastActiveAt: parsed.afkHuntCheckpoint.lastActiveAt,
          }
        : undefined,
    lastVoteAt:
      typeof parsed.lastVoteAt === 'number' && Number.isFinite(parsed.lastVoteAt)
        ? parsed.lastVoteAt
        : 0,
    totalVotes:
      typeof parsed.totalVotes === 'number' && Number.isFinite(parsed.totalVotes)
        ? Math.max(0, Math.floor(parsed.totalVotes))
        : 0,
  };
}

function loadSavedState(
  storageKey = LEGACY_SAVE_KEY,
  accountHint?: string
): SavedGameState | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    return parseSavedStateObject(JSON.parse(raw), accountHint);
  } catch {
    return null;
  }
}

function pickRandomHuntSpawn(zone: HuntZoneDef): { x: number; y: number } {
  if (zone.isSafeHub) {
    return { x: zone.spawnX, y: zone.spawnY };
  }
  const marginX = Math.min(300, Math.round(zone.worldWidth * 0.14));
  const marginY = Math.min(260, Math.round(zone.worldHeight * 0.16));
  const spanX = Math.max(120, zone.worldWidth - marginX * 2);
  const spanY = Math.max(120, zone.worldHeight - marginY * 2);

  for (let attempt = 0; attempt < 48; attempt++) {
    const candX = Math.round(marginX + Math.random() * spanX);
    const candY = Math.round(marginY + Math.random() * spanY);
    if (
      !isBlockedForPokemon(zone, candX, candY) &&
      !isBlockedForPokemon(zone, candX - 58, candY + 8)
    ) {
      return { x: candX, y: candY };
    }
  }

  const clusters = zone.spawnClusters ?? [];
  if (clusters.length > 0) {
    for (let i = 0; i < 16; i++) {
      const c = clusters[Math.floor(Math.random() * clusters.length)];
      const ang = Math.random() * Math.PI * 2;
      const dist = 55 + Math.random() * 140;
      const candX = Math.round(
        Math.max(240, Math.min(zone.worldWidth - 240, c.x + Math.cos(ang) * dist))
      );
      const candY = Math.round(
        Math.max(220, Math.min(zone.worldHeight - 220, c.y + Math.sin(ang) * dist))
      );
      if (!isBlockedForPokemon(zone, candX, candY)) {
        return { x: candX, y: candY };
      }
    }
  }

  return { x: zone.spawnX, y: zone.spawnY };
}

function getZoneSpawnPool(zone: HuntZoneDef) {
  const curatedPool = (zone.curatedSlugs ?? [])
    .map((slug) => POKEMON_BY_SLUG[slug])
    .filter(Boolean);
  const fallbackPool = POKEMON_LIST.filter((p) => p.huntZoneId === zone.id);
  return curatedPool.length > 0
    ? curatedPool
    : fallbackPool.length > 0
      ? fallbackPool
      : POKEMON_LIST;
}

function getZoneClusters(zone: HuntZoneDef) {
  return zone.spawnClusters && zone.spawnClusters.length > 0
    ? zone.spawnClusters
    : [
        {
          x: Math.min(zone.worldWidth - 340, zone.spawnX + 120),
          y: zone.spawnY,
        },
        {
          x: Math.round(zone.worldWidth * 0.7),
          y: Math.round(zone.worldHeight * 0.34),
        },
        {
          x: Math.round(zone.worldWidth * 0.68),
          y: Math.round(zone.worldHeight * 0.66),
        },
      ];
}

function createWildMonsterEntity(
  zone: HuntZoneDef,
  index: number,
  occupiedCoords: { x: number; y: number }[],
  forcedSpecies?: (typeof POKEMON_LIST)[number] | null,
  shinyBonusPct = 0
): WildMonsterEntity {
  const pool = getZoneSpawnPool(zone);
  const clusters = getZoneClusters(zone);
  const sp = forcedSpecies ?? pool[Math.floor(Math.random() * pool.length)];

  const slotIdx = pool.findIndex((p) => p.slug === sp.slug);
  const span = Math.max(1, zone.maxLevel - zone.minLevel);
  const targetLv =
    pool.length > 1 && slotIdx >= 0
      ? Math.round(zone.minLevel + (slotIdx / (pool.length - 1)) * span)
      : Math.round((zone.minLevel + zone.maxLevel) / 2);

  const level = Math.max(
    zone.minLevel,
    Math.min(zone.maxLevel, targetLv + Math.floor(Math.random() * 5) - 2)
  );

  const cluster = clusters[index % clusters.length];
  let x = cluster.x;
  let y = cluster.y;
  let placed = false;

  for (let attempt = 0; attempt < 48; attempt++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 210;
    const candX = cluster.x + Math.cos(ang) * dist;
    const candY = cluster.y + Math.sin(ang) * dist;
    const minGap = attempt < 30 ? 96 : 64;
    const spaced = occupiedCoords.every(
      (other) => Math.hypot(candX - other.x, candY - other.y) >= minGap
    );
    if (!isBlockedForPokemon(zone, candX, candY) && spaced) {
      x = Math.round(candX);
      y = Math.round(candY);
      placed = true;
      break;
    }
  }

  if (!placed) {
    for (let scan = 0; scan < 72; scan++) {
      const fbX = 320 + Math.random() * (zone.worldWidth - 640);
      const fbY = 300 + Math.random() * (zone.worldHeight - 580);
      const minGap = scan < 40 ? 64 : 28;
      const fbSpaced = occupiedCoords.every(
        (other) => Math.hypot(fbX - other.x, fbY - other.y) >= minGap
      );
      if (!isBlockedForPokemon(zone, fbX, fbY) && fbSpaced) {
        x = Math.round(fbX);
        y = Math.round(fbY);
        placed = true;
        break;
      }
    }
  }

  if (!placed) {
    const fallback = pickRandomHuntSpawn(zone);
    x = fallback.x;
    y = fallback.y;
  }

  // Balanced rarity distribution: Normal 52%, Raro 26%, Épico 14.5%, Legendario 7.5% (+0.5%)
  const wRoll = Math.random() * 100;
  const rarity: RarityTier = sp.isLegendary
    ? 'LEGENDARIO'
    : wRoll < 52
      ? 'NORMAL'
      : wRoll < 78
        ? 'RARO'
        : wRoll < 92.5
          ? 'ÉPICO'
          : 'LEGENDARIO';

  // Dynamic Shiny spawn probability between 10% and 14%, plus active Shiny Boost
  const baseShinyRate = 0.1 + Math.random() * 0.04;
  const shinyProb = Math.min(0.85, baseShinyRate + Math.max(0, shinyBonusPct) / 100);
  const isShiny = Math.random() < shinyProb;
  const isBossScale = Boolean(zone.isLegendaryZone && sp.isLegendary);
  const combatStats = computeWildCombatStats(sp, level, rarity, isShiny);
  const scaledMaxHp = isBossScale
    ? Math.round(combatStats.maxHp * 6.8)
    : combatStats.maxHp;
  const scaledAtk = isBossScale
    ? Math.round(combatStats.atk * 5.5)
    : combatStats.atk;

  // +0.5% elite IV roll (1.0% on Legendario rarity) guaranteeing 85%+ total genetics
  const eliteIvProb = rarity === 'LEGENDARIO' ? 0.01 : 0.005;
  const isEliteIvRoll = Math.random() < eliteIvProb;
  const wildIvs: BaseStatsBlock = isEliteIvRoll
    ? {
        ps: 27 + Math.floor(Math.random() * 5),
        atk: 27 + Math.floor(Math.random() * 5),
        def: 27 + Math.floor(Math.random() * 5),
        spAtk: 27 + Math.floor(Math.random() * 5),
        spDef: 27 + Math.floor(Math.random() * 5),
        vel: 27 + Math.floor(Math.random() * 5),
      }
    : {
        ps: Math.floor(Math.random() * 32),
        atk: Math.floor(Math.random() * 32),
        def: Math.floor(Math.random() * 32),
        spAtk: Math.floor(Math.random() * 32),
        spDef: Math.floor(Math.random() * 32),
        vel: Math.floor(Math.random() * 32),
      };
  const ivSum =
    wildIvs.ps +
    wildIvs.atk +
    wildIvs.def +
    wildIvs.spAtk +
    wildIvs.spDef +
    wildIvs.vel;
  const geneticsPct = Math.round((ivSum / 186) * 100);

  return {
    uid: `wild-${zone.id}-${index}-${Date.now().toString(36).slice(-3)}-${Math.random().toString(36).slice(2, 6)}`,
    speciesSlug: sp.slug,
    level,
    hp: scaledMaxHp,
    maxHp: scaledMaxHp,
    x,
    y,
    homeX: x,
    homeY: y,
    vx: 0,
    vy: 0,
    isShiny,
    rarity,
    rarityBonusPct: combatStats.rarityBonusPct,
    statPower: {
      atk: scaledAtk,
      def: isBossScale ? Math.round(combatStats.def * 1.35) : combatStats.def,
      vel: combatStats.vel,
      goldDrop: combatStats.goldDrop,
      expGain: combatStats.expGain,
    },
    ivs: wildIvs,
    geneticsPct,
    respawnAt: 0,
    hitFlashUntil: 0,
    attackBobUntil: 0,
    critImpactUntil: 0,
  };
}

const WORLD_BOSS_CYCLE_STORAGE_KEY = 'pokeidleve_world_boss_cycle_v1';
const WORLD_BOSS_DAILY_HOURS = [12, 20] as const;
const WORLD_BOSS_PRE5_MS = 5 * 60_000;
const WORLD_BOSS_PRE1_MS = 60_000;
const WORLD_BOSS_ACTIVE_WINDOW_MS = 15 * 60_000;

interface WorldBossCycleMeta {
  rotationIndex: number;
  completedCycleKeys: string[];
}

function loadWorldBossCycleMeta(): WorldBossCycleMeta {
  try {
    const raw = localStorage.getItem(WORLD_BOSS_CYCLE_STORAGE_KEY);
    if (!raw) return { rotationIndex: 0, completedCycleKeys: [] };
    const parsed = JSON.parse(raw) as Partial<WorldBossCycleMeta>;
    return {
      rotationIndex:
        typeof parsed.rotationIndex === 'number' && parsed.rotationIndex >= 0
          ? Math.floor(parsed.rotationIndex) % WORLD_BOSS_ROTATION_SLUGS.length
          : 0,
      completedCycleKeys: Array.isArray(parsed.completedCycleKeys)
        ? parsed.completedCycleKeys.slice(-16)
        : [],
    };
  } catch {
    return { rotationIndex: 0, completedCycleKeys: [] };
  }
}

function persistWorldBossCycleMeta(meta: WorldBossCycleMeta): void {
  try {
    localStorage.setItem(
      WORLD_BOSS_CYCLE_STORAGE_KEY,
      JSON.stringify({
        rotationIndex: meta.rotationIndex % WORLD_BOSS_ROTATION_SLUGS.length,
        completedCycleKeys: meta.completedCycleKeys.slice(-16),
      })
    );
  } catch {
    // ignore storage errors
  }
}

function buildWorldBossCycleKey(d: Date, hour: number): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}-${String(hour).padStart(2, '0')}`;
}

function computeWorldBossScheduleState(
  nowMs: number,
  meta: WorldBossCycleMeta
): Pick<
  WorldBossEventState,
  'cycleKey' | 'bossSlug' | 'bossName' | 'status' | 'scheduledStartAt' | 'rotationIndex'
> {
  const completed = new Set(meta.completedCycleKeys);
  const baseDate = new Date(nowMs);
  baseDate.setHours(0, 0, 0, 0);

  const candidates: { cycleKey: string; startAt: number }[] = [];
  for (let dayOffset = 0; dayOffset <= 1; dayOffset++) {
    const dayDate = new Date(baseDate.getTime() + dayOffset * 86_400_000);
    for (const h of WORLD_BOSS_DAILY_HOURS) {
      const slot = new Date(dayDate);
      slot.setHours(h, 0, 0, 0);
      candidates.push({
        cycleKey: buildWorldBossCycleKey(slot, h),
        startAt: slot.getTime(),
      });
    }
  }

  let chosen = candidates[candidates.length - 1];
  for (const cand of candidates) {
    if (completed.has(cand.cycleKey)) continue;
    if (nowMs <= cand.startAt + WORLD_BOSS_ACTIVE_WINDOW_MS) {
      chosen = cand;
      break;
    }
  }

  const rotIdx = meta.rotationIndex % WORLD_BOSS_ROTATION_SLUGS.length;
  const bossSlug = WORLD_BOSS_ROTATION_SLUGS[rotIdx] ?? 'mewtwo';
  const bossName = POKEMON_BY_SLUG[bossSlug]?.name ?? 'Mewtwo';
  const deltaToStart = chosen.startAt - nowMs;

  let status: WorldBossEventState['status'] = 'idle';
  if (nowMs >= chosen.startAt && nowMs <= chosen.startAt + WORLD_BOSS_ACTIVE_WINDOW_MS) {
    status = 'active';
  } else if (deltaToStart > 0 && deltaToStart <= WORLD_BOSS_PRE1_MS) {
    status = 'pre1';
  } else if (deltaToStart > WORLD_BOSS_PRE1_MS && deltaToStart <= WORLD_BOSS_PRE5_MS) {
    status = 'pre5';
  }

  return {
    cycleKey: chosen.cycleKey,
    bossSlug,
    bossName,
    status,
    scheduledStartAt: chosen.startAt,
    rotationIndex: rotIdx,
  };
}

function createWorldBossMonster(bossSlug: string, playerLv: number): WildMonsterEntity {
  const sp = POKEMON_BY_SLUG[bossSlug] ?? POKEMON_BY_SLUG.mewtwo;
  const level = Math.max(240, Math.min(265, Math.max(245, playerLv + 12)));
  const baseStats = computeWildCombatStats(sp, level, 'LEGENDARIO', true);
  const maxHp = Math.max(240_000, Math.round((baseStats.maxHp * 11.5 + playerLv * 450) * 2));
  const atk = Math.round(baseStats.atk * 6.2);
  const wildIvs: BaseStatsBlock = {
    ps: 26 + Math.floor(Math.random() * 6),
    atk: 26 + Math.floor(Math.random() * 6),
    def: 26 + Math.floor(Math.random() * 6),
    spAtk: 26 + Math.floor(Math.random() * 6),
    spDef: 26 + Math.floor(Math.random() * 6),
    vel: 26 + Math.floor(Math.random() * 6),
  };
  const ivSum =
    wildIvs.ps + wildIvs.atk + wildIvs.def + wildIvs.spAtk + wildIvs.spDef + wildIvs.vel;

  return {
    uid: `world-boss-${sp.slug}-${Date.now().toString(36)}`,
    speciesSlug: sp.slug,
    level,
    hp: maxHp,
    maxHp,
    x: 900,
    y: 540,
    homeX: 900,
    homeY: 540,
    vx: 0,
    vy: 0,
    isShiny: true,
    rarity: 'LEGENDARIO',
    rarityBonusPct: Math.max(45, baseStats.rarityBonusPct),
    statPower: {
      atk,
      def: Math.round(baseStats.def * 1.45),
      vel: baseStats.vel,
      goldDrop: Math.round(baseStats.goldDrop * 5.5),
      expGain: Math.round(baseStats.expGain * 4.5),
    },
    ivs: wildIvs,
    geneticsPct: Math.round((ivSum / 186) * 100),
    respawnAt: 0,
    hitFlashUntil: 0,
    attackBobUntil: 0,
    critImpactUntil: 0,
  };
}

function createWorldBossRaiders(
  bossPos: { x: number; y: number },
  playerLv: number
): WorldBossRaiderEntity[] {
  const now = performance.now();
  const baseLv = Math.max(120, Math.min(245, playerLv + 18));
  const specs: {
    id: string;
    name: string;
    dx: number;
    dy: number;
    gender: CharacterGender;
    outfit: TrainerOutfitId;
    companionSlug: string;
    companionShiny: boolean;
    delayMs: number;
  }[] = [
    {
      id: 'raider_red',
      name: 'Red_Kanto',
      dx: -165,
      dy: -65,
      gender: 'male',
      outfit: 'royal',
      companionSlug: 'charizard',
      companionShiny: true,
      delayMs: 900,
    },
    {
      id: 'raider_lance',
      name: 'Lance_Dragon',
      dx: 165,
      dy: -65,
      gender: 'male',
      outfit: 'astronaut',
      companionSlug: 'dragonite',
      companionShiny: false,
      delayMs: 1350,
    },
    {
      id: 'raider_cintia',
      name: 'Cintia_Shiny',
      dx: -155,
      dy: 95,
      gender: 'female',
      outfit: 'pikachu_hoodie',
      companionSlug: 'tyranitar',
      companionShiny: true,
      delayMs: 1700,
    },
    {
      id: 'raider_misty',
      name: 'Misty_Celeste',
      dx: 155,
      dy: 95,
      gender: 'female',
      outfit: 'poke_ace',
      companionSlug: 'gyarados',
      companionShiny: true,
      delayMs: 2100,
    },
  ];
  return specs.map((s, idx) => ({
    id: s.id,
    name: s.name,
    level: baseLv + idx * 4,
    x: bossPos.x + s.dx,
    y: bossPos.y + s.dy,
    gender: s.gender,
    outfit: s.outfit,
    companionSlug: s.companionSlug,
    companionShiny: s.companionShiny,
    damage: 0,
    nextAttackAt: now + s.delayMs,
  }));
}

function spawnMonstersForZone(
  zone: HuntZoneDef,
  prioritySlug?: string,
  shinyBonusPct = 0,
  defeatedLegendaryUntil: Record<string, number> = {},
  worldBossOverrideSlug?: string,
  worldBossPlayerLv = 100
): WildMonsterEntity[] {
  if (zone.isSafeHub) return [];
  if (zone.id === 'world_boss_arena') {
    return [
      createWorldBossMonster(
        worldBossOverrideSlug ?? zone.legendarySlug ?? WORLD_BOSS_ROTATION_SLUGS[0],
        worldBossPlayerLv
      ),
    ];
  }
  if (zone.isLegendaryZone && zone.legendarySlug) {
    const cooldownEnd = defeatedLegendaryUntil[zone.legendarySlug] ?? 0;
    if (cooldownEnd > Date.now()) {
      return [];
    }
    const bossSp = POKEMON_BY_SLUG[zone.legendarySlug];
    if (!bossSp) return [];
    return [
      createWildMonsterEntity(zone, 1, [], bossSp, shinyBonusPct),
    ];
  }
  const pool = getZoneSpawnPool(zone);
  const count = zone.worldWidth >= 3000 ? 22 : 16;
  const list: WildMonsterEntity[] = [];
  const validPriority =
    prioritySlug && pool.some((p) => p.slug === prioritySlug)
      ? POKEMON_BY_SLUG[prioritySlug]
      : null;

  for (let i = 0; i < count; i++) {
    const usePriority = Boolean(validPriority && i < 6);
    const entity = createWildMonsterEntity(
      zone,
      i,
      list,
      usePriority ? validPriority : null,
      shinyBonusPct
    );
    list.push(entity);
  }
  return list;
}

export default function App() {
  const [accounts, setAccounts] = useState<UserAccountRecord[]>(() =>
    loadStoredAccounts()
  );
  const [currentAccount, setCurrentAccount] = useState<UserAccountRecord | null>(
    () => {
      const list = loadStoredAccounts();
      const sess = loadStoredSessionUsername();
      if (!sess) return null;
      return (
        list.find((a) => a.username.toLowerCase() === sess.toLowerCase()) ??
        null
      );
    }
  );
  const [selectedServer, setSelectedServer] = useState<ServerId | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [cloudUid, setCloudUid] = useState<string | null>(null);
  const [cloudAuthBusy, setCloudAuthBusy] = useState(false);
  const cloudUidRef = useRef<string | null>(null);
  const hydratingCloudUidRef = useRef<string | null>(null);
  const cloudSaveInFlightRef = useRef(false);
  const lastCloudSaveAtRef = useRef(0);
  const [pendingCloudGifts, setPendingCloudGifts] = useState<CloudAdminGiftRecord[]>([]);
  const processedCloudGiftIdsRef = useRef<Set<string>>(new Set());
  const [pendingMarketDeliveries, setPendingMarketDeliveries] = useState<CloudMarketDeliveryRecord[]>([]);
  const processedMarketDeliveryIdsRef = useRef<Set<string>>(new Set());
  const [marketActionBusy, setMarketActionBusy] = useState(false);
  const marketActionBusyRef = useRef(false);
  const [marketStatusNote, setMarketStatusNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [cloudGiftTrainers, setCloudGiftTrainers] = useState<CloudPublicTrainer[]>([]);
  const [cloudTrainersLoading, setCloudTrainersLoading] = useState(false);
  const [cloudRankingTrainers, setCloudRankingTrainers] = useState<CloudPublicTrainer[]>([]);
  const [cloudRankingLoading, setCloudRankingLoading] = useState(false);
  const [cloudFriendThreads, setCloudFriendThreads] = useState<CloudFriendThreadRecord[]>([]);
  const [activeFriendThreadId, setActiveFriendThreadId] = useState<string | null>(null);
  const [activeFriendMessages, setActiveFriendMessages] = useState<FriendChatMessage[]>([]);
  const [friendsStatusNote, setFriendsStatusNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [cloudClans, setCloudClans] = useState<ClanDef[]>([]);

  const initialSave = useMemo(() => {
    const list = loadStoredAccounts();
    const sess = loadStoredSessionUsername();
    if (sess) {
      const acc = list.find(
        (a) => a.username.toLowerCase() === sess.toLowerCase()
      );
      if (acc) {
        const save =
          loadSavedState(
            getAccountSaveKey(acc.username, 'official_beta'),
            acc.username
          ) ?? createFreshSaveState(acc.username, acc.gender);
        const pendingGifts = consumePendingGiftMailsForAccount(acc.username);
        if (pendingGifts.length > 0) {
          save.mailbox = [...pendingGifts, ...save.mailbox];
          try {
            localStorage.setItem(
              getAccountSaveKey(acc.username, 'official_beta'),
              JSON.stringify(save)
            );
          } catch {
            // ignore
          }
        }
        return save;
      }
    }
    return loadSavedState(LEGACY_SAVE_KEY);
  }, []);
  const initialZone = useMemo(
    () =>
      HUNT_ZONES.find((z) => z.id === initialSave?.currentZoneId) ??
      HUNT_ZONES[0],
    [initialSave]
  );

  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [loadProgress, setLoadProgress] = useState(6);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentZoneId, setCurrentZoneId] = useState<string>(initialZone.id);
  const currentZone = useMemo(
    () => HUNT_ZONES.find((z) => z.id === currentZoneId) ?? HUNT_ZONES[0],
    [currentZoneId]
  );

  const [playerName, setPlayerName] = useState(
    initialSave?.playerName ?? 'Entrenador'
  );
  const [hasCreatedCharacter, setHasCreatedCharacter] = useState<boolean>(() =>
    initialSave ? (initialSave.hasCreatedCharacter ?? true) : false
  );
  const [welcomeBetaV2Claimed, setWelcomeBetaV2Claimed] = useState<boolean>(() =>
    initialSave ? (initialSave.welcomeBetaV2Claimed ?? (initialSave.hasCreatedCharacter ?? true)) : false
  );
  const welcomeBetaV2ClaimedRef = useRef<boolean>(welcomeBetaV2Claimed);
  welcomeBetaV2ClaimedRef.current = welcomeBetaV2Claimed;
  const [showWelcomeBetaModal, setShowWelcomeBetaModal] = useState<boolean>(() =>
    Boolean(
      initialSave &&
        (initialSave.hasCreatedCharacter ?? true) &&
        !(initialSave.welcomeBetaV2Claimed ?? (initialSave.hasCreatedCharacter ?? true))
    )
  );
  const [heroGender, setHeroGender] = useState<CharacterGender>(
    initialSave?.heroGender ?? 'male'
  );
  const [heroOutfit, setHeroOutfit] = useState<TrainerOutfitId>(
    initialSave?.heroOutfit ?? 'classic'
  );
  const [heroAura, setHeroAura] = useState<TrainerAuraId>(
    initialSave?.heroAura ?? 'none'
  );
  const [heroBanner, setHeroBanner] = useState<HeroBannerId>(
    initialSave?.heroBanner ?? 'default'
  );
  const [unlockedOutfits, setUnlockedOutfits] = useState<TrainerOutfitId[]>(
    () => initialSave?.unlockedOutfits ?? ['classic']
  );
  const [unlockedAuras, setUnlockedAuras] = useState<TrainerAuraId[]>(
    () => initialSave?.unlockedAuras ?? ['none']
  );
  const [unlockedBanners, setUnlockedBanners] = useState<HeroBannerId[]>(
    () => initialSave?.unlockedBanners ?? ['default']
  );
  const [activeProfession, setActiveProfession] = useState<ProfessionId | null>(
    () => initialSave?.activeProfession ?? null
  );
  const [professionCraftJob, setProfessionCraftJob] = useState<ProfessionCraftJob | null>(
    () => initialSave?.professionCraftJob ?? null
  );
  const [santaEvent, setSantaEvent] = useState<SantaEventProgressState>(
    () => normalizeSantaEventState(initialSave?.santaEvent)
  );
  const santaEventRef = useRef(santaEvent);
  santaEventRef.current = santaEvent;
  const [unlockedMounts, setUnlockedMounts] = useState<MountId[]>(
    () => initialSave?.unlockedMounts ?? []
  );
  const [equippedMount, setEquippedMount] = useState<MountId>(
    () => initialSave?.equippedMount ?? 'none'
  );
  const [mountColor, setMountColor] = useState<CarColorId>(
    () => initialSave?.mountColor ?? 'red'
  );
  const [unlockedBoxBags, setUnlockedBoxBags] = useState<BoxBagId[]>(
    () => initialSave?.unlockedBoxBags ?? []
  );
  const maxBoxCapacity = useMemo(
    () => getMaxBoxCapacity(unlockedBoxBags),
    [unlockedBoxBags]
  );
  const maxBoxCapacityRef = useRef(maxBoxCapacity);
  maxBoxCapacityRef.current = maxBoxCapacity;
  const [playerLevel, setPlayerLevel] = useState(
    initialSave?.playerLevel ?? 1
  );
  const [playerHp, setPlayerHp] = useState(initialSave?.playerHp ?? 3440);
  const [playerMaxHp] = useState(3440);
  const [playerExpPct, setPlayerExpPct] = useState(
    initialSave?.playerExpPct ?? 0
  );
  const [gold, setGold] = useState(initialSave?.gold ?? 2800);
  const goldRef = useRef(gold);
  goldRef.current = gold;
  const [gems, setGems] = useState(initialSave?.gems ?? 5);
  const gemsRef = useRef(gems);
  gemsRef.current = gems;
  const [dmenciaBonusGranted, setDmenciaBonusGranted] = useState<boolean>(
    Boolean(initialSave?.dmenciaBonusGranted)
  );
  const [healBanner, setHealBanner] = useState<string | null>(null);
  const healBannerTimerRef = useRef<number | null>(null);

  const [creatures, setCreatures] = useState<CreatureInstance[]>(() =>
    initialSave
      ? initialSave.creatures
      : INITIAL_CREATURES.map(normalizeCreature)
  );
  const [activeCreatureUid, setActiveCreatureUid] = useState<string>(
    initialSave?.activeCreatureUid ?? INITIAL_CREATURES[0].uid
  );
  const [inventory, setInventory] = useState<InventoryState>(() =>
    initialSave ? initialSave.inventory : INITIAL_INVENTORY
  );
  const [activeBoosts, setActiveBoosts] = useState<ActiveBoostState>(
    () => initialSave?.activeBoosts ?? createEmptyActiveBoosts()
  );
  const [discoveredSpecies, setDiscoveredSpecies] = useState<Set<string>>(
    () =>
      new Set(
        initialSave?.discoveredSpecies ?? [
          'scyther',
          'charmander',
          'pikachu',
          'umbreon',
        ]
      )
  );
  const [shinyDiscoveredSpecies, setShinyDiscoveredSpecies] = useState<Set<string>>(() => {
    const base = new Set<string>(initialSave?.shinyDiscoveredSpecies ?? []);
    for (const c of initialSave?.creatures ?? INITIAL_CREATURES) {
      if (c.isShiny || c.hasRainbowGlow) base.add(c.speciesSlug);
    }
    return base;
  });

  const [language, setLanguage] = useState<LanguageCode>(
    initialSave?.language ?? 'es'
  );
  const [soundSettings, setSoundSettings] = useState<SoundSettings>(
    initialSave?.soundSettings ?? { musicVol: 45, sfxVol: 70, muted: false }
  );
  const [lastCalendarClaimAt, setLastCalendarClaimAt] = useState<number>(
    initialSave?.lastCalendarClaimAt ?? 0
  );
  const [lastVoteAt, setLastVoteAt] = useState<number>(
    initialSave?.lastVoteAt ?? 0
  );
  const lastVoteAtRef = useRef(lastVoteAt);
  lastVoteAtRef.current = lastVoteAt;
  const [totalVotes, setTotalVotes] = useState<number>(
    initialSave?.totalVotes ?? 0
  );
  const [voteStatusNote, setVoteStatusNote] = useState<string | null>(null);
  const voteClaimInFlightRef = useRef(false);
  const deliveredVoteIdsRef = useRef<Set<string>>(new Set());
  const [defeatedLegendaryUntil, setDefeatedLegendaryUntil] = useState<
    Record<string, number>
  >(() => initialSave?.defeatedLegendaryUntil ?? {});
  const [friends, setFriends] = useState<FriendEntry[]>(
    () => initialSave?.friends ?? []
  );
  const [wildBanners, setWildBanners] = useState<WildBannerEvent[]>([]);
  const [isCompeteBattleActive, setIsCompeteBattleActive] = useState(false);
  const [weatherClock, setWeatherClock] = useState(() =>
    Math.floor(Date.now() / 60_000)
  );
  const worldWeather = useMemo(
    () => getDailyWorldWeather(weatherClock * 60_000),
    [weatherClock]
  );

  const [wildMonsters, setWildMonsters] = useState<WildMonsterEntity[]>(() =>
    spawnMonstersForZone(
      initialZone,
      undefined,
      getActiveShinyBonusPct(initialSave?.activeBoosts ?? createEmptyActiveBoosts()) +
        getDailyWorldWeather().weather.shinyBonusPct +
        (initialSave?.vipState?.activeTier && (initialSave.vipState.expiresAt ?? 0) > Date.now()
          ? VIP_TIERS_CATALOG.find((t) => t.id === initialSave.vipState!.activeTier)?.shinyBonusPct ?? 0
          : 0),
      initialSave?.defeatedLegendaryUntil ?? {}
    )
  );
  const [targetMonsterId, setTargetMonsterId] = useState<string | null>(null);
  const [combatEffects, setCombatEffects] = useState<CombatEffect[]>([]);
  const [ballThrowEffects, setBallThrowEffects] = useState<BallThrowEffect[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingCombatText[]>([]);

  const [worldBossCycleMeta, setWorldBossCycleMeta] = useState<WorldBossCycleMeta>(() =>
    loadWorldBossCycleMeta()
  );
  const worldBossCycleMetaRef = useRef(worldBossCycleMeta);
  worldBossCycleMetaRef.current = worldBossCycleMeta;

  const [worldBossState, setWorldBossState] = useState<WorldBossEventState>(() => {
    const meta = loadWorldBossCycleMeta();
    const sched = computeWorldBossScheduleState(Date.now(), meta);
    return {
      ...sched,
      leaderboard: [],
    };
  });
  const worldBossStateRef = useRef(worldBossState);
  worldBossStateRef.current = worldBossState;
  const [worldBossRaiders, setWorldBossRaiders] = useState<WorldBossRaiderEntity[]>([]);
  const worldBossReturnTimerRef = useRef<number | null>(null);
  const worldBossLastAnnouncementRef = useRef<string>('');
  const worldBossResolvedCyclesRef = useRef<Set<string>>(new Set());
  const worldBossLastKnownHpRef = useRef<{ hp: number; maxHp: number; level: number }>({
    hp: 0,
    maxHp: 0,
    level: 250,
  });
  const [skillCooldowns, setSkillCooldowns] = useState<number[]>([0, 0, 0, 0]);
  const skillReadyAtRef = useRef<number[]>([0, 0, 0, 0]);
  const [openedChests, setOpenedChests] = useState<Set<string>>(
    () => new Set(initialSave?.openedChests ?? [])
  );

  const heroPosRef = useRef({
    x: initialSave ? initialSave.heroX : initialZone.spawnX,
    y: initialSave ? initialSave.heroY : initialZone.spawnY,
  });
  const companionPosRef = useRef<{
    x: number;
    y: number;
    facingLeft: boolean;
    lungeUntil?: number;
  }>({
    x: (initialSave ? initialSave.heroX : initialZone.spawnX) - 68,
    y: (initialSave ? initialSave.heroY : initialZone.spawnY) + 8,
    facingLeft: false,
    lungeUntil: 0,
  });
  const cameraOffsetRef = useRef({ x: 0, y: 0, freePan: false });
  const lastHeroManualMoveAtRef = useRef<number>(0);
  const sashConsumedTargetsRef = useRef<Set<string>>(new Set());
  const trainerSpeechRef = useRef<{ text: string; until: number } | null>(null);
  const [zoom, setZoom] = useState(1.0);

  const [showIntro, setShowIntro] = useState(true);
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [bagInitialTab, setBagInitialTab] = useState<
    'balls' | 'boosts' | 'stones' | 'tms' | 'items' | 'essences' | 'candies'
  >('balls');
  const [pendingPassBoosts, setPendingPassBoosts] = useState<
    { uid: string; boostId: BoostItemId; amount: number; sourceLabel: string }[]
  >([]);
  const [evolutionCinematic, setEvolutionCinematic] =
    useState<EvolutionCinematicEvent | null>(null);
  const [competeInitialTab, setCompeteInitialTab] =
    useState<CompeteTab>('league');
  const [sheetUid, setSheetUid] = useState<string>(
    initialSave?.activeCreatureUid ?? INITIAL_CREATURES[0].uid
  );
  const [activeDockMenu, setActiveDockMenu] = useState<DockMenuGroup>(null);
  const [helper, setHelper] = useState<HelperConfig>(() => {
    const base = initialSave?.helper ?? DEFAULT_HELPER;
    const hasInitialVip = Boolean(
      initialSave?.vipState?.activeTier &&
        (initialSave.vipState.expiresAt ?? 0) > Date.now()
    );
    if (hasInitialVip) return base;
    return {
      ...base,
      autoCapture: false,
      autoCaptureNormal: false,
      autoCaptureShiny: false,
    };
  });

  const [claimedDays, setClaimedDays] = useState<number[]>(
    initialSave?.claimedDays ?? []
  );
  const [passLevel, setPassLevel] = useState(initialSave?.passLevel ?? 1);
  const passLevelRef = useRef(passLevel);
  passLevelRef.current = passLevel;
  const [passExp, setPassExp] = useState(initialSave?.passExp ?? 0);
  const [claimedPassTiers, setClaimedPassTiers] = useState<number[]>(
    initialSave?.claimedPassTiers ?? []
  );
  const [premiumPassUnlocked, setPremiumPassUnlocked] = useState<boolean>(
    initialSave?.premiumPassUnlocked ?? false
  );
  const [claimedPremiumTiers, setClaimedPremiumTiers] = useState<number[]>(
    initialSave?.claimedPremiumTiers ?? []
  );

  const [mailbox, setMailbox] = useState<MailMessage[]>(() =>
    mergeEvolutionMails(
      initialSave?.mailbox ?? createInitialMailbox(),
      initialSave?.creatures ?? INITIAL_CREATURES
    )
  );
  const mailboxRef = useRef(mailbox);
  mailboxRef.current = mailbox;
  const [guildState, setGuildState] = useState<GuildState>(
    initialSave?.guildState ?? DEFAULT_GUILD_STATE
  );
  const [clanState, setClanState] = useState<ClanState>(() =>
    ensureCurrentClanWeekly(initialSave?.clanState ?? DEFAULT_CLAN_STATE)
  );
  const [arenaState, setArenaState] = useState<ArenaState>(
    initialSave?.arenaState ?? DEFAULT_ARENA_STATE
  );
  const [vipState, setVipState] = useState<VipState>(
    initialSave?.vipState ?? DEFAULT_VIP_STATE
  );
  const [missionsState, setMissionsState] = useState<MissionsProgressState>(
    () =>
      initialSave?.missions ??
      normalizeMissionsState(null, {
        arenaWins: initialSave?.arenaState?.wins ?? 0,
        openedChestsCount: initialSave?.openedChests?.length ?? 0,
      })
  );

  const collectionBonuses = useMemo(
    () => computeCollectionBonuses(discoveredSpecies, shinyDiscoveredSpecies),
    [discoveredSpecies, shinyDiscoveredSpecies]
  );
  const collectionBonusesRef = useRef(collectionBonuses);
  collectionBonusesRef.current = collectionBonuses;

  useEffect(() => {
    setShinyDiscoveredSpecies((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const c of creatures) {
        if ((c.isShiny || c.hasRainbowGlow) && !next.has(c.speciesSlug)) {
          next.add(c.speciesSlug);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [creatures]);

  const activeVipTier: VipTierId | null = useMemo(
    () =>
      vipState.activeTier && vipState.expiresAt > Date.now()
        ? vipState.activeTier
        : null,
    [vipState.activeTier, vipState.expiresAt, weatherClock]
  );
  const activeVipTierDef = useMemo(
    () => VIP_TIERS_CATALOG.find((t) => t.id === activeVipTier) ?? null,
    [activeVipTier]
  );
  const isVipActive = Boolean(activeVipTierDef);
  const isVipActiveRef = useRef(isVipActive);
  isVipActiveRef.current = isVipActive;
  const vipShinyBonusRef = useRef(0);
  vipShinyBonusRef.current = activeVipTierDef?.shinyBonusPct ?? 0;

  const handleUpdateHelper = useCallback((next: HelperConfig) => {
    if (!isVipActiveRef.current) {
      setHelper({
        ...next,
        autoCapture: false,
        autoCaptureNormal: false,
        autoCaptureShiny: false,
      });
      return;
    }
    setHelper(next);
  }, []);
  const [marketListings, setMarketListings] = useState<MarketListing[]>([]);
  const [marketSoldHistory, setMarketSoldHistory] = useState<MarketSoldRecord[]>(
    () => initialSave?.marketSoldHistory ?? []
  );
  const marketSoldHistoryRef = useRef(marketSoldHistory);
  marketSoldHistoryRef.current = marketSoldHistory;
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    initialSave?.savedAt ?? null
  );

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      author: 'Enfermera',
      channel: 'Sistema',
      text: initialSave
        ? '¡Partida restaurada automáticamente desde el guardado local! Abre el Buzón para ver tus avisos de evolución.'
        : 'Bienvenido a Villa Brisa. Revisa tu Buzón para reclamar tu kit inicial y ver qué Pokémon están listos para evolucionar con Piedras.',
      timestamp: '12:00',
    },
    {
      id: 'm2',
      author: 'Profesor Oak',
      channel: 'Sistema',
      text: '50 MTs, Objetos Equipables, Bayas, Tabla de Tipos 18×18, Liga Pokémon y Gremios están activos.',
      timestamp: '12:02',
    },
  ]);

  const unreadMailCount = useMemo(
    () => mailbox.filter((m) => !m.read).length,
    [mailbox]
  );

  const team = useMemo(() => creatures.filter((c) => c.inTeam), [creatures]);
  const activeCreature = useMemo(
    () =>
      creatures.find((c) => c.uid === activeCreatureUid) ??
      team[0] ??
      creatures[0] ??
      null,
    [creatures, activeCreatureUid, team]
  );
  const activeEquippedVel = useMemo(() => {
    if (!activeCreature) return 45;
    const sp = POKEMON_BY_SLUG[activeCreature.speciesSlug];
    if (!sp) return 45;
    return computeEquippedCreatureStats(activeCreature, sp).vel;
  }, [activeCreature]);

  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const activeVipTierRef = useRef<VipTierId | null>(activeVipTier);
  activeVipTierRef.current = activeVipTier;
  const wsSessionIdRef = useRef(
    `sess-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`
  );
  const wsRef = useRef<WebSocket | null>(null);
  const bcRef = useRef<BroadcastChannel | null>(null);
  const heroMotionRef = useRef<{ facing: FacingDirection; isMoving: boolean }>({
    facing: 'down',
    isMoving: false,
  });
  const [remoteZonePlayers, setRemoteZonePlayers] = useState<RemotePlayerPresence[]>([]);
  const [onlinePlayersCount, setOnlinePlayersCount] = useState<number>(1);
  const [backgroundHuntSummary, setBackgroundHuntSummary] =
    useState<BackgroundHuntSummary | null>(null);
  const lastActiveHuntFrameRef = useRef<number>(Date.now());
  const backgroundHuntLeftAtRef = useRef<number | null>(null);
  const onHuntFrameGapRef = useRef<(gapSec: number) => void>(() => {});
  const offlineAfkClaimedRef = useRef<boolean>(false);
  const pendingLocalAfkCheckpointRef = useRef<AfkHuntCheckpoint | null>(null);
  const lastHuntZoneIdRef = useRef<string | null>(
    initialZone.isSafeHub ? null : initialZone.id
  );
  const [huntSessionStats, setHuntSessionStats] = useState<HuntSessionStats | null>(() =>
    initialZone.isSafeHub
      ? null
      : {
          zoneId: initialZone.id,
          startedAt: Date.now(),
          goldEarned: 0,
          pokeExpEarned: 0,
          trainerExpEarned: 0,
          dropsCount: 0,
          defeatedCount: 0,
          dropItems: {},
        }
  );
  const handleResetHuntStats = useCallback(() => {
    const activeZone = currentZone.isSafeHub
      ? HUNT_ZONES.find((z) => z.id === lastHuntZoneIdRef.current)
      : currentZone;
    setHuntSessionStats({
      zoneId: activeZone?.id ?? currentZone.id,
      startedAt: Date.now(),
      goldEarned: 0,
      pokeExpEarned: 0,
      trainerExpEarned: 0,
      dropsCount: 0,
      defeatedCount: 0,
      dropItems: {},
    });
  }, [currentZone]);

  const pushChat = useCallback(
    (
      author: string,
      channel: ChatMessage['channel'],
      text: string,
      extra?: {
        id?: string;
        timestamp?: string;
        vipTier?: VipTierId | null;
        clanTag?: string | null;
        clanId?: string | null;
        linkedPokemon?: ChatLinkedPokemon;
        fromRemote?: boolean;
      }
    ) => {
      const resolvedVipTier =
        extra?.vipTier !== undefined
          ? extra.vipTier
          : author === playerNameRef.current
            ? activeVipTierRef.current
            : undefined;
      const newMsg: ChatMessage = {
        id: extra?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        author,
        channel,
        text,
        timestamp:
          extra?.timestamp ??
          new Date().toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        vipTier: resolvedVipTier ?? undefined,
        clanTag: extra?.clanTag ?? undefined,
        clanId: extra?.clanId ?? undefined,
        linkedPokemon: extra?.linkedPokemon,
      };
      setChatMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        const nextAll = [...prev, newMsg];
        const globalMsgs = nextAll.filter((m) => m.channel === 'Global');
        const clanMsgs = nextAll.filter((m) => m.channel === 'Clan').slice(-60);
        const otherMsgs = nextAll
          .filter((m) => m.channel !== 'Global' && m.channel !== 'Clan')
          .slice(-45);
        const kept = new Set([...globalMsgs, ...clanMsgs, ...otherMsgs]);
        return nextAll.filter((m) => kept.has(m));
      });
      if (channel === 'Global' && !extra?.fromRemote) {
        const packet = { type: 'chat:global', payload: newMsg };
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          try {
            wsRef.current.send(JSON.stringify(packet));
          } catch {
            // ignore socket send errors
          }
        } else if (bcRef.current) {
          try {
            bcRef.current.postMessage({
              ...packet,
              senderSessionId: wsSessionIdRef.current,
            });
          } catch {
            // ignore broadcast channel errors
          }
        }
      } else if (channel === 'Clan' && !extra?.fromRemote && extra?.clanId) {
        const packet = { type: 'chat:clan', payload: newMsg };
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          try {
            wsRef.current.send(JSON.stringify(packet));
          } catch {
            // ignore socket send errors
          }
        } else if (bcRef.current) {
          try {
            bcRef.current.postMessage({
              ...packet,
              senderSessionId: wsSessionIdRef.current,
            });
          } catch {
            // ignore broadcast channel errors
          }
        }
      }
    },
    []
  );

  const addFloatText = useCallback(
    (x: number, y: number, text: string, color: string, isCrit = false) => {
      const id = `ft-${Date.now()}-${Math.random()}`;
      setFloatingTexts((prev) => [
        ...prev.slice(-18),
        { id, x, y, text, color, isCrit, createdAt: performance.now() },
      ]);
    },
    []
  );

  const addCombatEffect = useCallback(
    (
      x: number,
      y: number,
      element: CombatEffect['element'],
      duration = 480,
      meta?: Partial<
        Pick<
          CombatEffect,
          'skillId' | 'skillName' | 'targeting' | 'category' | 'sourceX' | 'sourceY'
        >
      >
    ) => {
      const id = `ef-${Date.now()}-${Math.random()}`;
      setCombatEffects((prev) => [
        ...prev.slice(-14),
        { id, x, y, element, createdAt: performance.now(), duration, ...meta },
      ]);
    },
    []
  );

  const addBallThrowEffect = useCallback(
    (
      ef: Omit<BallThrowEffect, 'id' | 'createdAt' | 'durationMs'>,
      durationMs = 1500
    ) => {
      const id = `bt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setBallThrowEffects((prev) => [
        ...prev.slice(-6),
        {
          ...ef,
          id,
          createdAt: performance.now(),
          durationMs,
        },
      ]);
    },
    []
  );

  const pushWildBanner = useCallback(
    (banner: Omit<WildBannerEvent, 'id' | 'createdAt'>) => {
      const id = `wb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const entry: WildBannerEvent = {
        ...banner,
        id,
        createdAt: Date.now(),
      };
      setWildBanners((prev) => [...prev.slice(-3), entry]);
      window.setTimeout(() => {
        setWildBanners((prev) => prev.filter((b) => b.id !== id));
      }, 6500);
    },
    []
  );
  const pushWildBannerRef = useRef(pushWildBanner);
  pushWildBannerRef.current = pushWildBanner;

  const awardPassExp = useCallback((gain: number) => {
    setPassExp((prev) => {
      let total = prev + gain;
      let lv = passLevelRef.current;
      let levelUps = 0;
      while (lv < 50 && total >= getPassExpRequired(lv)) {
        total -= getPassExpRequired(lv);
        lv += 1;
        levelUps += 1;
      }
      if (levelUps > 0) {
        passLevelRef.current = lv;
        setPassLevel(lv);
        soundEngine.playLevelUpSfx();
      }
      return lv >= 50 ? 0 : total;
    });
  }, []);

  const trackMissionEvent = useCallback(
    (updater: (prev: MissionsProgressState) => MissionsProgressState) => {
      setMissionsState((prev) => updater(ensureCurrentDailyMissions(prev)));
    },
    []
  );

  const missionLiveContext: MissionLiveContext = useMemo(
    () => ({
      missions: ensureCurrentDailyMissions(missionsState),
      playerLevel,
      discoveredCount: discoveredSpecies.size,
      discoveredSpecies,
      shinyDiscoveredCount: shinyDiscoveredSpecies.size,
      creatures,
      arenaState,
      clanState,
    }),
    [
      missionsState,
      playerLevel,
      discoveredSpecies,
      shinyDiscoveredSpecies.size,
      creatures,
      arenaState,
      clanState,
    ]
  );

  const missionsSummary = useMemo(() => {
    const activeStory = getActiveGuidedStoryMission(missionLiveContext);
    return {
      activeTitle: activeStory.def.title,
      activeOrder: activeStory.def.order ?? 1,
      progress: activeStory.progress,
      target: activeStory.def.target,
      claimableCount: countClaimableMissions(missionLiveContext),
    };
  }, [missionLiveContext]);

  const handleClaimMissionReward = useCallback(
    (kind: MissionClaimKind, id: string) => {
      const norm = ensureCurrentDailyMissions(missionsState);
      const ctx: MissionLiveContext = {
        ...missionLiveContext,
        missions: norm,
      };
      let reward: MissionRewardPayload | null = null;
      let label = '';

      if (kind === 'story') {
        const def = STORY_MISSIONS.find((m) => m.id === id);
        if (!def || norm.claimedStoryIds.includes(id)) return;
        if (evaluateStoryProgress(id, ctx) < def.target) return;
        reward = def.reward;
        label = `Misión Guiada · ${def.title}`;
        setMissionsState({
          ...norm,
          claimedStoryIds: [...norm.claimedStoryIds, id],
        });
      } else if (kind === 'daily') {
        const def = DAILY_MISSIONS.find((m) => m.id === id);
        if (!def || norm.daily.claimedIds.includes(id)) return;
        if (evaluateDailyProgress(id, ctx) < def.target) return;
        reward = def.reward;
        label = `Misión Diaria · ${def.title}`;
        setMissionsState({
          ...norm,
          daily: {
            ...norm.daily,
            claimedIds: [...norm.daily.claimedIds, id],
          },
        });
      } else if (kind === 'achievement') {
        const def = ACHIEVEMENT_MILESTONES.find((m) => m.id === id);
        if (!def || norm.claimedAchievementIds.includes(id)) return;
        if (evaluateAchievementProgress(id, ctx) < def.target) return;
        reward = def.reward;
        label = `Logro · ${def.title}`;
        setMissionsState({
          ...norm,
          claimedAchievementIds: [...norm.claimedAchievementIds, id],
        });
      } else if (kind === 'badge_milestone') {
        const def = BADGE_CASE_MILESTONES.find((m) => m.id === id);
        const badgesCount = Math.min(
          LEAGUE_LEADERS.length,
          ctx.arenaState.defeatedLeaderIds.length
        );
        if (!def || norm.claimedBadgeRewardIds.includes(id)) return;
        if (badgesCount < def.target) return;
        reward = def.reward;
        label = `Vitrina de Medallas · ${def.title}`;
        setMissionsState({
          ...norm,
          claimedBadgeRewardIds: [...norm.claimedBadgeRewardIds, id],
        });
      } else if (kind === 'collection') {
        const def = COLLECTION_MILESTONES.find((m) => m.id === id);
        const claimedCol = norm.claimedCollectionIds ?? [];
        if (!def || claimedCol.includes(id)) return;
        if (evaluateCollectionProgress(id, ctx) < def.target) return;
        reward = def.reward;
        label = `Colección · ${def.title}`;
        setMissionsState({
          ...norm,
          claimedCollectionIds: [...claimedCol, id],
        });
      }

      if (!reward) return;
      if (reward.gold) setGold((g) => g + reward!.gold!);
      if (reward.gems) setGems((g) => g + reward!.gems!);
      if (reward.passExp) awardPassExp(reward.passExp);
      if (reward.potions || reward.superPotions || reward.balls || reward.masterKeys) {
        setInventory((inv) => ({
          ...inv,
          potions: inv.potions + (reward!.potions ?? 0),
          superPotions: (inv.superPotions ?? 0) + (reward!.superPotions ?? 0),
          masterKeys: inv.masterKeys + (reward!.masterKeys ?? 0),
          balls: {
            ...inv.balls,
            poke: inv.balls.poke + (reward!.balls?.poke ?? 0),
            great: inv.balls.great + (reward!.balls?.great ?? 0),
            ultra: inv.balls.ultra + (reward!.balls?.ultra ?? 0),
            premier: inv.balls.premier + (reward!.balls?.premier ?? 0),
            master: inv.balls.master + (reward!.balls?.master ?? 0),
          },
        }));
      }
      soundEngine.playRewardSfx();
      const summary = formatMissionRewardSummary(reward).join(', ');
      pushChat('Misiones', 'Botín', `¡${label} reclamada! Recibiste: ${summary}.`);
    },
    [missionsState, missionLiveContext, awardPassExp, pushChat]
  );

  const buildSavePayload = useCallback((): SavedGameState => {
    const savedAt = new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return {
      version: 1,
      savedAt,
      playerName,
      hasCreatedCharacter,
      welcomeBetaV2Claimed,
      currentZoneId,
      heroGender,
      heroOutfit,
      heroAura,
      heroBanner,
      unlockedOutfits,
      unlockedAuras,
      unlockedBanners,
      unlockedBoxBags,
      heroX: Math.round(heroPosRef.current.x),
      heroY: Math.round(heroPosRef.current.y),
      playerLevel,
      playerHp,
      playerExpPct,
      gold,
      gems,
      dmenciaBonusGranted,
      creatures,
      activeCreatureUid,
      inventory,
      activeBoosts,
      discoveredSpecies: Array.from(discoveredSpecies),
      shinyDiscoveredSpecies: Array.from(shinyDiscoveredSpecies),
      openedChests: Array.from(openedChests),
      helper,
      claimedDays,
      passLevel,
      passExp,
      claimedPassTiers,
      premiumPassUnlocked,
      claimedPremiumTiers,
      mailbox,
      guildState,
      clanState,
      arenaState,
      vipState,
      language,
      soundSettings,
      lastCalendarClaimAt,
      defeatedLegendaryUntil,
      marketSoldHistory,
      friends,
      missions: missionsState,
      activeProfession,
      professionCraftJob,
      santaEvent,
      unlockedMounts,
      equippedMount,
      mountColor,
      lastVoteAt,
      totalVotes,
      afkHuntCheckpoint:
        helper.enabled &&
        helper.autoHunt &&
        !currentZone.isSafeHub &&
        currentZoneId !== 'world_boss_arena'
          ? {
              zoneId: currentZoneId,
              autoHuntActive: true,
              lastActiveAt: backgroundHuntLeftAtRef.current ?? Date.now(),
            }
          : undefined,
    };
  }, [
    playerName,
    hasCreatedCharacter,
    welcomeBetaV2Claimed,
    currentZoneId,
    heroGender,
    heroOutfit,
    heroAura,
    heroBanner,
    unlockedOutfits,
    unlockedAuras,
    unlockedBanners,
    unlockedBoxBags,
    playerLevel,
    playerHp,
    playerExpPct,
    gold,
    gems,
    dmenciaBonusGranted,
    creatures,
    activeCreatureUid,
    inventory,
    activeBoosts,
    discoveredSpecies,
    shinyDiscoveredSpecies,
    openedChests,
    helper,
    claimedDays,
    passLevel,
    passExp,
    claimedPassTiers,
    premiumPassUnlocked,
    claimedPremiumTiers,
    mailbox,
    guildState,
    clanState,
    arenaState,
    vipState,
    language,
    soundSettings,
    lastCalendarClaimAt,
    defeatedLegendaryUntil,
    marketSoldHistory,
    friends,
    missionsState,
    activeProfession,
    professionCraftJob,
    santaEvent,
    unlockedMounts,
    equippedMount,
    mountColor,
    lastVoteAt,
    totalVotes,
  ]);
  const buildSavePayloadRef = useRef(buildSavePayload);
  buildSavePayloadRef.current = buildSavePayload;

  const applySavedStateToApp = useCallback((data: SavedGameState) => {
    const z = HUNT_ZONES.find((hz) => hz.id === data.currentZoneId) ?? HUNT_ZONES[0];
    const normCreatures = data.creatures.map(normalizeCreature);
    const nextBoosts = normalizeActiveBoosts(data.activeBoosts);
    const nextLegendUntil = data.defeatedLegendaryUntil ?? {};
    const nextVipState = data.vipState ?? { ...DEFAULT_VIP_STATE };
    const nextVipActive = Boolean(nextVipState.activeTier && nextVipState.expiresAt > Date.now());
    const nextVipShinyBonus = nextVipActive
      ? VIP_TIERS_CATALOG.find((t) => t.id === nextVipState.activeTier)?.shinyBonusPct ?? 0
      : 0;
    const resolvedCreated = data.hasCreatedCharacter ?? true;
    const resolvedWelcomeClaimed = data.welcomeBetaV2Claimed ?? resolvedCreated;
    setPlayerName(data.playerName ?? 'Entrenador');
    setHasCreatedCharacter(resolvedCreated);
    setWelcomeBetaV2Claimed(resolvedWelcomeClaimed);
    welcomeBetaV2ClaimedRef.current = resolvedWelcomeClaimed;
    setShowWelcomeBetaModal(resolvedCreated && !resolvedWelcomeClaimed);
    setCurrentZoneId(z.id);
    setHeroGender(data.heroGender);
    setHeroOutfit(data.heroOutfit ?? 'classic');
    setHeroAura(data.heroAura ?? 'none');
    setHeroBanner(data.heroBanner ?? 'default');
    setUnlockedOutfits(data.unlockedOutfits ?? ['classic']);
    setUnlockedAuras(data.unlockedAuras ?? ['none']);
    setUnlockedBanners(data.unlockedBanners ?? ['default']);
    setUnlockedBoxBags(data.unlockedBoxBags ?? []);
    setActiveProfession(data.activeProfession ?? null);
    setProfessionCraftJob(data.professionCraftJob ?? null);
    setSantaEvent(normalizeSantaEventState(data.santaEvent));
    setUnlockedMounts(data.unlockedMounts ?? []);
    setEquippedMount(data.equippedMount ?? 'none');
    setMountColor(data.mountColor ?? 'red');
    heroPosRef.current = { x: data.heroX, y: data.heroY };
    companionPosRef.current = {
      x: data.heroX - 68,
      y: data.heroY + 8,
      facingLeft: false,
      lungeUntil: 0,
    };
    cameraOffsetRef.current.freePan = false;
    sashConsumedTargetsRef.current.clear();
    skillReadyAtRef.current = [0, 0, 0, 0];
    setSkillCooldowns([0, 0, 0, 0]);
    setPlayerLevel(data.playerLevel);
    setPlayerHp(data.playerHp);
    setPlayerExpPct(data.playerExpPct);
    setGold(data.gold);
    setGems(data.gems);
    setDmenciaBonusGranted(Boolean(data.dmenciaBonusGranted));
    setCreatures(normCreatures);
    setActiveCreatureUid(data.activeCreatureUid);
    setSheetUid(data.activeCreatureUid);
    setInventory(normalizeInventory(data.inventory));
    setActiveBoosts(nextBoosts);
    setDiscoveredSpecies(new Set(data.discoveredSpecies));
    setShinyDiscoveredSpecies(() => {
      const next = new Set(data.shinyDiscoveredSpecies ?? []);
      for (const c of normCreatures) {
        if (c.isShiny || c.hasRainbowGlow) next.add(c.speciesSlug);
      }
      return next;
    });
    setOpenedChests(new Set(data.openedChests));
    setDefeatedLegendaryUntil(nextLegendUntil);
    setWildMonsters(
      spawnMonstersForZone(
        z,
        undefined,
        getActiveShinyBonusPct(nextBoosts) +
          getDailyWorldWeather().weather.shinyBonusPct +
          nextVipShinyBonus,
        nextLegendUntil
      )
    );
    setTargetMonsterId(null);
    setHelper({
      ...DEFAULT_HELPER,
      ...data.helper,
      autoStatusHeal: data.helper.autoStatusHeal ?? true,
      autoCaptureNormal:
        data.helper.autoCaptureNormal ??
        (data.helper.autoCaptureShiny ? false : Boolean(data.helper.autoCapture)),
      normalBall: data.helper.normalBall ?? data.helper.selectedBall ?? 'great',
      normalFilter: data.helper.normalFilter ?? data.helper.autoCaptureFilter ?? DEFAULT_AUTO_CAPTURE_FILTER,
      autoCaptureShiny: data.helper.autoCaptureShiny ?? false,
      shinyBall: data.helper.shinyBall ?? 'ultra',
      shinyMinIvPct: data.helper.shinyMinIvPct ?? 0,
      autoPotionChoice: data.helper.autoPotionChoice ?? 'smart',
    });
    setClaimedDays(data.claimedDays);
    setLastCalendarClaimAt(data.lastCalendarClaimAt ?? 0);
    setLastVoteAt(data.lastVoteAt ?? 0);
    setTotalVotes(data.totalVotes ?? 0);
    setPassLevel(data.passLevel);
    passLevelRef.current = data.passLevel;
    setPassExp(data.passExp);
    setClaimedPassTiers(data.claimedPassTiers);
    setPremiumPassUnlocked(data.premiumPassUnlocked);
    setClaimedPremiumTiers(data.claimedPremiumTiers);
    setMailbox(mergeEvolutionMails(data.mailbox, normCreatures));
    setGuildState(data.guildState);
    setClanState(ensureCurrentClanWeekly(data.clanState ?? { ...DEFAULT_CLAN_STATE }));
    setArenaState(data.arenaState);
    setVipState(nextVipState);
    setLanguage(data.language === 'pt-BR' ? 'pt-BR' : 'es');
    setSoundSettings(
      data.soundSettings ?? { musicVol: 45, sfxVol: 70, muted: false }
    );
    setMarketSoldHistory(data.marketSoldHistory ?? []);
    setFriends(data.friends ?? []);
    setMissionsState(
      normalizeMissionsState(data.missions, {
        arenaWins: data.arenaState?.wins ?? 0,
        openedChestsCount: data.openedChests?.length ?? 0,
      })
    );
    pendingLocalAfkCheckpointRef.current = data.afkHuntCheckpoint ?? null;
    setLastSavedAt(data.savedAt);
  }, []);

  const syncSnapshotToCloud = useCallback(
    async (
      uid: string,
      payload: SavedGameState,
      options?: { force?: boolean }
    ): Promise<boolean> => {
      if (cloudSaveInFlightRef.current && !options?.force) return false;
      cloudSaveInFlightRef.current = true;
      try {
        const rankScore =
          Math.max(1, payload.playerLevel) * 100 +
          payload.creatures.length * 10 +
          (payload.arenaState?.wins ?? 0) * 25;
        const activeVip =
          payload.vipState?.activeTier && payload.vipState.expiresAt > Date.now()
            ? payload.vipState.activeTier
            : undefined;
        const teamCreatures = payload.creatures.filter((c) => c.inTeam);
        const rosterForPower =
          teamCreatures.length > 0 ? teamCreatures : payload.creatures.slice(0, 6);
        const teamPower = rosterForPower.reduce((acc, c) => {
          const sp = POKEMON_BY_SLUG[c.speciesSlug];
          if (!sp) return acc;
          const st = computeEquippedCreatureStats(c, sp);
          return acc + st.ps + st.atk + st.def + st.spAtk + st.spDef + st.vel;
        }, 0);
        const aceCreature = rosterForPower[0];
        await saveCloudTrainerSave(
          uid,
          payload as unknown as Record<string, unknown>,
          {
            playerName: payload.playerName ?? 'Entrenador',
            playerLevel: payload.playerLevel,
            trainerRankScore: rankScore,
            heroGender: payload.heroGender,
            heroOutfit: payload.heroOutfit ?? 'classic',
            heroAura: payload.heroAura ?? 'none',
            heroBanner: payload.heroBanner ?? 'default',
            arenaElo: payload.arenaState?.elo ?? 1000,
            teamPower,
            badgesCount: payload.arenaState?.defeatedLeaderIds?.length ?? 0,
            dexCount: Array.isArray(payload.discoveredSpecies)
              ? payload.discoveredSpecies.length
              : 0,
            aceSlug: aceCreature?.speciesSlug ?? 'pikachu',
            aceShiny: Boolean(aceCreature?.isShiny),
            ...(payload.clanState?.activeClan?.tag
              ? { clanTag: payload.clanState.activeClan.tag }
              : {}),
            ...(activeVip ? { vipTier: activeVip } : {}),
          }
        );
        lastCloudSaveAtRef.current = Date.now();
        return true;
      } catch (err) {
        console.error('Error guardando partida en la nube:', err);
        return false;
      } finally {
        cloudSaveInFlightRef.current = false;
      }
    },
    []
  );

  const persistSaveSnapshot = useCallback((): string | null => {
    if (!currentAccount || !selectedServer) return null;
    try {
      const payload = buildSavePayload();
      const targetKey = getAccountSaveKey(currentAccount.username, selectedServer);
      localStorage.setItem(targetKey, JSON.stringify(payload));
      setLastSavedAt(payload.savedAt);
      return payload.savedAt;
    } catch {
      return null;
    }
  }, [currentAccount, selectedServer, buildSavePayload]);

  // Debounced auto-save on state transitions when authenticated into a server
  useEffect(() => {
    if (!currentAccount || !selectedServer || showIntro) return;
    const t = setTimeout(() => {
      persistSaveSnapshot();
    }, 900);
    return () => clearTimeout(t);
  }, [currentAccount, selectedServer, showIntro, persistSaveSnapshot]);

  // Throttled cloud auto-save to Firestore when authenticated with Google
  useEffect(() => {
    if (!cloudUid || !currentAccount || !selectedServer || showIntro) return;
    const elapsed = Date.now() - lastCloudSaveAtRef.current;
    const delayMs = elapsed >= 8000 ? 2200 : Math.max(2200, 8000 - elapsed);
    const t = window.setTimeout(() => {
      const payload = buildSavePayload();
      void syncSnapshotToCloud(cloudUid, payload);
    }, delayMs);
    return () => window.clearTimeout(t);
  }, [cloudUid, currentAccount, selectedServer, showIntro, buildSavePayload, syncSnapshotToCloud]);

  const hydrateCloudSession = useCallback(
    async (
      user: User,
      opts?: { preferredGender?: CharacterGender; preferredUsername?: string }
    ) => {
      if (!user.emailVerified) {
        cloudUidRef.current = null;
        setCloudUid(null);
        setPendingVerificationEmail(user.email ?? 'tu correo');
        return;
      }
      if (
        cloudUidRef.current === user.uid ||
        hydratingCloudUidRef.current === user.uid
      ) {
        return;
      }
      hydratingCloudUidRef.current = user.uid;
      setCloudAuthBusy(true);
      try {
        const pendingMeta = loadPendingCloudMeta();
        const userEmailLower = (user.email ?? '').trim().toLowerCase();
        const matchesPending = Boolean(
          pendingMeta &&
            userEmailLower &&
            pendingMeta.email.trim().toLowerCase() === userEmailLower
        );
        const resolvedGender =
          opts?.preferredGender ?? (matchesPending ? pendingMeta!.gender : 'male');
        const resolvedUsername =
          opts?.preferredUsername ??
          (matchesPending ? pendingMeta!.username : undefined);

        const profile = await ensureCloudUserProfile(
          user,
          resolvedGender,
          resolvedUsername
        );
        clearPendingCloudMeta();
        const rawCloudSave = await loadCloudTrainerSave(user.uid);
        const parsedCloud = rawCloudSave
          ? parseSavedStateObject(rawCloudSave, profile.username)
          : null;
        const localFallback = loadSavedState(
          getAccountSaveKey(profile.username, 'official_beta'),
          profile.username
        );
        const resolvedSave =
          parsedCloud ??
          localFallback ??
          createFreshSaveState(profile.username, profile.gender);
        const pendingGifts = consumePendingGiftMailsForAccount(profile.username);
        if (pendingGifts.length > 0) {
          resolvedSave.mailbox = [...pendingGifts, ...resolvedSave.mailbox];
        }
        applySavedStateToApp(resolvedSave);
        try {
          localStorage.setItem(
            getAccountSaveKey(profile.username, 'official_beta'),
            JSON.stringify(resolvedSave)
          );
        } catch {
          // ignore local quota errors
        }
        if (!parsedCloud || pendingGifts.length > 0) {
          await syncSnapshotToCloud(user.uid, resolvedSave, { force: true });
        }
        cloudUidRef.current = user.uid;
        setCloudUid(user.uid);
        setPendingVerificationEmail(null);
        setAuthNotice(null);
        setCurrentAccount({
          username: profile.username,
          password: '',
          email: profile.email,
          gender: profile.gender,
          createdAt: new Date().toISOString(),
        });
        setSelectedServer(null);
        setAuthError(null);
      } catch (err) {
        console.error('Error iniciando sesión en la nube:', err);
        setAuthError('No se pudo cargar tu cuenta desde la nube. Intenta de nuevo.');
      } finally {
        hydratingCloudUidRef.current = null;
        setCloudAuthBusy(false);
      }
    },
    [applySavedStateToApp, syncSnapshotToCloud]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        if (!user.emailVerified) {
          cloudUidRef.current = null;
          setCloudUid(null);
          setPendingVerificationEmail(user.email ?? 'tu correo');
          return;
        }
        void hydrateCloudSession(user);
      } else {
        cloudUidRef.current = null;
        setCloudUid(null);
        setPendingVerificationEmail(null);
      }
    });
    return () => unsubscribe();
  }, [hydrateCloudSession]);

  const handleGoogleSignIn = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    setCloudAuthBusy(true);
    try {
      const user = await signInWithGooglePopup();
      await hydrateCloudSession(user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('No se pudo completar el acceso con Google. Verifica ventanas emergentes e intenta de nuevo.');
      }
    } finally {
      setCloudAuthBusy(false);
    }
  }, [hydrateCloudSession]);

  // Live + offline-persistent cloud admin gift listener for Google-authenticated trainers
  useEffect(() => {
    if (!cloudUid) {
      setPendingCloudGifts([]);
      return;
    }
    return subscribeUnclaimedCloudGifts(cloudUid, (gifts) => {
      setPendingCloudGifts(gifts);
    });
  }, [cloudUid]);

  // Deliver newly received cloud gifts into mailbox, persist save FIRST, then mark claimed in Firestore
  useEffect(() => {
    if (!cloudUid || pendingCloudGifts.length === 0) return;
    const targetUid = cloudUid;
    const unseen = pendingCloudGifts.filter(
      (g) => !processedCloudGiftIdsRef.current.has(g.giftId)
    );
    if (unseen.length === 0) return;

    unseen.forEach((g) => processedCloudGiftIdsRef.current.add(g.giftId));

    const existingIds = new Set(mailboxRef.current.map((m) => m.id));
    const toAdd = unseen.filter((g) => !existingIds.has(g.giftId));

    const newMails: MailMessage[] = toAdd.map((g) => ({
      id: g.giftId,
      title: g.title || 'Regalo Oficial de Administración',
      sender: g.senderName || 'dmencia24 · Admin',
      timestamp: new Date(g.createdAtMs || Date.now()).toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      body: g.body,
      read: false,
      kind: 'reward',
      rewardClaimed: false,
      reward: {
        ...(g.gold > 0 ? { gold: g.gold } : {}),
        ...(g.gems > 0 ? { gems: g.gems } : {}),
      },
    }));

    let nextMailboxSnapshot = mailboxRef.current;
    if (newMails.length > 0) {
      nextMailboxSnapshot = [...mailboxRef.current, ...newMails];
      mailboxRef.current = nextMailboxSnapshot;
      setMailbox((prev) => {
        const prevIds = new Set(prev.map((m) => m.id));
        const filtered = newMails.filter((m) => !prevIds.has(m.id));
        return filtered.length > 0 ? [...prev, ...filtered] : prev;
      });
      soundEngine.playRewardSfx();
      const summaryLines = toAdd
        .map((g) => {
          const parts: string[] = [];
          if (g.gems > 0) parts.push(`${g.gems} Gemas Rosas`);
          if (g.gold > 0) parts.push(`${g.gold.toLocaleString('es-ES')} Oro`);
          return parts.join(' y ');
        })
        .filter(Boolean)
        .join(' · ');
      pushChat(
        'Buzón',
        'Botín',
        `🎁 ¡Has recibido un regalo oficial de Administración en tu Buzón (${summaryLines || 'Recompensa'})!`
      );
    }

    void (async () => {
      let safeToAck = newMails.length === 0;
      if (newMails.length > 0) {
        const payload = {
          ...buildSavePayloadRef.current(),
          mailbox: nextMailboxSnapshot,
        };
        if (currentAccount) {
          try {
            localStorage.setItem(
              getAccountSaveKey(currentAccount.username, selectedServer ?? 'official_beta'),
              JSON.stringify(payload)
            );
          } catch {
            // ignore storage quota errors
          }
        }
        safeToAck = await syncSnapshotToCloud(targetUid, payload, { force: true });
      }
      if (!safeToAck || cloudUidRef.current !== targetUid) {
        unseen.forEach((g) => processedCloudGiftIdsRef.current.delete(g.giftId));
        return;
      }
      await Promise.allSettled(
        unseen.map((g) => markCloudAdminGiftClaimed(targetUid, g.giftId))
      );
    })();
  }, [cloudUid, currentAccount, pendingCloudGifts, pushChat, selectedServer, syncSnapshotToCloud]);

  const refreshCloudGiftTrainers = useCallback(async () => {
    if (!cloudUidRef.current && !auth.currentUser?.uid) return;
    setCloudTrainersLoading(true);
    try {
      const list = await fetchCloudTrainersForGift(50);
      setCloudGiftTrainers(list);
    } catch (err) {
      console.error('Error cargando entrenadores registrados en la nube:', err);
    } finally {
      setCloudTrainersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeModal !== 'settings') return;
    const actor = (currentAccount?.username ?? playerName).trim().toLowerCase();
    const email = (currentAccount?.email ?? '').trim().toLowerCase();
    if (actor !== 'dmencia24' && email !== 'sorprehero2027@gmail.com') return;
    void refreshCloudGiftTrainers();
  }, [
    activeModal,
    cloudUid,
    currentAccount?.email,
    currentAccount?.username,
    playerName,
    refreshCloudGiftTrainers,
  ]);

  const refreshCloudRankingTrainers = useCallback(async () => {
    if (!cloudUidRef.current && !auth.currentUser?.uid) return;
    setCloudRankingLoading(true);
    try {
      const list = await fetchCloudTrainerLeaderboard(30);
      setCloudRankingTrainers(list);
    } catch (err) {
      console.error('Error cargando Ranking Global en la nube:', err);
    } finally {
      setCloudRankingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!cloudUid) return;
    if (activeModal === 'compete') {
      void refreshCloudRankingTrainers();
    } else if (activeModal === 'friends' || activeModal === 'clan') {
      void refreshCloudGiftTrainers();
    }
  }, [activeModal, cloudUid, refreshCloudGiftTrainers, refreshCloudRankingTrainers]);

  // Live Firestore Market listings + unclaimed deliveries for Google-authenticated trainers
  useEffect(() => {
    if (!cloudUid) {
      setMarketListings([]);
      setPendingMarketDeliveries([]);
      return;
    }
    const unsubListings = subscribeActiveCloudMarketListings(cloudUid, (listings) => {
      setMarketListings(listings);
    });
    const unsubDeliveries = subscribeUnclaimedMarketDeliveries(cloudUid, (deliveries) => {
      setPendingMarketDeliveries(deliveries);
    });
    return () => {
      unsubListings();
      unsubDeliveries();
    };
  }, [cloudUid]);

  // Live Firestore Friends & Shared Clans subscriptions
  useEffect(() => {
    if (!cloudUid) {
      setCloudFriendThreads([]);
      setCloudClans([]);
      setActiveFriendMessages([]);
      return;
    }
    const unsubThreads = subscribeCloudFriendThreads(cloudUid, (threads) => {
      setCloudFriendThreads(threads);
    });
    const unsubClans = subscribeCloudClans(cloudUid, (clans) => {
      setCloudClans(clans);
    });
    return () => {
      unsubThreads();
      unsubClans();
    };
  }, [cloudUid]);

  const resolvedActiveFriendId = useMemo(() => {
    if (
      activeFriendThreadId &&
      cloudFriendThreads.some((t) => t.threadId === activeFriendThreadId)
    ) {
      return activeFriendThreadId;
    }
    return cloudFriendThreads[0]?.threadId ?? null;
  }, [activeFriendThreadId, cloudFriendThreads]);

  useEffect(() => {
    if (!cloudUid || activeModal !== 'friends' || !resolvedActiveFriendId) {
      setActiveFriendMessages([]);
      return;
    }
    return subscribeCloudFriendMessages(resolvedActiveFriendId, cloudUid, (msgs) => {
      setActiveFriendMessages(msgs);
    });
  }, [cloudUid, activeModal, resolvedActiveFriendId]);

  useEffect(() => {
    const activeClanId = clanState.activeClan?.id;
    const isCloud = Boolean(clanState.activeClan?.isCloudClan);
    if (!cloudUid || !activeClanId || !isCloud) return;
    return subscribeCloudClanById(activeClanId, cloudUid, (updated) => {
      if (!updated || !(updated.memberUids ?? []).includes(cloudUid)) {
        setClanState({ ...DEFAULT_CLAN_STATE });
        pushChat(
          'Clan',
          'Sistema',
          'Tu Clan anterior ya no está activo o fuiste retirado de él.'
        );
        return;
      }
      setClanState((prev) => {
        if (!prev.activeClan || prev.activeClan.id !== updated.id) return prev;
        return { ...prev, activeClan: updated };
      });
    });
  }, [cloudUid, clanState.activeClan?.id, clanState.activeClan?.isCloudClan, pushChat]);

  // Recover membership automatically if the player joined a Cloud Clan from another session/device
  useEffect(() => {
    if (!cloudUid || clanState.activeClan) return;
    const joined = cloudClans.find(
      (c) => Array.isArray(c.memberUids) && c.memberUids.includes(cloudUid)
    );
    if (joined) {
      setClanState((prev) => ({
        ...ensureCurrentClanWeekly(prev),
        activeClan: joined,
      }));
    }
  }, [cloudUid, cloudClans, clanState.activeClan]);

  const effectiveFriends = useMemo<FriendEntry[]>(() => {
    if (!cloudUid) return friends;
    const nowMs = Date.now();
    const byUid = new Map(cloudGiftTrainers.map((t) => [t.uid, t]));
    return cloudFriendThreads.map((thread) => {
      const pub = byUid.get(thread.friendUid);
      const isOnline =
        typeof pub?.updatedAtMs === 'number' && nowMs - pub.updatedAtMs < 5 * 60_000;
      const addedDate = new Date(thread.lastMessageAtMs || nowMs).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
      });
      return {
        id: thread.threadId,
        threadId: thread.threadId,
        friendUid: thread.friendUid,
        name: pub?.playerName || thread.friendName,
        addedAt: addedDate,
        status: isOnline ? 'En línea' : 'Desconectado',
        level: pub?.playerLevel ?? thread.friendLevel,
        avatarGender: pub?.heroGender ?? thread.friendGender,
        aceSlug: pub?.aceSlug || thread.friendAceSlug || 'pikachu',
        lastMessageText: thread.lastMessageText,
        lastMessageAtMs: thread.lastMessageAtMs,
        messages: thread.threadId === resolvedActiveFriendId ? activeFriendMessages : [],
      };
    });
  }, [
    cloudUid,
    friends,
    cloudGiftTrainers,
    cloudFriendThreads,
    resolvedActiveFriendId,
    activeFriendMessages,
  ]);

  useEffect(() => {
    let cancelled = false;
    let finishTimer: number | null = null;
    loadAllGameAssets((pct) => {
      if (!cancelled) setLoadProgress((prev) => Math.max(prev, pct));
    })
      .then((loaded) => {
        if (cancelled) return;
        setLoadProgress(100);
        finishTimer = window.setTimeout(() => {
          if (!cancelled) setAssets(loaded);
        }, 260);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(String(err));
      });
    return () => {
      cancelled = true;
      if (finishTimer !== null) window.clearTimeout(finishTimer);
    };
  }, []);

  // Automatically check and deliver confirmed TopIdle vote rewards on entry, focus, and modal open
  useEffect(() => {
    if (showIntro || !hasCreatedCharacter || !playerName.trim()) return;
    void syncAndClaimTopIdleVoteRef.current(false);

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void syncAndClaimTopIdleVoteRef.current(false);
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [showIntro, hasCreatedCharacter, playerName]);

  useEffect(() => {
    if (activeModal === 'vote') {
      setVoteStatusNote(null);
      void syncAndClaimTopIdleVoteRef.current(false);
    }
  }, [activeModal]);

  const handleRegisterAccount = useCallback(
    async ({
      username,
      password,
      email,
      gender,
    }: {
      username: string;
      password: string;
      email: string;
      gender: CharacterGender;
    }) => {
      const cleanUser = username.trim().slice(0, 16);
      const cleanEmail = email.trim();
      setAuthError(null);
      setAuthNotice(null);

      if (cleanUser.length < 3) {
        setAuthError('El nombre de entrenador debe tener al menos 3 caracteres.');
        return;
      }
      if (password.length < 6) {
        setAuthError('La contraseña en la nube debe tener al menos 6 caracteres.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setAuthError('Ingresa un correo electrónico válido para tu cuenta en la nube.');
        return;
      }

      savePendingCloudMeta({
        email: cleanEmail,
        username: cleanUser,
        gender,
      });
      setCloudAuthBusy(true);
      try {
        await registerWithEmailPassword(cleanEmail, password, cleanUser);
        setPendingVerificationEmail(cleanEmail);
        setAuthNotice(
          `¡Cuenta creada! Enviamos un enlace de verificación a ${cleanEmail}. Confírmalo en tu correo (revisa Spam) y luego pulsa "Ya verifiqué mi correo · Entrar".`
        );
      } catch (err) {
        clearPendingCloudMeta();
        setAuthError(mapCloudAuthErrorMessage(err, 'register'));
      } finally {
        setCloudAuthBusy(false);
      }
    },
    []
  );

  const handleLoginAccount = useCallback(
    async (identifier: string, password: string) => {
      const cleanId = identifier.trim();
      setAuthError(null);
      setAuthNotice(null);
      if (!cleanId || !password) {
        setAuthError('Ingresa tu correo (o usuario local) y contraseña.');
        return;
      }

      if (cleanId.includes('@')) {
        setCloudAuthBusy(true);
        try {
          const user = await signInWithEmailPassword(cleanId, password);
          if (!user.emailVerified) {
            setPendingVerificationEmail(user.email ?? cleanId);
            setAuthNotice(
              'Tu correo aún no ha sido verificado. Confirma el enlace en tu bandeja y pulsa "Ya verifiqué mi correo · Entrar".'
            );
            return;
          }
          await hydrateCloudSession(user);
        } catch (err) {
          setAuthError(mapCloudAuthErrorMessage(err, 'login'));
        } finally {
          setCloudAuthBusy(false);
        }
        return;
      }

      const found = accounts.find(
        (a) => a.username.toLowerCase() === cleanId.toLowerCase()
      );
      if (!found || found.password !== password) {
        setAuthError('Usuario o contraseña incorrectos. Para cuentas en la nube usa tu correo electrónico.');
        return;
      }

      setAuthError(null);
      persistStoredSessionUsername(found.username);
      setCurrentAccount(found);
      setSelectedServer(null);
      const loaded =
        loadSavedState(
          getAccountSaveKey(found.username, 'official_beta'),
          found.username
        ) ?? createFreshSaveState(found.username, found.gender);
      const pendingGifts = consumePendingGiftMailsForAccount(found.username);
      if (pendingGifts.length > 0) {
        loaded.mailbox = [...pendingGifts, ...loaded.mailbox];
      }
      applySavedStateToApp(loaded);
      try {
        localStorage.setItem(
          getAccountSaveKey(found.username, 'official_beta'),
          JSON.stringify(loaded)
        );
      } catch {
        // ignore
      }
    },
    [accounts, applySavedStateToApp, hydrateCloudSession]
  );

  const handleCheckEmailVerified = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    setCloudAuthBusy(true);
    try {
      const refreshed = await reloadCurrentAuthUser();
      if (!refreshed) {
        setPendingVerificationEmail(null);
        setAuthError('Tu sesión expiró. Inicia sesión con tu correo y contraseña.');
        return;
      }
      if (!refreshed.emailVerified) {
        setAuthError(
          'Aún aparece pendiente de verificación. Abre el enlace en tu correo (revisa Spam) y vuelve a pulsar aquí.'
        );
        return;
      }
      await hydrateCloudSession(refreshed);
    } catch (err) {
      setAuthError(mapCloudAuthErrorMessage(err, 'login'));
    } finally {
      setCloudAuthBusy(false);
    }
  }, [hydrateCloudSession]);

  const handleResendVerification = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    setCloudAuthBusy(true);
    try {
      await resendVerificationEmailForCurrentUser();
      setAuthNotice(
        `Reenviamos el correo de verificación a ${pendingVerificationEmail ?? 'tu bandeja'}.`
      );
    } catch (err) {
      setAuthError(mapCloudAuthErrorMessage(err, 'reset'));
    } finally {
      setCloudAuthBusy(false);
    }
  }, [pendingVerificationEmail]);

  const handleCancelPendingVerification = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    setPendingVerificationEmail(null);
    clearPendingCloudMeta();
    try {
      await signOutFirebase();
    } catch {
      // ignore
    }
  }, []);

  const handleSendPasswordReset = useCallback(async (rawEmail: string) => {
    const cleanEmail = rawEmail.trim();
    setAuthError(null);
    setAuthNotice(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError(
        'Escribe tu correo electrónico en el campo de arriba y luego pulsa "¿Olvidaste tu contraseña?".'
      );
      return;
    }
    setCloudAuthBusy(true);
    try {
      await sendCloudPasswordReset(cleanEmail);
      setAuthNotice(
        `Enviamos un correo para restablecer tu contraseña a ${cleanEmail}.`
      );
    } catch (err) {
      setAuthError(mapCloudAuthErrorMessage(err, 'reset'));
    } finally {
      setCloudAuthBusy(false);
    }
  }, []);

  const handleLogoutAccount = useCallback(() => {
    const activeCloudUid = cloudUidRef.current;
    const payload = currentAccount && selectedServer ? buildSavePayload() : null;
    persistSaveSnapshot();
    persistStoredSessionUsername(null);
    if (activeCloudUid && payload) {
      void syncSnapshotToCloud(activeCloudUid, payload, { force: true });
    }
    if (activeCloudUid || auth.currentUser) {
      cloudUidRef.current = null;
      setCloudUid(null);
      processedCloudGiftIdsRef.current.clear();
      setPendingCloudGifts([]);
      processedMarketDeliveryIdsRef.current.clear();
      setPendingMarketDeliveries([]);
      setMarketListings([]);
      setMarketStatusNote(null);
      setCloudGiftTrainers([]);
      void signOutFirebase();
    }
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        wsRef.current.send(
          JSON.stringify({
            type: 'presence:leave',
            payload: { sessionId: wsSessionIdRef.current },
          })
        );
      } catch {
        // ignore
      }
      wsRef.current.close();
      wsRef.current = null;
    }
    setRemoteZonePlayers([]);
    setChatMessages([
      {
        id: `welcome-${Date.now()}`,
        author: 'Enfermera',
        channel: 'Sistema',
        text: 'Sesión cerrada. Inicia sesión para reconectar al chat global y Villa Brisa.',
        timestamp: new Date().toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    ]);
    offlineAfkClaimedRef.current = false;
    pendingLocalAfkCheckpointRef.current = null;
    setBackgroundHuntSummary(null);
    setPendingVerificationEmail(null);
    setAuthNotice(null);
    setCurrentAccount(null);
    setSelectedServer(null);
    setAuthError(null);
    setActiveModal(null);
    setShowIntro(true);
  }, [buildSavePayload, currentAccount, persistSaveSnapshot, selectedServer, syncSnapshotToCloud]);

  const handleRenamePlayer = useCallback(
    (rawName: string): { ok: boolean; error?: string } => {
      const cleanName = rawName.trim().slice(0, 16);
      if (cleanName.length < 2) {
        return {
          ok: false,
          error: 'El nombre debe tener entre 2 y 16 caracteres.',
        };
      }
      const prevName = playerNameRef.current.trim();
      if (cleanName === prevName) {
        return {
          ok: false,
          error: 'El nuevo nombre debe ser diferente al actual.',
        };
      }
      if (gemsRef.current < 5) {
        return {
          ok: false,
          error: 'Necesitas al menos 5 Gemas Rosadas para cambiar tu nombre.',
        };
      }

      const nextGems = Math.max(0, gemsRef.current - 5);
      gemsRef.current = nextGems;
      setGems(nextGems);

      playerNameRef.current = cleanName;
      setPlayerName(cleanName);

      const curAcc = currentAccountRef.current;
      const activeClanNow = clanStateRef.current.activeClan;
      const nextClanState: ClanState = activeClanNow
        ? {
            ...clanStateRef.current,
            activeClan: {
              ...activeClanNow,
              leaderName:
                activeClanNow.leaderName === prevName
                  ? cleanName
                  : activeClanNow.leaderName,
              subLeaderName:
                activeClanNow.subLeaderName === prevName
                  ? cleanName
                  : activeClanNow.subLeaderName,
              members: activeClanNow.members.map((m) =>
                m.isPlayer || m.uid === cloudUidRef.current
                  ? { ...m, name: cleanName }
                  : m
              ),
            },
          }
        : clanStateRef.current;

      if (activeClanNow) {
        clanStateRef.current = nextClanState;
        setClanState(nextClanState);
      }

      if (curAcc) {
        const updatedAcc: UserAccountRecord = {
          ...curAcc,
          username: cleanName,
        };
        currentAccountRef.current = updatedAcc;
        setCurrentAccount(updatedAcc);

        if (!cloudUidRef.current) {
          setAccounts((prev) => {
            const existsLocal = prev.some(
              (a) => a.username.toLowerCase() === curAcc.username.toLowerCase()
            );
            if (!existsLocal) return prev;
            const next = prev.map((a) =>
              a.username.toLowerCase() === curAcc.username.toLowerCase()
                ? { ...a, username: cleanName }
                : a
            );
            persistStoredAccounts(next);
            persistStoredSessionUsername(cleanName);
            return next;
          });
        }
      }

      const nextPayload: SavedGameState = {
        ...buildSavePayloadRef.current(),
        playerName: cleanName,
        gems: nextGems,
        clanState: nextClanState,
      };

      const storageKeyUser = cloudUidRef.current
        ? cleanName
        : curAcc?.username ?? cleanName;
      try {
        localStorage.setItem(
          getAccountSaveKey(storageKeyUser, selectedServer ?? 'official_beta'),
          JSON.stringify(nextPayload)
        );
        if (curAcc && !cloudUidRef.current && curAcc.username !== cleanName) {
          localStorage.setItem(
            getAccountSaveKey(cleanName, selectedServer ?? 'official_beta'),
            JSON.stringify(nextPayload)
          );
        }
      } catch {
        // ignore local quota errors
      }

      if (cloudUidRef.current) {
        const targetUid = cloudUidRef.current;
        void updateCloudUserDisplayName(targetUid, cleanName).catch((err) => {
          console.error('Error actualizando nombre en perfil de nube:', err);
        });
        void syncSnapshotToCloud(targetUid, nextPayload, { force: true });
        if (activeClanNow?.isCloudClan) {
          void renameCloudClanMember({
            clanId: activeClanNow.id,
            uid: targetUid,
            newName: cleanName,
          }).catch((err) => {
            console.error('Error actualizando nombre en el clan:', err);
          });
        }
      }

      soundEngine.playRewardSfx();
      pushChat(
        'Perfil',
        'Sistema',
        `¡Nombre de entrenador cambiado a "${cleanName}" por 5 Gemas Rosadas!`
      );
      return { ok: true };
    },
    [pushChat, selectedServer, syncSnapshotToCloud]
  );

  const handleExportBackup = useCallback(() => {
    try {
      const payload = buildSavePayload();
      const wrapper = {
        app: 'PokeIdleVe Online',
        account: currentAccount?.username ?? playerName,
        server: selectedServer ?? 'official_beta',
        exportedAt: new Date().toISOString(),
        save: payload,
      };
      const blob = new Blob([JSON.stringify(wrapper, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `pokeidleve-respaldo-${(currentAccount?.username ?? playerName).toLowerCase()}-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      pushChat(
        'Respaldo',
        'Sistema',
        'Respaldo de partida descargado en formato .JSON.'
      );
    } catch {
      pushChat('Respaldo', 'Sistema', 'No se pudo exportar el respaldo.');
    }
  }, [buildSavePayload, currentAccount?.username, playerName, selectedServer, pushChat]);

  const handleImportBackup = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const raw = JSON.parse(text) as { save?: unknown } & Record<string, unknown>;
        const candidate = raw && typeof raw === 'object' && 'save' in raw ? raw.save : raw;
        const parsed = parseSavedStateObject(candidate);
        if (!parsed) {
          pushChat(
            'Respaldo',
            'Sistema',
            'Archivo de respaldo inválido o incompatible.'
          );
          return;
        }
        applySavedStateToApp(parsed);
        if (currentAccount) {
          const srv = selectedServer ?? 'official_beta';
          localStorage.setItem(
            getAccountSaveKey(currentAccount.username, srv),
            JSON.stringify(parsed)
          );
        } else {
          localStorage.setItem(LEGACY_SAVE_KEY, JSON.stringify(parsed));
        }
        pushChat(
          'Respaldo',
          'Botín',
          `¡Partida restaurada correctamente (${parsed.playerName ?? 'Entrenador'}, ${parsed.creatures.length} Pokémon)!`
        );
      } catch {
        pushChat(
          'Respaldo',
          'Sistema',
          'Error leyendo el archivo .JSON de respaldo.'
        );
      }
    },
    [applySavedStateToApp, currentAccount, selectedServer, pushChat]
  );

  const handleSaveNow = useCallback(() => {
    const savedAt = persistSaveSnapshot();
    if (cloudUidRef.current) {
      const payload = buildSavePayload();
      void syncSnapshotToCloud(cloudUidRef.current, payload, { force: true }).then((ok) => {
        if (ok) {
          pushChat(
            'Sistema',
            'Sistema',
            `Partida guardada en la nube y localmente a las ${payload.savedAt}.`
          );
        } else if (savedAt) {
          pushChat(
            'Sistema',
            'Sistema',
            `Partida guardada localmente a las ${savedAt}.`
          );
        }
      });
      return;
    }
    if (savedAt) {
      pushChat(
        'Sistema',
        'Sistema',
        `Partida guardada localmente a las ${savedAt}.`
      );
    }
  }, [buildSavePayload, persistSaveSnapshot, pushChat, syncSnapshotToCloud]);

  const handleResetSave = useCallback(() => {
    const keyToRemove = currentAccount
      ? getAccountSaveKey(currentAccount.username, selectedServer ?? 'official_beta')
      : LEGACY_SAVE_KEY;
    try {
      localStorage.removeItem(keyToRemove);
    } catch {
      // ignore storage failures
    }
    const freshSave = createFreshSaveState(
      currentAccount?.username ?? 'Entrenador',
      currentAccount?.gender ?? 'male'
    );
    applySavedStateToApp(freshSave);
    if (cloudUidRef.current) {
      void syncSnapshotToCloud(cloudUidRef.current, freshSave, { force: true });
    }
    setActiveModal(null);
    pushChat(
      'Sistema',
      'Sistema',
      'Partida reiniciada desde 0. ¡Personaliza tu nuevo entrenador!'
    );
  }, [currentAccount, selectedServer, applySavedStateToApp, pushChat, syncSnapshotToCloud]);

  const handleSelectZone = useCallback(
    (zoneId: string, prioritySlug?: string) => {
      const nextZone = HUNT_ZONES.find((z) => z.id === zoneId);
      if (!nextZone) return;
      if (
        nextZone.requiredPlayerLevel &&
        playerLevel < nextZone.requiredPlayerLevel
      ) {
        addFloatText(
          heroPosRef.current.x,
          heroPosRef.current.y - 48,
          `¡Requiere Entrenador Nv.${nextZone.requiredPlayerLevel}!`,
          '#fbbf24',
          true
        );
        pushChat(
          'Atlas',
          'Sistema',
          `Necesitas Entrenador Nv.${nextZone.requiredPlayerLevel} para viajar a ${nextZone.name} (tu nivel actual: Nv.${playerLevel}).`
        );
        return;
      }
      if (nextZone.requiresMasterKey && inventory.masterKeys <= 0) {
        addFloatText(
          heroPosRef.current.x,
          heroPosRef.current.y - 48,
          '¡Requiere Llave Maestra!',
          '#fbbf24',
          true
        );
        pushChat(
          'Atlas',
          'Sistema',
          '¡Necesitas comprar la Llave Maestra en la Tienda para viajar a los Santuarios Legendarios!'
        );
        return;
      }
      const landing =
        zoneId === 'world_boss_arena'
          ? { x: nextZone.spawnX, y: nextZone.spawnY }
          : pickRandomHuntSpawn(nextZone);
      if (zoneId === 'world_boss_arena') {
        const wb = worldBossStateRef.current;
        if (wb.status !== 'active' && wb.status !== 'pre1') {
          pushChat(
            'Evento Boss',
            'Sistema',
            'El portal del Boss Mundial Legendario se abrirá 1 minuto antes de las 12:00 y 20:00.'
          );
          return;
        }
      }
      setCurrentZoneId(zoneId);
      if (!nextZone.isSafeHub) {
        if (lastHuntZoneIdRef.current !== zoneId) {
          lastHuntZoneIdRef.current = zoneId;
          setHuntSessionStats({
            zoneId,
            startedAt: Date.now(),
            goldEarned: 0,
            pokeExpEarned: 0,
            trainerExpEarned: 0,
            dropsCount: 0,
            defeatedCount: 0,
            dropItems: {},
          });
        } else {
          setHuntSessionStats((prev) =>
            prev
              ? prev
              : {
                  zoneId,
                  startedAt: Date.now(),
                  goldEarned: 0,
                  pokeExpEarned: 0,
                  trainerExpEarned: 0,
                  dropsCount: 0,
                  defeatedCount: 0,
                  dropItems: {},
                }
          );
        }
      }
      heroPosRef.current = { x: landing.x, y: landing.y };
      companionPosRef.current = {
        x: landing.x - 68,
        y: landing.y + 8,
        facingLeft: false,
        lungeUntil: 0,
      };
      cameraOffsetRef.current.freePan = false;
      sashConsumedTargetsRef.current.clear();
      skillReadyAtRef.current = [0, 0, 0, 0];
      setSkillCooldowns([0, 0, 0, 0]);
      const wbSnap = worldBossStateRef.current;
      const activeBossSlug = wbSnap.bossSlug;
      const spawned = spawnMonstersForZone(
        nextZone,
        prioritySlug,
        getActiveShinyBonusPct(activeBoosts) +
          worldWeather.weather.shinyBonusPct +
          (activeVipTierDef?.shinyBonusPct ?? 0) +
          collectionBonuses.shinyRateBonusPct,
        defeatedLegendaryUntil,
        zoneId === 'world_boss_arena' ? activeBossSlug : undefined,
        playerLevel
      );
      if (zoneId === 'world_boss_arena' && spawned[0] && wbSnap.isAuthoritative && wbSnap.bossMaxHp) {
        spawned[0] = {
          ...spawned[0],
          level: wbSnap.bossLevel ?? spawned[0].level,
          hp: Math.max(0, wbSnap.bossHp ?? spawned[0].hp),
          maxHp: wbSnap.bossMaxHp,
        };
      }
      setWildMonsters(spawned);
      setTargetMonsterId(zoneId === 'world_boss_arena' ? spawned[0]?.uid ?? null : null);
      if (zoneId === 'world_boss_arena') {
        const includeNpcs = wbSnap.includeNpcs !== false;
        const raiders = includeNpcs
          ? createWorldBossRaiders({ x: 900, y: 540 }, playerLevel)
          : [];
        setWorldBossRaiders(raiders);
        if (spawned[0]) {
          worldBossLastKnownHpRef.current = {
            hp: spawned[0].hp,
            maxHp: spawned[0].maxHp,
            level: spawned[0].level,
          };
        }
        if (!wbSnap.isAuthoritative) {
          setWorldBossState((prev) => {
            const existingNames = new Set(prev.leaderboard.map((e) => e.trainerId));
            const merged: WorldBossDamageEntry[] = includeNpcs
              ? [...prev.leaderboard]
              : prev.leaderboard.filter((e) => e.isPlayer || e.trainerId === 'player');
            if (!existingNames.has('player')) {
              merged.push({
                trainerId: 'player',
                name: playerNameRef.current,
                damage: 0,
                isPlayer: true,
                outfit: heroOutfit,
                gender: heroGender,
                vipTier: activeVipTierRef.current,
              });
            }
            for (const rd of raiders) {
              if (!existingNames.has(rd.id)) {
                merged.push({
                  trainerId: rd.id,
                  name: rd.name,
                  damage: 0,
                  outfit: rd.outfit,
                  gender: rd.gender,
                });
              }
            }
            return { ...prev, leaderboard: merged };
          });
        }
      } else {
        setWorldBossRaiders([]);
      }
      const targetNote =
        prioritySlug && POKEMON_BY_SLUG[prioritySlug]
          ? ` (buscando ${POKEMON_BY_SLUG[prioritySlug].name})`
          : '';
      pushChat(
        'Atlas',
        'Sistema',
        `Has viajado a ${nextZone.name}${targetNote}.`
      );
      if (nextZone.isLegendaryZone && nextZone.id !== 'world_boss_arena' && nextZone.legendarySlug) {
        const legSp = POKEMON_BY_SLUG[nextZone.legendarySlug];
        const cdUntil = defeatedLegendaryUntil[nextZone.legendarySlug] ?? 0;
        const remMs = cdUntil - Date.now();
        if (remMs > 0) {
          const msg = `${legSp?.name ?? nextZone.legendarySlug} está en enfriamiento (${formatDurationCompact(remMs)}).`;
          pushWildBanner({
            slug: nextZone.legendarySlug,
            name: legSp?.name ?? nextZone.legendarySlug,
            kind: 'defeat',
            message: msg,
          });
          pushChat('Legendario', 'Sistema', msg);
        } else if (spawned.length > 0) {
          pushWildBanner({
            slug: nextZone.legendarySlug,
            name: legSp?.name ?? nextZone.legendarySlug,
            kind: 'spawn',
            isShiny: spawned[0].isShiny,
            message: `¡${legSp?.name ?? nextZone.legendarySlug} Legendario${spawned[0].isShiny ? ' Shiny' : ''} ha aparecido!`,
          });
        }
      }
    },
    [
      playerLevel,
      inventory.masterKeys,
      activeBoosts,
      worldWeather.weather.shinyBonusPct,
      activeVipTierDef?.shinyBonusPct,
      collectionBonuses.shinyRateBonusPct,
      defeatedLegendaryUntil,
      heroOutfit,
      heroGender,
      addFloatText,
      pushChat,
      pushWildBanner,
    ]
  );

  const handleEnterWorldBossArena = useCallback(() => {
    handleSelectZone('world_boss_arena');
  }, [handleSelectZone]);

  const activateBoostDirect = useCallback(
    (boostId: BoostItemId, qty = 1) => {
      const def = BOOST_CATALOG[boostId];
      if (!def || qty <= 0) return;
      const now = Date.now();
      setActiveBoosts((prev) => {
        const current = prev[def.kind];
        const baseEnd = current && current.expiresAt > now ? current.expiresAt : now;
        const nextPower =
          current && current.expiresAt > now
            ? Math.max(current.powerPct, def.powerPct)
            : def.powerPct;
        return {
          ...prev,
          [def.kind]: {
            label: def.name,
            powerPct: nextPower,
            expiresAt: baseEnd + def.durationMin * qty * 60_000,
          },
        };
      });
      pushChat(
        'Potenciadores',
        'Botín',
        `¡${def.name}${qty > 1 ? ` x${qty}` : ''} activado directamente!`
      );
    },
    [pushChat]
  );

  const syncAndClaimTopIdleVote = useCallback(
    async (manual = false) => {
      const cleanName = (playerName || '').trim();
      if (!cleanName || cleanName.length < 2) return;
      if (voteClaimInFlightRef.current) return;
      voteClaimInFlightRef.current = true;
      if (manual) {
        setVoteStatusNote(null);
      }
      try {
        const res = await fetch('/api/votes/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerIdentifier: cleanName,
            clientLastVoteAt: lastVoteAtRef.current,
          }),
        });
        if (!res.ok) {
          if (manual) {
            setVoteStatusNote('No se pudo consultar el servidor de votos en este momento.');
          }
          return;
        }
        const data = (await res.json()) as {
          claimed?: boolean;
          lastVoteAt?: number;
          nextVoteAt?: number;
          remainingMs?: number;
          totalVotes?: number;
          reward?: {
            voteId: string;
            confirmedAt: number;
            gems: number;
            boosts: string[];
          };
        };

        if (typeof data.lastVoteAt === 'number' && data.lastVoteAt > lastVoteAtRef.current) {
          setLastVoteAt(data.lastVoteAt);
        }
        if (typeof data.totalVotes === 'number' && data.totalVotes > 0) {
          setTotalVotes((prev) => Math.max(prev, data.totalVotes ?? 0));
        }

        if (data.claimed && data.reward) {
          const rw = data.reward;
          if (!deliveredVoteIdsRef.current.has(rw.voteId)) {
            deliveredVoteIdsRef.current.add(rw.voteId);
            const gemReward = Math.max(10, Number(rw.gems) || 10);
            setGems((g) => g + gemReward);
            activateBoostDirect('boost_poke_exp_1h', 1);
            activateBoostDirect('boost_trainer_exp_1h', 1);
            activateBoostDirect('boost_capture_40_1h', 1);
            setLastVoteAt(rw.confirmedAt || Date.now());
            soundEngine.playRewardSfx();
            pushChat(
              'TopIdle',
              'Botín',
              `¡Voto confirmado! Recibiste automáticamente +${gemReward} Gemas Rosadas y Boosts de EXP + Captura (1h).`
            );
            setHealBanner(
              `¡Voto TopIdle confirmado! +${gemReward} Gemas Rosadas y Boosts EXP/Captura 1h activados.`
            );
            if (healBannerTimerRef.current) {
              window.clearTimeout(healBannerTimerRef.current);
            }
            healBannerTimerRef.current = window.setTimeout(() => setHealBanner(null), 4600);
            setVoteStatusNote(
              `¡Voto confirmado! Se acreditaron +${gemReward} Gemas Rosadas y Boosts EXP + Captura de 1h automáticamente.`
            );
          }
        } else if (manual) {
          if ((data.remainingMs ?? 0) > 0) {
            setVoteStatusNote(
              'Tu voto de 24h ya fue acreditado anteriormente. Vuelve cuando termine el enfriamiento.'
            );
          } else {
            setVoteStatusNote(
              'Aún no llega la notificación de TopIdle. Completa el voto en topidle.com y vuelve aquí para entrega automática.'
            );
          }
        }
      } catch {
        if (manual) {
          setVoteStatusNote('Error de conexión al verificar el voto con el servidor.');
        }
      } finally {
        voteClaimInFlightRef.current = false;
      }
    },
    [playerName, activateBoostDirect, pushChat]
  );
  const syncAndClaimTopIdleVoteRef = useRef(syncAndClaimTopIdleVote);
  syncAndClaimTopIdleVoteRef.current = syncAndClaimTopIdleVote;

  const sendBoostToInventory = useCallback(
    (boostId: BoostItemId, qty = 1) => {
      const def = BOOST_CATALOG[boostId];
      if (!def || qty <= 0) return;
      setInventory((inv) => ({
        ...inv,
        boosts: {
          ...inv.boosts,
          [boostId]: (inv.boosts?.[boostId] ?? 0) + qty,
        },
      }));
      pushChat(
        'Mochila',
        'Botín',
        `${def.name}${qty > 1 ? ` x${qty}` : ''} guardado en Mochila → Potenciadores.`
      );
    },
    [pushChat]
  );

  const handleActivateBoost = useCallback(
    (boostId: BoostItemId) => {
      if ((inventory.boosts?.[boostId] ?? 0) <= 0) return;
      const def = BOOST_CATALOG[boostId];
      if (!def) return;
      setInventory((inv) => ({
        ...inv,
        boosts: {
          ...inv.boosts,
          [boostId]: Math.max(0, (inv.boosts?.[boostId] ?? 0) - 1),
        },
      }));
      activateBoostDirect(boostId, 1);
    },
    [inventory.boosts, activateBoostDirect]
  );

  const handleUnlockOutfit = useCallback(
    (outfitId: TrainerOutfitId) => {
      if (!isVipActive) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          'Necesitas activar una Membresía VIP para comprar atuendos en la Tienda VIP.'
        );
        return;
      }
      const def = OUTFIT_CATALOG.find((o) => o.id === outfitId);
      if (!def) return;
      if (def.gemCost === 0 || unlockedOutfits.includes(outfitId)) {
        setHeroOutfit(outfitId);
        return;
      }
      if (gems < def.gemCost) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          `Necesitas ${def.gemCost} Gemas Rosadas para desbloquear este atuendo.`
        );
        return;
      }
      setGems((g) => g - def.gemCost);
      setUnlockedOutfits((prev) =>
        prev.includes(outfitId) ? prev : [...prev, outfitId]
      );
      setHeroOutfit(outfitId);
      const label = heroGender === 'female' ? def.femaleName : def.maleName;
      pushChat(
        'Tienda VIP',
        'Botín',
        `¡Desbloqueaste y equipaste "${label}" por ${def.gemCost} Gemas Rosadas!`
      );
    },
    [gems, heroGender, isVipActive, pushChat, unlockedOutfits]
  );

  const handleSelectOutfit = useCallback(
    (outfitId: TrainerOutfitId) => {
      const def = OUTFIT_CATALOG.find((o) => o.id === outfitId);
      if (!def) return;
      const isOwned = def.gemCost === 0 || unlockedOutfits.includes(outfitId);
      if (!isOwned) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          isVipActive
            ? `Desbloquea primero este conjunto con ${def.gemCost} Gemas Rosadas o en el Gremio de Profesiones.`
            : 'Obtén este atuendo completando su misión en Estilista y Sastre o activando VIP.'
        );
        return;
      }
      setHeroOutfit(outfitId);
      const label = heroGender === 'female' ? def.femaleName : def.maleName;
      pushChat('Vestuario', 'Sistema', `Has equipado el conjunto "${label}".`);
    },
    [heroGender, isVipActive, pushChat, unlockedOutfits]
  );

  const handleUnlockAura = useCallback(
    (auraId: TrainerAuraId) => {
      if (!isVipActive) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          'Necesitas activar una Membresía VIP para comprar auras con Gemas Rosadas.'
        );
        return;
      }
      const def = AURA_CATALOG.find((a) => a.id === auraId);
      if (!def) return;
      if (def.gemCost === 0 || unlockedAuras.includes(auraId)) {
        setHeroAura(auraId);
        return;
      }
      if (gems < def.gemCost) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          `Necesitas ${def.gemCost} Gemas Rosadas para desbloquear "${def.name}".`
        );
        return;
      }
      setGems((g) => g - def.gemCost);
      setUnlockedAuras((prev) =>
        prev.includes(auraId) ? prev : [...prev, auraId]
      );
      setHeroAura(auraId);
      soundEngine.playRewardSfx();
      pushChat(
        'Tienda VIP',
        'Botín',
        `¡Desbloqueaste y activaste "${def.name}" por ${def.gemCost} Gemas Rosadas!`
      );
    },
    [gems, isVipActive, pushChat, unlockedAuras]
  );

  const handleSelectAura = useCallback(
    (auraId: TrainerAuraId) => {
      const def = AURA_CATALOG.find((a) => a.id === auraId);
      if (!def) return;
      const isOwned = def.gemCost === 0 || unlockedAuras.includes(auraId);
      if (!isOwned) {
        pushChat(
          'Vestuario',
          'Sistema',
          `Desbloquea "${def.name}" en Estilista y Sastre (o con Gemas Rosadas en Tienda VIP).`
        );
        return;
      }
      setHeroAura(auraId);
      pushChat('Vestuario', 'Sistema', `Aura activa: ${def.name}.`);
    },
    [pushChat, unlockedAuras]
  );

  const handleUnlockHeroBanner = useCallback(
    (bannerId: HeroBannerId) => {
      const def = HUD_BANNER_CATALOG.find((b) => b.id === bannerId);
      if (!def) return;
      if (def.vipOnly && !isVipActive) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          'Necesitas activar una Membresía VIP para comprar banners animados.'
        );
        return;
      }
      if (def.gemCost === 0 || unlockedBanners.includes(bannerId)) {
        setHeroBanner(bannerId);
        return;
      }
      if (gems < def.gemCost) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          `Necesitas ${def.gemCost} Gemas Rosadas para desbloquear "${def.name}".`
        );
        return;
      }
      setGems((g) => g - def.gemCost);
      setUnlockedBanners((prev) =>
        prev.includes(bannerId) ? prev : [...prev, bannerId]
      );
      setHeroBanner(bannerId);
      soundEngine.playRewardSfx();
      pushChat(
        'Tienda VIP',
        'Botín',
        `¡Desbloqueaste y equipaste el banner "${def.name}" por ${def.gemCost} Gemas Rosadas!`
      );
    },
    [gems, isVipActive, pushChat, unlockedBanners]
  );

  const handleSelectHeroBanner = useCallback(
    (bannerId: HeroBannerId) => {
      const def = HUD_BANNER_CATALOG.find((b) => b.id === bannerId);
      if (!def) return;
      const isOwned = def.gemCost === 0 || unlockedBanners.includes(bannerId);
      if (!isOwned) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          `Desbloquea primero el banner "${def.name}" por ${def.gemCost} Gemas Rosadas.`
        );
        return;
      }
      setHeroBanner(bannerId);
      pushChat(
        'Vestuario',
        'Sistema',
        `Banner animado del HUD actualizado a "${def.name}".`
      );
    },
    [pushChat, unlockedBanners]
  );

  const handleEquipMount = useCallback(
    (mountId: MountId) => {
      if (mountId !== 'none' && !unlockedMounts.includes(mountId)) {
        const msg =
          mountId === 'christmas_horse'
            ? 'Adquiere el Caballo Navideño Real en la Tienda VIP (25 Gemas Rosadas).'
            : 'Completa las 3 fases del Evento de Santa para desbloquear el Auto Deportivo Descapotable.';
        pushChat('Monturas', 'Sistema', msg);
        return;
      }
      setEquippedMount(mountId);
      if (mountId === 'holiday_convertible') {
        soundEngine.playRewardSfx();
        pushChat(
          'Monturas',
          'Sistema',
          '¡Auto Deportivo Descapotable equipado! (+28% velocidad de movimiento sin interferir con tu Pokémon).'
        );
      } else if (mountId === 'christmas_horse') {
        soundEngine.playRewardSfx();
        pushChat(
          'Monturas',
          'Sistema',
          '¡Caballo Navideño Real equipado! (+28% velocidad de movimiento con rastro navideño).'
        );
      } else {
        pushChat('Monturas', 'Sistema', 'Montura guardada en tu garaje.');
      }
    },
    [pushChat, unlockedMounts]
  );

  const handleBuyVipBoxBag = useCallback(
    (bagId: BoxBagId) => {
      const def = BOX_BACKPACK_CATALOG.find((b) => b.id === bagId);
      if (!def) return;
      if (unlockedBoxBags.includes(bagId)) {
        pushChat('Tienda VIP', 'Sistema', `Ya tienes equipada la ${def.name}.`);
        return;
      }
      if (gems < def.gemCost) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          `Necesitas ${def.gemCost} Gemas Rosadas para comprar ${def.name}.`
        );
        return;
      }
      setGems((g) => g - def.gemCost);
      setUnlockedBoxBags((prev) => (prev.includes(bagId) ? prev : [...prev, bagId]));
      soundEngine.playRewardSfx();
      pushChat(
        'Tienda VIP',
        'Botín',
        `¡Compraste ${def.name} (+${def.extraSlots} espacios en Caja PC) por ${def.gemCost} Gemas Rosadas!`
      );
    },
    [gems, pushChat, unlockedBoxBags]
  );

  const handleBuyVipMount = useCallback(
    (mountId: MountId) => {
      if (mountId !== 'christmas_horse') return;
      if (unlockedMounts.includes('christmas_horse')) {
        setEquippedMount('christmas_horse');
        return;
      }
      if (gems < CHRISTMAS_HORSE_GEM_COST) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          `Necesitas ${CHRISTMAS_HORSE_GEM_COST} Gemas Rosadas para desbloquear el Caballo Navideño Real.`
        );
        return;
      }
      setGems((g) => g - CHRISTMAS_HORSE_GEM_COST);
      setUnlockedMounts((prev) =>
        prev.includes('christmas_horse') ? prev : [...prev, 'christmas_horse']
      );
      setEquippedMount('christmas_horse');
      soundEngine.playRewardSfx();
      pushChat(
        'Tienda VIP',
        'Botín',
        `¡Desbloqueaste y montaste el Caballo Navideño Real por ${CHRISTMAS_HORSE_GEM_COST} Gemas Rosadas!`
      );
    },
    [gems, pushChat, unlockedMounts]
  );

  const handleSelectMountColor = useCallback(
    (color: CarColorId) => {
      const def = CAR_MOUNT_COLORS.find((c) => c.id === color);
      if (!def) return;
      setMountColor(color);
      pushChat(
        'Monturas',
        'Sistema',
        `Pintura del deportivo cambiada a ${def.name}.`
      );
    },
    [pushChat]
  );

  const handleClaimSantaPhase = useCallback(
    (phaseNum: 1 | 2 | 3) => {
      const def = SANTA_EVENT_PHASES.find((p) => p.phase === phaseNum);
      if (!def) return;
      const cur = santaEventRef.current;
      if (cur.claimedPhases.includes(phaseNum)) return;
      if (phaseNum > 1 && !cur.claimedPhases.includes(phaseNum - 1)) {
        pushChat(
          'Santa Claus',
          'Sistema',
          `Primero debes completar y reclamar la Fase ${phaseNum - 1} del Evento de Santa.`
        );
        return;
      }
      const haveCount = cur.candies[def.candyId] ?? 0;
      if (haveCount < def.requiredCount) {
        const candyDef = SANTA_CANDY_DEFS[def.candyId];
        pushChat(
          'Santa Claus',
          'Sistema',
          `Aún te faltan ${def.requiredCount - haveCount}× ${candyDef.name} (Pokémon ${def.targetElement}).`
        );
        return;
      }

      const nextSanta: SantaEventProgressState = {
        ...cur,
        claimedPhases: [...cur.claimedPhases, phaseNum].sort((a, b) => a - b),
        completedAt: phaseNum === 3 ? Date.now() : cur.completedAt,
      };
      santaEventRef.current = nextSanta;
      setSantaEvent(nextSanta);

      setGold((prev) => prev + def.rewards.gold);
      setGems((prev) => prev + def.rewards.gems);
      setInventory((prev) => ({
        ...prev,
        balls: {
          ...prev.balls,
          poke: (prev.balls.poke ?? 0) + (def.rewards.balls.poke ?? 0),
          great: (prev.balls.great ?? 0) + (def.rewards.balls.great ?? 0),
          ultra: (prev.balls.ultra ?? 0) + (def.rewards.balls.ultra ?? 0),
          premier: (prev.balls.premier ?? 0) + (def.rewards.balls.premier ?? 0),
          master: (prev.balls.master ?? 0) + (def.rewards.balls.master ?? 0),
        },
        heldItems: {
          ...prev.heldItems,
          [def.rewards.heldItemId]:
            (prev.heldItems[def.rewards.heldItemId] ?? 0) + 1,
        },
        boosts: {
          ...(prev.boosts ?? createDefaultBoosts()),
          [def.rewards.boostId]:
            ((prev.boosts?.[def.rewards.boostId] ?? 0) + 1),
        },
      }));

      if (def.rewards.unlocksBannerId) {
        const bannerId = def.rewards.unlocksBannerId;
        setUnlockedBanners((prev) =>
          prev.includes(bannerId) ? prev : [...prev, bannerId]
        );
        setHeroBanner(bannerId);
      }

      if (def.rewards.unlocksCarMount) {
        setUnlockedMounts((prev) =>
          prev.includes('holiday_convertible')
            ? prev
            : [...prev, 'holiday_convertible']
        );
        setEquippedMount('holiday_convertible');
      }

      soundEngine.playRewardSfx();
      const heldName = HELD_ITEMS_CATALOG[def.rewards.heldItemId]?.name ?? def.rewards.heldItemId;
      const boostName = BOOST_CATALOG[def.rewards.boostId]?.name ?? def.rewards.boostId;
      const unlockedBannerName = def.rewards.unlocksBannerId
        ? HUD_BANNER_CATALOG.find((b) => b.id === def.rewards.unlocksBannerId)?.name ??
          def.rewards.unlocksBannerId
        : null;
      pushChat(
        'Santa Claus',
        'Botín',
        `¡Fase ${phaseNum} de Santa completada! +${def.rewards.gold.toLocaleString('es-ES')} Oro, +${def.rewards.gems} Gemas Rosadas, +1 ${heldName}, +1 ${boostName}${unlockedBannerName ? `, + Banner Navideño "${unlockedBannerName}"` : ''}${def.rewards.unlocksCarMount ? ' y ¡Gran Premio Desbloqueado: Auto Deportivo Descapotable Navideño!' : '.'}`
      );
    },
    [pushChat]
  );

  const handleJoinProfession = useCallback(
    (profId: ProfessionId) => {
      if (playerLevel < PROFESSION_MIN_TRAINER_LEVEL) {
        pushChat(
          'Gremio de Profesiones',
          'Sistema',
          `Necesitas Entrenador Nivel ${PROFESSION_MIN_TRAINER_LEVEL} para ingresar a una profesión.`
        );
        return;
      }
      if (activeProfession !== null) {
        pushChat(
          'Gremio de Profesiones',
          'Sistema',
          `Ya tienes una profesión activa (${PROFESSION_META[activeProfession].name}). Máximo 1 por jugador; sal primero si deseas cambiar.`
        );
        return;
      }
      setActiveProfession(profId);
      soundEngine.playRewardSfx();
      pushChat(
        'Gremio de Profesiones',
        'Botín',
        `¡Profesión aceptada! Ahora perteneces a ${PROFESSION_META[profId].name}.`
      );
    },
    [activeProfession, playerLevel, pushChat]
  );

  const handleLeaveProfession = useCallback(() => {
    if (!activeProfession) return;
    const prevName = PROFESSION_META[activeProfession].name;
    setActiveProfession(null);
    pushChat(
      'Gremio de Profesiones',
      'Sistema',
      `Has salido de ${prevName}. Tu cupo de profesión (1/1) ha quedado libre para elegir otra.`
    );
  }, [activeProfession, pushChat]);

  const completeProfessionCraftJob = useCallback(
    (job: ProfessionCraftJob) => {
      if (job.category === 'held') {
        const hId = job.rewardId as HeldItemId;
        setInventory((inv) => ({
          ...inv,
          heldItems: {
            ...inv.heldItems,
            [hId]: (inv.heldItems[hId] ?? 0) + 1,
          },
        }));
      } else if (job.category === 'outfit') {
        const oId = job.rewardId as TrainerOutfitId;
        setUnlockedOutfits((prev) => (prev.includes(oId) ? prev : [...prev, oId]));
        setHeroOutfit(oId);
      } else if (job.category === 'aura') {
        const aId = job.rewardId as TrainerAuraId;
        setUnlockedAuras((prev) => (prev.includes(aId) ? prev : [...prev, aId]));
        setHeroAura(aId);
      } else if (job.category === 'banner') {
        const bId = job.rewardId as HeroBannerId;
        setUnlockedBanners((prev) => (prev.includes(bId) ? prev : [...prev, bId]));
        setHeroBanner(bId);
      }

      setProfessionCraftJob((curr) =>
        curr && curr.missionId === job.missionId && curr.startedAt === job.startedAt
          ? null
          : curr
      );
      soundEngine.playRewardSfx();
      const profLabel = PROFESSION_META[job.profession]?.name ?? 'Gremio de Profesiones';
      pushChat(
        profLabel,
        'Botín',
        `¡Fabricación completada! Obtuviste "${job.title}".`
      );
    },
    [pushChat]
  );

  useEffect(() => {
    if (!professionCraftJob) return;
    if (Date.now() >= professionCraftJob.completesAt) {
      completeProfessionCraftJob(professionCraftJob);
      return;
    }
    const timer = window.setInterval(() => {
      if (Date.now() >= professionCraftJob.completesAt) {
        completeProfessionCraftJob(professionCraftJob);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [professionCraftJob, completeProfessionCraftJob]);

  const handleCollectProfessionCraft = useCallback(() => {
    if (!professionCraftJob) return;
    if (Date.now() < professionCraftJob.completesAt) return;
    completeProfessionCraftJob(professionCraftJob);
  }, [professionCraftJob, completeProfessionCraftJob]);

  const handleClaimProfessionMission = useCallback(
    (missionId: string, batchCount = 1) => {
      const mission = PROFESSION_MISSIONS.find((m) => m.id === missionId);
      if (!mission) return;

      if (playerLevel < PROFESSION_MIN_TRAINER_LEVEL) {
        pushChat(
          'Gremio de Profesiones',
          'Sistema',
          `Necesitas Nivel ${PROFESSION_MIN_TRAINER_LEVEL} de Entrenador para usar el Gremio de Profesiones.`
        );
        return;
      }

      if (activeProfession !== mission.profession) {
        pushChat(
          'Gremio de Profesiones',
          'Sistema',
          activeProfession === null
            ? `Debes aceptar la profesión ${PROFESSION_META[mission.profession].name} antes de fabricar o reclamar.`
            : `Esta creación es exclusiva de ${PROFESSION_META[mission.profession].name}.`
        );
        return;
      }

      const isInstantScientistBall =
        mission.profession === 'scientist' && mission.category === 'ball';

      if (!isInstantScientistBall && professionCraftJob !== null) {
        pushChat(
          PROFESSION_META[mission.profession].name,
          'Sistema',
          `Ya tienes una fabricación en curso ("${professionCraftJob.title}"). Espera a que finalice antes de iniciar otra.`
        );
        return;
      }

      const qtyMultiplier =
        mission.category === 'ball' && mission.repeatable
          ? Math.max(1, Math.min(25, Math.floor(batchCount)))
          : 1;

      if (!mission.repeatable) {
        const alreadyOwned =
          (mission.category === 'outfit' &&
            unlockedOutfits.includes(mission.rewardId as TrainerOutfitId)) ||
          (mission.category === 'aura' &&
            unlockedAuras.includes(mission.rewardId as TrainerAuraId)) ||
          (mission.category === 'banner' &&
            unlockedBanners.includes(mission.rewardId as HeroBannerId));
        if (alreadyOwned) return;
      }

      if (mission.minDefeats && missionsState.totalDefeats < mission.minDefeats) {
        pushChat(
          'Profesiones',
          'Sistema',
          `Necesitas ${mission.minDefeats} derrotas en Hunt para completar "${mission.title}".`
        );
        return;
      }

      const matMap: Record<string, number> = {};
      for (const m of inventory.materials ?? []) {
        matMap[m.id] = (matMap[m.id] ?? 0) + (m.count ?? 0);
      }

      const hasAllReqs = mission.requirements.every((req) => {
        const needed = req.count * qtyMultiplier;
        if (req.kind === 'material') return (matMap[req.id] ?? 0) >= needed;
        if (req.kind === 'essence') {
          return (inventory.essences[req.id as ElementType] ?? 0) >= needed;
        }
        if (req.kind === 'stone') {
          return ((inventory.stones as Record<string, number>)[req.id] ?? 0) >= needed;
        }
        return false;
      });

      if (!hasAllReqs) {
        pushChat(
          'Profesiones',
          'Sistema',
          `Te faltan materiales de caza para completar "${mission.title}"${qtyMultiplier > 1 ? ` (×${qtyMultiplier})` : ''}.`
        );
        return;
      }

      setInventory((inv) => {
        const nextMatCounts: Record<string, InventoryState['materials'][number]> = {};
        for (const m of inv.materials ?? []) {
          if (!m?.id) continue;
          const prev = nextMatCounts[m.id];
          if (prev) prev.count += m.count;
          else nextMatCounts[m.id] = { ...m };
        }
        const nextEssences = { ...inv.essences };
        const nextStones = { ...inv.stones };

        for (const req of mission.requirements) {
          const needed = req.count * qtyMultiplier;
          if (req.kind === 'material' && nextMatCounts[req.id]) {
            nextMatCounts[req.id].count = Math.max(0, nextMatCounts[req.id].count - needed);
          } else if (req.kind === 'essence') {
            const el = req.id as ElementType;
            nextEssences[el] = Math.max(0, (nextEssences[el] ?? 0) - needed);
          } else if (req.kind === 'stone') {
            const st = req.id as keyof InventoryState['stones'];
            nextStones[st] = Math.max(0, (nextStones[st] ?? 0) - needed);
          }
        }

        const nextBalls = { ...inv.balls };
        if (isInstantScientistBall) {
          const ballKey = mission.rewardId as BallKind;
          const qty = Math.max(1, (mission.rewardCount ?? 1) * qtyMultiplier);
          nextBalls[ballKey] = (nextBalls[ballKey] ?? 0) + qty;
        }

        return {
          ...inv,
          materials: Object.values(nextMatCounts).filter((m) => m.count > 0),
          essences: nextEssences,
          stones: nextStones,
          balls: nextBalls,
        };
      });

      const profLabel = PROFESSION_META[mission.profession].name;

      if (isInstantScientistBall) {
        soundEngine.playRewardSfx();
        const totalBallsCreated = (mission.rewardCount ?? 1) * qtyMultiplier;
        const ballLabel = BALL_CONFIG[mission.rewardId as BallKind]?.label ?? 'Poké Ball';
        pushChat(
          profLabel,
          'Botín',
          `¡Síntesis completada! Creaste ${totalBallsCreated}× ${ballLabel}.`
        );
        return;
      }

      const now = Date.now();
      const job: ProfessionCraftJob = {
        missionId: mission.id,
        profession: mission.profession,
        category: mission.category,
        rewardId: mission.rewardId,
        title: mission.title,
        startedAt: now,
        completesAt: now + PROFESSION_CRAFT_DURATION_MS,
      };
      setProfessionCraftJob(job);
      pushChat(
        profLabel,
        'Sistema',
        `⏳ Fabricación iniciada: "${mission.title}" estará listo en 5m 00s.`
      );
    },
    [
      activeProfession,
      inventory.essences,
      inventory.materials,
      inventory.stones,
      missionsState.totalDefeats,
      playerLevel,
      professionCraftJob,
      pushChat,
      unlockedAuras,
      unlockedBanners,
      unlockedOutfits,
    ]
  );

  const handleAdminSendGiftMail = useCallback(
    async (payload: {
      recipient: string;
      gold: number;
      gems: number;
      message: string;
    }): Promise<{ ok: boolean; note: string }> => {
      const activeActor = (currentAccount?.username ?? playerName).trim().toLowerCase();
      const activeEmail = (currentAccount?.email ?? '').trim().toLowerCase();
      if (activeActor !== 'dmencia24' && activeEmail !== 'sorprehero2027@gmail.com') {
        return { ok: false, note: 'Solo el administrador dmencia24 puede enviar regalos.' };
      }
      const targetClean = payload.recipient.trim().slice(0, 128);
      if (!targetClean) {
        return { ok: false, note: 'Ingresa el nombre o ID del entrenador destinatario.' };
      }
      const safeGold = Math.max(0, Math.floor(Number(payload.gold) || 0));
      const safeGems = Math.max(0, Math.floor(Number(payload.gems) || 0));
      if (safeGold <= 0 && safeGems <= 0) {
        return { ok: false, note: 'Indica al menos 1 moneda de Oro o 1 Diamante Rosa.' };
      }
      const cleanBody =
        payload.message.trim().slice(0, 220) ||
        '¡Has recibido un regalo especial de dmencia24! Reclama tus recompensas en este correo.';

      const targetLower = targetClean.toLowerCase();
      const activeAdminUid = cloudUidRef.current ?? auth.currentUser?.uid ?? null;

      if (activeAdminUid) {
        let directory = cloudGiftTrainers;
        let matchedCloud = directory.find(
          (t) =>
            t.uid === targetClean ||
            t.playerName.trim().toLowerCase() === targetLower
        );
        if (!matchedCloud) {
          try {
            directory = await fetchCloudTrainersForGift(100);
            setCloudGiftTrainers(directory);
            matchedCloud = directory.find(
              (t) =>
                t.uid === targetClean ||
                t.playerName.trim().toLowerCase() === targetLower
            );
          } catch {
            // handled below if still unresolved
          }
        }

        const directUidCandidate =
          !matchedCloud &&
          targetClean.length >= 20 &&
          /^[a-zA-Z0-9_-]+$/.test(targetClean)
            ? targetClean
            : null;

        if (matchedCloud || directUidCandidate) {
          const recipientUid = matchedCloud?.uid ?? directUidCandidate!;
          const recipientLabel = matchedCloud?.playerName ?? targetClean.slice(0, 24);
          try {
            await sendCloudAdminGift({
              senderUid: activeAdminUid,
              senderName: 'dmencia24 · Admin',
              recipientUid,
              recipientName: recipientLabel,
              title: 'Regalo Oficial de Administración',
              body: cleanBody,
              gold: safeGold,
              gems: safeGems,
            });
            soundEngine.playRewardSfx();
            pushChat(
              'Admin',
              'Botín',
              `Regalo enviado en la nube a "${recipientLabel}" (${safeGems} Gemas Rosas, ${safeGold.toLocaleString('es-ES')} Oro).`
            );
            return {
              ok: true,
              note: `¡Regalo enviado en la nube a "${recipientLabel}"! Le llegará a su Buzón al instante si está conectado o apenas entre al juego.`,
            };
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            return {
              ok: false,
              note: msg.includes('No se encontró la cuenta en la nube')
                ? msg
                : 'No se pudo entregar el regalo en la nube. Verifica que entraste con la cuenta Google administradora.',
            };
          }
        }

        const matchedLocalOnly = accounts.find(
          (a) => a.username.toLowerCase() === targetLower
        );
        if (!matchedLocalOnly) {
          return {
            ok: false,
            note: `No se encontró "${targetClean}" en la nube. Pídele a tu compañero que entre usando "Continuar con Google" para que aparezca en la lista.`,
          };
        }
      }

      const giftMail: MailMessage = {
        id: `mail-admin-gift-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: 'Regalo Oficial de Administración',
        sender: 'dmencia24 · Admin',
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        body: cleanBody,
        read: false,
        kind: 'reward',
        rewardClaimed: false,
        reward: {
          ...(safeGold > 0 ? { gold: safeGold } : {}),
          ...(safeGems > 0 ? { gems: safeGems } : {}),
        },
      };

      const matchedAccount = accounts.find(
        (a) => a.username.toLowerCase() === targetLower
      );
      const resolvedKey = matchedAccount ? matchedAccount.username : targetClean;
      const isSelfTarget =
        (currentAccount?.username?.toLowerCase() ?? '') === targetLower ||
        playerName.trim().toLowerCase() === targetLower;

      if (isSelfTarget) {
        setMailbox((prev) => [...prev, giftMail]);
        soundEngine.playRewardSfx();
        pushChat(
          'Buzón',
          'Botín',
          `Regalo enviado a ${resolvedKey}: ${safeGems > 0 ? `${safeGems} Gemas Rosas ` : ''}${safeGold > 0 ? `${safeGold.toLocaleString('es-ES')} Oro` : ''}.`
        );
        return {
          ok: true,
          note: `Regalo entregado al instante en tu Buzón (${resolvedKey}).`,
        };
      }

      if (!activeAdminUid && !matchedAccount) {
        return {
          ok: false,
          note: 'Para enviar regalos a otros jugadores en línea debes iniciar sesión con Google (sorprehero2027@gmail.com).',
        };
      }

      const saveKey = getAccountSaveKey(resolvedKey, 'official_beta');
      let deliveredToExistingSave = false;
      try {
        const rawSave = localStorage.getItem(saveKey);
        if (rawSave) {
          const parsedSave = JSON.parse(rawSave) as Partial<SavedGameState>;
          const prevBox = Array.isArray(parsedSave.mailbox) ? parsedSave.mailbox : [];
          parsedSave.mailbox = [...prevBox, giftMail];
          localStorage.setItem(saveKey, JSON.stringify(parsedSave));
          deliveredToExistingSave = true;
        }
      } catch {
        // fallback to pending gift queue
      }

      if (!deliveredToExistingSave) {
        enqueuePendingGiftMail(resolvedKey, giftMail);
      }

      soundEngine.playRewardSfx();
      pushChat(
        'Admin',
        'Botín',
        `Regalo local enviado a "${resolvedKey}" (${safeGems} Gemas Rosas, ${safeGold.toLocaleString('es-ES')} Oro).`
      );
      return {
        ok: true,
        note: deliveredToExistingSave
          ? `Regalo acreditado en cuenta local "${resolvedKey}" (solo este navegador).`
          : `Regalo en cola local para "${resolvedKey}" (solo este navegador).`,
      };
    },
    [accounts, cloudGiftTrainers, currentAccount, playerName, pushChat]
  );

  const handleAdminStartWorldBoss = useCallback(
    (options?: { includeNpcs?: boolean; enterZone?: boolean }) => {
      const activeActor = (currentAccount?.username ?? playerName).trim().toLowerCase();
      const activeEmail = (currentAccount?.email ?? '').trim().toLowerCase();
      if (activeActor !== 'dmencia24' && activeEmail !== 'sorprehero2027@gmail.com') return;

      const includeNpcs = options?.includeNpcs ?? true;
      const now = Date.now();
      const rotIdx = worldBossCycleMetaRef.current.rotationIndex % WORLD_BOSS_ROTATION_SLUGS.length;
      const bossSlug = WORLD_BOSS_ROTATION_SLUGS[rotIdx] ?? 'mewtwo';
      const bossName = POKEMON_BY_SLUG[bossSlug]?.name ?? 'Mewtwo';
      const manualCycleKey = `manual-${now.toString(36)}`;

      if (worldBossReturnTimerRef.current !== null) {
        window.clearTimeout(worldBossReturnTimerRef.current);
        worldBossReturnTimerRef.current = null;
      }

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(
            JSON.stringify({
              type: 'world_boss:admin_start',
              payload: { actor: activeActor, includeNpcs },
            })
          );
        } catch {
          // ignore send errors
        }
        const optimisticState: WorldBossEventState = {
          ...worldBossStateRef.current,
          cycleKey: manualCycleKey,
          status: 'active',
          scheduledStartAt: now,
          includeNpcs,
          bossHp: worldBossStateRef.current.bossMaxHp ?? 440_000,
          bossMaxHp: worldBossStateRef.current.bossMaxHp ?? 440_000,
          bossLevel: worldBossStateRef.current.bossLevel ?? 250,
          isAuthoritative: true,
          leaderboard: [],
        };
        worldBossStateRef.current = optimisticState;
        setWorldBossState(optimisticState);
        soundEngine.playRewardSfx();
        if (options?.enterZone) {
          handleSelectZone('world_boss_arena');
        }
        return;
      }

      const nextState: WorldBossEventState = {
        cycleKey: manualCycleKey,
        bossSlug,
        bossName,
        status: 'active',
        scheduledStartAt: now,
        rotationIndex: rotIdx,
        includeNpcs,
        leaderboard: [],
      };
      worldBossStateRef.current = nextState;
      setWorldBossState(nextState);

      soundEngine.playRewardSfx();
      pushWildBanner({
        slug: bossSlug,
        name: bossName,
        kind: 'spawn',
        isShiny: true,
        message: `¡EVENTO BOSS INICIADO POR ADMIN! ${bossName} Legendario Shiny (${includeNpcs ? 'con NPCs' : 'en solitario'}) activo 15 min.`,
      });
      pushChat(
        'Evento Boss',
        'Botín',
        `¡[Admin] ${bossName} Legendario Shiny activado (${includeNpcs ? 'Con NPCs' : 'Sin NPCs / Solo'})! Entra desde la tarjeta debajo de Info. De Hunt.`
      );

      if (options?.enterZone) {
        handleSelectZone('world_boss_arena');
        return;
      }

      if (currentZoneRef.current.id === 'world_boss_arena') {
        const freshBoss = createWorldBossMonster(bossSlug, playerLevel);
        setWildMonsters([freshBoss]);
        setTargetMonsterId(freshBoss.uid);
        setWorldBossRaiders(
          includeNpcs ? createWorldBossRaiders({ x: 900, y: 540 }, playerLevel) : []
        );
        worldBossLastKnownHpRef.current = {
          hp: freshBoss.hp,
          maxHp: freshBoss.maxHp,
          level: freshBoss.level,
        };
      }
    },
    [currentAccount, handleSelectZone, playerLevel, playerName, pushChat, pushWildBanner]
  );

  const handleBuyVipHeldItem = useCallback(
    (itemId: HeldItemId, qty = 1) => {
      if (!isVipActive) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          'Necesitas una Membresía VIP activa para comprar Equipamiento Pokémon.'
        );
        return;
      }
      const def = HELD_ITEMS_CATALOG[itemId];
      if (!def) return;
      const safeQty = Math.max(1, Math.min(20, Math.floor(qty)));
      const totalCost = def.gemCost * safeQty;
      if (gems < totalCost) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          `Necesitas ${totalCost} Gemas Rosadas para comprar ${safeQty}× ${def.name}.`
        );
        return;
      }
      setGems((g) => g - totalCost);
      setInventory((inv) => ({
        ...inv,
        heldItems: {
          ...inv.heldItems,
          [itemId]: (inv.heldItems[itemId] ?? 0) + safeQty,
        },
      }));
      soundEngine.playRewardSfx();
      pushChat(
        'Tienda VIP',
        'Botín',
        `Compraste ${safeQty}× ${def.name} por ${totalCost} Gemas Rosadas.`
      );
    },
    [gems, isVipActive, pushChat]
  );

  const handleBuyVipBoost = useCallback(
    (boostId: BoostItemId, qty = 1) => {
      if (!isVipActive) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          'Necesitas una Membresía VIP activa para comprar Potenciadores.'
        );
        return;
      }
      const def = BOOST_CATALOG[boostId];
      if (!def) return;
      const safeQty = Math.max(1, Math.min(20, Math.floor(qty)));
      const totalCost = def.gemCost * safeQty;
      if (gems < totalCost) {
        pushChat(
          'Tienda VIP',
          'Sistema',
          `Necesitas ${totalCost} Gemas Rosadas para comprar ${safeQty}× ${def.name}.`
        );
        return;
      }
      setGems((g) => g - totalCost);
      setInventory((inv) => ({
        ...inv,
        boosts: {
          ...createDefaultBoosts(),
          ...(inv.boosts ?? {}),
          [boostId]: (inv.boosts?.[boostId] ?? 0) + safeQty,
        },
      }));
      soundEngine.playRewardSfx();
      pushChat(
        'Tienda VIP',
        'Botín',
        `Compraste ${safeQty}× ${def.name} por ${totalCost} Gemas Rosadas (guardado en Mochila → Potenciadores).`
      );
    },
    [gems, isVipActive, pushChat]
  );

  const handleBuyVipTier = useCallback(
    (tierId: VipTierId, durationDays: VipDurationDays = 30) => {
      const tier = VIP_TIERS_CATALOG.find((t) => t.id === tierId);
      if (!tier) return;
      const durationOpt =
        tier.durationOptions.find((d) => d.days === durationDays) ?? tier.durationOptions[1];
      const tierOrder: Record<VipTierId, number> = { bronze: 1, gold: 2, diamond: 3 };
      const now = Date.now();
      const currentlyValid = Boolean(vipState.activeTier && vipState.expiresAt > now);
      const currentRank =
        currentlyValid && vipState.activeTier ? tierOrder[vipState.activeTier] : 0;

      if (tierOrder[tierId] < currentRank) {
        pushChat(
          'VIP',
          'Sistema',
          'Ya tienes un rango VIP superior activo.'
        );
        return;
      }
      if (gems < durationOpt.gemCost) {
        pushChat(
          'VIP',
          'Sistema',
          `Necesitas ${durationOpt.gemCost} Gemas Rosadas para activar ${tier.name} (${durationOpt.label}).`
        );
        return;
      }

      const isRenewal = currentlyValid && vipState.activeTier === tierId;
      const nextExpiresAt =
        (currentlyValid ? Math.max(now, vipState.expiresAt) : now) +
        durationOpt.days * 86_400_000;

      setGems((g) => g - durationOpt.gemCost);
      setVipState((prev) => ({
        ...prev,
        activeTier: tierId,
        purchasedAt: isRenewal ? prev.purchasedAt || now : now,
        expiresAt: nextExpiresAt,
        durationDays: durationOpt.days,
      }));

      let bonusGold = 0;
      let bonusGems = 0;
      for (const rw of tier.rewards) {
        if (rw.kind === 'gold') bonusGold += rw.amount;
        else if (rw.kind === 'gems') bonusGems += rw.amount;
      }
      if (bonusGold > 0) setGold((g) => g + bonusGold);
      if (bonusGems > 0) setGems((g) => g + bonusGems);

      setInventory((inv) => {
        const nextBalls = { ...inv.balls };
        const nextStones = { ...inv.stones };
        const nextBerries = { ...inv.berries };
        const nextHeld = { ...inv.heldItems };
        const nextTms = { ...inv.tms };
        const nextBoosts = { ...createDefaultBoosts(), ...(inv.boosts ?? {}) };
        let nextPotions = inv.potions;
        let nextKeys = inv.masterKeys;

        for (const rw of tier.rewards) {
          if (rw.kind === 'ball') nextBalls[rw.ball] = (nextBalls[rw.ball] ?? 0) + rw.amount;
          else if (rw.kind === 'potion') nextPotions += rw.amount;
          else if (rw.kind === 'stone') nextStones[rw.stoneId] = (nextStones[rw.stoneId] ?? 0) + rw.amount;
          else if (rw.kind === 'berry') nextBerries[rw.berryId] = (nextBerries[rw.berryId] ?? 0) + rw.amount;
          else if (rw.kind === 'held') nextHeld[rw.heldId] = (nextHeld[rw.heldId] ?? 0) + rw.amount;
          else if (rw.kind === 'tm') nextTms[rw.tmId] = (nextTms[rw.tmId] ?? 0) + rw.amount;
          else if (rw.kind === 'boost') nextBoosts[rw.boostId] = (nextBoosts[rw.boostId] ?? 0) + rw.amount;
          else if (rw.kind === 'master_key') nextKeys += rw.amount;
        }

        return {
          ...inv,
          balls: nextBalls,
          potions: nextPotions,
          masterKeys: nextKeys,
          stones: nextStones,
          berries: nextBerries,
          heldItems: nextHeld,
          tms: nextTms,
          boosts: nextBoosts,
        };
      });

      soundEngine.playLevelUpSfx();
      pushChat(
        playerName,
        'Botín',
        isRenewal
          ? `¡Extendió ${tier.name} por +${durationOpt.label}! Tienda VIP e Insignia VIP renovadas.`
          : `¡Activó ${tier.name} (${durationOpt.label})! Tienda VIP habilitada + paquete completo e Insignia VIP.`
      );
    },
    [gems, playerName, pushChat, vipState.activeTier, vipState.expiresAt]
  );

  const handleSharePokemonToChat = useCallback(
    (creature: CreatureInstance) => {
      const sp = POKEMON_BY_SLUG[creature.speciesSlug] ?? POKEMON_BY_SLUG.scyther;
      const stats = computeEquippedCreatureStats(creature, sp);
      const powerTotal =
        stats.ps + stats.atk + stats.def + stats.spAtk + stats.spDef + stats.vel;
      const linkedPokemon: ChatLinkedPokemon = {
        uid: creature.uid,
        speciesSlug: creature.speciesSlug,
        nickname: creature.nickname,
        level: creature.level,
        rarity: creature.rarity,
        rarityBonusPct: creature.rarityBonusPct,
        isShiny: creature.isShiny,
        hasRainbowGlow: creature.hasRainbowGlow,
        caughtBall: creature.caughtBall,
        trait: creature.trait,
        role: creature.role,
        stars: creature.stars,
        geneticsPct: creature.geneticsPct,
        nature: creature.nature,
        ivs: { ...creature.ivs },
        stats,
        equippedItems: [...creature.equippedItems],
        equippedTms: [...creature.equippedTms],
        berry: creature.berry ?? null,
        essenceBonusPct: creature.essenceBonusPct,
        powerTotal,
      };
      soundEngine.playRewardSfx();
      pushChat(
        playerName,
        'Global',
        `¡Compartió su Pokémon en el chat!`,
        { linkedPokemon }
      );
    },
    [playerName, pushChat]
  );

  const handleClaimVipDaily = useCallback(() => {
    const currentDay = Math.max(1, claimedDays.length);
    if (!activeVipTierDef || vipState.claimedDailyDay >= currentDay) return;
    const dr = activeVipTierDef.dailyReward;
    setVipState((prev) => ({ ...prev, claimedDailyDay: currentDay }));
    setGold((g) => g + dr.gold);
    setInventory((inv) => {
      const nextBoosts = { ...createDefaultBoosts(), ...(inv.boosts ?? {}) };
      if (dr.boostId) {
        nextBoosts[dr.boostId] = (nextBoosts[dr.boostId] ?? 0) + 1;
      }
      return {
        ...inv,
        superPotions: (inv.superPotions ?? 0) + dr.superPotions,
        balls: {
          ...inv.balls,
          [dr.balls.kind]: (inv.balls[dr.balls.kind] ?? 0) + dr.balls.amount,
        },
        boosts: nextBoosts,
      };
    });
    soundEngine.playRewardSfx();
    const boostNote = dr.boostId ? ` + 1× ${BOOST_CATALOG[dr.boostId].shortLabel}` : '';
    pushChat(
      'VIP',
      'Botín',
      `Cofre Diario ${activeVipTierDef.name} reclamado: +${dr.gold.toLocaleString('es-ES')} Oro, +${dr.balls.amount} ${BALL_CONFIG[dr.balls.kind].label}, +${dr.superPotions} Súper Poción${boostNote}.`
    );
  }, [activeVipTierDef, claimedDays.length, pushChat, vipState.claimedDailyDay]);

  const handleCompleteCharacterCreation = useCallback(
    ({
      playerName: chosenName,
      gender,
      outfit,
      starterSlug,
    }: {
      playerName: string;
      gender: CharacterGender;
      outfit: TrainerOutfitId;
      starterSlug: StarterSlug;
    }) => {
      // Random non-Shiny starter rarity: NORMAL 45%, RARO 30%, ÉPICO 17%, LEGENDARIO 8%
      const rRoll = Math.random() * 100;
      const rolledRarity: RarityTier =
        rRoll < 45
          ? 'NORMAL'
          : rRoll < 75
            ? 'RARO'
            : rRoll < 92
              ? 'ÉPICO'
              : 'LEGENDARIO';

      const starter = normalizeCreature(
        createCreatureInstance(starterSlug, 5, {
          uid: `starter-${starterSlug}-${Date.now().toString(36)}`,
          rarity: rolledRarity,
          rarityBonusPct: RARITY_CONFIG[rolledRarity].bonusPct,
          isShiny: false,
          hasRainbowGlow: false,
          caughtBall: 'poke',
          inTeam: true,
          locked: true,
          favorite: true,
        })
      );

      setPlayerName(chosenName);
      setHeroGender(gender);
      setHeroOutfit(outfit);
      setHeroAura('none');
      setUnlockedOutfits(Array.from(new Set<TrainerOutfitId>(['classic', outfit])));
      setCurrentZoneId('villa_brisa');
      heroPosRef.current = { x: 720, y: 515 };
      companionPosRef.current = {
        x: 720 - 54,
        y: 525,
        facingLeft: false,
        lungeUntil: 0,
      };
      cameraOffsetRef.current.freePan = false;
      setPlayerLevel(1);
      setPlayerHp(3440);
      setPlayerExpPct(0);
      setGold(2800);
      const isDmenciaFounder =
        (currentAccount?.username ?? chosenName).trim().toLowerCase() === 'dmencia24';
      if (isDmenciaFounder && !dmenciaBonusGranted) {
        setGems((prev) => Math.max(prev, 1000));
        setDmenciaBonusGranted(true);
      } else {
        setGems((prev) => Math.max(prev, 5));
      }
      setClanState({ ...DEFAULT_CLAN_STATE });
      setVipState({ ...DEFAULT_VIP_STATE });
      setCreatures([starter]);
      setActiveCreatureUid(starter.uid);
      setSheetUid(starter.uid);
      setInventory(normalizeInventory({ ...INITIAL_INVENTORY, tms: {} }));
      setActiveBoosts(createEmptyActiveBoosts());
      setDiscoveredSpecies(new Set([starterSlug]));
      setShinyDiscoveredSpecies(new Set());
      setOpenedChests(new Set());
      setWildMonsters([]);
      setTargetMonsterId(null);
      setMailbox(mergeEvolutionMails(createInitialMailbox(), [starter]));
      setWelcomeBetaV2Claimed(false);
      welcomeBetaV2ClaimedRef.current = false;
      setHasCreatedCharacter(true);
      setShowWelcomeBetaModal(true);

      const sp = POKEMON_BY_SLUG[starterSlug];
      pushChat(
        'Profesor Oak',
        'Sistema',
        `¡Bienvenido a Villa Brisa, ${chosenName}! Elegiste a ${sp?.name ?? starterSlug} (${RARITY_CONFIG[rolledRarity].label}). Estás frente al Centro de Curación.`
      );
    },
    [currentAccount?.username, dmenciaBonusGranted, pushChat]
  );

  const handleClaimWelcomeBetaReward = useCallback((): HeldItemId => {
    const rolledItem = rollRandomWelcomeHeldItem();
    if (welcomeBetaV2ClaimedRef.current) {
      return rolledItem;
    }
    welcomeBetaV2ClaimedRef.current = true;
    setWelcomeBetaV2Claimed(true);
    setGems((prev) => prev + 100);
    setInventory((prev) => ({
      ...prev,
      balls: {
        ...prev.balls,
        master: (prev.balls.master ?? 0) + 10,
        premier: (prev.balls.premier ?? 0) + 10,
      },
      heldItems: {
        ...prev.heldItems,
        [rolledItem]: (prev.heldItems[rolledItem] ?? 0) + 1,
      },
    }));
    soundEngine.playRewardSfx();
    pushChat(
      'Bienvenida',
      'Botín',
      `¡Recompensa Beta Oficial V2.0 reclamada! +100 Diamantes Rosas, +10 Master Ball, +10 Premier Ball y +1 ${HELD_ITEMS_CATALOG[rolledItem].name}.`
    );
    return rolledItem;
  }, [pushChat]);

  const handleHealTeam = useCallback(() => {
    setCreatures((prev) =>
      prev.map((c) =>
        c.inTeam ? { ...c, hp: c.maxHp, statusEffect: null, statusUntil: undefined } : c
      )
    );
    setPlayerHp(playerMaxHp);
    sashConsumedTargetsRef.current.clear();
    skillReadyAtRef.current = [0, 0, 0, 0];
    setSkillCooldowns([0, 0, 0, 0]);
    soundEngine.playHealSfx();
    addCombatEffect(heroPosRef.current.x, heroPosRef.current.y, 'HEAL', 950);
    addCombatEffect(
      companionPosRef.current.x,
      companionPosRef.current.y,
      'HEAL',
      950
    );
    addFloatText(
      heroPosRef.current.x,
      heroPosRef.current.y - 48,
      '¡Todos tus Pokémon fueron curados!',
      '#f472b6',
      true
    );
    setHealBanner('¡Todos tus Pokémon fueron curados al 100%!');
    if (healBannerTimerRef.current) {
      window.clearTimeout(healBannerTimerRef.current);
    }
    healBannerTimerRef.current = window.setTimeout(() => {
      setHealBanner(null);
    }, 3400);
    pushChat(
      'Enfermera Joy',
      'Sistema',
      '¡Todos tus Pokémon fueron curados al 100% y se eliminaron todos sus estados!'
    );
  }, [playerMaxHp, addCombatEffect, addFloatText, pushChat]);

  const handleUsePotion = useCallback(() => {
    if (!activeCreature || inventory.potions <= 0) return;
    if (activeCreature.hp >= activeCreature.maxHp) return;
    setInventory((inv) => ({ ...inv, potions: Math.max(0, inv.potions - 1) }));
    const healAmt = Math.max(1, Math.round(activeCreature.maxHp * 0.4));
    setCreatures((prev) =>
      prev.map((c) =>
        c.uid === activeCreature.uid
          ? { ...c, hp: Math.min(c.maxHp, c.hp + healAmt) }
          : c
      )
    );
    addCombatEffect(
      companionPosRef.current.x,
      companionPosRef.current.y,
      'HEAL',
      500
    );
    addFloatText(
      companionPosRef.current.x,
      companionPosRef.current.y - 40,
      `+${healAmt} PS (40%)`,
      '#38bdf8'
    );
    trackMissionEvent((m) => ({
      ...m,
      daily: {
        ...m.daily,
        healsUsed: m.daily.healsUsed + 1,
        tmsOrItemsUsed: m.daily.tmsOrItemsUsed + 1,
      },
    }));
  }, [activeCreature, inventory.potions, addCombatEffect, addFloatText, trackMissionEvent]);

  const handleUseSuperPotion = useCallback(() => {
    const cnt = inventory.superPotions ?? 0;
    if (!activeCreature || cnt <= 0) return;
    if (activeCreature.hp >= activeCreature.maxHp) return;
    setInventory((inv) => ({
      ...inv,
      superPotions: Math.max(0, (inv.superPotions ?? 0) - 1),
    }));
    const healAmt = Math.max(1, Math.round(activeCreature.maxHp * 0.8));
    setCreatures((prev) =>
      prev.map((c) =>
        c.uid === activeCreature.uid
          ? { ...c, hp: Math.min(c.maxHp, c.hp + healAmt) }
          : c
      )
    );
    addCombatEffect(
      companionPosRef.current.x,
      companionPosRef.current.y,
      'HEAL',
      620
    );
    addFloatText(
      companionPosRef.current.x,
      companionPosRef.current.y - 44,
      `+${healAmt} PS (80%)`,
      '#34d399',
      true
    );
    trackMissionEvent((m) => ({
      ...m,
      daily: {
        ...m.daily,
        healsUsed: m.daily.healsUsed + 1,
        tmsOrItemsUsed: m.daily.tmsOrItemsUsed + 1,
      },
    }));
  }, [activeCreature, inventory.superPotions, addCombatEffect, addFloatText, trackMissionEvent]);

  const handleUseStatusHeal = useCallback(
    (kind: StatusHealKind, targetUid?: string) => {
      const uid = targetUid ?? activeCreature?.uid;
      if (!uid) return;
      const targetC = creatures.find((c) => c.uid === uid);
      if (!targetC || !targetC.statusEffect) return;
      const requiredKind: StatusHealKind =
        targetC.statusEffect === 'burn' ? 'burn_heal' : 'antidote';
      if (kind !== requiredKind) {
        pushChat(
          'Mochila',
          'Sistema',
          `${STATUS_HEAL_CATALOG[kind].name} no cura ese estado (${targetC.statusEffect === 'burn' ? 'Quemadura' : 'Envenenamiento'}).`
        );
        return;
      }
      const available = inventory.statusHeals?.[kind] ?? 0;
      if (available <= 0) return;

      setInventory((inv) => ({
        ...inv,
        statusHeals: {
          ...createDefaultStatusHeals(),
          ...(inv.statusHeals ?? {}),
          [kind]: Math.max(0, (inv.statusHeals?.[kind] ?? 0) - 1),
        },
      }));
      setCreatures((prev) =>
        prev.map((c) =>
          c.uid === uid ? { ...c, statusEffect: null, statusUntil: undefined } : c
        )
      );

      addCombatEffect(
        companionPosRef.current.x,
        companionPosRef.current.y,
        'HEAL',
        560
      );
      addFloatText(
        companionPosRef.current.x,
        companionPosRef.current.y - 46,
        kind === 'burn_heal' ? '¡Quemadura curada!' : '¡Veneno curado!',
        '#34d399',
        true
      );
      pushChat(
        'Curación',
        'Sistema',
        `Usaste 1× ${STATUS_HEAL_CATALOG[kind].name} en ${targetC.nickname}.`
      );
      trackMissionEvent((m) => ({
        ...m,
        daily: {
          ...m.daily,
          healsUsed: m.daily.healsUsed + 1,
          tmsOrItemsUsed: m.daily.tmsOrItemsUsed + 1,
        },
      }));
    },
    [activeCreature?.uid, creatures, inventory.statusHeals, addCombatEffect, addFloatText, pushChat, trackMissionEvent]
  );

  const handleReviveCreature = useCallback(
    (uid: string, kind: ReviveKind) => {
      const targetC = creatures.find((c) => c.uid === uid);
      if (!targetC || targetC.hp > 0) return;
      const available = inventory.revives?.[kind] ?? 0;
      if (available <= 0) return;

      const pct = kind === 'revive_100' ? 1 : 0.5;
      const restoredHp = Math.max(1, Math.round(targetC.maxHp * pct));

      setInventory((inv) => ({
        ...inv,
        revives: {
          ...createDefaultRevives(),
          ...(inv.revives ?? {}),
          [kind]: Math.max(0, (inv.revives?.[kind] ?? 0) - 1),
        },
      }));
      setCreatures((prev) =>
        prev.map((c) => (c.uid === uid ? { ...c, hp: restoredHp } : c))
      );

      addCombatEffect(
        companionPosRef.current.x,
        companionPosRef.current.y,
        'HEAL',
        680
      );
      addFloatText(
        companionPosRef.current.x,
        companionPosRef.current.y - 46,
        `¡${targetC.nickname} revivido (${kind === 'revive_100' ? '100%' : '50%'})!`,
        '#fde047',
        true
      );
      pushChat(
        'Equipo',
        'Sistema',
        `Usaste 1× ${REVIVE_CATALOG[kind].name} en ${targetC.nickname} (+${restoredHp} PS).`
      );
      trackMissionEvent((m) => ({
        ...m,
        daily: {
          ...m.daily,
          healsUsed: m.daily.healsUsed + 1,
          tmsOrItemsUsed: m.daily.tmsOrItemsUsed + 1,
        },
      }));
    },
    [creatures, inventory.revives, addCombatEffect, addFloatText, pushChat, trackMissionEvent]
  );

  const handleToggleTeam = useCallback(
    (uid: string) => {
      const target = creatures.find((c) => c.uid === uid);
      if (!target) return;
      const curTeam = creatures.filter((c) => c.inTeam);

      if (target.inTeam) {
        if (curTeam.length <= 1) {
          pushChat(
            'Equipo',
            'Sistema',
            'Debes mantener al menos 1 Pokémon en tu equipo activo.'
          );
          return;
        }
        const curBoxCount = creatures.filter((c) => !c.inTeam).length;
        if (curBoxCount >= maxBoxCapacity) {
          pushChat(
            'Equipo',
            'Sistema',
            `Tu Caja de Reserva está llena (${curBoxCount}/${maxBoxCapacity}). Libera un Pokémon o amplía con Mochilas en Tienda VIP.`
          );
          return;
        }
        const remaining = curTeam.filter((c) => c.uid !== uid);
        if (activeCreature?.uid === uid && remaining.length > 0) {
          const nextPick = remaining.find((c) => c.hp > 0) ?? remaining[0];
          setActiveCreatureUid(nextPick.uid);
        }
        setCreatures((prev) =>
          prev.map((c) => (c.uid === uid ? { ...c, inTeam: false } : c))
        );
        pushChat(
          'Equipo',
          'Sistema',
          `${target.nickname} fue guardado en la Caja de Reserva.`
        );
      } else {
        if (curTeam.length >= 6) {
          pushChat(
            'Equipo',
            'Sistema',
            'Tu equipo activo ya tiene el máximo de 6 Pokémon.'
          );
          return;
        }
        setCreatures((prev) =>
          prev.map((c) => (c.uid === uid ? { ...c, inTeam: true } : c))
        );
        pushChat(
          'Equipo',
          'Sistema',
          `${target.nickname} se unió a tu equipo activo.`
        );
      }
    },
    [creatures, activeCreature?.uid, maxBoxCapacity, pushChat]
  );

  const handleReleaseCreature = useCallback(
    (uid: string) => {
      if (creatures.length <= 1) {
        pushChat(
          'Equipo',
          'Sistema',
          'Debes conservar al menos 1 Pokémon en tu cuenta.'
        );
        return;
      }
      const target = creatures.find((c) => c.uid === uid);
      if (!target) return;
      let remaining = creatures.filter((c) => c.uid !== uid);
      if (remaining.length === 0) return;

      if (!remaining.some((c) => c.inTeam)) {
        const promotePick = remaining.find((c) => c.hp > 0) ?? remaining[0];
        remaining = remaining.map((c) =>
          c.uid === promotePick.uid ? { ...c, inTeam: true } : c
        );
      }

      if (activeCreature?.uid === uid || activeCreatureUid === uid) {
        const nextTeam = remaining.filter((c) => c.inTeam);
        const nextPick = nextTeam.find((c) => c.hp > 0) ?? nextTeam[0] ?? remaining[0];
        if (nextPick) setActiveCreatureUid(nextPick.uid);
      }

      setCreatures(remaining);
      pushChat(
        'Equipo',
        'Sistema',
        `${target.nickname} fue liberado para hacer espacio en tu cuenta.`
      );
    },
    [creatures, activeCreature?.uid, activeCreatureUid, pushChat]
  );

  const handleSetActiveCreature = useCallback(
    (uid: string) => {
      const target = creatures.find((c) => c.uid === uid);
      if (!target) return;
      if (!target.inTeam) {
        const curTeam = creatures.filter((c) => c.inTeam);
        let swapOutUid: string | null = null;
        if (curTeam.length >= 6) {
          const fallbackOut =
            [...curTeam].reverse().find((c) => c.uid !== activeCreature?.uid) ??
            curTeam[curTeam.length - 1];
          swapOutUid = fallbackOut?.uid ?? null;
        }
        setCreatures((prev) =>
          prev.map((c) => {
            if (c.uid === uid) return { ...c, inTeam: true };
            if (swapOutUid && c.uid === swapOutUid) return { ...c, inTeam: false };
            return c;
          })
        );
        pushChat(
          'Equipo',
          'Sistema',
          swapOutUid
            ? `${target.nickname} pasó de la Caja a tu Equipo activo (sustituyó al espacio #6).`
            : `${target.nickname} pasó de la Caja a tu Equipo activo.`
        );
      }
      const wasDifferentActive = uid !== activeCreature?.uid;
      setActiveCreatureUid(uid);
      if (wasDifferentActive && !showIntro && hasCreatedCharacter) {
        addBallThrowEffect(
          {
            ball: target.caughtBall,
            startX: heroPosRef.current.x,
            startY: heroPosRef.current.y,
            targetX: companionPosRef.current.x,
            targetY: companionPosRef.current.y,
            captured: true,
            mode: 'deploy',
          },
          820
        );
        soundEngine.playDeployBallSfx();
      }
    },
    [
      creatures,
      activeCreature?.uid,
      showIntro,
      hasCreatedCharacter,
      addBallThrowEffect,
      pushChat,
    ]
  );

  const handleFuseCreatureIvs = useCallback(
    (
      baseUid: string,
      sacrificeUids: [string, string],
      selectedStats: (keyof BaseStatsBlock)[]
    ) => {
      if (selectedStats.length === 0 || selectedStats.length > 2) return;
      const base = creatures.find((c) => c.uid === baseUid);
      const sac1 = creatures.find((c) => c.uid === sacrificeUids[0]);
      const sac2 = creatures.find((c) => c.uid === sacrificeUids[1]);
      if (!base || !sac1 || !sac2) return;
      if (sac1.uid === sac2.uid || sac1.uid === base.uid || sac2.uid === base.uid) return;
      if (sac1.rarity !== base.rarity || sac2.rarity !== base.rarity) {
        pushChat(
          'Migración de IV',
          'Sistema',
          'Los 2 Pokémon de sacrificio deben tener exactamente la misma rareza que el Pokémon base.'
        );
        return;
      }
      if (sac1.locked || sac2.locked) {
        pushChat(
          'Migración de IV',
          'Sistema',
          'Desbloquea los Pokémon de sacrificio antes de migrar sus IVs.'
        );
        return;
      }
      const nextLifetimeStats = Array.from(
        new Set([...(base.ivFusionStats ?? []), ...selectedStats])
      );
      if (nextLifetimeStats.length > 2) {
        pushChat(
          'Migración de IV',
          'Sistema',
          `${base.nickname} ya alcanzó el límite de 2 estadísticas de IV migrables.`
        );
        return;
      }

      const nextIvs: BaseStatsBlock = { ...base.ivs };
      const statLabels: Record<keyof BaseStatsBlock, string> = {
        ps: 'PS',
        atk: 'ATQ',
        def: 'DEF',
        spAtk: 'AT.ESP',
        spDef: 'DEF.ESP',
        vel: 'VEL',
      };
      const appliedNotes: string[] = [];

      for (const k of selectedStats) {
        const gain1 = Math.max(0, sac1.ivs[k] - base.ivs[k]);
        const gain2 = Math.max(0, sac2.ivs[k] - base.ivs[k]);
        const totalGain = gain1 + gain2;
        if (totalGain <= 0) continue;
        const upgraded = Math.min(31, base.ivs[k] + totalGain);
        const realDelta = upgraded - base.ivs[k];
        if (realDelta > 0) {
          nextIvs[k] = upgraded;
          appliedNotes.push(`${statLabels[k]} ${base.ivs[k]}→${upgraded}`);
        }
      }

      if (appliedNotes.length === 0) {
        pushChat(
          'Migración de IV',
          'Sistema',
          'Los sacrificios no superan los IVs seleccionados o ya están al máximo (31).'
        );
        return;
      }

      const ivSum =
        nextIvs.ps + nextIvs.atk + nextIvs.def + nextIvs.spAtk + nextIvs.spDef + nextIvs.vel;
      const geneticsPct = Math.round((ivSum / 186) * 100);
      const trait = ivSum >= 150 ? 'ORO' : ivSum >= 120 ? 'PLATA' : 'BRONCE';
      const sacSet = new Set([sac1.uid, sac2.uid]);

      setCreatures((prev) =>
        prev
          .filter((c) => !sacSet.has(c.uid))
          .map((c) => {
            if (c.uid !== base.uid) return c;
            const sp = POKEMON_BY_SLUG[c.speciesSlug];
            const draft: CreatureInstance = {
              ...c,
              ivs: nextIvs,
              geneticsPct,
              trait,
              ivFusionStats: nextLifetimeStats,
            };
            if (!sp) return draft;
            const nextCalc = computeEquippedCreatureStats(draft, sp);
            const newMaxHp = Math.max(72, nextCalc.ps * 3 + c.level * 10 + 18);
            return {
              ...draft,
              maxHp: newMaxHp,
              hp: c.hp > 0 ? Math.min(newMaxHp, c.hp + Math.max(0, newMaxHp - c.maxHp)) : 0,
            };
          })
      );

      if (sacSet.has(activeCreatureUid)) {
        setActiveCreatureUid(base.uid);
      }

      soundEngine.playRewardSfx();
      pushChat(
        'Migración de IV',
        'Botín',
        `¡Migración de IV completada en ${base.nickname}! (${appliedNotes.join(', ')}) · Genética ahora al ${geneticsPct}%.`
      );
    },
    [creatures, activeCreatureUid, pushChat]
  );

  const handleEvolveCreature = useCallback(
    (uid: string, targetSlug: string, stoneId: EvoStoneId) => {
      const creature = creatures.find((c) => c.uid === uid);
      if (!creature) return;
      const rules = getEvolutionsForSpecies(creature.speciesSlug);
      const rule = rules.find(
        (r) => r.targetSlug === targetSlug && r.stoneId === stoneId
      );
      if (!rule || creature.level < rule.minLevel) return;
      if ((inventory.stones[stoneId] ?? 0) < 1) {
        pushChat(
          'Evolución',
          'Sistema',
          `Necesitas 1× ${EVO_STONES_CATALOG[stoneId].name} para evolucionar.`
        );
        return;
      }
      const needsShinyStone = creature.isShiny;
      if (needsShinyStone && (inventory.stones.stone_shiny ?? 0) < 1) {
        pushChat(
          'Evolución',
          'Sistema',
          'Los Pokémon Shiny requieren +1 Piedra Shiny adicional para evolucionar.'
        );
        return;
      }
      const oldSp = POKEMON_BY_SLUG[creature.speciesSlug];
      const targetSp = POKEMON_BY_SLUG[targetSlug];
      if (!targetSp) return;

      const oldStats = oldSp
        ? computeEquippedCreatureStats(creature, oldSp)
        : computeEquippedCreatureStats(creature, targetSp);

      // Preserve all existing IVs/rarity/stats, with a 25% chance to boost 1-2 IVs (+1..+3, max 31)
      const nextIvs: BaseStatsBlock = { ...creature.ivs };
      const boostedIvs: { stat: string; delta: number; nextVal: number }[] = [];
      if (Math.random() < 0.25) {
        const ivMeta: { key: keyof BaseStatsBlock; label: string }[] = [
          { key: 'ps', label: 'PS' },
          { key: 'atk', label: 'ATQ' },
          { key: 'def', label: 'DEF' },
          { key: 'spAtk', label: 'AT.ESP' },
          { key: 'spDef', label: 'DEF.ESP' },
          { key: 'vel', label: 'VEL' },
        ];
        const improvable = ivMeta.filter((m) => nextIvs[m.key] < 31);
        if (improvable.length > 0) {
          const howMany = improvable.length > 1 && Math.random() < 0.35 ? 2 : 1;
          for (let i = 0; i < howMany; i++) {
            const pickIdx = Math.floor(Math.random() * improvable.length);
            const picked = improvable.splice(pickIdx, 1)[0];
            if (!picked) break;
            const prevVal = nextIvs[picked.key];
            const rawDelta = 1 + Math.floor(Math.random() * 3);
            const actualDelta = Math.min(31 - prevVal, rawDelta);
            if (actualDelta > 0) {
              nextIvs[picked.key] = prevVal + actualDelta;
              boostedIvs.push({
                stat: picked.label,
                delta: actualDelta,
                nextVal: nextIvs[picked.key],
              });
            }
          }
        }
      }

      const nextIvSum =
        nextIvs.ps +
        nextIvs.atk +
        nextIvs.def +
        nextIvs.spAtk +
        nextIvs.spDef +
        nextIvs.vel;
      const nextGeneticsPct = Math.round((nextIvSum / 186) * 100);
      const nextTrait =
        nextIvSum >= 150 ? 'ORO' : nextIvSum >= 120 ? 'PLATA' : 'BRONCE';

      const evolvedDraft: CreatureInstance = {
        ...creature,
        speciesSlug: targetSlug,
        nickname:
          oldSp && creature.nickname === oldSp.name
            ? targetSp.name
            : creature.nickname,
        ivs: nextIvs,
        geneticsPct: nextGeneticsPct,
        trait: nextTrait,
      };
      const newStats = computeEquippedCreatureStats(evolvedDraft, targetSp);
      const newMaxHp = Math.max(72, newStats.ps * 3 + evolvedDraft.level * 10 + 18);
      const evolvedFinal: CreatureInstance = {
        ...evolvedDraft,
        maxHp: newMaxHp,
        hp: newMaxHp,
      };

      setInventory((inv) => {
        const nextStones = {
          ...inv.stones,
          [stoneId]: Math.max(0, (inv.stones[stoneId] ?? 0) - 1),
        };
        if (needsShinyStone) {
          nextStones.stone_shiny = Math.max(
            0,
            (nextStones.stone_shiny ?? 0) - 1
          );
        }
        return { ...inv, stones: nextStones };
      });

      setCreatures((prev) => {
        const updated = prev.map((c) => (c.uid === uid ? evolvedFinal : c));
        setMailbox((prevMail) =>
          mergeEvolutionMails(
            prevMail.map((m) =>
              m.id === `evo-${uid}-${targetSlug}` ? { ...m, read: true } : m
            ),
            updated
          )
        );
        return updated;
      });

      setDiscoveredSpecies((prev) => new Set(prev).add(targetSlug));
      setActiveModal(null);
      setEvolutionCinematic({
        uid: creature.uid,
        oldSlug: creature.speciesSlug,
        oldName: oldSp?.name ?? creature.nickname,
        newSlug: targetSlug,
        newName: targetSp.name,
        isShiny: creature.isShiny,
        hasRainbowGlow: Boolean(creature.hasRainbowGlow),
        rarity: creature.rarity,
        stoneName: EVO_STONES_CATALOG[stoneId].name,
        usedShinyStone: needsShinyStone,
        oldStats,
        newStats,
        boostedIvs,
        preservedIvsPct: nextGeneticsPct,
      });

      addCombatEffect(
        companionPosRef.current.x,
        companionPosRef.current.y,
        'RAINBOW',
        850
      );
      addFloatText(
        companionPosRef.current.x,
        companionPosRef.current.y - 54,
        `¡Evolucionó a ${targetSp.name}!`,
        '#f472b6',
        true
      );
      pushChat(
        'Evolución',
        'Sistema',
        `¡${oldSp?.name ?? creature.nickname} consumió 1× ${EVO_STONES_CATALOG[stoneId].name}${needsShinyStone ? ' + 1× Piedra Shiny' : ''} y evolucionó a ${targetSp.name}!`
      );
      trackMissionEvent((m) => ({
        ...m,
        totalEvolutions: m.totalEvolutions + 1,
      }));
    },
    [creatures, inventory.stones, addCombatEffect, addFloatText, pushChat, trackMissionEvent]
  );

  const handleEquipTm = useCallback(
    (uid: string, slotIdx: number, tmId: string | null) => {
      if (slotIdx < 0 || slotIdx >= 5) return;
      const creature = creatures.find((c) => c.uid === uid);
      if (!creature) return;
      const oldTmId = creature.equippedTms[slotIdx] ?? null;
      if (oldTmId === tmId) return;
      if (tmId) {
        if ((inventory.tms[tmId] ?? 0) <= 0) return;
        const sp = POKEMON_BY_SLUG[creature.speciesSlug];
        const tm = TM_BY_ID[tmId];
        if (!sp || !tm || !sp.elements.includes(tm.element)) {
          pushChat(
            'Equipo',
            'Sistema',
            `${creature.nickname} no puede equipar ${tm?.name ?? 'esa MT'} porque requiere tipo ${tm?.element ?? 'compatible'}.`
          );
          return;
        }
      }

      setInventory((inv) => {
        const nextTms = { ...inv.tms };
        if (oldTmId) nextTms[oldTmId] = (nextTms[oldTmId] ?? 0) + 1;
        if (tmId) nextTms[tmId] = Math.max(0, (nextTms[tmId] ?? 0) - 1);
        return { ...inv, tms: nextTms };
      });

      setCreatures((prev) =>
        prev.map((c) => {
          if (c.uid !== uid) return c;
          const nextSlots = [...c.equippedTms, null, null, null, null, null].slice(
            0,
            5
          );
          nextSlots[slotIdx] = tmId;
          return { ...c, equippedTms: nextSlots };
        })
      );
      skillReadyAtRef.current = [0, 0, 0, 0];
      setSkillCooldowns([0, 0, 0, 0, 0, 0]);
      if (tmId && TM_BY_ID[tmId]) {
        pushChat(
          'Equipo',
          'Sistema',
          `${creature.nickname} aprendió ${TM_BY_ID[tmId].code} ${TM_BY_ID[tmId].name} en la ranura ${slotIdx + 1}.`
        );
        trackMissionEvent((m) => ({
          ...m,
          daily: { ...m.daily, tmsOrItemsUsed: m.daily.tmsOrItemsUsed + 1 },
        }));
      }
    },
    [creatures, inventory.tms, pushChat, trackMissionEvent]
  );

  const handleUpdateSelectedSkills = useCallback(
    (uid: string, skillIds: string[]) => {
      const cleaned = Array.from(new Set(skillIds.filter(Boolean))).slice(0, 4);
      setCreatures((prev) =>
        prev.map((c) =>
          c.uid === uid ? { ...c, selectedSkillIds: cleaned } : c
        )
      );
      if (uid === activeCreatureUid) {
        skillReadyAtRef.current = [0, 0, 0, 0];
        setSkillCooldowns([0, 0, 0, 0]);
      }
      const target = creatures.find((c) => c.uid === uid);
      if (target) {
        pushChat(
          'Movimientos',
          'Sistema',
          `Orden de los 4 movimientos de combate actualizado para ${target.nickname}.`
        );
      }
    },
    [activeCreatureUid, creatures, pushChat]
  );

  const handleEquipHeldItem = useCallback(
    (uid: string, slotIdx: number, itemId: HeldItemId | null) => {
      if (slotIdx < 0 || slotIdx >= 2) return;
      const creature = creatures.find((c) => c.uid === uid);
      if (!creature) return;
      const oldId = (creature.equippedItems[slotIdx] ?? null) as HeldItemId | null;
      if (oldId === itemId) return;
      if (itemId && (inventory.heldItems[itemId] ?? 0) <= 0) return;

      setInventory((inv) => {
        const nextItems = { ...inv.heldItems };
        if (oldId) nextItems[oldId] = (nextItems[oldId] ?? 0) + 1;
        if (itemId) nextItems[itemId] = Math.max(0, (nextItems[itemId] ?? 0) - 1);
        return { ...inv, heldItems: nextItems };
      });

      setCreatures((prev) =>
        prev.map((c) => {
          if (c.uid !== uid) return c;
          const nextSlots = [...c.equippedItems, null, null].slice(0, 2);
          nextSlots[slotIdx] = itemId;
          return { ...c, equippedItems: nextSlots };
        })
      );
      if (itemId) {
        pushChat(
          'Objetos',
          'Sistema',
          `${creature.nickname} equipó ${HELD_ITEMS_CATALOG[itemId].name}.`
        );
      }
    },
    [creatures, inventory.heldItems, pushChat]
  );

  const handleEquipBerry = useCallback(
    (uid: string, berryId: BerryId | null) => {
      const creature = creatures.find((c) => c.uid === uid);
      if (!creature) return;
      const oldId = (creature.berry ?? null) as BerryId | null;
      if (oldId === berryId) return;
      if (berryId && (inventory.berries[berryId] ?? 0) <= 0) return;

      setInventory((inv) => {
        const nextBerries = { ...inv.berries };
        if (oldId) nextBerries[oldId] = (nextBerries[oldId] ?? 0) + 1;
        if (berryId)
          nextBerries[berryId] = Math.max(0, (nextBerries[berryId] ?? 0) - 1);
        return { ...inv, berries: nextBerries };
      });

      const expiresAt = berryId ? Date.now() + BERRY_DURATION_MS[berryId] : undefined;
      setCreatures((prev) =>
        prev.map((c) =>
          c.uid === uid ? { ...c, berry: berryId, berryExpiresAt: expiresAt } : c
        )
      );
      if (berryId) {
        pushChat(
          'Bayas',
          'Sistema',
          `${creature.nickname} lleva ahora ${BERRIES_CATALOG[berryId].name} (${Math.round(BERRY_DURATION_MS[berryId] / 60000)} min).`
        );
        trackMissionEvent((m) => ({
          ...m,
          daily: { ...m.daily, tmsOrItemsUsed: m.daily.tmsOrItemsUsed + 1 },
        }));
      }
    },
    [creatures, inventory.berries, pushChat, trackMissionEvent]
  );

  const handleUseEssence = useCallback(
    (uid: string, element: ElementType) => {
      if ((inventory.essences[element] ?? 0) <= 0) return;
      const creature = creatures.find((c) => c.uid === uid);
      if (!creature) return;
      if ((creature.essenceBonusPct ?? 0) >= 10) {
        pushChat(
          'Esencias',
          'Sistema',
          `${creature.nickname} ya alcanzó el límite máximo de +10% en Esencias Elementales.`
        );
        return;
      }

      setInventory((inv) => ({
        ...inv,
        essences: {
          ...inv.essences,
          [element]: Math.max(0, (inv.essences[element] ?? 0) - 1),
        },
      }));

      setCreatures((prev) => {
        const updated = prev.map((c) => {
          if (c.uid !== uid) return c;
          const sp = POKEMON_BY_SLUG[c.speciesSlug];
          let newExp = c.exp + 350;
          let newLv = c.level;
          let newNext = c.nextExp;
          let extraPts = 0;
          while (newExp >= newNext) {
            newExp -= newNext;
            newLv += 1;
            newNext = Math.round(120 * Math.pow(newLv, 1.35));
            extraPts += 1;
          }
          const nextBonusPct = Math.min(10, (c.essenceBonusPct ?? 0) + 1);
          const nextObj: CreatureInstance = {
            ...c,
            level: newLv,
            exp: newExp,
            nextExp: newNext,
            essenceBonusPct: nextBonusPct,
            availableAttrPoints: c.availableAttrPoints + extraPts,
          };
          if (sp) {
            const nextCalc = computeEquippedCreatureStats(nextObj, sp);
            const newMaxHp = Math.max(72, nextCalc.ps * 3 + newLv * 10 + 18);
            nextObj.maxHp = newMaxHp;
            nextObj.hp = extraPts > 0 ? newMaxHp : Math.min(newMaxHp, c.hp + 40);
          }
          return nextObj;
        });
        setMailbox((prevMail) => mergeEvolutionMails(prevMail, updated));
        return updated;
      });

      pushChat(
        'Esencias',
        'Sistema',
        `Usaste 1× Esencia ${element} en ${creature.nickname} (+350 EXP y +1% Bono Elemental).`
      );
      trackMissionEvent((m) => ({
        ...m,
        daily: { ...m.daily, tmsOrItemsUsed: m.daily.tmsOrItemsUsed + 1 },
      }));
    },
    [creatures, inventory.essences, pushChat, trackMissionEvent]
  );

  const handleUseCandy = useCallback(
    (uid: string, element: ElementType, amount = 1) => {
      const owned = inventory.candies?.[element] ?? 0;
      if (owned <= 0) return;
      const creature = creatures.find((c) => c.uid === uid);
      if (!creature) return;
      const sp = POKEMON_BY_SLUG[creature.speciesSlug];
      if (!sp || !sp.elements.includes(element)) return;

      const summary = getCreatureCandySummary(creature.candyStats);
      if (summary.remainingPoints <= 0) {
        pushChat(
          'Caramelos',
          'Sistema',
          `${creature.nickname} ya alcanzó el máximo de ${CANDY_MAX_POINTS} puntos de Caramelo (3 stats × ${CANDY_MAX_PER_STAT}).`
        );
        return;
      }

      const eligibleTotal = CANDY_STAT_META.reduce((acc, m) => {
        const cur = creature.candyStats?.[m.key] ?? 0;
        if (cur > 0 || summary.unlockedStats.length < CANDY_MAX_STATS) {
          return acc + Math.max(0, CANDY_MAX_PER_STAT - cur);
        }
        return acc;
      }, 0);

      const maxPossible = Math.min(amount, owned, summary.remainingPoints, eligibleTotal);
      if (maxPossible <= 0) {
        pushChat(
          'Caramelos',
          'Sistema',
          `${creature.nickname} ya alcanzó ${CANDY_MAX_PER_STAT}/${CANDY_MAX_PER_STAT} en sus 3 estadísticas potenciables.`
        );
        return;
      }

      const nextCandyStats: Partial<BaseStatsBlock> = {
        ...(creature.candyStats ?? {}),
      };
      const gains: Partial<Record<keyof BaseStatsBlock, number>> = {};
      let consumedCount = 0;

      for (let i = 0; i < maxPossible; i++) {
        const unlockedKeys = CANDY_STAT_META.filter(
          (m) => (nextCandyStats[m.key] ?? 0) > 0
        ).map((m) => m.key);
        const basePool =
          unlockedKeys.length >= CANDY_MAX_STATS
            ? unlockedKeys
            : CANDY_STAT_META.map((m) => m.key);
        const pool = basePool.filter(
          (k) => (nextCandyStats[k] ?? 0) < CANDY_MAX_PER_STAT
        );
        if (pool.length === 0) break;
        const pickedKey = pool[Math.floor(Math.random() * pool.length)];
        nextCandyStats[pickedKey] = (nextCandyStats[pickedKey] ?? 0) + 1;
        gains[pickedKey] = (gains[pickedKey] ?? 0) + 1;
        consumedCount += 1;
      }

      if (consumedCount <= 0) return;

      setInventory((inv) => ({
        ...inv,
        candies: {
          ...createDefaultCandies(),
          ...(inv.candies ?? {}),
          [element]: Math.max(0, (inv.candies?.[element] ?? 0) - consumedCount),
        },
      }));

      setCreatures((prev) =>
        prev.map((c) => {
          if (c.uid !== uid) return c;
          const nextObj: CreatureInstance = {
            ...c,
            candyStats: nextCandyStats,
          };
          const nextCalc = computeEquippedCreatureStats(nextObj, sp);
          const newMaxHp = Math.max(72, nextCalc.ps * 3 + c.level * 10 + 18);
          const psGain = Math.max(0, newMaxHp - c.maxHp);
          nextObj.maxHp = newMaxHp;
          nextObj.hp =
            c.hp > 0 ? Math.min(newMaxHp, c.hp + psGain) : 0;
          return nextObj;
        })
      );

      const gainLabel = CANDY_STAT_META.filter((m) => (gains[m.key] ?? 0) > 0)
        .map((m) => `${m.label} +${gains[m.key]}`)
        .join(', ');
      const newTotal = summary.totalPoints + consumedCount;
      pushChat(
        'Caramelos',
        'Sistema',
        `${creature.nickname} absorbió ${consumedCount}× Caramelo ${element}: ${gainLabel} (${newTotal}/${CANDY_MAX_POINTS} pts).`
      );
      trackMissionEvent((m) => ({
        ...m,
        daily: { ...m.daily, tmsOrItemsUsed: m.daily.tmsOrItemsUsed + 1 },
      }));
    },
    [creatures, inventory.candies, pushChat, trackMissionEvent]
  );

  const handleAdjustCandyStat = useCallback(
    (uid: string, statKey: keyof BaseStatsBlock, delta: 1 | -1) => {
      const creature = creatures.find((c) => c.uid === uid);
      if (!creature) return;
      const sp = POKEMON_BY_SLUG[creature.speciesSlug];
      if (!sp) return;

      const summary = getCreatureCandySummary(creature.candyStats);
      const curStatPts = creature.candyStats?.[statKey] ?? 0;
      const nextCandyStats: Partial<BaseStatsBlock> = {
        ...(creature.candyStats ?? {}),
      };

      if (delta === 1) {
        if (curStatPts >= CANDY_MAX_PER_STAT) {
          pushChat(
            'Caramelos',
            'Sistema',
            `Esta estadística ya alcanzó el límite de ${CANDY_MAX_PER_STAT}/${CANDY_MAX_PER_STAT} pts.`
          );
          return;
        }
        if (summary.remainingPoints <= 0) {
          pushChat(
            'Caramelos',
            'Sistema',
            `${creature.nickname} ya alcanzó el máximo de ${CANDY_MAX_POINTS} puntos de Caramelo.`
          );
          return;
        }
        if (curStatPts === 0 && summary.unlockedStats.length >= CANDY_MAX_STATS) {
          pushChat(
            'Caramelos',
            'Sistema',
            `${creature.nickname} ya tiene ${CANDY_MAX_STATS} stats potenciados por Caramelo (límite máximo).`
          );
          return;
        }
        const candyElem = sp.elements.find((el) => (inventory.candies?.[el] ?? 0) > 0);
        if (!candyElem) return;

        nextCandyStats[statKey] = curStatPts + 1;
        setInventory((inv) => ({
          ...inv,
          candies: {
            ...createDefaultCandies(),
            ...(inv.candies ?? {}),
            [candyElem]: Math.max(0, (inv.candies?.[candyElem] ?? 0) - 1),
          },
        }));
      } else {
        if (curStatPts <= 0) return;
        const nextVal = curStatPts - 1;
        if (nextVal <= 0) {
          delete nextCandyStats[statKey];
        } else {
          nextCandyStats[statKey] = nextVal;
        }
        const refundElem = sp.elements[0];
        setInventory((inv) => ({
          ...inv,
          candies: {
            ...createDefaultCandies(),
            ...(inv.candies ?? {}),
            [refundElem]: (inv.candies?.[refundElem] ?? 0) + 1,
          },
        }));
      }

      setCreatures((prev) =>
        prev.map((c) => {
          if (c.uid !== uid) return c;
          const nextObj: CreatureInstance = {
            ...c,
            candyStats: nextCandyStats,
          };
          const nextCalc = computeEquippedCreatureStats(nextObj, sp);
          const newMaxHp = Math.max(72, nextCalc.ps * 3 + c.level * 10 + 18);
          const psDiff = newMaxHp - c.maxHp;
          nextObj.maxHp = newMaxHp;
          nextObj.hp =
            c.hp > 0
              ? Math.max(1, Math.min(newMaxHp, c.hp + psDiff))
              : 0;
          return nextObj;
        })
      );
    },
    [creatures, inventory.candies, pushChat]
  );

  const handleBuyShopItem = useCallback(
    ({ category, id, cost, qty }: ShopBuyPayload) => {
      if (!currentZone.isSafeHub) {
        pushChat(
          'Tienda',
          'Sistema',
          'Debes regresar al Centro de Villa Brisa para comprar en la tienda.'
        );
        return;
      }
      const reqQty = Math.max(1, Math.floor(qty ?? 1));
      if (gold < cost) return;
      if (category === 'master_key') {
        if (inventory.masterKeys > 0) return;
        setGold((g) => g - cost);
        setInventory((inv) => ({ ...inv, masterKeys: inv.masterKeys + 1 }));
        pushChat(
          'Tienda',
          'Sistema',
          '¡Has obtenido la Llave Maestra! Ahora puedes entrar a los Santuarios Legendarios.'
        );
        return;
      }
      if (category === 'tm') {
        const tm = TM_BY_ID[id];
        if (!tm || tm.rarity === 'LEGENDARIO' || tm.hoennExclusive) {
          pushChat(
            'Tienda',
            'Sistema',
            'Las MTs Legendarias y Exclusivas de Hoenn no se venden en la tienda; solo se consiguen por drop salvaje.'
          );
          return;
        }
        setGold((g) => g - cost);
        setInventory((inv) => ({
          ...inv,
          tms: { ...inv.tms, [tm.id]: (inv.tms[tm.id] ?? 0) + reqQty },
        }));
        pushChat(
          'Tienda',
          'Botín',
          `Compraste x${reqQty} ${tm.code} ${tm.name}.`
        );
        return;
      }
      setGold((g) => g - cost);
      if (category === 'potion') {
        if (id === 'super_potion') {
          setInventory((inv) => ({
            ...inv,
            superPotions: (inv.superPotions ?? 0) + reqQty,
          }));
          pushChat('Tienda', 'Botín', `Compraste x${reqQty} ${POTION_CATALOG.super_potion.name}.`);
        } else {
          setInventory((inv) => ({ ...inv, potions: inv.potions + reqQty }));
          pushChat('Tienda', 'Botín', `Compraste x${reqQty} ${POTION_CATALOG.potion.name}.`);
        }
        return;
      }
      if (category === 'ball') {
        const ballKey = id as BallKind;
        const unitCount = reqQty * BALL_CONFIG[ballKey].packSize;
        setInventory((inv) => ({
          ...inv,
          balls: { ...inv.balls, [ballKey]: inv.balls[ballKey] + unitCount },
        }));
        pushChat(
          'Tienda',
          'Botín',
          `Compraste x${unitCount} ${BALL_CONFIG[ballKey].label}.`
        );
        return;
      }
      if (category === 'berry') {
        const berryId = id as BerryId;
        setInventory((inv) => ({
          ...inv,
          berries: {
            ...inv.berries,
            [berryId]: (inv.berries[berryId] ?? 0) + reqQty,
          },
        }));
        pushChat(
          'Tienda',
          'Botín',
          `Compraste x${reqQty} ${BERRIES_CATALOG[berryId].name}.`
        );
        return;
      }
      if (category === 'status_heal') {
        const healId = id as StatusHealKind;
        setInventory((inv) => ({
          ...inv,
          statusHeals: {
            ...createDefaultStatusHeals(),
            ...(inv.statusHeals ?? {}),
            [healId]: (inv.statusHeals?.[healId] ?? 0) + reqQty,
          },
        }));
        pushChat(
          'Tienda',
          'Botín',
          `Compraste x${reqQty} ${STATUS_HEAL_CATALOG[healId].name}.`
        );
        return;
      }
      if (category === 'revive') {
        const reviveId = id as ReviveKind;
        setInventory((inv) => ({
          ...inv,
          revives: {
            ...createDefaultRevives(),
            ...(inv.revives ?? {}),
            [reviveId]: (inv.revives?.[reviveId] ?? 0) + reqQty,
          },
        }));
        pushChat(
          'Tienda',
          'Botín',
          `Compraste x${reqQty} ${REVIVE_CATALOG[reviveId].name}.`
        );
      }
    },
    [currentZone.isSafeHub, gold, inventory.masterKeys, pushChat]
  );

  const handleSellShopItem = useCallback(
    ({ category, id, qty, unitGold }: ShopSellPayload) => {
      const reqQty = Math.max(1, Math.floor(qty));
      let owned = 0;
      let itemLabel = id;

      if (category === 'tm') {
        owned = inventory.tms[id] ?? 0;
        const tm = TM_BY_ID[id];
        if (tm) itemLabel = `${tm.code} ${tm.name}`;
      } else if (category === 'stone') {
        const sid = id as EvoStoneId;
        owned = inventory.stones[sid] ?? 0;
        itemLabel = EVO_STONES_CATALOG[sid]?.name ?? id;
      } else if (category === 'held') {
        const hid = id as HeldItemId;
        owned = inventory.heldItems[hid] ?? 0;
        itemLabel = HELD_ITEMS_CATALOG[hid]?.name ?? id;
      } else if (category === 'berry') {
        const bid = id as BerryId;
        owned = inventory.berries[bid] ?? 0;
        itemLabel = BERRIES_CATALOG[bid]?.name ?? id;
      } else if (category === 'revive') {
        const rid = id as ReviveKind;
        owned = inventory.revives?.[rid] ?? 0;
        itemLabel = REVIVE_CATALOG[rid]?.name ?? id;
      } else if (category === 'status_heal') {
        const shid = id as StatusHealKind;
        owned = inventory.statusHeals?.[shid] ?? 0;
        itemLabel = STATUS_HEAL_CATALOG[shid]?.name ?? id;
      }

      const soldQty = Math.min(reqQty, owned);
      if (soldQty <= 0) return;

      const totalGold = soldQty * unitGold;
      setGold((g) => g + totalGold);
      setInventory((inv) => {
        if (category === 'tm') {
          const nextCount = Math.max(0, (inv.tms[id] ?? 0) - soldQty);
          const nextTms = { ...inv.tms };
          if (nextCount === 0) delete nextTms[id];
          else nextTms[id] = nextCount;
          return { ...inv, tms: nextTms };
        }
        if (category === 'stone') {
          const sid = id as EvoStoneId;
          return {
            ...inv,
            stones: {
              ...inv.stones,
              [sid]: Math.max(0, (inv.stones[sid] ?? 0) - soldQty),
            },
          };
        }
        if (category === 'held') {
          const hid = id as HeldItemId;
          return {
            ...inv,
            heldItems: {
              ...inv.heldItems,
              [hid]: Math.max(0, (inv.heldItems[hid] ?? 0) - soldQty),
            },
          };
        }
        if (category === 'revive') {
          const rid = id as ReviveKind;
          return {
            ...inv,
            revives: {
              ...createDefaultRevives(),
              ...(inv.revives ?? {}),
              [rid]: Math.max(0, (inv.revives?.[rid] ?? 0) - soldQty),
            },
          };
        }
        if (category === 'status_heal') {
          const shid = id as StatusHealKind;
          return {
            ...inv,
            statusHeals: {
              ...createDefaultStatusHeals(),
              ...(inv.statusHeals ?? {}),
              [shid]: Math.max(0, (inv.statusHeals?.[shid] ?? 0) - soldQty),
            },
          };
        }
        const bid = id as BerryId;
        return {
          ...inv,
          berries: {
            ...inv.berries,
            [bid]: Math.max(0, (inv.berries[bid] ?? 0) - soldQty),
          },
        };
      });

      pushChat(
        'Tienda',
        'Botín',
        `Vendiste x${soldQty} ${itemLabel} por +${totalGold.toLocaleString('es-ES')} Oro.`
      );
    },
    [inventory, pushChat]
  );

  const handleThrowBall = useCallback(
    (
      explicitTargetId?: string,
      silentAuto = false,
      overrideBall?: BallKind,
      strictBall = false
    ) => {
      const now = Date.now();
      const tid = explicitTargetId ?? targetMonsterId;
      let target = tid
        ? wildMonsters.find((m) => m.uid === tid && m.respawnAt === 0)
        : undefined;

      if (!target) {
        let bestDefeated: WildMonsterEntity | undefined;
        let bestDefDist = 380;
        let bestAlive: WildMonsterEntity | undefined;
        let bestAliveDist = 380;
        for (const m of wildMonsters) {
          if (m.respawnAt > 0) continue;
          const d = Math.hypot(
            m.x - heroPosRef.current.x,
            m.y - heroPosRef.current.y
          );
          if (
            m.hp === 0 &&
            !m.captureAttempted &&
            (m.captureUntil ?? 0) > now &&
            d < bestDefDist
          ) {
            bestDefDist = d;
            bestDefeated = m;
          } else if (m.hp > 0 && d < bestAliveDist) {
            bestAliveDist = d;
            bestAlive = m;
          }
        }
        target = bestDefeated ?? bestAlive;
      }

      if (!target) {
        if (!silentAuto) {
          addFloatText(
            heroPosRef.current.x,
            heroPosRef.current.y - 45,
            'Derrota un Pokémon primero',
            '#fbbf24'
          );
        }
        return;
      }

      if (target.hp > 0) {
        if (!silentAuto) {
          addFloatText(
            target.x,
            target.y - 48,
            '¡Debes derrotarlo primero!',
            '#f87171',
            true
          );
        }
        return;
      }

      if (target.captureAttempted || now > (target.captureUntil ?? 0)) {
        if (!silentAuto) {
          addFloatText(
            target.x,
            target.y - 48,
            '¡Solo 1 Ball por derrotado!',
            '#fb923c',
            true
          );
        }
        return;
      }

      let usedBallKey: BallKind = overrideBall ?? helper.selectedBall;
      if (inventory.balls[usedBallKey] <= 0 && helper.downgradeBall && !strictBall) {
        const order: BallKind[] = ['master', 'premier', 'ultra', 'great', 'poke'];
        const avail = order.find((k) => inventory.balls[k] > 0);
        if (avail) usedBallKey = avail;
      }

      if (inventory.balls[usedBallKey] <= 0) {
        if (!silentAuto) {
          addFloatText(
            heroPosRef.current.x,
            heroPosRef.current.y - 45,
            '¡Sin Poké Balls!',
            '#f87171'
          );
        }
        return;
      }

      const curTeamCount = creaturesRef.current.filter((c) => c.inTeam).length;
      const curBoxCount = creaturesRef.current.filter((c) => !c.inTeam).length;
      if (curTeamCount >= 6 && curBoxCount >= maxBoxCapacityRef.current) {
        if (!silentAuto) {
          addFloatText(
            heroPosRef.current.x,
            heroPosRef.current.y - 45,
            `¡Caja llena (${curBoxCount}/${maxBoxCapacityRef.current})!`,
            '#f87171',
            true
          );
          pushChat(
            'Equipo',
            'Sistema',
            `Tu Caja de Reserva está llena (${curBoxCount}/${maxBoxCapacityRef.current}). Libera Pokémon o amplía con Mochilas en Tienda VIP.`
          );
        }
        return;
      }

      setInventory((inv) => ({
        ...inv,
        balls: {
          ...inv.balls,
          [usedBallKey]: Math.max(0, inv.balls[usedBallKey] - 1),
        },
      }));

      addCombatEffect(
        target.x,
        target.y,
        usedBallKey === 'premier' ? 'RAINBOW' : 'CAPTURE',
        usedBallKey === 'premier' ? 780 : 620
      );

      const sp = POKEMON_BY_SLUG[target.speciesSlug] ?? POKEMON_BY_SLUG.scyther;
      const mult = BALL_CONFIG[usedBallKey].multiplier;
      const baseRateByMult = 0.21 + mult * 0.115;
      const bstPenalty = sp.isLegendary
        ? 0.28
        : Math.max(0, (sp.bst - 380) / 1050);
      const rarityPenalty =
        target.rarity === 'LEGENDARIO'
          ? 0.1
          : target.rarity === 'ÉPICO'
            ? 0.05
            : target.rarity === 'RARO'
              ? 0.02
              : 0;
      const captureBoostBonus =
        activeBoosts.capture && activeBoosts.capture.expiresAt > now
          ? activeBoosts.capture.powerPct / 100
          : 0;
      const clanCaptureBonus =
        getClanPassiveBonusPct(clanState.activeClan, 'capture_rate') / 100;
      const vipCaptureBonus = (activeVipTierDef?.captureBonusPct ?? 0) / 100;
      const catchChance =
        usedBallKey === 'master'
          ? 0.95
          : Math.max(
              0.12,
              Math.min(
                0.89,
                baseRateByMult -
                  bstPenalty -
                  rarityPenalty +
                  captureBoostBonus +
                  clanCaptureBonus +
                  vipCaptureBonus
              )
            );

      const isLegBoss = Boolean(
        currentZone.isLegendaryZone &&
          currentZone.id !== 'world_boss_arena' &&
          currentZone.legendarySlug === target.speciesSlug
      );
      const legCooldownEnd = now + 86_400_000;
      const didCatch = Math.random() <= catchChance;

      addBallThrowEffect({
        ball: usedBallKey,
        startX: heroPosRef.current.x,
        startY: heroPosRef.current.y,
        targetX: target.x,
        targetY: target.y,
        captured: didCatch,
      });

      if (didCatch) {
        soundEngine.playCatchSfx(true);
        const grantsRainbow = usedBallKey === 'premier';
        const newCreature = normalizeCreature(
          createCreatureInstance(target.speciesSlug, target.level, {
            isShiny: target.isShiny,
            hasRainbowGlow: grantsRainbow,
            caughtBall: usedBallKey,
            rarity: target.rarity,
            rarityBonusPct: target.rarityBonusPct,
            ivs: target.ivs,
            geneticsPct: target.geneticsPct,
            inTeam: team.length < 6,
          })
        );
        setCreatures((prev) => {
          const nextList = [...prev, newCreature];
          setMailbox((prevMail) => mergeEvolutionMails(prevMail, nextList));
          return nextList;
        });
        setDiscoveredSpecies((prev) => new Set(prev).add(target.speciesSlug));
        if (isLegBoss) {
          setDefeatedLegendaryUntil((prev) => ({
            ...prev,
            [target!.speciesSlug]: legCooldownEnd,
          }));
          pushWildBanner({
            slug: sp.slug,
            name: sp.name,
            kind: 'defeat',
            isShiny: target.isShiny,
            message: `¡Capturaste a ${sp.name} Legendario! Respawn en 24h.`,
          });
        }
        setWildMonsters((prev) =>
          prev.map((m) =>
            m.uid === target!.uid
              ? {
                  ...m,
                  hp: 0,
                  captureAttempted: true,
                  captureUntil: 0,
                  respawnAt: isLegBoss ? legCooldownEnd : now + 5000,
                }
              : m
          )
        );
        setTargetMonsterId(null);
        awardPassExp(6);
        trackMissionEvent((m) => ({
          ...m,
          totalCaptures: m.totalCaptures + 1,
          daily: { ...m.daily, captures: m.daily.captures + 1 },
        }));
        if (clanState.activeClan) {
          setClanState((prev) => {
            const normC = ensureCurrentClanWeekly(prev);
            if (!normC.activeClan) return normC;
            return {
              ...normC,
              weekly: {
                ...normC.weekly!,
                captures: (normC.weekly?.captures ?? 0) + 1,
              },
            };
          });
        }
        addFloatText(
          target.x,
          target.y - 52,
          grantsRainbow
            ? `¡${sp.name} Rainbow capturado!`
            : `¡${sp.name} capturado!`,
          grantsRainbow
            ? '#f472b6'
            : usedBallKey === 'master'
              ? '#c084fc'
              : '#22d3ee',
          true
        );
        pushChat(
          'Captura',
          'Botín',
          `¡Has atrapado a ${sp.name} Nv.${target.level} (${RARITY_CONFIG[target.rarity].label}${newCreature.isShiny ? ' Shiny' : ''}) con ${BALL_CONFIG[usedBallKey].label}${grantsRainbow ? ' · Brillo Rainbow desbloqueado' : ''}!`
        );
      } else {
        soundEngine.playCatchSfx(false);
        if (isLegBoss) {
          setDefeatedLegendaryUntil((prev) => ({
            ...prev,
            [target!.speciesSlug]: legCooldownEnd,
          }));
          pushWildBanner({
            slug: sp.slug,
            name: sp.name,
            kind: 'defeat',
            isShiny: target.isShiny,
            message: `¡${sp.name} escapó! Santuario en enfriamiento 24h.`,
          });
        }
        setWildMonsters((prev) =>
          prev.map((m) =>
            m.uid === target!.uid
              ? {
                  ...m,
                  captureAttempted: true,
                  captureUntil: 0,
                  respawnAt: isLegBoss ? legCooldownEnd : now + 1500,
                }
              : m
          )
        );
        setTargetMonsterId(null);
        if (!silentAuto) {
          addFloatText(
            target.x,
            target.y - 46,
            '¡Se escapó! (1 intento)',
            '#fb923c'
          );
        }
      }
    },
    [
      targetMonsterId,
      wildMonsters,
      helper,
      inventory.balls,
      activeBoosts,
      clanState.activeClan,
      currentZone.id,
      currentZone.isLegendaryZone,
      currentZone.legendarySlug,
      team.length,
      addBallThrowEffect,
      addCombatEffect,
      addFloatText,
      awardPassExp,
      pushChat,
      pushWildBanner,
      trackMissionEvent,
    ]
  );

  const completeWorldBossDefeat = useCallback(
    (
      killedBoss: WildMonsterEntity,
      latestBoard?: WorldBossDamageEntry[],
      serverResolved?: WorldBossEventState
    ) => {
      const wb = worldBossStateRef.current;
      const resolvedCycleKey = serverResolved?.cycleKey ?? wb.cycleKey;
      if (!serverResolved && wb.status === 'ended') return;
      if (worldBossResolvedCyclesRef.current.has(resolvedCycleKey)) return;
      worldBossResolvedCyclesRef.current.add(resolvedCycleKey);
      if (worldBossResolvedCyclesRef.current.size > 24) {
        const firstKey = worldBossResolvedCyclesRef.current.values().next().value;
        if (firstKey) worldBossResolvedCyclesRef.current.delete(firstKey);
      }

      const board = [...(serverResolved?.leaderboard ?? latestBoard ?? wb.leaderboard)].sort(
        (a, b) => b.damage - a.damage
      );
      const topWinner = board[0];
      const sp = POKEMON_BY_SLUG[killedBoss.speciesSlug] ?? POKEMON_BY_SLUG.mewtwo;
      const now = Date.now();
      worldBossLastKnownHpRef.current = {
        hp: 0,
        maxHp: killedBoss.maxHp,
        level: killedBoss.level,
      };

      const myRankIdx = board.findIndex(
        (e) => e.trainerId === wsSessionIdRef.current || e.trainerId === 'player'
      );
      const participated = myRankIdx !== -1 || currentZoneRef.current.id === 'world_boss_arena';
      const isRank1 = myRankIdx === 0;
      const isTop3 = myRankIdx >= 0 && myRankIdx <= 2;

      if (participated) {
        const goldReward = isRank1 ? 35_000 : isTop3 ? 24_000 : 18_000;
        const ultraReward = isRank1 ? 3 : isTop3 ? 2 : 1;
        const premierReward = isRank1 ? 1 : 0;
        const passExpReward = isRank1 ? 25 : isTop3 ? 22 : 20;

        setGold((g) => g + goldReward);
        setInventory((inv) => ({
          ...inv,
          balls: {
            ...inv.balls,
            ultra: (inv.balls.ultra ?? 0) + ultraReward,
            premier: (inv.balls.premier ?? 0) + premierReward,
          },
        }));
        awardPassExp(passExpReward);
        setDiscoveredSpecies((prev) => new Set(prev).add(killedBoss.speciesSlug));
        trackMissionEvent((m) => ({
          ...m,
          totalWorldBossWins: (m.totalWorldBossWins ?? 0) + 1,
          totalDefeats: m.totalDefeats + 1,
          daily: { ...m.daily, defeats: m.daily.defeats + 1 },
        }));
        if (clanState.activeClan) {
          setClanState((prev) => {
            const normC = ensureCurrentClanWeekly(prev);
            if (!normC.activeClan) return normC;
            return {
              ...normC,
              weekly: {
                ...normC.weekly!,
                wildDefeats: (normC.weekly?.wildDefeats ?? 0) + 1,
                bossOrLeagueWins: (normC.weekly?.bossOrLeagueWins ?? 0) + 1,
              },
            };
          });
        }
      }

      const isLocalWinner = serverResolved
        ? Boolean(
            serverResolved.winnerSessionId &&
              serverResolved.winnerSessionId === wsSessionIdRef.current
          )
        : Boolean(topWinner?.isPlayer);

      let winnerCaptured = serverResolved ? Boolean(serverResolved.winnerCaptured) : false;

      if (isLocalWinner) {
        let usedBallKey: BallKind = helper.selectedBall ?? 'ultra';
        if ((inventory.balls[usedBallKey] ?? 0) <= 0) {
          const order: BallKind[] = ['master', 'premier', 'ultra', 'great', 'poke'];
          usedBallKey = order.find((k) => (inventory.balls[k] ?? 0) > 0) ?? 'ultra';
        }
        if (!serverResolved) {
          const mult = BALL_CONFIG[usedBallKey].multiplier;
          const captureBoostBonus =
            activeBoosts.capture && activeBoosts.capture.expiresAt > now
              ? activeBoosts.capture.powerPct / 100
              : 0;
          const clanCaptureBonus =
            getClanPassiveBonusPct(clanState.activeClan, 'capture_rate') / 100;
          const vipCaptureBonus = (activeVipTierDef?.captureBonusPct ?? 0) / 100;
          const catchChance =
            usedBallKey === 'master'
              ? 0.95
              : Math.max(
                  0.18,
                  Math.min(
                    0.85,
                    0.16 + mult * 0.08 + captureBoostBonus + clanCaptureBonus + vipCaptureBonus
                  )
                );
          winnerCaptured = Math.random() <= catchChance;
        }

        if (currentZoneRef.current.id === 'world_boss_arena') {
          addBallThrowEffect({
            ball: usedBallKey,
            startX: heroPosRef.current.x,
            startY: heroPosRef.current.y,
            targetX: killedBoss.x,
            targetY: killedBoss.y,
            captured: winnerCaptured,
          });
          soundEngine.playCatchSfx(winnerCaptured);
        }

        if (winnerCaptured) {
          const grantsRainbow = usedBallKey === 'premier';
          const capturedBoss = normalizeCreature(
            createCreatureInstance(killedBoss.speciesSlug, killedBoss.level, {
              isShiny: true,
              hasRainbowGlow: grantsRainbow,
              caughtBall: usedBallKey,
              rarity: 'LEGENDARIO',
              rarityBonusPct: killedBoss.rarityBonusPct,
              ivs: killedBoss.ivs,
              geneticsPct: killedBoss.geneticsPct,
              inTeam: team.length < 6,
            })
          );
          setCreatures((prev) => {
            const nextList = [...prev, capturedBoss];
            setMailbox((prevMail) => mergeEvolutionMails(prevMail, nextList));
            return nextList;
          });
          setShinyDiscoveredSpecies((prev) => new Set(prev).add(killedBoss.speciesSlug));
          trackMissionEvent((m) => ({
            ...m,
            totalCaptures: m.totalCaptures + 1,
            daily: { ...m.daily, captures: m.daily.captures + 1 },
          }));
          if (clanState.activeClan) {
            setClanState((prev) => {
              const normC = ensureCurrentClanWeekly(prev);
              if (!normC.activeClan) return normC;
              return {
                ...normC,
                weekly: {
                  ...normC.weekly!,
                  captures: (normC.weekly?.captures ?? 0) + 1,
                },
              };
            });
          }
          pushChat(
            'Evento Boss',
            'Botín',
            `¡TOP #1 DE DAÑO! Atrapaste a ${sp.name} Legendario Shiny (Nv.${killedBoss.level}) + 35.000 Oro + 3 Ultra + 1 Premier.`
          );
        } else {
          pushChat(
            'Evento Boss',
            'Sistema',
            `¡Lograste el Top #1 de daño ante ${sp.name} Shiny, pero escapó de la Poké Ball! (+35.000 Oro + 3 Ultra + 1 Premier)`
          );
        }
      } else if (participated) {
        const rewardMsg = isTop3
          ? '+24.000 Oro y +2 Ultra Balls'
          : '+18.000 Oro y +1 Ultra Ball';
        pushChat(
          'Evento Boss',
          'Botín',
          `¡Boss Mundial ${sp.name} Shiny derrotado! Top #1: ${
            serverResolved?.winnerName ?? topWinner?.name ?? 'Aliado'
          }. Recibiste ${rewardMsg}.`
        );
      }

      if (participated || serverResolved) {
        pushWildBanner({
          slug: sp.slug,
          name: sp.name,
          kind: 'defeat',
          isShiny: true,
          message:
            isLocalWinner && winnerCaptured
              ? `¡Top #1! Capturaste a ${sp.name} Shiny. Regresando a Villa Brisa en 2.5s...`
              : `¡${sp.name} Shiny derrotado! Top #1: ${
                  serverResolved?.winnerName ?? topWinner?.name ?? 'Aliado'
                }. Regreso en 2.5s...`,
        });
      }

      const nextMeta: WorldBossCycleMeta = {
        rotationIndex: (worldBossCycleMetaRef.current.rotationIndex + 1) % WORLD_BOSS_ROTATION_SLUGS.length,
        completedCycleKeys: Array.from(
          new Set([...worldBossCycleMetaRef.current.completedCycleKeys, resolvedCycleKey])
        ).slice(-16),
      };
      if (!serverResolved) {
        setWorldBossCycleMeta(nextMeta);
        persistWorldBossCycleMeta(nextMeta);
      }

      setWorldBossState((prev) => ({
        ...prev,
        ...(serverResolved ?? {}),
        status: 'ended',
        endedAt: serverResolved?.endedAt ?? now,
        winnerSessionId: serverResolved?.winnerSessionId ?? topWinner?.trainerId,
        winnerName: serverResolved?.winnerName ?? topWinner?.name ?? playerNameRef.current,
        winnerCaptured,
        leaderboard: board,
      }));

      if (worldBossReturnTimerRef.current !== null) {
        window.clearTimeout(worldBossReturnTimerRef.current);
      }
      worldBossReturnTimerRef.current = window.setTimeout(() => {
        worldBossReturnTimerRef.current = null;
        if (currentZoneRef.current.id === 'world_boss_arena') {
          handleSelectZoneRef.current('villa_brisa');
        }
        setWorldBossRaiders([]);
        if (!serverResolved && !worldBossStateRef.current.isAuthoritative) {
          const nextSched = computeWorldBossScheduleState(Date.now(), nextMeta);
          setWorldBossState({
            ...nextSched,
            leaderboard: [],
          });
        }
      }, 2500);
    },
    [
      activeBoosts.capture,
      activeVipTierDef?.captureBonusPct,
      addBallThrowEffect,
      awardPassExp,
      clanState.activeClan,
      helper.selectedBall,
      inventory.balls,
      pushChat,
      pushWildBanner,
      team.length,
      trackMissionEvent,
    ]
  );
  const completeWorldBossDefeatRef = useRef(completeWorldBossDefeat);
  completeWorldBossDefeatRef.current = completeWorldBossDefeat;

  const handleCastSkill = useCallback(
    (slotIdx: number, isAuto = false) => {
      if (!activeCreature || activeCreature.hp <= 0 || currentZone.isSafeHub)
        return;
      if (currentZone.id === 'world_boss_arena' && worldBossStateRef.current.status !== 'active') {
        if (!isAuto) {
          addFloatText(
            companionPosRef.current.x,
            companionPosRef.current.y - 38,
            'Esperando inicio del Boss...',
            '#fbbf24'
          );
        }
        return;
      }
      const nowPerf = performance.now();
      if (isAuto && nowPerf - lastHeroManualMoveAtRef.current < 400) {
        return;
      }
      const sp = POKEMON_BY_SLUG[activeCreature.speciesSlug];
      if (!sp) return;
      const skills = getCreatureCombatSkills(activeCreature, sp);
      const skill = skills[slotIdx];
      if (!skill) return;
      if (
        (skillReadyAtRef.current[slotIdx] ?? 0) > nowPerf ||
        (skillCooldowns[slotIdx] ?? 0) > 0
      )
        return;

      let target = wildMonsters.find(
        (m) => m.uid === targetMonsterId && m.hp > 0 && m.respawnAt === 0
      );
      if (target) {
        const targetHeroDist = Math.hypot(
          target.x - heroPosRef.current.x,
          target.y - heroPosRef.current.y
        );
        const maxHeroLeash =
          currentZone.id === 'world_boss_arena'
            ? 310
            : currentZone.isLegendaryZone
              ? 255
              : 210;
        if (targetHeroDist > maxHeroLeash) {
          target = undefined;
          setTargetMonsterId(null);
          if (nowPerf - lastHeroManualMoveAtRef.current < 500) {
            return;
          }
        }
      }
      if (!target) {
        if (nowPerf - lastHeroManualMoveAtRef.current < 400) {
          return;
        }
        let bestDist =
          currentZone.id === 'world_boss_arena'
            ? 220
            : currentZone.isLegendaryZone
              ? 175
              : 135;
        for (const m of wildMonsters) {
          if (m.hp <= 0 || m.respawnAt > 0) continue;
          const d = Math.hypot(
            m.x - heroPosRef.current.x,
            m.y - heroPosRef.current.y
          );
          if (d < bestDist) {
            bestDist = d;
            target = m;
          }
        }
        if (target) setTargetMonsterId(target.uid);
      }
      if (!target) return;

      const isBigBossTarget =
        currentZone.id === 'world_boss_arena' ||
        Boolean(currentZone.isLegendaryZone && target.speciesSlug === currentZone.legendarySlug);

      // Enforce attack range from companion (~128px normal, wider hitbox for big Boss/Legendary sprites)
      const compToTargetDist = Math.hypot(
        target.x - companionPosRef.current.x,
        target.y - companionPosRef.current.y
      );
      const heroToTargetDist = Math.hypot(
        target.x - heroPosRef.current.x,
        target.y - heroPosRef.current.y
      );
      const maxCompDist = isBigBossTarget ? 185 : 150;
      const maxHeroDist = isBigBossTarget ? 235 : 190;
      if (compToTargetDist > maxCompDist || heroToTargetDist > maxHeroDist) {
        if (!isAuto) {
          addFloatText(
            companionPosRef.current.x,
            companionPosRef.current.y - 38,
            '¡Acércate (~2m)!',
            '#38bdf8'
          );
        }
        return;
      }

      const wildSp = POKEMON_BY_SLUG[target.speciesSlug];
      const activeStats = computeEquippedCreatureStats(activeCreature, sp);
      const cappedVel = Math.min(260, activeStats.vel);
      const hasValidCheri =
        activeCreature.berry === 'berry_cheri' &&
        (!activeCreature.berryExpiresAt || activeCreature.berryExpiresAt > Date.now());
      const hasteMult =
        Math.max(0.75, 1 - cappedVel / 1040) * (hasValidCheri ? 0.93 : 1);
      const minFloor = Math.max(1.3, Number((skill.cooldown * 0.68).toFixed(1)));
      const finalCooldown = Number(
        Math.max(minFloor, skill.cooldown * hasteMult).toFixed(1)
      );

      companionPosRef.current.lungeUntil = nowPerf + 220;
      skillReadyAtRef.current[slotIdx] = nowPerf + finalCooldown * 1000;

      setSkillCooldowns((prev) => {
        const next = [...prev, 0, 0, 0, 0].slice(0, 4);
        next[slotIdx] = finalCooldown;
        return next;
      });

      const nowEpoch = Date.now();
      const hasLifeOrb = activeCreature.equippedItems.includes('item_life_orb');
      const hasExpertBelt = activeCreature.equippedItems.includes('item_expert_belt');
      const offStat =
        skill.category === 'Especial' ? activeStats.spAtk : activeStats.atk;
      const stabMult = sp.elements.includes(skill.element) ? 1.2 : 1.0;
      const typeMult = wildSp
        ? getTypeEffectiveness(skill.element, wildSp.elements)
        : 1.0;
      const weatherMult = getElementWeatherMultiplier(
        skill.element,
        worldWeather.season,
        worldWeather.weather
      );
      const highCritSkill =
        skill.id === 'tm05' ||
        skill.id === 'tm29' ||
        skill.id === 'tm40' ||
        skill.id === 'hoja_afilada' ||
        skill.id === 'roca_afilada' ||
        skill.id === 'garra_umb';
      const isCrit = Math.random() < ((highCritSkill ? 0.38 : 0.2) + (hasExpertBelt ? 0.1 : 0));
      soundEngine.playAttackSfx(skill.element, isCrit);
      const rawAttack =
        skill.power * 0.68 + offStat * 1.05 + activeCreature.level * 1.85;
      const levelGap = target.level - activeCreature.level;
      const levelMult =
        levelGap > 0
          ? Math.max(0.12, 1 / (1 + levelGap * 0.095))
          : Math.min(1.65, 1 + -levelGap * 0.025);
      const mitigation = Math.max(
        0.45,
        100 / (100 + target.statPower.def * 0.55)
      );
      const lifeOrbMult = hasLifeOrb ? 1.28 : 1.0;
      const expertBeltMult = hasExpertBelt && typeMult > 1 ? 1.22 : 1.0;
      const targetAfflicted =
        Boolean(target.statusEffect) || (target.debuffUntil ?? 0) > nowEpoch;
      const hexBonusMult =
        skill.id === 'tm37' && targetAfflicted ? 1.25 : 1.0;

      const activeBurnMult =
        activeCreature.statusEffect === 'burn' && skill.category === 'Físico'
          ? 0.85
          : 1;
      const collectionDmgMult = 1 + collectionBonusesRef.current.damageBonusPct / 100;
      const baseDmg =
        typeMult === 0
          ? 0
          : Math.max(
              4,
              Math.round(
                rawAttack *
                  stabMult *
                  typeMult *
                  weatherMult *
                  mitigation *
                  levelMult *
                  lifeOrbMult *
                  expertBeltMult *
                  hexBonusMult *
                  activeBurnMult *
                  collectionDmgMult *
                  (isCrit ? 1.55 : 1) *
                  (0.92 + Math.random() * 0.16)
              )
            );

      addCombatEffect(
        target.x,
        target.y,
        skill.element,
        skill.targeting === 'Área' ? 660 : 500,
        {
          skillId: skill.id,
          skillName: skill.name,
          targeting: skill.targeting,
          category: skill.category,
          sourceX: companionPosRef.current.x,
          sourceY: companionPosRef.current.y,
        }
      );

      if (typeMult === 0) {
        addFloatText(target.x, target.y - 42, 'Inmune x0', '#94a3b8');
      } else {
        const effSuffix =
          typeMult >= 2
            ? ` · x${typeMult} ¡Eficaz!`
            : typeMult < 1
              ? ` · x${typeMult}`
              : '';
        addFloatText(
          target.x,
          target.y - 42,
          isCrit
            ? `¡${baseDmg.toLocaleString('es-ES')}!${effSuffix}`
            : `${baseDmg.toLocaleString('es-ES')}${effSuffix}`,
          typeMult >= 2
            ? '#34d399'
            : isCrit
              ? '#fbbf24'
              : ELEMENT_COLORS[skill.element].hex,
          isCrit || typeMult >= 2
        );
      }

      if (skill.id === 'tm02' && baseDmg > 0) {
        const drainHeal = Math.max(4, Math.round(baseDmg * 0.3));
        setCreatures((prev) =>
          prev.map((c) =>
            c.uid === activeCreature.uid
              ? { ...c, hp: Math.min(c.maxHp, c.hp + drainHeal) }
              : c
          )
        );
        addCombatEffect(
          companionPosRef.current.x,
          companionPosRef.current.y,
          'HEAL',
          420
        );
        addFloatText(
          companionPosRef.current.x,
          companionPosRef.current.y - 40,
          `+${drainHeal} Drenado`,
          '#34d399',
          true
        );
      }

      if (hasLifeOrb && baseDmg > 0) {
        const recoil = Math.max(1, Math.round(activeCreature.maxHp * 0.03));
        setCreatures((prev) =>
          prev.map((c) =>
            c.uid === activeCreature.uid
              ? { ...c, hp: Math.max(1, c.hp - recoil) }
              : c
          )
        );
      }

      // Splash AoE damage for Área skills/MTs on up to 3 nearby wild enemies
      const splashDmgMap = new Map<string, number>();
      if (skill.targeting === 'Área' && baseDmg > 0) {
        let splashHits = 0;
        for (const m of wildMonsters) {
          if (
            m.uid === target.uid ||
            m.hp <= 1 ||
            m.respawnAt > 0 ||
            Math.hypot(m.x - target.x, m.y - target.y) > 165
          ) {
            continue;
          }
          const mSp = POKEMON_BY_SLUG[m.speciesSlug];
          const mTypeMult = mSp ? getTypeEffectiveness(skill.element, mSp.elements) : 1;
          if (mTypeMult === 0) continue;
          const splash = Math.max(2, Math.round(baseDmg * 0.52 * (mTypeMult / Math.max(0.5, typeMult))));
          splashDmgMap.set(m.uid, splash);
          addFloatText(
            m.x,
            m.y - 38,
            `${splash.toLocaleString('es-ES')} (Área)`,
            ELEMENT_COLORS[skill.element].hex
          );
          splashHits += 1;
          if (splashHits >= 3) break;
        }
      }

      const isWorldBossHit = currentZone.id === 'world_boss_arena';
      const isWsWorldBossAuthoritative =
        isWorldBossHit &&
        Boolean(
          wsRef.current &&
            wsRef.current.readyState === WebSocket.OPEN &&
            worldBossStateRef.current.isAuthoritative
        );
      const nextHp = isWsWorldBossAuthoritative
        ? Math.max(1, target.hp - baseDmg)
        : Math.max(0, target.hp - baseDmg);
      const defeated = nextHp === 0;

      let newlyInflictedStatus: StatusAilment | null = null;
      if (!defeated && baseDmg > 0 && !target.statusEffect && wildSp) {
        const burnChance =
          skill.id === 'tm06' || skill.id === 'tm07' ? 0.26 : 0.18;
        const poisonChance =
          skill.id === 'tm24' || skill.id === 'tm25' ? 0.28 : 0.2;
        if (
          skill.element === 'FUEGO' &&
          canInflictStatus(wildSp.elements, 'burn') &&
          Math.random() < burnChance
        ) {
          newlyInflictedStatus = 'burn';
          addFloatText(target.x, target.y - 58, '¡QUEMADURA!', '#fb923c', true);
        } else if (
          skill.element === 'VENENO' &&
          canInflictStatus(wildSp.elements, 'poison') &&
          Math.random() < poisonChance
        ) {
          newlyInflictedStatus = 'poison';
          addFloatText(target.x, target.y - 58, '¡ENVENENADO!', '#c084fc', true);
        }
      }

      const isSlowDebuffSkill =
        skill.id === 'tm26' ||
        skill.id === 'tm22' ||
        skill.id === 'tm23' ||
        skill.id === 'tm31' ||
        skill.id === 'tm47' ||
        skill.id === 'tm19';
      let nextDebuffUntil =
        (target.debuffUntil ?? 0) > nowEpoch ? target.debuffUntil : undefined;
      if (!defeated && baseDmg > 0 && isSlowDebuffSkill) {
        nextDebuffUntil = nowEpoch + STAT_DEBUFF_DURATION_MS;
        addFloatText(target.x, target.y - 68, '¡-20% ATQ/VEL (5.5s)!', '#38bdf8', true);
      }

      const activeWildStatusValid =
        target.statusEffect && (!target.statusUntil || target.statusUntil > nowEpoch)
          ? target.statusEffect
          : null;
      const nextWildStatus = defeated
        ? null
        : newlyInflictedStatus ?? activeWildStatusValid;
      const nextWildStatusUntil = defeated
        ? undefined
        : newlyInflictedStatus
          ? nowEpoch +
            (newlyInflictedStatus === 'burn' ? BURN_DURATION_MS : POISON_DURATION_MS)
          : activeWildStatusValid
            ? target.statusUntil
            : undefined;

      const effectiveBossDmg = isWorldBossHit ? Math.min(target.hp, baseDmg) : 0;

      if (isWorldBossHit && !isWsWorldBossAuthoritative) {
        worldBossLastKnownHpRef.current = {
          hp: nextHp,
          maxHp: target.maxHp,
          level: target.level,
        };
      }

      const critUntil = isCrit ? performance.now() + 260 : 0;
      setWildMonsters((prev) =>
        prev.map((m) => {
          if (m.uid === target!.uid) {
            return {
              ...m,
              hp: nextHp,
              attackedByPlayer: true,
              statusEffect: nextWildStatus,
              statusUntil: nextWildStatusUntil,
              debuffUntil: defeated ? undefined : nextDebuffUntil,
              hitFlashUntil: performance.now() + 180,
              critImpactUntil: isCrit ? critUntil : m.critImpactUntil,
              defeatedAt: defeated ? nowEpoch : undefined,
              captureUntil: defeated && !isWorldBossHit ? nowEpoch + 6500 : undefined,
              captureAttempted: defeated ? (isWorldBossHit ? true : false) : m.captureAttempted,
              respawnAt: 0,
            };
          }
          const spSplash = splashDmgMap.get(m.uid);
          if (spSplash) {
            return {
              ...m,
              hp: Math.max(1, m.hp - spSplash),
              attackedByPlayer: true,
              debuffUntil: isSlowDebuffSkill
                ? nowEpoch + STAT_DEBUFF_DURATION_MS
                : m.debuffUntil,
              hitFlashUntil: performance.now() + 180,
              critImpactUntil: isCrit ? critUntil : m.critImpactUntil,
            };
          }
          return m;
        })
      );

      let latestBossBoard: WorldBossDamageEntry[] | undefined;
      if (isWorldBossHit && effectiveBossDmg > 0) {
        if (isWsWorldBossAuthoritative && wsRef.current) {
          try {
            wsRef.current.send(
              JSON.stringify({
                type: 'world_boss:hit',
                payload: {
                  sessionId: wsSessionIdRef.current,
                  cycleKey: worldBossStateRef.current.cycleKey,
                  name: playerNameRef.current,
                  damage: effectiveBossDmg,
                  element: skill.element,
                  skillName: skill.name,
                  isCrit,
                  sourceX: companionPosRef.current.x,
                  sourceY: companionPosRef.current.y,
                  outfit: heroOutfit,
                  gender: heroGender,
                  vipTier: activeVipTierRef.current,
                  clanTag: clanState.activeClan?.tag,
                },
              })
            );
          } catch {
            // ignore socket send error
          }
        } else {
          const curBoard = worldBossStateRef.current.leaderboard;
          const hasPlayer = curBoard.some((e) => e.trainerId === 'player' || e.isPlayer);
          latestBossBoard = hasPlayer
            ? curBoard.map((e) =>
                e.trainerId === 'player' || e.isPlayer
                  ? { ...e, name: playerNameRef.current, damage: e.damage + effectiveBossDmg }
                  : e
              )
            : [
                ...curBoard,
                {
                  trainerId: 'player',
                  name: playerNameRef.current,
                  damage: effectiveBossDmg,
                  isPlayer: true,
                  outfit: heroOutfit,
                  gender: heroGender,
                  vipTier: activeVipTierRef.current,
                },
              ];
          setWorldBossState((prev) => ({
            ...prev,
            leaderboard: latestBossBoard!,
          }));
        }
      }

      if (defeated && isWorldBossHit && !isWsWorldBossAuthoritative) {
        completeWorldBossDefeatRef.current(
          { ...target, hp: 0 },
          latestBossBoard
        );
        return;
      }

      if (defeated) {
        sashConsumedTargetsRef.current.delete(target.uid);
        setDiscoveredSpecies((prev) => new Set(prev).add(target!.speciesSlug));
        const guildScale = 1 + (guildState.guildLevel - 1) * 0.04;
        const clanGoldMult =
          1 + getClanPassiveBonusPct(clanState.activeClan, 'gold_hunt') / 100;
        const clanExpMult =
          1 + getClanPassiveBonusPct(clanState.activeClan, 'exp_boost') / 100;
        const seasonGoldMult = worldWeather.season.id === 'summer' ? 1.05 : 1;
        const seasonExpMult =
          1 +
          worldWeather.season.expBonusPct / 100 +
          (worldWeather.weather.id === 'clear' ? 0.03 : 0);
        const weatherDropMult =
          1 +
          (worldWeather.season.dropBonusPct +
            (worldWeather.weather.id === 'rain' ? 4 : 0)) /
            100;

        const vipGoldMult = 1 + (activeVipTierDef?.goldBonusPct ?? 0) / 100;
        const vipExpMult = 1 + (activeVipTierDef?.expBonusPct ?? 0) / 100;
        const collectionGoldMult = 1 + collectionBonusesRef.current.goldBonusPct / 100;
        const collectionExpMult = 1 + collectionBonusesRef.current.expBonusPct / 100;
        const goldBonusMult =
          (guildState.joinedGuildId === 'orden_kanto' ? 1.12 * guildScale : 1) *
          clanGoldMult *
          seasonGoldMult *
          vipGoldMult *
          collectionGoldMult;
        const expBonusMult =
          (guildState.joinedGuildId === 'orden_kanto' ? 1.1 * guildScale : 1) *
          clanExpMult *
          seasonExpMult *
          vipExpMult *
          collectionExpMult;
        const stoneDropMult =
          (guildState.joinedGuildId === 'guardianes_johto'
            ? 1.15 * guildScale
            : 1) * weatherDropMult;

        const pokeExpBoostMult =
          activeBoosts.poke_exp && activeBoosts.poke_exp.expiresAt > nowEpoch ? 2 : 1;
        const trainerExpBoostMult =
          activeBoosts.trainer_exp && activeBoosts.trainer_exp.expiresAt > nowEpoch ? 2 : 1;

        const goldDrop = Math.round(target.statPower.goldDrop * goldBonusMult);
        const expGain = Math.max(
          1,
          Math.round(target.statPower.expGain * expBonusMult * pokeExpBoostMult * 0.78)
        );
        setGold((g) => g + goldDrop);
        awardPassExp(3);
        trackMissionEvent((m) => ({
          ...m,
          totalDefeats: m.totalDefeats + 1,
          daily: { ...m.daily, defeats: m.daily.defeats + 1 },
        }));
        if (clanState.activeClan) {
          setClanState((prev) => {
            const normC = ensureCurrentClanWeekly(prev);
            if (!normC.activeClan) return normC;
            const nextExp = normC.activeClan.exp + 10;
            const nextLv = computeClanEffectiveLevel(
              nextExp,
              normC.activeClan.members.length
            ).level;
            return {
              ...normC,
              contributionPoints: normC.contributionPoints + 10,
              weekly: {
                ...normC.weekly!,
                wildDefeats: (normC.weekly?.wildDefeats ?? 0) + 1,
              },
              activeClan: {
                ...normC.activeClan,
                exp: nextExp,
                level: nextLv,
                members: normC.activeClan.members.map((m) =>
                  m.isPlayer
                    ? { ...m, level: playerLevel, contribution: m.contribution + 10 }
                    : m
                ),
              },
            };
          });
        }

        const lvRatio = Math.max(
          0.25,
          Math.min(2.2, target.level / Math.max(1, playerLevel))
        );
        const rarityFactor =
          target.rarity === 'LEGENDARIO'
            ? 1.45
            : target.rarity === 'ÉPICO'
              ? 1.25
              : target.rarity === 'RARO'
                ? 1.12
                : 1.0;
        const highLvDamp = Math.max(0.32, 1 / (1 + playerLevel / 65));
        const trainerExpGain = Math.max(
          1,
          Math.round(4.5 * lvRatio * rarityFactor * highLvDamp * trainerExpBoostMult)
        );
        let nextEp = playerExpPct + trainerExpGain;
        let levelsGained = 0;
        while (nextEp >= 100) {
          nextEp -= 100;
          levelsGained += 1;
        }
        setPlayerExpPct(nextEp);
        if (levelsGained > 0) {
          soundEngine.playLevelUpSfx();
          setPlayerLevel((lv) => {
            const updated = lv + levelsGained;
            if (lv < 120 && updated >= 120) {
              pushChat(
                'Atlas',
                'Sistema',
                '¡Has alcanzado Entrenador Nv. 120! Ya puedes viajar a la Región Johto (Gen 2 · Nv. 120+) en el Atlas.'
              );
            }
            if (lv < 180 && updated >= 180) {
              pushChat(
                'Atlas',
                'Sistema',
                '¡Has alcanzado Entrenador Nv. 180! Ya puedes viajar a la Región Hoenn (Gen 3 · Nv. 220+) en el Atlas.'
              );
            }
            return updated;
          });
        }

        const deployedOtherCount = creatures.filter(
          (c) => c.inTeam && c.uid !== activeCreature.uid && c.hp > 0
        ).length;
        const sharedTeamExpEach =
          deployedOtherCount > 0
            ? Math.max(1, Math.round((expGain * 0.3) / deployedOtherCount))
            : 0;

        setCreatures((prev) => {
          const otherAliveCount = prev.filter(
            (c) => c.inTeam && c.uid !== activeCreature.uid && c.hp > 0
          ).length;
          const teamShareEach =
            otherAliveCount > 0
              ? Math.max(1, Math.round((expGain * 0.3) / otherAliveCount))
              : 0;

          const updated = prev.map((c) => {
            const isLeader = c.uid === activeCreature.uid;
            const isDeployedShareTarget = !isLeader && c.inTeam && c.hp > 0;
            const gained = isLeader ? expGain : isDeployedShareTarget ? teamShareEach : 0;
            if (gained <= 0) return c;

            const cSp = POKEMON_BY_SLUG[c.speciesSlug];
            if (!cSp) return c;
            let newExp = c.exp + gained;
            let newLv = c.level;
            let newNext = c.nextExp;
            let extraPts = 0;
            while (newExp >= newNext) {
              newExp -= newNext;
              newLv += 1;
              newNext = Math.round(120 * Math.pow(newLv, 1.35));
              extraPts += 1;
            }
            const nextDraft: CreatureInstance = {
              ...c,
              level: newLv,
              exp: newExp,
              nextExp: newNext,
              availableAttrPoints: c.availableAttrPoints + extraPts,
            };
            const nextCalc = computeEquippedCreatureStats(nextDraft, cSp);
            const newMaxHp = Math.max(72, nextCalc.ps * 3 + newLv * 10 + 18);
            return {
              ...nextDraft,
              maxHp: newMaxHp,
              hp: extraPts > 0 ? newMaxHp : c.hp,
            };
          });
          setMailbox((prevMail) => mergeEvolutionMails(prevMail, updated));
          return updated;
        });

        const dropNotices: string[] = [];
        let ballDropKey: BallKind | null = null;
        const candidateBallKey: BallKind =
          wildSp && wildSp.bst >= 520
            ? 'premier'
            : wildSp && wildSp.bst >= 440
              ? 'ultra'
              : wildSp && wildSp.bst >= 360
                ? 'great'
                : 'poke';
        const ballDropChance = candidateBallKey === 'poke' ? 0.08 : 0.22;
        if (Math.random() < ballDropChance) {
          ballDropKey = candidateBallKey;
          dropNotices.push(`+1 ${BALL_CONFIG[ballDropKey].label}`);
        }
        const gotPotion = Math.random() < 0.3;
        if (gotPotion) dropNotices.push('+1 Poción');

        const essenceElement: ElementType | null =
          wildSp && Math.random() < 0.045 ? wildSp.elements[0] : null;
        if (essenceElement) {
          dropNotices.push(`+1 Esencia ${essenceElement}`);
        }

        let stoneDropId: EvoStoneId | null = null;
        const stoneBaseChance =
          (target.rarity === 'LEGENDARIO'
            ? 0.22
            : target.rarity === 'ÉPICO'
              ? 0.14
              : 0.06) * stoneDropMult;
        if (wildSp && Math.random() < stoneBaseChance) {
          stoneDropId = elementToStoneId(wildSp.elements[0]);
          dropNotices.push(`+1 ${EVO_STONES_CATALOG[stoneDropId].name}`);
        }

        let shinyStoneDropped = false;
        const isTargetShiny = Boolean(target.isShiny || target.rarity === 'SHINY');
        const shinyStoneProb = isTargetShiny
          ? Math.min(0.10, 0.04 * stoneDropMult)
          : 0;
        if (shinyStoneProb > 0 && Math.random() < shinyStoneProb) {
          shinyStoneDropped = true;
          dropNotices.push('+1 Piedra Shiny');
        }

        let berryDropId: BerryId | null = null;
        if (Math.random() < 0.055) {
          berryDropId =
            BERRY_ORDER[Math.floor(Math.random() * BERRY_ORDER.length)];
          dropNotices.push(`+1 ${BERRIES_CATALOG[berryDropId].name}`);
        }

        // Caramelos Elementales por tipo (probabilidad reducida, solo drop de caza)
        let candyDropElement: ElementType | null = null;
        const candyDropChance =
          (target.rarity === 'LEGENDARIO' || isTargetShiny
            ? 0.18
            : target.rarity === 'ÉPICO'
              ? 0.12
              : target.rarity === 'RARO'
                ? 0.08
                : 0.05) * stoneDropMult;
        if (wildSp && Math.random() < candyDropChance) {
          candyDropElement =
            wildSp.elements[Math.floor(Math.random() * wildSp.elements.length)];
          dropNotices.push(`+1 Caramelo ${candyDropElement}`);
        }

        let tmDropId: string | null = null;
        const tmBaseChance =
          (target.rarity === 'LEGENDARIO'
            ? 0.12
            : target.rarity === 'ÉPICO'
              ? 0.055
              : target.rarity === 'RARO'
                ? 0.028
                : 0.014) * stoneDropMult;
        if (wildSp && Math.random() < tmBaseChance) {
          const rRoll = Math.random() * 100;
          const rolledRarity =
            target.rarity === 'LEGENDARIO'
              ? rRoll < 35
                ? 'NORMAL'
                : rRoll < 70
                  ? 'RARO'
                  : rRoll < 92
                    ? 'ÉPICO'
                    : 'LEGENDARIO'
              : rRoll < 60
                ? 'NORMAL'
                : rRoll < 87
                  ? 'RARO'
                  : rRoll < 97
                    ? 'ÉPICO'
                    : 'LEGENDARIO';

          const pickedTm = selectHuntTmDrop(
            wildSp.elements,
            rolledRarity,
            currentZoneRef.current.region === 'Hoenn' || wildSp.gen === 3
          );
          if (pickedTm) {
            tmDropId = pickedTm.id;
            dropNotices.push(`+1 ${pickedTm.code} ${pickedTm.name}`);
          }
        }

        const matDrop = wildSp
          ? rollProfessionMaterialDrop(
              wildSp.elements,
              target.rarity,
              isTargetShiny,
              stoneDropMult
            )
          : null;
        if (matDrop) {
          dropNotices.push(`+1 ${matDrop.name}`);
        }

        const santaCandyDrop: SantaCandyKind | null = wildSp
          ? rollSantaCandyDrop(wildSp.elements, santaEventRef.current, isTargetShiny)
          : null;
        if (santaCandyDrop) {
          const sDef = SANTA_CANDY_DEFS[santaCandyDrop];
          dropNotices.push(`+1 ${sDef.name} (Navidad)`);
          setSantaEvent((prev) => {
            const phaseReq =
              SANTA_EVENT_PHASES.find((p) => p.candyId === santaCandyDrop)?.requiredCount ?? 3;
            const curCnt = prev.candies[santaCandyDrop] ?? 0;
            if (curCnt >= phaseReq) return prev;
            return {
              ...prev,
              candies: {
                ...prev.candies,
                [santaCandyDrop]: Math.min(phaseReq, curCnt + 1),
              },
            };
          });
        }

        if (
          ballDropKey ||
          gotPotion ||
          essenceElement ||
          candyDropElement ||
          stoneDropId ||
          shinyStoneDropped ||
          berryDropId ||
          tmDropId ||
          matDrop
        ) {
          setInventory((inv) => {
            const nextStones = { ...inv.stones };
            if (stoneDropId) {
              nextStones[stoneDropId] = (nextStones[stoneDropId] ?? 0) + 1;
            }
            if (shinyStoneDropped) {
              nextStones.stone_shiny = (nextStones.stone_shiny ?? 0) + 1;
            }
            return {
              ...inv,
              potions: inv.potions + (gotPotion ? 1 : 0),
              balls: ballDropKey
                ? { ...inv.balls, [ballDropKey]: inv.balls[ballDropKey] + 1 }
                : inv.balls,
              essences: essenceElement
                ? {
                    ...inv.essences,
                    [essenceElement]: (inv.essences[essenceElement] ?? 0) + 1,
                  }
                : inv.essences,
              candies: candyDropElement
                ? {
                    ...createDefaultCandies(),
                    ...(inv.candies ?? {}),
                    [candyDropElement]:
                      (inv.candies?.[candyDropElement] ?? 0) + 1,
                  }
                : inv.candies,
              stones: stoneDropId || shinyStoneDropped ? nextStones : inv.stones,
              berries: berryDropId
                ? {
                    ...inv.berries,
                    [berryDropId]: (inv.berries[berryDropId] ?? 0) + 1,
                  }
                : inv.berries,
              tms: tmDropId
                ? { ...inv.tms, [tmDropId]: (inv.tms[tmDropId] ?? 0) + 1 }
                : inv.tms,
              materials: matDrop
                ? mergeMaterialSlots([
                    ...inv.materials,
                    {
                      id: matDrop.id,
                      name: matDrop.name,
                      rarity: matDrop.rarity,
                      description: matDrop.description,
                      count: 1,
                    },
                  ])
                : inv.materials,
            };
          });
        }

        const teamShareNote =
          sharedTeamExpEach > 0 ? ` · +${sharedTeamExpEach} EXP Equipo` : '';
        const dropItemsCount =
          (ballDropKey ? 1 : 0) +
          (gotPotion ? 1 : 0) +
          (essenceElement ? 1 : 0) +
          (candyDropElement ? 1 : 0) +
          (stoneDropId ? 1 : 0) +
          (shinyStoneDropped ? 1 : 0) +
          (berryDropId ? 1 : 0) +
          (tmDropId ? 1 : 0) +
          (matDrop ? 1 : 0) +
          (santaCandyDrop ? 1 : 0);
        const totalPokeExpEarned = expGain + sharedTeamExpEach * deployedOtherCount;
        const freshDrops: HuntSessionDropEntry[] = [];
        if (ballDropKey) {
          freshDrops.push({
            id: ballDropKey,
            label: BALL_CONFIG[ballDropKey].label,
            count: 1,
            kind: 'ball',
          });
        }
        if (gotPotion) {
          freshDrops.push({
            id: 'potion',
            label: 'Poción',
            count: 1,
            kind: 'potion',
          });
        }
        if (essenceElement) {
          freshDrops.push({
            id: `essence_${essenceElement}`,
            label: `Esencia ${essenceElement}`,
            count: 1,
            kind: 'essence',
            element: essenceElement,
          });
        }
        if (candyDropElement) {
          freshDrops.push({
            id: `candy_${candyDropElement}`,
            label: `Caramelo ${candyDropElement}`,
            count: 1,
            kind: 'candy',
            element: candyDropElement,
          });
        }
        if (stoneDropId) {
          freshDrops.push({
            id: stoneDropId,
            label: EVO_STONES_CATALOG[stoneDropId].name,
            count: 1,
            kind: 'stone',
          });
        }
        if (shinyStoneDropped) {
          freshDrops.push({
            id: 'stone_shiny',
            label: 'Piedra Shiny',
            count: 1,
            kind: 'stone',
          });
        }
        if (berryDropId) {
          freshDrops.push({
            id: berryDropId,
            label: BERRIES_CATALOG[berryDropId].name,
            count: 1,
            kind: 'berry',
          });
        }
        if (tmDropId && TM_BY_ID[tmDropId]) {
          freshDrops.push({
            id: tmDropId,
            label: `${TM_BY_ID[tmDropId].code} ${TM_BY_ID[tmDropId].name}`,
            count: 1,
            kind: 'tm',
            element: TM_BY_ID[tmDropId].element,
          });
        }
        if (matDrop) {
          freshDrops.push({
            id: matDrop.id,
            label: matDrop.name,
            count: 1,
            kind: 'material',
          });
        }
        if (santaCandyDrop) {
          freshDrops.push({
            id: santaCandyDrop,
            label: SANTA_CANDY_DEFS[santaCandyDrop].name,
            count: 1,
            kind: 'santa_candy',
            element: SANTA_CANDY_DEFS[santaCandyDrop].stolenByType,
          });
        }

        setHuntSessionStats((prev) => {
          if (!prev) return prev;
          const nextDropMap: Record<string, HuntSessionDropEntry> = {
            ...(prev.dropItems ?? {}),
          };
          for (const d of freshDrops) {
            const cur = nextDropMap[d.id];
            nextDropMap[d.id] = cur
              ? { ...cur, count: cur.count + d.count }
              : d;
          }
          return {
            ...prev,
            goldEarned: prev.goldEarned + goldDrop,
            pokeExpEarned: prev.pokeExpEarned + totalPokeExpEarned,
            trainerExpEarned: prev.trainerExpEarned + trainerExpGain,
            dropsCount: prev.dropsCount + dropItemsCount,
            defeatedCount: prev.defeatedCount + 1,
            dropItems: nextDropMap,
          };
        });
        addFloatText(
          target.x,
          target.y - 68,
          dropNotices.length > 0
            ? `+${goldDrop} Oro · ${dropNotices[0]}`
            : `+${goldDrop} Oro · +${expGain} EXP${teamShareNote}`,
          dropNotices.length > 0 ? '#fde047' : '#38bdf8'
        );
        if (
          (dropNotices.length > 0 || Math.random() < 0.3) &&
          wildSp
        ) {
          pushChat(
            'Combate',
            'Botín',
            `${activeCreature.nickname} derrotó a ${wildSp.name} Nv.${target.level} (+${goldDrop} Oro, +${expGain} EXP${sharedTeamExpEach > 0 ? `, +${sharedTeamExpEach} EXP/aliado` : ''}${dropNotices.length ? `, ${dropNotices.join(', ')}` : ''}).`
          );
        }
      }
    },
    [
      activeCreature,
      currentZone.id,
      currentZone.isSafeHub,
      skillCooldowns,
      wildMonsters,
      targetMonsterId,
      worldWeather.season,
      worldWeather.weather,
      playerLevel,
      playerExpPct,
      guildState,
      clanState.activeClan,
      heroOutfit,
      heroGender,
      addCombatEffect,
      addFloatText,
      awardPassExp,
      pushChat,
      trackMissionEvent,
    ]
  );

  // League, Arena, Guild & Mail Handlers
  const handleLeagueVictory = useCallback(
    (leader: LeagueLeaderDef) => {
      const firstWin = !arenaState.defeatedLeaderIds.includes(leader.id);
      setGold((g) => g + leader.rewardGold);
      setInventory((inv) => ({
        ...inv,
        potions: inv.potions + leader.rewardPotions,
        superPotions: (inv.superPotions ?? 0) + leader.rewardSuperPotions,
        statusHeals: {
          ...createDefaultStatusHeals(),
          ...(inv.statusHeals ?? {}),
          antidote: (inv.statusHeals?.antidote ?? 0) + leader.rewardAntidotes,
          burn_heal: (inv.statusHeals?.burn_heal ?? 0) + leader.rewardBurnHeals,
        },
        tms: {
          ...inv.tms,
          [leader.rewardTmId]: (inv.tms[leader.rewardTmId] ?? 0) + 1,
        },
      }));
      setArenaState((prev) => ({
        ...prev,
        defeatedLeaderIds: firstWin
          ? [...prev.defeatedLeaderIds, leader.id]
          : prev.defeatedLeaderIds,
      }));
      if (clanState.activeClan) {
        setClanState((prev) => {
          const normC = ensureCurrentClanWeekly(prev);
          if (!normC.activeClan) return normC;
          return {
            ...normC,
            weekly: {
              ...normC.weekly!,
              bossOrLeagueWins: (normC.weekly?.bossOrLeagueWins ?? 0) + 1,
            },
          };
        });
      }
      awardPassExp(10);
      const tmName = TM_BY_ID[leader.rewardTmId]
        ? `${TM_BY_ID[leader.rewardTmId].code} ${TM_BY_ID[leader.rewardTmId].name}`
        : leader.rewardTmId;
      const lootSummary = `+${leader.rewardGold.toLocaleString('es-ES')} Oro, ${leader.rewardPotions}× Poción, ${leader.rewardSuperPotions}× Súper Poción, ${leader.rewardAntidotes}× Antídoto, ${leader.rewardBurnHeals}× Antiquemadura y ${tmName}`;
      if (firstWin) {
        setMailbox((prev) => [
          {
            id: `league-${leader.id}-${Date.now()}`,
            title: `¡${leader.badgeName} obtenida ante ${leader.name}!`,
            sender: 'Alto Mando · Liga Pokémon',
            body: `Has derrotado a ${leader.name} (${leader.title}). Obtuviste ${lootSummary}.`,
            timestamp: new Date().toLocaleTimeString('es-ES', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            read: false,
            kind: 'league',
          },
          ...prev,
        ]);
      }
      pushChat(
        'Liga Pokémon',
        'Botín',
        `¡Venciste a ${leader.name}! Ganaste ${leader.badgeName}, ${lootSummary}.`
      );
    },
    [arenaState.defeatedLeaderIds, awardPassExp, pushChat]
  );

  const creditItemToInventory = useCallback(
    (
      inv: InventoryState,
      category: Exclude<MarketListing['category'], 'pokemon'>,
      itemId: string,
      qty: number
    ): InventoryState => {
      if (category === 'ball') {
        const bk = itemId as BallKind;
        return {
          ...inv,
          balls: { ...inv.balls, [bk]: (inv.balls[bk] ?? 0) + qty },
        };
      }
      if (category === 'potion') {
        if (itemId === 'potion') return { ...inv, potions: inv.potions + qty };
        if (itemId === 'super_potion') {
          return { ...inv, superPotions: (inv.superPotions ?? 0) + qty };
        }
        if (itemId === 'revive_50' || itemId === 'revive_100') {
          return {
            ...inv,
            revives: {
              ...createDefaultRevives(),
              ...(inv.revives ?? {}),
              [itemId]: (inv.revives?.[itemId] ?? 0) + qty,
            },
          };
        }
        if (itemId === 'antidote' || itemId === 'burn_heal') {
          return {
            ...inv,
            statusHeals: {
              ...createDefaultStatusHeals(),
              ...(inv.statusHeals ?? {}),
              [itemId]: (inv.statusHeals?.[itemId] ?? 0) + qty,
            },
          };
        }
        return inv;
      }
      if (category === 'stone') {
        if (itemId === 'master_key') {
          return { ...inv, masterKeys: inv.masterKeys + qty };
        }
        const sid = itemId as EvoStoneId;
        return {
          ...inv,
          stones: { ...inv.stones, [sid]: (inv.stones[sid] ?? 0) + qty },
        };
      }
      if (category === 'held') {
        const hid = itemId as HeldItemId;
        return {
          ...inv,
          heldItems: { ...inv.heldItems, [hid]: (inv.heldItems[hid] ?? 0) + qty },
        };
      }
      if (category === 'berry') {
        const bid = itemId as BerryId;
        return {
          ...inv,
          berries: { ...inv.berries, [bid]: (inv.berries[bid] ?? 0) + qty },
        };
      }
      if (category === 'tm') {
        return {
          ...inv,
          tms: { ...inv.tms, [itemId]: (inv.tms[itemId] ?? 0) + qty },
        };
      }
      if (category === 'essence') {
        const el = itemId as ElementType;
        return {
          ...inv,
          essences: { ...inv.essences, [el]: (inv.essences[el] ?? 0) + qty },
        };
      }
      const el = itemId as ElementType;
      return {
        ...inv,
        candies: {
          ...createDefaultCandies(),
          ...(inv.candies ?? {}),
          [el]: (inv.candies?.[el] ?? 0) + qty,
        },
      };
    },
    []
  );

  // Deliver completed real-player Market payouts & won auctions crash-safely
  useEffect(() => {
    if (!cloudUid || pendingMarketDeliveries.length === 0) return;
    const targetUid = cloudUid;
    const unseen = pendingMarketDeliveries.filter(
      (d) => !processedMarketDeliveryIdsRef.current.has(d.deliveryId)
    );
    if (unseen.length === 0) return;

    unseen.forEach((d) => processedMarketDeliveryIdsRef.current.add(d.deliveryId));

    let nextGold = goldRef.current;
    let nextGems = gemsRef.current;
    let nextCreatures = [...creaturesRef.current];
    let nextInventory = inventoryRef.current;
    let nextDiscovered = new Set(discoveredSpecies);
    let nextShiny = new Set(shinyDiscoveredSpecies);
    let nextSoldHistory = [...marketSoldHistoryRef.current];
    let nextMailbox = [...mailboxRef.current];
    const existingMailIds = new Set(nextMailbox.map((m) => m.id));
    const existingSoldIds = new Set(nextSoldHistory.map((s) => s.id));
    let anyChanged = false;

    for (const d of unseen) {
      const timeLabel = new Date(d.createdAtMs || Date.now()).toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      });
      if (d.kind === 'sale_payout') {
        const mailId = `mkt-payout-${d.deliveryId}`;
        const soldId = `mkt-sold-${d.deliveryId}`;
        if (!existingMailIds.has(mailId)) {
          if (d.currency === 'gold') nextGold += d.amount;
          else nextGems += d.amount;
          anyChanged = true;

          if (!existingSoldIds.has(soldId)) {
            existingSoldIds.add(soldId);
            nextSoldHistory = [
              {
                id: soldId,
                label: d.label,
                currency: d.currency,
                price: d.amount,
                buyer: d.senderName,
                at: timeLabel,
                saleMode: 'instant' as const,
              },
              ...nextSoldHistory,
            ].slice(0, 30);
          }

          existingMailIds.add(mailId);
          nextMailbox = [
            {
              id: mailId,
              title: `Venta Completada · ${d.label}`,
              sender: 'Market Global',
              body: `${d.senderName} compró tu ${d.label} en el Market por +${d.amount.toLocaleString('es-ES')} ${d.currency === 'gold' ? 'Oro' : 'Gemas Rosadas'}. El pago ya fue acreditado a tu cuenta.`,
              timestamp: timeLabel,
              read: false,
              kind: 'reward',
              rewardClaimed: true,
            },
            ...nextMailbox,
          ];
          pushChat(
            'Market',
            'Botín',
            `💰 ¡${d.senderName} compró tu ${d.label} en el Market por +${d.amount.toLocaleString('es-ES')} ${d.currency === 'gold' ? 'Oro' : 'Gemas Rosadas'}!`
          );
        }
      } else if (d.kind === 'auction_won') {
        const mailId = `mkt-win-${d.deliveryId}`;
        if (!existingMailIds.has(mailId)) {
          if (d.currency === 'gold') nextGold = Math.max(0, nextGold - d.amount);
          else nextGems = Math.max(0, nextGems - d.amount);
          anyChanged = true;

          if (d.pokemon) {
            const wonPoke = normalizeCreature({
              ...d.pokemon,
              uid: `mkt-auc-${d.deliveryId}-${Math.random().toString(36).slice(2, 6)}`,
              inTeam: false,
              locked: false,
            });
            nextCreatures = [...nextCreatures, wonPoke];
            nextDiscovered = new Set(nextDiscovered).add(wonPoke.speciesSlug);
            if (wonPoke.isShiny || wonPoke.hasRainbowGlow) {
              nextShiny = new Set(nextShiny).add(wonPoke.speciesSlug);
            }
          } else if (d.category && d.category !== 'pokemon' && d.itemId) {
            nextInventory = creditItemToInventory(
              nextInventory,
              d.category,
              d.itemId,
              Math.max(1, d.quantity ?? 1)
            );
          }

          existingMailIds.add(mailId);
          nextMailbox = [
            {
              id: mailId,
              title: `Subasta Ganada · ${d.label}`,
              sender: 'Casa de Subastas · Market Global',
              body: `Ganaste la subasta de ${d.label} de ${d.senderName} por ${d.amount.toLocaleString('es-ES')} ${d.currency === 'gold' ? 'Oro' : 'Gemas Rosadas'}. El premio ya fue entregado en tu cuenta.`,
              timestamp: timeLabel,
              read: false,
              kind: 'reward',
              rewardClaimed: true,
            },
            ...nextMailbox,
          ];
          pushChat(
            'Market',
            'Botín',
            `🏆 ¡Ganaste la subasta de ${d.label} de ${d.senderName} por ${d.amount.toLocaleString('es-ES')} ${d.currency === 'gold' ? 'Oro' : 'Gemas'}!`
          );
        }
      }
    }

    if (anyChanged) {
      goldRef.current = nextGold;
      gemsRef.current = nextGems;
      creaturesRef.current = nextCreatures;
      inventoryRef.current = nextInventory;
      marketSoldHistoryRef.current = nextSoldHistory;
      mailboxRef.current = nextMailbox;

      setGold(nextGold);
      setGems(nextGems);
      setCreatures(nextCreatures);
      setInventory(nextInventory);
      setDiscoveredSpecies(nextDiscovered);
      setShinyDiscoveredSpecies(nextShiny);
      setMarketSoldHistory(nextSoldHistory);
      setMailbox(nextMailbox);
      soundEngine.playRewardSfx();
    }

    void (async () => {
      let safeToAck = !anyChanged;
      if (anyChanged) {
        const payload: SavedGameState = {
          ...buildSavePayloadRef.current(),
          gold: nextGold,
          gems: nextGems,
          creatures: nextCreatures,
          inventory: nextInventory,
          discoveredSpecies: Array.from(nextDiscovered),
          shinyDiscoveredSpecies: Array.from(nextShiny),
          marketSoldHistory: nextSoldHistory,
          mailbox: nextMailbox,
        };
        if (currentAccountRef.current) {
          try {
            localStorage.setItem(
              getAccountSaveKey(
                currentAccountRef.current.username,
                selectedServer ?? 'official_beta'
              ),
              JSON.stringify(payload)
            );
          } catch {
            // ignore storage quota errors
          }
        }
        safeToAck = await syncSnapshotToCloud(targetUid, payload, { force: true });
      }

      if (!safeToAck || cloudUidRef.current !== targetUid) {
        unseen.forEach((d) => processedMarketDeliveryIdsRef.current.delete(d.deliveryId));
        return;
      }

      await Promise.allSettled(
        unseen.map((d) => markCloudMarketDeliveryClaimed(targetUid, d.deliveryId))
      );
    })();
  }, [
    cloudUid,
    creditItemToInventory,
    discoveredSpecies,
    pendingMarketDeliveries,
    pushChat,
    selectedServer,
    shinyDiscoveredSpecies,
    syncSnapshotToCloud,
  ]);

  const handleBuyMarketListing = useCallback(
    async (listingId: string) => {
      const actorUid = cloudUidRef.current ?? auth.currentUser?.uid;
      if (!actorUid) {
        const msg =
          'Inicia sesión con Google o correo verificado para comprar en el Market Global.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
        return;
      }
      if (marketActionBusyRef.current) return;

      const target = marketListings.find((l) => l.id === listingId);
      if (!target) {
        setMarketStatusNote({ ok: false, text: 'Esa publicación ya no está disponible.' });
        return;
      }
      if (target.sellerUid === actorUid || target.isPlayerSeller) {
        setMarketStatusNote({ ok: false, text: 'No puedes comprar tu propia publicación.' });
        return;
      }
      if (target.saleMode === 'auction') {
        setMarketStatusNote({ ok: false, text: 'Es una subasta: debes enviar una puja.' });
        return;
      }

      if (target.category === 'pokemon') {
        const curBoxCount = creaturesRef.current.filter((c) => !c.inTeam).length;
        if (curBoxCount >= maxBoxCapacityRef.current) {
          const msg = `Tu Caja de Reserva está llena (${curBoxCount}/${maxBoxCapacityRef.current}). Libera Pokémon o amplía con Mochilas en Tienda VIP.`;
          pushChat('Market', 'Sistema', msg);
          setMarketStatusNote({ ok: false, text: msg });
          return;
        }
      }

      if (target.currency === 'gold' && goldRef.current < target.price) {
        pushChat('Market', 'Sistema', 'No tienes suficiente Oro para comprar esa oferta.');
        setMarketStatusNote({ ok: false, text: 'No tienes suficiente Oro para comprar esa oferta.' });
        return;
      }
      if (target.currency === 'gems' && gemsRef.current < target.price) {
        pushChat('Market', 'Sistema', 'No tienes suficientes Gemas Rosadas para esa compra.');
        setMarketStatusNote({
          ok: false,
          text: 'No tienes suficientes Gemas Rosadas para esa compra.',
        });
        return;
      }

      marketActionBusyRef.current = true;
      setMarketActionBusy(true);
      setMarketStatusNote(null);

      try {
        const purchased = await buyCloudMarketListing({
          listingId,
          buyerUid: actorUid,
          buyerName: playerNameRef.current,
        });

        let nextGold = goldRef.current;
        let nextGems = gemsRef.current;
        if (purchased.currency === 'gold') nextGold = Math.max(0, nextGold - purchased.price);
        else nextGems = Math.max(0, nextGems - purchased.price);

        let nextCreatures = creaturesRef.current;
        let nextInventory = inventoryRef.current;
        let nextDiscovered = discoveredSpecies;
        let nextShiny = shinyDiscoveredSpecies;

        if (purchased.category === 'pokemon' && purchased.pokemon) {
          const cloned = normalizeCreature({
            ...purchased.pokemon,
            uid: `mkt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            inTeam: false,
            locked: false,
          });
          nextCreatures = [...nextCreatures, cloned];
          nextDiscovered = new Set(nextDiscovered).add(cloned.speciesSlug);
          if (cloned.isShiny || cloned.hasRainbowGlow) {
            nextShiny = new Set(nextShiny).add(cloned.speciesSlug);
          }
          creaturesRef.current = nextCreatures;
          setCreatures(nextCreatures);
          setDiscoveredSpecies(nextDiscovered);
          setShinyDiscoveredSpecies(nextShiny);
          const msg = `Compraste a ${cloned.nickname} (Nv.${cloned.level}) de ${purchased.sellerName} por ${purchased.price.toLocaleString('es-ES')} ${purchased.currency === 'gold' ? 'Oro' : 'Gemas'}.`;
          pushChat('Market', 'Botín', msg);
          setMarketStatusNote({ ok: true, text: msg });
        } else if (purchased.category !== 'pokemon' && purchased.itemId) {
          const qty = Math.max(1, purchased.quantity ?? 1);
          nextInventory = creditItemToInventory(
            nextInventory,
            purchased.category,
            purchased.itemId,
            qty
          );
          inventoryRef.current = nextInventory;
          setInventory(nextInventory);
          const msg = `Compraste ${purchased.itemLabel ?? purchased.itemId} x${qty} a ${purchased.sellerName} por ${purchased.price.toLocaleString('es-ES')} ${purchased.currency === 'gold' ? 'Oro' : 'Gemas'}.`;
          pushChat('Market', 'Botín', msg);
          setMarketStatusNote({ ok: true, text: msg });
        }

        goldRef.current = nextGold;
        gemsRef.current = nextGems;
        setGold(nextGold);
        setGems(nextGems);
        setMarketListings((prev) => prev.filter((l) => l.id !== listingId));
        soundEngine.playRewardSfx();

        const payload: SavedGameState = {
          ...buildSavePayloadRef.current(),
          gold: nextGold,
          gems: nextGems,
          creatures: nextCreatures,
          inventory: nextInventory,
          discoveredSpecies: Array.from(nextDiscovered),
          shinyDiscoveredSpecies: Array.from(nextShiny),
        };
        if (currentAccountRef.current) {
          try {
            localStorage.setItem(
              getAccountSaveKey(
                currentAccountRef.current.username,
                selectedServer ?? 'official_beta'
              ),
              JSON.stringify(payload)
            );
          } catch {
            // ignore
          }
        }
        void syncSnapshotToCloud(actorUid, payload, { force: true });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo completar la compra en el Market Global.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
      } finally {
        marketActionBusyRef.current = false;
        setMarketActionBusy(false);
      }
    },
    [
      creditItemToInventory,
      discoveredSpecies,
      marketListings,
      pushChat,
      selectedServer,
      shinyDiscoveredSpecies,
      syncSnapshotToCloud,
    ]
  );

  const handlePublishMarketPokemon = useCallback(
    async ({ pokemonUid, currency, price, saleMode }: PublishPokemonPayload) => {
      const actorUid = cloudUidRef.current ?? auth.currentUser?.uid;
      if (!actorUid) {
        const msg =
          'Inicia sesión con Google o correo verificado para publicar en el Market Global.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
        return;
      }
      if (marketActionBusyRef.current) return;

      const cleanPrice = Math.max(1, Math.floor(price));
      const target = creaturesRef.current.find((c) => c.uid === pokemonUid);
      if (!target) return;
      if (target.locked || target.uid === activeCreatureUid) return;
      const currentTeamCount = creaturesRef.current.filter((c) => c.inTeam).length;
      if (target.inTeam && currentTeamCount <= 1) return;

      const mode: MarketSaleMode = saleMode ?? 'instant';
      marketActionBusyRef.current = true;
      setMarketActionBusy(true);
      setMarketStatusNote(null);

      try {
        const created = await publishCloudMarketListing({
          sellerUid: actorUid,
          sellerName: playerNameRef.current,
          category: 'pokemon',
          currency,
          price: cleanPrice,
          saleMode: mode,
          pokemon: { ...target, inTeam: false },
        });

        const nextCreatures = creaturesRef.current.filter((c) => c.uid !== pokemonUid);
        creaturesRef.current = nextCreatures;
        setCreatures(nextCreatures);
        setMarketListings((prev) =>
          prev.some((l) => l.id === created.id) ? prev : [created, ...prev]
        );
        soundEngine.playRewardSfx();
        const msg = `Publicaste a ${target.nickname} (Nv.${target.level}) en ${mode === 'auction' ? 'Subasta' : 'Venta Rápida'} por ${cleanPrice.toLocaleString('es-ES')} ${currency === 'gold' ? 'Oro' : 'Gemas Rosadas'}. Ya es visible para todos los jugadores.`;
        pushChat('Market', 'Sistema', msg);
        setMarketStatusNote({ ok: true, text: msg });

        const payload: SavedGameState = {
          ...buildSavePayloadRef.current(),
          creatures: nextCreatures,
        };
        if (currentAccountRef.current) {
          try {
            localStorage.setItem(
              getAccountSaveKey(
                currentAccountRef.current.username,
                selectedServer ?? 'official_beta'
              ),
              JSON.stringify(payload)
            );
          } catch {
            // ignore
          }
        }
        void syncSnapshotToCloud(actorUid, payload, { force: true });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo publicar tu Pokémon en el Market Global.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
      } finally {
        marketActionBusyRef.current = false;
        setMarketActionBusy(false);
      }
    },
    [activeCreatureUid, pushChat, selectedServer, syncSnapshotToCloud]
  );

  const handlePublishMarketItem = useCallback(
    async ({
      category,
      itemId,
      itemLabel,
      quantity,
      currency,
      price,
      saleMode,
    }: PublishItemPayload) => {
      const actorUid = cloudUidRef.current ?? auth.currentUser?.uid;
      if (!actorUid) {
        const msg =
          'Inicia sesión con Google o correo verificado para publicar objetos en el Market Global.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
        return;
      }
      if (marketActionBusyRef.current) return;

      const cleanQty = Math.max(1, Math.floor(quantity));
      const cleanPrice = Math.max(1, Math.floor(price));
      const inv = inventoryRef.current;
      let owned = 0;

      if (category === 'ball') owned = inv.balls[itemId as BallKind] ?? 0;
      else if (category === 'potion') {
        if (itemId === 'potion') owned = inv.potions;
        else if (itemId === 'super_potion') owned = inv.superPotions ?? 0;
        else if (itemId === 'revive_50' || itemId === 'revive_100') {
          owned = inv.revives?.[itemId] ?? 0;
        } else if (itemId === 'antidote' || itemId === 'burn_heal') {
          owned = inv.statusHeals?.[itemId] ?? 0;
        }
      } else if (category === 'stone') {
        owned =
          itemId === 'master_key'
            ? inv.masterKeys
            : (inv.stones[itemId as EvoStoneId] ?? 0);
      } else if (category === 'held') owned = inv.heldItems[itemId as HeldItemId] ?? 0;
      else if (category === 'berry') owned = inv.berries[itemId as BerryId] ?? 0;
      else if (category === 'tm') owned = inv.tms[itemId] ?? 0;
      else if (category === 'essence') owned = inv.essences[itemId as ElementType] ?? 0;
      else if (category === 'candy') owned = inv.candies?.[itemId as ElementType] ?? 0;

      if (owned < cleanQty) {
        const msg = 'No tienes suficientes unidades en la mochila.';
        pushChat('Market', 'Sistema', msg);
        setMarketStatusNote({ ok: false, text: msg });
        return;
      }

      const mode: MarketSaleMode = saleMode ?? 'instant';
      marketActionBusyRef.current = true;
      setMarketActionBusy(true);
      setMarketStatusNote(null);

      try {
        const created = await publishCloudMarketListing({
          sellerUid: actorUid,
          sellerName: playerNameRef.current,
          category,
          currency,
          price: cleanPrice,
          saleMode: mode,
          itemId,
          itemLabel,
          quantity: cleanQty,
        });

        let nextInventory: InventoryState = inv;
        if (category === 'ball') {
          const bk = itemId as BallKind;
          nextInventory = {
            ...inv,
            balls: { ...inv.balls, [bk]: Math.max(0, (inv.balls[bk] ?? 0) - cleanQty) },
          };
        } else if (category === 'potion') {
          if (itemId === 'potion') {
            nextInventory = { ...inv, potions: Math.max(0, inv.potions - cleanQty) };
          } else if (itemId === 'super_potion') {
            nextInventory = {
              ...inv,
              superPotions: Math.max(0, (inv.superPotions ?? 0) - cleanQty),
            };
          } else if (itemId === 'revive_50' || itemId === 'revive_100') {
            nextInventory = {
              ...inv,
              revives: {
                ...createDefaultRevives(),
                ...(inv.revives ?? {}),
                [itemId]: Math.max(0, (inv.revives?.[itemId] ?? 0) - cleanQty),
              },
            };
          } else if (itemId === 'antidote' || itemId === 'burn_heal') {
            nextInventory = {
              ...inv,
              statusHeals: {
                ...createDefaultStatusHeals(),
                ...(inv.statusHeals ?? {}),
                [itemId]: Math.max(0, (inv.statusHeals?.[itemId] ?? 0) - cleanQty),
              },
            };
          }
        } else if (category === 'stone') {
          if (itemId === 'master_key') {
            nextInventory = { ...inv, masterKeys: Math.max(0, inv.masterKeys - cleanQty) };
          } else {
            const sid = itemId as EvoStoneId;
            nextInventory = {
              ...inv,
              stones: { ...inv.stones, [sid]: Math.max(0, (inv.stones[sid] ?? 0) - cleanQty) },
            };
          }
        } else if (category === 'held') {
          const hid = itemId as HeldItemId;
          nextInventory = {
            ...inv,
            heldItems: {
              ...inv.heldItems,
              [hid]: Math.max(0, (inv.heldItems[hid] ?? 0) - cleanQty),
            },
          };
        } else if (category === 'berry') {
          const bid = itemId as BerryId;
          nextInventory = {
            ...inv,
            berries: { ...inv.berries, [bid]: Math.max(0, (inv.berries[bid] ?? 0) - cleanQty) },
          };
        } else if (category === 'tm') {
          const nextCnt = Math.max(0, (inv.tms[itemId] ?? 0) - cleanQty);
          const nextTms = { ...inv.tms };
          if (nextCnt === 0) delete nextTms[itemId];
          else nextTms[itemId] = nextCnt;
          nextInventory = { ...inv, tms: nextTms };
        } else if (category === 'essence') {
          const el = itemId as ElementType;
          nextInventory = {
            ...inv,
            essences: { ...inv.essences, [el]: Math.max(0, (inv.essences[el] ?? 0) - cleanQty) },
          };
        } else {
          const el = itemId as ElementType;
          nextInventory = {
            ...inv,
            candies: {
              ...createDefaultCandies(),
              ...(inv.candies ?? {}),
              [el]: Math.max(0, (inv.candies?.[el] ?? 0) - cleanQty),
            },
          };
        }

        inventoryRef.current = nextInventory;
        setInventory(nextInventory);
        setMarketListings((prev) =>
          prev.some((l) => l.id === created.id) ? prev : [created, ...prev]
        );
        soundEngine.playRewardSfx();
        const msg = `Publicaste ${itemLabel} x${cleanQty} (${mode === 'auction' ? 'Subasta' : 'Venta Rápida'}) por ${cleanPrice.toLocaleString('es-ES')} ${currency === 'gold' ? 'Oro' : 'Gemas Rosadas'}. Ya es visible para todos los jugadores.`;
        pushChat('Market', 'Sistema', msg);
        setMarketStatusNote({ ok: true, text: msg });

        const payload: SavedGameState = {
          ...buildSavePayloadRef.current(),
          inventory: nextInventory,
        };
        if (currentAccountRef.current) {
          try {
            localStorage.setItem(
              getAccountSaveKey(
                currentAccountRef.current.username,
                selectedServer ?? 'official_beta'
              ),
              JSON.stringify(payload)
            );
          } catch {
            // ignore
          }
        }
        void syncSnapshotToCloud(actorUid, payload, { force: true });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo publicar el objeto en el Market Global.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
      } finally {
        marketActionBusyRef.current = false;
        setMarketActionBusy(false);
      }
    },
    [pushChat, selectedServer, syncSnapshotToCloud]
  );

  const handlePlaceMarketBid = useCallback(
    async (listingId: string, amount: number) => {
      const actorUid = cloudUidRef.current ?? auth.currentUser?.uid;
      if (!actorUid) {
        const msg =
          'Inicia sesión con Google o correo verificado para pujar en el Market Global.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
        return;
      }
      if (marketActionBusyRef.current) return;

      const target = marketListings.find((l) => l.id === listingId);
      if (!target || target.saleMode !== 'auction') return;
      if (target.sellerUid === actorUid || target.isPlayerSeller) return;
      const cleanAmt = Math.max(1, Math.floor(amount));
      const existingBids = target.bids ?? [];
      const currentHighest = existingBids.reduce((mx, b) => Math.max(mx, b.amount), target.price);
      if (cleanAmt < target.price || (existingBids.length > 0 && cleanAmt <= currentHighest)) {
        const msg = 'Tu puja debe superar la puja actual más alta.';
        pushChat('Market', 'Sistema', msg);
        setMarketStatusNote({ ok: false, text: msg });
        return;
      }
      if (target.currency === 'gold' && goldRef.current < cleanAmt) {
        const msg = 'No tienes suficiente Oro para realizar esa puja.';
        pushChat('Market', 'Sistema', msg);
        setMarketStatusNote({ ok: false, text: msg });
        return;
      }
      if (target.currency === 'gems' && gemsRef.current < cleanAmt) {
        const msg = 'No tienes suficientes Gemas Rosadas para realizar esa puja.';
        pushChat('Market', 'Sistema', msg);
        setMarketStatusNote({ ok: false, text: msg });
        return;
      }

      marketActionBusyRef.current = true;
      setMarketActionBusy(true);
      setMarketStatusNote(null);

      try {
        await placeCloudMarketBid({
          listingId,
          bidderUid: actorUid,
          bidderName: playerNameRef.current,
          amount: cleanAmt,
        });
        soundEngine.playRewardSfx();
        const label = formatListingLabel(target);
        const msg = `Pujaste ${cleanAmt.toLocaleString('es-ES')} ${target.currency === 'gold' ? 'Oro' : 'Gemas'} por ${label} de ${target.sellerName}.`;
        pushChat('Market', 'Sistema', msg);
        setMarketStatusNote({ ok: true, text: msg });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo enviar tu puja en el Market Global.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
      } finally {
        marketActionBusyRef.current = false;
        setMarketActionBusy(false);
      }
    },
    [marketListings, pushChat]
  );

  const handleAcceptMarketBid = useCallback(
    async (listingId: string, bidId: string) => {
      const actorUid = cloudUidRef.current ?? auth.currentUser?.uid;
      if (!actorUid) {
        const msg =
          'Inicia sesión con Google o correo verificado para adjudicar subastas.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
        return;
      }
      if (marketActionBusyRef.current) return;

      const target = marketListings.find((l) => l.id === listingId);
      if (!target) return;
      if (target.sellerUid !== actorUid && !target.isPlayerSeller) return;

      marketActionBusyRef.current = true;
      setMarketActionBusy(true);
      setMarketStatusNote(null);

      try {
        const { listing, winningBid } = await acceptCloudMarketBid({
          listingId,
          sellerUid: actorUid,
          sellerName: playerNameRef.current,
          bidId,
        });

        const label = formatListingLabel(listing);
        const timeLabel = new Date().toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        });

        let nextGold = goldRef.current;
        let nextGems = gemsRef.current;
        if (listing.currency === 'gold') nextGold += winningBid.amount;
        else nextGems += winningBid.amount;

        const nextSoldHistory: MarketSoldRecord[] = [
          {
            id: `sold-${listing.id}`,
            label,
            currency: listing.currency,
            price: winningBid.amount,
            buyer: winningBid.bidderName,
            at: timeLabel,
            saleMode: 'auction' as const,
            bidCount: listing.bids?.length ?? 1,
          },
          ...marketSoldHistoryRef.current,
        ].slice(0, 30);

        const nextMailbox: MailMessage[] = [
          {
            id: `mkt-mail-${listing.id}`,
            title: `Subasta Adjudicada · ${label}`,
            sender: 'Casa de Subastas · Market Global',
            body: `Tu subasta de ${label} fue adjudicada a ${winningBid.bidderName} por +${winningBid.amount.toLocaleString('es-ES')} ${listing.currency === 'gold' ? 'Oro' : 'Gemas Rosadas'}. El pago ya fue acreditado a tu cuenta.`,
            timestamp: timeLabel,
            read: false,
            kind: 'reward',
            rewardClaimed: true,
          },
          ...mailboxRef.current,
        ];

        goldRef.current = nextGold;
        gemsRef.current = nextGems;
        marketSoldHistoryRef.current = nextSoldHistory;
        mailboxRef.current = nextMailbox;

        setGold(nextGold);
        setGems(nextGems);
        setMarketListings((prev) => prev.filter((l) => l.id !== listingId));
        setMarketSoldHistory(nextSoldHistory);
        setMailbox(nextMailbox);
        soundEngine.playRewardSfx();

        const msg = `¡Subasta adjudicada! Vendiste ${label} a ${winningBid.bidderName} por +${winningBid.amount.toLocaleString('es-ES')} ${listing.currency === 'gold' ? 'Oro' : 'Gemas Rosadas'}.`;
        pushChat('Market', 'Botín', msg);
        setMarketStatusNote({ ok: true, text: msg });

        const payload: SavedGameState = {
          ...buildSavePayloadRef.current(),
          gold: nextGold,
          gems: nextGems,
          marketSoldHistory: nextSoldHistory,
          mailbox: nextMailbox,
        };
        if (currentAccountRef.current) {
          try {
            localStorage.setItem(
              getAccountSaveKey(
                currentAccountRef.current.username,
                selectedServer ?? 'official_beta'
              ),
              JSON.stringify(payload)
            );
          } catch {
            // ignore
          }
        }
        void syncSnapshotToCloud(actorUid, payload, { force: true });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo adjudicar la subasta.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
      } finally {
        marketActionBusyRef.current = false;
        setMarketActionBusy(false);
      }
    },
    [marketListings, pushChat, selectedServer, syncSnapshotToCloud]
  );

  const handleCancelMarketListing = useCallback(
    async (listingId: string) => {
      const actorUid = cloudUidRef.current ?? auth.currentUser?.uid;
      if (!actorUid) {
        const msg =
          'Inicia sesión con Google o correo verificado para retirar tus publicaciones.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
        return;
      }
      if (marketActionBusyRef.current) return;

      const target = marketListings.find((l) => l.id === listingId);
      if (!target) return;
      if (target.sellerUid !== actorUid && !target.isPlayerSeller) return;

      marketActionBusyRef.current = true;
      setMarketActionBusy(true);
      setMarketStatusNote(null);

      try {
        const cancelled = await cancelCloudMarketListing({
          listingId,
          actorUid,
        });

        let nextCreatures = creaturesRef.current;
        let nextInventory = inventoryRef.current;

        if (cancelled.category === 'pokemon' && cancelled.pokemon) {
          const restored = normalizeCreature({ ...cancelled.pokemon, inTeam: false });
          nextCreatures = [...nextCreatures, restored];
          creaturesRef.current = nextCreatures;
          setCreatures(nextCreatures);
          const msg = `Retiraste a ${restored.nickname} de la venta.`;
          pushChat('Market', 'Sistema', msg);
          setMarketStatusNote({ ok: true, text: msg });
        } else if (cancelled.category !== 'pokemon' && cancelled.itemId) {
          const qty = Math.max(1, cancelled.quantity ?? 1);
          nextInventory = creditItemToInventory(
            nextInventory,
            cancelled.category,
            cancelled.itemId,
            qty
          );
          inventoryRef.current = nextInventory;
          setInventory(nextInventory);
          const msg = `Retiraste ${cancelled.itemLabel ?? cancelled.itemId} x${qty} del Market.`;
          pushChat('Market', 'Sistema', msg);
          setMarketStatusNote({ ok: true, text: msg });
        }

        setMarketListings((prev) => prev.filter((l) => l.id !== listingId));

        const payload: SavedGameState = {
          ...buildSavePayloadRef.current(),
          creatures: nextCreatures,
          inventory: nextInventory,
        };
        if (currentAccountRef.current) {
          try {
            localStorage.setItem(
              getAccountSaveKey(
                currentAccountRef.current.username,
                selectedServer ?? 'official_beta'
              ),
              JSON.stringify(payload)
            );
          } catch {
            // ignore
          }
        }
        void syncSnapshotToCloud(actorUid, payload, { force: true });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo retirar la publicación del Market.';
        setMarketStatusNote({ ok: false, text: msg });
        pushChat('Market', 'Sistema', msg);
      } finally {
        marketActionBusyRef.current = false;
        setMarketActionBusy(false);
      }
    },
    [creditItemToInventory, marketListings, pushChat, selectedServer, syncSnapshotToCloud]
  );

  const handleArenaResult = useCallback(
    (won: boolean, rewardGold: number, eloDelta: number, rewardStone?: EvoStoneId) => {
      if (won) {
        setGold((g) => g + rewardGold);
        awardPassExp(4);
        trackMissionEvent((m) => ({
          ...m,
          totalArenaWins: m.totalArenaWins + 1,
          daily: { ...m.daily, arenaWins: m.daily.arenaWins + 1 },
        }));
        if (clanState.activeClan) {
          setClanState((prev) => {
            const normC = ensureCurrentClanWeekly(prev);
            if (!normC.activeClan) return normC;
            return {
              ...normC,
              weekly: {
                ...normC.weekly!,
                bossOrLeagueWins: (normC.weekly?.bossOrLeagueWins ?? 0) + 1,
              },
            };
          });
        }
        if (rewardStone) {
          setInventory((inv) => ({
            ...inv,
            stones: {
              ...inv.stones,
              [rewardStone]: (inv.stones[rewardStone] ?? 0) + 1,
            },
          }));
        }
      }
      setArenaState((prev) => ({
        ...prev,
        elo: Math.max(600, prev.elo + eloDelta),
        wins: prev.wins + (won ? 1 : 0),
        losses: prev.losses + (won ? 0 : 1),
        streak: won ? prev.streak + 1 : 0,
      }));
      const stoneMsg =
        won && rewardStone ? ` y +1 ${EVO_STONES_CATALOG[rewardStone].name}` : '';
      pushChat(
        'Arena PvP',
        won ? 'Botín' : 'Sistema',
        won
          ? `¡Victoria en Arena! +${rewardGold.toLocaleString('es-ES')} Oro, +${eloDelta} ELO${stoneMsg}.`
          : `Derrota en Arena (${eloDelta} ELO). ¡Ajusta tus MTs y Objetos!`
      );
    },
    [awardPassExp, pushChat, trackMissionEvent]
  );

  const handleAddFriend = useCallback(
    async (rawName: string) => {
      const cleanName = rawName.trim().slice(0, 24);
      if (!cleanName) return;
      if (!cloudUid) {
        const msg = 'Inicia sesión con Google o correo verificado para agregar y chatear con amigos reales.';
        setFriendsStatusNote({ ok: false, text: msg });
        pushChat('Amigos', 'Sistema', msg);
        return;
      }
      if (cleanName.toLowerCase() === playerName.trim().toLowerCase()) {
        const msg = 'No puedes agregarte a ti mismo a la lista de amigos.';
        setFriendsStatusNote({ ok: false, text: msg });
        pushChat('Amigos', 'Sistema', msg);
        return;
      }
      if (
        cloudFriendThreads.some(
          (t) => t.friendName.trim().toLowerCase() === cleanName.toLowerCase()
        )
      ) {
        const msg = `${cleanName} ya está en tu lista de amigos.`;
        setFriendsStatusNote({ ok: false, text: msg });
        pushChat('Amigos', 'Sistema', msg);
        return;
      }

      setFriendsStatusNote(null);
      try {
        const lower = cleanName.toLowerCase();
        const target =
          cloudGiftTrainers.find(
            (t) => t.uid !== cloudUid && t.playerName.trim().toLowerCase() === lower
          ) ?? (await findCloudTrainerByName(cleanName));

        if (!target || target.uid === cloudUid) {
          const msg = `No se encontró ninguna cuenta en la nube con el nombre "${cleanName}". Asegúrate de que haya iniciado sesión con Google.`;
          setFriendsStatusNote({ ok: false, text: msg });
          pushChat('Amigos', 'Sistema', msg);
          return;
        }

        const threadId = await createOrOpenCloudFriendThread(
          {
            uid: cloudUid,
            name: playerName,
            level: playerLevel,
            gender: heroGender,
            aceSlug: activeCreature?.speciesSlug ?? 'pikachu',
          },
          target
        );
        setActiveFriendThreadId(threadId);
        soundEngine.playRewardSfx();
        const okMsg = `¡Agregaste a ${target.playerName} a tu lista de amigos en tiempo real!`;
        setFriendsStatusNote({ ok: true, text: okMsg });
        pushChat('Amigos', 'Botín', okMsg);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Error al agregar amigo en la nube.';
        setFriendsStatusNote({ ok: false, text: msg });
        pushChat('Amigos', 'Sistema', msg);
      }
    },
    [
      cloudUid,
      cloudFriendThreads,
      cloudGiftTrainers,
      playerName,
      playerLevel,
      heroGender,
      activeCreature?.speciesSlug,
      pushChat,
    ]
  );

  const handleRemoveFriend = useCallback(
    async (friendId: string) => {
      if (cloudUid) {
        const target = cloudFriendThreads.find((t) => t.threadId === friendId);
        try {
          await deleteCloudFriendThread(friendId);
          setFriendsStatusNote({
            ok: true,
            text: target
              ? `Eliminaste a ${target.friendName} de tu lista de amigos.`
              : 'Amigo eliminado.',
          });
          if (target) {
            pushChat('Amigos', 'Sistema', `Eliminaste a ${target.friendName} de tu lista de amigos.`);
          }
        } catch (err) {
          setFriendsStatusNote({
            ok: false,
            text: err instanceof Error ? err.message : 'No se pudo eliminar el amigo.',
          });
        }
        return;
      }

      const target = friends.find((f) => f.id === friendId);
      setFriends((prev) => prev.filter((f) => f.id !== friendId));
      if (target) {
        pushChat('Amigos', 'Sistema', `Eliminaste a ${target.name} de tu lista de amigos.`);
      }
    },
    [cloudUid, cloudFriendThreads, friends, pushChat]
  );

  const handleSendFriendMessage = useCallback(
    async (friendId: string, text: string) => {
      const trimmed = text.trim().slice(0, 200);
      if (!trimmed) return;
      if (cloudUid) {
        try {
          await sendCloudFriendDirectMessage(
            friendId,
            {
              uid: cloudUid,
              name: playerName,
              level: playerLevel,
              gender: heroGender,
              aceSlug: activeCreature?.speciesSlug ?? 'pikachu',
            },
            trimmed
          );
        } catch (err) {
          setFriendsStatusNote({
            ok: false,
            text: err instanceof Error ? err.message : 'No se pudo enviar el mensaje.',
          });
        }
        return;
      }

      const nowTime = new Date().toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const msg: FriendChatMessage = {
        id: `fmsg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: playerName,
        text: trimmed,
        timestamp: nowTime,
        isMine: true,
      };
      setFriends((prev) =>
        prev.map((f) =>
          f.id === friendId ? { ...f, messages: [...f.messages, msg] } : f
        )
      );
    },
    [cloudUid, playerName, playerLevel, heroGender, activeCreature?.speciesSlug]
  );

  const handleJoinGuild = useCallback(
    (guildId: string) => {
      if (guildState.joinedGuildId) {
        pushChat('Gremio', 'Sistema', 'Solo puedes pertenecer a 1 Gremio a la vez. Sal del actual primero.');
        return;
      }
      setGuildState((prev) => ({
        ...prev,
        joinedGuildId: guildId,
        donorHistory: DEFAULT_GUILD_DONORS[guildId] ?? [],
      }));
      pushChat('Gremio', 'Sistema', '¡Te has unido al gremio!');
    },
    [guildState.joinedGuildId, pushChat]
  );

  const handleLeaveGuild = useCallback(() => {
    if (!guildState.joinedGuildId) return;
    setGuildState((prev) => ({
      ...prev,
      joinedGuildId: null,
      donorHistory: [],
    }));
    pushChat('Gremio', 'Sistema', 'Has salido de tu Gremio actual.');
  }, [guildState.joinedGuildId, pushChat]);

  const handleDonateGuildGold = useCallback(
    (cost: number, expGain: number) => {
      if (gold < cost || !guildState.joinedGuildId) return;
      const guildId = guildState.joinedGuildId;
      const timeLabel = new Date().toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setGold((g) => g - cost);
      setGuildState((prev) => {
        let nextExp = prev.guildExp + expGain;
        let nextLv = prev.guildLevel;
        while (nextExp >= nextLv * 100) {
          nextExp -= nextLv * 100;
          nextLv += 1;
        }
        const baseLedger =
          prev.donorHistory && prev.donorHistory.length > 0
            ? prev.donorHistory
            : DEFAULT_GUILD_DONORS[guildId] ?? [];
        const nextLedger = [
          { name: playerName, amount: cost, at: `Hoy ${timeLabel}` },
          ...baseLedger,
        ].slice(0, 12);
        return {
          ...prev,
          guildLevel: nextLv,
          guildExp: nextExp,
          contributionPoints: prev.contributionPoints + expGain,
          donorHistory: nextLedger,
        };
      });
      pushChat(
        'Gremio',
        'Sistema',
        `Donaste ${cost.toLocaleString('es-ES')} Oro al Gremio (+${expGain} EXP de Gremio).`
      );
    },
    [gold, guildState.joinedGuildId, playerName, pushChat]
  );

  const handleClaimGuildSupply = useCallback(() => {
    const currentDay = Math.max(1, claimedDays.length);
    if (!guildState.joinedGuildId || guildState.lastSupplyDay === currentDay) {
      return;
    }
    setGuildState((prev) => ({ ...prev, lastSupplyDay: currentDay }));
    setInventory((inv) => ({
      ...inv,
      potions: inv.potions + 10,
      balls: { ...inv.balls, ultra: inv.balls.ultra + 2 },
    }));
    pushChat(
      'Gremio',
      'Botín',
      '¡Suministro diario del Gremio reclamado (+2 Ultra Balls y +10 Pociones)!'
    );
  }, [claimedDays.length, guildState.joinedGuildId, guildState.lastSupplyDay, pushChat]);

  const handleCreateClan = useCallback(
    async (draft: {
      name: string;
      tag: string;
      motto: string;
      emblem: ClanEmblemId;
      passive: ClanPassiveKind;
    }) => {
      const cleanName = draft.name.trim().slice(0, 24);
      const cleanTag = draft.tag.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      if (playerLevel < CLAN_CREATE_MIN_LEVEL) {
        pushChat(
          'Clan',
          'Sistema',
          `Necesitas Entrenador Nv. ${CLAN_CREATE_MIN_LEVEL} para fundar un Clan.`
        );
        return;
      }
      if (gold < CLAN_CREATE_GOLD_COST) {
        pushChat(
          'Clan',
          'Sistema',
          `Necesitas ${CLAN_CREATE_GOLD_COST.toLocaleString('es-ES')} Oro para crear un Clan.`
        );
        return;
      }
      if (cleanName.length < 3 || cleanTag.length < 2) {
        pushChat('Clan', 'Sistema', 'Ingresa un nombre válido (3+) y sigla (2-4 caracteres).');
        return;
      }

      if (cloudUid) {
        setGold((g) => g - CLAN_CREATE_GOLD_COST);
        try {
          const createdClan = await createCloudClan({
            leaderUid: cloudUid,
            leaderName: playerName,
            leaderLevel: playerLevel,
            leaderAceSlug: activeCreature?.speciesSlug ?? 'charmander',
            name: cleanName,
            tag: cleanTag,
            motto: draft.motto,
            emblem: draft.emblem,
            passive: draft.passive,
          });
          setClanState({
            activeClan: createdClan,
            contributionPoints: 0,
            lastChestDay: 0,
          });
          soundEngine.playRewardSfx();
          pushChat(
            'Clan',
            'Botín',
            `¡Has fundado el Clan [${cleanTag}] ${cleanName}! Ya puedes invitar a otros jugadores.`
          );
        } catch (err) {
          setGold((g) => g + CLAN_CREATE_GOLD_COST);
          pushChat(
            'Clan',
            'Sistema',
            err instanceof Error ? err.message : 'No se pudo fundar el Clan.'
          );
        }
        return;
      }

      setGold((g) => g - CLAN_CREATE_GOLD_COST);
      const founderMember: ClanMember = {
        id: 'cm-player',
        name: playerName,
        level: playerLevel,
        role: 'Líder',
        aceSlug: activeCreature?.speciesSlug ?? 'charmander',
        contribution: 0,
        isPlayer: true,
      };
      const newClan: ClanDef = {
        id: `clan-${Date.now().toString(36)}`,
        name: cleanName,
        tag: cleanTag,
        motto:
          draft.motto.trim().slice(0, 90) ||
          'Entrenadores unidos por Kanto y Johto.',
        emblem: draft.emblem,
        passive: draft.passive,
        level: 1,
        exp: 0,
        maxMembers: CLAN_MAX_MEMBERS,
        leaderName: playerName,
        members: [founderMember],
        treasuryGold: 0,
      };
      setClanState({
        activeClan: newClan,
        contributionPoints: 0,
        lastChestDay: 0,
      });
      pushChat(
        'Clan',
        'Botín',
        `¡Has fundado el Clan [${cleanTag}] ${cleanName}! Tope: ${CLAN_MAX_MEMBERS} miembros.`
      );
    },
    [activeCreature?.speciesSlug, cloudUid, gold, playerLevel, playerName, pushChat]
  );

  const handleJoinClan = useCallback(
    async (clan: ClanDef) => {
      if (clan.members.length >= CLAN_MAX_MEMBERS) {
        pushChat('Clan', 'Sistema', `El Clan [${clan.tag}] está lleno (${CLAN_MAX_MEMBERS}/${CLAN_MAX_MEMBERS}).`);
        return;
      }

      if (cloudUid && clan.isCloudClan) {
        try {
          const joined = await joinCloudClan(clan.id, {
            uid: cloudUid,
            name: playerName,
            level: playerLevel,
            aceSlug: activeCreature?.speciesSlug ?? 'pikachu',
          });
          setClanState((prev) => ({
            ...ensureCurrentClanWeekly(prev),
            activeClan: joined,
            contributionPoints: 0,
          }));
          soundEngine.playRewardSfx();
          pushChat('Clan', 'Botín', `¡Te uniste al Clan [${joined.tag}] ${joined.name}!`);
        } catch (err) {
          pushChat(
            'Clan',
            'Sistema',
            err instanceof Error ? err.message : 'No se pudo unir al Clan.'
          );
        }
        return;
      }

      const alreadyIn = clan.members.some((m) => m.isPlayer);
      const playerMember: ClanMember = {
        id: 'cm-player',
        name: playerName,
        level: playerLevel,
        role: 'Miembro',
        aceSlug: activeCreature?.speciesSlug ?? 'pikachu',
        contribution: 0,
        isPlayer: true,
      };
      const joinedClan: ClanDef = {
        ...clan,
        maxMembers: CLAN_MAX_MEMBERS,
        members: alreadyIn ? clan.members : [...clan.members, playerMember].slice(0, CLAN_MAX_MEMBERS),
      };
      setClanState((prev) => ({
        ...prev,
        activeClan: joinedClan,
        contributionPoints: 0,
      }));
      pushChat('Clan', 'Sistema', `¡Te uniste al Clan [${clan.tag}] ${clan.name}!`);
    },
    [activeCreature?.speciesSlug, cloudUid, playerLevel, playerName, pushChat]
  );

  const handleLeaveClan = useCallback(async () => {
    const cur = clanState.activeClan;
    if (!cur) return;
    if (cloudUid && cur.isCloudClan) {
      try {
        const result = await leaveOrDisbandCloudClan(cur.id, cloudUid);
        setClanState({ ...DEFAULT_CLAN_STATE });
        pushChat(
          'Clan',
          'Sistema',
          result === 'disbanded'
            ? `Disolviste el Clan [${cur.tag}] ${cur.name}.`
            : `Saliste del Clan [${cur.tag}] ${cur.name}.`
        );
      } catch (err) {
        pushChat(
          'Clan',
          'Sistema',
          err instanceof Error ? err.message : 'No se pudo abandonar el Clan.'
        );
      }
      return;
    }

    const isLeader = cur.leaderName === playerName;
    setClanState({ ...DEFAULT_CLAN_STATE });
    pushChat(
      'Clan',
      'Sistema',
      isLeader
        ? `Disolviste el Clan [${cur.tag}] ${cur.name}.`
        : `Saliste del Clan [${cur.tag}] ${cur.name}.`
    );
  }, [clanState.activeClan, cloudUid, playerName, pushChat]);

  const handleDonateClanGold = useCallback(
    async (cost: number, expGain: number) => {
      if (gold < cost || !clanState.activeClan) return;
      const cur = clanState.activeClan;
      setGold((g) => g - cost);
      setClanState((prev) => {
        const normC = ensureCurrentClanWeekly(prev);
        if (!normC.activeClan) return normC;
        const nextExp = normC.activeClan.exp + expGain;
        const nextLv = computeClanEffectiveLevel(
          nextExp,
          normC.activeClan.members.length
        ).level;
        return {
          ...normC,
          contributionPoints: normC.contributionPoints + expGain,
          weekly: {
            ...normC.weekly!,
            goldDonated: (normC.weekly?.goldDonated ?? 0) + cost,
          },
          activeClan: {
            ...normC.activeClan,
            level: nextLv,
            exp: nextExp,
            treasuryGold: normC.activeClan.treasuryGold + cost,
            members: normC.activeClan.members.map((m) =>
              (m.uid && cloudUid ? m.uid === cloudUid : m.isPlayer)
                ? { ...m, level: playerLevel, contribution: m.contribution + expGain }
                : m
            ),
          },
        };
      });

      if (cloudUid && cur.isCloudClan) {
        try {
          await donateToCloudClan({
            clanId: cur.id,
            uid: cloudUid,
            goldCost: cost,
            expGain,
            playerLevel,
            aceSlug: activeCreature?.speciesSlug ?? 'pikachu',
          });
        } catch (err) {
          setGold((g) => g + cost);
          pushChat(
            'Clan',
            'Sistema',
            err instanceof Error ? err.message : 'Error sincronizando donación al Clan.'
          );
          return;
        }
      }

      pushChat(
        'Clan',
        'Sistema',
        `Aportaste ${cost.toLocaleString('es-ES')} Oro al Clan (+${expGain} EXP).`
      );
    },
    [activeCreature?.speciesSlug, clanState.activeClan, cloudUid, gold, playerLevel, pushChat]
  );

  const handleRecruitClanMember = useCallback(
    async (trainerName: string) => {
      const cur = clanState.activeClan;
      if (!cur) return;
      const isLeader =
        cur.isCloudClan && cloudUid
          ? cur.leaderUid === cloudUid
          : cur.leaderName === playerName;
      const isSubLeader =
        cur.isCloudClan && cloudUid
          ? cur.subLeaderUid === cloudUid ||
            cur.members.some((m) => m.uid === cloudUid && m.role === 'Oficial')
          : cur.subLeaderName === playerName ||
            cur.members.some((m) => (m.isPlayer || m.name === playerName) && m.role === 'Oficial');
      if (!isLeader && !isSubLeader) {
        pushChat('Clan', 'Sistema', 'Solo el Líder o Sublíder del Clan puede enviar invitaciones.');
        return;
      }
      if (cur.members.length >= CLAN_MAX_MEMBERS) {
        pushChat('Clan', 'Sistema', `El Clan ya alcanzó el máximo de ${CLAN_MAX_MEMBERS} miembros.`);
        return;
      }
      const cleanName = trainerName.trim().slice(0, 24);
      if (cleanName.length < 2) {
        pushChat('Clan', 'Sistema', 'Escribe un nombre de entrenador válido (mínimo 2 caracteres).');
        return;
      }
      if (cur.members.some((m) => m.name.toLowerCase() === cleanName.toLowerCase())) {
        pushChat('Clan', 'Sistema', `${cleanName} ya pertenece a tu Clan.`);
        return;
      }

      if (cloudUid && cur.isCloudClan) {
        try {
          const lower = cleanName.toLowerCase();
          const target =
            cloudGiftTrainers.find(
              (t) => t.uid !== cloudUid && t.playerName.trim().toLowerCase() === lower
            ) ?? (await findCloudTrainerByName(cleanName));
          if (!target || target.uid === cloudUid) {
            pushChat(
              'Clan',
              'Sistema',
              `No se encontró al entrenador "${cleanName}".`
            );
            return;
          }
          await inviteTrainerToCloudClan({
            clanId: cur.id,
            target,
            invitedBy: playerName,
          });
          soundEngine.playRewardSfx();
          pushChat(
            'Clan',
            'Botín',
            `Invitación enviada a ${target.playerName}. Podrá aceptarla desde su menú de Clan.`
          );
        } catch (err) {
          pushChat(
            'Clan',
            'Sistema',
            err instanceof Error ? err.message : 'No se pudo enviar la invitación.'
          );
        }
        return;
      }

      const idx = cur.members.length;
      const acePool = ['arcanine', 'gyarados', 'gengar', 'dragonair', 'scizor', 'charizard', 'pikachu'];
      const newMember: ClanMember = {
        id: `cm-rec-${Date.now().toString(36)}-${idx}`,
        name: cleanName,
        level: Math.max(20, playerLevel - 2 + (idx % 7)),
        role: 'Miembro',
        aceSlug: acePool[idx % acePool.length],
        contribution: 0,
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      const inviteRecord: ClanInviteRecord = {
        id: `inv-${Date.now().toString(36)}`,
        trainerName: cleanName,
        invitedBy: playerName,
        sentAt: new Date().toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        status: 'accepted',
      };

      setClanState((prev) => {
        if (!prev.activeClan) return prev;
        const nextMembers = [...prev.activeClan.members, newMember].slice(0, CLAN_MAX_MEMBERS);
        const nextLv = computeClanEffectiveLevel(
          prev.activeClan.exp,
          nextMembers.length
        ).level;
        return {
          ...prev,
          activeClan: {
            ...prev.activeClan,
            level: nextLv,
            members: nextMembers,
            pendingInvites: [inviteRecord, ...(prev.activeClan.pendingInvites ?? [])].slice(0, 15),
          },
        };
      });
      pushChat(
        'Clan',
        'Botín',
        `Invitación enviada por ${playerName} a ${cleanName}: ¡aceptó y se unió a [${cur.tag}] ${cur.name}!`
      );
    },
    [clanState.activeClan, cloudGiftTrainers, cloudUid, playerLevel, playerName, pushChat]
  );

  const handleManageClanMember = useCallback(
    async (memberId: string, action: 'promote' | 'demote' | 'kick') => {
      const cur = clanState.activeClan;
      if (!cur) return;
      const isLeader =
        cur.isCloudClan && cloudUid
          ? cur.leaderUid === cloudUid
          : cur.leaderName === playerName;
      if (!isLeader) return;
      const targetMember = cur.members.find((m) =>
        m.uid && cloudUid ? m.id === memberId && m.uid !== cloudUid : m.id === memberId && !m.isPlayer
      );
      if (!targetMember) return;

      if (cloudUid && cur.isCloudClan) {
        try {
          await manageCloudClanMember({
            clanId: cur.id,
            actorUid: cloudUid,
            targetMemberId: targetMember.uid ?? targetMember.id,
            action,
          });
          pushChat(
            'Clan',
            'Sistema',
            action === 'kick'
              ? `${targetMember.name} fue retirado del Clan.`
              : action === 'promote'
                ? `${targetMember.name} ascendió a Oficial del Clan.`
                : `${targetMember.name} pasó a Miembro.`
          );
        } catch (err) {
          pushChat(
            'Clan',
            'Sistema',
            err instanceof Error ? err.message : 'No se pudo actualizar al miembro.'
          );
        }
        return;
      }

      setClanState((prev) => {
        if (!prev.activeClan) return prev;
        const nextMembers =
          action === 'kick'
            ? prev.activeClan.members.filter((m) => m.id !== memberId)
            : prev.activeClan.members.map((m) =>
                m.id === memberId
                  ? {
                      ...m,
                      role: action === 'promote' ? ('Oficial' as const) : ('Miembro' as const),
                    }
                  : m
              );
        const nextLv = computeClanEffectiveLevel(
          prev.activeClan.exp,
          nextMembers.length
        ).level;
        return {
          ...prev,
          activeClan: { ...prev.activeClan, level: nextLv, members: nextMembers },
        };
      });
      pushChat(
        'Clan',
        'Sistema',
        action === 'kick'
          ? `${targetMember.name} fue retirado del Clan.`
          : action === 'promote'
            ? `${targetMember.name} ascendió a Oficial del Clan.`
            : `${targetMember.name} pasó a Miembro.`
      );
    },
    [clanState.activeClan, cloudUid, playerName, pushChat]
  );

  const handleClaimClanChest = useCallback(() => {
    const cur = clanState.activeClan;
    const currentDay = Math.max(1, claimedDays.length);
    if (!cur || clanState.lastChestDay === currentDay) return;
    const hasGuildSynergy = Boolean(guildState.joinedGuildId);
    const baseGold = cur.level * 950;
    const goldGain = hasGuildSynergy ? Math.round(baseGold * 1.25) : baseGold;
    soundEngine.playRewardSfx();
    setGold((g) => g + goldGain);
    setInventory((inv) => ({
      ...inv,
      balls: {
        ...inv.balls,
        ultra: inv.balls.ultra + 1,
        premier: inv.balls.premier + (hasGuildSynergy ? 1 : 0),
      },
    }));
    setClanState((prev) => ({ ...prev, lastChestDay: currentDay }));
    pushChat(
      'Clan',
      'Botín',
      hasGuildSynergy
        ? `¡Cofre del Clan + Sinergia de Gremio reclamado: +${goldGain.toLocaleString('es-ES')} Oro, +1 Ultra Ball y +1 Premier Ball!`
        : `¡Cofre diario del Clan reclamado: +${goldGain.toLocaleString('es-ES')} Oro y +1 Ultra Ball!`
    );
  }, [claimedDays.length, clanState.activeClan, clanState.lastChestDay, guildState.joinedGuildId, pushChat]);

  const handleClaimClanWeeklyChallenge = useCallback(
    (challengeId: string) => {
      const normC = ensureCurrentClanWeekly(clanState);
      if (!normC.activeClan) return;
      const def = CLAN_WEEKLY_CHALLENGES.find((c) => c.id === challengeId);
      const weekly = normC.weekly!;
      if (!def || weekly.claimedChallengeIds.includes(challengeId)) return;
      if ((weekly[def.metric] ?? 0) < def.target) return;

      setGold((g) => g + def.reward.gold);
      if (def.reward.gems) setGems((gm) => gm + def.reward.gems!);
      if (def.reward.ball) {
        const { kind, qty } = def.reward.ball;
        setInventory((inv) => ({
          ...inv,
          balls: { ...inv.balls, [kind]: (inv.balls[kind] ?? 0) + qty },
        }));
      }
      setClanState((prev) => {
        const curNorm = ensureCurrentClanWeekly(prev);
        if (!curNorm.activeClan) return curNorm;
        const nextExp = curNorm.activeClan.exp + def.reward.clanExp;
        const nextLv = computeClanEffectiveLevel(
          nextExp,
          curNorm.activeClan.members.length
        ).level;
        return {
          ...curNorm,
          contributionPoints: curNorm.contributionPoints + def.reward.clanExp,
          weekly: {
            ...curNorm.weekly!,
            claimedChallengeIds: [...curNorm.weekly!.claimedChallengeIds, challengeId],
          },
          activeClan: {
            ...curNorm.activeClan,
            exp: nextExp,
            level: nextLv,
            members: curNorm.activeClan.members.map((m) =>
              m.isPlayer
                ? { ...m, level: playerLevel, contribution: m.contribution + def.reward.clanExp }
                : m
            ),
          },
        };
      });
      if (cloudUid && normC.activeClan.isCloudClan && def.reward.clanExp > 0) {
        void donateToCloudClan({
          clanId: normC.activeClan.id,
          uid: cloudUid,
          goldCost: 0,
          expGain: def.reward.clanExp,
          playerLevel,
          aceSlug: activeCreature?.speciesSlug ?? 'pikachu',
        });
      }
      soundEngine.playRewardSfx();
      pushChat(
        'Clan',
        'Botín',
        `¡Reto Semanal "${def.title}" reclamado! +${def.reward.gold.toLocaleString('es-ES')} Oro${def.reward.gems ? `, +${def.reward.gems} Gema` : ''} y +${def.reward.clanExp} EXP para el Clan.`
      );
    },
    [activeCreature?.speciesSlug, clanState, cloudUid, playerLevel, pushChat]
  );

  const handleClaimClanWeeklyChest = useCallback(() => {
    const normC = ensureCurrentClanWeekly(clanState);
    if (!normC.activeClan || normC.weekly?.weeklyChestClaimed) return;
    const weekly = normC.weekly!;
    const completedCount = CLAN_WEEKLY_CHALLENGES.filter(
      (ch) => (weekly[ch.metric] ?? 0) >= ch.target
    ).length;
    const hasGuildSynergy = Boolean(guildState.joinedGuildId);
    const rw = computeClanWeeklyChestReward(
      normC.activeClan.level,
      completedCount,
      hasGuildSynergy
    );

    setGold((g) => g + rw.gold);
    setGems((gm) => gm + rw.gems);
    setInventory((inv) => ({
      ...inv,
      balls: {
        ...inv.balls,
        ultra: inv.balls.ultra + rw.ultraBalls,
        premier: inv.balls.premier + rw.premierBalls,
        master: inv.balls.master + rw.masterBalls,
      },
    }));
    setClanState((prev) => {
      const curNorm = ensureCurrentClanWeekly(prev);
      if (!curNorm.activeClan) return curNorm;
      const nextExp = curNorm.activeClan.exp + rw.clanExp;
      const nextLv = computeClanEffectiveLevel(
        nextExp,
        curNorm.activeClan.members.length
      ).level;
      return {
        ...curNorm,
        contributionPoints: curNorm.contributionPoints + rw.clanExp,
        weekly: { ...curNorm.weekly!, weeklyChestClaimed: true },
        activeClan: {
          ...curNorm.activeClan,
          exp: nextExp,
          level: nextLv,
          members: curNorm.activeClan.members.map((m) =>
            m.isPlayer
              ? { ...m, level: playerLevel, contribution: m.contribution + rw.clanExp }
              : m
          ),
        },
      };
    });
    if (cloudUid && normC.activeClan.isCloudClan && rw.clanExp > 0) {
      void donateToCloudClan({
        clanId: normC.activeClan.id,
        uid: cloudUid,
        goldCost: 0,
        expGain: rw.clanExp,
        playerLevel,
        aceSlug: activeCreature?.speciesSlug ?? 'pikachu',
      });
    }
    soundEngine.playRewardSfx();
    pushChat(
      'Clan',
      'Botín',
      `¡Cofre Semanal del Clan (${weekly.weekKey}) reclamado! +${rw.gold.toLocaleString('es-ES')} Oro, +${rw.gems} Gemas, +${rw.ultraBalls} Ultra, +${rw.premierBalls} Premier${rw.masterBalls > 0 ? `, +${rw.masterBalls} Master` : ''} y +${rw.clanExp} EXP Clan.`
    );
  }, [
    activeCreature?.speciesSlug,
    clanState,
    cloudUid,
    guildState.joinedGuildId,
    playerLevel,
    pushChat,
  ]);

  const handleMarkMailRead = useCallback((mailId: string) => {
    setMailbox((prev) =>
      prev.map((m) => (m.id === mailId ? { ...m, read: true } : m))
    );
  }, []);

  const handleClaimMailReward = useCallback(
    (mailId: string) => {
      const msg = mailbox.find((m) => m.id === mailId);
      if (!msg || !msg.reward || msg.rewardClaimed) return;
      const rw = msg.reward;
      if (rw.gold) setGold((g) => g + rw.gold!);
      if (rw.gems) setGems((gm) => gm + rw.gems!);
      setInventory((inv) => {
        const nextBalls = { ...inv.balls };
        if (rw.balls) {
          for (const [k, v] of Object.entries(rw.balls)) {
            const bk = k as BallKind;
            nextBalls[bk] = (nextBalls[bk] ?? 0) + (v ?? 0);
          }
        }
        return {
          ...inv,
          balls: nextBalls,
          stones: rw.stone
            ? { ...inv.stones, [rw.stone]: (inv.stones[rw.stone] ?? 0) + 1 }
            : inv.stones,
          tms: rw.tmId
            ? { ...inv.tms, [rw.tmId]: (inv.tms[rw.tmId] ?? 0) + 1 }
            : inv.tms,
        };
      });
      setMailbox((prev) =>
        prev.map((m) =>
          m.id === mailId ? { ...m, read: true, rewardClaimed: true } : m
        )
      );
      pushChat('Correo', 'Botín', `Recompensa de correo "${msg.title}" reclamada.`);
    },
    [mailbox, pushChat]
  );

  const handleOpenCreatureFromMail = useCallback((uid: string) => {
    setSheetUid(uid);
    setActiveModal('sheet');
  }, []);

  // Latest-state refs so intervals never reset every 200ms
  const wildMonstersRef = useRef(wildMonsters);
  wildMonstersRef.current = wildMonsters;
  const skillCooldownsRef = useRef(skillCooldowns);
  skillCooldownsRef.current = skillCooldowns;
  const targetMonsterIdRef = useRef(targetMonsterId);
  targetMonsterIdRef.current = targetMonsterId;
  const activeCreatureRef = useRef(activeCreature);
  activeCreatureRef.current = activeCreature;
  const helperRef = useRef(helper);
  helperRef.current = helper;
  const inventoryRef = useRef(inventory);
  inventoryRef.current = inventory;
  const activeBoostsRef = useRef(activeBoosts);
  activeBoostsRef.current = activeBoosts;
  const teamRef = useRef(team);
  teamRef.current = team;
  const currentZoneRef = useRef(currentZone);
  currentZoneRef.current = currentZone;
  const handleCastSkillRef = useRef(handleCastSkill);
  handleCastSkillRef.current = handleCastSkill;
  const handleThrowBallRef = useRef(handleThrowBall);
  handleThrowBallRef.current = handleThrowBall;
  const handleUsePotionRef = useRef(handleUsePotion);
  handleUsePotionRef.current = handleUsePotion;
  const handleUseSuperPotionRef = useRef(handleUseSuperPotion);
  handleUseSuperPotionRef.current = handleUseSuperPotion;
  const handleUseStatusHealRef = useRef(handleUseStatusHeal);
  handleUseStatusHealRef.current = handleUseStatusHeal;
  const handleSelectZoneRef = useRef(handleSelectZone);
  handleSelectZoneRef.current = handleSelectZone;
  const handleHealTeamRef = useRef(handleHealTeam);
  handleHealTeamRef.current = handleHealTeam;
  const addFloatTextRef = useRef(addFloatText);
  addFloatTextRef.current = addFloatText;
  const pushChatRef = useRef(pushChat);
  pushChatRef.current = pushChat;
  const addCombatEffectRef = useRef(addCombatEffect);
  addCombatEffectRef.current = addCombatEffect;
  const guildStateRef = useRef(guildState);
  guildStateRef.current = guildState;
  const clanStateRef = useRef(clanState);
  clanStateRef.current = clanState;
  const worldWeatherRef = useRef(worldWeather);
  worldWeatherRef.current = worldWeather;
  const playerLevelRef = useRef(playerLevel);
  playerLevelRef.current = playerLevel;
  const playerExpPctRef = useRef(playerExpPct);
  playerExpPctRef.current = playerExpPct;
  const creaturesRef = useRef(creatures);
  creaturesRef.current = creatures;
  const currentAccountRef = useRef(currentAccount);
  currentAccountRef.current = currentAccount;
  const selectedServerRef = useRef(selectedServer);
  selectedServerRef.current = selectedServer;
  const isCompeteBattleActiveRef = useRef(isCompeteBattleActive);
  isCompeteBattleActiveRef.current = isCompeteBattleActive;
  const activeEquippedVelRef = useRef(activeEquippedVel);
  activeEquippedVelRef.current = activeEquippedVel;
  const awardPassExpRef = useRef(awardPassExp);
  awardPassExpRef.current = awardPassExp;
  const trackMissionEventRef = useRef(trackMissionEvent);
  trackMissionEventRef.current = trackMissionEvent;

  const getAccountCheckpointKey = useCallback((): string | null => {
    const acc = currentAccountRef.current?.username ?? playerNameRef.current;
    const srv = selectedServerRef.current ?? 'official_beta';
    if (!acc) return null;
    return `${acc.trim().toLowerCase()}:${srv}`;
  }, []);

  const syncServerAfkCheckpoint = useCallback(
    (active: boolean, zoneId: string, useBeacon = false) => {
      const accountKey = getAccountCheckpointKey();
      if (!accountKey) return;
      const bodyStr = JSON.stringify({
        accountKey,
        zoneId,
        autoHuntActive: active,
      });
      try {
        if (useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
          const blob = new Blob([bodyStr], { type: 'application/json' });
          navigator.sendBeacon('/api/afk/checkpoint', blob);
          return;
        }
        fetch('/api/afk/checkpoint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: bodyStr,
          keepalive: true,
        }).catch(() => {});
      } catch {
        // Ignore network failure on static hosts
      }
    },
    [getAccountCheckpointKey]
  );

  const runBackgroundHuntCatchup = useCallback(
    (elapsedSec: number, mode: 'background_tab' | 'offline_afk', zoneOverrideId?: string) => {
      const targetZone =
        (zoneOverrideId ? HUNT_ZONES.find((z) => z.id === zoneOverrideId) : null) ??
        currentZoneRef.current;
      const active = activeCreatureRef.current;
      const hCfg = helperRef.current;
      if (
        !targetZone ||
        targetZone.isSafeHub ||
        targetZone.id === 'world_boss_arena' ||
        !active ||
        active.hp <= 0 ||
        !hCfg.enabled ||
        !hCfg.autoHunt
      ) {
        return null;
      }

      const gState = guildStateRef.current;
      const cState = clanStateRef.current;
      const wEnv = worldWeatherRef.current;
      const curVipTier = activeVipTierRef.current;
      const curVipDef = curVipTier
        ? VIP_TIERS_CATALOG.find((t) => t.id === curVipTier) ?? null
        : null;
      const boostsSnap = activeBoostsRef.current;
      const guildScale = 1 + (gState.guildLevel - 1) * 0.04;
      const clanGoldMult = 1 + getClanPassiveBonusPct(cState.activeClan, 'gold_hunt') / 100;
      const clanExpMult = 1 + getClanPassiveBonusPct(cState.activeClan, 'exp_boost') / 100;
      const seasonGoldMult = wEnv.season.id === 'summer' ? 1.05 : 1;
      const seasonExpMult =
        1 + wEnv.season.expBonusPct / 100 + (wEnv.weather.id === 'clear' ? 0.03 : 0);
      const weatherDropMult =
        1 + (wEnv.season.dropBonusPct + (wEnv.weather.id === 'rain' ? 4 : 0)) / 100;

      const vipGoldMult = 1 + (curVipDef?.goldBonusPct ?? 0) / 100;
      const vipExpMult = 1 + (curVipDef?.expBonusPct ?? 0) / 100;
      const colBonus = collectionBonusesRef.current;

      const goldBonusMult =
        (gState.joinedGuildId === 'orden_kanto' ? 1.12 * guildScale : 1) *
        clanGoldMult *
        seasonGoldMult *
        vipGoldMult *
        (1 + colBonus.goldBonusPct / 100);
      const expBonusMult =
        (gState.joinedGuildId === 'orden_kanto' ? 1.1 * guildScale : 1) *
        clanExpMult *
        seasonExpMult *
        vipExpMult *
        (1 + colBonus.expBonusPct / 100);
      const stoneDropMult =
        (gState.joinedGuildId === 'guardianes_johto' ? 1.15 * guildScale : 1) *
        weatherDropMult;

      const shinyBonusPct =
        getActiveShinyBonusPct(boostsSnap) +
        wEnv.weather.shinyBonusPct +
        (curVipDef?.shinyBonusPct ?? 0) +
        colBonus.shinyRateBonusPct;
      const captureBonusPct =
        (boostsSnap.capture && boostsSnap.capture.expiresAt > Date.now()
          ? boostsSnap.capture.powerPct
          : 0) +
        (curVipDef?.captureBonusPct ?? 0) +
        getClanPassiveBonusPct(cState.activeClan, 'capture_rate');

      const teamOtherAliveCount = creaturesRef.current.filter(
        (c) => c.inTeam && c.uid !== active.uid && c.hp > 0
      ).length;

      const simResult: BackgroundHuntSimResult = simulateBackgroundHuntElapsed({
        elapsedSec,
        mode,
        zone: targetZone,
        zonePool: getZoneSpawnPool(targetZone),
        activeCreature: active,
        teamOtherAliveCount,
        playerLevel: playerLevelRef.current,
        inventory: inventoryRef.current,
        helper: hCfg,
        activeBoosts: boostsSnap,
        isVipActive: isVipActiveRef.current,
        goldBonusMult,
        expBonusMult,
        stoneDropMult,
        shinyBonusPct,
        captureBonusPct,
        creaturesCount: creaturesRef.current.filter((c) => !c.inTeam).length,
        maxStorageCapacity: maxBoxCapacityRef.current,
        santaEvent: santaEventRef.current,
      });

      if (simResult.defeatedCount <= 0 && !simResult.faintedWarning) {
        return null;
      }

      if (Object.keys(simResult.gainedSantaCandies ?? {}).length > 0) {
        setSantaEvent((prev) => {
          const nextCandies = { ...prev.candies };
          for (const phase of SANTA_EVENT_PHASES) {
            const added = simResult.gainedSantaCandies[phase.candyId] ?? 0;
            if (added > 0) {
              nextCandies[phase.candyId] = Math.min(
                phase.requiredCount,
                (nextCandies[phase.candyId] ?? 0) + added
              );
            }
          }
          return { ...prev, candies: nextCandies };
        });
      }

      if (simResult.goldEarned > 0) {
        setGold((g) => g + simResult.goldEarned);
      }
      if (simResult.passExpGain > 0) {
        awardPassExpRef.current(simResult.passExpGain);
      }
      if (simResult.defeatedCount > 0) {
        trackMissionEventRef.current((m) => ({
          ...m,
          totalDefeats: m.totalDefeats + simResult.defeatedCount,
          daily: { ...m.daily, defeats: m.daily.defeats + simResult.defeatedCount },
        }));
      }

      if (cState.activeClan && simResult.defeatedCount > 0) {
        setClanState((prev) => {
          const normC = ensureCurrentClanWeekly(prev);
          if (!normC.activeClan) return normC;
          const nextExp = normC.activeClan.exp + simResult.clanContributionGain;
          const nextLv = computeClanEffectiveLevel(
            nextExp,
            normC.activeClan.members.length
          ).level;
          return {
            ...normC,
            contributionPoints: normC.contributionPoints + simResult.clanContributionGain,
            weekly: {
              ...normC.weekly!,
              wildDefeats: (normC.weekly?.wildDefeats ?? 0) + simResult.defeatedCount,
            },
            activeClan: {
              ...normC.activeClan,
              exp: nextExp,
              level: nextLv,
              members: normC.activeClan.members.map((m) =>
                m.isPlayer
                  ? {
                      ...m,
                      level: playerLevelRef.current,
                      contribution: m.contribution + simResult.clanContributionGain,
                    }
                  : m
              ),
            },
          };
        });
      }

      if (simResult.trainerExpGain > 0) {
        let nextEp = playerExpPctRef.current + simResult.trainerExpGain;
        let levelsGained = 0;
        while (nextEp >= 100) {
          nextEp -= 100;
          levelsGained += 1;
        }
        setPlayerExpPct(nextEp);
        if (levelsGained > 0) {
          setPlayerLevel((lv) => {
            const updated = lv + levelsGained;
            if (lv < 120 && updated >= 120) {
              pushChatRef.current(
                'Atlas',
                'Sistema',
                '¡Has alcanzado Entrenador Nv. 120! Ya puedes viajar a la Región Johto (Gen 2 · Nv. 120+) en el Atlas.'
              );
            }
            if (lv < 180 && updated >= 180) {
              pushChatRef.current(
                'Atlas',
                'Sistema',
                '¡Has alcanzado Entrenador Nv. 180! Ya puedes viajar a la Región Hoenn (Gen 3 · Nv. 220+) en el Atlas.'
              );
            }
            return updated;
          });
        }
      }

      if (simResult.discoveredSlugs.length > 0) {
        setDiscoveredSpecies((prev) => {
          const next = new Set(prev);
          for (const slug of simResult.discoveredSlugs) next.add(slug);
          return next;
        });
      }
      if (simResult.shinyDiscoveredSlugs.length > 0) {
        setShinyDiscoveredSpecies((prev) => {
          const next = new Set(prev);
          for (const slug of simResult.shinyDiscoveredSlugs) next.add(slug);
          return next;
        });
      }

      setCreatures((prev) => {
        const updated = prev.map((c) => {
          const isLeader = c.uid === active.uid;
          const isShare = !isLeader && c.inTeam && c.hp > 0;
          const gained = isLeader
            ? simResult.pokeExpLeader
            : isShare
              ? simResult.pokeExpSharedEach
              : 0;
          if (gained <= 0 && !isLeader) return c;

          const cSp = POKEMON_BY_SLUG[c.speciesSlug];
          if (!cSp) return c;
          let newExp = c.exp + gained;
          let newLv = c.level;
          let newNext = c.nextExp;
          let extraPts = 0;
          while (newExp >= newNext) {
            newExp -= newNext;
            newLv += 1;
            newNext = Math.round(120 * Math.pow(newLv, 1.35));
            extraPts += 1;
          }
          const nextDraft: CreatureInstance = {
            ...c,
            level: newLv,
            exp: newExp,
            nextExp: newNext,
            availableAttrPoints: c.availableAttrPoints + extraPts,
          };
          const nextCalc = computeEquippedCreatureStats(nextDraft, cSp);
          const newMaxHp = Math.max(72, nextCalc.ps * 3 + newLv * 10 + 18);
          const nextHp =
            extraPts > 0
              ? newMaxHp
              : isLeader
                ? Math.min(newMaxHp, simResult.resultingActiveHp)
                : c.hp;
          return {
            ...nextDraft,
            maxHp: newMaxHp,
            hp: nextHp,
          };
        });
        const freeBoxSlots = Math.max(
          0,
          maxBoxCapacityRef.current - updated.filter((c) => !c.inTeam).length
        );
        const safeCaptured = simResult.capturedCreatures.slice(0, freeBoxSlots);
        const merged =
          safeCaptured.length > 0
            ? [...updated, ...safeCaptured]
            : updated;
        setMailbox((prevMail) => mergeEvolutionMails(prevMail, merged));
        return merged;
      });

      setInventory((inv) => {
        const nextBalls = { ...inv.balls };
        for (const [bk, cnt] of Object.entries(simResult.ballsConsumed)) {
          const k = bk as BallKind;
          nextBalls[k] = Math.max(0, (nextBalls[k] ?? 0) - (cnt ?? 0));
        }
        for (const [bk, cnt] of Object.entries(simResult.gainedInventory.balls)) {
          const k = bk as BallKind;
          nextBalls[k] = (nextBalls[k] ?? 0) + (cnt ?? 0);
        }

        const nextEss = { ...inv.essences };
        for (const [el, cnt] of Object.entries(simResult.gainedInventory.essences)) {
          const k = el as ElementType;
          nextEss[k] = (nextEss[k] ?? 0) + (cnt ?? 0);
        }

        const nextCandies = { ...createDefaultCandies(), ...(inv.candies ?? {}) };
        for (const [el, cnt] of Object.entries(simResult.gainedInventory.candies)) {
          const k = el as ElementType;
          nextCandies[k] = (nextCandies[k] ?? 0) + (cnt ?? 0);
        }

        const nextStones = { ...inv.stones };
        for (const [st, cnt] of Object.entries(simResult.gainedInventory.stones)) {
          const k = st as EvoStoneId | 'stone_shiny';
          nextStones[k] = (nextStones[k] ?? 0) + (cnt ?? 0);
        }

        const nextBerries = { ...inv.berries };
        for (const [br, cnt] of Object.entries(simResult.gainedInventory.berries)) {
          const k = br as BerryId;
          nextBerries[k] = (nextBerries[k] ?? 0) + (cnt ?? 0);
        }

        const nextTms = { ...inv.tms };
        for (const [tmId, cnt] of Object.entries(simResult.gainedInventory.tms)) {
          nextTms[tmId] = (nextTms[tmId] ?? 0) + cnt;
        }

        const nextMaterials =
          simResult.gainedInventory.materials.length > 0
            ? mergeMaterialSlots([
                ...inv.materials,
                ...simResult.gainedInventory.materials,
              ])
            : inv.materials;

        return {
          ...inv,
          potions: Math.max(0, inv.potions - simResult.potionsConsumed) + simResult.gainedInventory.potions,
          superPotions: Math.max(0, (inv.superPotions ?? 0) - simResult.superPotionsConsumed),
          balls: nextBalls,
          essences: nextEss,
          candies: nextCandies,
          stones: nextStones,
          berries: nextBerries,
          tms: nextTms,
          materials: nextMaterials,
        };
      });

      const dropItemsCount = simResult.dropItemsForSession.reduce(
        (acc, d) => acc + d.count,
        0
      );
      setHuntSessionStats((prev) => {
        if (!prev) return prev;
        const nextDropMap: Record<string, HuntSessionDropEntry> = {
          ...(prev.dropItems ?? {}),
        };
        for (const d of simResult.dropItemsForSession) {
          const cur = nextDropMap[d.id];
          nextDropMap[d.id] = cur ? { ...cur, count: cur.count + d.count } : d;
        }
        return {
          ...prev,
          goldEarned: prev.goldEarned + simResult.goldEarned,
          pokeExpEarned: prev.pokeExpEarned + simResult.totalPokeExpEarned,
          trainerExpEarned: prev.trainerExpEarned + simResult.trainerExpGain,
          dropsCount: prev.dropsCount + dropItemsCount,
          defeatedCount: prev.defeatedCount + simResult.defeatedCount,
          dropItems: nextDropMap,
        };
      });

      lastCloudSaveAtRef.current = 0;
      const MIN_BACKGROUND_TAB_POPUP_SECONDS = 180;
      const shouldNotifyBackground =
        mode === 'offline_afk' ||
        simResult.summary.elapsedSec >= MIN_BACKGROUND_TAB_POPUP_SECONDS;
      if (shouldNotifyBackground) {
        setBackgroundHuntSummary(simResult.summary);
        const labelMode =
          mode === 'offline_afk' ? 'Caza AFK Offline' : 'Caza en Segundo Plano';
        pushChatRef.current(
          labelMode,
          'Botín',
          `${targetZone.name} (${formatDurationCompact(simResult.summary.elapsedSec)}): ${simResult.defeatedCount} derrotas, +${simResult.goldEarned.toLocaleString('es-ES')} Oro, +${simResult.totalPokeExpEarned.toLocaleString('es-ES')} EXP Pokémon${simResult.capturedCreatures.length > 0 ? `, ${simResult.capturedCreatures.length} capturados` : ''}.`
        );
      }
      return simResult;
    },
    []
  );

  // Reset active frame anchor cleanly when switching zones or toggling Auto-Hunt
  useEffect(() => {
    lastActiveHuntFrameRef.current = Date.now();
    backgroundHuntLeftAtRef.current = null;
  }, [currentZoneId, helper.enabled, helper.autoHunt, showIntro, hasCreatedCharacter]);

  // 1 & 2. Unified Background / Tab-Switch / Window-Occlusion Catch-up + Server AFK Heartbeat
  useEffect(() => {
    if (showIntro || !hasCreatedCharacter || !currentAccount || !selectedServer) {
      return;
    }

    const isActivelyHuntingNow = () => {
      const z = currentZoneRef.current;
      const h = helperRef.current;
      const a = activeCreatureRef.current;
      return Boolean(
        h.enabled &&
          h.autoHunt &&
          !z.isSafeHub &&
          z.id !== 'world_boss_arena' &&
          !isCompeteBattleActiveRef.current &&
          a &&
          a.hp > 0
      );
    };

    const tryCatchUpFromBackground = (explicitGapSec?: number) => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = Date.now();
      const leftAt = backgroundHuntLeftAtRef.current ?? lastActiveHuntFrameRef.current;
      const computedGapSec =
        typeof explicitGapSec === 'number'
          ? explicitGapSec
          : Math.floor((now - leftAt) / 1000);
      backgroundHuntLeftAtRef.current = null;
      lastActiveHuntFrameRef.current = now;

      const huntingNow = isActivelyHuntingNow();
      if (huntingNow && computedGapSec >= MIN_BACKGROUND_CATCHUP_SECONDS) {
        runBackgroundHuntCatchup(
          Math.min(MAX_AFK_HUNT_SECONDS, computedGapSec),
          'background_tab'
        );
      }
      syncServerAfkCheckpoint(huntingNow, currentZoneRef.current.id, false);
    };

    onHuntFrameGapRef.current = (gapSec: number) => {
      tryCatchUpFromBackground(gapSec);
    };

    const onVisibilityChange = () => {
      const z = currentZoneRef.current;
      const huntingNow = isActivelyHuntingNow();
      if (document.hidden) {
        if (huntingNow && backgroundHuntLeftAtRef.current === null) {
          backgroundHuntLeftAtRef.current = lastActiveHuntFrameRef.current || Date.now();
          persistSaveSnapshot();
          syncServerAfkCheckpoint(true, z.id, false);
        }
        return;
      }
      tryCatchUpFromBackground();
    };

    const onWindowFocus = () => {
      tryCatchUpFromBackground();
    };

    const onPageHide = () => {
      const z = currentZoneRef.current;
      const huntingNow = isActivelyHuntingNow();
      const wasAlreadyHidden = backgroundHuntLeftAtRef.current !== null;
      if (huntingNow && !wasAlreadyHidden) {
        backgroundHuntLeftAtRef.current = lastActiveHuntFrameRef.current || Date.now();
      }
      persistSaveSnapshot();
      // Preserve existing hidden timestamp on server if tab was already hidden before closing
      if (huntingNow && !wasAlreadyHidden) {
        syncServerAfkCheckpoint(true, z.id, true);
      } else if (!huntingNow) {
        syncServerAfkCheckpoint(false, z.id, true);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('pagehide', onPageHide);

    // Periodic 15s server checkpoint heartbeat ONLY while tab is visible/active
    if (!document.hidden) {
      syncServerAfkCheckpoint(isActivelyHuntingNow(), currentZoneRef.current.id, false);
    }
    const hbTimer = window.setInterval(() => {
      if (document.hidden || backgroundHuntLeftAtRef.current !== null) return;
      syncServerAfkCheckpoint(isActivelyHuntingNow(), currentZoneRef.current.id, false);
    }, 15_000);

    return () => {
      onHuntFrameGapRef.current = () => {};
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('pagehide', onPageHide);
      window.clearInterval(hbTimer);
    };
  }, [
    showIntro,
    hasCreatedCharacter,
    currentAccount,
    selectedServer,
    persistSaveSnapshot,
    syncServerAfkCheckpoint,
    runBackgroundHuntCatchup,
  ]);

  // 3. One-time server-verified Offline AFK hunt claim when entering the world (with Cloud/Local fallback for Render restarts)
  useEffect(() => {
    if (
      showIntro ||
      !hasCreatedCharacter ||
      !currentAccount ||
      !selectedServer ||
      offlineAfkClaimedRef.current
    ) {
      return;
    }

    offlineAfkClaimedRef.current = true;
    lastActiveHuntFrameRef.current = Date.now();
    backgroundHuntLeftAtRef.current = null;
    const fallbackCheckpoint = pendingLocalAfkCheckpointRef.current;
    pendingLocalAfkCheckpointRef.current = null;
    const accountKey = getAccountCheckpointKey();
    if (!accountKey) return;

    const tryClaimFromLocalOrCloudFallback = () => {
      if (!fallbackCheckpoint || !fallbackCheckpoint.autoHuntActive) return;
      const elapsedSec = Math.min(
        MAX_AFK_HUNT_SECONDS,
        Math.floor((Date.now() - fallbackCheckpoint.lastActiveAt) / 1000)
      );
      if (elapsedSec >= MIN_OFFLINE_AFK_CLAIM_SECONDS) {
        runBackgroundHuntCatchup(elapsedSec, 'offline_afk', fallbackCheckpoint.zoneId);
      }
    };

    let cancelled = false;
    fetch('/api/afk/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountKey }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as {
          claimed?: boolean;
          elapsedSec?: number;
          zoneId?: string;
          reason?: string;
        };
      })
      .then((data) => {
        if (cancelled) return;
        if (
          data?.claimed &&
          typeof data.elapsedSec === 'number' &&
          data.elapsedSec >= MIN_OFFLINE_AFK_CLAIM_SECONDS &&
          typeof data.zoneId === 'string'
        ) {
          runBackgroundHuntCatchup(
            Math.min(MAX_AFK_HUNT_SECONDS, data.elapsedSec),
            'offline_afk',
            data.zoneId
          );
          return;
        }
        // If server restarted (e.g. Render ephemeral storage) and returned inactive, recover from Cloud/Local checkpoint
        if (!data?.claimed && data?.reason !== 'too_short') {
          tryClaimFromLocalOrCloudFallback();
        }
      })
      .catch(() => {
        if (cancelled) return;
        tryClaimFromLocalOrCloudFallback();
      });

    return () => {
      cancelled = true;
    };
  }, [
    showIntro,
    hasCreatedCharacter,
    currentAccount,
    selectedServer,
    getAccountCheckpointKey,
    runBackgroundHuntCatchup,
  ]);

  const presenceMetaRef = useRef({
    playerName,
    playerLevel,
    heroGender,
    heroOutfit,
    heroAura,
    mountId: equippedMount,
    mountColor,
    activeVipTier,
    clanBadge: clanState.activeClan
      ? {
          name: clanState.activeClan.name,
          tag: clanState.activeClan.tag,
          emblem: clanState.activeClan.emblem,
        }
      : null,
    zoneId: currentZoneId,
    companionSlug: activeCreature?.speciesSlug ?? null,
    companionShiny: Boolean(activeCreature?.isShiny),
  });
  presenceMetaRef.current = {
    playerName,
    playerLevel,
    heroGender,
    heroOutfit,
    heroAura,
    mountId: equippedMount,
    mountColor,
    activeVipTier,
    clanBadge: clanState.activeClan
      ? {
          name: clanState.activeClan.name,
          tag: clanState.activeClan.tag,
          emblem: clanState.activeClan.emblem,
        }
      : null,
    zoneId: currentZoneId,
    companionSlug: activeCreature?.speciesSlug ?? null,
    companionShiny: Boolean(activeCreature?.isShiny),
  };
  const activeClanIdRef = useRef<string | null>(clanState.activeClan?.id ?? null);
  activeClanIdRef.current = clanState.activeClan?.id ?? null;

  // Real-time WebSocket multiplayer sync:
  // - Global & Clan chat persist cleanly during the connected session
  // - Players see each other inside Villa Brisa & World Boss Arena (never in normal hunt zones)
  // - World Boss schedule, shared HP, leaderboard, and hit VFX are server-authoritative
  useEffect(() => {
    if (showIntro || !hasCreatedCharacter) {
      setRemoteZonePlayers([]);
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // ignore
        }
        wsRef.current = null;
      }
      return;
    }

    let disposed = false;
    let reconnectTimer: number | null = null;
    let reconnectAttempts = 0;

    const applyIncomingWorldBoss = (incoming: WorldBossEventState) => {
      const nextBossState: WorldBossEventState = {
        ...incoming,
        isAuthoritative: true,
      };
      if (typeof incoming.bossMaxHp === 'number' && incoming.bossMaxHp > 0) {
        worldBossLastKnownHpRef.current = {
          hp: Math.max(0, incoming.bossHp ?? worldBossLastKnownHpRef.current.hp),
          maxHp: incoming.bossMaxHp,
          level: incoming.bossLevel ?? 250,
        };
      }
      worldBossStateRef.current = nextBossState;
      setWorldBossState(nextBossState);

      const announceKey = `${incoming.cycleKey}:${incoming.status}`;
      if (
        (incoming.status === 'pre1' || incoming.status === 'active') &&
        worldBossLastAnnouncementRef.current !== announceKey
      ) {
        worldBossLastAnnouncementRef.current = announceKey;
        pushWildBannerRef.current({
          slug: incoming.bossSlug,
          name: incoming.bossName,
          kind: 'spawn',
          isShiny: true,
          message:
            incoming.status === 'pre1'
              ? `¡FALTA 1 MINUTO! ${incoming.bossName} Legendario Shiny está por abrir su Arena Mundial.`
              : `¡BOSS MUNDIAL ACTIVO! ${incoming.bossName} Legendario Shiny apareció en la Arena.`,
        });
      }

      if (currentZoneRef.current.id === 'world_boss_arena') {
        if (incoming.includeNpcs === false) {
          setWorldBossRaiders([]);
        } else {
          setWorldBossRaiders((prev) =>
            prev.length > 0
              ? prev
              : createWorldBossRaiders({ x: 900, y: 540 }, playerLevelRef.current)
          );
        }
        setWildMonsters((prev) => {
          const cur = prev[0];
          if (!cur || cur.speciesSlug !== incoming.bossSlug) {
            const spawned = createWorldBossMonster(
              incoming.bossSlug,
              incoming.bossLevel ?? playerLevelRef.current
            );
            return [
              {
                ...spawned,
                level: incoming.bossLevel ?? spawned.level,
                hp: Math.max(0, incoming.bossHp ?? spawned.hp),
                maxHp: incoming.bossMaxHp ?? spawned.maxHp,
              },
            ];
          }
          return prev.map((m, idx) =>
            idx === 0
              ? {
                  ...m,
                  level: incoming.bossLevel ?? m.level,
                  hp: Math.max(0, incoming.bossHp ?? m.hp),
                  maxHp: incoming.bossMaxHp ?? m.maxHp,
                }
              : m
          );
        });
      }
    };

    // Same-browser tab BroadcastChannel fallback if static host has no WS backend
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('pokeidleve_villa_sync');
      bcRef.current = bc;
      bc.onmessage = (ev) => {
        if (disposed || (wsRef.current && wsRef.current.readyState === WebSocket.OPEN)) return;
        const data = ev.data as {
          type?: string;
          senderSessionId?: string;
          payload?: Record<string, unknown>;
        };
        if (!data || data.senderSessionId === wsSessionIdRef.current) return;
        if (data.type === 'chat:global' && data.payload) {
          const m = data.payload as unknown as ChatMessage;
          pushChatRef.current(m.author, 'Global', m.text, {
            id: m.id,
            timestamp: m.timestamp,
            vipTier: m.vipTier,
            linkedPokemon: m.linkedPokemon,
            fromRemote: true,
          });
        } else if (data.type === 'chat:clan' && data.payload) {
          const m = data.payload as unknown as ChatMessage;
          if (m.clanId && m.clanId === activeClanIdRef.current) {
            pushChatRef.current(m.author, 'Clan', m.text, {
              id: m.id,
              timestamp: m.timestamp,
              vipTier: m.vipTier,
              clanId: m.clanId,
              clanTag: m.clanTag,
              linkedPokemon: m.linkedPokemon,
              fromRemote: true,
            });
          }
        } else if (data.type === 'presence:update' && data.payload) {
          const rp = data.payload as unknown as RemotePlayerPresence;
          const myZone = currentZoneRef.current.id;
          if (myZone !== 'villa_brisa' && myZone !== 'world_boss_arena') {
            setRemoteZonePlayers([]);
            return;
          }
          setRemoteZonePlayers((prev) => {
            const filtered = prev.filter(
              (p) => p.sessionId !== rp.sessionId && Date.now() - p.updatedAt < 15_000
            );
            if (rp.zoneId !== myZone) return filtered;
            return [...filtered, { ...rp, updatedAt: Date.now() }];
          });
        } else if (data.type === 'presence:leave' && data.payload) {
          const sid = String((data.payload as { sessionId?: string }).sessionId ?? '');
          setRemoteZonePlayers((prev) => prev.filter((p) => p.sessionId !== sid));
        }
      };
    }

    const buildPresencePayload = (): RemotePlayerPresence => {
      const m = presenceMetaRef.current;
      const speech = trainerSpeechRef.current;
      return {
        sessionId: wsSessionIdRef.current,
        accountKey: getAccountCheckpointKey() ?? undefined,
        name: m.playerName,
        level: m.playerLevel,
        gender: m.heroGender,
        outfit: m.heroOutfit,
        aura: m.heroAura,
        mountId: m.mountId,
        mountColor: m.mountColor,
        vipTier: m.activeVipTier,
        clanBadge: m.clanBadge,
        zoneId: m.zoneId,
        x: Math.round(heroPosRef.current.x),
        y: Math.round(heroPosRef.current.y),
        facing: heroMotionRef.current.facing,
        isMoving: heroMotionRef.current.isMoving,
        companionSlug: m.companionSlug,
        companionShiny: m.companionShiny,
        speechText: speech && Date.now() < speech.until ? speech.text : undefined,
        speechUntil: speech && Date.now() < speech.until ? speech.until : undefined,
        updatedAt: Date.now(),
      };
    };

    const sendPresence = () => {
      if (disposed) return;
      const payload = buildPresencePayload();
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({ type: 'presence:update', payload }));
        } catch {
          // ignore
        }
      } else if (bcRef.current) {
        try {
          bcRef.current.postMessage({
            type: 'presence:update',
            senderSessionId: wsSessionIdRef.current,
            payload,
          });
        } catch {
          // ignore
        }
      }
    };

    const connectWs = () => {
      if (disposed) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${proto}//${window.location.host}/ws`;
      let socket: WebSocket;
      try {
        socket = new WebSocket(url);
      } catch {
        return;
      }
      wsRef.current = socket;

      socket.onopen = () => {
        reconnectAttempts = 0;
        sendPresence();
        if (activeClanIdRef.current) {
          try {
            socket.send(
              JSON.stringify({
                type: 'clan:subscribe',
                payload: { clanId: activeClanIdRef.current },
              })
            );
          } catch {
            // ignore
          }
        }
      };

      socket.onmessage = (ev) => {
        if (disposed) return;
        try {
          const msg = JSON.parse(String(ev.data)) as {
            type?: string;
            onlineCount?: number;
            villaPlayers?: RemotePlayerPresence[];
            bossArenaPlayers?: RemotePlayerPresence[];
            players?: RemotePlayerPresence[];
            globalChat?: ChatMessage[];
            clanId?: string;
            messages?: ChatMessage[];
            message?: ChatMessage;
            worldBoss?: WorldBossEventState;
            fx?: {
              sessionId: string;
              name: string;
              damage: number;
              element: ElementType;
              skillName?: string;
              isCrit?: boolean;
              sourceX: number;
              sourceY: number;
            };
          };
          if (!msg || typeof msg.type !== 'string') return;

          if (msg.type === 'init') {
            if (typeof msg.onlineCount === 'number' && Number.isFinite(msg.onlineCount)) {
              setOnlinePlayersCount(Math.max(1, Math.round(msg.onlineCount)));
            }
            if (Array.isArray(msg.globalChat)) {
              for (const cm of msg.globalChat) {
                pushChatRef.current(cm.author, 'Global', cm.text, {
                  id: cm.id,
                  timestamp: cm.timestamp,
                  vipTier: cm.vipTier,
                  linkedPokemon: cm.linkedPokemon,
                  fromRemote: true,
                });
              }
            }
            if (msg.worldBoss) {
              applyIncomingWorldBoss(msg.worldBoss);
            }
            const curZ = currentZoneRef.current.id;
            if (curZ === 'villa_brisa' && Array.isArray(msg.villaPlayers)) {
              setRemoteZonePlayers(
                msg.villaPlayers.filter(
                  (p) => p.sessionId !== wsSessionIdRef.current && p.zoneId === 'villa_brisa'
                )
              );
            } else if (curZ === 'world_boss_arena' && Array.isArray(msg.bossArenaPlayers)) {
              setRemoteZonePlayers(
                msg.bossArenaPlayers.filter(
                  (p) => p.sessionId !== wsSessionIdRef.current && p.zoneId === 'world_boss_arena'
                )
              );
            } else {
              setRemoteZonePlayers([]);
            }
          } else if (msg.type === 'villa:roster') {
            if (currentZoneRef.current.id !== 'villa_brisa') {
              return;
            }
            const list = Array.isArray(msg.players) ? msg.players : [];
            setRemoteZonePlayers(
              list.filter(
                (p) => p.sessionId !== wsSessionIdRef.current && p.zoneId === 'villa_brisa'
              )
            );
          } else if (msg.type === 'world_boss:roster') {
            if (currentZoneRef.current.id !== 'world_boss_arena') {
              return;
            }
            const list = Array.isArray(msg.players) ? msg.players : [];
            setRemoteZonePlayers(
              list.filter(
                (p) => p.sessionId !== wsSessionIdRef.current && p.zoneId === 'world_boss_arena'
              )
            );
          } else if (msg.type === 'world:online_count') {
            if (typeof msg.onlineCount === 'number' && Number.isFinite(msg.onlineCount)) {
              setOnlinePlayersCount(Math.max(1, Math.round(msg.onlineCount)));
            }
          } else if (msg.type === 'world_boss:state' && msg.worldBoss) {
            applyIncomingWorldBoss(msg.worldBoss);
          } else if (msg.type === 'world_boss:hit_fx' && msg.fx) {
            if (currentZoneRef.current.id !== 'world_boss_arena') return;
            const fx = msg.fx;
            const bossTarget = wildMonstersRef.current[0];
            const bx = bossTarget?.x ?? 900;
            const by = bossTarget?.y ?? 540;
            const validElement = ELEMENT_COLORS[fx.element] ? fx.element : 'NORMAL';
            addCombatEffectRef.current(bx, by, validElement, 450, {
              sourceX: fx.sourceX,
              sourceY: fx.sourceY,
              category: 'Especial',
            });
            addFloatTextRef.current(
              bx + (Math.random() - 0.5) * 44,
              by - 44 - Math.random() * 18,
              `${fx.damage.toLocaleString('es-ES')} (${fx.name})`,
              ELEMENT_COLORS[validElement].hex,
              Boolean(fx.isCrit)
            );
            setWildMonsters((prev) =>
              prev.map((m, idx) =>
                idx === 0
                  ? { ...m, hitFlashUntil: performance.now() + 140, attackedByPlayer: true }
                  : m
              )
            );
          } else if (msg.type === 'world_boss:resolved' && msg.worldBoss) {
            applyIncomingWorldBoss(msg.worldBoss);
            const curBoss =
              wildMonstersRef.current[0] ??
              createWorldBossMonster(
                msg.worldBoss.bossSlug,
                msg.worldBoss.bossLevel ?? playerLevelRef.current
              );
            completeWorldBossDefeatRef.current(
              {
                ...curBoss,
                speciesSlug: msg.worldBoss.bossSlug,
                level: msg.worldBoss.bossLevel ?? curBoss.level,
                maxHp: msg.worldBoss.bossMaxHp ?? curBoss.maxHp,
                hp: 0,
              },
              msg.worldBoss.leaderboard,
              msg.worldBoss
            );
          } else if (msg.type === 'chat:global' && msg.message) {
            const cm = msg.message;
            pushChatRef.current(cm.author, 'Global', cm.text, {
              id: cm.id,
              timestamp: cm.timestamp,
              vipTier: cm.vipTier,
              linkedPokemon: cm.linkedPokemon,
              fromRemote: true,
            });
          } else if (msg.type === 'clan:history' && Array.isArray(msg.messages)) {
            if (msg.clanId && msg.clanId === activeClanIdRef.current) {
              for (const cm of msg.messages) {
                pushChatRef.current(cm.author, 'Clan', cm.text, {
                  id: cm.id,
                  timestamp: cm.timestamp,
                  vipTier: cm.vipTier,
                  clanId: cm.clanId ?? msg.clanId,
                  clanTag: cm.clanTag,
                  linkedPokemon: cm.linkedPokemon,
                  fromRemote: true,
                });
              }
            }
          } else if (msg.type === 'chat:clan' && msg.message) {
            const cm = msg.message;
            if (cm.clanId && cm.clanId === activeClanIdRef.current) {
              pushChatRef.current(cm.author, 'Clan', cm.text, {
                id: cm.id,
                timestamp: cm.timestamp,
                vipTier: cm.vipTier,
                clanId: cm.clanId,
                clanTag: cm.clanTag,
                linkedPokemon: cm.linkedPokemon,
                fromRemote: true,
              });
            }
          } else if (msg.type === 'vote:confirmed') {
            void syncAndClaimTopIdleVoteRef.current(false);
          }
        } catch {
          // ignore invalid frame
        }
      };

      socket.onclose = () => {
        if (wsRef.current === socket) {
          wsRef.current = null;
        }
        if (!disposed && reconnectAttempts < 6) {
          reconnectAttempts += 1;
          const delay = Math.min(12_000, 1200 * reconnectAttempts);
          reconnectTimer = window.setTimeout(connectWs, delay);
        }
      };
    };

    connectWs();

    let lastSentKey = '';
    let lastHeartbeat = 0;
    const syncTimer = window.setInterval(() => {
      if (disposed) return;
      const now = Date.now();
      const zId = currentZoneRef.current.id;
      const isSharedZone = zId === 'villa_brisa' || zId === 'world_boss_arena';
      if (!isSharedZone) {
        setRemoteZonePlayers((prev) => (prev.length > 0 ? [] : prev));
      }
      const m = presenceMetaRef.current;
      const hx = Math.round(heroPosRef.current.x);
      const hy = Math.round(heroPosRef.current.y);
      const speech = trainerSpeechRef.current;
      const activeSpeech = speech && now < speech.until ? speech.text : '';
      const key = isSharedZone
        ? `${zId}|${hx}|${hy}|${heroMotionRef.current.facing}|${heroMotionRef.current.isMoving}|${m.playerName}|${m.playerLevel}|${m.heroGender}|${m.heroOutfit}|${m.heroAura}|${m.mountId}|${m.mountColor}|${m.activeVipTier}|${m.companionSlug}|${m.companionShiny}|${activeSpeech}`
        : `${zId}|${m.playerName}`;

      const heartbeatInterval = isSharedZone ? 3500 : 8000;
      if (key !== lastSentKey || now - lastHeartbeat >= heartbeatInterval) {
        lastSentKey = key;
        lastHeartbeat = now;
        sendPresence();
      }
    }, 100);

    return () => {
      disposed = true;
      window.clearInterval(syncTimer);
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(
            JSON.stringify({
              type: 'presence:leave',
              payload: { sessionId: wsSessionIdRef.current },
            })
          );
        } catch {
          // ignore
        }
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (bc) {
        try {
          bc.postMessage({
            type: 'presence:leave',
            senderSessionId: wsSessionIdRef.current,
            payload: { sessionId: wsSessionIdRef.current },
          });
          bc.close();
        } catch {
          // ignore
        }
        bcRef.current = null;
      }
    };
  }, [showIntro, hasCreatedCharacter]);

  useEffect(() => {
    if (showIntro || !hasCreatedCharacter) return;
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    try {
      wsRef.current.send(
        JSON.stringify({
          type: 'clan:subscribe',
          payload: { clanId: clanState.activeClan?.id ?? '' },
        })
      );
    } catch {
      // ignore
    }
  }, [clanState.activeClan?.id, showIntro, hasCreatedCharacter]);

  // Sync audio volumes, music mode (Villa Brisa vs Hunt), and unlock WebAudio on first gesture
  useEffect(() => {
    const mode = showIntro || (currentZone.isSafeHub && !isCompeteBattleActive) ? 'villa' : 'hunt';
    soundEngine.setMusicMode(mode);
  }, [showIntro, currentZone.isSafeHub, isCompeteBattleActive]);

  useEffect(() => {
    soundEngine.setVolumes(
      soundSettings.muted ? 0 : soundSettings.musicVol,
      soundSettings.muted ? 0 : soundSettings.sfxVol
    );
  }, [soundSettings]);

  useEffect(() => {
    const onUnlock = () => {
      soundEngine.unlock();
      soundEngine.setMusicMode(
        showIntro || (currentZone.isSafeHub && !isCompeteBattleActive) ? 'villa' : 'hunt'
      );
      soundEngine.setVolumes(
        soundSettings.muted ? 0 : soundSettings.musicVol,
        soundSettings.muted ? 0 : soundSettings.sfxVol
      );
    };
    window.addEventListener('pointerdown', onUnlock, { once: true });
    window.addEventListener('keydown', onUnlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('keydown', onUnlock);
    };
  }, [soundSettings, showIntro, currentZone.isSafeHub, isCompeteBattleActive]);

  // Reset skill cooldowns cleanly on active creature switch
  useEffect(() => {
    skillReadyAtRef.current = [0, 0, 0, 0];
    setSkillCooldowns([0, 0, 0, 0]);
  }, [activeCreatureUid]);

  // Cooldowns & wild Pokémon wandering / capture-window expiration / respawning
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const z = currentZoneRef.current;

      const nowPerfCooldown = performance.now();
      setSkillCooldowns((prev) => {
        let changed = false;
        const next = prev.map((cd, idx) => {
          const remMs = (skillReadyAtRef.current[idx] ?? 0) - nowPerfCooldown;
          const targetCd = remMs > 0 ? Math.max(0.1, Number((remMs / 1000).toFixed(1))) : 0;
          if (targetCd !== cd) changed = true;
          return targetCd;
        });
        return changed ? next : prev;
      });

      setCreatures((prev) => {
        const hasExpired = prev.some(
          (c) =>
            c.statusEffect &&
            (!c.statusUntil || now >= c.statusUntil)
        );
        if (!hasExpired) return prev;
        return prev.map((c) =>
          c.statusEffect && (!c.statusUntil || now >= c.statusUntil)
            ? { ...c, statusEffect: null, statusUntil: undefined }
            : c
        );
      });

      const expiredLegendaries: { slug: string; name: string }[] = [];
      setWildMonsters((prev) => {
        const activeCoords = prev
          .filter((x) => x.respawnAt === 0 && x.hp > 0)
          .map((x) => ({ x: x.x, y: x.y }));

        return prev.map((m, idx) => {
          if (z.id === 'world_boss_arena') {
            return { ...m, vx: 0, vy: 0, x: m.homeX, y: m.homeY };
          }
          if (m.respawnAt > 0 && now >= m.respawnAt) {
            if (z.isSafeHub) return m;
            if (z.isLegendaryZone && z.legendarySlug) {
              const bossSp = POKEMON_BY_SLUG[z.legendarySlug];
              const freshLeg = createWildMonsterEntity(
                z,
                idx,
                activeCoords,
                bossSp ?? null,
                getActiveShinyBonusPct(activeBoostsRef.current) +
                  getDailyWorldWeather(now).weather.shinyBonusPct +
                  vipShinyBonusRef.current +
                  collectionBonusesRef.current.shinyRateBonusPct
              );
              activeCoords.push({ x: freshLeg.x, y: freshLeg.y });
              return freshLeg;
            }
            const fresh = createWildMonsterEntity(
              z,
              idx,
              activeCoords,
              null,
              getActiveShinyBonusPct(activeBoostsRef.current) +
                getDailyWorldWeather(now).weather.shinyBonusPct +
                vipShinyBonusRef.current +
                collectionBonusesRef.current.shinyRateBonusPct
            );
            activeCoords.push({ x: fresh.x, y: fresh.y });
            return fresh;
          }
          if (m.hp === 0 && m.respawnAt === 0 && now >= (m.captureUntil ?? 0)) {
            if (z.isLegendaryZone && z.legendarySlug === m.speciesSlug) {
              const legSp = POKEMON_BY_SLUG[m.speciesSlug];
              expiredLegendaries.push({
                slug: m.speciesSlug,
                name: legSp?.name ?? m.speciesSlug,
              });
              return {
                ...m,
                captureAttempted: true,
                captureUntil: 0,
                respawnAt: now + 86_400_000,
              };
            }
            return {
              ...m,
              captureUntil: 0,
              respawnAt: now + 3500,
            };
          }
          if (m.respawnAt > 0 || m.hp <= 0) return m;

          const statusExpired =
            Boolean(m.statusEffect) && (!m.statusUntil || now >= m.statusUntil);
          const debuffExpired = Boolean(m.debuffUntil) && now >= (m.debuffUntil ?? 0);

          let vx = m.vx;
          let vy = m.vy;
          if (Math.random() < 0.18) {
            const ang = Math.random() * Math.PI * 2;
            const wildWalkSpeed = Math.min(
              52,
              Math.max(15, 14 + m.level * 0.28 + m.statPower.vel * 0.08)
            );
            vx = Math.cos(ang) * wildWalkSpeed;
            vy = Math.sin(ang) * wildWalkSpeed;
          } else if (Math.random() < 0.14) {
            vx = 0;
            vy = 0;
          }
          const candX = Math.max(
            m.homeX - 78,
            Math.min(m.homeX + 78, m.x + vx * 0.2)
          );
          const candY = Math.max(
            m.homeY - 68,
            Math.min(m.homeY + 68, m.y + vy * 0.2)
          );
          const cleanStatus = statusExpired
            ? { statusEffect: null, statusUntil: undefined }
            : {};
          const cleanDebuff = debuffExpired ? { debuffUntil: undefined } : {};
          if (isBlockedForPokemon(z, m.x, m.y)) {
            const safeSpot = pickRandomHuntSpawn(z);
            return {
              ...m,
              ...cleanStatus,
              ...cleanDebuff,
              x: safeSpot.x,
              y: safeSpot.y,
              homeX: safeSpot.x,
              homeY: safeSpot.y,
              vx: 0,
              vy: 0,
            };
          }
          if (isBlockedForPokemon(z, candX, candY)) {
            return { ...m, ...cleanStatus, ...cleanDebuff, vx: -vx * 0.6, vy: -vy * 0.6 };
          }
          return { ...m, ...cleanStatus, ...cleanDebuff, vx, vy, x: candX, y: candY };
        });
      });
      if (expiredLegendaries.length > 0) {
        setDefeatedLegendaryUntil((prev) => {
          const next = { ...prev };
          for (const item of expiredLegendaries) {
            next[item.slug] = now + 86_400_000;
          }
          return next;
        });
        for (const item of expiredLegendaries) {
          pushWildBanner({
            slug: item.slug,
            name: item.name,
            kind: 'defeat',
            message: `¡${item.name} Legendario derrotado! Respawn en 24h.`,
          });
        }
      }
    }, 200);

    return () => clearInterval(interval);
  }, [pushWildBanner]);

  // 2x/Day Legendary World Boss Event Schedule Watcher (12:00 & 20:00 local)
  useEffect(() => {
    const tickSchedule = () => {
      const now = Date.now();
      const curState = worldBossStateRef.current;
      if (
        wsRef.current &&
        wsRef.current.readyState === WebSocket.OPEN &&
        curState.isAuthoritative
      ) {
        return;
      }
      if (curState.status === 'ended') return;
      if (
        curState.cycleKey.startsWith('manual-') &&
        curState.status === 'active' &&
        now <= curState.scheduledStartAt + WORLD_BOSS_ACTIVE_WINDOW_MS
      ) {
        return;
      }

      const sched = computeWorldBossScheduleState(now, worldBossCycleMetaRef.current);
      if (
        sched.cycleKey !== curState.cycleKey ||
        sched.status !== curState.status ||
        sched.bossSlug !== curState.bossSlug
      ) {
        if (
          curState.status === 'active' &&
          sched.cycleKey !== curState.cycleKey &&
          currentZoneRef.current.id === 'world_boss_arena'
        ) {
          handleSelectZoneRef.current('villa_brisa');
          setWorldBossRaiders([]);
          pushChatRef.current(
            'Evento Boss',
            'Sistema',
            'El tiempo del Boss Mundial Legendario terminó. Todos han regresado a Villa Brisa.'
          );
        }

        const announceKey = `${sched.cycleKey}:${sched.status}`;
        if (worldBossLastAnnouncementRef.current !== announceKey) {
          worldBossLastAnnouncementRef.current = announceKey;
          if (sched.status === 'pre5') {
            pushChatRef.current(
              'Evento Boss',
              'Sistema',
              `¡ATENCIÓN! ${sched.bossName} Legendario Shiny aparecerá en 5 minutos.`
            );
          } else if (sched.status === 'pre1') {
            pushChatRef.current(
              'Evento Boss',
              'Sistema',
              `¡FALTA 1 MINUTO! El icono del Evento Mundial de ${sched.bossName} Shiny ya está habilitado debajo de Info. De Hunt.`
            );
            pushWildBannerRef.current({
              slug: sched.bossSlug,
              name: sched.bossName,
              kind: 'spawn',
              isShiny: true,
              message: `¡FALTA 1 MINUTO! ${sched.bossName} Legendario Shiny está por abrir su Arena Mundial.`,
            });
          } else if (sched.status === 'active') {
            pushChatRef.current(
              'Evento Boss',
              'Botín',
              `¡EVENTO ACTIVO! ${sched.bossName} Legendario Shiny apareció. ¡Entra desde el icono debajo de Info. De Hunt!`
            );
            pushWildBannerRef.current({
              slug: sched.bossSlug,
              name: sched.bossName,
              kind: 'spawn',
              isShiny: true,
              message: `¡BOSS MUNDIAL ACTIVO! ${sched.bossName} Legendario Shiny apareció en la Arena.`,
            });
          }
        }

        setWorldBossState((prev) => ({
          ...sched,
          leaderboard:
            sched.cycleKey === prev.cycleKey ? prev.leaderboard : [],
        }));
      }
    };

    tickSchedule();
    const timer = window.setInterval(tickSchedule, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Cooperative AI World Boss Raiders auto-attack loop inside world_boss_arena (offline fallback only)
  useEffect(() => {
    if (
      currentZoneId !== 'world_boss_arena' ||
      showIntro ||
      !hasCreatedCharacter
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      const wb = worldBossStateRef.current;
      if (
        wsRef.current &&
        wsRef.current.readyState === WebSocket.OPEN &&
        wb.isAuthoritative
      ) {
        return;
      }
      if (wb.status !== 'active' || wb.includeNpcs === false) return;
      const boss = wildMonstersRef.current.find((m) => m.hp > 0 && m.respawnAt === 0);
      if (!boss) return;

      const nowPerf = performance.now();
      const raiders = worldBossRaiders;
      if (raiders.length === 0) return;

      let totalNpcDmg = 0;
      const dmgByRaider = new Map<string, number>();
      const updatedRaiders = raiders.map((rd) => {
        if (nowPerf < rd.nextAttackAt) return rd;
        const compSp = POKEMON_BY_SLUG[rd.companionSlug];
        const el = compSp?.elements[0] ?? 'FUEGO';
        const hitDmg = Math.max(
          180,
          Math.round(240 + rd.level * 3.1 + Math.random() * 190)
        );
        totalNpcDmg += hitDmg;
        dmgByRaider.set(rd.id, hitDmg);

        addCombatEffect(boss.x, boss.y, el, 460, {
          sourceX: rd.x,
          sourceY: rd.y,
          category: 'Especial',
        });
        addFloatTextRef.current(
          boss.x + (Math.random() - 0.5) * 44,
          boss.y - 46 - Math.random() * 18,
          `${hitDmg.toLocaleString('es-ES')} (${rd.name})`,
          ELEMENT_COLORS[el].hex
        );

        return {
          ...rd,
          damage: rd.damage + hitDmg,
          nextAttackAt: nowPerf + 1250 + Math.random() * 750,
        };
      });

      if (totalNpcDmg <= 0) return;
      setWorldBossRaiders(updatedRaiders);

      const appliedDmg = Math.min(boss.hp, totalNpcDmg);
      const nextBossHp = Math.max(0, boss.hp - appliedDmg);
      worldBossLastKnownHpRef.current = {
        hp: nextBossHp,
        maxHp: boss.maxHp,
        level: boss.level,
      };

      setWildMonsters((prev) =>
        prev.map((m) =>
          m.uid === boss.uid
            ? {
                ...m,
                hp: nextBossHp,
                hitFlashUntil: nowPerf + 140,
                attackedByPlayer: true,
              }
            : m
        )
      );

      const nextBoard = wb.leaderboard.map((entry) => {
        const added = dmgByRaider.get(entry.trainerId);
        return added ? { ...entry, damage: entry.damage + added } : entry;
      });
      setWorldBossState((prev) => ({
        ...prev,
        leaderboard: nextBoard,
      }));

      if (nextBossHp === 0) {
        completeWorldBossDefeatRef.current({ ...boss, hp: 0 }, nextBoard);
      }
    }, 650);

    return () => window.clearInterval(timer);
  }, [
    currentZoneId,
    showIntro,
    hasCreatedCharacter,
    worldBossRaiders,
    addCombatEffect,
  ]);

  // Automatically clear expired timed Boost slots, expired Berries, and refresh world weather clock
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setWeatherClock((prev) => {
        const cur = Math.floor(now / 60_000);
        return cur !== prev ? cur : prev;
      });
      setActiveBoosts((prev) => {
        const kinds: BoostKind[] = ['poke_exp', 'trainer_exp', 'capture', 'shiny'];
        let changed = false;
        const next = { ...prev };
        for (const k of kinds) {
          const slot = prev[k];
          if (slot && slot.expiresAt <= now) {
            next[k] = null;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
      setCreatures((prev) => {
        const hasExpiredBerry = prev.some(
          (c) => c.berry && c.berryExpiresAt && c.berryExpiresAt <= now
        );
        if (!hasExpiredBerry) return prev;
        return prev.map((c) =>
          c.berry && c.berryExpiresAt && c.berryExpiresAt <= now
            ? { ...c, berry: null, berryExpiresAt: undefined }
            : c
        );
      });
      setVipState((prev) => {
        if (!prev.activeTier || prev.expiresAt > now) return prev;
        setHelper((h) =>
          h.autoCapture || h.autoCaptureNormal || h.autoCaptureShiny
            ? { ...h, autoCapture: false, autoCaptureNormal: false, autoCaptureShiny: false }
            : h
        );
        return {
          ...prev,
          activeTier: null,
          expiresAt: 0,
          durationDays: undefined,
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Wild Pokémon counter-attacks, Speed evasion, Held Item effects, Berries & Auto-Potion
  useEffect(() => {
    if (currentZone.isSafeHub || isCompeteBattleActive || showIntro || !hasCreatedCharacter) return;
    const timer = setInterval(() => {
      const active = activeCreatureRef.current;
      const tid = targetMonsterIdRef.current;
      if (!active || !tid) return;

      const target = wildMonstersRef.current.find(
        (m) => m.uid === tid && m.hp > 0 && m.respawnAt === 0
      );
      if (!target) return;
      // Untouched wild Pokémon stay strictly non-hostile until actually attacked by the player
      if (!target.attackedByPlayer && target.hp >= target.maxHp) return;
      const isBigBossCounter =
        currentZoneRef.current.id === 'world_boss_arena' ||
        Boolean(
          currentZoneRef.current.isLegendaryZone &&
            target.speciesSlug === currentZoneRef.current.legendarySlug
        );
      const dist = Math.hypot(
        target.x - companionPosRef.current.x,
        target.y - companionPosRef.current.y
      );
      if (dist > (isBigBossCounter ? 185 : 145)) return;
      if (
        performance.now() - lastHeroManualMoveAtRef.current < 400 &&
        dist > (isBigBossCounter ? 165 : 125)
      ) {
        return;
      }

      const activeSp = POKEMON_BY_SLUG[active.speciesSlug];
      const activeStats = activeSp
        ? computeEquippedCreatureStats(active, activeSp)
        : null;

      // Leftovers periodic heal
      let workingHp = active.hp;
      if (
        active.equippedItems.includes('item_leftovers') &&
        workingHp < active.maxHp
      ) {
        const regen = Math.max(3, Math.round(active.maxHp * 0.06));
        workingHp = Math.min(active.maxHp, workingHp + regen);
      }

      // Real Speed Dodge check + Focus Sash evasion bonus
      const hasFocusSash = active.equippedItems.includes('item_focus_sash');
      const dodgeChance = activeStats
        ? Math.min(
            0.42,
            Math.max(
              0.03,
              (activeStats.vel - target.statPower.vel * 0.45) / 260
            ) + (hasFocusSash ? 0.12 : 0)
          )
        : 0.04;

      target.attackBobUntil = performance.now() + 220;
      const wildSp = POKEMON_BY_SLUG[target.speciesSlug];
      let wildUsedElement: ElementType = wildSp?.elements[0] ?? 'NORMAL';
      if (wildSp && wildSp.skills.length > 0) {
        const unlockedWildSkills = wildSp.skills.filter(
          (sk, idx) => idx === 0 || target.level >= sk.unlockLevel
        );
        const wildSkill =
          unlockedWildSkills[
            Math.floor(Math.random() * unlockedWildSkills.length)
          ] ?? wildSp.skills[0];
        wildUsedElement = wildSkill.element;
        addCombatEffect(
          companionPosRef.current.x,
          companionPosRef.current.y,
          wildSkill.element,
          440,
          {
            sourceX: target.x,
            sourceY: target.y,
            skillId: wildSkill.id,
            skillName: wildSkill.name,
            targeting: wildSkill.targeting,
            category: wildSkill.category,
          }
        );
      }

      const combatNow = Date.now();
      const activeWildStatus =
        target.statusEffect && (!target.statusUntil || target.statusUntil > combatNow)
          ? target.statusEffect
          : null;

      // Periodic Burn / Poison DoT on wild target (expires automatically after short duration)
      if (activeWildStatus && target.hp > 1) {
        const wildDot = Math.max(3, Math.round(target.maxHp * 0.05));
        setWildMonsters((prev) =>
          prev.map((m) =>
            m.uid === target.uid
              ? { ...m, hp: Math.max(1, m.hp - wildDot) }
              : m
          )
        );
        addFloatTextRef.current(
          target.x,
          target.y - 46,
          activeWildStatus === 'burn'
            ? `-${wildDot} Quemadura`
            : `-${wildDot} Veneno`,
          activeWildStatus === 'burn' ? '#fb923c' : '#c084fc'
        );
      }

      const hCfg = helperRef.current;

      // Active companion Burn/Poison DoT tick + Auto Status Cure (expires after short duration)
      let nextActiveStatus: StatusAilment | null =
        active.statusEffect && (!active.statusUntil || active.statusUntil > combatNow)
          ? active.statusEffect
          : null;
      let nextActiveStatusUntil: number | undefined = nextActiveStatus
        ? active.statusUntil
        : undefined;
      if (nextActiveStatus && workingHp > 1) {
        const statusDot = Math.max(2, Math.round(active.maxHp * 0.045));
        workingHp = Math.max(1, workingHp - statusDot);
        addFloatTextRef.current(
          companionPosRef.current.x,
          companionPosRef.current.y - 48,
          nextActiveStatus === 'burn'
            ? `-${statusDot} Quem.`
            : `-${statusDot} Ven.`,
          nextActiveStatus === 'burn' ? '#fb923c' : '#c084fc'
        );
      }

      if (Math.random() < dodgeChance) {
        if (workingHp !== active.hp || nextActiveStatus !== (active.statusEffect ?? null)) {
          setCreatures((prev) =>
            prev.map((c) =>
              c.uid === active.uid
                ? { ...c, hp: workingHp, statusEffect: nextActiveStatus, statusUntil: nextActiveStatusUntil }
                : c
            )
          );
        }
        addFloatTextRef.current(
          companionPosRef.current.x,
          companionPosRef.current.y - 36,
          '¡ESQUIVADO!',
          '#38bdf8',
          true
        );
        return;
      }

      const defMitigation = activeStats
        ? 100 / (100 + activeStats.def * 0.4)
        : 1;
      const counterGap = target.level - active.level;
      const counterLevelMult =
        counterGap > 0
          ? Math.min(4.2, 1 + counterGap * 0.06)
          : Math.max(0.28, 1 + counterGap * 0.02);
      const activeBerryValid =
        Boolean(active.berry) &&
        (!active.berryExpiresAt || active.berryExpiresAt > combatNow);
      const lumReduce =
        activeBerryValid && active.berry === 'berry_lum' ? 0.92 : 1.0;
      const wildBurnPenalty = activeWildStatus === 'burn' ? 0.85 : 1.0;
      const wildDebuffMult = (target.debuffUntil ?? 0) > combatNow ? 0.8 : 1.0;
      const wildWeatherMult = getElementWeatherMultiplier(
        wildUsedElement,
        worldWeather.season,
        worldWeather.weather
      );

      const dmg = Math.max(
        5,
        Math.round(
          target.statPower.atk *
            defMitigation *
            counterLevelMult *
            wildWeatherMult *
            lumReduce *
            wildBurnPenalty *
            wildDebuffMult *
            (0.9 + Math.random() * 0.2)
        )
      );
      soundEngine.playHitSfx();

      let nextHp = Math.max(0, workingHp - dmg);
      if (
        nextHp === 0 &&
        hasFocusSash &&
        !sashConsumedTargetsRef.current.has(target.uid)
      ) {
        sashConsumedTargetsRef.current.add(target.uid);
        nextHp = 1;
        addFloatTextRef.current(
          companionPosRef.current.x,
          companionPosRef.current.y - 52,
          '¡Banda Focus salvó (1 PS)!',
          '#fbbf24',
          true
        );
      }

      // Chance for enemy Fire/Poison attack to inflict short-duration Burn (8s) or Poison (9s) on companion
      if (nextHp > 0 && !nextActiveStatus && activeSp) {
        if (
          wildUsedElement === 'FUEGO' &&
          canInflictStatus(activeSp.elements, 'burn') &&
          Math.random() < 0.14
        ) {
          nextActiveStatus = 'burn';
          nextActiveStatusUntil = combatNow + BURN_DURATION_MS;
          addFloatTextRef.current(
            companionPosRef.current.x,
            companionPosRef.current.y - 58,
            '¡QUEMADO (8s)!',
            '#fb923c',
            true
          );
        } else if (
          wildUsedElement === 'VENENO' &&
          canInflictStatus(activeSp.elements, 'poison') &&
          Math.random() < 0.16
        ) {
          nextActiveStatus = 'poison';
          nextActiveStatusUntil = combatNow + POISON_DURATION_MS;
          addFloatTextRef.current(
            companionPosRef.current.x,
            companionPosRef.current.y - 58,
            '¡ENVENENADO (9s)!',
            '#c084fc',
            true
          );
        }
      }

      // Auto Berry Heal triggers (< 5 min timed, softened combat balance)
      let berryHeal = 0;
      if (
        nextHp > 0 &&
        activeBerryValid &&
        active.berry === 'berry_sitrus' &&
        nextHp < active.maxHp * 0.45
      ) {
        berryHeal = Math.round(active.maxHp * 0.14);
      } else if (
        nextHp > 0 &&
        activeBerryValid &&
        active.berry === 'berry_oran' &&
        nextHp < active.maxHp * 0.6
      ) {
        berryHeal = 75;
      } else if (
        nextHp > 0 &&
        activeBerryValid &&
        active.berry === 'berry_lum' &&
        nextHp < active.maxHp * 0.35
      ) {
        berryHeal = Math.round(active.maxHp * 0.1);
      }
      if (berryHeal > 0) {
        nextHp = Math.min(active.maxHp, nextHp + berryHeal);
        addFloatTextRef.current(
          companionPosRef.current.x,
          companionPosRef.current.y - 54,
          `+${berryHeal} Baya`,
          '#34d399'
        );
      }

      // Rocky Helmet Thorns reflect
      if (active.equippedItems.includes('item_rocky_helmet') && target.hp > 1) {
        const thorns = Math.max(4, Math.round(dmg * 0.15));
        setWildMonsters((prev) =>
          prev.map((m) =>
            m.uid === target.uid
              ? { ...m, hp: Math.max(1, m.hp - thorns) }
              : m
          )
        );
        addFloatTextRef.current(
          target.x,
          target.y - 34,
          `-${thorns} Casco`,
          '#94a3b8'
        );
      }

      if (nextHp === 0 && hCfg.enabled && hCfg.autoRevive) {
        const revBag = inventoryRef.current.revives;
        const prefKind: ReviveKind = hCfg.selectedRevive ?? 'revive_50';
        const altKind: ReviveKind = prefKind === 'revive_100' ? 'revive_50' : 'revive_100';
        let chosenKind: ReviveKind | null = null;
        if ((revBag?.[prefKind] ?? 0) > 0) {
          chosenKind = prefKind;
        } else if ((hCfg.downgradeRevive ?? true) && (revBag?.[altKind] ?? 0) > 0) {
          chosenKind = altKind;
        }

        if (chosenKind) {
          const pct = chosenKind === 'revive_100' ? 1 : 0.5;
          const revivedHp = Math.max(1, Math.round(active.maxHp * pct));
          setInventory((inv) => ({
            ...inv,
            revives: {
              ...createDefaultRevives(),
              ...(inv.revives ?? {}),
              [chosenKind!]: Math.max(0, (inv.revives?.[chosenKind!] ?? 0) - 1),
            },
          }));
          setCreatures((prev) =>
            prev.map((c) =>
              c.uid === active.uid
                ? { ...c, hp: revivedHp, statusEffect: null, statusUntil: undefined }
                : c
            )
          );
          addCombatEffect(
            companionPosRef.current.x,
            companionPosRef.current.y,
            'HEAL',
            700
          );
          addFloatTextRef.current(
            companionPosRef.current.x,
            companionPosRef.current.y - 52,
            chosenKind === 'revive_100'
              ? '¡Revivir Máximo (100% PS)!'
              : '¡Auto-Revivir (50% PS)!',
            '#fde047',
            true
          );
          pushChatRef.current(
            'Helper',
            'Sistema',
            `Auto-Revivir activado: ${active.nickname} consumió 1× ${REVIVE_CATALOG[chosenKind].name} (+${revivedHp} PS).`
          );
          return;
        }
      }

      // Auto-Status Cure (Antiquemar / Antidoto)
      if (
        nextHp > 0 &&
        nextActiveStatus &&
        hCfg.enabled &&
        (hCfg.autoStatusHeal ?? true)
      ) {
        const cureKind: StatusHealKind =
          nextActiveStatus === 'burn' ? 'burn_heal' : 'antidote';
        const cureAvailable = inventoryRef.current.statusHeals?.[cureKind] ?? 0;
        if (cureAvailable > 0) {
          setInventory((inv) => ({
            ...inv,
            statusHeals: {
              ...createDefaultStatusHeals(),
              ...(inv.statusHeals ?? {}),
              [cureKind]: Math.max(0, (inv.statusHeals?.[cureKind] ?? 0) - 1),
            },
          }));
          nextActiveStatus = null;
          nextActiveStatusUntil = undefined;
          addCombatEffect(
            companionPosRef.current.x,
            companionPosRef.current.y,
            'HEAL',
            520
          );
          addFloatTextRef.current(
            companionPosRef.current.x,
            companionPosRef.current.y - 58,
            cureKind === 'burn_heal' ? '¡Auto-Antiquemar!' : '¡Auto-Antídoto!',
            '#34d399',
            true
          );
        }
      }

      setCreatures((prev) =>
        prev.map((c) =>
          c.uid === active.uid
            ? {
                ...c,
                hp: nextHp,
                statusEffect: nextHp === 0 ? null : nextActiveStatus,
                statusUntil: nextHp === 0 ? undefined : nextActiveStatusUntil,
              }
            : c
        )
      );
      addFloatTextRef.current(
        companionPosRef.current.x,
        companionPosRef.current.y - 34,
        `-${dmg}`,
        '#fb7185'
      );

      if (nextHp === 0) {
        const nextHealthy = teamRef.current.find(
          (c) => c.uid !== active.uid && c.hp > 0
        );
        if (nextHealthy) {
          setActiveCreatureUid(nextHealthy.uid);
          pushChatRef.current(
            'Combate',
            'Sistema',
            `¡${active.nickname} se debilitó! Sale ${nextHealthy.nickname} al combate.`
          );
        } else {
          pushChatRef.current(
            'Enfermera',
            'Sistema',
            'Tu equipo se ha debilitado y regresó al Centro de Curación de Villa Brisa.'
          );
          handleSelectZoneRef.current('villa_brisa');
          setTimeout(() => handleHealTeamRef.current(), 50);
        }
        return;
      }

      if (
        hCfg.enabled &&
        hCfg.autoPotion &&
        (nextHp / active.maxHp) * 100 <= hCfg.autoHealPct
      ) {
        const regCnt = inventoryRef.current.potions;
        const supCnt = inventoryRef.current.superPotions ?? 0;
        const choice = hCfg.autoPotionChoice ?? 'smart';
        if (choice === 'potion_80' && supCnt > 0) {
          handleUseSuperPotionRef.current();
        } else if (choice === 'potion_40' && regCnt > 0) {
          handleUsePotionRef.current();
        } else if (choice === 'smart') {
          const hpRatio = nextHp / Math.max(1, active.maxHp);
          if (hpRatio <= 0.4 && supCnt > 0) {
            handleUseSuperPotionRef.current();
          } else if (regCnt > 0) {
            handleUsePotionRef.current();
          } else if (supCnt > 0) {
            handleUseSuperPotionRef.current();
          }
        }
      }
    }, 1650);

    return () => clearInterval(timer);
  }, [currentZone.isSafeHub, isCompeteBattleActive, showIntro, hasCreatedCharacter, worldWeather.season, worldWeather.weather]);

  // Idle Auto-Combat + Post-Defeat 1-Ball Auto-Capture loop (Normal vs Shiny split)
  useEffect(() => {
    if (
      !helper.enabled ||
      currentZone.isSafeHub ||
      isCompeteBattleActive ||
      showIntro ||
      !hasCreatedCharacter
    )
      return;
    const timer = setInterval(() => {
      const now = Date.now();
      if (
        (typeof document !== 'undefined' && document.hidden) ||
        (currentZoneRef.current.id !== 'world_boss_arena' &&
          now - lastActiveHuntFrameRef.current > 1500)
      ) {
        return;
      }
      const hCfg = helperRef.current;
      const inv = inventoryRef.current;
      const totalBalls =
        inv.balls.poke +
        inv.balls.great +
        inv.balls.ultra +
        inv.balls.premier +
        inv.balls.master;

      const useNormalCap = Boolean(hCfg.autoCaptureNormal);
      const useShinyCap = Boolean(hCfg.autoCaptureShiny);
      const useLegacyCap = !useNormalCap && !useShinyCap && Boolean(hCfg.autoCapture);

      if (isVipActiveRef.current && (useNormalCap || useShinyCap || useLegacyCap) && totalBalls > 0) {
        const defeatedTarget = wildMonstersRef.current.find((m) => {
          if (
            m.hp !== 0 ||
            m.respawnAt !== 0 ||
            m.captureAttempted ||
            (m.captureUntil ?? 0) <= now ||
            Math.hypot(m.x - heroPosRef.current.x, m.y - heroPosRef.current.y) > 380
          ) {
            return false;
          }
          const isWildShiny = Boolean(m.isShiny || m.rarity === 'SHINY');
          if (useNormalCap && !isWildShiny) {
            return matchesWildAutoCaptureFilter(
              m,
              hCfg.normalFilter ?? hCfg.autoCaptureFilter
            );
          }
          if (useShinyCap && isWildShiny) {
            return (m.geneticsPct ?? 50) >= (hCfg.shinyMinIvPct ?? 0);
          }
          if (useLegacyCap) {
            return matchesWildAutoCaptureFilter(m, hCfg.autoCaptureFilter);
          }
          return false;
        });

        if (defeatedTarget) {
          const isDefeatedShiny = Boolean(
            defeatedTarget.isShiny || defeatedTarget.rarity === 'SHINY'
          );
          const chosenBall: BallKind = isDefeatedShiny
            ? hCfg.shinyBall ?? 'ultra'
            : hCfg.normalBall ?? hCfg.selectedBall;
          const strictShiny = isDefeatedShiny;
          if (!strictShiny || (inv.balls[chosenBall] ?? 0) > 0) {
            handleThrowBallRef.current(
              defeatedTarget.uid,
              true,
              chosenBall,
              strictShiny
            );
            return;
          }
        }
      }

      const active = activeCreatureRef.current;
      const sp = active ? POKEMON_BY_SLUG[active.speciesSlug] : null;
      const maxSkills = active && sp ? getCreatureCombatSkills(active, sp).length : 4;
      const nowPerf = performance.now();
      if (nowPerf - lastHeroManualMoveAtRef.current < 400) {
        return;
      }
      const readyIdx = skillCooldownsRef.current
        .slice(0, maxSkills)
        .findIndex(
          (cd, idx) => cd === 0 && (skillReadyAtRef.current[idx] ?? 0) <= nowPerf
        );
      if (readyIdx !== -1) {
        handleCastSkillRef.current(readyIdx, true);
      }
    }, 650);

    return () => clearInterval(timer);
  }, [
    helper.enabled,
    helper.autoHunt,
    currentZone.isSafeHub,
    isCompeteBattleActive,
    showIntro,
    hasCreatedCharacter,
  ]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        setActiveModal(null);
        setActiveDockMenu(null);
      } else if (k === '1') handleCastSkill(0);
      else if (k === '2') handleCastSkill(1);
      else if (k === '3') handleCastSkill(2);
      else if (k === '4') handleCastSkill(3);
      else if (k === 'q') handleUsePotion();
      else if (k === 'f') handleUseSuperPotion();
      else if (k === 'e') handleThrowBall();
      else if (k === 't') setActiveModal('team');
      else if (k === 'g' && activeCreature) {
        setSheetUid(activeCreature.uid);
        setActiveModal('sheet');
      } else if (k === 'm') setActiveModal('shop');
      else if (k === 'u') setActiveModal('market');
      else if (k === 'i') setActiveModal('iv_fusion');
      else if (k === 'j') setActiveModal('missions');
      else if (k === 'k') {
        setCompeteInitialTab('clan');
        setActiveModal('clan');
      } else if (k === 'o') {
        setActiveModal('vote');
      } else if (k === 'c') handleSelectZone('villa_brisa');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    handleCastSkill,
    handleUsePotion,
    handleUseSuperPotion,
    handleThrowBall,
    handleSelectZone,
    activeCreature,
  ]);

  const handlePropAction = useCallback(
    (action: 'heal' | 'shop' | 'chest' | 'professions' | 'santa_event', propId: string) => {
      if (action === 'heal') handleHealTeam();
      else if (action === 'shop') setActiveModal('shop');
      else if (action === 'professions') setActiveModal('professions');
      else if (action === 'santa_event') setActiveModal('santa_event');
      else if (action === 'chest') {
        if (openedChests.has(propId)) return;
        setOpenedChests((prev) => new Set(prev).add(propId));
        trackMissionEvent((m) => ({
          ...m,
          totalChestsOpened: m.totalChestsOpened + 1,
        }));
        setGold((g) => g + 2800);
        setInventory((inv) => ({
          ...inv,
          balls: {
            ...inv.balls,
            premier: inv.balls.premier + 1,
            ultra: inv.balls.ultra + 2,
          },
          stones: {
            ...inv.stones,
            stone_fire: (inv.stones.stone_fire ?? 0) + 1,
          },
        }));
        addFloatText(
          heroPosRef.current.x,
          heroPosRef.current.y - 48,
          '+2.800 Oro · +2 Ultra · +1 Premier · +1 Piedra Fuego',
          '#fbbf24',
          true
        );
        pushChat(
          'Cofre',
          'Botín',
          '¡Has abierto un cofre oculto (+2.800 Oro, +2 Ultra Balls, +1 Premier Ball y +1 Piedra Fuego)!'
        );
      }
    },
    [handleHealTeam, openedChests, addFloatText, pushChat, trackMissionEvent]
  );

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#040d18] flex items-center justify-center p-6 text-center">
        <div className="hud-panel rounded-2xl p-6 max-w-md">
          <h1 className="font-display font-bold text-lg text-rose-400">
            Error cargando recursos del mapa
          </h1>
          <p className="text-xs text-slate-300 mt-2">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!assets) {
    const loadingStageLabel =
      loadProgress < 35
        ? 'Preparando Villa Brisa y biomas de aventura...'
        : loadProgress < 75
          ? 'Cargando zonas de caza, efectos y animaciones...'
          : loadProgress < 98
            ? 'Despertando los 386 Pokémon de Kanto, Johto y Hoenn...'
            : '¡Todo listo! Entrando al mundo...';

    return (
      <div className="relative min-h-screen w-screen overflow-hidden flex items-center justify-center p-6 select-none">
        <img
          src="./assets/aistudio/Gemini_Generated_Image_eq2p5keq2p5keq2p_33f27e72.jfif"
          alt="PokeIdleVe Online"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030b18]/92 via-[#061832]/65 to-[#041024]/75 backdrop-blur-[2px]" />

        <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#07172e]/85 border-2 border-cyan-400/55 shadow-[0_24px_70px_rgba(0,0,0,0.8),0_0_40px_rgba(34,211,238,0.22)] px-6 py-8 sm:px-10 sm:py-10 text-center">
          <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/25 via-sky-500/15 to-amber-400/25 border border-amber-300/60 flex items-center justify-center shadow-[0_0_24px_rgba(251,191,36,0.35)] animate-loading-float">
            <div className="relative w-9 h-9 rounded-full border-2 border-white/90 overflow-hidden shadow-inner">
              <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-rose-500 to-red-600" />
              <div className="absolute bottom-0 inset-x-0 h-1/2 bg-slate-100" />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 bg-slate-950" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-slate-950" />
            </div>
          </div>

          <div className="inline-block px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/50 text-[11px] font-bold tracking-widest uppercase text-amber-300 mb-3">
            PokeIdleVe Online · Beta Oficial V2.0
          </div>

          <h1 className="font-adventure font-black text-2xl sm:text-3xl md:text-4xl leading-tight bg-gradient-to-r from-amber-200 via-white to-cyan-200 bg-clip-text text-transparent drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
            Cargando Pueblo Villa Brisa, Zonas de Caza, y Pokémons
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm text-cyan-100/90 font-medium">
            {loadingStageLabel}
          </p>

          <div className="mt-7">
            <div className="flex items-center justify-between text-xs font-bold mb-2 px-1">
              <span className="text-slate-200 tracking-wide">Sincronizando mundo 2D</span>
              <span className="font-mono-num text-sm font-black text-amber-300 drop-shadow">
                {loadProgress}%
              </span>
            </div>

            <div className="relative h-4 w-full rounded-full bg-slate-950/90 border border-cyan-400/45 overflow-hidden shadow-inner p-0.5">
              <div
                className="relative h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-400 to-amber-400 transition-all duration-300 ease-out overflow-hidden shadow-[0_0_16px_rgba(56,189,248,0.65)]"
                style={{ width: `${Math.max(4, loadProgress)}%` }}
              >
                <div className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-loading-shimmer" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const sheetCreature =
    creatures.find((c) => c.uid === sheetUid) ?? activeCreature ?? creatures[0];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#040d18]">
      <WorldCanvas
        assets={assets}
        zone={currentZone}
        activeCreature={activeCreature}
        activeVel={activeEquippedVel}
        wildMonsters={wildMonsters}
        combatEffects={combatEffects}
        ballThrowEffects={ballThrowEffects}
        worldBossRaiders={currentZone.id === 'world_boss_arena' ? worldBossRaiders : []}
        floatingTexts={floatingTexts}
        heroPosRef={heroPosRef}
        companionPosRef={companionPosRef}
        cameraOffsetRef={cameraOffsetRef}
        lastHeroManualMoveAtRef={lastHeroManualMoveAtRef}
        targetMonsterId={targetMonsterId}
        openedChests={openedChests}
        autoHuntActive={
          helper.enabled &&
          helper.autoHunt &&
          !isCompeteBattleActive &&
          !currentZone.isSafeHub &&
          !showIntro &&
          hasCreatedCharacter
        }
        autoCaptureActive={
          isVipActive &&
          helper.enabled &&
          Boolean(
            helper.autoCaptureNormal || helper.autoCaptureShiny || helper.autoCapture
          ) &&
          !isCompeteBattleActive &&
          !currentZone.isSafeHub &&
          !showIntro &&
          hasCreatedCharacter
        }
        autoCaptureFilter={helper.autoCaptureFilter}
        autoCaptureNormal={isVipActive && Boolean(helper.autoCaptureNormal)}
        normalFilter={helper.normalFilter ?? helper.autoCaptureFilter}
        autoCaptureShiny={isVipActive && Boolean(helper.autoCaptureShiny)}
        shinyMinIvPct={helper.shinyMinIvPct ?? 0}
        clanBadge={
          clanState.activeClan
            ? {
                name: clanState.activeClan.name,
                tag: clanState.activeClan.tag,
                emblem: clanState.activeClan.emblem,
              }
            : null
        }
        onAutoTargetMonster={(uid) => setTargetMonsterId(uid)}
        onSelectMonster={(uid) => {
          setTargetMonsterId(uid);
          const clicked = wildMonsters.find((m) => m.uid === uid);
          if (clicked && clicked.hp === 0 && !clicked.captureAttempted) {
            handleThrowBall(uid);
          } else {
            handleCastSkill(0);
          }
        }}
        onPropAction={handlePropAction}
        zoom={zoom}
        onZoomChange={setZoom}
        playerName={playerName}
        playerLevel={playerLevel}
        heroGender={heroGender}
        heroOutfit={heroOutfit}
        heroAura={heroAura}
        equippedMount={equippedMount}
        mountColor={mountColor}
        vipTier={activeVipTier}
        trainerSpeechRef={trainerSpeechRef}
        remotePlayers={
          currentZone.id === 'villa_brisa' || currentZone.id === 'world_boss_arena'
            ? remoteZonePlayers
            : []
        }
        heroMotionRef={heroMotionRef}
        lastActiveHuntFrameRef={lastActiveHuntFrameRef}
        onHuntFrameGap={(gapSec) => onHuntFrameGapRef.current(gapSec)}
      />

      <HudOverlay
        assets={assets}
        zone={currentZone}
        playerName={playerName}
        playerLevel={playerLevel}
        heroGender={heroGender}
        heroOutfit={heroOutfit}
        activeBoosts={activeBoosts}
        playerHp={playerHp}
        playerMaxHp={playerMaxHp}
        playerExpPct={playerExpPct}
        gold={gold}
        gems={gems}
        team={team}
        activeCreature={activeCreature}
        wildMonsters={wildMonsters}
        heroPosRef={heroPosRef}
        helper={helper}
        onUpdateHelper={handleUpdateHelper}
        inventory={inventory}
        skillCooldowns={skillCooldowns}
        chatMessages={chatMessages}
        activeDockMenu={activeDockMenu}
        onToggleDockMenu={setActiveDockMenu}
        onOpenModal={(modal, extra) => {
          if (modal === 'sheet' && extra) setSheetUid(extra);
          if (modal === 'bag') {
            if (
              extra === 'balls' ||
              extra === 'boosts' ||
              extra === 'stones' ||
              extra === 'tms' ||
              extra === 'items' ||
              extra === 'essences' ||
              extra === 'candies'
            ) {
              setBagInitialTab(extra);
            } else {
              setBagInitialTab('balls');
            }
          }
          if (modal === 'compete') {
            setCompeteInitialTab(
              extra === 'ranking' || extra === 'arena' || extra === 'league'
                ? extra
                : 'league'
            );
          }
          if (modal === 'guild') {
            setCompeteInitialTab('guild');
          }
          if (modal === 'clan') {
            setCompeteInitialTab('clan');
          }
          setActiveModal(modal);
        }}
        onSelectActiveCreature={handleSetActiveCreature}
        onCastSkill={handleCastSkill}
        onUsePotion={handleUsePotion}
        onUseSuperPotion={handleUseSuperPotion}
        onUseStatusHeal={handleUseStatusHeal}
        onThrowBall={() => handleThrowBall()}
        onHealTeam={handleHealTeam}
        onTeleportZone={(zoneId) => handleSelectZone(zoneId)}
        onCenterCamera={() => {
          cameraOffsetRef.current.freePan = false;
        }}
        zoom={zoom}
        onZoomChange={setZoom}
        onSendChat={(text, channel) => {
          if (channel === 'Clan') {
            if (!clanState.activeClan) {
              pushChat(
                'Clan',
                'Sistema',
                'Únete o crea un Clan desde Competir → Clan para usar el chat privado.'
              );
              return;
            }
            pushChat(playerName, 'Clan', text, {
              clanId: clanState.activeClan.id,
              clanTag: clanState.activeClan.tag,
            });
            return;
          }
          pushChat(playerName, 'Global', text);
          trainerSpeechRef.current = { text, until: Date.now() + 4500 };
        }}
        unreadMailCount={unreadMailCount}
        canClaimCalendar={
          claimedDays.length < 24 &&
          (lastCalendarClaimAt <= 0 || Date.now() >= lastCalendarClaimAt + 86_400_000)
        }
        claimablePassCount={
          BATTLE_PASS_TIERS.filter(
            (r) => passLevel >= r.tier && !claimedPassTiers.includes(r.tier)
          ).length +
          (premiumPassUnlocked
            ? BATTLE_PASS_TIERS.filter(
                (r) => passLevel >= r.tier && !claimedPremiumTiers.includes(r.tier)
              ).length
            : 0)
        }
        wildBanners={wildBanners}
        seasonWeather={worldWeather}
        lang={language}
        clan={clanState.activeClan}
        vipTier={activeVipTier}
        vipActive={isVipActive}
        friendsCount={effectiveFriends.length}
        onlinePlayersCount={onlinePlayersCount}
        missionsSummary={missionsSummary}
        huntSessionStats={huntSessionStats}
        onResetHuntStats={handleResetHuntStats}
        heroBanner={heroBanner}
        activeProfession={activeProfession}
        professionCraftJob={professionCraftJob}
        worldBossState={worldBossState}
        onOpenWiki={() => setActiveModal('wiki')}
        onOpenWorldBoss={() => setActiveModal('world_boss')}
        canClaimVipDaily={Boolean(
          isVipActive && vipState.claimedDailyDay < Math.max(1, claimedDays.length)
        )}
        canVoteTopIdle={lastVoteAt <= 0 || Date.now() >= lastVoteAt + 86_400_000}
      />

      {healBanner && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-40 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-950/95 via-emerald-950/95 to-pink-950/95 border-2 border-pink-400/80 shadow-[0_0_28px_rgba(244,114,182,0.45)] flex items-center gap-2.5 animate-bounce">
          <span className="w-2.5 h-2.5 rounded-full bg-pink-400 shadow-[0_0_10px_#f472b6]" />
          <span className="font-display font-extrabold text-xs sm:text-sm text-white tracking-wide">
            {healBanner}
          </span>
        </div>
      )}

      {backgroundHuntSummary && !showIntro && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/78 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setBackgroundHuntSummary(null)}
        >
          <div
            className="modal-frame w-full max-w-[620px] max-h-[90vh] rounded-2xl overflow-hidden flex flex-col border border-cyan-500/45 shadow-[0_24px_70px_rgba(2,6,23,0.92),0_0_32px_rgba(16,185,129,0.2)] text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Standardized Game Modal Header with Banner Background & Circular Emblem */}
            <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
              <img
                src={ASSET_URLS.atlasBannerMeadow}
                alt={backgroundHuntSummary.zoneName}
                className="absolute inset-0 w-full h-full object-cover opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/90 to-transparent" />

              <div className="relative z-10 flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-cyan-950/90 border-2 border-cyan-400 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-[0_0_16px_rgba(34,211,238,0.3)]">
                  <img
                    src={
                      backgroundHuntSummary.mode === 'offline_afk'
                        ? assets.dockIconUrls.hunt
                        : assets.hudMenuIconUrls.hunt_target ?? assets.dockIconUrls.hunt
                    }
                    alt="Resumen de Caza"
                    className="w-full h-full object-contain drop-shadow"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-200">
                      {backgroundHuntSummary.mode === 'offline_afk'
                        ? 'Caza AFK Offline'
                        : 'Caza en Segundo Plano'}
                    </span>
                    <span className="text-[11px] font-mono-num font-bold text-cyan-200">
                      {formatDurationCompact(backgroundHuntSummary.elapsedSec)}
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-extrabold text-white tracking-wide truncate leading-tight mt-0.5">
                    {backgroundHuntSummary.zoneName}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBackgroundHuntSummary(null)}
                className="relative z-10 w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer shrink-0"
                aria-label="Cerrar resumen de caza"
              >
                <AfkCloseIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 bg-[#061529]/95 flex-1 overflow-y-auto">
              {/* Main 4 Stats with Real Game Icons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-[#0a2140] border border-cyan-500/35 px-3 py-2.5 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-950/85 border border-cyan-400/35 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={assets.hudMenuIconUrls.hunt_target ?? assets.dockIconUrls.hunt}
                      alt="Derrotados"
                      className="w-full h-full object-contain drop-shadow"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase text-slate-300 font-bold truncate">
                      Derrotados
                    </div>
                    <div className="font-mono-num text-sm sm:text-base font-extrabold text-cyan-300 leading-tight">
                      {backgroundHuntSummary.defeatedCount.toLocaleString('es-ES')}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0a2140] border border-amber-400/35 px-3 py-2.5 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-950/85 border border-amber-400/35 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={assets.goldCoinUrl}
                      alt="Oro"
                      className="w-full h-full object-contain drop-shadow"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase text-slate-300 font-bold truncate">
                      Oro Ganado
                    </div>
                    <div className="font-mono-num text-sm sm:text-base font-extrabold text-amber-300 leading-tight">
                      +{backgroundHuntSummary.goldEarned.toLocaleString('es-ES')}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0a2140] border border-emerald-400/35 px-3 py-2.5 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-950/85 border border-emerald-400/35 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={assets.boostUrls.poke_exp}
                      alt="EXP Pokémon"
                      className="w-full h-full object-contain drop-shadow"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase text-slate-300 font-bold truncate">
                      EXP Pokémon
                    </div>
                    <div className="font-mono-num text-sm sm:text-base font-extrabold text-emerald-300 leading-tight">
                      +{backgroundHuntSummary.pokeExpEarned.toLocaleString('es-ES')}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0a2140] border border-indigo-400/35 px-3 py-2.5 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-950/85 border border-indigo-400/35 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={assets.boostUrls.trainer_exp}
                      alt="EXP Entrenador"
                      className="w-full h-full object-contain drop-shadow"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase text-slate-300 font-bold truncate">
                      EXP Entrenador
                    </div>
                    <div className="font-mono-num text-sm sm:text-base font-extrabold text-indigo-300 leading-tight">
                      +{backgroundHuntSummary.trainerExpEarned.toLocaleString('es-ES')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Explicit Auto-Capture Status & Captured Pokémon List (Always visible) */}
              <div
                className={`rounded-xl border p-3.5 space-y-2.5 ${
                  backgroundHuntSummary.capturedCount > 0
                    ? 'bg-fuchsia-950/30 border-pink-400/45'
                    : 'bg-[#081b34] border-slate-700/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <img
                      src={assets.itemUrls[helper.normalBall ?? 'great'] ?? assets.itemUrls.poke}
                      alt="Capturas"
                      className="w-5 h-5 object-contain drop-shadow shrink-0"
                    />
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wide ${
                        backgroundHuntSummary.capturedCount > 0
                          ? 'text-pink-200'
                          : 'text-slate-200'
                      }`}
                    >
                      Capturas Automáticas
                    </span>
                  </div>
                  <span
                    className={`font-mono-num text-[11px] font-extrabold px-2.5 py-0.5 rounded border ${
                      backgroundHuntSummary.capturedCount > 0
                        ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                        : 'bg-slate-900 border-slate-600 text-slate-300'
                    }`}
                  >
                    {backgroundHuntSummary.capturedCount > 0
                      ? `${backgroundHuntSummary.capturedCount} capturado${backgroundHuntSummary.capturedCount === 1 ? '' : 's'}`
                      : '0 capturados'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-300 leading-snug">
                  {backgroundHuntSummary.captureStatusNote ??
                    (backgroundHuntSummary.capturedCount > 0
                      ? `${backgroundHuntSummary.capturedCount} Pokémon capturados automáticamente.`
                      : 'No se capturó ningún Pokémon durante este intervalo.')}
                </p>

                {backgroundHuntSummary.capturedCount > 0 &&
                  (backgroundHuntSummary.capturedDetails &&
                  backgroundHuntSummary.capturedDetails.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                      {backgroundHuntSummary.capturedDetails.map((cap, idx) => {
                        const rCfg = RARITY_CONFIG[cap.rarity] ?? RARITY_CONFIG.NORMAL;
                        return (
                          <div
                            key={`${cap.speciesSlug}-${idx}`}
                            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-pink-400/35"
                          >
                            <div className="w-9 h-9 rounded-lg bg-[#081b35] border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                              <img
                                src={getPokemonAnimUrl(cap.speciesSlug, cap.isShiny)}
                                alt={cap.name}
                                className="w-8 h-8 object-contain"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1 text-xs font-extrabold text-white truncate">
                                <span className="truncate">{cap.name}</span>
                                {cap.isShiny && (
                                  <span className="text-amber-300 shrink-0">★</span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] font-mono-num mt-0.5 flex-wrap">
                                <span className="text-cyan-300 font-bold">Nv.{cap.level}</span>
                                <span
                                  className={`px-1 rounded border text-[9px] font-extrabold ${rCfg.badgeClass}`}
                                >
                                  {cap.rarity}
                                </span>
                                <span className="text-emerald-300 font-bold">IV {cap.ivPct}%</span>
                              </div>
                            </div>
                            <img
                              src={assets.itemUrls[cap.ball] ?? assets.itemUrls.poke}
                              alt={cap.ball}
                              className="w-5 h-5 object-contain shrink-0 drop-shadow"
                            />
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {backgroundHuntSummary.capturedNames.map((name, idx) => (
                        <span
                          key={`${name}-${idx}`}
                          className="px-2 py-0.5 rounded-md bg-slate-950/75 border border-pink-400/35 text-[11px] font-semibold text-pink-100"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  ))}
              </div>

              {/* Botín Obtenido with Real Item/Material/TM/Stone/Candy/Essence Icons */}
              {backgroundHuntSummary.drops.length > 0 && (
                <div className="rounded-xl bg-[#081c36] border border-cyan-500/30 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-sky-200 uppercase tracking-wide">
                      <img
                        src={assets.dockIconUrls.bag}
                        alt="Botín"
                        className="w-4 h-4 object-contain drop-shadow"
                      />
                      <span>Botín Obtenido</span>
                    </div>
                    <span className="font-mono-num text-[10px] font-bold text-cyan-300">
                      {backgroundHuntSummary.drops.reduce((acc, d) => acc + d.count, 0)} objetos
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                    {backgroundHuntSummary.drops.map((d) => {
                      const isSantaCandy = d.kind === 'santa_candy';
                      return (
                        <div
                          key={d.id}
                          className={`px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 text-[11px] ${
                            isSantaCandy
                              ? 'bg-gradient-to-r from-[#3a0b17]/90 via-[#0d2d24]/90 to-[#141830]/90 border border-red-400/75 shadow-[0_0_10px_rgba(248,113,113,0.25)]'
                              : 'bg-slate-950/75 border border-sky-500/25'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={resolveHuntDropIconUrl(d, assets)}
                              alt={d.label}
                              className={`${isSantaCandy ? 'w-6 h-6' : 'w-5 h-5'} object-contain shrink-0 drop-shadow`}
                            />
                            <div className="min-w-0">
                              <span
                                className={`font-semibold truncate block ${
                                  isSantaCandy ? 'text-rose-100' : 'text-slate-100'
                                }`}
                              >
                                {d.label}
                              </span>
                              {isSantaCandy && (
                                <span className="text-[9.5px] font-bold text-emerald-300 block leading-tight">
                                  Evento de Navidad · Santa
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="font-mono-num font-extrabold text-sky-300 shrink-0">
                            ×{d.count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {backgroundHuntSummary.defeatedCount === 0 &&
                backgroundHuntSummary.drops.length === 0 &&
                !backgroundHuntSummary.faintedWarning && (
                  <div className="rounded-xl bg-slate-900/70 border border-slate-700/70 p-3 text-center text-xs text-slate-300">
                    No se registraron combates completos durante este intervalo.
                  </div>
                )}

              {/* Recursos Consumidos with Real Icons */}
              <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5 font-bold text-slate-300 uppercase tracking-wide text-[10px]">
                  <img
                    src={assets.itemUrls.potion}
                    alt="Recursos"
                    className="w-4 h-4 object-contain"
                  />
                  <span>Recursos Consumidos</span>
                </div>
                {backgroundHuntSummary.potionsUsed > 0 ||
                backgroundHuntSummary.superPotionsUsed > 0 ||
                backgroundHuntSummary.ballsUsed > 0 ? (
                  <div className="flex items-center gap-3 flex-wrap font-mono-num font-bold">
                    <span className="inline-flex items-center gap-1 text-emerald-200">
                      <img src={assets.itemUrls.potion} alt="Pociones" className="w-4 h-4 object-contain" />
                      {backgroundHuntSummary.potionsUsed} Poc.
                    </span>
                    <span className="inline-flex items-center gap-1 text-cyan-200">
                      <img
                        src={assets.itemUrls.super_potion}
                        alt="Superpociones"
                        className="w-4 h-4 object-contain"
                      />
                      {backgroundHuntSummary.superPotionsUsed} Super
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-200">
                      <img
                        src={assets.itemUrls[helper.normalBall ?? 'poke'] ?? assets.itemUrls.poke}
                        alt="Balls"
                        className="w-4 h-4 object-contain"
                      />
                      {backgroundHuntSummary.ballsUsed} Balls
                    </span>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    Ninguno consumido (0 Pociones · 0 Balls)
                  </span>
                )}
              </div>

              {backgroundHuntSummary.faintedWarning && (
                <div className="rounded-xl bg-amber-950/55 border border-amber-400/50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-200">
                  <AfkAlertIcon className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>
                    Tu Pokémon alcanzó el umbral mínimo de PS y detuvo la caza automáticamente para evitar debilitarse.
                  </span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-[#051020] border-t border-cyan-500/25 flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => setBackgroundHuntSummary(null)}
                className="w-full sm:w-auto px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-display font-extrabold text-xs tracking-wide shadow-[0_4px_16px_rgba(16,185,129,0.35)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <img src={assets.dockIconUrls.hunt} alt="Continuar" className="w-4 h-4 object-contain" />
                <span>Continuar Caza</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'atlas' && (
        <AtlasModal
          assets={assets}
          currentZoneId={currentZoneId}
          playerLevel={playerLevel}
          discoveredSpecies={discoveredSpecies}
          masterKeys={inventory.masterKeys}
          defeatedLegendaryUntil={defeatedLegendaryUntil}
          lang={language}
          onSelectZone={handleSelectZone}
          onOpenShop={() => setActiveModal('shop')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'sheet' && sheetCreature && (
        <CreatureSheetModal
          assets={assets}
          creature={sheetCreature}
          inventory={inventory}
          isActive={sheetCreature.uid === activeCreature?.uid}
          teamCount={team.length}
          lang={language}
          onSetActive={handleSetActiveCreature}
          onToggleTeam={handleToggleTeam}
          onToggleLock={(uid) =>
            setCreatures((prev) =>
              prev.map((c) => (c.uid === uid ? { ...c, locked: !c.locked } : c))
            )
          }
          onToggleFavorite={(uid) =>
            setCreatures((prev) =>
              prev.map((c) =>
                c.uid === uid ? { ...c, favorite: !c.favorite } : c
              )
            )
          }
          onRename={(uid, nickname) =>
            setCreatures((prev) =>
              prev.map((c) => (c.uid === uid ? { ...c, nickname } : c))
            )
          }
          onEvolveCreature={handleEvolveCreature}
          onEquipTm={handleEquipTm}
          onEquipHeldItem={handleEquipHeldItem}
          onEquipBerry={handleEquipBerry}
          onUseEssence={handleUseEssence}
          onUseCandy={handleUseCandy}
          onAdjustCandyStat={handleAdjustCandyStat}
          onUseStatusHeal={handleUseStatusHeal}
          onShareToChat={handleSharePokemonToChat}
          onUpdateSelectedSkills={handleUpdateSelectedSkills}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'helper' && (
        <HelperModal
          assets={assets}
          helper={helper}
          inventory={inventory}
          vipActive={isVipActive}
          lang={language}
          onUpdate={handleUpdateHelper}
          onOpenVip={() => setActiveModal('vip')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'team' && (
        <TeamModal
          assets={assets}
          creatures={creatures}
          activeUid={activeCreature?.uid ?? null}
          inventory={inventory}
          maxBoxCapacity={maxBoxCapacity}
          lang={language}
          onSetActive={handleSetActiveCreature}
          onToggleTeam={handleToggleTeam}
          onOpenSheet={(uid) => {
            setSheetUid(uid);
            setActiveModal('sheet');
          }}
          onReviveCreature={handleReviveCreature}
          onUseStatusHeal={handleUseStatusHeal}
          onRelease={handleReleaseCreature}
          onOpenVipShop={() => setActiveModal('wardrobe')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'calendar' && (
        <CalendarModal
          assets={assets}
          claimedDays={claimedDays}
          lastCalendarClaimAt={lastCalendarClaimAt}
          lang={language}
          onClaimDay={(day) => {
            const now = Date.now();
            if (claimedDays.includes(day)) return;
            if (lastCalendarClaimAt > 0 && now < lastCalendarClaimAt + 86_400_000) {
              return;
            }
            setClaimedDays((prev) => [...prev, day]);
            setLastCalendarClaimAt(now);
            soundEngine.playRewardSfx();
            if (day % 6 === 0) {
              setGems((g) => g + 1);
              setInventory((inv) => ({
                ...inv,
                balls: { ...inv.balls, premier: inv.balls.premier + 3 },
                stones: {
                  ...inv.stones,
                  stone_metal: (inv.stones.stone_metal ?? 0) + 1,
                },
              }));
            } else if (day % 3 === 0) {
              setInventory((inv) => ({ ...inv, potions: inv.potions + 15 }));
            } else {
              setGold((g) => g + day * 1200);
            }
            pushChat(
              'Calendario',
              'Botín',
              `¡Recompensa del Día ${day} reclamada!`
            );
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'battlepass' && (
        <BattlePassModal
          assets={assets}
          passLevel={passLevel}
          passExp={passExp}
          gems={gems}
          premiumUnlocked={premiumPassUnlocked}
          claimedFreeTiers={claimedPassTiers}
          claimedPremiumTiers={claimedPremiumTiers}
          lang={language}
          onUnlockPremium={() => {
            if (premiumPassUnlocked) return;
            if (gems < PREMIUM_PASS_GEM_COST) {
              pushChat(
                'Pase de Temporada',
                'Sistema',
                `Necesitas ${PREMIUM_PASS_GEM_COST} Gemas Rosadas para desbloquear el Pase Premium.`
              );
              return;
            }
            setGems((g) => g - PREMIUM_PASS_GEM_COST);
            setPremiumPassUnlocked(true);
            pushChat(
              'Pase de Temporada',
              'Botín',
              '¡Pase Premium desbloqueado con Gemas Rosadas! Ya puedes reclamar los 50 niveles Premium.'
            );
          }}
          onClaimFreeTier={(tier) => {
            if (claimedPassTiers.includes(tier) || passLevel < tier) return;
            const row = BATTLE_PASS_TIERS.find((r) => r.tier === tier);
            if (!row) return;
            setClaimedPassTiers((prev) => [...prev, tier]);
            const rw: BattlePassRewardDef = row.free;
            if (rw.kind === 'gold') setGold((g) => g + rw.amount);
            else if (rw.kind === 'gems') setGems((g) => g + rw.amount);
            else if (rw.kind === 'ball')
              setInventory((inv) => ({
                ...inv,
                balls: { ...inv.balls, [rw.ball]: inv.balls[rw.ball] + rw.amount },
              }));
            else if (rw.kind === 'potion')
              setInventory((inv) => ({ ...inv, potions: inv.potions + rw.amount }));
            else if (rw.kind === 'stone')
              setInventory((inv) => ({
                ...inv,
                stones: { ...inv.stones, [rw.stoneId]: (inv.stones[rw.stoneId] ?? 0) + rw.amount },
              }));
            else if (rw.kind === 'berry')
              setInventory((inv) => ({
                ...inv,
                berries: { ...inv.berries, [rw.berryId]: (inv.berries[rw.berryId] ?? 0) + rw.amount },
              }));
            else if (rw.kind === 'held')
              setInventory((inv) => ({
                ...inv,
                heldItems: { ...inv.heldItems, [rw.heldId]: (inv.heldItems[rw.heldId] ?? 0) + rw.amount },
              }));
            else if (rw.kind === 'tm')
              setInventory((inv) => ({
                ...inv,
                tms: { ...inv.tms, [rw.tmId]: (inv.tms[rw.tmId] ?? 0) + rw.amount },
              }));
            else if (rw.kind === 'boost') {
              setPendingPassBoosts((prev) => [
                ...prev,
                {
                  uid: `pass-free-${tier}-${Date.now()}-${Math.random()}`,
                  boostId: rw.boostId,
                  amount: rw.amount,
                  sourceLabel: `Pase Free · Nivel ${tier}`,
                },
              ]);
            } else if (rw.kind === 'master_key')
              setInventory((inv) => ({ ...inv, masterKeys: inv.masterKeys + rw.amount }));
            pushChat('Pase Free', 'Botín', `Nivel ${tier} reclamado: ${rw.label}.`);
          }}
          onClaimPremiumTier={(tier) => {
            if (!premiumPassUnlocked || claimedPremiumTiers.includes(tier) || passLevel < tier) return;
            const row = BATTLE_PASS_TIERS.find((r) => r.tier === tier);
            if (!row) return;
            setClaimedPremiumTiers((prev) => [...prev, tier]);
            const rw: BattlePassRewardDef = row.premium;
            if (rw.kind === 'gold') setGold((g) => g + rw.amount);
            else if (rw.kind === 'gems') setGems((g) => g + rw.amount);
            else if (rw.kind === 'ball')
              setInventory((inv) => ({
                ...inv,
                balls: { ...inv.balls, [rw.ball]: inv.balls[rw.ball] + rw.amount },
              }));
            else if (rw.kind === 'potion')
              setInventory((inv) => ({ ...inv, potions: inv.potions + rw.amount }));
            else if (rw.kind === 'stone')
              setInventory((inv) => ({
                ...inv,
                stones: { ...inv.stones, [rw.stoneId]: (inv.stones[rw.stoneId] ?? 0) + rw.amount },
              }));
            else if (rw.kind === 'berry')
              setInventory((inv) => ({
                ...inv,
                berries: { ...inv.berries, [rw.berryId]: (inv.berries[rw.berryId] ?? 0) + rw.amount },
              }));
            else if (rw.kind === 'held')
              setInventory((inv) => ({
                ...inv,
                heldItems: { ...inv.heldItems, [rw.heldId]: (inv.heldItems[rw.heldId] ?? 0) + rw.amount },
              }));
            else if (rw.kind === 'tm')
              setInventory((inv) => ({
                ...inv,
                tms: { ...inv.tms, [rw.tmId]: (inv.tms[rw.tmId] ?? 0) + rw.amount },
              }));
            else if (rw.kind === 'boost') {
              setPendingPassBoosts((prev) => [
                ...prev,
                {
                  uid: `pass-prem-${tier}-${Date.now()}-${Math.random()}`,
                  boostId: rw.boostId,
                  amount: rw.amount,
                  sourceLabel: `Pase Premium · Nivel ${tier}`,
                },
              ]);
            } else if (rw.kind === 'master_key')
              setInventory((inv) => ({ ...inv, masterKeys: inv.masterKeys + rw.amount }));
            pushChat('Pase Premium', 'Botín', `Nivel ${tier} Premium reclamado: ${rw.label}.`);
          }}
          onClaimAllPass={() => {
            const freeToClaim = BATTLE_PASS_TIERS.filter(
              (r) => passLevel >= r.tier && !claimedPassTiers.includes(r.tier)
            );
            const premToClaim = premiumPassUnlocked
              ? BATTLE_PASS_TIERS.filter(
                  (r) => passLevel >= r.tier && !claimedPremiumTiers.includes(r.tier)
                )
              : [];
            if (freeToClaim.length === 0 && premToClaim.length === 0) return;

            const allEntries: { rw: BattlePassRewardDef; sourceLabel: string }[] = [
              ...freeToClaim.map((r) => ({
                rw: r.free,
                sourceLabel: `Pase Free · Nivel ${r.tier}`,
              })),
              ...premToClaim.map((r) => ({
                rw: r.premium,
                sourceLabel: `Pase Premium · Nivel ${r.tier}`,
              })),
            ];
            let goldGain = 0;
            let gemGain = 0;
            const queuedBoosts: {
              uid: string;
              boostId: BoostItemId;
              amount: number;
              sourceLabel: string;
            }[] = [];

            for (const entry of allEntries) {
              if (entry.rw.kind === 'gold') goldGain += entry.rw.amount;
              else if (entry.rw.kind === 'gems') gemGain += entry.rw.amount;
              else if (entry.rw.kind === 'boost') {
                queuedBoosts.push({
                  uid: `pass-all-${entry.rw.boostId}-${Date.now()}-${Math.random()}`,
                  boostId: entry.rw.boostId,
                  amount: entry.rw.amount,
                  sourceLabel: entry.sourceLabel,
                });
              }
            }
            if (goldGain > 0) setGold((g) => g + goldGain);
            if (gemGain > 0) setGems((g) => g + gemGain);

            setInventory((inv) => {
              const nextBalls = { ...inv.balls };
              const nextStones = { ...inv.stones };
              const nextBerries = { ...inv.berries };
              const nextHeld = { ...inv.heldItems };
              const nextTms = { ...inv.tms };
              let nextPotions = inv.potions;
              let nextKeys = inv.masterKeys;

              for (const { rw } of allEntries) {
                if (rw.kind === 'ball') nextBalls[rw.ball] += rw.amount;
                else if (rw.kind === 'potion') nextPotions += rw.amount;
                else if (rw.kind === 'stone') nextStones[rw.stoneId] = (nextStones[rw.stoneId] ?? 0) + rw.amount;
                else if (rw.kind === 'berry') nextBerries[rw.berryId] = (nextBerries[rw.berryId] ?? 0) + rw.amount;
                else if (rw.kind === 'held') nextHeld[rw.heldId] = (nextHeld[rw.heldId] ?? 0) + rw.amount;
                else if (rw.kind === 'tm') nextTms[rw.tmId] = (nextTms[rw.tmId] ?? 0) + rw.amount;
                else if (rw.kind === 'master_key') nextKeys += rw.amount;
              }
              return {
                ...inv,
                balls: nextBalls,
                potions: nextPotions,
                masterKeys: nextKeys,
                stones: nextStones,
                berries: nextBerries,
                heldItems: nextHeld,
                tms: nextTms,
              };
            });

            if (queuedBoosts.length > 0) {
              setPendingPassBoosts((prev) => [...prev, ...queuedBoosts]);
            }
            if (freeToClaim.length > 0) {
              setClaimedPassTiers((prev) => [...prev, ...freeToClaim.map((r) => r.tier)]);
            }
            if (premToClaim.length > 0) {
              setClaimedPremiumTiers((prev) => [...prev, ...premToClaim.map((r) => r.tier)]);
            }
            pushChat(
              'Pase de Temporada',
              'Botín',
              `¡${allEntries.length} recompensas del Pase reclamadas de golpe!`
            );
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'compete' || activeModal === 'guild' || activeModal === 'clan') && (
        <CompeteGuildModal
          assets={assets}
          initialTab={
            activeModal === 'guild'
              ? 'guild'
              : activeModal === 'clan'
                ? 'clan'
                : competeInitialTab
          }
          playerName={playerName}
          playerLevel={playerLevel}
          heroGender={heroGender}
          heroOutfit={heroOutfit}
          team={team}
          gold={gold}
          inventory={inventory}
          discoveredCount={discoveredSpecies.size}
          arenaState={arenaState}
          guildState={guildState}
          clanState={clanState}
          currentDay={Math.max(1, claimedDays.length)}
          collectionDmgBonusPct={collectionBonuses.damageBonusPct}
          lang={language}
          onBattleActiveChange={setIsCompeteBattleActive}
          onLeagueVictory={handleLeagueVictory}
          onArenaResult={handleArenaResult}
          onJoinGuild={handleJoinGuild}
          onLeaveGuild={handleLeaveGuild}
          onDonateGuildGold={handleDonateGuildGold}
          onClaimGuildSupply={handleClaimGuildSupply}
          onCreateClan={handleCreateClan}
          onJoinClan={handleJoinClan}
          onLeaveClan={handleLeaveClan}
          onDonateClanGold={handleDonateClanGold}
          onRecruitClanMember={handleRecruitClanMember}
          onManageClanMember={handleManageClanMember}
          onClaimClanChest={handleClaimClanChest}
          onClaimClanWeeklyChallenge={handleClaimClanWeeklyChallenge}
          onClaimClanWeeklyChest={handleClaimClanWeeklyChest}
          isCloudSession={Boolean(cloudUid)}
          cloudUid={cloudUid}
          cloudRankingTrainers={cloudRankingTrainers}
          cloudRankingLoading={cloudRankingLoading}
          onRefreshCloudRanking={refreshCloudRankingTrainers}
          cloudClans={cloudClans}
          onClose={() => {
            setIsCompeteBattleActive(false);
            setActiveModal(null);
          }}
        />
      )}

      {activeModal === 'vip' && (
        <VipModal
          assets={assets}
          gems={gems}
          vipState={vipState}
          currentDay={Math.max(1, claimedDays.length)}
          onBuyVipTier={handleBuyVipTier}
          onClaimVipDaily={handleClaimVipDaily}
          onOpenVipShop={() => setActiveModal('wardrobe')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'missions' && (
        <MissionsModal
          assets={assets}
          ctx={missionLiveContext}
          onClaimReward={handleClaimMissionReward}
          onNavigateAction={(modal, extra) => {
            if (modal === 'compete') {
              setCompeteInitialTab(
                extra === 'arena' || extra === 'ranking' || extra === 'league'
                  ? extra
                  : 'league'
              );
            } else if (modal === 'clan') {
              setCompeteInitialTab('clan');
            } else if (modal === 'sheet' && activeCreature) {
              setSheetUid(activeCreature.uid);
            }
            setActiveModal(modal);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'wardrobe' && (
        <WardrobeModal
          assets={assets}
          heroGender={heroGender}
          heroOutfit={heroOutfit}
          heroAura={heroAura}
          heroBanner={heroBanner}
          gems={gems}
          vipActive={isVipActive}
          unlockedOutfits={unlockedOutfits}
          unlockedAuras={unlockedAuras}
          unlockedBanners={unlockedBanners}
          unlockedBoxBags={unlockedBoxBags}
          unlockedMounts={unlockedMounts}
          equippedMount={equippedMount}
          boxUsedCount={creatures.filter((c) => !c.inTeam).length}
          maxBoxCapacity={maxBoxCapacity}
          inventory={inventory}
          activeBoosts={activeBoosts}
          onChangeHeroGender={setHeroGender}
          onUnlockOutfit={handleUnlockOutfit}
          onSelectOutfit={handleSelectOutfit}
          onUnlockAura={handleUnlockAura}
          onSelectAura={handleSelectAura}
          onUnlockHeroBanner={handleUnlockHeroBanner}
          onSelectHeroBanner={handleSelectHeroBanner}
          onBuyVipBoxBag={handleBuyVipBoxBag}
          onBuyVipMount={handleBuyVipMount}
          onEquipMount={handleEquipMount}
          onBuyHeldItemVip={handleBuyVipHeldItem}
          onBuyBoostVip={handleBuyVipBoost}
          onOpenVip={() => setActiveModal('vip')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'bag' ||
        activeModal === 'shop' ||
        activeModal === 'bestiary' ||
        activeModal === 'settings' ||
        activeModal === 'friends' ||
        activeModal === 'mail') && (
        <GeneralGameModal
          assets={assets}
          modal={activeModal}
          initialBagTab={bagInitialTab}
          inventory={inventory}
          activeBoosts={activeBoosts}
          gold={gold}
          gems={gems}
          discoveredSpecies={discoveredSpecies}
          shinyDiscoveredSpecies={shinyDiscoveredSpecies}
          heroGender={heroGender}
          mailbox={mailbox}
          creatures={creatures}
          lastSavedAt={lastSavedAt}
          currentUsername={currentAccount?.username ?? playerName}
          currentUserEmail={currentAccount?.email ?? null}
          selectedServerLabel="Beta Oficial V2.0"
          lang={language}
          onChangeLang={setLanguage}
          soundSettings={soundSettings}
          onChangeSoundSettings={setSoundSettings}
          isSafeHub={Boolean(currentZone.isSafeHub)}
          onReturnToVillage={() => {
            handleSelectZone('villa_brisa');
            setActiveModal(null);
          }}
          onActivateBoost={handleActivateBoost}
          onUseStatusHeal={handleUseStatusHeal}
          onChangeHeroGender={setHeroGender}
          onBuyShopItem={handleBuyShopItem}
          onSellShopItem={handleSellShopItem}
          onMarkMailRead={handleMarkMailRead}
          onClaimMailReward={handleClaimMailReward}
          onOpenCreatureFromMail={handleOpenCreatureFromMail}
          onSaveNow={handleSaveNow}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onLogoutAccount={handleLogoutAccount}
          onResetSave={handleResetSave}
          friends={effectiveFriends}
          activeFriendId={resolvedActiveFriendId}
          onSelectFriend={setActiveFriendThreadId}
          friendsStatusNote={friendsStatusNote}
          onAddFriend={handleAddFriend}
          onRemoveFriend={handleRemoveFriend}
          onSendFriendMessage={handleSendFriendMessage}
          knownUsernames={accounts.map((a) => a.username)}
          cloudTrainers={cloudGiftTrainers}
          cloudTrainersLoading={cloudTrainersLoading}
          onRefreshCloudTrainers={refreshCloudGiftTrainers}
          isCloudSession={Boolean(cloudUid)}
          worldBossState={worldBossState}
          onAdminSendGiftMail={handleAdminSendGiftMail}
          onAdminStartWorldBoss={handleAdminStartWorldBoss}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'market' && (
        <MarketModal
          assets={assets}
          playerName={playerName}
          gold={gold}
          gems={gems}
          creatures={creatures}
          activeCreatureUid={activeCreature?.uid ?? ''}
          teamCount={team.length}
          inventory={inventory}
          listings={marketListings}
          soldHistory={marketSoldHistory}
          lang={language}
          isCloudSession={Boolean(cloudUid)}
          marketActionBusy={marketActionBusy}
          marketStatusNote={marketStatusNote}
          onClearMarketStatus={() => setMarketStatusNote(null)}
          onBuyListing={handleBuyMarketListing}
          onPlaceBid={handlePlaceMarketBid}
          onAcceptBid={handleAcceptMarketBid}
          onCancelListing={handleCancelMarketListing}
          onPublishPokemon={handlePublishMarketPokemon}
          onPublishItem={handlePublishMarketItem}
          onClose={() => {
            setMarketStatusNote(null);
            setActiveModal(null);
          }}
        />
      )}

      {activeModal === 'trainer' && (
        <TrainerProfileModal
          assets={assets}
          playerName={playerName}
          playerLevel={playerLevel}
          playerHp={playerHp}
          playerMaxHp={playerMaxHp}
          playerExpPct={playerExpPct}
          heroGender={heroGender}
          heroOutfit={heroOutfit}
          unlockedMounts={unlockedMounts}
          equippedMount={equippedMount}
          mountColor={mountColor}
          gold={gold}
          gems={gems}
          creatures={creatures}
          discoveredCount={discoveredSpecies.size}
          discoveredSpecies={discoveredSpecies}
          shinyDiscoveredSpecies={shinyDiscoveredSpecies}
          arenaState={arenaState}
          guildState={guildState}
          clanState={clanState}
          vipState={vipState}
          passLevel={passLevel}
          activeBoosts={activeBoosts}
          currentZoneName={currentZone.name}
          onOpenWardrobe={() => setActiveModal('wardrobe')}
          onOpenVip={() => setActiveModal('vip')}
          onOpenSantaEvent={() => setActiveModal('santa_event')}
          onEquipMount={handleEquipMount}
          onSelectMountColor={handleSelectMountColor}
          onRenamePlayer={handleRenamePlayer}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'iv_fusion' && (
        <IvFusionModal
          assets={assets}
          creatures={creatures}
          activeCreatureUid={activeCreature?.uid ?? ''}
          lang={language}
          onFuseIvs={handleFuseCreatureIvs}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'wiki' && (
        <WikiModal assets={assets} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'professions' && (
        <ProfessionsModal
          assets={assets}
          playerLevel={playerLevel}
          activeProfession={activeProfession}
          professionCraftJob={professionCraftJob}
          heroGender={heroGender}
          heroOutfit={heroOutfit}
          heroAura={heroAura}
          heroBanner={heroBanner}
          unlockedOutfits={unlockedOutfits}
          unlockedAuras={unlockedAuras}
          unlockedBanners={unlockedBanners}
          inventory={inventory}
          totalDefeats={missionsState.totalDefeats}
          onJoinProfession={handleJoinProfession}
          onLeaveProfession={handleLeaveProfession}
          onClaimMission={handleClaimProfessionMission}
          onCollectCraft={handleCollectProfessionCraft}
          onEquipOutfit={handleSelectOutfit}
          onEquipAura={handleSelectAura}
          onEquipBanner={handleSelectHeroBanner}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'world_boss' && (
        <WorldBossModal
          assets={assets}
          bossState={worldBossState}
          bossHp={
            worldBossState.isAuthoritative && typeof worldBossState.bossHp === 'number'
              ? worldBossState.bossHp
              : currentZone.id === 'world_boss_arena' && wildMonsters[0]
                ? wildMonsters[0].hp
                : worldBossLastKnownHpRef.current.hp
          }
          bossMaxHp={
            worldBossState.isAuthoritative && worldBossState.bossMaxHp
              ? worldBossState.bossMaxHp
              : currentZone.id === 'world_boss_arena' && wildMonsters[0]
                ? wildMonsters[0].maxHp
                : worldBossLastKnownHpRef.current.maxHp
          }
          bossLevel={
            worldBossState.isAuthoritative && worldBossState.bossLevel
              ? worldBossState.bossLevel
              : currentZone.id === 'world_boss_arena' && wildMonsters[0]
                ? wildMonsters[0].level
                : worldBossLastKnownHpRef.current.level
          }
          currentZoneId={currentZoneId}
          playerName={playerName}
          playerSessionId={wsSessionIdRef.current}
          nowMs={Date.now()}
          onEnterBossArena={handleEnterWorldBossArena}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'vote' && (
        <VoteModal
          assets={assets}
          playerName={playerName}
          lastVoteAt={lastVoteAt}
          totalVotes={totalVotes}
          activeBoosts={activeBoosts}
          voteStatusNote={voteStatusNote}
          onCheckVoteNow={() => {
            void syncAndClaimTopIdleVote(false);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'santa_event' && (
        <SantaEventModal
          assets={assets}
          playerName={playerName}
          heroGender={heroGender}
          heroOutfit={heroOutfit}
          santaEvent={santaEvent}
          unlockedMounts={unlockedMounts}
          mountColor={mountColor}
          onClaimPhase={handleClaimSantaPhase}
          onSelectMountColor={handleSelectMountColor}
          onEquipMount={handleEquipMount}
          onClose={() => setActiveModal(null)}
        />
      )}

      {pendingPassBoosts.length > 0 && (() => {
        const current = pendingPassBoosts[0];
        const def = BOOST_CATALOG[current.boostId];
        if (!def) return null;
        const activeSlot = activeBoosts[def.kind];
        const isAlreadyActive = Boolean(activeSlot && activeSlot.expiresAt > Date.now());
        return (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl border-2 border-amber-400/75 bg-gradient-to-b from-[#0b2342] via-[#071830] to-[#040f20] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  ¡Potenciador del Pase!
                </span>
                {pendingPassBoosts.length > 1 && (
                  <span className="font-mono-num px-2 py-0.5 rounded bg-slate-900 border border-cyan-500/40 text-[10px] font-bold text-cyan-200">
                    1 de {pendingPassBoosts.length} pendientes
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-950/70 border border-white/10 mb-3.5">
                <div className="w-14 h-14 rounded-xl bg-[#0a2140] border border-amber-400/60 flex items-center justify-center p-2 shrink-0 relative">
                  <img
                    src={assets.boostUrls[def.kind]}
                    alt={def.name}
                    className="w-full h-full object-contain drop-shadow"
                  />
                  <span className="font-mono-num absolute bottom-0.5 right-0.5 bg-slate-950 border border-amber-400 rounded px-1 text-[9px] font-extrabold text-amber-300">
                    {def.tierBadge}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold text-cyan-300">{current.sourceLabel}</div>
                  <div className="font-display font-extrabold text-base text-white truncate">
                    {def.name} {current.amount > 1 ? `x${current.amount}` : ''}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                    {def.description}
                  </p>
                </div>
              </div>

              {isAlreadyActive && (
                <div className="mb-3 px-3 py-1.5 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-[11px] text-emerald-200">
                  Ya tienes un bono de este tipo activo: si lo activas ahora se sumará la duración.
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    activateBoostDirect(current.boostId, current.amount);
                    setPendingPassBoosts((prev) => prev.slice(1));
                  }}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-slate-950 font-extrabold text-xs cursor-pointer shadow-[0_0_16px_rgba(251,191,36,0.35)] transition-all"
                >
                  {isAlreadyActive ? 'Activar / Extender Ya' : 'Activar Ahora'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sendBoostToInventory(current.boostId, current.amount);
                    setPendingPassBoosts((prev) => prev.slice(1));
                  }}
                  className="py-2.5 px-3 rounded-xl bg-cyan-950/85 hover:bg-cyan-900 border border-cyan-400/60 text-cyan-100 font-extrabold text-xs cursor-pointer transition-all"
                >
                  Enviar a Mochila
                </button>
              </div>

              {pendingPassBoosts.length > 1 && (
                <div className="mt-2.5 pt-2.5 border-t border-white/10 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      for (const item of pendingPassBoosts) {
                        activateBoostDirect(item.boostId, item.amount);
                      }
                      setPendingPassBoosts([]);
                    }}
                    className="py-1.5 px-2.5 rounded-lg bg-emerald-950/75 hover:bg-emerald-900 border border-emerald-500/50 text-[10px] font-bold text-emerald-200 cursor-pointer"
                  >
                    Activar Todos ({pendingPassBoosts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      for (const item of pendingPassBoosts) {
                        sendBoostToInventory(item.boostId, item.amount);
                      }
                      setPendingPassBoosts([]);
                    }}
                    className="py-1.5 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-600 text-[10px] font-bold text-slate-200 cursor-pointer"
                  >
                    Enviar Todos a Mochila
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      <EvolutionCinematicModal
        event={evolutionCinematic}
        onClose={() => setEvolutionCinematic(null)}
      />

      {!showIntro && !hasCreatedCharacter && assets && (
        <CharacterCreationModal
          assets={assets}
          defaultName={currentAccount?.username ?? playerName}
          defaultGender={currentAccount?.gender ?? heroGender}
          defaultOutfit={heroOutfit}
          onComplete={handleCompleteCharacterCreation}
        />
      )}

      {!showIntro && hasCreatedCharacter && showWelcomeBetaModal && assets && (
        <WelcomeBetaModal
          assets={assets}
          playerName={playerName}
          onClaimReward={handleClaimWelcomeBetaReward}
          onClose={() => setShowWelcomeBetaModal(false)}
        />
      )}

      {showIntro && (
        <IntroScreen
          currentAccount={currentAccount}
          knownUsernames={accounts.map((a) => a.username)}
          selectedServer={selectedServer}
          authError={authError}
          onClearAuthError={() => {
            setAuthError(null);
            setAuthNotice(null);
          }}
          onLogin={handleLoginAccount}
          onRegister={handleRegisterAccount}
          onGoogleSignIn={handleGoogleSignIn}
          cloudAuthBusy={cloudAuthBusy}
          isCloudAccount={Boolean(cloudUid)}
          pendingVerificationEmail={pendingVerificationEmail}
          authNotice={authNotice}
          onCheckEmailVerified={handleCheckEmailVerified}
          onResendVerification={handleResendVerification}
          onCancelPendingVerification={handleCancelPendingVerification}
          onSendPasswordReset={handleSendPasswordReset}
          onSelectServer={(srv) => setSelectedServer(srv)}
          onLogout={handleLogoutAccount}
          onStartGame={() => {
            if (!currentAccount || selectedServer !== 'official_beta') return;
            setShowIntro(false);
          }}
        />
      )}
    </div>
  );
}
