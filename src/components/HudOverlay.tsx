import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  MessageSquare,
  Package,
  RotateCcw,
  Send,
  Shield,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  ActiveBoostState,
  BerryId,
  BoostKind,
  CharacterGender,
  ChatLinkedPokemon,
  ChatMessage,
  ClanDef,
  CreatureInstance,
  DockMenuGroup,
  EvoStoneId,
  HeldItemId,
  HeroBannerId,
  HelperConfig,
  HuntSessionDropEntry,
  HuntSessionStats,
  HuntZoneDef,
  InventoryState,
  LanguageCode,
  ModalId,
  ProfessionCraftJob,
  ProfessionId,
  ProfessionMaterialId,
  SantaCandyKind,
  StatusHealKind,
  TrainerOutfitId,
  VipTierId,
  WildBannerEvent,
  WildMonsterEntity,
  WorldBossEventState,
} from '../data/gameTypes';
import {
  BALL_CONFIG,
  BALL_ORDER,
  ELEMENT_COLORS,
  getCreatureCombatSkills,
  getPokemonAnimUrl,
  POKEMON_BY_SLUG,
  RARITY_CONFIG,
} from '../data/worldData';
import {
  buildOrganicBlobPoints,
  buildRiverPolygonPoints,
} from '../data/worldCollision';
import {
  BERRIES_CATALOG,
  getDailyWorldWeather,
  HELD_ITEMS_CATALOG,
  PROFESSION_META,
  PROFESSION_MIN_TRAINER_LEVEL,
  SeasonMeta,
  STATUS_HEAL_CATALOG,
  TM_BY_ID,
  WeatherMeta,
} from '../data/itemsCatalog';
import { localizeElement, localizeRarity, tr } from '../data/i18n';
import { LoadedGameAssets, resolveSkillIconUrl } from '../engine/spriteLoader';
import { PinkGemIcon } from './PinkGemIcon';
import { VipBadge } from './VipBadge';

function resolveHuntDropIcon(entry: HuntSessionDropEntry, assets: LoadedGameAssets): string {
  if (entry.kind === 'ball') {
    const ballKey = entry.id as keyof typeof assets.itemUrls;
    return assets.itemUrls[ballKey] ?? assets.itemUrls.poke;
  }
  if (entry.kind === 'potion') {
    return entry.id === 'super_potion' ? assets.itemUrls.super_potion : assets.itemUrls.potion;
  }
  if (entry.kind === 'stone') {
    return assets.stoneUrls[entry.id as EvoStoneId] ?? assets.dockIconUrls.bag;
  }
  if (entry.kind === 'essence') {
    return (entry.element && assets.essenceUrls?.[entry.element]) || assets.dockIconUrls.bag;
  }
  if (entry.kind === 'candy') {
    return (entry.element && assets.candyUrls?.[entry.element]) || assets.dockIconUrls.bag;
  }
  if (entry.kind === 'santa_candy') {
    return (
      assets.santaCandyUrls?.[entry.id as SantaCandyKind] ??
      assets.propUrls.santa_claus ??
      assets.dockIconUrls.bag
    );
  }
  if (entry.kind === 'berry') {
    return assets.berryUrls?.[entry.id as BerryId] || assets.dockIconUrls.bag;
  }
  if (entry.kind === 'tm') {
    const tm = TM_BY_ID[entry.id];
    return resolveSkillIconUrl(assets, entry.id, tm?.element ?? entry.element ?? 'NORMAL');
  }
  if (entry.kind === 'key') {
    return assets.masterKeyUrl;
  }
  if (entry.kind === 'material') {
    if (assets.materialUrls?.[entry.id as ProfessionMaterialId]) {
      return assets.materialUrls[entry.id as ProfessionMaterialId];
    }
    if (entry.id === 'mat_chatarra_acero') {
      return assets.stoneUrls.stone_metal ?? assets.dockIconUrls.bag;
    }
    if (entry.id === 'mat_nucleo_energia') {
      return assets.essenceUrls?.ELÉCTRICO ?? assets.dockIconUrls.bag;
    }
    if (entry.id === 'mat_tinte_espectral') {
      return assets.essenceUrls?.FANTASMA ?? assets.dockIconUrls.bag;
    }
    if (entry.id === 'mat_hilo_oro') {
      return assets.goldCoinUrl;
    }
    if (entry.id === 'mat_cristal_forja') {
      return assets.stoneUrls.stone_shiny ?? assets.dockIconUrls.bag;
    }
    return assets.essenceUrls?.PLANTA ?? assets.dockIconUrls.bag;
  }
  return assets.dockIconUrls.bag;
}

const CHAT_EMOJI_ICONS = [
  '🔥', '💧', '⚡', '🌿', '❄️', '⭐',
  '💎', '👑', '🏆', '🛡️', '⚔️', '❤️',
  '✨', '😎', '😄', '🎉', '🤝', '👀',
  '🎯', '🟣', '🔴', '🔵', '🐉', '👻',
];

interface HudOverlayProps {
  assets: LoadedGameAssets;
  zone: HuntZoneDef;
  playerName: string;
  playerLevel: number;
  heroGender: CharacterGender;
  heroOutfit: TrainerOutfitId;
  activeBoosts: ActiveBoostState;
  playerHp: number;
  playerMaxHp: number;
  playerExpPct: number;
  gold: number;
  gems: number;
  team: CreatureInstance[];
  activeCreature: CreatureInstance | null;
  wildMonsters: WildMonsterEntity[];
  heroPosRef: React.MutableRefObject<{ x: number; y: number }>;
  helper: HelperConfig;
  onUpdateHelper: (next: HelperConfig) => void;
  inventory: InventoryState;
  skillCooldowns: number[];
  chatMessages: ChatMessage[];
  activeDockMenu: DockMenuGroup;
  onToggleDockMenu: (group: DockMenuGroup) => void;
  onOpenModal: (modal: ModalId, extra?: string) => void;
  onSelectActiveCreature: (uid: string) => void;
  onCastSkill: (slotIdx: number) => void;
  onUsePotion: () => void;
  onUseSuperPotion?: () => void;
  onUseStatusHeal?: (kind: StatusHealKind, targetUid?: string) => void;
  onThrowBall: () => void;
  onHealTeam: () => void;
  onTeleportZone: (zoneId: string) => void;
  onCenterCamera?: () => void;
  zoom: number;
  onZoomChange: (z: number) => void;
  onSendChat: (text: string, channel: 'Global' | 'Clan') => void;
  unreadMailCount: number;
  canClaimCalendar?: boolean;
  claimablePassCount?: number;
  canClaimVipDaily?: boolean;
  canVoteTopIdle?: boolean;
  wildBanners?: WildBannerEvent[];
  seasonWeather?: { season: SeasonMeta; weather: WeatherMeta };
  lang?: LanguageCode;
  clan?: ClanDef | null;
  vipTier?: VipTierId | null;
  vipActive?: boolean;
  friendsCount?: number;
  onlinePlayersCount?: number;
  missionsSummary?: {
    activeTitle: string;
    activeOrder: number;
    progress: number;
    target: number;
    claimableCount: number;
  };
  huntSessionStats?: HuntSessionStats | null;
  onResetHuntStats?: () => void;
  heroBanner?: HeroBannerId;
  activeProfession?: ProfessionId | null;
  professionCraftJob?: ProfessionCraftJob | null;
  worldBossState?: WorldBossEventState;
  onOpenWiki?: () => void;
  onOpenWorldBoss?: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  assets,
  zone,
  playerName,
  playerLevel,
  heroGender,
  heroOutfit,
  activeBoosts,
  playerHp,
  playerMaxHp,
  playerExpPct,
  gold,
  gems,
  team,
  activeCreature,
  wildMonsters,
  heroPosRef,
  helper,
  onUpdateHelper,
  inventory,
  skillCooldowns,
  chatMessages,
  activeDockMenu,
  onToggleDockMenu,
  onOpenModal,
  onSelectActiveCreature,
  onCastSkill,
  onUsePotion,
  onUseSuperPotion,
  onUseStatusHeal,
  onThrowBall,
  onHealTeam,
  onTeleportZone,
  zoom,
  onZoomChange,
  onSendChat,
  unreadMailCount,
  canClaimCalendar = false,
  claimablePassCount = 0,
  canClaimVipDaily = false,
  canVoteTopIdle = false,
  wildBanners = [],
  seasonWeather,
  lang = 'es',
  clan = null,
  vipTier = null,
  vipActive = false,
  friendsCount = 0,
  onlinePlayersCount = 1,
  missionsSummary,
  huntSessionStats,
  onResetHuntStats,
  heroBanner = 'default',
  activeProfession = null,
  professionCraftJob = null,
  worldBossState,
  onOpenWiki,
  onOpenWorldBoss,
}) => {
  const [teamCollapsed, setTeamCollapsed] = useState(false);
  const [huntInfoOpen, setHuntInfoOpen] = useState(true);
  const [huntInfoTransparent, setHuntInfoTransparent] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatVisible, setChatVisible] = useState(true);
  const [chatTransparent, setChatTransparent] = useState(false);
  const [chatChannelFilter, setChatChannelFilter] = useState<'Global' | 'Sistema' | 'Botín' | 'Clan'>('Global');
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [subFriendsIconError, setSubFriendsIconError] = useState(false);
  const [inspectedLinkedPokemon, setInspectedLinkedPokemon] = useState<ChatLinkedPokemon | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [weatherBubbleOpen, setWeatherBubbleOpen] = useState<'season' | 'weather' | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const activeWorldEnv = useMemo(
    () => seasonWeather ?? getDailyWorldWeather(nowMs),
    [seasonWeather, nowMs]
  );

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chatMessages.length, chatChannelFilter, chatVisible]);

  const activeSp = activeCreature ? POKEMON_BY_SLUG[activeCreature.speciesSlug] : null;
  const activeSkills =
    activeCreature && activeSp ? getCreatureCombatSkills(activeCreature, activeSp) : [];
  const totalBalls =
    inventory.balls.poke +
    inventory.balls.great +
    inventory.balls.ultra +
    inventory.balls.premier +
    inventory.balls.master;
  const selectedBallCount = inventory.balls[helper.selectedBall];
  const selectedBallInfo = BALL_CONFIG[helper.selectedBall];

  useEffect(() => {
    const hasActiveBoost = (Object.values(activeBoosts) as (ActiveBoostState[BoostKind])[]).some(
      (b) => b && b.expiresAt > Date.now()
    );
    const trackingHunt = Boolean(huntSessionStats && !zone.isSafeHub);
    const trackingWorldBoss = Boolean(worldBossState && worldBossState.status !== 'idle');
    const trackingCraft = Boolean(professionCraftJob);
    if (!hasActiveBoost && !trackingHunt && !trackingWorldBoss && !trackingCraft) return;
    setNowMs(Date.now());
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [activeBoosts, huntSessionStats, zone.isSafeHub, worldBossState, professionCraftJob]);

  useEffect(() => {
    let raf = 0;
    const renderMinimap = () => {
      const cvs = minimapRef.current;
      if (cvs) {
        const ctx = cvs.getContext('2d')!;
        const size = 156;
        const now = performance.now();
        ctx.clearRect(0, 0, size, size);

        // Base terrain fill + subtle topographical accent bands
        ctx.fillStyle = zone.groundColor;
        ctx.fillRect(0, 0, size, size);

        const sx = size / zone.worldWidth;
        const sy = size / zone.worldHeight;

        // Subtle terrain ground patches
        for (const gp of zone.groundPatches ?? []) {
          ctx.fillStyle =
            gp.kind === 'dirt' ? 'rgba(180, 130, 82, 0.24)' : 'rgba(255, 255, 255, 0.06)';
          const r = Math.max(4, (gp.scale ?? 1.5) * 4.5);
          ctx.beginPath();
          ctx.ellipse(gp.x * sx, gp.y * sy, r * 1.25, r * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle biome stamps (lava pools, ice sheets, shallows, rock formations)
        for (const st of zone.stamps ?? []) {
          const stx = st.x * sx;
          const sty = st.y * sy;
          const sr = Math.max(3, (st.scale ?? 1) * 4.2);
          if (st.kind === 'lava_pool') {
            ctx.fillStyle = 'rgba(249, 115, 22, 0.52)';
          } else if (st.kind === 'ice_sheet' || st.kind === 'glacier_ridge' || st.kind === 'ice_crystals') {
            ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
          } else if (st.kind === 'lily_shallows' || st.kind === 'coral_pool') {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.36)';
          } else if (st.kind === 'tall_thicket') {
            ctx.fillStyle = 'rgba(22, 101, 52, 0.4)';
          } else {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
          }
          ctx.beginPath();
          ctx.arc(stx, sty, sr, 0, Math.PI * 2);
          ctx.fill();
        }

        // Organic walkable shallow zones
        for (const sh of zone.walkableShallows ?? []) {
          ctx.fillStyle =
            sh.kind === 'ice'
              ? 'rgba(186, 230, 253, 0.34)'
              : sh.kind === 'thicket'
                ? 'rgba(21, 128, 61, 0.30)'
                : 'rgba(56, 189, 248, 0.30)';
          if (sh.shape === 'rect') {
            ctx.fillRect(sh.x * sx, sh.y * sy, Math.max(3, sh.w * sx), Math.max(3, sh.h * sy));
          } else {
            const seed = (sh.x * 0.013 + sh.y * 0.019) % (Math.PI * 2);
            const pts = buildOrganicBlobPoints(
              sh.x + sh.w * 0.5,
              sh.y + sh.h * 0.5,
              sh.w * 0.5,
              sh.h * 0.5,
              seed,
              20
            );
            ctx.beginPath();
            pts.forEach((p, idx) => {
              if (idx === 0) ctx.moveTo(p.x * sx, p.y * sy);
              else ctx.lineTo(p.x * sx, p.y * sy);
            });
            ctx.closePath();
            ctx.fill();
          }
        }

        // Curved rivers & magma channels with organic shore outline
        for (const rv of zone.rivers) {
          const poly = buildRiverPolygonPoints(rv, 0, 28);
          if (poly.length >= 3) {
            ctx.beginPath();
            poly.forEach((p, idx) => {
              if (idx === 0) ctx.moveTo(p.x * sx, p.y * sy);
              else ctx.lineTo(p.x * sx, p.y * sy);
            });
            ctx.closePath();
            ctx.strokeStyle = 'rgba(8, 15, 30, 0.40)';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.fillStyle = rv.kind === 'lava' ? '#ea580c' : rv.kind === 'ice' ? '#7dd3fc' : zone.waterColor;
            ctx.fill();
          }
        }

        // Subtle soft depth vignette around map borders (no repetitive grid lines)
        const miniVignette = ctx.createRadialGradient(
          size * 0.5,
          size * 0.5,
          size * 0.25,
          size * 0.5,
          size * 0.5,
          size * 0.72
        );
        miniVignette.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
        miniVignette.addColorStop(1, 'rgba(2, 6, 23, 0.26)');
        ctx.fillStyle = miniVignette;
        ctx.fillRect(0, 0, size, size);

        // Interconnected winding trails & soft clearings (zero boxy rectangle loops)
        for (const rd of zone.roads) {
          if (rd.kind === 'trail' && rd.points && rd.points.length >= 2) {
            const pts = rd.points;
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(pts[0].x * sx, pts[0].y * sy);
            for (let i = 1; i < pts.length; i++) {
              ctx.lineTo(pts[i].x * sx, pts[i].y * sy);
            }
            ctx.strokeStyle = 'rgba(68, 64, 60, 0.58)';
            ctx.lineWidth = 4.4;
            ctx.stroke();
            ctx.strokeStyle = '#d6d3d1';
            ctx.lineWidth = 2.4;
            ctx.stroke();
            ctx.restore();
          } else if (rd.kind === 'hstrip') {
            ctx.fillStyle = 'rgba(68, 64, 60, 0.55)';
            const len = (rd.x2 ?? rd.x + 300) - rd.x;
            ctx.fillRect(rd.x * sx, rd.y * sy - 2.4, Math.max(5, len * sx), 4.8);
            ctx.fillStyle = '#d6d3d1';
            ctx.fillRect(rd.x * sx, rd.y * sy - 1.3, Math.max(5, len * sx), 2.6);
          } else if (rd.kind === 'vstrip') {
            ctx.fillStyle = 'rgba(68, 64, 60, 0.55)';
            const len = (rd.y2 ?? rd.y + 300) - rd.y;
            ctx.fillRect(rd.x * sx - 2.4, rd.y * sy, 4.8, Math.max(5, len * sy));
            ctx.fillStyle = '#d6d3d1';
            ctx.fillRect(rd.x * sx - 1.3, rd.y * sy, 2.6, Math.max(5, len * sy));
          } else {
            const rad = rd.kind === 'square' || rd.kind === 'plaza' ? 4.4 : 3.2;
            ctx.fillStyle = 'rgba(68, 64, 60, 0.55)';
            ctx.beginPath();
            ctx.arc(rd.x * sx, rd.y * sy, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#d6d3d1';
            ctx.beginPath();
            ctx.arc(rd.x * sx, rd.y * sy, Math.max(1.8, rad - 1.1), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Bridges with dark edge & warm wood/stone span
        for (const br of zone.bridges) {
          const bx = br.x * sx;
          const by = br.y * sy;
          const isH = br.kind.endsWith('_h');
          const bw = isH ? 8 : 5;
          const bh = isH ? 5 : 8;
          ctx.fillStyle = '#451a03';
          ctx.fillRect(bx - bw / 2 - 0.6, by - bh / 2 - 0.6, bw + 1.2, bh + 1.2);
          ctx.fillStyle = br.kind.startsWith('stone') || br.kind === 'grand_h' ? '#cbd5e1' : '#f59e0b';
          ctx.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
        }

        // Subtle tree & bush canopy dots so paths/clearings stand out
        for (const tr of zone.trees ?? []) {
          const tx = tr.x * sx;
          const ty = tr.y * sy;
          ctx.fillStyle =
            zone.biome === 'ice' || zone.biome === 'arctic'
              ? 'rgba(224, 242, 254, 0.38)'
              : zone.biome === 'volcanic'
                ? 'rgba(41, 37, 36, 0.48)'
                : 'rgba(12, 58, 28, 0.42)';
          ctx.beginPath();
          ctx.arc(tx, ty, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        for (const bs of zone.bushes ?? []) {
          ctx.fillStyle = 'rgba(20, 83, 45, 0.34)';
          ctx.beginPath();
          ctx.arc(bs.x * sx, bs.y * sy, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }

        // Town & Zone Props (Sanctuary cross, Shop stall, Well, Campfire, Chest, NPCs)
        for (const pr of zone.props) {
          const px = pr.x * sx;
          const py = pr.y * sy;
          if (pr.kind === 'sanctuary') {
            ctx.fillStyle = 'rgba(52, 211, 153, 0.28)';
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#10b981';
            ctx.strokeStyle = '#ecfdf5';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(px, py, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(px - 2.4, py - 0.8, 4.8, 1.6);
            ctx.fillRect(px - 0.8, py - 2.4, 1.6, 4.8);
          } else if (pr.kind === 'stall') {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(px - 3.6, py - 3.6, 7.2, 7.2);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(px - 2.6, py - 2.6, 5.2, 5.2);
          } else if (
            pr.kind === 'healer_npc' ||
            pr.kind === 'shop_npc' ||
            pr.kind === 'professions_npc'
          ) {
            ctx.fillStyle =
              pr.kind === 'healer_npc'
                ? '#f472b6'
                : pr.kind === 'professions_npc'
                  ? '#34d399'
                  : '#facc15';
            ctx.beginPath();
            ctx.arc(px, py, 2.3, 0, Math.PI * 2);
            ctx.fill();
          } else if (
            pr.kind === 'well' ||
            pr.kind === 'campfire' ||
            pr.kind === 'chest'
          ) {
            ctx.fillStyle =
              pr.kind === 'well'
                ? '#38bdf8'
                : pr.kind === 'campfire'
                  ? '#fb923c'
                  : '#fde047';
            ctx.fillRect(px - 1.6, py - 1.6, 3.2, 3.2);
          }
        }

        // Wild Pokémon radar dots (Shiny pulses gold-cyan, Epic/Leg highlight softly)
        for (const m of wildMonsters) {
          if (m.respawnAt > 0 || m.hp <= 0) continue;
          const mx = m.x * sx;
          const my = m.y * sy;
          if (m.isShiny) {
            const pulse = 3.2 + Math.sin(now * 0.008) * 1.1;
            ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
            ctx.beginPath();
            ctx.arc(mx, my, pulse + 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(mx, my, 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (m.rarity === 'LEGENDARIO' || m.rarity === 'ÉPICO') {
            ctx.fillStyle = m.rarity === 'LEGENDARIO' ? '#fbbf24' : '#c084fc';
            ctx.fillRect(mx - 2, my - 2, 4, 4);
          } else {
            ctx.fillStyle = '#f87171';
            ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
          }
        }

        // Player beacon + subtle radar scan ring
        const hx = heroPosRef.current.x * sx;
        const hy = heroPosRef.current.y * sy;
        const heroAccent = heroGender === 'female' ? '#f472b6' : '#38bdf8';
        ctx.strokeStyle =
          heroGender === 'female' ? 'rgba(244, 114, 182, 0.34)' : 'rgba(56, 189, 248, 0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(hx, hy, 8.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = heroAccent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(hx, hy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Subtle edge vignette so map sits smoothly inside circular bezel
        const vig = ctx.createRadialGradient(
          size / 2,
          size / 2,
          size * 0.34,
          size / 2,
          size / 2,
          size * 0.51
        );
        vig.addColorStop(0, 'rgba(2, 6, 23, 0)');
        vig.addColorStop(1, 'rgba(2, 6, 23, 0.42)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, size, size);
      }
      raf = requestAnimationFrame(renderMinimap);
    };
    raf = requestAnimationFrame(renderMinimap);
    return () => cancelAnimationFrame(raf);
  }, [zone, wildMonsters, heroPosRef, heroGender]);

  const aliveWildCount = wildMonsters.filter((m) => m.hp > 0 && m.respawnAt === 0).length;

  const orderedTeam = useMemo(() => {
    if (!activeCreature) return team;
    return [...team].sort((a, b) =>
      a.uid === activeCreature.uid ? -1 : b.uid === activeCreature.uid ? 1 : 0
    );
  }, [team, activeCreature]);

  const formatGold = (val: number) =>
    val.toLocaleString('es-ES', { minimumFractionDigits: 0 });

  const cycleBall = () => {
    const idx = BALL_ORDER.indexOf(helper.selectedBall);
    const next = BALL_ORDER[(idx + 1) % BALL_ORDER.length];
    onUpdateHelper({ ...helper, selectedBall: next });
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3">
      {/* 5-Minute Pre-Event Legendary World Boss Floating Announcement */}
      {worldBossState?.status === 'pre5' &&
        Math.max(0, worldBossState.scheduledStartAt - nowMs) > 60_000 &&
        Math.max(0, worldBossState.scheduledStartAt - nowMs) >= 264_000 && (
          <div className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-40 max-w-[94vw]">
            <div className="px-6 py-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-[#2c0d0d]/95 via-[#1a0b2e]/95 to-[#2c0d0d]/95 backdrop-blur-md shadow-[0_0_38px_rgba(251,191,36,0.65)] flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-slate-950/90 border-2 border-amber-400/80 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={getPokemonAnimUrl(worldBossState.bossSlug, true)}
                  alt={worldBossState.bossName}
                  className="w-14 h-14 object-contain pixelated animate-bounce"
                />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-yellow-300 shrink-0" />
                  <span>¡EVENTO MUNDIAL SHINY LEGENDARIO!</span>
                </div>
                <div className="text-base sm:text-lg font-display font-extrabold text-white leading-tight">
                  {worldBossState.bossName} Shiny aparecerá en 5 minutos
                </div>
                <div className="text-xs text-cyan-200 font-semibold mt-0.5">
                  Prepárate: faltando 1 minuto aparecerá el portal del evento debajo de Info. De Hunt.
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Legendary / Shiny Spawn & Defeat Floating Banners */}
      {wildBanners.length > 0 && (
        <div className="pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[94vw]">
          {wildBanners.slice(-2).map((b) => (
            <div
              key={b.id}
              className={`px-5 py-2.5 rounded-2xl border-2 backdrop-blur-md shadow-[0_12px_34px_rgba(0,0,0,0.75)] flex items-center gap-3.5 animate-bounce-once ${
                b.kind === 'spawn'
                  ? 'bg-gradient-to-r from-amber-950/95 via-yellow-900/90 to-amber-950/95 border-amber-300 text-amber-100 shadow-[0_0_28px_rgba(251,191,36,0.45)]'
                  : 'bg-gradient-to-r from-slate-950/95 via-emerald-950/90 to-slate-950/95 border-emerald-400/80 text-emerald-100'
              }`}
            >
              <img
                src={getPokemonAnimUrl(b.slug, b.isShiny)}
                alt={b.name}
                className="w-12 h-12 object-contain pixelated shrink-0 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {b.kind === 'spawn'
                      ? tr(lang, 'APARICIÓN LEGENDARIA', 'APARIÇÃO LENDÁRIA')
                      : tr(lang, 'ENCUENTRO COMPLETADO', 'ENCONTRO CONCLUÍDO')}
                  </span>
                </div>
                <div className="text-sm sm:text-base font-display font-extrabold text-white leading-snug max-w-[560px]">
                  {b.message}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          {/* Player Profile Card + Animated HUD Banner */}
          <div className="flex items-start gap-2.5">
            <div className="pointer-events-auto relative overflow-hidden hud-panel rounded-2xl px-3.5 py-2.5 flex items-center gap-3 min-w-[295px]">
              {heroBanner !== 'default' && assets.hudBannerUrls?.[heroBanner] && (
                <>
                  <div
                    className={`pointer-events-none absolute inset-0 bg-cover bg-center ${
                      heroBanner === 'blizzard' || heroBanner === 'dark_storm'
                        ? 'animate-hud-banner-flash'
                        : heroBanner === 'meteor_shower'
                          ? 'animate-hud-banner-meteor'
                          : 'animate-hud-banner-drift'
                    }`}
                    style={{ backgroundImage: `url(${assets.hudBannerUrls[heroBanner]})` }}
                  />
                  {heroBanner === 'meteor_shower' && (
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                      <span
                        className="animate-meteor-streak absolute top-1 left-1/3 w-12 h-[2px] rounded-full bg-gradient-to-r from-amber-200 via-orange-400 to-transparent shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                      />
                      <span
                        className="animate-meteor-streak absolute top-2 left-2/3 w-14 h-[2px] rounded-full bg-gradient-to-r from-cyan-200 via-sky-400 to-transparent shadow-[0_0_8px_rgba(56,189,248,0.9)]"
                        style={{ animationDelay: '0.95s', animationDuration: '2.3s' }}
                      />
                      <span
                        className="animate-meteor-streak absolute top-4 left-1/2 w-10 h-[2px] rounded-full bg-gradient-to-r from-rose-200 via-rose-400 to-transparent shadow-[0_0_8px_rgba(251,113,133,0.85)]"
                        style={{ animationDelay: '1.75s', animationDuration: '2.6s' }}
                      />
                    </div>
                  )}
                  {heroBanner === 'christmas_eve' && (
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                      <span className="animate-pulse absolute top-1.5 left-1/4 w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_#fde047]" />
                      <span
                        className="animate-pulse absolute top-4 left-2/3 w-1.5 h-1.5 rounded-full bg-emerald-200 shadow-[0_0_8px_#34d399]"
                        style={{ animationDelay: '0.6s' }}
                      />
                      <span
                        className="animate-pulse absolute bottom-2 left-1/2 w-1 h-1 rounded-full bg-white shadow-[0_0_6px_#ffffff]"
                        style={{ animationDelay: '1.15s' }}
                      />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-[#040e1f]/68" />
                </>
              )}
              <div className="relative z-10 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenModal('wardrobe')}
                  title={
                    vipActive
                      ? 'Abrir Tienda VIP, Atuendos y Equipamiento'
                      : 'Tienda VIP (Requiere activar VIP)'
                  }
                  className={`w-13 h-13 rounded-full bg-gradient-to-b from-sky-900 to-slate-950 border-2 ${
                    heroGender === 'female' ? 'border-pink-400' : 'border-cyan-400'
                  } flex items-center justify-center overflow-hidden shadow-inner cursor-pointer hover:brightness-110 transition-all`}
                >
                  <img
                    src={
                      assets.heroOutfitPortraits?.[heroOutfit]?.[heroGender] ??
                      assets.heroPortraitUrls[heroGender]
                    }
                    alt={playerName}
                    className="w-11 h-11 object-contain pixelated"
                  />
                </button>
                {!vipActive && (
                  <span
                    title="Requiere Membresía VIP"
                    className="pointer-events-none absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-slate-950 border border-pink-400/80 flex items-center justify-center shadow"
                  >
                    <Lock className="w-2.5 h-2.5 text-pink-300" />
                  </span>
                )}
                <span className="font-mono-num absolute -bottom-1 left-1/2 -translate-x-1/2 bg-slate-950 border border-cyan-400 text-cyan-200 text-[10px] font-bold px-1.5 py-0 rounded-full pointer-events-none">
                  {playerLevel}
                </span>
              </div>

              <div className="relative z-10 flex-1 min-w-0">
                {clan && (
                  <button
                    type="button"
                    onClick={() => onOpenModal('clan')}
                    title={`Clan ${clan.name} [${clan.tag}]`}
                    className="mb-0.5 inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-slate-950/85 border border-amber-400/55 hover:border-amber-300 cursor-pointer max-w-full"
                  >
                    <img
                      src={assets.clanEmblemUrls[clan.emblem]}
                      alt={clan.name}
                      className="w-3.5 h-3.5 object-contain shrink-0"
                    />
                    <span className="text-[10px] font-extrabold text-amber-200 truncate">
                      {clan.name}
                    </span>
                  </button>
                )}
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <button
                    type="button"
                    onClick={() => onOpenModal('trainer')}
                    title="Ver Información Completa del Entrenador"
                    className="font-display font-bold text-sm text-white hover:text-amber-300 tracking-wide truncate text-left flex items-center gap-1.5 cursor-pointer transition-colors min-w-0"
                  >
                    {vipTier && <VipBadge tier={vipTier} assets={assets} compact />}
                    <span className="truncate">{playerName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModal('trainer')}
                    className="text-[9px] px-1.5 py-0 rounded border border-cyan-400/50 bg-cyan-950/70 hover:border-cyan-300 text-cyan-200 font-bold shrink-0 cursor-pointer"
                  >
                    Perfil
                  </button>
                </div>

                <div className="flex items-center gap-2 text-[10px] mb-1">
                  <span className="text-emerald-400 font-bold w-6">PS</span>
                  <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-700/70">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-200"
                      style={{ width: `${Math.round((playerHp / playerMaxHp) * 100)}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-slate-200 w-16 text-right">
                    {playerHp}/{playerMaxHp}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[10px] mb-1.5">
                  <span className="text-violet-400 font-bold w-6">EXP</span>
                  <div className="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-700/70">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-200"
                      style={{ width: `${playerExpPct}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-slate-300 w-16 text-right">
                    {playerExpPct}%
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono-num">
                  <div className="flex items-center gap-1 text-amber-300" title="Oro disponible">
                    <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
                    <span className="font-bold">{formatGold(gold)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-pink-300" title="Diamantes Rosas / Gemas">
                    <PinkGemIcon className="w-4 h-4" />
                    <span className="font-bold">{gems}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Always-Visible Auto-Hunt & Helper Controls (matching HUD panel theme) */}
          <div className="pointer-events-auto hud-panel-amber rounded-xl px-2.5 py-2 w-[295px] flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() =>
                  onUpdateHelper({
                    ...helper,
                    enabled: !(helper.enabled && helper.autoHunt),
                    autoHunt: !(helper.enabled && helper.autoHunt),
                  })
                }
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-all ${
                  helper.enabled && helper.autoHunt
                    ? 'bg-emerald-600/90 border-emerald-300 text-white shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                    : 'bg-slate-900/90 border-slate-600 text-slate-300 hover:border-cyan-400'
                }`}
                title="Activar / Pausar Auto-Hunt (camina, combate y caza automáticamente)"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>AUTO-HUNT: {helper.enabled && helper.autoHunt ? 'ON' : 'OFF'}</span>
              </button>

              <div className="flex items-center gap-1">
                {(() => {
                  const normalOn = vipActive && Boolean(helper.autoCaptureNormal);
                  const shinyOn = vipActive && Boolean(helper.autoCaptureShiny);
                  const legacyOn =
                    vipActive &&
                    !helper.autoCaptureNormal &&
                    !helper.autoCaptureShiny &&
                    Boolean(helper.autoCapture);
                  const anyCapActive = normalOn || shinyOn || legacyOn;
                  const capLabel = !vipActive
                    ? 'Auto-Cap VIP'
                    : normalOn && shinyOn
                      ? 'Auto-Cap N+S'
                      : shinyOn
                        ? 'Auto-Cap Shiny'
                        : normalOn || legacyOn
                          ? 'Auto-Cap Norm.'
                          : 'Auto-Cap OFF';
                  const toggleCap = () => {
                    if (!vipActive) {
                      onOpenModal('vip');
                      return;
                    }
                    if (anyCapActive) {
                      onUpdateHelper({
                        ...helper,
                        autoCaptureNormal: false,
                        autoCaptureShiny: false,
                        autoCapture: false,
                      });
                    } else {
                      onUpdateHelper({
                        ...helper,
                        autoCaptureNormal: true,
                        autoCapture: true,
                      });
                    }
                  };
                  return (
                    <button
                      onClick={toggleCap}
                      className={`px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors inline-flex items-center gap-1 ${
                        !vipActive
                          ? 'bg-slate-900/90 border-pink-400/50 text-pink-300 hover:border-pink-300'
                          : shinyOn && !normalOn
                            ? 'bg-amber-500/90 border-amber-300 text-slate-950'
                            : anyCapActive
                              ? 'bg-cyan-600/90 border-cyan-300 text-white'
                              : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                      title={
                        vipActive
                          ? `Auto-Captura (${shinyOn && !normalOn ? `Solo Shiny ≥${helper.shinyMinIvPct ?? 0}% IV` : normalOn && shinyOn ? 'Normal + Shiny' : normalOn ? 'Solo Normal' : 'Apagado'})`
                          : 'Auto-Captura Normal y Shiny exclusiva para entrenadores VIP (clic para activar VIP)'
                      }
                    >
                      {!vipActive && <Lock className="w-2.5 h-2.5 shrink-0" />}
                      <span>{capLabel}</span>
                    </button>
                  );
                })()}
                <button
                  onClick={() => onOpenModal('helper')}
                  className="px-2 py-1 rounded-lg bg-slate-900/90 border border-amber-400/60 hover:border-amber-300 text-amber-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  title="Abrir Configuración Completa de Auto-Hunt / Helper"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Config</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-[10px] pt-0.5 border-t border-amber-500/20">
              <button
                onClick={cycleBall}
                className="flex items-center gap-1.5 text-slate-200 hover:text-cyan-200 cursor-pointer"
                title="Cambiar Poké Ball activa"
              >
                <img
                  src={assets.itemUrls[helper.selectedBall]}
                  alt={selectedBallInfo.label}
                  className="w-4 h-4 object-contain pixelated"
                />
                <span className="font-bold">{selectedBallInfo.label}</span>
                <span className="font-mono-num text-amber-300">
                  ({selectedBallInfo.rateLabel}) · x{selectedBallCount}
                </span>
              </button>

              <span className="font-mono-num text-slate-300">
                {totalBalls === 0 ? (
                  <span className="text-rose-400 font-bold">¡Sin Balls!</span>
                ) : (
                  <span>Cura &lt;{helper.autoHealPct}%</span>
                )}
              </span>
            </div>
          </div>

          {/* Active Boost Status Strip (Visible ONLY when at least one boost is active) */}
          {(() => {
            const boostKinds: BoostKind[] = ['poke_exp', 'trainer_exp', 'capture', 'shiny'];
            const runningKinds = boostKinds.filter((k) => {
              const slot = activeBoosts[k];
              return Boolean(slot && slot.expiresAt > nowMs);
            });
            if (runningKinds.length === 0) return null;

            const formatRemaining = (ms: number) => {
              const totalSec = Math.max(0, Math.floor(ms / 1000));
              const h = Math.floor(totalSec / 3600);
              const m = Math.floor((totalSec % 3600) / 60);
              const s = totalSec % 60;
              if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
              return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
            };
            const activeShortNames: Record<BoostKind, (pct: number) => string> = {
              poke_exp: () => 'x2 Pkm',
              trainer_exp: () => 'x2 Ent',
              capture: (pct) => `+${pct}% Cap`,
              shiny: (pct) => `+${pct}% Shy`,
            };
            const boostNames: Record<BoostKind, string> = {
              poke_exp: 'EXP Pokémon',
              trainer_exp: 'EXP Entrenador',
              capture: 'Captura',
              shiny: 'Shiny',
            };
            return (
              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-[295px]">
                {runningKinds.map((kind) => {
                  const state = activeBoosts[kind]!;
                  const rem = Math.max(0, state.expiresAt - nowMs);
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => onOpenModal('bag', 'boosts')}
                      title={`${state.label} ACTIVO (${formatRemaining(rem)}) · Clic para Potenciadores`}
                      className="hud-panel rounded-lg px-2 py-1 flex items-center gap-1.5 border-amber-400/85 bg-amber-950/45 shadow-[0_0_12px_rgba(251,191,36,0.32)] cursor-pointer transition-all hover:brightness-110"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={assets.boostUrls[kind]}
                          alt={boostNames[kind]}
                          className="w-4 h-4 object-contain"
                        />
                        <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_5px_#34d399]" />
                      </div>
                      <div className="min-w-0 flex flex-col items-start leading-none">
                        <span className="text-[9px] font-extrabold text-amber-200 whitespace-nowrap">
                          {activeShortNames[kind](state.powerPct)}
                        </span>
                        <span className="font-mono-num text-[9px] text-emerald-300 font-bold mt-0.5">
                          {formatRemaining(rem)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {/* Collapsible Team Panel */}
          <div className="pointer-events-auto w-[258px]">
            <div className="flex items-center justify-between px-1 mb-1">
              <button
                onClick={() => setTeamCollapsed((v) => !v)}
                className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-200 hover:text-cyan-300 cursor-pointer"
              >
                <span>{tr(lang, 'TU EQUIPO', 'SUA EQUIPE')}</span>
                <span className="font-mono-num text-cyan-300">{team.length}/6</span>
                <span className="bg-slate-900/90 border border-cyan-500/40 rounded-full p-0.5">
                  {teamCollapsed ? (
                    <ChevronDown className="w-3 h-3 text-cyan-300" />
                  ) : (
                    <ChevronUp className="w-3 h-3 text-cyan-300" />
                  )}
                </span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenModal('team')}
                  className="text-[10px] font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  {tr(lang, 'Gestionar', 'Gerenciar')}
                </button>
              </div>
            </div>

            {teamCollapsed ? (
              <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                {orderedTeam.map((creature) => {
                  const sp = POKEMON_BY_SLUG[creature.speciesSlug];
                  const isCurrent = activeCreature?.uid === creature.uid;
                  const hpPct = Math.max(0, Math.min(100, Math.round((creature.hp / creature.maxHp) * 100)));
                  const fainted = creature.hp <= 0;
                  return (
                    <button
                      key={creature.uid}
                      type="button"
                      onClick={() => {
                        if (isCurrent) {
                          onOpenModal('sheet', creature.uid);
                        } else {
                          onSelectActiveCreature(creature.uid);
                        }
                      }}
                      title={`${creature.nickname} · Nv.${creature.level} (${creature.hp}/${creature.maxHp} PS)${
                        isCurrent ? ' · Activo (clic para Ficha)' : ' · Clic para elegir'
                      }`}
                      className={`relative w-10 h-10 rounded-full hud-panel flex items-center justify-center p-1 cursor-pointer transition-all hover:scale-105 ${
                        fainted
                          ? 'opacity-45 grayscale border-rose-500/70'
                          : isCurrent
                            ? 'ring-2 ring-cyan-300 border-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.48)]'
                            : 'border-cyan-500/45 hover:border-cyan-300 opacity-90 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={getPokemonAnimUrl(creature.speciesSlug, creature.isShiny)}
                        alt={creature.nickname}
                        className="w-7 h-7 object-contain pixelated"
                      />
                      {isCurrent && (
                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cyan-300 border border-slate-950 shadow" />
                      )}
                      <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-6 h-1 rounded-full bg-slate-950 border border-slate-700/80 overflow-hidden">
                        <span
                          className={`block h-full ${
                            hpPct > 50 ? 'bg-emerald-400' : hpPct > 25 ? 'bg-amber-400' : 'bg-rose-500'
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col gap-1.5 max-h-[340px] overflow-y-auto team-scroll-clean pr-1">
                {orderedTeam.map((creature) => {
                  const sp = POKEMON_BY_SLUG[creature.speciesSlug];
                  const isCurrent = activeCreature?.uid === creature.uid;
                  const hpPct = Math.round((creature.hp / creature.maxHp) * 100);
                  const expPct = Math.round((creature.exp / creature.nextExp) * 100);
                  const primaryEl = sp?.elements[0] ?? 'NORMAL';
                  const elStyle = ELEMENT_COLORS[primaryEl];
                  const rarityInfo = RARITY_CONFIG[creature.rarity];

                  return (
                    <div
                      key={creature.uid}
                      onClick={() => {
                        if (isCurrent) {
                          onOpenModal('sheet', creature.uid);
                        } else {
                          onSelectActiveCreature(creature.uid);
                        }
                      }}
                      className={`hud-panel rounded-xl px-2.5 py-2 flex items-center gap-2.5 cursor-pointer transition-all ${
                        isCurrent
                          ? 'ring-1 ring-cyan-300 border-cyan-300/75 shadow-[0_0_16px_rgba(34,211,238,0.28)]'
                          : 'opacity-90 hover:opacity-100'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-lg bg-slate-950/90 border border-slate-700/80 flex items-center justify-center shrink-0 relative">
                        <img
                          src={getPokemonAnimUrl(creature.speciesSlug, creature.isShiny)}
                          alt={creature.nickname}
                          className="w-10 h-10 object-contain pixelated"
                        />
                        <img
                          src={assets.itemUrls[creature.caughtBall]}
                          alt={BALL_CONFIG[creature.caughtBall].label}
                          className="w-3.5 h-3.5 object-contain pixelated absolute -bottom-1 -right-1 drop-shadow"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-xs font-bold text-amber-300 truncate">
                              {creature.nickname}
                            </span>
                            {isCurrent && (
                              <span className="text-[9px] font-bold text-cyan-300 shrink-0">
                                · {tr(lang, 'ACTIVO', 'ATIVO')}
                              </span>
                            )}
                            {creature.statusEffect === 'burn' && (
                              <span className="px-1 rounded bg-orange-600/90 text-[8px] font-extrabold text-white shrink-0">
                                QUEM
                              </span>
                            )}
                            {creature.statusEffect === 'poison' && (
                              <span className="px-1 rounded bg-purple-600/90 text-[8px] font-extrabold text-white shrink-0">
                                ENV
                              </span>
                            )}
                          </div>
                          <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                            Nv {creature.level}
                          </span>
                        </div>

                        <div className="flex items-center flex-wrap gap-1 text-[9px] font-bold mt-0.5 mb-1">
                          <span className={elStyle.text}>{localizeElement(lang, primaryEl)}</span>
                          <span
                            className={`px-1.5 py-[1px] rounded border leading-tight ${
                              creature.rarity === 'SHINY'
                                ? 'badge-shiny-luxe font-black tracking-tight'
                                : rarityInfo.badgeClass
                            }`}
                          >
                            {creature.rarity === 'SHINY' ? '✦ ' : ''}
                            {localizeRarity(lang, creature.rarity)}
                          </span>
                          {creature.isShiny && creature.rarity !== 'SHINY' && (
                            <span className="px-1.5 py-[1px] rounded border leading-tight badge-shiny-luxe font-black tracking-tight">
                              ✦ Shiny
                            </span>
                          )}
                          {creature.hasRainbowGlow && (
                            <span className="px-1.5 py-[1px] rounded border leading-tight badge-rainbow-luxe font-black tracking-tight">
                              ◈ Rainbow
                            </span>
                          )}
                          {creature.caughtBall === 'master' && (
                            <span className="px-1.5 py-[1px] rounded border border-purple-300 bg-gradient-to-r from-purple-700 via-fuchsia-600 to-violet-700 text-white font-extrabold leading-tight">
                              Master
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-[9px] mb-0.5">
                          <span className="text-emerald-400 font-bold w-5">PS</span>
                          <div className="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-400 transition-all"
                              style={{ width: `${hpPct}%` }}
                            />
                          </div>
                          <span className="font-mono-num text-slate-300">
                            {creature.hp}/{creature.maxHp}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-[9px]">
                          <span className="text-sky-400 font-bold w-5">EXP</span>
                          <div className="flex-1 h-1 bg-slate-950 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-sky-400 transition-all"
                              style={{ width: `${expPct}%` }}
                            />
                          </div>
                          <span className="font-mono-num text-slate-400">{expPct}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right HUD: Controls + Minimap */}
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-start gap-2">
            <div className="pointer-events-auto flex flex-col items-end gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenModal('wardrobe')}
                title={tr(lang, 'Tienda VIP')}
                className="vip-shop-mini-aura group relative flex items-center gap-2 w-[142px] h-[40px] px-2.5 rounded-lg border-[1.5px] border-amber-400/85 bg-gradient-to-r from-[#1c1306]/96 via-[#23121d]/96 to-[#140e24]/96 overflow-hidden hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
              >
                {/* Delicate inner mini-aura radial sheen solely for Tienda VIP */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-3 -top-3 w-16 h-16 rounded-full bg-radial from-amber-300/25 via-pink-400/10 to-transparent blur-[2px]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1.5 top-[1px] h-[1px] bg-gradient-to-r from-transparent via-amber-200/70 to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 bottom-[1px] h-[1px] bg-gradient-to-r from-transparent via-pink-300/45 to-transparent"
                />

                {/* Super detailed Tienda VIP crest logo (royal crown + faceted pink gem + filigree) */}
                <svg
                  viewBox="0 0 36 36"
                  className="relative z-10 w-8 h-8 shrink-0 drop-shadow-[0_2px_6px_rgba(251,191,36,0.55)] group-hover:scale-105 transition-transform"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="vipShopGold" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fef9c3" />
                      <stop offset="45%" stopColor="#facc15" />
                      <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>
                    <linearGradient id="vipShopGem" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fbcfe8" />
                      <stop offset="45%" stopColor="#f43f5e" />
                      <stop offset="100%" stopColor="#9d174d" />
                    </linearGradient>
                    <linearGradient id="vipShopPlate" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#2a190a" />
                      <stop offset="100%" stopColor="#12091c" />
                    </linearGradient>
                  </defs>

                  {/* Ornate octagonal crest shield */}
                  <polygon
                    points="18,2 30,7 34,19 28,31 18,34 8,31 2,19 6,7"
                    fill="url(#vipShopPlate)"
                    stroke="url(#vipShopGold)"
                    strokeWidth="1.6"
                  />
                  <polygon
                    points="18,4.6 28,8.6 31.2,18.8 26.2,29 18,31.4 9.8,29 4.8,18.8 8,8.6"
                    fill="none"
                    stroke="#fde68a"
                    strokeOpacity="0.4"
                    strokeWidth="0.7"
                  />

                  {/* Royal 3-peak crown */}
                  <path
                    d="M10.5 14.5 L9.5 8.5 L14.2 11.8 L18 6.8 L21.8 11.8 L26.5 8.5 L25.5 14.5 Z"
                    fill="url(#vipShopGold)"
                    stroke="#451a03"
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                  <rect x="10.2" y="14.2" width="15.6" height="2.4" rx="1" fill="#f59e0b" stroke="#451a03" strokeWidth="0.7" />
                  <circle cx="9.5" cy="8.2" r="1.2" fill="#fef08a" />
                  <circle cx="18" cy="6.4" r="1.4" fill="#38bdf8" stroke="#fef08a" strokeWidth="0.5" />
                  <circle cx="26.5" cy="8.2" r="1.2" fill="#fef08a" />
                  <circle cx="14.5" cy="15.4" r="0.8" fill="#ef4444" />
                  <circle cx="18" cy="15.4" r="0.9" fill="#fde047" />
                  <circle cx="21.5" cy="15.4" r="0.8" fill="#ef4444" />

                  {/* Faceted pink royal diamond centerpiece */}
                  <polygon
                    points="18,17.5 25.5,22 18,29.5 10.5,22"
                    fill="url(#vipShopGem)"
                    stroke="#fef08a"
                    strokeWidth="1"
                  />
                  <polygon points="18,17.5 22,22 18,24 14,22" fill="#fce7f3" fillOpacity="0.72" />
                  <polygon points="14,22 18,24 18,29.5 10.5,22" fill="#be185d" fillOpacity="0.55" />
                  <polygon points="22,22 25.5,22 18,29.5 18,24" fill="#db2777" fillOpacity="0.45" />

                  {/* Crisp micro sparkles */}
                  <path d="M5.5 10.5 L6.1 12 L7.6 12.6 L6.1 13.2 L5.5 14.7 L4.9 13.2 L3.4 12.6 L4.9 12 Z" fill="#fef08a" />
                  <path d="M30.5 22.5 L31 23.7 L32.2 24.2 L31 24.7 L30.5 25.9 L30 24.7 L28.8 24.2 L30 23.7 Z" fill="#fbcfe8" />
                </svg>

                {/* Detailed metallic TIENDA VIP typography */}
                <div className="relative z-10 flex flex-col items-start justify-center leading-none min-w-0 flex-1">
                  <span className="text-[8.5px] font-black uppercase tracking-[0.23em] text-amber-100/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                    TIENDA
                  </span>
                  <div className="mt-0.5 flex items-center gap-1">
                    <span className="font-display text-[13.5px] font-black uppercase tracking-[0.14em] bg-gradient-to-b from-[#fffbeb] via-[#fde047] to-[#f59e0b] bg-clip-text text-transparent drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                      VIP
                    </span>
                    <span className="h-[5px] w-[5px] rotate-45 bg-gradient-to-br from-pink-200 to-rose-500 border border-amber-200/80 shadow-[0_0_5px_rgba(244,114,182,0.85)]" />
                  </div>
                </div>
              </button>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => onOpenModal('settings')}
                  className="w-9 h-9 rounded-xl hud-panel border-cyan-400/45 hover:border-cyan-300 flex items-center justify-center p-1 hover:scale-105 transition-transform cursor-pointer"
                  title="Ajustes y Controles"
                >
                  <img
                    src={assets.hudMenuIconUrls.settings}
                    alt="Ajustes"
                    className="w-full h-full object-contain drop-shadow"
                  />
                </button>
                <button
                  onClick={() => onOpenModal('bestiary')}
                  className="w-9 h-9 rounded-xl hud-panel border-rose-400/45 hover:border-rose-300 flex items-center justify-center p-1 hover:scale-105 transition-transform cursor-pointer"
                  title="Pokédex (Gen 1, 2 & 3)"
                >
                  <img
                    src={assets.hudMenuIconUrls.pokedex}
                    alt="Pokédex"
                    className="w-full h-full object-contain drop-shadow"
                  />
                </button>
                <button
                  onClick={() => onOpenModal('atlas')}
                  className="w-9 h-9 rounded-xl hud-panel border-amber-400/45 hover:border-amber-300 flex items-center justify-center p-1 hover:scale-105 transition-transform cursor-pointer"
                  title="Atlas de Zonas Pokémon"
                >
                  <img
                    src={assets.hudMenuIconUrls.atlas}
                    alt="Atlas"
                    className="w-full h-full object-contain drop-shadow"
                  />
                </button>
                <button
                  onClick={() => (onOpenWiki ? onOpenWiki() : onOpenModal('wiki'))}
                  className="w-9 h-9 rounded-xl hud-panel border-emerald-400/60 hover:border-emerald-300 flex items-center justify-center p-1 hover:scale-105 transition-transform cursor-pointer shadow-[0_0_10px_rgba(16,185,129,0.25)]"
                  title="Wiki de PokeIdleVe (Guía Completa)"
                >
                  <img
                    src={assets.hudMenuIconUrls.wiki}
                    alt="Wiki"
                    className="w-full h-full object-contain drop-shadow"
                  />
                </button>
                <button
                  onClick={() => onZoomChange(Math.max(0.75, Number((zoom - 0.15).toFixed(2))))}
                  className="w-9 h-9 rounded-xl hud-panel border-cyan-400/45 hover:border-cyan-300 flex items-center justify-center p-1 hover:scale-105 transition-transform cursor-pointer"
                  title="Alejar Zoom"
                >
                  <img
                    src={assets.hudMenuIconUrls.zoom_out}
                    alt="Alejar Zoom"
                    className="w-full h-full object-contain drop-shadow"
                  />
                </button>
                <button
                  onClick={() => onZoomChange(Math.min(1.65, Number((zoom + 0.15).toFixed(2))))}
                  className="w-9 h-9 rounded-xl hud-panel border-amber-400/45 hover:border-amber-300 flex items-center justify-center p-1 hover:scale-105 transition-transform cursor-pointer"
                  title="Acercar Zoom"
                >
                  <img
                    src={assets.hudMenuIconUrls.zoom_in}
                    alt="Acercar Zoom"
                    className="w-full h-full object-contain drop-shadow"
                  />
                </button>
              </div>
            </div>

            <div className="pointer-events-auto relative p-1">
              {/* Ornate tactical compass bezel */}
              <div className="relative w-[168px] h-[168px] rounded-full p-[3px] bg-gradient-to-br from-cyan-400/80 via-slate-800 to-amber-400/60 shadow-[0_0_26px_rgba(14,165,233,0.35)]">
                <div className="w-full h-full rounded-full border border-slate-950/90 ring-1 ring-inset ring-cyan-300/35 overflow-hidden bg-slate-950 p-[3px] relative">
                  <canvas
                    ref={minimapRef}
                    width={156}
                    height={156}
                    onClick={() => onOpenModal('atlas')}
                    className="w-full h-full rounded-full cursor-pointer"
                    title="Clic para abrir el Atlas de Caza"
                  />
                  {/* Subtle inner compass hairline ticks */}
                  <span className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 w-[1.5px] h-1.5 bg-cyan-300/60 rounded-full" />
                  <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[1.5px] h-1.5 bg-cyan-300/45 rounded-full" />
                  <span className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-[1.5px] bg-cyan-300/45 rounded-full" />
                  <span className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 w-1.5 h-[1.5px] bg-cyan-300/45 rounded-full" />
                </div>
              </div>
              {/* Cardinal compass markers */}
              <span className="pointer-events-none absolute -top-0.5 left-1/2 -translate-x-1/2 bg-slate-950 border border-cyan-400 text-amber-300 text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow-[0_0_8px_rgba(34,211,238,0.45)]">
                N
              </span>
              <span className="pointer-events-none absolute top-1/2 -left-0.5 -translate-y-1/2 bg-slate-950/95 border border-cyan-500/60 text-cyan-300/90 text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                O
              </span>
              <span className="pointer-events-none absolute top-1/2 -right-0.5 -translate-y-1/2 bg-slate-950/95 border border-cyan-500/60 text-cyan-300/90 text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                E
              </span>

              {/* Stylized Season Mini Bubble (top-left of minimap bezel) */}
              <button
                type="button"
                onClick={() => setWeatherBubbleOpen((v) => (v === 'season' ? null : 'season'))}
                title={`${tr(lang, 'Estación', 'Estação')}: ${lang === 'pt-BR' ? activeWorldEnv.season.namePt : activeWorldEnv.season.nameEs}`}
                className={`absolute top-1.5 left-1.5 z-20 w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 shadow-lg ${
                  activeWorldEnv.season.id === 'spring'
                    ? 'bg-emerald-950/95 border-emerald-300 text-emerald-300'
                    : activeWorldEnv.season.id === 'summer'
                      ? 'bg-amber-950/95 border-amber-300 text-amber-300'
                      : activeWorldEnv.season.id === 'autumn'
                        ? 'bg-orange-950/95 border-orange-300 text-orange-300'
                        : 'bg-sky-950/95 border-sky-300 text-sky-200'
                }`}
              >
                <img
                  src={assets.seasonIconUrls[activeWorldEnv.season.id]}
                  alt={activeWorldEnv.season.nameEs}
                  className="w-6 h-6 object-contain drop-shadow"
                />
              </button>

              {/* Stylized Weather Mini Bubble (bottom-left of minimap bezel) */}
              <button
                type="button"
                onClick={() => setWeatherBubbleOpen((v) => (v === 'weather' ? null : 'weather'))}
                title={`${tr(lang, 'Clima', 'Clima')}: ${lang === 'pt-BR' ? activeWorldEnv.weather.namePt : activeWorldEnv.weather.nameEs}`}
                className={`absolute bottom-3 left-1 z-20 w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 shadow-lg ${
                  activeWorldEnv.weather.id === 'sunny'
                    ? 'bg-amber-950/95 border-amber-300 text-amber-300'
                    : activeWorldEnv.weather.id === 'rain'
                      ? 'bg-sky-950/95 border-cyan-300 text-cyan-300'
                      : activeWorldEnv.weather.id === 'storm'
                        ? 'bg-indigo-950/95 border-yellow-300 text-yellow-300'
                        : activeWorldEnv.weather.id === 'snow'
                          ? 'bg-cyan-950/95 border-sky-200 text-sky-100'
                          : 'bg-slate-900/95 border-teal-300 text-teal-200'
                }`}
              >
                <img
                  src={assets.weatherIconUrls[activeWorldEnv.weather.id]}
                  alt={activeWorldEnv.weather.nameEs}
                  className="w-6 h-6 object-contain drop-shadow"
                />
              </button>

              {weatherBubbleOpen && (
                <div className="absolute right-[176px] top-1 z-30 w-60 rounded-xl bg-slate-950/95 border border-cyan-400/65 p-2.5 shadow-2xl text-[11px] space-y-1.5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1">
                    <span className="font-display font-extrabold text-amber-300">
                      {weatherBubbleOpen === 'season'
                        ? `${tr(lang, 'ESTACIÓN', 'ESTAÇÃO')}: ${
                            lang === 'pt-BR'
                              ? activeWorldEnv.season.namePt
                              : activeWorldEnv.season.nameEs
                          }`
                        : `${tr(lang, 'CLIMA', 'CLIMA')}: ${
                            lang === 'pt-BR'
                              ? activeWorldEnv.weather.namePt
                              : activeWorldEnv.weather.nameEs
                          }`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setWeatherBubbleOpen(null)}
                      className="text-slate-400 hover:text-white text-[10px] font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="text-[10.5px] text-emerald-300 font-semibold leading-snug">
                    {weatherBubbleOpen === 'season'
                      ? lang === 'pt-BR'
                        ? activeWorldEnv.season.bonusLabelPt
                        : activeWorldEnv.season.bonusLabelEs
                      : lang === 'pt-BR'
                        ? activeWorldEnv.weather.bonusLabelPt
                        : activeWorldEnv.weather.bonusLabelEs}
                  </p>
                  <div className="text-[9.5px] text-slate-400">
                    {tr(
                      lang,
                      'Ciclo diario ligero: potencia sutilmente tipos afines sin alterar el balance.',
                      'Ciclo diário leve: fortalece sutilmente tipos afins sem alterar o equilíbrio.'
                    )}
                  </div>
                </div>
              )}

              <div
                title={tr(
                  lang,
                  `${onlinePlayersCount} entrenador(es) conectados en tiempo real`,
                  `${onlinePlayersCount} treinador(es) conectados em tempo real`
                )}
                className="pointer-events-auto select-none cursor-default -mt-3 mx-auto w-fit relative z-10 flex items-center justify-center gap-1.5 px-3 py-0.5 rounded-full bg-gradient-to-r from-[#061327]/95 via-[#091c38]/95 to-[#061327]/95 border border-cyan-400/65 shadow-[0_3px_12px_rgba(2,6,23,0.85),0_0_10px_rgba(34,211,238,0.18)]"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                </span>
                <Users className="w-3 h-3 text-cyan-300 shrink-0" />
                <span className="font-mono-num text-[10.5px] font-extrabold text-white leading-none">
                  {onlinePlayersCount}
                </span>
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-emerald-300 leading-none">
                  Online
                </span>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex flex-col items-end gap-1.5 pr-1">
            <div className="text-right">
              <div className="font-display font-extrabold text-[13px] tracking-wider text-white text-outline-black">
                {zone.name}
              </div>
              <div className="text-[11.5px] font-bold text-slate-100 text-outline-black">
                {zone.tierLabel} ·{' '}
                {zone.isSafeHub
                  ? tr(lang, 'Centro y Tienda', 'Centro e Loja')
                  : `${aliveWildCount} ${tr(lang, 'Pokémon salvajes', 'Pokémon selvagens')}`}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {zone.isSafeHub ? (
                <button
                  onClick={onHealTeam}
                  className="px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-400 text-emerald-200 text-[11px] font-semibold hover:bg-emerald-900 cursor-pointer transition-colors"
                >
                  + {tr(lang, 'Curar equipo', 'Curar equipe')}
                </button>
              ) : (
                <button
                  onClick={() => onTeleportZone('villa_brisa')}
                  className="px-3 py-1 rounded-full bg-slate-900/90 border border-cyan-400/70 text-cyan-200 text-[11px] font-semibold hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  {tr(lang, 'Ir al Centro', 'Ir ao Centro')}
                </button>
              )}
              <button
                onClick={() => onOpenModal('atlas')}
                className="px-3 py-1 rounded-full bg-slate-900/90 border border-amber-400/70 text-amber-200 text-[11px] font-semibold hover:bg-slate-800 cursor-pointer transition-colors"
              >
                {zone.isSafeHub ? 'Atlas' : tr(lang, 'Cambiar zona', 'Trocar zona')}
              </button>
            </div>

            <button
              onClick={() => onOpenModal('compete')}
              className="flex items-center gap-2.5 mt-0.5 text-right cursor-pointer group"
            >
              <div>
                <div className="text-[11px] font-extrabold tracking-wider text-amber-300 text-outline-black">
                  LIGA POKEIDLEVE
                </div>
                <div className="text-[11.5px] font-bold text-white text-outline-black">
                  Abierto · Compite
                </div>
              </div>
              <div className="w-14 h-14 rounded-full hud-panel border-2 border-amber-400/90 flex items-center justify-center p-0.5 overflow-hidden group-hover:scale-105 transition-transform shadow-[0_0_16px_rgba(251,191,36,0.45)] shrink-0">
                <img
                  src={assets.dockIconUrls.league_hud}
                  alt="Liga PokeIdleVe"
                  className="w-full h-full object-contain scale-115 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
                />
              </div>
            </button>

            {huntSessionStats && (() => {
              const elapsedSec = Math.max(1, Math.floor((nowMs - huntSessionStats.startedAt) / 1000));
              const hours = Math.max(elapsedSec / 3600, 1 / 360);
              const goldPerHour = Math.round(huntSessionStats.goldEarned / hours);
              const totalExp = huntSessionStats.pokeExpEarned + huntSessionStats.trainerExpEarned;
              const expPerHour = Math.round(totalExp / hours);
              const dropsPerHour = Math.round(huntSessionStats.dropsCount / hours);
              const dropList = Object.values(huntSessionStats.dropItems ?? {}).sort(
                (a, b) => b.count - a.count
              );
              return (
                <div
                  className={`mt-1 w-[238px] rounded-xl overflow-hidden shadow-lg transition-colors ${
                    huntInfoTransparent
                      ? 'bg-slate-950/35 backdrop-blur-[2px] border border-white/15'
                      : 'hud-panel border-cyan-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 px-2.5 py-1.5 bg-slate-950/55">
                    <button
                      type="button"
                      onClick={() => setHuntInfoOpen((v) => !v)}
                      className="flex items-center gap-1.5 text-left cursor-pointer flex-1 min-w-0"
                    >
                      <span className="text-[10.5px] font-extrabold tracking-wider text-cyan-200 truncate">
                        Info. De Hunt
                      </span>
                      {huntInfoOpen ? (
                        <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-auto" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-auto" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHuntInfoTransparent((v) => !v)}
                      title="Alternar modo Opaco y Transparente"
                      className="px-1.5 py-0.5 rounded bg-slate-900/80 border border-slate-700 hover:border-cyan-400 text-[8.5px] font-bold text-slate-200 flex items-center gap-0.5 cursor-pointer shrink-0"
                    >
                      {huntInfoTransparent ? (
                        <Eye className="w-2.5 h-2.5 text-cyan-300" />
                      ) : (
                        <EyeOff className="w-2.5 h-2.5 text-slate-300" />
                      )}
                      <span>{huntInfoTransparent ? 'Opaco' : 'Transp.'}</span>
                    </button>
                    {onResetHuntStats && (
                      <button
                        type="button"
                        onClick={onResetHuntStats}
                        title="Reiniciar Info. De Hunt"
                        className="px-1.5 py-0.5 rounded bg-slate-900/80 hover:bg-rose-950/80 border border-slate-700 hover:border-rose-400 text-[8.5px] font-bold text-slate-300 hover:text-rose-200 flex items-center gap-0.5 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>

                  {huntInfoOpen && (
                    <div
                      className={`px-2.5 py-1.5 space-y-1 text-[10.5px] border-t border-cyan-500/20 ${
                        huntInfoTransparent ? 'bg-slate-950/25' : 'bg-[#041022]/75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1 text-amber-300 font-bold">
                          <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
                          <span>Oro</span>
                        </span>
                        <span className="font-mono-num text-white font-bold">
                          +{huntSessionStats.goldEarned.toLocaleString('es-ES')}{' '}
                          <span className="text-amber-300/85 text-[9.5px]">
                            ({goldPerHour.toLocaleString('es-ES')}/h)
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1 text-cyan-300 font-bold">
                          <Sparkles className="w-3 h-3 shrink-0" />
                          <span>EXP</span>
                        </span>
                        <span className="font-mono-num text-white font-bold">
                          +{totalExp.toLocaleString('es-ES')}{' '}
                          <span className="text-cyan-300/85 text-[9.5px]">
                            ({expPerHour.toLocaleString('es-ES')}/h)
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1 text-emerald-300 font-bold">
                          <Package className="w-3 h-3 shrink-0" />
                          <span>Drops</span>
                        </span>
                        <span className="font-mono-num text-white font-bold">
                          {huntSessionStats.dropsCount}{' '}
                          <span className="text-emerald-300/85 text-[9.5px]">
                            ({dropsPerHour}/h)
                          </span>
                        </span>
                      </div>
                      {dropList.length > 0 && (
                        <div className="pt-1 mt-1 border-t border-cyan-500/20 max-h-[88px] overflow-y-auto team-scroll-clean flex flex-wrap gap-1">
                          {dropList.map((entry) => {
                            const isSantaCandy = entry.kind === 'santa_candy';
                            return (
                              <div
                                key={entry.id}
                                title={
                                  isSantaCandy
                                    ? `${entry.label} (Objeto Navideño de Santa) ×${entry.count}`
                                    : `${entry.label} x${entry.count}`
                                }
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] ${
                                  isSantaCandy
                                    ? 'bg-gradient-to-r from-[#3a0b17]/95 via-[#0d2d24]/95 to-[#3a0b17]/95 border border-red-400/80 shadow-[0_0_8px_rgba(248,113,113,0.28)]'
                                    : 'bg-slate-950/75 border border-white/10'
                                }`}
                              >
                                <img
                                  src={resolveHuntDropIcon(entry, assets)}
                                  alt={entry.label}
                                  className={`${isSantaCandy ? 'w-4 h-4' : 'w-3.5 h-3.5'} object-contain shrink-0`}
                                />
                                <span
                                  className={`truncate max-w-[92px] ${
                                    isSantaCandy ? 'text-rose-100 font-bold' : 'text-slate-100'
                                  }`}
                                >
                                  {entry.label}
                                </span>
                                <span className="font-mono-num text-amber-300 font-extrabold">
                                  ×{entry.count}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* World Boss Stylized Medallion + Protruding Banner Tag */}
            {worldBossState && (worldBossState.status === 'pre1' || worldBossState.status === 'active') && (() => {
              const remSec = Math.max(0, Math.ceil((worldBossState.scheduledStartAt - nowMs) / 1000));
              const isActiveBoss = worldBossState.status === 'active';
              const badgeLabel = isActiveBoss ? '¡BOSS ACTIVO!' : `${remSec}s`;
              return (
                <button
                  type="button"
                  onClick={() =>
                    onOpenWorldBoss ? onOpenWorldBoss() : onOpenModal('world_boss')
                  }
                  title={`Boss Mundial ${worldBossState.bossName} Legendario Shiny`}
                  className="mt-2 relative flex items-center justify-end cursor-pointer group select-none"
                >
                  {/* Protruding rectangular banner emerging smoothly out of the circular emblem */}
                  <div className="relative z-0 -mr-5 pl-3 pr-7 py-1.5 rounded-l-xl bg-gradient-to-r from-[#1d0b2f]/95 via-[#131939]/95 to-[#090f24]/95 border border-r-0 border-amber-400/75 shadow-[0_6px_22px_rgba(251,191,36,0.28)] flex flex-col items-end text-right backdrop-blur-md group-hover:border-amber-300 transition-all">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isActiveBoss ? 'bg-rose-400 animate-ping' : 'bg-amber-300 animate-pulse'
                        }`}
                      />
                      <span className="text-[9px] font-display font-extrabold uppercase tracking-[0.14em] text-amber-200/90">
                        Boss Mundial
                      </span>
                    </div>
                    <div className="text-[11.5px] font-display font-black text-white leading-tight tracking-tight drop-shadow">
                      {worldBossState.bossName}{' '}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-pink-300">
                        Legendario Shiny
                      </span>
                    </div>
                    <div className="text-[9.5px] font-bold text-cyan-200/85 flex items-center gap-1 mt-0.5">
                      <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                      <span>
                        {isActiveBoss
                          ? worldBossState.bossMaxHp
                            ? `${Math.max(0, Math.round(((worldBossState.bossHp ?? worldBossState.bossMaxHp) / worldBossState.bossMaxHp) * 100))}% PS · ${(worldBossState.raiderCount ?? 0)} en Arena · Entrar`
                            : 'Clic para entrar a la Arena'
                          : `Portal abre en ${remSec}s`}
                      </span>
                    </div>
                  </div>

                  {/* Luminous circular emblem with animated Boss illustration & aura */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="relative w-[70px] h-[70px] rounded-full p-[3px] bg-gradient-to-br from-amber-300 via-rose-500 to-fuchsia-500 animate-boss-event-ring shadow-[0_0_24px_rgba(251,191,36,0.55)] group-hover:scale-105 transition-transform">
                      <div className="relative w-full h-full rounded-full bg-gradient-to-b from-[#250f3c] via-[#101936] to-slate-950 flex items-center justify-center overflow-hidden">
                        {/* Pulsing radiant aura behind Boss sprite */}
                        <div className="absolute inset-1 rounded-full bg-radial from-amber-400/45 via-fuchsia-500/20 to-transparent blur-sm animate-pulse" />
                        <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-amber-200/40" />
                        <img
                          src={getPokemonAnimUrl(worldBossState.bossSlug, true)}
                          alt={`${worldBossState.bossName} Shiny`}
                          className="relative z-10 w-14 h-14 object-contain pixelated drop-shadow-[0_0_10px_rgba(251,191,36,0.75)]"
                        />
                      </div>
                    </div>
                    <span className="-mt-2.5 relative z-20 px-2.5 py-0.5 rounded-md bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500 border border-amber-200 text-slate-950 text-[9.5px] font-display font-black uppercase tracking-wider shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
                      {badgeLabel}
                    </span>
                  </div>
                </button>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Bottom Bar: Chat + Balls/Potion + Skills + Dock */}
      <div className="flex items-end justify-between gap-3">
        <div className="pointer-events-auto w-[348px] hidden lg:flex flex-col gap-1.5">
          {!chatVisible ? (
            <button
              type="button"
              onClick={() => setChatVisible(true)}
              className="self-start px-3 py-1.5 rounded-xl bg-slate-950/80 border border-cyan-500/45 hover:border-cyan-300 text-xs font-bold text-cyan-200 flex items-center gap-1.5 cursor-pointer shadow"
            >
              <MessageSquare className="w-3.5 h-3.5 text-cyan-300" />
              <span>Mostrar Chat Global</span>
            </button>
          ) : (
            <>
              <div
                className={`rounded-xl px-2.5 py-1.5 flex flex-col gap-1 transition-colors ${
                  chatTransparent
                    ? 'bg-slate-950/35 backdrop-blur-[2px] border border-white/15'
                    : 'hud-panel'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 pb-1 border-b border-white/10">
                  <div className="flex items-center gap-1">
                    {(['Global', 'Sistema', 'Botín', 'Clan'] as const).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setChatChannelFilter(ch)}
                        className={`px-1.5 py-0.5 rounded text-[9.5px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                          chatChannelFilter === ch
                            ? ch === 'Botín'
                              ? 'bg-amber-500/25 border border-amber-400/70 text-amber-200'
                              : ch === 'Sistema'
                                ? 'bg-cyan-500/25 border border-cyan-400/70 text-cyan-200'
                                : ch === 'Clan'
                                  ? 'bg-violet-500/25 border border-violet-400/70 text-violet-200'
                                  : 'bg-emerald-500/25 border border-emerald-400/70 text-emerald-200'
                            : 'bg-slate-900/70 border border-slate-700/70 text-slate-400 hover:text-white'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setChatTransparent((v) => !v)}
                      title="Alternar entre modo Opaco y Transparente"
                      className="px-1.5 py-0.5 rounded bg-slate-900/75 border border-slate-600/70 hover:border-cyan-400 text-[9px] font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      {chatTransparent ? (
                        <Eye className="w-2.5 h-2.5 text-cyan-300" />
                      ) : (
                        <EyeOff className="w-2.5 h-2.5 text-slate-300" />
                      )}
                      <span>{chatTransparent ? 'Opaco' : 'Transp.'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatVisible(false)}
                      title="Ocultar ventana de chat"
                      className="px-1.5 py-0.5 rounded bg-slate-900/75 border border-slate-600/70 hover:border-rose-400 text-[9px] font-bold text-slate-300 hover:text-rose-200 cursor-pointer"
                    >
                      Ocultar
                    </button>
                  </div>
                </div>

                <div
                  ref={chatScrollRef}
                  className="flex flex-col gap-1 max-h-[108px] overflow-y-auto team-scroll-clean pr-1 text-[11px]"
                >
                  {chatChannelFilter === 'Clan' && !clan ? (
                    <div className="py-2 text-center space-y-1.5">
                      <div className="text-[10.5px] text-slate-300">
                        Aún no perteneces a un Clan para usar este canal privado.
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenModal('clan')}
                        className="px-2.5 py-1 rounded-lg bg-violet-500/25 border border-violet-400/70 text-[10px] font-extrabold text-violet-200 hover:bg-violet-500/35 cursor-pointer"
                      >
                        Ir a Clanes
                      </button>
                    </div>
                  ) : (
                    (chatChannelFilter === 'Global'
                      ? chatMessages.filter((m) => m.channel === 'Global')
                      : chatChannelFilter === 'Clan'
                        ? chatMessages
                            .filter(
                              (m) =>
                                m.channel === 'Clan' &&
                                (!m.clanId || !clan || m.clanId === clan.id)
                            )
                            .slice(-60)
                        : chatMessages.filter((m) => m.channel === chatChannelFilter).slice(-35)
                    ).map((msg) => {
                      const lp = msg.linkedPokemon;
                      return (
                        <div key={msg.id} className="leading-snug break-words">
                          <span className="inline-flex items-center gap-1 align-middle mr-1">
                            {msg.channel === 'Clan' && msg.clanTag && (
                              <span className="text-[9px] font-extrabold text-violet-300">
                                [{msg.clanTag}]
                              </span>
                            )}
                            {msg.vipTier && (
                              <VipBadge tier={msg.vipTier} assets={assets} compact />
                            )}
                            <span
                              className={
                                msg.channel === 'Sistema'
                                  ? 'text-cyan-300 font-bold'
                                  : msg.channel === 'Botín'
                                    ? 'text-amber-300 font-bold'
                                    : msg.channel === 'Clan'
                                      ? 'text-violet-300 font-bold'
                                      : 'text-emerald-300 font-bold'
                              }
                            >
                              {msg.author}:
                            </span>
                          </span>
                          <span className="text-slate-100">{msg.text}</span>
                          {lp && (
                            <button
                              type="button"
                              onClick={() => setInspectedLinkedPokemon(lp)}
                              title="Clic para inspeccionar Pokémon linkeado"
                              className={`ml-1.5 mt-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold align-middle cursor-pointer transition-all hover:brightness-110 ${
                                lp.hasRainbowGlow
                                  ? 'bg-gradient-to-r from-rose-950/90 via-amber-950/90 to-cyan-950/90 border-amber-300/85 text-amber-100'
                                  : lp.isShiny
                                    ? 'bg-amber-950/85 border-amber-400/80 text-amber-200'
                                    : 'bg-sky-950/90 border-cyan-400/70 text-cyan-100'
                              }`}
                            >
                              <img
                                src={getPokemonAnimUrl(lp.speciesSlug, lp.isShiny)}
                                alt={lp.nickname}
                                className="w-4 h-4 object-contain pixelated shrink-0"
                              />
                              <span className="font-mono-num text-cyan-300">Nv.{lp.level}</span>
                              <span className="truncate max-w-[105px]">{lp.nickname}</span>
                              {lp.isShiny && <span className="text-amber-300">★</span>}
                              <span className="text-[9px] text-amber-300 underline decoration-dotted">
                                Ver
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="relative">
                {emojiPickerOpen && (
                  <div className="absolute bottom-full left-0 mb-1.5 z-40 w-[268px] p-2 rounded-xl bg-slate-950/95 border border-cyan-400/60 shadow-2xl">
                    <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-white/10">
                      <span className="text-[10px] font-extrabold text-cyan-300">
                        Emojis e Iconos de Chat
                      </span>
                      <button
                        type="button"
                        onClick={() => setEmojiPickerOpen(false)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                        aria-label="Cerrar selector de emojis"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-6 gap-1">
                      {CHAT_EMOJI_ICONS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => {
                            setChatInput((prev) => `${prev}${em}`);
                            chatInputRef.current?.focus();
                          }}
                          className="h-8 rounded-lg bg-slate-900/90 hover:bg-sky-900/70 border border-slate-700/80 hover:border-cyan-400 text-base flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!chatInput.trim()) return;
                    if (chatChannelFilter === 'Clan' && !clan) return;
                    const targetChannel: 'Global' | 'Clan' =
                      chatChannelFilter === 'Clan' ? 'Clan' : 'Global';
                    onSendChat(chatInput.trim(), targetChannel);
                    setChatInput('');
                    setEmojiPickerOpen(false);
                  }}
                  className={`rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 transition-colors ${
                    chatTransparent
                      ? 'bg-slate-950/35 backdrop-blur-[2px] border border-white/15'
                      : 'hud-panel'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEmojiPickerOpen((v) => !v)}
                    title="Insertar emoji o icono"
                    className={`p-1 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                      emojiPickerOpen
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                        : 'bg-slate-900/80 border-slate-700 text-amber-300 hover:border-amber-400'
                    }`}
                  >
                    <Smile className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={chatInputRef}
                    value={chatInput}
                    disabled={chatChannelFilter === 'Clan' && !clan}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={
                      chatChannelFilter === 'Clan'
                        ? clan
                          ? `Hablar en Clan [${clan.tag}]...`
                          : 'Únete a un Clan para chatear...'
                        : 'Hablar en Global...'
                    }
                    className="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none flex-1 min-w-0 disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={chatChannelFilter === 'Clan' && !clan}
                    className="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex items-center gap-1 shrink-0"
                  >
                    <span>Enviar</span>
                    <Send className="w-2.5 h-2.5" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        <div className="pointer-events-auto flex items-end gap-2.5 mx-auto">
          <div className="hud-panel rounded-2xl p-1.5 flex items-center gap-1.5">
            <button
              onClick={onThrowBall}
              className={`relative w-12 h-12 rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                selectedBallCount === 0
                  ? 'bg-rose-950/60 border-rose-500/80'
                  : 'bg-slate-900/90 border-cyan-400/70 hover:border-cyan-300'
              }`}
              title={`Lanzar ${selectedBallInfo.label} (${selectedBallInfo.rateLabel}) [E]`}
            >
              <img
                src={assets.itemUrls[helper.selectedBall]}
                alt={selectedBallInfo.label}
                className="w-7 h-7 object-contain pixelated"
              />
              <span className="font-mono-num text-[10px] font-bold text-slate-100 leading-none">
                {selectedBallCount}
              </span>
              <span className="font-mono-num absolute top-0.5 left-0.5 text-[8px] font-extrabold text-amber-300">
                {selectedBallInfo.rateLabel.split(' ')[0]}
              </span>
              {selectedBallCount === 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  !
                </span>
              )}
            </button>

            <button
              onClick={onUsePotion}
              className="relative w-12 h-12 rounded-xl bg-sky-950/70 border border-sky-400/60 hover:border-sky-300 flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95"
              title="Usar Poción Curativa +40% PS [Q]"
            >
              <img
                src={assets.itemUrls.potion}
                alt="Poción Curativa"
                className="w-7 h-7 object-contain pixelated"
              />
              <span className="font-mono-num text-[10px] font-bold text-slate-100 leading-none">
                {inventory.potions}
              </span>
              <span className="font-mono-num absolute top-0.5 left-1 text-[8px] font-extrabold text-sky-300">
                Q
              </span>
            </button>

            <button
              onClick={() => onUseSuperPotion?.()}
              className="relative w-12 h-12 rounded-xl bg-emerald-950/70 border border-emerald-400/65 hover:border-emerald-300 flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95"
              title="Usar Súper Poción +80% PS [F]"
            >
              <img
                src={assets.itemUrls.super_potion}
                alt="Súper Poción"
                className="w-7 h-7 object-contain"
              />
              <span className="font-mono-num text-[10px] font-bold text-slate-100 leading-none">
                {inventory.superPotions ?? 0}
              </span>
              <span className="font-mono-num absolute top-0.5 left-1 text-[8px] font-extrabold text-emerald-300">
                F
              </span>
            </button>

            {activeCreature?.statusEffect && onUseStatusHeal && (() => {
              const cureKind: StatusHealKind =
                activeCreature.statusEffect === 'burn' ? 'burn_heal' : 'antidote';
              const cureDef = STATUS_HEAL_CATALOG[cureKind];
              const cnt = inventory.statusHeals?.[cureKind] ?? 0;
              return (
                <button
                  type="button"
                  disabled={cnt <= 0}
                  onClick={() => onUseStatusHeal(cureKind, activeCreature.uid)}
                  title={`${cureDef.name}: ${cureDef.shortEffect} (x${cnt})`}
                  className={`relative w-12 h-12 rounded-xl border flex flex-col items-center justify-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-transform active:scale-95 animate-pulse ${
                    cureKind === 'burn_heal'
                      ? 'bg-orange-950/80 border-orange-400 hover:border-orange-300'
                      : 'bg-purple-950/80 border-purple-400 hover:border-purple-300'
                  }`}
                >
                  <img
                    src={assets.statusHealUrls[cureKind]}
                    alt={cureDef.name}
                    className="w-7 h-7 object-contain"
                  />
                  <span className="font-mono-num text-[10px] font-bold text-slate-100 leading-none">
                    {cnt}
                  </span>
                </button>
              );
            })()}
          </div>

          <div className="hud-panel rounded-2xl p-1.5 flex items-center gap-1.5">
            {activeSkills.slice(0, 4).map((sk, idx) => {
              const cd = skillCooldowns[idx] ?? 0;
              const elColor = ELEMENT_COLORS[sk.element];
              const iconUrl = resolveSkillIconUrl(assets, sk.id, sk.element);
              return (
                <div key={`${sk.id}-${idx}`} className="flex flex-col items-center gap-0.5">
                  <span
                    className={`text-[9px] font-bold px-2 py-0 rounded-full text-white ${elColor.bg}`}
                  >
                    {sk.element}
                  </span>
                  <button
                    onClick={() => onCastSkill(idx)}
                    disabled={cd > 0}
                    className={`relative w-14 h-14 rounded-xl bg-slate-950 border-2 overflow-hidden cursor-pointer disabled:cursor-not-allowed transition-all active:scale-95 ${
                      sk.isTm
                        ? 'border-cyan-400/90 hover:border-amber-300 shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                        : 'border-amber-400/65 hover:border-cyan-300'
                    }`}
                    title={`${sk.name} (${sk.power} Poder · ${sk.cooldown}s)${sk.isTm ? ' [MT]' : ''}`}
                  >
                    <img
                      src={iconUrl}
                      alt={sk.name}
                      className="w-full h-full object-cover block"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent pointer-events-none" />
                    <span className="absolute bottom-0.5 right-1 left-4.5 text-[8.5px] font-extrabold text-white text-right truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] leading-tight pointer-events-none">
                      {sk.name.split(' ')[0]}
                    </span>

                    <span className="font-mono-num absolute bottom-0.5 left-0.5 w-3.5 h-3.5 rounded bg-slate-950/95 border border-slate-500 text-[8px] font-bold text-slate-100 flex items-center justify-center">
                      {idx + 1}
                    </span>
                    {sk.isTm && (
                      <span className="absolute top-0.5 right-0.5 px-1 rounded bg-cyan-400/95 text-[7px] font-extrabold text-slate-950 leading-tight shadow">
                        MT
                      </span>
                    )}

                    {cd > 0 && (
                      <div className="absolute inset-0 bg-slate-950/82 flex items-center justify-center font-mono-num text-xs font-extrabold text-white">
                        {cd.toFixed(1)}s
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-auto relative flex items-end gap-1.5">
          {[
            {
              id: 'creatures',
              label: tr(lang, 'POKÉMON'),
              iconUrl: assets.dockIconUrls.pokemon,
              active: activeDockMenu === 'creatures',
              badgeCount: 0,
              redDot: false,
              onClick: () =>
                onToggleDockMenu(activeDockMenu === 'creatures' ? null : 'creatures'),
            },
            {
              id: 'bag',
              label: tr(lang, 'MOCHILA'),
              iconUrl: assets.dockIconUrls.bag,
              badgeCount: 0,
              redDot: false,
              onClick: () => {
                onToggleDockMenu(null);
                onOpenModal('bag');
              },
            },
            {
              id: 'mail',
              label: tr(lang, 'CORREO'),
              iconUrl: assets.dockIconUrls.mail,
              active: activeDockMenu === 'mail',
              badgeCount: unreadMailCount,
              redDot: unreadMailCount > 0,
              onClick: () =>
                onToggleDockMenu(activeDockMenu === 'mail' ? null : 'mail'),
            },
            {
              id: 'shop',
              label: tr(lang, 'TIENDA'),
              iconUrl: assets.dockIconUrls.shop,
              active: activeDockMenu === 'shop',
              badgeCount: 0,
              redDot: false,
              onClick: () =>
                onToggleDockMenu(activeDockMenu === 'shop' ? null : 'shop'),
            },
            {
              id: 'atlas',
              label: tr(lang, 'CAZAR'),
              iconUrl: assets.dockIconUrls.hunt,
              badgeCount: 0,
              redDot: false,
              onClick: () => {
                onToggleDockMenu(null);
                onOpenModal('atlas');
              },
            },
            {
              id: 'city',
              label: tr(lang, 'CIUDAD'),
              iconUrl: assets.dockIconUrls.city,
              active: activeDockMenu === 'city',
              badgeCount: 0,
              redDot: false,
              onClick: () => onToggleDockMenu(activeDockMenu === 'city' ? null : 'city'),
            },
            {
              id: 'compete',
              label: tr(lang, 'COMPETIR'),
              iconUrl: assets.dockIconUrls.compete,
              active: activeDockMenu === 'compete',
              badgeCount: 0,
              redDot: false,
              onClick: () =>
                onToggleDockMenu(activeDockMenu === 'compete' ? null : 'compete'),
            },
            {
              id: 'calendar',
              label: tr(lang, 'DIARIO'),
              iconUrl: assets.dockIconUrls.calendar,
              badgeCount: 0,
              redDot: canClaimCalendar,
              onClick: () => {
                onToggleDockMenu(null);
                onOpenModal('calendar');
              },
            },
            {
              id: 'pass',
              label: tr(lang, 'PASE'),
              iconUrl: assets.dockIconUrls.pass,
              active: activeDockMenu === 'pass',
              badgeCount:
                claimablePassCount +
                (canClaimVipDaily ? 1 : 0) +
                (canVoteTopIdle ? 1 : 0) +
                (missionsSummary?.claimableCount ?? 0),
              redDot:
                claimablePassCount > 0 ||
                canClaimVipDaily ||
                canVoteTopIdle ||
                (missionsSummary?.claimableCount ?? 0) > 0,
              onClick: () =>
                onToggleDockMenu(activeDockMenu === 'pass' ? null : 'pass'),
            },
          ].map((btn) => (
            <div key={btn.id} className="relative flex flex-col items-center">
              {activeDockMenu === btn.id && btn.id === 'creatures' && (
                <div className="absolute bottom-[74px] right-1/2 translate-x-[22px] flex flex-col items-end gap-2 pb-1 z-30">
                  {[
                    { label: 'Ficha Activa', key: 'G', iconUrl: assets.dockIconUrls.sub_sheet, action: () => onOpenModal('sheet', activeCreature?.uid) },
                    { label: 'Equipo y Caja', key: 'T', iconUrl: assets.dockIconUrls.sub_team, action: () => onOpenModal('team') },
                    { label: 'Migración de IV', key: 'I', iconUrl: assets.dockIconUrls.sub_fusion, action: () => onOpenModal('iv_fusion') },
                    { label: 'Pokédex (386)', key: '1', iconUrl: assets.dockIconUrls.pokemon, action: () => onOpenModal('bestiary') },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        onToggleDockMenu(null);
                        item.action();
                      }}
                      className="flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="hud-panel rounded-full px-3 py-1 text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap group-hover:border-cyan-300">
                        <span>{item.label}</span>
                        <span className="font-mono-num text-[10px] bg-slate-900 border border-slate-600 px-1.5 rounded text-cyan-300">
                          {item.key}
                        </span>
                      </span>
                      <span className="w-11 h-11 rounded-full hud-panel border-cyan-400 flex items-center justify-center overflow-hidden p-1 group-hover:scale-105 transition-transform shrink-0">
                        <img src={item.iconUrl} alt={item.label} className="w-9 h-9 object-contain drop-shadow" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeDockMenu === btn.id && btn.id === 'mail' && (
                <div className="absolute bottom-[74px] right-1/2 translate-x-[22px] flex flex-col items-end gap-2 pb-1 z-30">
                  <button
                    onClick={() => {
                      onToggleDockMenu(null);
                      onOpenModal('mail');
                    }}
                    className="flex items-center gap-2 group cursor-pointer"
                  >
                    <span className="hud-panel rounded-full px-3 py-1 text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap group-hover:border-cyan-300">
                      <span>{tr(lang, 'Correo')}</span>
                      {unreadMailCount > 0 && (
                        <span className="font-mono-num text-[10px] bg-rose-500 border border-slate-950 px-1.5 rounded-full text-white font-extrabold">
                          {unreadMailCount}
                        </span>
                      )}
                    </span>
                    <span className="w-11 h-11 rounded-full hud-panel border-cyan-400 flex items-center justify-center overflow-hidden p-1 group-hover:scale-105 transition-transform shrink-0">
                      <img src={assets.dockIconUrls.mail} alt="Correo" className="w-9 h-9 object-contain drop-shadow" />
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      onToggleDockMenu(null);
                      onOpenModal('friends');
                    }}
                    className="flex items-center gap-2 group cursor-pointer"
                  >
                    <span className="hud-panel rounded-full px-3 py-1 text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap group-hover:border-emerald-300">
                      <span>{tr(lang, 'Amigos')}</span>
                      {friendsCount > 0 && (
                        <span className="font-mono-num text-[10px] bg-emerald-600/90 border border-emerald-300/60 px-1.5 rounded-full text-white font-extrabold">
                          {friendsCount}
                        </span>
                      )}
                    </span>
                    <span className="w-11 h-11 rounded-full hud-panel border-emerald-400 flex items-center justify-center overflow-hidden p-1 group-hover:scale-105 transition-transform shrink-0">
                      {!subFriendsIconError && assets.dockIconUrls.sub_friends ? (
                        <img
                          src={assets.dockIconUrls.sub_friends}
                          alt="Amigos"
                          referrerPolicy="no-referrer"
                          onError={() => setSubFriendsIconError(true)}
                          className="w-9 h-9 object-contain drop-shadow"
                        />
                      ) : (
                        <Users className="w-6 h-6 text-emerald-300 drop-shadow-[0_0_6px_rgba(52,211,153,0.7)]" />
                      )}
                    </span>
                  </button>
                </div>
              )}

              {activeDockMenu === btn.id && btn.id === 'shop' && (
                <div className="absolute bottom-[74px] right-1/2 translate-x-[22px] flex flex-col items-end gap-2 pb-1 z-30">
                  {[
                    { label: tr(lang, 'Tienda Oficial'), key: 'M', iconUrl: assets.dockIconUrls.shop, action: () => onOpenModal('shop') },
                    { label: tr(lang, 'Market'), key: 'U', iconUrl: assets.dockIconUrls.sub_market, action: () => onOpenModal('market') },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        onToggleDockMenu(null);
                        item.action();
                      }}
                      className="flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="hud-panel rounded-full px-3 py-1 text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap group-hover:border-cyan-300">
                        <span>{item.label}</span>
                        <span className="font-mono-num text-[10px] bg-slate-900 border border-slate-600 px-1.5 rounded text-cyan-300">
                          {item.key}
                        </span>
                      </span>
                      <span className="w-11 h-11 rounded-full hud-panel border-cyan-400 flex items-center justify-center overflow-hidden p-1 group-hover:scale-105 transition-transform shrink-0">
                        <img src={item.iconUrl} alt={item.label} className="w-9 h-9 object-contain drop-shadow" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeDockMenu === btn.id && btn.id === 'city' && (
                <div className="absolute bottom-[74px] right-1/2 translate-x-[22px] flex flex-col items-end gap-2 pb-1 z-30">
                  {[
                    {
                      label: activeProfession
                        ? `Profesión: ${PROFESSION_META[activeProfession].shortName}`
                        : 'Profesión',
                      key: professionCraftJob
                        ? (() => {
                            const remSec = Math.max(
                              0,
                              Math.ceil((professionCraftJob.completesAt - nowMs) / 1000)
                            );
                            if (remSec <= 0) return '¡Listo!';
                            const mm = Math.floor(remSec / 60);
                            const ss = remSec % 60;
                            return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
                          })()
                        : activeProfession
                          ? 'Activa'
                          : playerLevel < PROFESSION_MIN_TRAINER_LEVEL
                            ? `Nv.${PROFESSION_MIN_TRAINER_LEVEL}`
                            : 'Gremio',
                      iconUrl: activeProfession
                        ? assets.professionIconUrls[activeProfession]
                        : assets.professionIconUrls.guild,
                      isProfession: true,
                      action: () => onOpenModal('professions'),
                    },
                    { label: 'Tienda Pokémon', key: 'M', iconUrl: assets.dockIconUrls.shop, action: () => onOpenModal('shop') },
                    { label: tr(lang, 'Market'), key: 'U', iconUrl: assets.dockIconUrls.sub_market, action: () => onOpenModal('market') },
                    {
                      label: 'Centro de Curación',
                      key: 'H',
                      iconUrl: assets.dockIconUrls.sub_heal,
                      action: () => {
                        onTeleportZone('villa_brisa');
                        onHealTeam();
                      },
                    },
                    { label: 'Villa Brisa', key: 'C', iconUrl: assets.dockIconUrls.sub_village, action: () => onTeleportZone('villa_brisa') },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        onToggleDockMenu(null);
                        item.action();
                      }}
                      className="flex items-center gap-2 group cursor-pointer"
                    >
                      <span
                        className={`hud-panel rounded-full px-3 py-1 text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap ${
                          'isProfession' in item && item.isProfession
                            ? 'border-emerald-400/75 group-hover:border-emerald-300'
                            : 'group-hover:border-cyan-300'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          className={`font-mono-num text-[10px] border px-1.5 rounded ${
                            'isProfession' in item && item.isProfession
                              ? activeProfession
                                ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-300 font-bold'
                                : playerLevel < PROFESSION_MIN_TRAINER_LEVEL
                                  ? 'bg-amber-950/90 border-amber-400/60 text-amber-300 font-bold'
                                  : 'bg-cyan-950/90 border-cyan-400/60 text-cyan-200 font-bold'
                              : 'bg-slate-900 border-slate-600 text-cyan-300'
                          }`}
                        >
                          {item.key}
                        </span>
                      </span>
                      <span
                        className={`w-11 h-11 rounded-full hud-panel flex items-center justify-center overflow-hidden p-1 group-hover:scale-105 transition-transform shrink-0 ${
                          'isProfession' in item && item.isProfession
                            ? 'border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                            : 'border-cyan-400'
                        }`}
                      >
                        <img src={item.iconUrl} alt={item.label} className="w-9 h-9 object-contain drop-shadow" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeDockMenu === btn.id && btn.id === 'compete' && (
                <div className="absolute bottom-[74px] right-1/2 translate-x-[22px] flex flex-col items-end gap-2 pb-1 z-30">
                  {[
                    { label: 'Clan', key: 'K', iconUrl: assets.dockIconUrls.sub_clan, action: () => onOpenModal('clan') },
                    { label: 'Gremio', key: '9', iconUrl: assets.dockIconUrls.sub_guild, action: () => onOpenModal('guild') },
                    { label: 'Ranking', key: 'R', iconUrl: assets.dockIconUrls.sub_ranking, action: () => onOpenModal('compete', 'ranking') },
                    { label: 'Liga Pokémon', key: 'B', iconUrl: assets.dockIconUrls.sub_league, action: () => onOpenModal('compete', 'league') },
                    { label: 'Arena', key: 'Y', iconUrl: assets.dockIconUrls.sub_arena, action: () => onOpenModal('compete', 'arena') },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        onToggleDockMenu(null);
                        item.action();
                      }}
                      className="flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="hud-panel rounded-full px-3 py-1 text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap group-hover:border-cyan-300">
                        <span>{item.label}</span>
                        <span className="font-mono-num text-[10px] bg-slate-900 border border-slate-600 px-1.5 rounded text-cyan-300">
                          {item.key}
                        </span>
                      </span>
                      <span className="w-11 h-11 rounded-full hud-panel border-cyan-400 flex items-center justify-center overflow-hidden p-1 group-hover:scale-105 transition-transform shrink-0">
                        <img src={item.iconUrl} alt={item.label} className="w-9 h-9 object-contain drop-shadow" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeDockMenu === btn.id && btn.id === 'pass' && (
                <div className="absolute bottom-[74px] right-1/2 translate-x-[22px] flex flex-col items-end gap-2 pb-1 z-30">
                  {[
                    {
                      label: tr(lang, 'Misiones y Medallas'),
                      key: 'J',
                      iconUrl: assets.dockIconUrls.sub_missions,
                      badge: missionsSummary?.claimableCount ?? 0,
                      action: () => onOpenModal('missions'),
                    },
                    {
                      label: tr(lang, 'Pase de Temporada'),
                      key: 'P',
                      iconUrl: assets.dockIconUrls.pass,
                      badge: claimablePassCount,
                      action: () => onOpenModal('battlepass'),
                    },
                    {
                      label: tr(lang, 'VIP'),
                      key: 'V',
                      iconUrl: assets.dockIconUrls.sub_vip,
                      badge: canClaimVipDaily ? 1 : 0,
                      action: () => onOpenModal('vip'),
                    },
                    {
                      label: tr(lang, 'Votar (24h)', 'Votar (24h)'),
                      key: 'O',
                      iconUrl: assets.dockIconUrls.sub_vote,
                      badge: canVoteTopIdle ? 1 : 0,
                      action: () => onOpenModal('vote'),
                    },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        onToggleDockMenu(null);
                        item.action();
                      }}
                      className="flex items-center gap-2 group cursor-pointer"
                    >
                      <span className="hud-panel rounded-full px-3 py-1 text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap group-hover:border-amber-300">
                        <span>{item.label}</span>
                        {item.badge > 0 && (
                          <span className="font-mono-num text-[10px] bg-rose-500 border border-slate-950 px-1.5 rounded-full text-white font-extrabold">
                            {item.badge}
                          </span>
                        )}
                        <span className="font-mono-num text-[10px] bg-slate-900 border border-slate-600 px-1.5 rounded text-cyan-300">
                          {item.key}
                        </span>
                      </span>
                      <span className="w-11 h-11 rounded-full hud-panel border-amber-400 flex items-center justify-center overflow-hidden p-1 group-hover:scale-105 transition-transform shrink-0">
                        <img src={item.iconUrl} alt={item.label} className="w-9 h-9 object-contain drop-shadow" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <button
                onClick={btn.onClick}
                className="flex flex-col items-center gap-0.5 cursor-pointer group"
              >
                <div
                  className={`relative w-[52px] h-[52px] rounded-full hud-panel flex items-center justify-center p-1 transition-all group-hover:scale-105 ${
                    btn.active ? 'ring-2 ring-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.5)]' : ''
                  }`}
                >
                  <img
                    src={btn.iconUrl}
                    alt={btn.label}
                    className="w-10 h-10 object-contain drop-shadow"
                  />
                  {btn.badgeCount > 0 ? (
                    <span className="font-mono-num absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 border border-slate-950 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
                      {btn.badgeCount > 9 ? '9+' : btn.badgeCount}
                    </span>
                  ) : btn.redDot ? (
                    <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-slate-950 shadow" />
                  ) : null}
                </div>
                <span className="text-[9px] font-bold tracking-wide text-slate-200 drop-shadow">
                  {btn.label}
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => onOpenModal('settings')}
        className="pointer-events-auto lg:hidden fixed bottom-20 left-3 w-9 h-9 rounded-full hud-panel flex items-center justify-center text-cyan-300"
        title="Controles"
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      {inspectedLinkedPokemon && (() => {
        const lp = inspectedLinkedPokemon;
        const sp = POKEMON_BY_SLUG[lp.speciesSlug];
        const rarityMeta = RARITY_CONFIG[lp.rarity];
        const ballMeta = BALL_CONFIG[lp.caughtBall];
        const berryDef =
          lp.berry && lp.berry in BERRIES_CATALOG
            ? BERRIES_CATALOG[lp.berry as BerryId]
            : null;
        return (
          <div
            className="pointer-events-auto fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setInspectedLinkedPokemon(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="modal-frame w-full max-w-lg rounded-2xl overflow-hidden border border-cyan-400/50 bg-[#071830] shadow-2xl"
            >
              <div className="px-4 py-3 border-b border-cyan-500/35 bg-[#061529] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={assets.itemUrls[lp.caughtBall]}
                    alt={ballMeta.label}
                    className="w-5 h-5 object-contain pixelated shrink-0"
                  />
                  <span className="font-display font-extrabold text-sm text-white truncate">
                    Pokémon Linkeado · {lp.nickname}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedLinkedPokemon(null)}
                  className="w-7 h-7 rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                <div className="flex items-center gap-4 p-3 rounded-xl bg-[#0a2140] border border-cyan-500/35">
                  <div className="relative w-24 h-24 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-center shrink-0">
                    {lp.isShiny && (
                      <div className="absolute inset-2 rounded-full bg-amber-400/20 blur-md" />
                    )}
                    <img
                      src={getPokemonAnimUrl(lp.speciesSlug, lp.isShiny)}
                      alt={lp.nickname}
                      className="relative z-10 w-20 h-20 object-contain pixelated"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-extrabold text-lg text-amber-300 truncate">
                        {lp.nickname}
                      </span>
                      <span className="font-mono-num px-2 py-0.5 rounded bg-sky-700/80 text-white text-xs font-bold shrink-0">
                        Nv.{lp.level}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      {sp ? `${sp.name} · ${sp.dexNum}` : lp.speciesSlug} ·{' '}
                      <span className="text-cyan-300 font-semibold">{lp.role}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1 text-[10px] font-bold">
                      {sp?.elements.map((el) => (
                        <span
                          key={el}
                          className={`px-1.5 py-0.5 rounded text-white ${ELEMENT_COLORS[el].bg}`}
                        >
                          {el}
                        </span>
                      ))}
                      <span className={`px-1.5 py-0.5 rounded border ${rarityMeta.badgeClass}`}>
                        {rarityMeta.label} (+{lp.rarityBonusPct}%)
                      </span>
                      {lp.isShiny && (
                        <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-300 to-cyan-300 text-slate-950 font-extrabold">
                          Shiny
                        </span>
                      )}
                      {lp.hasRainbowGlow && (
                        <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-400 text-slate-950 font-extrabold">
                          Rainbow
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 pt-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < lp.stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-600 fill-slate-700/50'
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-[10px] text-slate-300 font-semibold">
                        · Genética {lp.geneticsPct}% · {lp.nature}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  {(
                    [
                      ['PS', lp.stats.ps, lp.ivs.ps],
                      ['ATQ', lp.stats.atk, lp.ivs.atk],
                      ['DEF', lp.stats.def, lp.ivs.def],
                      ['AT.ESP', lp.stats.spAtk, lp.ivs.spAtk],
                      ['DEF.ESP', lp.stats.spDef, lp.ivs.spDef],
                      ['VEL', lp.stats.vel, lp.ivs.vel],
                    ] as const
                  ).map(([label, val, iv]) => (
                    <div
                      key={label}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0a2140] border border-cyan-500/25 flex items-center justify-between"
                    >
                      <span className="text-[10px] font-bold text-slate-300">{label}</span>
                      <div className="text-right font-mono-num">
                        <span className="font-extrabold text-emerald-300">{val}</span>
                        <span className="text-[9px] text-slate-400 ml-1">({iv})</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950/75 border border-white/10 text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Poder Total:</span>
                    <strong className="font-mono-num text-amber-300">
                      {lp.powerTotal.toLocaleString('es-ES')}
                    </strong>
                  </span>
                  <span className="text-slate-300 text-[11px]">
                    Ball: <strong className="text-white">{ballMeta.label}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#0a2140] border border-cyan-500/25 space-y-1.5">
                    <div className="text-[10px] font-bold text-cyan-300 uppercase">
                      Objetos y Baya
                    </div>
                    {lp.equippedItems.filter(Boolean).length === 0 && !berryDef ? (
                      <div className="text-[11px] text-slate-400">Sin equipamiento</div>
                    ) : (
                      <div className="space-y-1">
                        {lp.equippedItems.map((itemId, idx) => {
                          if (!itemId || !(itemId in HELD_ITEMS_CATALOG)) return null;
                          const heldKey = itemId as HeldItemId;
                          const def = HELD_ITEMS_CATALOG[heldKey];
                          return (
                            <div key={`${itemId}-${idx}`} className="flex items-center gap-1.5 text-[11px]">
                              <img
                                src={assets.heldUrls[heldKey]}
                                alt={def.name}
                                className="w-4 h-4 object-contain shrink-0"
                              />
                              <span className="text-white font-semibold truncate">{def.name}</span>
                            </div>
                          );
                        })}
                        {berryDef && (
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <img
                              src={assets.berryUrls[berryDef.id]}
                              alt={berryDef.name}
                              className="w-4 h-4 object-contain shrink-0"
                            />
                            <span className="text-emerald-300 font-semibold truncate">
                              {berryDef.name}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#0a2140] border border-cyan-500/25 space-y-1.5">
                    <div className="text-[10px] font-bold text-cyan-300 uppercase flex items-center gap-1">
                      <Swords className="w-3 h-3" /> MTs Equipadas
                    </div>
                    {lp.equippedTms.filter(Boolean).length === 0 ? (
                      <div className="text-[11px] text-slate-400">Solo movimientos base</div>
                    ) : (
                      <div className="space-y-1">
                        {lp.equippedTms.slice(0, 4).map((tmId, idx) => {
                          if (!tmId) return null;
                          const tm = TM_BY_ID[tmId];
                          if (!tm) return null;
                          return (
                            <div key={`${tmId}-${idx}`} className="flex items-center justify-between gap-1.5 text-[11px]">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <img
                                  src={resolveSkillIconUrl(assets, tm.id, tm.element)}
                                  alt={tm.name}
                                  className="w-4 h-4 object-cover rounded shrink-0"
                                />
                                <span className="text-white font-semibold truncate">
                                  {tm.code} {tm.name}
                                </span>
                              </div>
                              <span className="font-mono-num text-[10px] font-bold text-cyan-300 shrink-0">
                                {tm.cooldown}s
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
