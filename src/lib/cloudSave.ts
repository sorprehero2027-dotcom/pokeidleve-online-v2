import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { CharacterGender } from '../data/gameTypes';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface CloudUserProfile {
  uid: string;
  username: string;
  email: string;
  gender: CharacterGender;
}

export interface CloudPublicTrainer {
  uid: string;
  playerName: string;
  playerLevel: number;
  trainerRankScore: number;
  heroGender: CharacterGender;
  heroOutfit: string;
  heroAura: string;
  heroBanner: string;
  clanTag?: string;
  vipTier?: string;
  arenaElo?: number;
  teamPower?: number;
  badgesCount?: number;
  dexCount?: number;
  aceSlug?: string;
  aceShiny?: boolean;
  updatedAtMs?: number;
}

export interface CloudAdminGiftInput {
  senderUid: string;
  senderName: string;
  recipientUid: string;
  recipientName: string;
  title?: string;
  body: string;
  gold: number;
  gems: number;
}

export interface CloudAdminGiftRecord {
  giftId: string;
  senderUid: string;
  senderName: string;
  recipientUid: string;
  recipientName: string;
  title: string;
  body: string;
  gold: number;
  gems: number;
  claimed: boolean;
  createdAtMs: number;
}

function sanitizeForFirestore(value: unknown): unknown {
  if (value === undefined) return undefined;
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (Array.isArray(value)) {
    return value.map((item) => {
      const s = sanitizeForFirestore(item);
      return s === undefined ? null : s;
    });
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      const sanitized = sanitizeForFirestore(v);
      if (sanitized !== undefined) {
        out[k] = sanitized;
      }
    }
    return out;
  }
  return undefined;
}

function deriveTrainerUsername(user: User, preferred?: string): string {
  const raw =
    preferred?.trim() ||
    user.displayName?.trim() ||
    user.email?.split('@')[0]?.trim() ||
    'Entrenador';
  const cleaned = raw.replace(/\s+/g, '_').slice(0, 16);
  return cleaned.length >= 2 ? cleaned : 'Entrenador';
}

export async function ensureCloudUserProfile(
  user: User,
  preferredGender: CharacterGender = 'male',
  preferredUsername?: string
): Promise<CloudUserProfile> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: user.uid,
        username:
          typeof data.username === 'string' && data.username.trim().length >= 2
            ? data.username.trim().slice(0, 24)
            : deriveTrainerUsername(user, preferredUsername),
        email: typeof data.email === 'string' ? data.email : user.email ?? '',
        gender: data.gender === 'female' ? 'female' : 'male',
      };
    }

    const username = deriveTrainerUsername(user, preferredUsername);
    const email = (user.email ?? `${user.uid}@trainer.local`).slice(0, 254);
    await setDoc(userRef, {
      uid: user.uid,
      username,
      email,
      gender: preferredGender,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      uid: user.uid,
      username,
      email,
      gender: preferredGender,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateCloudUserDisplayName(
  uid: string,
  newUsername: string
): Promise<void> {
  const cleanName = newUsername.trim().slice(0, 24);
  if (cleanName.length < 2) {
    throw new Error('El nombre debe tener al menos 2 caracteres.');
  }
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  try {
    await updateDoc(userRef, {
      username: cleanName,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function loadCloudTrainerSave(uid: string): Promise<unknown | null> {
  const savePath = `users/${uid}/saves/official_beta`;
  const saveRef = doc(db, 'users', uid, 'saves', 'official_beta');
  try {
    const snap = await getDoc(saveRef);
    if (!snap.exists()) return null;
    const data = snap.data();
    return data?.savePayload ?? null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, savePath);
  }
}

export async function saveCloudTrainerSave(
  uid: string,
  savePayloadRaw: Record<string, unknown>,
  publicSummary: Omit<CloudPublicTrainer, 'uid'>
): Promise<void> {
  const savePath = `users/${uid}/saves/official_beta`;
  const saveRef = doc(db, 'users', uid, 'saves', 'official_beta');
  const sanitizedPayload = sanitizeForFirestore(savePayloadRaw) as Record<string, unknown>;

  const playerName =
    typeof savePayloadRaw.playerName === 'string' && savePayloadRaw.playerName.trim()
      ? savePayloadRaw.playerName.trim().slice(0, 24)
      : 'Entrenador';
  const playerLevel = Math.max(1, Math.min(999, Math.floor(Number(savePayloadRaw.playerLevel) || 1)));
  const gold = Math.max(0, Math.floor(Number(savePayloadRaw.gold) || 0));
  const gems = Math.max(0, Math.floor(Number(savePayloadRaw.gems) || 0));

  try {
    const existingSnap = await getDoc(saveRef);
    if (existingSnap.exists()) {
      await updateDoc(saveRef, {
        playerName,
        playerLevel,
        gold,
        gems,
        savePayload: sanitizedPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(saveRef, {
        ownerUid: uid,
        serverId: 'official_beta',
        playerName,
        playerLevel,
        gold,
        gems,
        savePayload: sanitizedPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, savePath);
  }

  const publicPath = `public_profiles/${uid}`;
  const publicRef = doc(db, 'public_profiles', uid);
  const publicPayload: Record<string, unknown> = {
    uid,
    playerName: publicSummary.playerName.trim().slice(0, 24) || 'Entrenador',
    playerLevel: Math.max(1, Math.min(999, Math.floor(publicSummary.playerLevel || 1))),
    trainerRankScore: Math.max(0, Math.floor(publicSummary.trainerRankScore || 0)),
    heroGender: publicSummary.heroGender === 'female' ? 'female' : 'male',
    heroOutfit: String(publicSummary.heroOutfit || 'classic').slice(0, 48),
    heroAura: String(publicSummary.heroAura || 'none').slice(0, 48),
    heroBanner: String(publicSummary.heroBanner || 'default').slice(0, 48),
    updatedAt: serverTimestamp(),
  };
  if (publicSummary.clanTag) {
    publicPayload.clanTag = publicSummary.clanTag.slice(0, 12);
  }
  if (publicSummary.vipTier) {
    publicPayload.vipTier = publicSummary.vipTier.slice(0, 24);
  }
  if (typeof publicSummary.arenaElo === 'number') {
    publicPayload.arenaElo = Math.max(0, Math.min(99999, Math.floor(publicSummary.arenaElo)));
  }
  if (typeof publicSummary.teamPower === 'number') {
    publicPayload.teamPower = Math.max(0, Math.min(10_000_000, Math.floor(publicSummary.teamPower)));
  }
  if (typeof publicSummary.badgesCount === 'number') {
    publicPayload.badgesCount = Math.max(0, Math.min(24, Math.floor(publicSummary.badgesCount)));
  }
  if (typeof publicSummary.dexCount === 'number') {
    publicPayload.dexCount = Math.max(0, Math.min(999, Math.floor(publicSummary.dexCount)));
  }
  if (publicSummary.aceSlug) {
    publicPayload.aceSlug = String(publicSummary.aceSlug).slice(0, 48);
  }
  if (typeof publicSummary.aceShiny === 'boolean') {
    publicPayload.aceShiny = publicSummary.aceShiny;
  }

  try {
    const pubSnap = await getDoc(publicRef);
    if (pubSnap.exists()) {
      await updateDoc(publicRef, publicPayload);
    } else {
      await setDoc(publicRef, publicPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }
}

function mapPublicTrainerDoc(raw: Record<string, unknown>): CloudPublicTrainer {
  const updatedTs = raw.updatedAt;
  const updatedAtMs =
    updatedTs instanceof Timestamp ? updatedTs.toMillis() : undefined;
  return {
    uid: String(raw.uid ?? ''),
    playerName: String(raw.playerName ?? 'Entrenador'),
    playerLevel: Math.max(1, Math.floor(Number(raw.playerLevel) || 1)),
    trainerRankScore: Math.max(0, Math.floor(Number(raw.trainerRankScore) || 0)),
    heroGender: raw.heroGender === 'female' ? 'female' : 'male',
    heroOutfit: typeof raw.heroOutfit === 'string' ? raw.heroOutfit : 'classic',
    heroAura: typeof raw.heroAura === 'string' ? raw.heroAura : 'none',
    heroBanner: typeof raw.heroBanner === 'string' ? raw.heroBanner : 'default',
    clanTag: typeof raw.clanTag === 'string' ? raw.clanTag : undefined,
    vipTier: typeof raw.vipTier === 'string' ? raw.vipTier : undefined,
    arenaElo: typeof raw.arenaElo === 'number' ? raw.arenaElo : undefined,
    teamPower: typeof raw.teamPower === 'number' ? raw.teamPower : undefined,
    badgesCount: typeof raw.badgesCount === 'number' ? raw.badgesCount : undefined,
    dexCount: typeof raw.dexCount === 'number' ? raw.dexCount : undefined,
    aceSlug: typeof raw.aceSlug === 'string' ? raw.aceSlug : undefined,
    aceShiny: typeof raw.aceShiny === 'boolean' ? raw.aceShiny : undefined,
    updatedAtMs,
  };
}

export async function fetchCloudTrainerLeaderboard(
  maxRows = 30
): Promise<CloudPublicTrainer[]> {
  const path = 'public_profiles';
  try {
    const q = query(
      collection(db, path),
      where('trainerRankScore', '>=', 0),
      orderBy('trainerRankScore', 'desc'),
      limit(Math.max(1, Math.min(50, maxRows)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapPublicTrainerDoc(d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCloudTrainersForGift(
  maxRows = 50
): Promise<CloudPublicTrainer[]> {
  const path = 'public_profiles';
  try {
    const q = query(
      collection(db, path),
      limit(Math.max(1, Math.min(100, maxRows)))
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapPublicTrainerDoc(d.data()))
      .filter((row) => typeof row.uid === 'string' && row.uid.length > 0 && typeof row.playerName === 'string')
      .sort((a, b) => (b.playerLevel ?? 1) - (a.playerLevel ?? 1));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function findCloudTrainerByName(
  rawName: string
): Promise<CloudPublicTrainer | null> {
  const needle = rawName.trim().toLowerCase();
  if (!needle) return null;
  const trainers = await fetchCloudTrainersForGift(100);
  return (
    trainers.find((t) => t.playerName.trim().toLowerCase() === needle) ??
    trainers.find((t) => t.playerName.trim().toLowerCase().includes(needle)) ??
    null
  );
}

export async function sendCloudAdminGift(
  input: CloudAdminGiftInput
): Promise<string> {
  const safeRecipientUid = input.recipientUid.trim();
  const giftId = `gift_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const giftPath = `users/${safeRecipientUid}/gifts/${giftId}`;
  const safeGold = Math.max(0, Math.min(1_000_000_000, Math.floor(Number(input.gold) || 0)));
  const safeGems = Math.max(0, Math.min(100_000_000, Math.floor(Number(input.gems) || 0)));

  if (safeGold + safeGems <= 0) {
    throw new Error('El regalo debe incluir al menos 1 moneda de Oro o 1 Diamante Rosa.');
  }

  const userProfileRef = doc(db, 'users', safeRecipientUid);
  let userSnap;
  try {
    userSnap = await getDoc(userProfileRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${safeRecipientUid}`);
  }
  if (!userSnap.exists()) {
    throw new Error('No se encontró la cuenta en la nube para ese entrenador.');
  }

  const giftRef = doc(db, 'users', safeRecipientUid, 'gifts', giftId);
  try {
    await setDoc(giftRef, {
      giftId,
      senderUid: input.senderUid.trim(),
      senderName: (input.senderName.trim() || 'dmencia24 · Admin').slice(0, 32),
      recipientUid: safeRecipientUid,
      recipientName: (input.recipientName.trim() || 'Entrenador').slice(0, 24),
      title: (input.title?.trim() || 'Regalo Oficial de Administración').slice(0, 80),
      body: (
        input.body.trim() ||
        '¡Has recibido un regalo especial de dmencia24! Reclama tus recompensas en este correo.'
      ).slice(0, 240),
      gold: safeGold,
      gems: safeGems,
      claimed: false,
      createdAt: serverTimestamp(),
    });
    return giftId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, giftPath);
  }
}

export function subscribeUnclaimedCloudGifts(
  uid: string,
  onGifts: (gifts: CloudAdminGiftRecord[]) => void
): Unsubscribe {
  const path = `users/${uid}/gifts`;
  const giftsQuery = query(
    collection(db, 'users', uid, 'gifts'),
    where('claimed', '==', false),
    limit(30)
  );
  return onSnapshot(
    giftsQuery,
    (snap) => {
      const items: CloudAdminGiftRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const createdTs = d.createdAt;
        const createdAtMs =
          createdTs instanceof Timestamp
            ? createdTs.toMillis()
            : Date.now();
        return {
          giftId: typeof d.giftId === 'string' ? d.giftId : docSnap.id,
          senderUid: typeof d.senderUid === 'string' ? d.senderUid : '',
          senderName: typeof d.senderName === 'string' ? d.senderName : 'dmencia24 · Admin',
          recipientUid: typeof d.recipientUid === 'string' ? d.recipientUid : uid,
          recipientName: typeof d.recipientName === 'string' ? d.recipientName : 'Entrenador',
          title: typeof d.title === 'string' ? d.title : 'Regalo Oficial de Administración',
          body: typeof d.body === 'string' ? d.body : '',
          gold: Math.max(0, Math.floor(Number(d.gold) || 0)),
          gems: Math.max(0, Math.floor(Number(d.gems) || 0)),
          claimed: Boolean(d.claimed),
          createdAtMs,
        };
      });
      items.sort((a, b) => a.createdAtMs - b.createdAtMs);
      onGifts(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function markCloudAdminGiftClaimed(
  uid: string,
  giftId: string
): Promise<void> {
  const giftPath = `users/${uid}/gifts/${giftId}`;
  const giftRef = doc(db, 'users', uid, 'gifts', giftId);
  try {
    await updateDoc(giftRef, {
      claimed: true,
      claimedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, giftPath);
  }
}
