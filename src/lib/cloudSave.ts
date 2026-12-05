import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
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

export async function fetchCloudTrainerLeaderboard(
  maxRows = 25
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
    return snap.docs.map((d) => d.data() as CloudPublicTrainer);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
