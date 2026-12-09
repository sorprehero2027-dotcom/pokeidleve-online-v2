import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  CharacterGender,
  ClanDef,
  ClanEmblemId,
  ClanInviteRecord,
  ClanMember,
  ClanPassiveKind,
  FriendChatMessage,
} from '../data/gameTypes';
import { CLAN_MAX_MEMBERS, computeClanEffectiveLevel } from '../data/itemsCatalog';
import { CloudPublicTrainer } from './cloudSave';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface CloudFriendThreadRecord {
  threadId: string;
  participants: string[];
  friendUid: string;
  friendName: string;
  friendLevel: number;
  friendGender: CharacterGender;
  friendAceSlug: string;
  lastMessageText: string;
  lastMessageAtMs: number;
}

export interface TrainerMetaSnapshot {
  uid: string;
  name: string;
  level: number;
  gender: CharacterGender;
  aceSlug: string;
}

export function buildFriendThreadId(uidA: string, uidB: string): string {
  const sorted = [uidA.trim(), uidB.trim()].sort();
  return `${sorted[0]}_${sorted[1]}`;
}

function mapThreadDoc(
  docId: string,
  d: Record<string, unknown>,
  myUid: string
): CloudFriendThreadRecord | null {
  const participants = Array.isArray(d.participants)
    ? d.participants.filter((x): x is string => typeof x === 'string')
    : [];
  const friendUid = participants.find((u) => u !== myUid);
  if (!friendUid) return null;
  const namesByUid =
    d.namesByUid && typeof d.namesByUid === 'object'
      ? (d.namesByUid as Record<string, unknown>)
      : {};
  const metaByUid =
    d.metaByUid && typeof d.metaByUid === 'object'
      ? (d.metaByUid as Record<string, unknown>)
      : {};
  const friendMeta =
    metaByUid[friendUid] && typeof metaByUid[friendUid] === 'object'
      ? (metaByUid[friendUid] as Record<string, unknown>)
      : {};
  const lastAtMs =
    typeof d.lastMessageAtMs === 'number' && Number.isFinite(d.lastMessageAtMs)
      ? d.lastMessageAtMs
      : d.updatedAt instanceof Timestamp
        ? d.updatedAt.toMillis()
        : Date.now();

  return {
    threadId: typeof d.threadId === 'string' ? d.threadId : docId,
    participants,
    friendUid,
    friendName:
      typeof namesByUid[friendUid] === 'string' && namesByUid[friendUid]
        ? String(namesByUid[friendUid])
        : 'Entrenador',
    friendLevel: Math.max(1, Math.floor(Number(friendMeta.level) || 1)),
    friendGender: friendMeta.gender === 'female' ? 'female' : 'male',
    friendAceSlug:
      typeof friendMeta.aceSlug === 'string' && friendMeta.aceSlug
        ? friendMeta.aceSlug
        : 'pikachu',
    lastMessageText: typeof d.lastMessageText === 'string' ? d.lastMessageText : '',
    lastMessageAtMs: lastAtMs,
  };
}

export function subscribeCloudFriendThreads(
  myUid: string,
  onThreads: (threads: CloudFriendThreadRecord[]) => void
): Unsubscribe {
  const path = 'friend_threads';
  const q = query(
    collection(db, path),
    where('participants', 'array-contains', myUid),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((docSnap) => mapThreadDoc(docSnap.id, docSnap.data(), myUid))
        .filter((t): t is CloudFriendThreadRecord => t !== null)
        .sort((a, b) => b.lastMessageAtMs - a.lastMessageAtMs);
      onThreads(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeCloudFriendMessages(
  threadId: string,
  myUid: string,
  onMessages: (messages: FriendChatMessage[]) => void
): Unsubscribe {
  const path = `friend_threads/${threadId}/messages`;
  const q = query(
    collection(db, 'friend_threads', threadId, 'messages'),
    orderBy('createdAtMs', 'desc'),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: FriendChatMessage[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const createdAtMs =
            typeof d.createdAtMs === 'number' && Number.isFinite(d.createdAtMs)
              ? d.createdAtMs
              : d.createdAt instanceof Timestamp
                ? d.createdAt.toMillis()
                : Date.now();
          const senderUid = typeof d.senderUid === 'string' ? d.senderUid : '';
          return {
            id: typeof d.id === 'string' ? d.id : docSnap.id,
            sender: typeof d.senderName === 'string' ? d.senderName : 'Entrenador',
            text: typeof d.text === 'string' ? d.text : '',
            timestamp: new Date(createdAtMs).toLocaleTimeString('es-ES', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            isMine: senderUid === myUid,
            _ms: createdAtMs,
          };
        })
        .sort((a, b) => a._ms - b._ms)
        .map(({ _ms: _unused, ...rest }) => rest);
      onMessages(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createOrOpenCloudFriendThread(
  me: TrainerMetaSnapshot,
  target: CloudPublicTrainer
): Promise<string> {
  const threadId = buildFriendThreadId(me.uid, target.uid);
  const path = `friend_threads/${threadId}`;
  const threadRef = doc(db, 'friend_threads', threadId);
  const participants = [me.uid, target.uid].sort();
  const nowMs = Date.now();
  const namesByUid = {
    [me.uid]: me.name.trim().slice(0, 24) || 'Entrenador',
    [target.uid]: target.playerName.trim().slice(0, 24) || 'Entrenador',
  };
  const metaByUid = {
    [me.uid]: {
      level: Math.max(1, Math.floor(me.level)),
      gender: me.gender,
      aceSlug: me.aceSlug || 'pikachu',
    },
    [target.uid]: {
      level: Math.max(1, Math.floor(target.playerLevel || 1)),
      gender: target.heroGender,
      aceSlug: target.aceSlug || 'pikachu',
    },
  };

  try {
    const existing = await getDoc(threadRef);
    if (existing.exists()) {
      return threadId;
    }
    const greetingText = `¡${me.name} te agregó como amigo en Villa Brisa!`;
    await setDoc(threadRef, {
      threadId,
      participants,
      participantA: participants[0],
      participantB: participants[1],
      namesByUid,
      metaByUid,
      lastMessageText: greetingText.slice(0, 220),
      lastMessageSenderUid: me.uid,
      lastMessageAtMs: nowMs,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const firstMsgId = `msg_${nowMs.toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    await setDoc(doc(db, 'friend_threads', threadId, 'messages', firstMsgId), {
      id: firstMsgId,
      threadId,
      senderUid: me.uid,
      senderName: me.name.trim().slice(0, 32) || 'Entrenador',
      text: greetingText.slice(0, 220),
      createdAtMs: nowMs,
      createdAt: serverTimestamp(),
    });
    return threadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function sendCloudFriendDirectMessage(
  threadId: string,
  me: TrainerMetaSnapshot,
  rawText: string
): Promise<void> {
  const cleanText = rawText.trim().slice(0, 220);
  if (!cleanText) return;
  const nowMs = Date.now();
  const msgId = `msg_${nowMs.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const msgPath = `friend_threads/${threadId}/messages/${msgId}`;
  const threadRef = doc(db, 'friend_threads', threadId);
  const msgRef = doc(db, 'friend_threads', threadId, 'messages', msgId);

  try {
    const threadSnap = await getDoc(threadRef);
    if (!threadSnap.exists()) {
      throw new Error('La conversación ya no existe en la nube.');
    }
    const data = threadSnap.data();
    const prevNames =
      data.namesByUid && typeof data.namesByUid === 'object'
        ? (data.namesByUid as Record<string, unknown>)
        : {};
    const prevMeta =
      data.metaByUid && typeof data.metaByUid === 'object'
        ? (data.metaByUid as Record<string, unknown>)
        : {};

    await setDoc(msgRef, {
      id: msgId,
      threadId,
      senderUid: me.uid,
      senderName: me.name.trim().slice(0, 32) || 'Entrenador',
      text: cleanText,
      createdAtMs: nowMs,
      createdAt: serverTimestamp(),
    });

    await updateDoc(threadRef, {
      namesByUid: {
        ...prevNames,
        [me.uid]: me.name.trim().slice(0, 24) || 'Entrenador',
      },
      metaByUid: {
        ...prevMeta,
        [me.uid]: {
          level: Math.max(1, Math.floor(me.level)),
          gender: me.gender,
          aceSlug: me.aceSlug || 'pikachu',
        },
      },
      lastMessageText: cleanText,
      lastMessageSenderUid: me.uid,
      lastMessageAtMs: nowMs,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, msgPath);
  }
}

export async function deleteCloudFriendThread(threadId: string): Promise<void> {
  const path = `friend_threads/${threadId}`;
  try {
    await deleteDoc(doc(db, 'friend_threads', threadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Shared Multiplayer Clans (/clans/{clanId}) ---

function mapCloudClanDoc(docId: string, d: Record<string, unknown>, myUid?: string | null): ClanDef {
  const membersRaw = Array.isArray(d.members) ? d.members : [];
  const members: ClanMember[] = membersRaw
    .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
    .map((m, idx) => {
      const mUid = typeof m.uid === 'string' ? m.uid : undefined;
      return {
        id: typeof m.id === 'string' ? m.id : mUid || `cm-${idx}`,
        uid: mUid,
        name: typeof m.name === 'string' ? m.name : 'Entrenador',
        level: Math.max(1, Math.floor(Number(m.level) || 1)),
        role:
          m.role === 'Líder' || m.role === 'Oficial' || m.role === 'Miembro'
            ? m.role
            : 'Miembro',
        aceSlug: typeof m.aceSlug === 'string' ? m.aceSlug : 'pikachu',
        contribution: Math.max(0, Math.floor(Number(m.contribution) || 0)),
        joinedAt: typeof m.joinedAt === 'string' ? m.joinedAt : undefined,
        isPlayer: Boolean(myUid && mUid && mUid === myUid),
      };
    });

  const invitesRaw = Array.isArray(d.pendingInvites) ? d.pendingInvites : [];
  const pendingInvites: ClanInviteRecord[] = invitesRaw
    .filter((i): i is Record<string, unknown> => Boolean(i && typeof i === 'object'))
    .map((inv, idx) => ({
      id: typeof inv.id === 'string' ? inv.id : `inv-${idx}`,
      targetUid: typeof inv.targetUid === 'string' ? inv.targetUid : undefined,
      trainerName: typeof inv.trainerName === 'string' ? inv.trainerName : 'Entrenador',
      invitedBy: typeof inv.invitedBy === 'string' ? inv.invitedBy : 'Líder',
      sentAt: typeof inv.sentAt === 'string' ? inv.sentAt : '',
      status: inv.status === 'accepted' ? 'accepted' : 'pending',
    }));

  const exp = Math.max(0, Math.floor(Number(d.exp) || 0));
  const computedLv = computeClanEffectiveLevel(exp, members.length).level;
  return {
    id: typeof d.id === 'string' ? d.id : docId,
    name: typeof d.name === 'string' ? d.name : 'Clan',
    tag: typeof d.tag === 'string' ? d.tag : 'CLN',
    motto: typeof d.motto === 'string' ? d.motto : '',
    emblem:
      d.emblem === 'dragon' ||
      d.emblem === 'phoenix' ||
      d.emblem === 'crystal' ||
      d.emblem === 'shadow' ||
      d.emblem === 'crown'
        ? d.emblem
        : 'dragon',
    passive:
      d.passive === 'gold_hunt' || d.passive === 'exp_boost' || d.passive === 'capture_rate'
        ? d.passive
        : 'gold_hunt',
    level: Math.max(1, Math.min(5, Math.max(Number(d.level) || 1, computedLv))),
    exp,
    maxMembers: CLAN_MAX_MEMBERS,
    leaderUid: typeof d.leaderUid === 'string' ? d.leaderUid : undefined,
    leaderName: typeof d.leaderName === 'string' ? d.leaderName : 'Líder',
    subLeaderUid: typeof d.subLeaderUid === 'string' ? d.subLeaderUid : undefined,
    subLeaderName: typeof d.subLeaderName === 'string' ? d.subLeaderName : undefined,
    createdAt: typeof d.createdAtDate === 'string' ? d.createdAtDate : undefined,
    memberUids: Array.isArray(d.memberUids)
      ? d.memberUids.filter((u): u is string => typeof u === 'string')
      : [],
    members,
    invitedUids: Array.isArray(d.invitedUids)
      ? d.invitedUids.filter((u): u is string => typeof u === 'string')
      : [],
    pendingInvites,
    treasuryGold: Math.max(0, Math.floor(Number(d.treasuryGold) || 0)),
    isCloudClan: true,
  };
}

export function subscribeCloudClans(
  myUid: string,
  onClans: (clans: ClanDef[]) => void
): Unsubscribe {
  const path = 'clans';
  const q = query(
    collection(db, path),
    where('maxMembers', '==', CLAN_MAX_MEMBERS),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((docSnap) => mapCloudClanDoc(docSnap.id, docSnap.data(), myUid))
        .sort((a, b) => b.level - a.level || b.members.length - a.members.length || b.exp - a.exp);
      onClans(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeCloudClanById(
  clanId: string,
  myUid: string,
  onClan: (clan: ClanDef | null) => void
): Unsubscribe {
  const path = `clans/${clanId}`;
  return onSnapshot(
    doc(db, 'clans', clanId),
    (snap) => {
      if (!snap.exists()) {
        onClan(null);
        return;
      }
      onClan(mapCloudClanDoc(snap.id, snap.data(), myUid));
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function createCloudClan(input: {
  leaderUid: string;
  leaderName: string;
  leaderLevel: number;
  leaderAceSlug: string;
  name: string;
  tag: string;
  motto: string;
  emblem: ClanEmblemId;
  passive: ClanPassiveKind;
}): Promise<ClanDef> {
  const clanId = `clan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `clans/${clanId}`;
  const todayStr = new Date().toISOString().slice(0, 10);
  const founderMember: ClanMember = {
    id: input.leaderUid,
    uid: input.leaderUid,
    name: input.leaderName.trim().slice(0, 24) || 'Entrenador',
    level: Math.max(1, Math.floor(input.leaderLevel)),
    role: 'Líder',
    aceSlug: input.leaderAceSlug || 'charmander',
    contribution: 0,
    joinedAt: todayStr,
  };

  const payload = {
    id: clanId,
    name: input.name.trim().slice(0, 24),
    tag: input.tag.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4),
    motto:
      input.motto.trim().slice(0, 90) || 'Entrenadores unidos por Kanto y Johto.',
    emblem: input.emblem,
    passive: input.passive,
    level: 1,
    exp: 0,
    maxMembers: CLAN_MAX_MEMBERS,
    leaderUid: input.leaderUid,
    leaderName: founderMember.name,
    treasuryGold: 0,
    memberUids: [input.leaderUid],
    members: [founderMember],
    invitedUids: [],
    pendingInvites: [],
    createdAtDate: todayStr,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'clans', clanId), payload);
    return {
      ...mapCloudClanDoc(clanId, payload as unknown as Record<string, unknown>, input.leaderUid),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinCloudClan(
  clanId: string,
  member: { uid: string; name: string; level: number; aceSlug: string }
): Promise<ClanDef> {
  const path = `clans/${clanId}`;
  const clanRef = doc(db, 'clans', clanId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(clanRef);
      if (!snap.exists()) {
        throw new Error('Este Clan ya no existe en la nube.');
      }
      const mapped = mapCloudClanDoc(snap.id, snap.data(), member.uid);
      const currentUids = mapped.memberUids ?? [];
      if (currentUids.includes(member.uid)) {
        return mapped;
      }
      if (currentUids.length >= mapped.maxMembers) {
        throw new Error(`El Clan [${mapped.tag}] está lleno (${mapped.maxMembers}/${mapped.maxMembers}).`);
      }
      const nextMember: ClanMember = {
        id: member.uid,
        uid: member.uid,
        name: member.name.trim().slice(0, 24) || 'Entrenador',
        level: Math.max(1, Math.floor(member.level)),
        role: 'Miembro',
        aceSlug: member.aceSlug || 'pikachu',
        contribution: 0,
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      const nextUids = [...currentUids, member.uid];
      const nextMembers = [...mapped.members.map(({ isPlayer: _ip, ...m }) => m), nextMember];
      const nextLevel = computeClanEffectiveLevel(mapped.exp, nextMembers.length).level;
      const nextInvitedUids = (mapped.invitedUids ?? []).filter((u) => u !== member.uid);
      const nextInvites = (mapped.pendingInvites ?? []).map((inv) =>
        inv.targetUid === member.uid ? { ...inv, status: 'accepted' as const } : inv
      );

      tx.update(clanRef, {
        memberUids: nextUids,
        members: nextMembers,
        level: nextLevel,
        invitedUids: nextInvitedUids,
        pendingInvites: nextInvites,
        updatedAt: serverTimestamp(),
      });

      return {
        ...mapped,
        level: nextLevel,
        memberUids: nextUids,
        members: nextMembers.map((m) => ({ ...m, isPlayer: m.uid === member.uid })),
        invitedUids: nextInvitedUids,
        pendingInvites: nextInvites,
      };
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('ya no existe') || error.message.includes('está lleno'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function leaveOrDisbandCloudClan(
  clanId: string,
  uid: string
): Promise<'disbanded' | 'left'> {
  const path = `clans/${clanId}`;
  const clanRef = doc(db, 'clans', clanId);
  try {
    const snap = await getDoc(clanRef);
    if (!snap.exists()) return 'disbanded';
    const d = snap.data();
    if (d.leaderUid === uid) {
      await deleteDoc(clanRef);
      return 'disbanded';
    }
    await runTransaction(db, async (tx) => {
      const txSnap = await tx.get(clanRef);
      if (!txSnap.exists()) return;
      const mapped = mapCloudClanDoc(txSnap.id, txSnap.data(), uid);
      const nextUids = (mapped.memberUids ?? []).filter((u) => u !== uid);
      const nextMembers = mapped.members
        .filter((m) => m.uid !== uid && m.id !== uid)
        .map(({ isPlayer: _ip, ...m }) => m);
      const nextLevel = computeClanEffectiveLevel(mapped.exp, nextMembers.length).level;
      const updateBody: Record<string, unknown> = {
        memberUids: nextUids,
        members: nextMembers,
        level: nextLevel,
        updatedAt: serverTimestamp(),
      };
      if (mapped.subLeaderUid === uid) {
        updateBody.subLeaderUid = deleteField();
        updateBody.subLeaderName = deleteField();
      }
      tx.update(clanRef, updateBody);
    });
    return 'left';
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function donateToCloudClan(input: {
  clanId: string;
  uid: string;
  goldCost: number;
  expGain: number;
  playerLevel: number;
  aceSlug: string;
}): Promise<ClanDef | null> {
  const path = `clans/${input.clanId}`;
  const clanRef = doc(db, 'clans', input.clanId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(clanRef);
      if (!snap.exists()) return null;
      const mapped = mapCloudClanDoc(snap.id, snap.data(), input.uid);
      if (!(mapped.memberUids ?? []).includes(input.uid)) return null;
      const nextExp = mapped.exp + Math.max(0, Math.floor(input.expGain));
      const nextGold = mapped.treasuryGold + Math.max(0, Math.floor(input.goldCost));
      const nextMembers = mapped.members.map(({ isPlayer: _ip, ...m }) =>
        m.uid === input.uid || m.id === input.uid
          ? {
              ...m,
              level: Math.max(1, Math.floor(input.playerLevel)),
              aceSlug: input.aceSlug || m.aceSlug,
              contribution: m.contribution + Math.max(0, Math.floor(input.expGain)),
            }
          : m
      );
      const nextLevel = computeClanEffectiveLevel(nextExp, nextMembers.length).level;
      tx.update(clanRef, {
        exp: nextExp,
        level: nextLevel,
        treasuryGold: nextGold,
        members: nextMembers,
        updatedAt: serverTimestamp(),
      });
      return {
        ...mapped,
        exp: nextExp,
        level: nextLevel,
        treasuryGold: nextGold,
        members: nextMembers.map((m) => ({ ...m, isPlayer: m.uid === input.uid })),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function inviteTrainerToCloudClan(input: {
  clanId: string;
  target: CloudPublicTrainer;
  invitedBy: string;
}): Promise<void> {
  const path = `clans/${input.clanId}`;
  const clanRef = doc(db, 'clans', input.clanId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(clanRef);
      if (!snap.exists()) {
        throw new Error('El Clan ya no existe.');
      }
      const mapped = mapCloudClanDoc(snap.id, snap.data());
      if ((mapped.memberUids ?? []).includes(input.target.uid)) {
        throw new Error(`${input.target.playerName} ya pertenece a tu Clan.`);
      }
      if ((mapped.invitedUids ?? []).includes(input.target.uid)) {
        throw new Error(`${input.target.playerName} ya tiene una invitación pendiente.`);
      }
      const inviteRecord: ClanInviteRecord = {
        id: `inv_${Date.now().toString(36)}`,
        targetUid: input.target.uid,
        trainerName: input.target.playerName.slice(0, 24),
        invitedBy: input.invitedBy.slice(0, 24),
        sentAt: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        status: 'pending',
      };
      const nextInvitedUids = [input.target.uid, ...(mapped.invitedUids ?? [])].slice(0, 20);
      const nextInvites = [inviteRecord, ...(mapped.pendingInvites ?? [])].slice(0, 20);
      tx.update(clanRef, {
        invitedUids: nextInvitedUids,
        pendingInvites: nextInvites,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('ya pertenece') ||
        error.message.includes('ya tiene una invitación') ||
        error.message.includes('ya no existe'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function manageCloudClanMember(input: {
  clanId: string;
  actorUid: string;
  targetMemberId: string;
  action: 'promote' | 'demote' | 'kick';
}): Promise<void> {
  const path = `clans/${input.clanId}`;
  const clanRef = doc(db, 'clans', input.clanId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(clanRef);
      if (!snap.exists()) return;
      const mapped = mapCloudClanDoc(snap.id, snap.data(), input.actorUid);
      if (mapped.leaderUid !== input.actorUid) return;
      const target = mapped.members.find(
        (m) => (m.uid === input.targetMemberId || m.id === input.targetMemberId) && m.uid !== input.actorUid
      );
      if (!target) return;

      const targetUid = target.uid ?? target.id;
      const nextMembers =
        input.action === 'kick'
          ? mapped.members
              .filter((m) => m.uid !== targetUid && m.id !== targetUid)
              .map(({ isPlayer: _ip, ...m }) => m)
          : mapped.members.map(({ isPlayer: _ip, ...m }) =>
              m.uid === targetUid || m.id === targetUid
                ? {
                    ...m,
                    role:
                      input.action === 'promote'
                        ? ('Oficial' as const)
                        : ('Miembro' as const),
                  }
                : m
            );

      const nextUids =
        input.action === 'kick'
          ? (mapped.memberUids ?? []).filter((u) => u !== targetUid)
          : mapped.memberUids ?? [];
      const nextLevel = computeClanEffectiveLevel(mapped.exp, nextMembers.length).level;
      const patch: Record<string, unknown> = {
        memberUids: nextUids,
        members: nextMembers,
        level: nextLevel,
        updatedAt: serverTimestamp(),
      };
      if (input.action === 'promote') {
        patch.subLeaderUid = targetUid;
        patch.subLeaderName = target.name;
      } else if (mapped.subLeaderUid === targetUid) {
        patch.subLeaderUid = deleteField();
        patch.subLeaderName = deleteField();
      }
      tx.update(clanRef, patch);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function renameCloudClanMember(input: {
  clanId: string;
  uid: string;
  newName: string;
}): Promise<ClanDef | null> {
  const cleanName = input.newName.trim().slice(0, 24);
  if (!cleanName) return null;
  const path = `clans/${input.clanId}`;
  const clanRef = doc(db, 'clans', input.clanId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(clanRef);
      if (!snap.exists()) return null;
      const mapped = mapCloudClanDoc(snap.id, snap.data(), input.uid);
      if (!(mapped.memberUids ?? []).includes(input.uid)) return null;
      const nextMembers = mapped.members.map(({ isPlayer: _ip, ...m }) =>
        m.uid === input.uid || m.id === input.uid ? { ...m, name: cleanName } : m
      );
      tx.update(clanRef, {
        members: nextMembers,
        updatedAt: serverTimestamp(),
      });
      return {
        ...mapped,
        members: nextMembers.map((m) => ({ ...m, isPlayer: m.uid === input.uid })),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

