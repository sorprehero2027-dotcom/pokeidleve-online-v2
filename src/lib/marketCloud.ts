import {
  collection,
  doc,
  limit,
  onSnapshot,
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
  CreatureInstance,
  MarketBid,
  MarketCategory,
  MarketCurrency,
  MarketListing,
  MarketSaleMode,
} from '../data/gameTypes';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface CloudMarketDeliveryRecord {
  deliveryId: string;
  kind: 'sale_payout' | 'auction_won';
  listingId: string;
  senderUid: string;
  senderName: string;
  recipientUid: string;
  recipientName: string;
  currency: MarketCurrency;
  amount: number;
  label: string;
  category?: MarketCategory;
  itemId?: string;
  itemLabel?: string;
  quantity?: number;
  pokemon?: CreatureInstance;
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

function parseListingDoc(
  docId: string,
  d: Record<string, unknown>,
  viewerUid: string
): MarketListing {
  const sellerUid = typeof d.sellerUid === 'string' ? d.sellerUid : '';
  const createdTs = d.createdAt;
  const createdAtMs =
    typeof d.createdAtMs === 'number'
      ? d.createdAtMs
      : createdTs instanceof Timestamp
        ? createdTs.toMillis()
        : Date.now();
  const rawBids = Array.isArray(d.bids) ? d.bids : [];
  const bids: MarketBid[] = rawBids
    .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
    .map((b, idx) => ({
      id: typeof b.id === 'string' ? b.id : `bid_${idx}`,
      bidderUid: typeof b.bidderUid === 'string' ? b.bidderUid : undefined,
      bidderName: typeof b.bidderName === 'string' ? b.bidderName : 'Entrenador',
      amount: Math.max(1, Math.floor(Number(b.amount) || 1)),
      createdAt: typeof b.createdAt === 'string' ? b.createdAt : '',
      isPlayer: true,
    }));

  return {
    id: typeof d.id === 'string' ? d.id : docId,
    category: (d.category as MarketCategory) ?? 'pokemon',
    currency: d.currency === 'gems' ? 'gems' : 'gold',
    price: Math.max(1, Math.floor(Number(d.price) || 1)),
    saleMode: d.saleMode === 'auction' ? 'auction' : 'instant',
    bids,
    sellerUid,
    sellerName: typeof d.sellerName === 'string' ? d.sellerName : 'Entrenador',
    isPlayerSeller: Boolean(sellerUid && viewerUid && sellerUid === viewerUid),
    createdAt: createdAtMs,
    ...(typeof d.itemId === 'string' ? { itemId: d.itemId } : {}),
    ...(typeof d.itemLabel === 'string' ? { itemLabel: d.itemLabel } : {}),
    ...(typeof d.quantity === 'number' ? { quantity: d.quantity } : {}),
    ...(d.pokemon && typeof d.pokemon === 'object'
      ? { pokemon: d.pokemon as CreatureInstance }
      : {}),
  };
}

export function formatListingLabel(listing: Pick<MarketListing, 'pokemon' | 'itemLabel' | 'itemId' | 'quantity'>): string {
  if (listing.pokemon) {
    return `${listing.pokemon.nickname} Nv.${listing.pokemon.level}`;
  }
  return `${listing.itemLabel ?? listing.itemId ?? 'Objeto'} x${listing.quantity ?? 1}`;
}

export function subscribeActiveCloudMarketListings(
  viewerUid: string,
  onListings: (listings: MarketListing[]) => void
): Unsubscribe {
  const path = 'market_listings';
  const q = query(
    collection(db, path),
    where('status', '==', 'active'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((docSnap) =>
          parseListingDoc(docSnap.id, docSnap.data() as Record<string, unknown>, viewerUid)
        )
        .sort((a, b) => b.createdAt - a.createdAt);
      onListings(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function publishCloudMarketListing(input: {
  sellerUid: string;
  sellerName: string;
  category: MarketCategory;
  currency: MarketCurrency;
  price: number;
  saleMode: MarketSaleMode;
  itemId?: string;
  itemLabel?: string;
  quantity?: number;
  pokemon?: CreatureInstance;
}): Promise<MarketListing> {
  const id = `mkt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `market_listings/${id}`;
  const cleanPrice = Math.max(1, Math.min(1_000_000_000, Math.floor(Number(input.price) || 1)));
  const cleanSellerName = (input.sellerName.trim() || 'Entrenador').slice(0, 32);
  const createdAtMs = Date.now();

  const payload: Record<string, unknown> = {
    id,
    status: 'active',
    category: input.category,
    currency: input.currency,
    price: cleanPrice,
    saleMode: input.saleMode,
    bids: [],
    sellerUid: input.sellerUid.trim(),
    sellerName: cleanSellerName,
    createdAtMs,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.category === 'pokemon' && input.pokemon) {
    payload.pokemon = sanitizeForFirestore({ ...input.pokemon, inTeam: false });
  } else {
    payload.itemId = String(input.itemId || '').slice(0, 64);
    payload.itemLabel = String(input.itemLabel || input.itemId || 'Objeto').slice(0, 80);
    payload.quantity = Math.max(1, Math.min(999_999, Math.floor(Number(input.quantity) || 1)));
  }

  try {
    await setDoc(doc(db, 'market_listings', id), payload);
    return parseListingDoc(id, payload, input.sellerUid);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function buyCloudMarketListing(input: {
  listingId: string;
  buyerUid: string;
  buyerName: string;
}): Promise<MarketListing> {
  const path = `market_listings/${input.listingId}`;
  const listingRef = doc(db, 'market_listings', input.listingId);
  const cleanBuyerName = (input.buyerName.trim() || 'Entrenador').slice(0, 32);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(listingRef);
      if (!snap.exists()) {
        throw new Error('La publicación ya no existe en el Market.');
      }
      const raw = snap.data() as Record<string, unknown>;
      if (raw.status !== 'active') {
        throw new Error('Otro entrenador ya compró o retiró esta publicación.');
      }
      if (raw.saleMode === 'auction') {
        throw new Error('Esta publicación es una subasta: debes enviar una puja.');
      }
      const sellerUid = String(raw.sellerUid || '');
      if (!sellerUid || sellerUid === input.buyerUid) {
        throw new Error('No puedes comprar tu propia publicación.');
      }

      const parsed = parseListingDoc(snap.id, raw, input.buyerUid);
      const label = formatListingLabel(parsed).slice(0, 100);

      tx.update(listingRef, {
        status: 'sold',
        buyerUid: input.buyerUid,
        buyerName: cleanBuyerName,
        soldPrice: parsed.price,
        updatedAt: serverTimestamp(),
      });

      const sellerDeliveryRef = doc(db, 'users', sellerUid, 'market_deliveries', input.listingId);
      tx.set(sellerDeliveryRef, {
        deliveryId: input.listingId,
        kind: 'sale_payout',
        listingId: input.listingId,
        senderUid: input.buyerUid,
        senderName: cleanBuyerName,
        recipientUid: sellerUid,
        recipientName: parsed.sellerName.slice(0, 32),
        currency: parsed.currency,
        amount: parsed.price,
        label,
        claimed: false,
        createdAt: serverTimestamp(),
      });

      return parsed;
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('ya compró') ||
        error.message.includes('ya no existe') ||
        error.message.includes('propia publicación') ||
        error.message.includes('subasta'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function placeCloudMarketBid(input: {
  listingId: string;
  bidderUid: string;
  bidderName: string;
  amount: number;
}): Promise<void> {
  const path = `market_listings/${input.listingId}`;
  const listingRef = doc(db, 'market_listings', input.listingId);
  const cleanAmt = Math.max(1, Math.min(1_000_000_000, Math.floor(Number(input.amount) || 0)));
  const cleanBidderName = (input.bidderName.trim() || 'Entrenador').slice(0, 32);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(listingRef);
      if (!snap.exists()) {
        throw new Error('La subasta ya no existe.');
      }
      const raw = snap.data() as Record<string, unknown>;
      if (raw.status !== 'active' || raw.saleMode !== 'auction') {
        throw new Error('Esta subasta ya cerró o fue retirada.');
      }
      if (raw.sellerUid === input.bidderUid) {
        throw new Error('No puedes pujar en tu propia subasta.');
      }
      const parsed = parseListingDoc(snap.id, raw, input.bidderUid);
      const existingBids = parsed.bids ?? [];
      if (existingBids.length >= 30) {
        throw new Error('Esta subasta alcanzó el máximo de 30 pujas.');
      }
      const highest = existingBids.reduce((mx, b) => Math.max(mx, b.amount), parsed.price);
      if (cleanAmt < parsed.price || (existingBids.length > 0 && cleanAmt <= highest)) {
        throw new Error('Tu puja debe superar la puja actual más alta.');
      }

      const nextBid = {
        id: `bid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        bidderUid: input.bidderUid,
        bidderName: cleanBidderName,
        amount: cleanAmt,
        createdAt: new Date().toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        isPlayer: true,
      };
      const sanitizedBids = [...existingBids, nextBid].map((b) => sanitizeForFirestore(b));

      tx.update(listingRef, {
        bids: sanitizedBids,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('subasta') || error.message.includes('puja'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function acceptCloudMarketBid(input: {
  listingId: string;
  sellerUid: string;
  sellerName: string;
  bidId: string;
}): Promise<{ listing: MarketListing; winningBid: MarketBid }> {
  const path = `market_listings/${input.listingId}`;
  const listingRef = doc(db, 'market_listings', input.listingId);
  const cleanSellerName = (input.sellerName.trim() || 'Entrenador').slice(0, 32);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(listingRef);
      if (!snap.exists()) {
        throw new Error('La subasta ya no existe.');
      }
      const raw = snap.data() as Record<string, unknown>;
      if (raw.status !== 'active' || raw.saleMode !== 'auction') {
        throw new Error('Esta subasta ya fue cerrada.');
      }
      if (raw.sellerUid !== input.sellerUid) {
        throw new Error('Solo el vendedor puede adjudicar esta subasta.');
      }

      const parsed = parseListingDoc(snap.id, raw, input.sellerUid);
      const chosenBid = (parsed.bids ?? []).find((b) => b.id === input.bidId);
      if (!chosenBid || !chosenBid.bidderUid) {
        throw new Error('No se encontró esa puja válida.');
      }

      const label = formatListingLabel(parsed).slice(0, 100);
      tx.update(listingRef, {
        status: 'sold',
        buyerUid: chosenBid.bidderUid,
        buyerName: chosenBid.bidderName.slice(0, 32),
        soldPrice: chosenBid.amount,
        updatedAt: serverTimestamp(),
      });

      const winnerDeliveryRef = doc(
        db,
        'users',
        chosenBid.bidderUid,
        'market_deliveries',
        input.listingId
      );
      const deliveryDoc: Record<string, unknown> = {
        deliveryId: input.listingId,
        kind: 'auction_won',
        listingId: input.listingId,
        senderUid: input.sellerUid,
        senderName: cleanSellerName,
        recipientUid: chosenBid.bidderUid,
        recipientName: chosenBid.bidderName.slice(0, 32),
        currency: parsed.currency,
        amount: chosenBid.amount,
        label,
        category: parsed.category,
        claimed: false,
        createdAt: serverTimestamp(),
      };
      if (parsed.pokemon) {
        deliveryDoc.pokemon = sanitizeForFirestore(parsed.pokemon);
      } else {
        if (parsed.itemId) deliveryDoc.itemId = parsed.itemId;
        if (parsed.itemLabel) deliveryDoc.itemLabel = parsed.itemLabel;
        if (parsed.quantity) deliveryDoc.quantity = parsed.quantity;
      }

      tx.set(winnerDeliveryRef, deliveryDoc);
      return { listing: parsed, winningBid: chosenBid };
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('subasta') || error.message.includes('puja') || error.message.includes('vendedor'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function cancelCloudMarketListing(input: {
  listingId: string;
  actorUid: string;
}): Promise<MarketListing> {
  const path = `market_listings/${input.listingId}`;
  const listingRef = doc(db, 'market_listings', input.listingId);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(listingRef);
      if (!snap.exists()) {
        throw new Error('La publicación ya no existe.');
      }
      const raw = snap.data() as Record<string, unknown>;
      if (raw.status !== 'active') {
        throw new Error('Esta publicación ya fue comprada o retirada.');
      }
      if (raw.sellerUid !== input.actorUid) {
        throw new Error('Solo el dueño de la publicación puede retirarla.');
      }
      const parsed = parseListingDoc(snap.id, raw, input.actorUid);
      tx.update(listingRef, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      return parsed;
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('publicación') || error.message.includes('dueño'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUnclaimedMarketDeliveries(
  uid: string,
  onDeliveries: (deliveries: CloudMarketDeliveryRecord[]) => void
): Unsubscribe {
  const path = `users/${uid}/market_deliveries`;
  const q = query(
    collection(db, 'users', uid, 'market_deliveries'),
    where('claimed', '==', false),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: CloudMarketDeliveryRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const createdTs = d.createdAt;
        const createdAtMs =
          createdTs instanceof Timestamp ? createdTs.toMillis() : Date.now();
        return {
          deliveryId: typeof d.deliveryId === 'string' ? d.deliveryId : docSnap.id,
          kind: d.kind === 'auction_won' ? 'auction_won' : 'sale_payout',
          listingId: typeof d.listingId === 'string' ? d.listingId : docSnap.id,
          senderUid: typeof d.senderUid === 'string' ? d.senderUid : '',
          senderName: typeof d.senderName === 'string' ? d.senderName : 'Entrenador',
          recipientUid: typeof d.recipientUid === 'string' ? d.recipientUid : uid,
          recipientName: typeof d.recipientName === 'string' ? d.recipientName : 'Entrenador',
          currency: d.currency === 'gems' ? 'gems' : 'gold',
          amount: Math.max(1, Math.floor(Number(d.amount) || 1)),
          label: typeof d.label === 'string' ? d.label : 'Venta en Market',
          ...(typeof d.category === 'string'
            ? { category: d.category as MarketCategory }
            : {}),
          ...(typeof d.itemId === 'string' ? { itemId: d.itemId } : {}),
          ...(typeof d.itemLabel === 'string' ? { itemLabel: d.itemLabel } : {}),
          ...(typeof d.quantity === 'number' ? { quantity: d.quantity } : {}),
          ...(d.pokemon && typeof d.pokemon === 'object'
            ? { pokemon: d.pokemon as CreatureInstance }
            : {}),
          claimed: Boolean(d.claimed),
          createdAtMs,
        };
      });
      items.sort((a, b) => a.createdAtMs - b.createdAtMs);
      onDeliveries(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function markCloudMarketDeliveryClaimed(
  uid: string,
  deliveryId: string
): Promise<void> {
  const path = `users/${uid}/market_deliveries/${deliveryId}`;
  const ref = doc(db, 'users', uid, 'market_deliveries', deliveryId);
  try {
    await updateDoc(ref, {
      claimed: true,
      claimedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
