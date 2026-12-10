import crypto from 'node:crypto';
import express from 'express';
import fs from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { WebSocket, WebSocketServer } from 'ws';

interface PlayerPresence {
  sessionId: string;
  name: string;
  level: number;
  gender: 'male' | 'female';
  outfit: string;
  aura: string;
  vipTier: string | null;
  clanBadge: { name: string; tag: string; emblem: string } | null;
  zoneId: string;
  x: number;
  y: number;
  facing: 'down' | 'up' | 'left' | 'right';
  isMoving: boolean;
  companionSlug: string | null;
  companionShiny: boolean;
  mountId?: string;
  mountColor?: string;
  speechText?: string;
  speechUntil?: number;
  accountKey?: string;
  updatedAt: number;
}

interface GlobalChatMsg {
  id: string;
  author: string;
  channel: 'Sistema' | 'Global' | 'Botín' | 'Clan';
  text: string;
  timestamp: string;
  vipTier?: string | null;
  clanId?: string;
  clanTag?: string;
  linkedPokemon?: unknown;
}

interface ServerBossLeaderboardEntry {
  trainerId: string;
  name: string;
  damage: number;
  hits: number;
  isPlayer: boolean;
  outfit: string;
  gender: 'male' | 'female';
  vipTier: string | null;
  clanTag?: string;
}

interface ServerBossNpcState {
  id: string;
  name: string;
  level: number;
  x: number;
  y: number;
  gender: 'male' | 'female';
  outfit: string;
  companionSlug: string;
  companionShiny: boolean;
  element: string;
  nextAttackAt: number;
}

interface ServerWorldBossState {
  cycleKey: string;
  rotationIndex: number;
  bossSlug: string;
  bossName: string;
  bossLevel: number;
  bossHp: number;
  bossMaxHp: number;
  status: 'idle' | 'pre5' | 'pre1' | 'active' | 'ended';
  scheduledStartAt: number;
  endedAt?: number;
  includeNpcs: boolean;
  winnerSessionId?: string;
  winnerName?: string;
  winnerCaptured?: boolean;
  leaderboard: ServerBossLeaderboardEntry[];
}

const WORLD_BOSS_ROTATION = [
  { slug: 'articuno', name: 'Articuno' },
  { slug: 'zapdos', name: 'Zapdos' },
  { slug: 'moltres', name: 'Moltres' },
  { slug: 'mewtwo', name: 'Mewtwo' },
  { slug: 'mew', name: 'Mew' },
  { slug: 'raikou', name: 'Raikou' },
  { slug: 'entei', name: 'Entei' },
  { slug: 'suicune', name: 'Suicune' },
  { slug: 'lugia', name: 'Lugia' },
  { slug: 'ho-oh', name: 'Ho-Oh' },
  { slug: 'celebi', name: 'Celebi' },
  { slug: 'regirock', name: 'Regirock' },
  { slug: 'regice', name: 'Regice' },
  { slug: 'registeel', name: 'Registeel' },
  { slug: 'latias', name: 'Latias' },
  { slug: 'latios', name: 'Latios' },
  { slug: 'kyogre', name: 'Kyogre' },
  { slug: 'groudon', name: 'Groudon' },
  { slug: 'rayquaza', name: 'Rayquaza' },
  { slug: 'jirachi', name: 'Jirachi' },
  { slug: 'deoxys', name: 'Deoxys' },
] as const;

const WORLD_BOSS_DAILY_HOURS = [12, 20] as const;
const WORLD_BOSS_PRE5_MS = 5 * 60_000;
const WORLD_BOSS_PRE1_MS = 60_000;
const WORLD_BOSS_ACTIVE_WINDOW_MS = 15 * 60_000;
const WORLD_BOSS_DEFAULT_LEVEL = 250;
const WORLD_BOSS_BASE_HP = 440_000;
const PRESENCE_STALE_MS = 120_000;

const PORT = Number(process.env.PORT) || 3000;
const isProd =
  process.env.NODE_ENV === 'production' ||
  process.env.npm_lifecycle_event === 'start';

const connectedPlayers = new Map<string, PlayerPresence>();
const socketToSession = new Map<WebSocket, string>();
const socketClanMap = new Map<WebSocket, string>();
const globalChatHistory: GlobalChatMsg[] = [];
const globalChatIds = new Set<string>();
const clanChatHistoryByClan = new Map<string, GlobalChatMsg[]>();
const clanChatIdsByClan = new Map<string, Set<string>>();

let villaBroadcastTimer: ReturnType<typeof setTimeout> | null = null;
let lastVillaBroadcastAt = 0;
let bossRosterBroadcastTimer: ReturnType<typeof setTimeout> | null = null;
let lastBossRosterBroadcastAt = 0;
let worldBossBroadcastTimer: ReturnType<typeof setTimeout> | null = null;
let lastWorldBossBroadcastAt = 0;
let worldBossResetTimer: ReturnType<typeof setTimeout> | null = null;

let worldBossRotationIndex = 0;
const completedBossCycles: string[] = [];
let lastBossAnnouncementKey = '';
let npcRaiders: ServerBossNpcState[] = [];
let lastBroadcastedOnlineCount = -1;

function buildBossCycleKey(d: Date, hour: number): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}-${String(hour).padStart(2, '0')}`;
}

function computeBossSchedule(nowMs: number, rotIdx: number) {
  const completed = new Set(completedBossCycles);
  const baseDate = new Date(nowMs);
  baseDate.setHours(0, 0, 0, 0);

  const candidates: { cycleKey: string; startAt: number }[] = [];
  for (let dayOffset = 0; dayOffset <= 1; dayOffset++) {
    const dayDate = new Date(baseDate.getTime() + dayOffset * 86_400_000);
    for (const h of WORLD_BOSS_DAILY_HOURS) {
      const slot = new Date(dayDate);
      slot.setHours(h, 0, 0, 0);
      candidates.push({
        cycleKey: buildBossCycleKey(slot, h),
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

  const safeIdx = rotIdx % WORLD_BOSS_ROTATION.length;
  const bossMeta = WORLD_BOSS_ROTATION[safeIdx] ?? WORLD_BOSS_ROTATION[3];
  const deltaToStart = chosen.startAt - nowMs;

  let status: ServerWorldBossState['status'] = 'idle';
  if (nowMs >= chosen.startAt && nowMs <= chosen.startAt + WORLD_BOSS_ACTIVE_WINDOW_MS) {
    status = 'active';
  } else if (deltaToStart > 0 && deltaToStart <= WORLD_BOSS_PRE1_MS) {
    status = 'pre1';
  } else if (deltaToStart > WORLD_BOSS_PRE1_MS && deltaToStart <= WORLD_BOSS_PRE5_MS) {
    status = 'pre5';
  }

  return {
    cycleKey: chosen.cycleKey,
    rotationIndex: safeIdx,
    bossSlug: bossMeta.slug,
    bossName: bossMeta.name,
    status,
    scheduledStartAt: chosen.startAt,
  };
}

function createServerNpcRaiders(): ServerBossNpcState[] {
  const now = Date.now();
  return [
    {
      id: 'raider_red',
      name: 'Red_Kanto',
      level: 235,
      x: 735,
      y: 475,
      gender: 'male',
      outfit: 'royal',
      companionSlug: 'charizard',
      companionShiny: true,
      element: 'FUEGO',
      nextAttackAt: now + 1100,
    },
    {
      id: 'raider_lance',
      name: 'Lance_Dragon',
      level: 239,
      x: 1065,
      y: 475,
      gender: 'male',
      outfit: 'astronaut',
      companionSlug: 'dragonite',
      companionShiny: false,
      element: 'DRAGÓN',
      nextAttackAt: now + 1500,
    },
    {
      id: 'raider_cintia',
      name: 'Cintia_Shiny',
      level: 242,
      x: 745,
      y: 635,
      gender: 'female',
      outfit: 'pikachu_hoodie',
      companionSlug: 'tyranitar',
      companionShiny: true,
      element: 'ROCA',
      nextAttackAt: now + 1850,
    },
    {
      id: 'raider_misty',
      name: 'Misty_Celeste',
      level: 237,
      x: 1055,
      y: 635,
      gender: 'female',
      outfit: 'poke_ace',
      companionSlug: 'gyarados',
      companionShiny: true,
      element: 'AGUA',
      nextAttackAt: now + 2200,
    },
  ];
}

const initialBossSched = computeBossSchedule(Date.now(), worldBossRotationIndex);
let serverWorldBoss: ServerWorldBossState = {
  ...initialBossSched,
  bossLevel: WORLD_BOSS_DEFAULT_LEVEL,
  bossHp: WORLD_BOSS_BASE_HP,
  bossMaxHp: WORLD_BOSS_BASE_HP,
  includeNpcs: true,
  leaderboard: [],
};

function getOnlinePlayerCount(): number {
  const now = Date.now();
  const activeAccountKeys = new Set<string>();
  for (const [sid, p] of connectedPlayers.entries()) {
    if (now - p.updatedAt > PRESENCE_STALE_MS) {
      connectedPlayers.delete(sid);
      continue;
    }
    if (p.accountKey) {
      activeAccountKeys.add(p.accountKey.toLowerCase());
    }
  }
  let afkOnlyCount = 0;
  for (const [accKey, rec] of afkCheckpoints.entries()) {
    if (
      rec.autoHuntActive &&
      !NON_AFK_HUNT_ZONES.has(rec.zoneId) &&
      now - rec.lastHeartbeatAt <= MAX_AFK_HUNT_SECONDS * 1000 &&
      !activeAccountKeys.has(accKey.toLowerCase())
    ) {
      afkOnlyCount += 1;
    }
  }
  return connectedPlayers.size + afkOnlyCount;
}

function getZonePlayers(zoneId: string): PlayerPresence[] {
  const now = Date.now();
  const list: PlayerPresence[] = [];
  for (const [sid, p] of connectedPlayers.entries()) {
    if (now - p.updatedAt > PRESENCE_STALE_MS) {
      connectedPlayers.delete(sid);
      continue;
    }
    if (p.zoneId === zoneId) {
      list.push(p);
    }
  }
  return list;
}

function getVillaPlayers(): PlayerPresence[] {
  return getZonePlayers('villa_brisa');
}

function getBossArenaPlayers(): PlayerPresence[] {
  return getZonePlayers('world_boss_arena');
}

function getPublicWorldBossState() {
  const sortedBoard = [...serverWorldBoss.leaderboard].sort((a, b) => b.damage - a.damage);
  return {
    cycleKey: serverWorldBoss.cycleKey,
    rotationIndex: serverWorldBoss.rotationIndex,
    bossSlug: serverWorldBoss.bossSlug,
    bossName: serverWorldBoss.bossName,
    bossLevel: serverWorldBoss.bossLevel,
    bossHp: serverWorldBoss.bossHp,
    bossMaxHp: serverWorldBoss.bossMaxHp,
    status: serverWorldBoss.status,
    scheduledStartAt: serverWorldBoss.scheduledStartAt,
    endedAt: serverWorldBoss.endedAt,
    includeNpcs: serverWorldBoss.includeNpcs,
    raiderCount: getBossArenaPlayers().length,
    winnerSessionId: serverWorldBoss.winnerSessionId,
    winnerName: serverWorldBoss.winnerName,
    winnerCaptured: serverWorldBoss.winnerCaptured,
    isAuthoritative: true,
    leaderboard: sortedBoard,
  };
}

function broadcastJson(wss: WebSocketServer, payload: unknown) {
  const encoded = JSON.stringify(payload);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(encoded);
    }
  }
}

function broadcastOnlineCountIfChanged(wss: WebSocketServer, force = false) {
  const onlineCount = getOnlinePlayerCount();
  if (!force && onlineCount === lastBroadcastedOnlineCount) return;
  lastBroadcastedOnlineCount = onlineCount;
  broadcastJson(wss, {
    type: 'world:online_count',
    onlineCount,
  });
}

function pushServerGlobalChat(
  wss: WebSocketServer,
  author: string,
  text: string,
  channel: GlobalChatMsg['channel'] = 'Global'
) {
  const id = `srv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const entry: GlobalChatMsg = {
    id,
    author,
    channel,
    text,
    timestamp: new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
  if (channel === 'Global') {
    globalChatIds.add(id);
    globalChatHistory.push(entry);
    if (globalChatHistory.length > 250) {
      const dropped = globalChatHistory.shift();
      if (dropped) globalChatIds.delete(dropped.id);
    }
  }
  broadcastJson(wss, {
    type: 'chat:global',
    message: entry,
  });
}

function scheduleVillaRosterBroadcast(wss: WebSocketServer, immediate = false) {
  const now = Date.now();
  const emitNow = () => {
    villaBroadcastTimer = null;
    lastVillaBroadcastAt = Date.now();
    broadcastJson(wss, {
      type: 'villa:roster',
      players: getVillaPlayers(),
    });
  };

  if (immediate || now - lastVillaBroadcastAt >= 65) {
    if (villaBroadcastTimer) {
      clearTimeout(villaBroadcastTimer);
      villaBroadcastTimer = null;
    }
    emitNow();
    return;
  }

  if (!villaBroadcastTimer) {
    villaBroadcastTimer = setTimeout(emitNow, Math.max(16, 65 - (now - lastVillaBroadcastAt)));
  }
}

function scheduleBossArenaRosterBroadcast(wss: WebSocketServer, immediate = false) {
  const now = Date.now();
  const emitNow = () => {
    bossRosterBroadcastTimer = null;
    lastBossRosterBroadcastAt = Date.now();
    broadcastJson(wss, {
      type: 'world_boss:roster',
      players: getBossArenaPlayers(),
    });
  };

  if (immediate || now - lastBossRosterBroadcastAt >= 70) {
    if (bossRosterBroadcastTimer) {
      clearTimeout(bossRosterBroadcastTimer);
      bossRosterBroadcastTimer = null;
    }
    emitNow();
    return;
  }

  if (!bossRosterBroadcastTimer) {
    bossRosterBroadcastTimer = setTimeout(
      emitNow,
      Math.max(16, 70 - (now - lastBossRosterBroadcastAt))
    );
  }
}

function scheduleWorldBossBroadcast(wss: WebSocketServer, immediate = false) {
  const now = Date.now();
  const emitNow = () => {
    worldBossBroadcastTimer = null;
    lastWorldBossBroadcastAt = Date.now();
    broadcastJson(wss, {
      type: 'world_boss:state',
      worldBoss: getPublicWorldBossState(),
    });
  };

  if (immediate || now - lastWorldBossBroadcastAt >= 110) {
    if (worldBossBroadcastTimer) {
      clearTimeout(worldBossBroadcastTimer);
      worldBossBroadcastTimer = null;
    }
    emitNow();
    return;
  }

  if (!worldBossBroadcastTimer) {
    worldBossBroadcastTimer = setTimeout(
      emitNow,
      Math.max(16, 110 - (now - lastWorldBossBroadcastAt))
    );
  }
}

function resolveWorldBossDefeat(wss: WebSocketServer) {
  if (serverWorldBoss.status === 'ended') return;
  const now = Date.now();
  const sorted = [...serverWorldBoss.leaderboard].sort((a, b) => b.damage - a.damage);
  const topWinner = sorted[0];
  const winnerCaptured = topWinner?.isPlayer ? Math.random() <= 0.68 : false;

  serverWorldBoss = {
    ...serverWorldBoss,
    bossHp: 0,
    status: 'ended',
    endedAt: now,
    winnerSessionId: topWinner?.trainerId,
    winnerName: topWinner?.name ?? 'Aliado',
    winnerCaptured,
    leaderboard: sorted,
  };

  if (!completedBossCycles.includes(serverWorldBoss.cycleKey)) {
    completedBossCycles.push(serverWorldBoss.cycleKey);
    if (completedBossCycles.length > 24) completedBossCycles.shift();
  }
  worldBossRotationIndex = (worldBossRotationIndex + 1) % WORLD_BOSS_ROTATION.length;

  const summary = getPublicWorldBossState();
  broadcastJson(wss, {
    type: 'world_boss:resolved',
    worldBoss: summary,
  });
  scheduleWorldBossBroadcast(wss, true);

  pushServerGlobalChat(
    wss,
    'Evento Boss',
    `¡${serverWorldBoss.bossName} Legendario Shiny derrotado! Top #1: ${
      serverWorldBoss.winnerName ?? 'Entrenador'
    } (${
      winnerCaptured ? '¡Capturó al Legendario Shiny!' : 'El Legendario escapó'
    }). Todos regresan a Villa Brisa.`,
    'Global'
  );

  if (worldBossResetTimer) {
    clearTimeout(worldBossResetTimer);
  }
  worldBossResetTimer = setTimeout(() => {
    worldBossResetTimer = null;
    const nextSched = computeBossSchedule(Date.now(), worldBossRotationIndex);
    npcRaiders = nextSched.status === 'active' ? createServerNpcRaiders() : [];
    serverWorldBoss = {
      ...nextSched,
      bossLevel: WORLD_BOSS_DEFAULT_LEVEL,
      bossHp: WORLD_BOSS_BASE_HP,
      bossMaxHp: WORLD_BOSS_BASE_HP,
      includeNpcs: true,
      leaderboard: [],
    };
    scheduleWorldBossBroadcast(wss, true);
    scheduleBossArenaRosterBroadcast(wss, true);
  }, 2600);
}

interface ServerAfkCheckpoint {
  accountKey: string;
  zoneId: string;
  autoHuntActive: boolean;
  lastHeartbeatAt: number;
  updatedAt: number;
}

const MAX_AFK_HUNT_SECONDS = 4 * 3600;
const MIN_AFK_CLAIM_SECONDS = 10;
const AFK_DATA_DIR = path.resolve(process.cwd(), '.data');
const AFK_STORE_FILE = path.resolve(AFK_DATA_DIR, 'afk_checkpoints.json');
const ACCOUNT_KEY_PATTERN = /^[a-zA-Z0-9_.:-]{2,64}$/;
const ZONE_ID_PATTERN = /^[a-zA-Z0-9_-]{2,48}$/;
const NON_AFK_HUNT_ZONES = new Set(['villa_brisa', 'world_boss_arena']);
const afkCheckpoints = new Map<string, ServerAfkCheckpoint>();
let afkPersistTimer: ReturnType<typeof setTimeout> | null = null;

function sanitizeAccountKey(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!ACCOUNT_KEY_PATTERN.test(trimmed)) return null;
  return trimmed.toLowerCase();
}

function sanitizeZoneId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!ZONE_ID_PATTERN.test(trimmed)) return null;
  return trimmed;
}

function loadAfkCheckpointsFromDisk() {
  try {
    if (!AFK_STORE_FILE.startsWith(AFK_DATA_DIR + path.sep)) return;
    if (!fs.existsSync(AFK_STORE_FILE)) return;
    const raw = fs.readFileSync(AFK_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, ServerAfkCheckpoint>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, rec] of Object.entries(parsed)) {
      const safeKey = sanitizeAccountKey(k);
      const safeZone = sanitizeZoneId(rec?.zoneId);
      if (
        safeKey &&
        safeZone &&
        rec &&
        typeof rec.lastHeartbeatAt === 'number' &&
        Number.isFinite(rec.lastHeartbeatAt)
      ) {
        afkCheckpoints.set(safeKey, {
          accountKey: safeKey,
          zoneId: safeZone,
          autoHuntActive: Boolean(rec.autoHuntActive),
          lastHeartbeatAt: rec.lastHeartbeatAt,
          updatedAt:
            typeof rec.updatedAt === 'number' ? rec.updatedAt : rec.lastHeartbeatAt,
        });
      }
    }
  } catch {
    // Ignore corrupted checkpoint file on boot
  }
}

function schedulePersistAfkCheckpoints(immediate = false) {
  const writeNow = () => {
    afkPersistTimer = null;
    try {
      if (!AFK_STORE_FILE.startsWith(AFK_DATA_DIR + path.sep)) return;
      if (!fs.existsSync(AFK_DATA_DIR)) {
        fs.mkdirSync(AFK_DATA_DIR, { recursive: true });
      }
      const out: Record<string, ServerAfkCheckpoint> = {};
      for (const [k, v] of afkCheckpoints.entries()) {
        out[k] = v;
      }
      fs.writeFileSync(AFK_STORE_FILE, JSON.stringify(out), 'utf8');
    } catch {
      // Ignore disk write failure
    }
  };
  if (immediate) {
    if (afkPersistTimer) {
      clearTimeout(afkPersistTimer);
      afkPersistTimer = null;
    }
    writeNow();
    return;
  }
  if (!afkPersistTimer) {
    afkPersistTimer = setTimeout(writeNow, 1500);
  }
}

loadAfkCheckpointsFromDisk();

interface TopIdlePendingReward {
  voteId: string;
  confirmedAt: number;
  gems: number;
  boosts: string[];
}

interface TopIdleVoteRecord {
  playerKey: string;
  playerName: string;
  lastConfirmedAt: number;
  lastClaimedAt: number;
  totalVotes: number;
  pendingReward: TopIdlePendingReward | null;
  seenVoteIds: string[];
}

const TOPIDLE_VOTE_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const TOPIDLE_REWARD_GEMS = 10;
const TOPIDLE_REWARD_BOOSTS = [
  'boost_poke_exp_1h',
  'boost_trainer_exp_1h',
  'boost_capture_40_1h',
];
const TOPIDLE_STORE_FILE = path.resolve(AFK_DATA_DIR, 'topidle_votes.json');
const TOPIDLE_IDENTIFIER_PATTERN = /^[\p{L}\p{N}_ .:-]{2,32}$/u;
const topIdleVotes = new Map<string, TopIdleVoteRecord>();
let topIdlePersistTimer: ReturnType<typeof setTimeout> | null = null;

function sanitizeTopIdleIdentifier(
  raw: unknown
): { key: string; displayName: string } | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!TOPIDLE_IDENTIFIER_PATTERN.test(trimmed)) return null;
  return {
    key: trimmed.toLowerCase(),
    displayName: trimmed.slice(0, 32),
  };
}

function loadTopIdleVotesFromDisk() {
  try {
    if (!TOPIDLE_STORE_FILE.startsWith(AFK_DATA_DIR + path.sep)) return;
    if (!fs.existsSync(TOPIDLE_STORE_FILE)) return;
    const raw = fs.readFileSync(TOPIDLE_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, TopIdleVoteRecord>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, rec] of Object.entries(parsed)) {
      const safe = sanitizeTopIdleIdentifier(rec?.playerName ?? k);
      if (!safe || !rec || typeof rec !== 'object') continue;
      topIdleVotes.set(safe.key, {
        playerKey: safe.key,
        playerName: safe.displayName,
        lastConfirmedAt:
          typeof rec.lastConfirmedAt === 'number' && Number.isFinite(rec.lastConfirmedAt)
            ? rec.lastConfirmedAt
            : 0,
        lastClaimedAt:
          typeof rec.lastClaimedAt === 'number' && Number.isFinite(rec.lastClaimedAt)
            ? rec.lastClaimedAt
            : 0,
        totalVotes:
          typeof rec.totalVotes === 'number' && Number.isFinite(rec.totalVotes)
            ? Math.max(0, Math.floor(rec.totalVotes))
            : 0,
        pendingReward:
          rec.pendingReward &&
          typeof rec.pendingReward === 'object' &&
          typeof rec.pendingReward.voteId === 'string' &&
          typeof rec.pendingReward.confirmedAt === 'number'
            ? {
                voteId: rec.pendingReward.voteId.slice(0, 80),
                confirmedAt: rec.pendingReward.confirmedAt,
                gems: TOPIDLE_REWARD_GEMS,
                boosts: [...TOPIDLE_REWARD_BOOSTS],
              }
            : null,
        seenVoteIds: Array.isArray(rec.seenVoteIds)
          ? rec.seenVoteIds.filter((id): id is string => typeof id === 'string').slice(-20)
          : [],
      });
    }
  } catch {
    // Ignore corrupted vote store file on boot
  }
}

function schedulePersistTopIdleVotes(immediate = false) {
  const writeNow = () => {
    topIdlePersistTimer = null;
    try {
      if (!TOPIDLE_STORE_FILE.startsWith(AFK_DATA_DIR + path.sep)) return;
      if (!fs.existsSync(AFK_DATA_DIR)) {
        fs.mkdirSync(AFK_DATA_DIR, { recursive: true });
      }
      const out: Record<string, TopIdleVoteRecord> = {};
      for (const [k, v] of topIdleVotes.entries()) {
        out[k] = v;
      }
      fs.writeFileSync(TOPIDLE_STORE_FILE, JSON.stringify(out), 'utf8');
    } catch {
      // Ignore disk write failure
    }
  };
  if (immediate) {
    if (topIdlePersistTimer) {
      clearTimeout(topIdlePersistTimer);
      topIdlePersistTimer = null;
    }
    writeNow();
    return;
  }
  if (!topIdlePersistTimer) {
    topIdlePersistTimer = setTimeout(writeNow, 800);
  }
}

interface RawBodyRequest extends express.Request {
  rawBody?: string;
}

function parseEpochMs(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return val > 1e12 ? val : val * 1000;
  }
  if (typeof val === 'string' && val.trim()) {
    const num = Number(val.trim());
    if (Number.isFinite(num)) {
      return num > 1e12 ? num : num * 1000;
    }
    const parsed = Date.parse(val.trim());
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function verifyTopIdleHmacHex(candidateHex: string, payloadStr: string, secret: string): boolean {
  const cleanHex = candidateHex.replace(/^sha256=/i, '').trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(cleanHex)) return false;
  const expectedHex = crypto.createHmac('sha256', secret).update(payloadStr, 'utf8').digest('hex');
  return crypto.timingSafeEqual(Buffer.from(cleanHex, 'hex'), Buffer.from(expectedHex, 'hex'));
}

function verifyTopIdleWebhookSecret(req: express.Request): boolean {
  const expected = process.env.TOPIDLE_WEBHOOK_SECRET?.trim();
  if (!expected) return true;

  const rawBody = (req as RawBodyRequest).rawBody ?? '';
  const sigHeader =
    typeof req.headers['x-topidle-signature'] === 'string'
      ? req.headers['x-topidle-signature'].trim()
      : '';

  if (sigHeader) {
    // Support "sha256=<hex>" and "t=<ts>,sha256=<hex>" / "t=<ts>,v1=<hex>"
    let extractedTs = '';
    let extractedSig = sigHeader;
    if (sigHeader.includes(',')) {
      for (const part of sigHeader.split(',')) {
        const [k, v] = part.split('=').map((s) => s.trim());
        if (k === 't' && v) extractedTs = v;
        if ((k === 'sha256' || k === 'v1') && v) extractedSig = v;
      }
    }

    const body = (req.body && typeof req.body === 'object'
      ? req.body
      : {}) as Record<string, unknown>;
    const tsCandidates = [
      extractedTs,
      typeof req.headers['x-topidle-timestamp'] === 'string'
        ? req.headers['x-topidle-timestamp'].trim()
        : '',
      typeof req.headers['x-timestamp'] === 'string' ? req.headers['x-timestamp'].trim() : '',
      typeof req.headers['x-signature-timestamp'] === 'string'
        ? req.headers['x-signature-timestamp'].trim()
        : '',
      typeof body.timestamp === 'string' || typeof body.timestamp === 'number'
        ? String(body.timestamp)
        : '',
      typeof body.votedAt === 'string' || typeof body.votedAt === 'number'
        ? String(body.votedAt)
        : '',
    ].filter(Boolean);

    for (const ts of tsCandidates) {
      if (verifyTopIdleHmacHex(extractedSig, `${ts}.${rawBody}`, expected)) {
        return true;
      }
    }
    if (rawBody && verifyTopIdleHmacHex(extractedSig, rawBody, expected)) {
      return true;
    }
  }

  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization.trim() : '';
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const body = (req.body && typeof req.body === 'object'
    ? req.body
    : {}) as Record<string, unknown>;
  const candidates = [
    req.headers['x-webhook-secret'],
    req.headers['x-topidle-secret'],
    bearerToken,
    req.query.secret,
    req.query.token,
    body.secret,
    body.token,
  ];

  const expectedBuf = Buffer.from(expected, 'utf8');
  for (const cand of candidates) {
    if (typeof cand !== 'string' || !cand) continue;
    const candBuf = Buffer.from(cand.trim(), 'utf8');
    if (
      candBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(candBuf, expectedBuf)
    ) {
      return true;
    }
  }
  return false;
}

function extractTopIdlePayload(req: express.Request): {
  identifierRaw: string;
  voteIdRaw: string;
  eventType: string;
  votedAtMs: number | null;
} {
  const body = (req.body && typeof req.body === 'object'
    ? req.body
    : {}) as Record<string, unknown>;
  const query = (req.query && typeof req.query === 'object'
    ? req.query
    : {}) as Record<string, unknown>;

  const pickString = (...vals: unknown[]): string => {
    for (const v of vals) {
      if (typeof v === 'string' && v.trim()) return v.trim();
      if (typeof v === 'number' && Number.isFinite(v)) return String(v);
    }
    return '';
  };

  const identifierRaw = pickString(
    body.playerIdentifier,
    query.playerIdentifier,
    body.player,
    query.player,
    body.username,
    query.username,
    body.user,
    query.user,
    body.identifier,
    query.identifier,
    body.id,
    query.id
  );
  const voteIdRaw = pickString(
    body.eventId,
    query.eventId,
    req.headers['x-topidle-vote-id'],
    req.headers['idempotency-key'],
    body.voteId,
    query.voteId,
    body.vote_id,
    query.vote_id,
    body.id,
    query.id,
    body.votedAt,
    query.votedAt,
    body.timestamp,
    query.timestamp
  );
  const eventType = pickString(body.type, query.type).toLowerCase();
  const votedAtMs = parseEpochMs(body.votedAt ?? query.votedAt ?? body.timestamp ?? query.timestamp);
  return { identifierRaw, voteIdRaw, eventType, votedAtMs };
}

let lastTopIdleApiSyncAt = 0;

async function syncVotesFromTopIdleApi(afterMs = 0) {
  const apiKey = process.env.TOPIDLE_API_KEY?.trim();
  if (!apiKey) return;
  const now = Date.now();
  if (now - lastTopIdleApiSyncAt < 12_000) return;
  lastTopIdleApiSyncAt = now;

  try {
    const safeAfter = Math.max(0, Math.floor(afterMs));
    const res = await fetch(`https://topidle.com/api/v1/votes?after=${safeAfter}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return;
    const payload = (await res.json()) as
      | unknown[]
      | { votes?: unknown[]; data?: unknown[]; items?: unknown[] };
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.votes)
        ? payload.votes
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.items)
            ? payload.items
            : [];

    let changed = false;
    for (const rawItem of list) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = rawItem as Record<string, unknown>;
      const parsedId = sanitizeTopIdleIdentifier(
        item.playerIdentifier ?? item.player ?? item.username ?? item.identifier
      );
      if (!parsedId) continue;

      const votedAtMs =
        parseEpochMs(item.votedAt ?? item.createdAt ?? item.timestamp) ?? now;
      const voteId = String(
        item.eventId ?? item.voteId ?? item.id ?? `api-${parsedId.key}-${votedAtMs}`
      ).slice(0, 80);

      const existing = topIdleVotes.get(parsedId.key);
      if (existing?.seenVoteIds.includes(voteId)) continue;
      const lastVoteMark = existing
        ? Math.max(existing.lastConfirmedAt, existing.lastClaimedAt)
        : 0;
      if (lastVoteMark > 0 && votedAtMs <= lastVoteMark) continue;
      if (lastVoteMark > 0 && votedAtMs - lastVoteMark < TOPIDLE_VOTE_COOLDOWN_MS) continue;
      // Ignore votes older than 48h when syncing cold after deploy
      if (now - votedAtMs > 48 * 3600 * 1000) continue;

      topIdleVotes.set(parsedId.key, {
        playerKey: parsedId.key,
        playerName: parsedId.displayName,
        lastConfirmedAt: votedAtMs,
        lastClaimedAt: existing?.lastClaimedAt ?? 0,
        totalVotes: (existing?.totalVotes ?? 0) + 1,
        pendingReward: {
          voteId,
          confirmedAt: votedAtMs,
          gems: TOPIDLE_REWARD_GEMS,
          boosts: [...TOPIDLE_REWARD_BOOSTS],
        },
        seenVoteIds: [...(existing?.seenVoteIds ?? []), voteId].slice(-20),
      });
      changed = true;
    }

    if (changed) {
      schedulePersistTopIdleVotes(true);
    }
  } catch {
    // Ignore transient TopIdle API failures
  }
}

function notifyConnectedPlayerVote(wss: WebSocketServer, playerKey: string, rec: TopIdleVoteRecord) {
  if (!rec.pendingReward) return;
  const encoded = JSON.stringify({
    type: 'vote:confirmed',
    playerKey,
    voteId: rec.pendingReward.voteId,
    confirmedAt: rec.pendingReward.confirmedAt,
    totalVotes: rec.totalVotes,
  });
  for (const client of wss.clients) {
    if (client.readyState !== WebSocket.OPEN) continue;
    const sid = socketToSession.get(client);
    if (!sid) continue;
    const presence = connectedPlayers.get(sid);
    if (!presence) continue;
    const nameKey = presence.name.trim().toLowerCase();
    const accKey = presence.accountKey?.trim().toLowerCase() ?? '';
    if (nameKey === playerKey || (accKey && accKey === playerKey)) {
      client.send(encoded);
    }
  }
}

loadTopIdleVotesFromDisk();

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  app.use(
    express.json({
      limit: '32kb',
      verify: (req, _res, buf) => {
        (req as RawBodyRequest).rawBody = buf.toString('utf8');
      },
    })
  );
  app.use(express.urlencoded({ extended: false, limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      online: getOnlinePlayerCount(),
      villa: getVillaPlayers().length,
      worldBossStatus: serverWorldBoss.status,
      worldBossSlug: serverWorldBoss.bossSlug,
    });
  });

  app.post('/api/afk/checkpoint', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const accountKey = sanitizeAccountKey(body?.accountKey);
    const zoneId = sanitizeZoneId(body?.zoneId);
    if (!accountKey || !zoneId) {
      res.status(400).json({ ok: false, error: 'invalid_payload' });
      return;
    }
    const now = Date.now();
    const autoHuntActive =
      Boolean(body?.autoHuntActive) && !NON_AFK_HUNT_ZONES.has(zoneId);

    const record: ServerAfkCheckpoint = {
      accountKey,
      zoneId,
      autoHuntActive,
      lastHeartbeatAt: now,
      updatedAt: now,
    };
    afkCheckpoints.set(accountKey, record);
    schedulePersistAfkCheckpoints(false);
    broadcastOnlineCountIfChanged(wss);
    res.json({
      ok: true,
      autoHuntActive: record.autoHuntActive,
      serverNow: now,
    });
  });

  app.post('/api/afk/claim', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const accountKey = sanitizeAccountKey(body?.accountKey);
    if (!accountKey) {
      res.status(400).json({ claimed: false, elapsedSec: 0, error: 'invalid_account' });
      return;
    }
    const now = Date.now();
    const rec = afkCheckpoints.get(accountKey);
    if (!rec || !rec.autoHuntActive || NON_AFK_HUNT_ZONES.has(rec.zoneId)) {
      res.json({ claimed: false, elapsedSec: 0, reason: 'inactive', serverNow: now });
      return;
    }

    const rawElapsedSec = Math.floor((now - rec.lastHeartbeatAt) / 1000);
    const zoneId = rec.zoneId;

    // Atomically mark claimed on server before responding to prevent duplicate claims
    rec.autoHuntActive = false;
    rec.lastHeartbeatAt = now;
    rec.updatedAt = now;
    afkCheckpoints.set(accountKey, rec);
    schedulePersistAfkCheckpoints(true);
    broadcastOnlineCountIfChanged(wss);

    if (rawElapsedSec < MIN_AFK_CLAIM_SECONDS) {
      res.json({ claimed: false, elapsedSec: 0, reason: 'too_short', serverNow: now });
      return;
    }

    const elapsedSec = Math.min(MAX_AFK_HUNT_SECONDS, rawElapsedSec);
    res.json({
      claimed: true,
      elapsedSec,
      zoneId,
      serverNow: now,
    });
  });

  app.get('/api/afk/status', (req, res) => {
    const accountKey = sanitizeAccountKey(req.query.accountKey);
    if (!accountKey) {
      res.status(400).json({ ok: false, error: 'invalid_account' });
      return;
    }
    const now = Date.now();
    const rec = afkCheckpoints.get(accountKey);
    if (!rec) {
      res.json({ ok: true, exists: false, serverNow: now });
      return;
    }
    const pendingSec =
      rec.autoHuntActive && !NON_AFK_HUNT_ZONES.has(rec.zoneId)
        ? Math.min(MAX_AFK_HUNT_SECONDS, Math.max(0, Math.floor((now - rec.lastHeartbeatAt) / 1000)))
        : 0;
    res.json({
      ok: true,
      exists: true,
      zoneId: rec.zoneId,
      autoHuntActive: rec.autoHuntActive,
      pendingSec,
      serverNow: now,
    });
  });

  const handleTopIdleWebhook = (req: express.Request, res: express.Response) => {
    if (!verifyTopIdleWebhookSecret(req)) {
      res.status(401).json({ ok: false, error: 'unauthorized' });
      return;
    }

    const { identifierRaw, voteIdRaw, eventType, votedAtMs } = extractTopIdlePayload(req);
    const isTestEvent = eventType.includes('test') || eventType.includes('ping');
    const parsedId = sanitizeTopIdleIdentifier(identifierRaw);
    if (!parsedId) {
      if (isTestEvent) {
        res.status(200).json({ ok: true, test: true, message: 'TopIdle webhook ready' });
        return;
      }
      res.status(422).json({ ok: false, error: 'invalid_player_identifier' });
      return;
    }

    const now = Date.now();
    const effectiveVotedAt = votedAtMs ?? now;
    const existing = topIdleVotes.get(parsedId.key);
    const cleanVoteId = (
      voteIdRaw || `topidle-${parsedId.key}-${Math.floor(effectiveVotedAt / 1000)}`
    ).slice(0, 80);

    if (existing && !isTestEvent) {
      if (existing.seenVoteIds.includes(cleanVoteId)) {
        res.status(409).json({
          ok: false,
          duplicate: true,
          error: 'already_processed',
          player: existing.playerName,
          nextVoteAt:
            Math.max(existing.lastConfirmedAt, existing.lastClaimedAt) +
            TOPIDLE_VOTE_COOLDOWN_MS,
        });
        return;
      }

      const lastVoteMark = Math.max(existing.lastConfirmedAt, existing.lastClaimedAt);
      if (lastVoteMark > 0 && now - lastVoteMark < TOPIDLE_VOTE_COOLDOWN_MS) {
        if (existing.pendingReward) {
          notifyConnectedPlayerVote(wss, parsedId.key, existing);
        }
        res.status(200).json({
          ok: true,
          cooldown: true,
          player: existing.playerName,
          nextVoteAt: lastVoteMark + TOPIDLE_VOTE_COOLDOWN_MS,
        });
        return;
      }
    }

    const nextSeen = [...(existing?.seenVoteIds ?? []), cleanVoteId].slice(-20);
    const nextRecord: TopIdleVoteRecord = {
      playerKey: parsedId.key,
      playerName: parsedId.displayName,
      lastConfirmedAt: isTestEvent ? existing?.lastConfirmedAt ?? 0 : effectiveVotedAt,
      lastClaimedAt: existing?.lastClaimedAt ?? 0,
      totalVotes: isTestEvent ? existing?.totalVotes ?? 0 : (existing?.totalVotes ?? 0) + 1,
      pendingReward: {
        voteId: cleanVoteId,
        confirmedAt: effectiveVotedAt,
        gems: TOPIDLE_REWARD_GEMS,
        boosts: [...TOPIDLE_REWARD_BOOSTS],
      },
      seenVoteIds: isTestEvent ? existing?.seenVoteIds ?? [] : nextSeen,
    };

    topIdleVotes.set(parsedId.key, nextRecord);
    schedulePersistTopIdleVotes(true);
    notifyConnectedPlayerVote(wss, parsedId.key, nextRecord);

    res.status(200).json({
      ok: true,
      accepted: true,
      test: isTestEvent,
      player: nextRecord.playerName,
      totalVotes: nextRecord.totalVotes,
      nextVoteAt: effectiveVotedAt + TOPIDLE_VOTE_COOLDOWN_MS,
    });
  };

  app.post('/webhooks/topidle', handleTopIdleWebhook);
  app.get('/webhooks/topidle', handleTopIdleWebhook);
  app.post('/api/votes/topidle/webhook', handleTopIdleWebhook);
  app.get('/api/votes/topidle/webhook', handleTopIdleWebhook);
  app.post('/api/topidle/webhook', handleTopIdleWebhook);
  app.get('/api/topidle/webhook', handleTopIdleWebhook);

  app.get('/api/votes/status', (req, res) => {
    const parsedId = sanitizeTopIdleIdentifier(req.query.playerIdentifier);
    if (!parsedId) {
      res.status(400).json({ ok: false, error: 'invalid_player_identifier' });
      return;
    }
    const now = Date.now();
    const rec = topIdleVotes.get(parsedId.key);
    const lastVoteAt = rec ? Math.max(rec.lastConfirmedAt, rec.lastClaimedAt) : 0;
    const nextVoteAt = lastVoteAt > 0 ? lastVoteAt + TOPIDLE_VOTE_COOLDOWN_MS : 0;
    const remainingMs = nextVoteAt > now ? nextVoteAt - now : 0;

    res.json({
      ok: true,
      playerName: rec?.playerName ?? parsedId.displayName,
      lastVoteAt,
      nextVoteAt,
      remainingMs,
      totalVotes: rec?.totalVotes ?? 0,
      hasPending: Boolean(rec?.pendingReward),
      serverNow: now,
    });
  });

  app.post('/api/votes/claim', async (req, res) => {
    const body = (req.body && typeof req.body === 'object'
      ? req.body
      : {}) as Record<string, unknown>;
    const parsedId = sanitizeTopIdleIdentifier(body.playerIdentifier);
    if (!parsedId) {
      res.status(400).json({ claimed: false, error: 'invalid_player_identifier' });
      return;
    }
    const clientLastVoteAt =
      typeof body.clientLastVoteAt === 'number' && Number.isFinite(body.clientLastVoteAt)
        ? body.clientLastVoteAt
        : 0;

    let rec = topIdleVotes.get(parsedId.key);
    if (!rec || !rec.pendingReward) {
      await syncVotesFromTopIdleApi(
        Math.max(clientLastVoteAt, Date.now() - 48 * 3600 * 1000)
      );
      rec = topIdleVotes.get(parsedId.key);
    }

    const now = Date.now();
    if (
      rec?.pendingReward &&
      clientLastVoteAt > 0 &&
      rec.pendingReward.confirmedAt <= clientLastVoteAt
    ) {
      rec.pendingReward = null;
      rec.lastClaimedAt = Math.max(rec.lastClaimedAt, clientLastVoteAt);
      topIdleVotes.set(parsedId.key, rec);
      schedulePersistTopIdleVotes(true);
    }

    if (!rec || !rec.pendingReward) {
      const lastVoteAt = rec ? Math.max(rec.lastConfirmedAt, rec.lastClaimedAt) : 0;
      const nextVoteAt = lastVoteAt > 0 ? lastVoteAt + TOPIDLE_VOTE_COOLDOWN_MS : 0;
      res.json({
        claimed: false,
        lastVoteAt,
        nextVoteAt,
        remainingMs: nextVoteAt > now ? nextVoteAt - now : 0,
        totalVotes: rec?.totalVotes ?? 0,
        serverNow: now,
      });
      return;
    }

    // Atomically consume pending vote reward before responding
    const reward = rec.pendingReward;
    rec.pendingReward = null;
    rec.lastClaimedAt = Math.max(rec.lastClaimedAt, reward.confirmedAt, now);
    topIdleVotes.set(parsedId.key, rec);
    schedulePersistTopIdleVotes(true);

    const lastVoteAt = Math.max(rec.lastConfirmedAt, rec.lastClaimedAt);
    const nextVoteAt = lastVoteAt + TOPIDLE_VOTE_COOLDOWN_MS;
    res.json({
      claimed: true,
      reward,
      lastVoteAt,
      nextVoteAt,
      remainingMs: Math.max(0, nextVoteAt - now),
      totalVotes: rec.totalVotes,
      serverNow: now,
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  wss.on('connection', (ws) => {
    // Send initial authoritative Global chat session history, current Villa/Boss players, and World Boss state
    ws.send(
      JSON.stringify({
        type: 'init',
        onlineCount: getOnlinePlayerCount(),
        villaPlayers: getVillaPlayers(),
        bossArenaPlayers: getBossArenaPlayers(),
        globalChat: globalChatHistory,
        worldBoss: getPublicWorldBossState(),
      })
    );

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw)) as {
          type?: string;
          payload?: Record<string, unknown>;
        };
        if (!msg || typeof msg.type !== 'string') return;

        if (msg.type === 'presence:update' && msg.payload) {
          const p = msg.payload;
          const sessionId = typeof p.sessionId === 'string' ? p.sessionId.slice(0, 64) : '';
          if (!sessionId) return;

          const prevZone = connectedPlayers.get(sessionId)?.zoneId;
          const nextZone = typeof p.zoneId === 'string' ? p.zoneId.slice(0, 48) : 'villa_brisa';
          socketToSession.set(ws, sessionId);

          const presence: PlayerPresence = {
            sessionId,
            name: typeof p.name === 'string' ? p.name.slice(0, 20) : 'Entrenador',
            level: typeof p.level === 'number' ? Math.max(1, Math.min(999, Math.round(p.level))) : 1,
            gender: p.gender === 'female' ? 'female' : 'male',
            outfit: typeof p.outfit === 'string' ? p.outfit : 'classic',
            aura: typeof p.aura === 'string' ? p.aura : 'none',
            vipTier: typeof p.vipTier === 'string' ? p.vipTier : null,
            clanBadge:
              p.clanBadge && typeof p.clanBadge === 'object'
                ? {
                    name: String((p.clanBadge as { name?: unknown }).name ?? '').slice(0, 28),
                    tag: String((p.clanBadge as { tag?: unknown }).tag ?? '').slice(0, 6),
                    emblem: String((p.clanBadge as { emblem?: unknown }).emblem ?? 'dragon'),
                  }
                : null,
            zoneId: nextZone,
            x: typeof p.x === 'number' ? Math.round(p.x) : 720,
            y: typeof p.y === 'number' ? Math.round(p.y) : 515,
            facing:
              p.facing === 'up' || p.facing === 'left' || p.facing === 'right'
                ? p.facing
                : 'down',
            isMoving: Boolean(p.isMoving),
            companionSlug: typeof p.companionSlug === 'string' ? p.companionSlug : null,
            companionShiny: Boolean(p.companionShiny),
            mountId: p.mountId === 'holiday_convertible' ? 'holiday_convertible' : 'none',
            mountColor:
              p.mountColor === 'blue' || p.mountColor === 'white' || p.mountColor === 'green'
                ? p.mountColor
                : 'red',
            speechText: typeof p.speechText === 'string' ? p.speechText.slice(0, 90) : undefined,
            speechUntil: typeof p.speechUntil === 'number' ? p.speechUntil : undefined,
            accountKey: typeof p.accountKey === 'string' ? p.accountKey.slice(0, 64).toLowerCase() : undefined,
            updatedAt: Date.now(),
          };
          const hadPlayer = connectedPlayers.has(sessionId);
          connectedPlayers.set(sessionId, presence);
          if (!hadPlayer) {
            broadcastOnlineCountIfChanged(wss);
          }

          if (nextZone === 'villa_brisa' || prevZone === 'villa_brisa') {
            scheduleVillaRosterBroadcast(wss, nextZone !== prevZone);
          }
          if (nextZone === 'world_boss_arena' || prevZone === 'world_boss_arena') {
            scheduleBossArenaRosterBroadcast(wss, nextZone !== prevZone);
            if (nextZone === 'world_boss_arena' && serverWorldBoss.status === 'active') {
              const alreadyOnBoard = serverWorldBoss.leaderboard.some(
                (e) => e.trainerId === sessionId
              );
              if (!alreadyOnBoard) {
                serverWorldBoss.leaderboard.push({
                  trainerId: sessionId,
                  name: presence.name,
                  damage: 0,
                  hits: 0,
                  isPlayer: true,
                  outfit: presence.outfit,
                  gender: presence.gender,
                  vipTier: presence.vipTier,
                  clanTag: presence.clanBadge?.tag,
                });
                scheduleWorldBossBroadcast(wss, true);
              }
            } else if (nextZone !== prevZone) {
              scheduleWorldBossBroadcast(wss, false);
            }
          }
          return;
        }

        if (msg.type === 'presence:leave' && msg.payload) {
          const sessionId =
            typeof msg.payload.sessionId === 'string' ? msg.payload.sessionId : '';
          if (sessionId && connectedPlayers.has(sessionId)) {
            const prevZone = connectedPlayers.get(sessionId)?.zoneId;
            connectedPlayers.delete(sessionId);
            broadcastOnlineCountIfChanged(wss);
            if (prevZone === 'villa_brisa') scheduleVillaRosterBroadcast(wss, true);
            if (prevZone === 'world_boss_arena') {
              scheduleBossArenaRosterBroadcast(wss, true);
              scheduleWorldBossBroadcast(wss, false);
            }
          }
          return;
        }

        if (msg.type === 'world_boss:admin_start' && msg.payload) {
          const actor = String(msg.payload.actor ?? '').trim().toLowerCase();
          if (actor !== 'dmencia24') return;
          const includeNpcs = msg.payload.includeNpcs !== false;
          const now = Date.now();
          const safeIdx = worldBossRotationIndex % WORLD_BOSS_ROTATION.length;
          const bossMeta = WORLD_BOSS_ROTATION[safeIdx] ?? WORLD_BOSS_ROTATION[3];
          const manualCycleKey = `manual-${now.toString(36)}`;

          if (worldBossResetTimer) {
            clearTimeout(worldBossResetTimer);
            worldBossResetTimer = null;
          }

          npcRaiders = includeNpcs ? createServerNpcRaiders() : [];
          serverWorldBoss = {
            cycleKey: manualCycleKey,
            rotationIndex: safeIdx,
            bossSlug: bossMeta.slug,
            bossName: bossMeta.name,
            bossLevel: WORLD_BOSS_DEFAULT_LEVEL,
            bossHp: WORLD_BOSS_BASE_HP,
            bossMaxHp: WORLD_BOSS_BASE_HP,
            status: 'active',
            scheduledStartAt: now,
            includeNpcs,
            leaderboard: [],
          };

          // Seed any real players already waiting inside world_boss_arena
          for (const arenaPlayer of getBossArenaPlayers()) {
            serverWorldBoss.leaderboard.push({
              trainerId: arenaPlayer.sessionId,
              name: arenaPlayer.name,
              damage: 0,
              hits: 0,
              isPlayer: true,
              outfit: arenaPlayer.outfit,
              gender: arenaPlayer.gender,
              vipTier: arenaPlayer.vipTier,
              clanTag: arenaPlayer.clanBadge?.tag,
            });
          }

          scheduleWorldBossBroadcast(wss, true);
          pushServerGlobalChat(
            wss,
            'Evento Boss',
            `¡EVENTO ACTIVO! ${bossMeta.name} Legendario Shiny apareció (${
              includeNpcs ? 'Con NPCs' : 'PvE Multijugador'
            }). ¡Entra desde el icono debajo de Info. De Hunt!`,
            'Global'
          );
          return;
        }

        if (msg.type === 'world_boss:hit' && msg.payload) {
          const p = msg.payload;
          if (serverWorldBoss.status !== 'active' || serverWorldBoss.bossHp <= 0) return;
          const cycleKey = typeof p.cycleKey === 'string' ? p.cycleKey : '';
          if (cycleKey && cycleKey !== serverWorldBoss.cycleKey) return;

          const sessionId =
            (typeof p.sessionId === 'string' ? p.sessionId.slice(0, 64) : '') ||
            socketToSession.get(ws) ||
            '';
          if (!sessionId) return;

          const rawDamage = typeof p.damage === 'number' ? p.damage : 0;
          const safeDamage = Math.max(1, Math.min(360_000, Math.round(rawDamage)));
          const applied = Math.min(serverWorldBoss.bossHp, safeDamage);
          if (applied <= 0) return;

          serverWorldBoss.bossHp = Math.max(0, serverWorldBoss.bossHp - applied);
          const presence = connectedPlayers.get(sessionId);
          const playerName =
            typeof p.name === 'string'
              ? p.name.slice(0, 24)
              : presence?.name ?? 'Entrenador';
          const outfit =
            typeof p.outfit === 'string' ? p.outfit : presence?.outfit ?? 'classic';
          const gender =
            p.gender === 'female' || presence?.gender === 'female' ? 'female' : 'male';
          const vipTier =
            typeof p.vipTier === 'string' ? p.vipTier : presence?.vipTier ?? null;
          const clanTag =
            typeof p.clanTag === 'string'
              ? p.clanTag.slice(0, 8)
              : presence?.clanBadge?.tag;

          const existing = serverWorldBoss.leaderboard.find(
            (e) => e.trainerId === sessionId
          );
          if (existing) {
            existing.name = playerName;
            existing.damage += applied;
            existing.hits += 1;
            existing.outfit = outfit;
            existing.gender = gender;
            existing.vipTier = vipTier;
            existing.clanTag = clanTag;
          } else {
            serverWorldBoss.leaderboard.push({
              trainerId: sessionId,
              name: playerName,
              damage: applied,
              hits: 1,
              isPlayer: true,
              outfit,
              gender,
              vipTier,
              clanTag,
            });
          }

          const fxPayload = {
            type: 'world_boss:hit_fx',
            fx: {
              sessionId,
              name: playerName,
              damage: applied,
              element: typeof p.element === 'string' ? p.element : 'NORMAL',
              skillName: typeof p.skillName === 'string' ? p.skillName.slice(0, 32) : undefined,
              isCrit: Boolean(p.isCrit),
              sourceX: typeof p.sourceX === 'number' ? Math.round(p.sourceX) : presence?.x ?? 560,
              sourceY: typeof p.sourceY === 'number' ? Math.round(p.sourceY) : presence?.y ?? 540,
            },
          };
          const fxEncoded = JSON.stringify(fxPayload);
          for (const client of wss.clients) {
            if (client.readyState !== WebSocket.OPEN) continue;
            const cSid = socketToSession.get(client);
            if (!cSid || cSid === sessionId) continue;
            if (connectedPlayers.get(cSid)?.zoneId === 'world_boss_arena') {
              client.send(fxEncoded);
            }
          }

          if (serverWorldBoss.bossHp <= 0) {
            resolveWorldBossDefeat(wss);
          } else {
            scheduleWorldBossBroadcast(wss, false);
          }
          return;
        }

        if (msg.type === 'chat:global' && msg.payload) {
          const c = msg.payload;
          const id = typeof c.id === 'string' ? c.id.slice(0, 80) : '';
          const author = typeof c.author === 'string' ? c.author.slice(0, 24) : 'Entrenador';
          const text = typeof c.text === 'string' ? c.text.slice(0, 240) : '';
          if (!id || (!text && !c.linkedPokemon) || globalChatIds.has(id)) return;

          const chatEntry: GlobalChatMsg = {
            id,
            author,
            channel: 'Global',
            text,
            timestamp:
              typeof c.timestamp === 'string'
                ? c.timestamp.slice(0, 12)
                : new Date().toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
            vipTier: typeof c.vipTier === 'string' ? c.vipTier : null,
            linkedPokemon: c.linkedPokemon ?? undefined,
          };

          globalChatIds.add(id);
          globalChatHistory.push(chatEntry);
          if (globalChatHistory.length > 250) {
            const dropped = globalChatHistory.shift();
            if (dropped) globalChatIds.delete(dropped.id);
          }

          broadcastJson(wss, {
            type: 'chat:global',
            message: chatEntry,
          });
          return;
        }

        if (msg.type === 'clan:subscribe' && msg.payload) {
          const clanId =
            typeof msg.payload.clanId === 'string'
              ? msg.payload.clanId.trim().slice(0, 64)
              : '';
          if (!clanId) {
            socketClanMap.delete(ws);
            return;
          }
          socketClanMap.set(ws, clanId);
          ws.send(
            JSON.stringify({
              type: 'clan:history',
              clanId,
              messages: clanChatHistoryByClan.get(clanId) ?? [],
            })
          );
          return;
        }

        if (msg.type === 'chat:clan' && msg.payload) {
          const c = msg.payload;
          const id = typeof c.id === 'string' ? c.id.slice(0, 80) : '';
          const clanId =
            typeof c.clanId === 'string' ? c.clanId.trim().slice(0, 64) : '';
          const clanTag =
            typeof c.clanTag === 'string' ? c.clanTag.trim().slice(0, 8) : undefined;
          const author = typeof c.author === 'string' ? c.author.slice(0, 24) : 'Entrenador';
          const text = typeof c.text === 'string' ? c.text.slice(0, 240) : '';
          if (!id || !clanId || (!text && !c.linkedPokemon)) return;

          let idsSet = clanChatIdsByClan.get(clanId);
          if (!idsSet) {
            idsSet = new Set<string>();
            clanChatIdsByClan.set(clanId, idsSet);
          }
          if (idsSet.has(id)) return;

          let history = clanChatHistoryByClan.get(clanId);
          if (!history) {
            history = [];
            clanChatHistoryByClan.set(clanId, history);
          }

          const chatEntry: GlobalChatMsg = {
            id,
            author,
            channel: 'Clan',
            text,
            timestamp:
              typeof c.timestamp === 'string'
                ? c.timestamp.slice(0, 12)
                : new Date().toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
            vipTier: typeof c.vipTier === 'string' ? c.vipTier : null,
            clanId,
            clanTag,
            linkedPokemon: c.linkedPokemon ?? undefined,
          };

          idsSet.add(id);
          history.push(chatEntry);
          if (history.length > 120) {
            const dropped = history.shift();
            if (dropped) idsSet.delete(dropped.id);
          }

          socketClanMap.set(ws, clanId);
          const encoded = JSON.stringify({
            type: 'chat:clan',
            message: chatEntry,
          });
          for (const client of wss.clients) {
            if (client.readyState === WebSocket.OPEN && socketClanMap.get(client) === clanId) {
              client.send(encoded);
            }
          }
        }
      } catch {
        // Ignore malformed WebSocket packets
      }
    });

    ws.on('close', () => {
      const sid = socketToSession.get(ws);
      socketToSession.delete(ws);
      socketClanMap.delete(ws);
      if (sid) {
        const prevZone = connectedPlayers.get(sid)?.zoneId;
        connectedPlayers.delete(sid);
        broadcastOnlineCountIfChanged(wss);
        if (prevZone === 'villa_brisa') {
          scheduleVillaRosterBroadcast(wss, true);
        } else if (prevZone === 'world_boss_arena') {
          scheduleBossArenaRosterBroadcast(wss, true);
          scheduleWorldBossBroadcast(wss, false);
        }
      }
    });
  });

  // Authoritative World Boss Scheduler + NPC Support Tick (700ms)
  setInterval(() => {
    const now = Date.now();
    if (serverWorldBoss.status !== 'ended') {
      const isManualActive =
        serverWorldBoss.cycleKey.startsWith('manual-') &&
        serverWorldBoss.status === 'active' &&
        now <= serverWorldBoss.scheduledStartAt + WORLD_BOSS_ACTIVE_WINDOW_MS;

      if (!isManualActive) {
        const sched = computeBossSchedule(now, worldBossRotationIndex);
        if (
          sched.cycleKey !== serverWorldBoss.cycleKey ||
          sched.status !== serverWorldBoss.status ||
          sched.bossSlug !== serverWorldBoss.bossSlug
        ) {
          const isSameCycle = sched.cycleKey === serverWorldBoss.cycleKey;
          if (!isSameCycle && serverWorldBoss.status === 'active') {
            pushServerGlobalChat(
              wss,
              'Evento Boss',
              'El tiempo del Boss Mundial Legendario terminó. Todos han regresado a Villa Brisa.',
              'Global'
            );
          }
          if (sched.status === 'active' && (!isSameCycle || npcRaiders.length === 0)) {
            npcRaiders = serverWorldBoss.includeNpcs ? createServerNpcRaiders() : [];
          } else if (sched.status !== 'active') {
            npcRaiders = [];
          }

          serverWorldBoss = {
            ...sched,
            bossLevel: WORLD_BOSS_DEFAULT_LEVEL,
            bossHp: isSameCycle ? serverWorldBoss.bossHp : WORLD_BOSS_BASE_HP,
            bossMaxHp: WORLD_BOSS_BASE_HP,
            includeNpcs: isSameCycle ? serverWorldBoss.includeNpcs : true,
            leaderboard: isSameCycle ? serverWorldBoss.leaderboard : [],
          };

          const announceKey = `${sched.cycleKey}:${sched.status}`;
          if (lastBossAnnouncementKey !== announceKey) {
            lastBossAnnouncementKey = announceKey;
            if (sched.status === 'pre5') {
              pushServerGlobalChat(
                wss,
                'Evento Boss',
                `¡ATENCIÓN! ${sched.bossName} Legendario Shiny aparecerá en 5 minutos.`,
                'Global'
              );
            } else if (sched.status === 'pre1') {
              pushServerGlobalChat(
                wss,
                'Evento Boss',
                `¡FALTA 1 MINUTO! El icono del Evento Mundial de ${sched.bossName} Shiny ya está habilitado debajo de Info. De Hunt.`,
                'Global'
              );
            } else if (sched.status === 'active') {
              pushServerGlobalChat(
                wss,
                'Evento Boss',
                `¡EVENTO ACTIVO! ${sched.bossName} Legendario Shiny apareció. ¡Entra desde el icono debajo de Info. De Hunt!`,
                'Global'
              );
            }
          }

          scheduleWorldBossBroadcast(wss, true);
        }
      }

      // Supportive server-side NPC attacks when real players are inside the arena
      if (
        serverWorldBoss.status === 'active' &&
        serverWorldBoss.includeNpcs &&
        serverWorldBoss.bossHp > 0
      ) {
        const arenaPlayers = getBossArenaPlayers();
        if (arenaPlayers.length > 0 && npcRaiders.length > 0) {
          let npcTotal = 0;
          for (const npc of npcRaiders) {
            if (now < npc.nextAttackAt) continue;
            const dmg = Math.round(180 + Math.random() * 170);
            const applied = Math.min(serverWorldBoss.bossHp - npcTotal, dmg);
            if (applied <= 0) break;
            npcTotal += applied;
            npc.nextAttackAt = now + 1500 + Math.random() * 750;

            const existing = serverWorldBoss.leaderboard.find((e) => e.trainerId === npc.id);
            if (existing) {
              existing.damage += applied;
              existing.hits += 1;
            } else {
              serverWorldBoss.leaderboard.push({
                trainerId: npc.id,
                name: npc.name,
                damage: applied,
                hits: 1,
                isPlayer: false,
                outfit: npc.outfit,
                gender: npc.gender,
                vipTier: null,
              });
            }

            const fxEncoded = JSON.stringify({
              type: 'world_boss:hit_fx',
              fx: {
                sessionId: npc.id,
                name: npc.name,
                damage: applied,
                element: npc.element,
                isCrit: false,
                sourceX: npc.x,
                sourceY: npc.y,
              },
            });
            for (const client of wss.clients) {
              if (client.readyState !== WebSocket.OPEN) continue;
              const cSid = socketToSession.get(client);
              if (cSid && connectedPlayers.get(cSid)?.zoneId === 'world_boss_arena') {
                client.send(fxEncoded);
              }
            }
          }

          if (npcTotal > 0) {
            serverWorldBoss.bossHp = Math.max(0, serverWorldBoss.bossHp - npcTotal);
            if (serverWorldBoss.bossHp <= 0) {
              resolveWorldBossDefeat(wss);
            } else {
              scheduleWorldBossBroadcast(wss, false);
            }
          }
        }
      }
    }
  }, 700);

  // Periodic stale cleanup every 10s
  setInterval(() => {
    const now = Date.now();
    let changedAny = false;
    let changedVilla = false;
    let changedBoss = false;
    for (const [sid, p] of connectedPlayers.entries()) {
      if (now - p.updatedAt > PRESENCE_STALE_MS) {
        changedAny = true;
        if (p.zoneId === 'villa_brisa') changedVilla = true;
        if (p.zoneId === 'world_boss_arena') changedBoss = true;
        connectedPlayers.delete(sid);
      }
    }
    // Always re-evaluate online count (handles AFK checkpoint expirations cleanly)
    broadcastOnlineCountIfChanged(wss);
    if (changedVilla) {
      scheduleVillaRosterBroadcast(wss, true);
    }
    if (changedBoss) {
      scheduleBossArenaRosterBroadcast(wss, true);
      scheduleWorldBossBroadcast(wss, false);
    }
  }, 10_000);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`PokeIdleVe Online server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
