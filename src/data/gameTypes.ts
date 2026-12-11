export type ElementType =
  | 'PLANTA'
  | 'FUEGO'
  | 'AGUA'
  | 'ELÉCTRICO'
  | 'VOLADOR'
  | 'BICHO'
  | 'VENENO'
  | 'TIERRA'
  | 'ROCA'
  | 'PSÍQUICO'
  | 'HIELO'
  | 'DRAGÓN'
  | 'FANTASMA'
  | 'SINIESTRO'
  | 'ACERO'
  | 'LUCHA'
  | 'HADA'
  | 'NORMAL';

export type RarityTier = 'NORMAL' | 'RARO' | 'ÉPICO' | 'LEGENDARIO' | 'SHINY';
export type BallKind = 'poke' | 'great' | 'ultra' | 'premier' | 'master';
export type TraitRank = 'BRONCE' | 'PLATA' | 'ORO';
export type CreatureRole = 'TANQUE' | 'ATACANTE' | 'VELOZ' | 'MÍSTICO';

export type RegionId = 'Kanto' | 'Johto' | 'Hoenn' | 'Legendarios';
export type CharacterGender = 'male' | 'female';
export type TrainerOutfitId =
  | 'classic'
  | 'royal'
  | 'tuxedo'
  | 'knight'
  | 'akatsuki'
  | 'epic_adventurer'
  | 'poke_ace'
  | 'poke_ranger'
  | 'astronaut'
  | 'pikachu_hoodie'
  | 'pirate'
  | 'sailor'
  | 'armada'
  | 'doctor'
  | 'brawler'
  | 'santa_noel';

export type MountId = 'none' | 'holiday_convertible' | 'christmas_horse';
export type CarColorId = 'red' | 'blue' | 'white' | 'green';
export type BoxBagId = 'box_bag_50' | 'box_bag_100';
export type SantaCandyKind = 'candy_mint' | 'candy_star' | 'candy_ruby';

export interface SantaEventProgressState {
  candies: Record<SantaCandyKind, number>;
  claimedPhases: number[];
  completedAt?: number;
}

export type HeroBannerId =
  | 'default'
  | 'blizzard'
  | 'lava'
  | 'meadow'
  | 'dark_storm'
  | 'meteor_shower'
  | 'christmas_eve';

export type TrainerAuraId =
  | 'none'
  | 'power_cyan'
  | 'power_gold'
  | 'power_crimson'
  | 'power_violet'
  | 'power_obsidian'
  | 'shadow_blue'
  | 'shadow_red'
  | 'shadow_fuchsia';
export type FacingDirection = 'down' | 'up' | 'left' | 'right';
export type StatusAilment = 'burn' | 'poison';
export type StatusHealKind = 'burn_heal' | 'antidote';
export type ServerId = 'official_beta';
export type LanguageCode = 'es' | 'pt-BR';
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherId = 'sunny' | 'rain' | 'storm' | 'snow' | 'wind' | 'clear';

export interface SoundSettings {
  musicVol: number;
  sfxVol: number;
  muted?: boolean;
}

export interface WildBannerEvent {
  id: string;
  slug: string;
  name: string;
  kind: 'spawn' | 'defeat';
  message: string;
  isShiny?: boolean;
  createdAt: number;
}

export interface UserAccountRecord {
  username: string;
  password: string;
  email: string;
  gender: CharacterGender;
  createdAt: string;
}

export type BoostKind = 'poke_exp' | 'trainer_exp' | 'capture' | 'shiny';
export type BoostItemId =
  | 'boost_poke_exp_30m'
  | 'boost_poke_exp_1h'
  | 'boost_poke_exp_2h'
  | 'boost_trainer_exp_30m'
  | 'boost_trainer_exp_1h'
  | 'boost_trainer_exp_2h'
  | 'boost_capture_25_30m'
  | 'boost_capture_40_1h'
  | 'boost_capture_40_2h'
  | 'boost_shiny_25_30m'
  | 'boost_shiny_40_1h'
  | 'boost_shiny_40_2h';

export type ActiveBoostState = Record<
  BoostKind,
  { expiresAt: number; powerPct: number; label: string } | null
>;

export type ModalId =
  | null
  | 'atlas'
  | 'sheet'
  | 'team'
  | 'helper'
  | 'bag'
  | 'calendar'
  | 'battlepass'
  | 'vip'
  | 'bestiary'
  | 'shop'
  | 'market'
  | 'mail'
  | 'friends'
  | 'compete'
  | 'guild'
  | 'clan'
  | 'wardrobe'
  | 'trainer'
  | 'missions'
  | 'iv_fusion'
  | 'wiki'
  | 'world_boss'
  | 'professions'
  | 'santa_event'
  | 'vote'
  | 'settings';

export type DockMenuGroup = 'creatures' | 'mail' | 'shop' | 'city' | 'compete' | 'pass' | null;

export type VipTierId = 'bronze' | 'gold' | 'diamond';
export type VipDurationDays = 7 | 30 | 60;

export interface VipState {
  activeTier: VipTierId | null;
  purchasedAt: number;
  expiresAt: number;
  durationDays?: VipDurationDays;
  claimedDailyDay: number;
}

export interface SkillDef {
  id: string;
  name: string;
  element: ElementType;
  category: 'Físico' | 'Especial' | 'Estado';
  targeting: 'Objetivo' | 'Área' | 'En sí';
  power: number;
  cooldown: number;
  unlockLevel: number;
  description: string;
  isTm?: boolean;
  tmRarity?: 'NORMAL' | 'RARO' | 'ÉPICO' | 'LEGENDARIO';
}

export interface DropItemDef {
  id: string;
  name: string;
  rarity: 'Común' | 'Raro' | 'Épico';
  rate: string;
  category: 'Ball' | 'Poción' | 'Material' | 'Piedra';
}

export interface BaseStatsBlock {
  ps: number;
  atk: number;
  def: number;
  spAtk: number;
  spDef: number;
  vel: number;
}

export interface PokemonSpeciesDef {
  id: number;
  dexNum: string;
  slug: string;
  name: string;
  gen: 1 | 2 | 3;
  isLegendary: boolean;
  elements: ElementType[];
  bst: number;
  basePower: number;
  baseStats: BaseStatsBlock;
  huntZoneId: string;
  huntLevel: number;
  skills: SkillDef[];
  drops: DropItemDef[];
}

export interface CreatureInstance {
  uid: string;
  speciesSlug: string;
  nickname: string;
  level: number;
  exp: number;
  nextExp: number;
  hp: number;
  maxHp: number;
  isShiny: boolean;
  hasRainbowGlow: boolean;
  caughtBall: BallKind;
  rarity: RarityTier;
  rarityBonusPct: number;
  essenceBonusPct?: number;
  trait: TraitRank;
  role: CreatureRole;
  stars: number;
  geneticsPct: number;
  nature: string;
  natureUp: string;
  natureDown: string;
  ivs: BaseStatsBlock;
  attributes: BaseStatsBlock;
  availableAttrPoints: number;
  locked: boolean;
  favorite: boolean;
  inTeam: boolean;
  equippedTms: (string | null)[];
  selectedSkillIds?: string[];
  equippedItems: (string | null)[];
  berry: string | null;
  berryExpiresAt?: number;
  candyStats?: Partial<BaseStatsBlock>;
  ivFusionStats?: (keyof BaseStatsBlock)[];
  statusEffect?: StatusAilment | null;
  statusUntil?: number;
}

export interface HuntSessionDropEntry {
  id: string;
  label: string;
  count: number;
  kind:
    | 'ball'
    | 'potion'
    | 'stone'
    | 'essence'
    | 'tm'
    | 'key'
    | 'candy'
    | 'berry'
    | 'material'
    | 'santa_candy';
  element?: ElementType;
}

export interface HuntSessionStats {
  zoneId: string;
  startedAt: number;
  goldEarned: number;
  pokeExpEarned: number;
  trainerExpEarned: number;
  dropsCount: number;
  defeatedCount: number;
  dropItems?: Record<string, HuntSessionDropEntry>;
}

export type BiomeId =
  | 'village'
  | 'meadow'
  | 'autumn'
  | 'water'
  | 'volcanic'
  | 'ice'
  | 'arctic'
  | 'electric'
  | 'psychic'
  | 'ghost';

export interface RoadPoint {
  x: number;
  y: number;
}

export interface RoadSegment {
  style: 'road1' | 'road2' | 'road3' | 'road4' | 'road5';
  variant: 'grass' | 'ground';
  kind: 'hstrip' | 'vstrip' | 'plaza' | 'square' | 'cross' | 'trail';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  points?: RoadPoint[];
  width?: number;
}

export interface RiverChannel {
  waterFile: 'water1' | 'water8' | 'water14';
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: 'water' | 'lava' | 'ice';
  curveAmp?: number;
  curveFreq?: number;
  curvePhase?: number;
  shape?: 'channel' | 'pond';
}

export interface WalkableShallowZone {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'water' | 'ice' | 'thicket';
  shape?: 'organic' | 'rect';
}

export interface BridgePlacement {
  kind: 'stone_h' | 'stone_v' | 'wood_h' | 'wood_v' | 'grand_h' | 'rope_v';
  x: number;
  y: number;
  scale?: number;
}

export interface TreePlacement {
  sprite:
    | 'Tree1'
    | 'Tree2'
    | 'Tree3'
    | 'Flower_tree1'
    | 'Flower_tree2'
    | 'Flower_tree3'
    | 'Fruit_tree1'
    | 'Fruit_tree2'
    | 'Fruit_tree3'
    | 'Autumn_tree1'
    | 'Autumn_tree2'
    | 'Autumn_tree3'
    | 'Moss_tree1'
    | 'Moss_tree2'
    | 'Moss_tree3'
    | 'Broken_tree1'
    | 'Broken_tree4'
    | 'Burned_tree1'
    | 'Burned_tree2'
    | 'Burned_tree3'
    | 'Palm_tree1_1'
    | 'Palm_tree2_1'
    | 'Snow_tree1'
    | 'Snow_tree2'
    | 'Snow_tree3'
    | 'Snow_christmass_tree1'
    | 'Snow_christmass_tree2'
    | 'Snow_christmass_tree3';
  x: number;
  y: number;
  scale?: number;
}

export interface BushPlacement {
  bushIdx: number;
  x: number;
  y: number;
  scale?: number;
}

export type BiomeStampKind =
  | 'lava_rock'
  | 'lava_pool'
  | 'obsidian_spire'
  | 'lava_arch'
  | 'ice_sheet'
  | 'ice_crystals'
  | 'frost_boulder'
  | 'ice_obelisk'
  | 'lily_shallows'
  | 'coral_pool'
  | 'tall_thicket'
  | 'moss_monolith'
  | 'cliff_moss'
  | 'volcanic_rim'
  | 'glacier_ridge'
  | 'river_rocks';

export interface BiomeStampPlacement {
  kind: BiomeStampKind;
  x: number;
  y: number;
  scale?: number;
  walkable?: boolean;
}

export interface WorldPropPlacement {
  id: string;
  kind:
    | 'sanctuary'
    | 'stall'
    | 'well'
    | 'signpost'
    | 'campfire'
    | 'chest'
    | 'barrels'
    | 'pier_lantern'
    | 'healer_npc'
    | 'shop_npc'
    | 'professions_npc'
    | 'santa_claus'
    | 'christmas_sleigh'
    | 'reindeer_pokemon'
    | 'bench'
    | 'mini_bonfire'
    | 'street_lamp'
    | 'house_wood'
    | 'house_brick'
    | 'house_cottage'
    | 'church';
  x: number;
  y: number;
  label?: string;
  action?: 'heal' | 'shop' | 'chest' | 'professions' | 'santa_event' | 'sit_bench';
}

export interface GroundPatchPlacement {
  biomeRow: number;
  kind: 'grass' | 'dirt';
  x: number;
  y: number;
  scale?: number;
}

export interface HuntZoneDef {
  id: string;
  order: number;
  name: string;
  subtitle: string;
  region: RegionId;
  biome: BiomeId;
  isSafeHub?: boolean;
  isLegendaryZone?: boolean;
  legendarySlug?: string;
  requiresMasterKey?: boolean;
  requiredPlayerLevel?: number;
  stageLabel?: string;
  zoneTypes?: ElementType[];
  curatedSlugs?: string[];
  borderStyle?: 'moss' | 'volcanic' | 'ice' | 'river';
  minLevel: number;
  maxLevel: number;
  tierLabel: string;
  worldWidth: number;
  worldHeight: number;
  spawnX: number;
  spawnY: number;
  groundColor: string;
  groundAccent: string;
  waterColor: string;
  featuredSlug: string;
  patrolPoints?: { x: number; y: number }[];
  spawnClusters?: { x: number; y: number }[];
  rivers: RiverChannel[];
  walkableShallows?: WalkableShallowZone[];
  groundPatches: GroundPatchPlacement[];
  stamps?: BiomeStampPlacement[];
  roads: RoadSegment[];
  bridges: BridgePlacement[];
  trees: TreePlacement[];
  bushes: BushPlacement[];
  props: WorldPropPlacement[];
}

export interface WildMonsterEntity {
  uid: string;
  speciesSlug: string;
  level: number;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  isShiny: boolean;
  rarity: RarityTier;
  rarityBonusPct: number;
  statPower: {
    atk: number;
    def: number;
    vel: number;
    goldDrop: number;
    expGain: number;
  };
  ivs?: BaseStatsBlock;
  geneticsPct?: number;
  respawnAt: number;
  defeatedAt?: number;
  captureUntil?: number;
  captureAttempted?: boolean;
  hitFlashUntil: number;
  attackBobUntil: number;
  critImpactUntil?: number;
  attackedByPlayer?: boolean;
  statusEffect?: StatusAilment | null;
  statusUntil?: number;
  debuffUntil?: number;
}

export interface FloatingCombatText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  isCrit?: boolean;
  createdAt: number;
}

export interface CombatEffect {
  id: string;
  x: number;
  y: number;
  element: ElementType | 'HEAL' | 'CAPTURE' | 'RAINBOW';
  createdAt: number;
  duration: number;
  skillId?: string;
  skillName?: string;
  targeting?: 'Objetivo' | 'Área' | 'En sí';
  category?: 'Físico' | 'Especial' | 'Estado';
  sourceX?: number;
  sourceY?: number;
}

export interface BallThrowEffect {
  id: string;
  ball: BallKind;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  createdAt: number;
  durationMs: number;
  captured: boolean;
  mode?: 'capture' | 'deploy';
}

export interface WorldBossDamageEntry {
  trainerId: string;
  name: string;
  damage: number;
  hits?: number;
  isPlayer?: boolean;
  outfit?: TrainerOutfitId;
  gender?: CharacterGender;
  vipTier?: VipTierId | null;
  clanTag?: string;
}

export interface WorldBossRaiderEntity {
  id: string;
  name: string;
  level: number;
  x: number;
  y: number;
  gender: CharacterGender;
  outfit: TrainerOutfitId;
  companionSlug: string;
  companionShiny: boolean;
  damage: number;
  nextAttackAt: number;
}

export interface WorldBossEventState {
  cycleKey: string;
  bossSlug: string;
  bossName: string;
  bossLevel?: number;
  bossHp?: number;
  bossMaxHp?: number;
  status: 'idle' | 'pre5' | 'pre1' | 'active' | 'ended';
  scheduledStartAt: number;
  endedAt?: number;
  rotationIndex: number;
  includeNpcs?: boolean;
  raiderCount?: number;
  winnerSessionId?: string;
  winnerName?: string;
  winnerCaptured?: boolean;
  isAuthoritative?: boolean;
  leaderboard: WorldBossDamageEntry[];
}

export interface AutoCaptureFilterConfig {
  mode: 'all' | 'filter';
  rarities: RarityTier[];
  minIvPct: number;
}

export type ReviveKind = 'revive_50' | 'revive_100';
export type PotionKind = 'potion' | 'super_potion';
export type AutoPotionChoice = 'potion_40' | 'potion_80' | 'smart';

export interface HelperConfig {
  enabled: boolean;
  autoHunt: boolean;
  autoCapture: boolean;
  autoCaptureFilter?: AutoCaptureFilterConfig;
  autoCaptureNormal?: boolean;
  normalBall?: BallKind;
  normalFilter?: AutoCaptureFilterConfig;
  autoCaptureShiny?: boolean;
  shinyBall?: BallKind;
  shinyMinIvPct?: number;
  autoPotion: boolean;
  autoPotionChoice?: AutoPotionChoice;
  selectedBall: BallKind;
  downgradeBall: boolean;
  autoHealPct: number;
  autoStatusHeal?: boolean;
  autoRevive?: boolean;
  selectedRevive?: ReviveKind;
  downgradeRevive?: boolean;
}

export type EvoStoneId =
  | 'stone_fire'
  | 'stone_water'
  | 'stone_leaf'
  | 'stone_thunder'
  | 'stone_ice'
  | 'stone_moon'
  | 'stone_sun'
  | 'stone_dusk'
  | 'stone_metal'
  | 'stone_shiny';

export type HeldItemId =
  | 'item_leftovers'
  | 'item_choice_band'
  | 'item_life_orb'
  | 'item_rocky_helmet'
  | 'item_focus_sash'
  | 'item_expert_belt';

export type BerryId =
  | 'berry_sitrus'
  | 'berry_lum'
  | 'berry_oran'
  | 'berry_cheri';

export type TmRarity = 'NORMAL' | 'RARO' | 'ÉPICO' | 'LEGENDARIO';

export interface TmDef {
  id: string;
  code: string;
  name: string;
  element: ElementType;
  category: 'Físico' | 'Especial';
  targeting?: 'Objetivo' | 'Área';
  power: number;
  cooldown: number;
  rarity: TmRarity;
  cost: number;
  hoennExclusive?: boolean;
  description: string;
}

export interface InventoryState {
  balls: Record<BallKind, number>;
  potions: number;
  superPotions?: number;
  revives?: Record<ReviveKind, number>;
  statusHeals?: Record<StatusHealKind, number>;
  masterKeys: number;
  stones: Record<EvoStoneId, number>;
  heldItems: Record<HeldItemId, number>;
  berries: Record<BerryId, number>;
  tms: Record<string, number>;
  essences: Record<ElementType, number>;
  candies?: Record<ElementType, number>;
  boosts: Record<BoostItemId, number>;
  materials: {
    id: string;
    name: string;
    count: number;
    rarity: 'Común' | 'Raro' | 'Épico';
    description: string;
  }[];
}

export interface MailMessage {
  id: string;
  title: string;
  sender: string;
  body: string;
  timestamp: string;
  read: boolean;
  kind: 'system' | 'evolution' | 'reward' | 'league';
  relatedCreatureUid?: string;
  rewardClaimed?: boolean;
  reward?: {
    gold?: number;
    gems?: number;
    stone?: EvoStoneId;
    tmId?: string;
    balls?: Partial<Record<BallKind, number>>;
  };
}

export interface GuildDonorEntry {
  name: string;
  amount: number;
  at: string;
}

export interface GuildState {
  joinedGuildId: string | null;
  guildLevel: number;
  guildExp: number;
  contributionPoints: number;
  lastSupplyDay: number;
  donorHistory?: GuildDonorEntry[];
}

export type ClanEmblemId = 'dragon' | 'phoenix' | 'crystal' | 'shadow' | 'crown';
export type ClanPassiveKind = 'gold_hunt' | 'exp_boost' | 'capture_rate';

export interface ClanMember {
  id: string;
  uid?: string;
  name: string;
  level: number;
  role: 'Líder' | 'Oficial' | 'Miembro';
  aceSlug: string;
  contribution: number;
  joinedAt?: string;
  isPlayer?: boolean;
}

export interface ClanInviteRecord {
  id: string;
  targetUid?: string;
  trainerName: string;
  invitedBy: string;
  sentAt: string;
  status: 'pending' | 'accepted';
}

export interface ClanDef {
  id: string;
  name: string;
  tag: string;
  motto: string;
  description?: string;
  emblem: ClanEmblemId;
  passive: ClanPassiveKind;
  level: number;
  exp: number;
  maxMembers: number;
  leaderUid?: string;
  leaderName: string;
  subLeaderUid?: string;
  subLeaderName?: string;
  createdAt?: string;
  memberUids?: string[];
  members: ClanMember[];
  invitedUids?: string[];
  pendingInvites?: ClanInviteRecord[];
  treasuryGold: number;
  isCloudClan?: boolean;
}

export interface ClanWeeklyProgress {
  weekKey: string;
  wildDefeats: number;
  captures: number;
  bossOrLeagueWins: number;
  goldDonated: number;
  claimedChallengeIds: string[];
  weeklyChestClaimed: boolean;
}

export interface ClanState {
  activeClan: ClanDef | null;
  contributionPoints: number;
  lastChestDay: number;
  weekly?: ClanWeeklyProgress;
}

export interface ArenaState {
  elo: number;
  wins: number;
  losses: number;
  streak: number;
  defeatedLeaderIds: string[];
}

export interface ChatLinkedPokemon {
  uid: string;
  speciesSlug: string;
  nickname: string;
  level: number;
  rarity: RarityTier;
  rarityBonusPct: number;
  isShiny: boolean;
  hasRainbowGlow: boolean;
  caughtBall: BallKind;
  trait: TraitRank;
  role: CreatureRole;
  stars: number;
  geneticsPct: number;
  nature: string;
  ivs: BaseStatsBlock;
  stats: BaseStatsBlock;
  powerTotal: number;
  equippedTms: (string | null)[];
  equippedItems: (string | null)[];
  berry: string | null;
  essenceBonusPct?: number;
}

export interface ChatMessage {
  id: string;
  author: string;
  channel: 'Sistema' | 'Global' | 'Botín' | 'Clan';
  text: string;
  timestamp: string;
  vipTier?: VipTierId | null;
  clanTag?: string | null;
  clanId?: string | null;
  linkedPokemon?: ChatLinkedPokemon;
}

export type MarketCurrency = 'gold' | 'gems';
export type MarketSaleMode = 'instant' | 'auction';

export interface MarketBid {
  id: string;
  bidderUid?: string;
  bidderName: string;
  amount: number;
  createdAt: string;
  isPlayer?: boolean;
}

export type MarketCategory =
  | 'pokemon'
  | 'tm'
  | 'held'
  | 'stone'
  | 'berry'
  | 'essence'
  | 'candy'
  | 'ball'
  | 'potion';

export interface MarketListing {
  id: string;
  category: MarketCategory;
  currency: MarketCurrency;
  price: number;
  saleMode?: MarketSaleMode;
  bids?: MarketBid[];
  sellerUid?: string;
  sellerName: string;
  sellerAccount?: string;
  isPlayerSeller: boolean;
  createdAt: number;
  itemId?: string;
  itemLabel?: string;
  quantity?: number;
  pokemon?: CreatureInstance;
}

export interface MarketSoldRecord {
  id: string;
  label: string;
  currency: MarketCurrency;
  price: number;
  buyer: string;
  at: string;
  saleMode?: MarketSaleMode;
  bidCount?: number;
}

export interface FriendChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isMine: boolean;
}

export interface FriendEntry {
  id: string;
  threadId?: string;
  friendUid?: string;
  name: string;
  addedAt: string;
  status: 'En línea' | 'Cazando' | 'En Arena' | 'Desconectado';
  level: number;
  avatarGender: CharacterGender;
  aceSlug: string;
  lastMessageText?: string;
  lastMessageAtMs?: number;
  messages: FriendChatMessage[];
}

export interface RemotePlayerPresence {
  sessionId: string;
  accountKey?: string;
  name: string;
  level: number;
  gender: CharacterGender;
  outfit: TrainerOutfitId;
  aura: TrainerAuraId;
  vipTier: VipTierId | null;
  clanBadge: { name: string; tag: string; emblem: ClanEmblemId } | null;
  zoneId: string;
  x: number;
  y: number;
  facing: FacingDirection;
  isMoving: boolean;
  companionSlug: string | null;
  companionShiny: boolean;
  mountId?: MountId;
  mountColor?: CarColorId;
  speechText?: string;
  speechUntil?: number;
  updatedAt: number;
}

export interface DailyMissionCounters {
  dayKey: string;
  defeats: number;
  captures: number;
  arenaWins: number;
  healsUsed: number;
  tmsOrItemsUsed: number;
  claimedIds: string[];
}

export interface MissionsProgressState {
  daily: DailyMissionCounters;
  totalDefeats: number;
  totalCaptures: number;
  totalEvolutions: number;
  totalArenaWins: number;
  totalChestsOpened: number;
  totalWorldBossWins?: number;
  claimedStoryIds: string[];
  claimedAchievementIds: string[];
  claimedBadgeRewardIds: string[];
  claimedCollectionIds?: string[];
}

export interface CollectionBonuses {
  kantoCount: number;
  kantoTotal: number;
  johtoCount: number;
  johtoTotal: number;
  hoennCount: number;
  hoennTotal: number;
  shinyCount: number;
  expBonusPct: number;
  goldBonusPct: number;
  damageBonusPct: number;
  shinyRateBonusPct: number;
  unlockedMilestones: {
    id: string;
    title: string;
    bonusLabel: string;
    iconKind: 'kanto' | 'johto' | 'hoenn' | 'shiny';
  }[];
}

export type ProfessionId = 'stylist' | 'inventor' | 'scientist';
export type ProfessionRewardKind = 'outfit' | 'aura' | 'banner' | 'held' | 'ball';
export type ProfessionMaterialId =
  | 'mat_tela_seda'
  | 'mat_tinte_espectral'
  | 'mat_hilo_oro'
  | 'mat_nucleo_energia'
  | 'mat_chatarra_acero'
  | 'mat_cristal_forja';

export interface ProfessionMaterialDef {
  id: ProfessionMaterialId;
  name: string;
  rarity: 'Común' | 'Raro' | 'Épico';
  dropHint: string;
  accentClass: string;
  description: string;
}

export interface ProfessionRequirementItem {
  kind: 'material' | 'essence' | 'stone';
  id: string;
  label: string;
  count: number;
}

export interface ProfessionMissionDef {
  id: string;
  profession: ProfessionId;
  category: ProfessionRewardKind;
  title: string;
  subtitle: string;
  rewardId: string;
  rewardCount?: number;
  repeatable?: boolean;
  minDefeats?: number;
  requirements: ProfessionRequirementItem[];
}

export interface ProfessionCraftJob {
  missionId: string;
  profession: ProfessionId;
  category: ProfessionRewardKind;
  rewardId: string;
  title: string;
  startedAt: number;
  completesAt: number;
}


