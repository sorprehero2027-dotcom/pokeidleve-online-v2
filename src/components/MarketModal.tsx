import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Package,
  PlusCircle,
  Search,
  Sparkles,
  Tag,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  BallKind,
  BerryId,
  CreatureInstance,
  ElementType,
  EvoStoneId,
  HeldItemId,
  InventoryState,
  LanguageCode,
  MarketCategory,
  MarketCurrency,
  MarketListing,
  MarketSaleMode,
  MarketSoldRecord,
  ReviveKind,
  StatusHealKind,
} from '../data/gameTypes';
import { EVO_STONES_CATALOG, EVO_STONE_ORDER } from '../data/evolutionData';
import {
  BERRIES_CATALOG,
  BERRY_ORDER,
  ESSENCE_ELEMENTS,
  HELD_ITEMS_CATALOG,
  HELD_ITEM_ORDER,
  POTION_CATALOG,
  REVIVE_CATALOG,
  REVIVE_ORDER,
  STATUS_HEAL_CATALOG,
  STATUS_HEAL_ORDER,
  TM_BY_ID,
  TM_CATALOG,
} from '../data/itemsCatalog';
import { tr } from '../data/i18n';
import {
  ASSET_URLS,
  BALL_CONFIG,
  ELEMENT_COLORS,
  getPokemonAnimUrl,
  POKEMON_BY_SLUG,
  RARITY_CONFIG,
} from '../data/worldData';
import { LoadedGameAssets, resolveSkillIconUrl } from '../engine/spriteLoader';
import { PinkGemIcon } from './PinkGemIcon';

export interface PublishItemPayload {
  category: Exclude<MarketCategory, 'pokemon'>;
  itemId: string;
  itemLabel: string;
  quantity: number;
  currency: MarketCurrency;
  price: number;
  saleMode: MarketSaleMode;
}

export interface PublishPokemonPayload {
  pokemonUid: string;
  currency: MarketCurrency;
  price: number;
  saleMode: MarketSaleMode;
}

interface MarketModalProps {
  assets: LoadedGameAssets;
  playerName: string;
  gold: number;
  gems: number;
  creatures: CreatureInstance[];
  activeCreatureUid: string;
  teamCount: number;
  inventory: InventoryState;
  listings: MarketListing[];
  soldHistory: MarketSoldRecord[];
  lang?: LanguageCode;
  isCloudSession?: boolean;
  marketActionBusy?: boolean;
  marketStatusNote?: { ok: boolean; text: string } | null;
  onClearMarketStatus?: () => void;
  onBuyListing: (listingId: string) => void | Promise<void>;
  onPlaceBid: (listingId: string, amount: number) => void | Promise<void>;
  onAcceptBid: (listingId: string, bidId: string) => void | Promise<void>;
  onCancelListing: (listingId: string) => void | Promise<void>;
  onPublishPokemon: (payload: PublishPokemonPayload) => void | Promise<void>;
  onPublishItem: (payload: PublishItemPayload) => void | Promise<void>;
  onClose: () => void;
}

interface SellableItemEntry {
  key: string;
  category: Exclude<MarketCategory, 'pokemon'>;
  itemId: string;
  label: string;
  subLabel: string;
  owned: number;
  suggestedGold: number;
  suggestedGems: number;
  iconUrl: string;
}

type BrowseFilter = 'all' | 'pokemon' | 'tm' | 'held' | 'stone_essence' | 'consumables' | 'ball';

function resolveMarketItemIcon(
  assets: LoadedGameAssets,
  category: Exclude<MarketCategory, 'pokemon'>,
  itemId: string
): string {
  if (category === 'tm') {
    const tm = TM_BY_ID[itemId];
    return tm ? resolveSkillIconUrl(assets, tm.id, tm.element) : assets.dockIconUrls.bag;
  }
  if (category === 'held') {
    return assets.heldUrls[itemId as HeldItemId] ?? assets.dockIconUrls.bag;
  }
  if (category === 'stone') {
    if (itemId === 'master_key') return assets.masterKeyUrl;
    return assets.stoneUrls[itemId as EvoStoneId] ?? assets.dockIconUrls.bag;
  }
  if (category === 'berry') {
    return assets.berryUrls[itemId as BerryId] ?? assets.dockIconUrls.bag;
  }
  if (category === 'essence') {
    return assets.skillIconUrls[itemId as ElementType] ?? assets.dockIconUrls.bag;
  }
  if (category === 'candy') {
    return assets.candyUrls[itemId as ElementType] ?? assets.dockIconUrls.bag;
  }
  if (category === 'ball') {
    return assets.itemUrls[itemId as BallKind] ?? assets.itemUrls.poke;
  }
  if (category === 'potion') {
    if (itemId === 'potion' || itemId === 'super_potion') {
      return assets.itemUrls[itemId];
    }
    if (itemId === 'revive_50' || itemId === 'revive_100') {
      return assets.reviveUrls[itemId];
    }
    if (itemId === 'burn_heal' || itemId === 'antidote') {
      return assets.statusHealUrls[itemId];
    }
  }
  return assets.dockIconUrls.bag;
}

function getCategoryLabel(category: MarketCategory): string {
  switch (category) {
    case 'pokemon':
      return 'Pokémon';
    case 'tm':
      return 'MT';
    case 'held':
      return 'Equipamiento';
    case 'stone':
      return 'Piedra / Llave';
    case 'berry':
      return 'Baya';
    case 'essence':
      return 'Esencia';
    case 'candy':
      return 'Caramelo';
    case 'ball':
      return 'Poké Ball';
    case 'potion':
      return 'Curación';
  }
}

export const MarketModal: React.FC<MarketModalProps> = ({
  assets,
  playerName,
  gold,
  gems,
  creatures,
  activeCreatureUid,
  teamCount,
  inventory,
  listings,
  soldHistory,
  lang = 'es',
  isCloudSession = false,
  marketActionBusy = false,
  marketStatusNote = null,
  onClearMarketStatus,
  onBuyListing,
  onPlaceBid,
  onAcceptBid,
  onCancelListing,
  onPublishPokemon,
  onPublishItem,
  onClose,
}) => {
  const [tab, setTab] = useState<'browse' | 'sell' | 'mine'>('browse');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'instant' | 'auction'>('all');
  const [browseFilter, setBrowseFilter] = useState<BrowseFilter>('all');
  const [currencyFilter, setCurrencyFilter] = useState<'all' | MarketCurrency>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [search, setSearch] = useState('');
  const [selectedAuctionId, setSelectedAuctionId] = useState<string | null>(null);
  const [bidAmountInput, setBidAmountInput] = useState<string>('');

  // Sell State
  const [sellMode, setSellMode] = useState<'pokemon' | 'item'>('pokemon');
  const [saleModeInput, setSaleModeInput] = useState<MarketSaleMode>('instant');
  const [selectedPokemonUid, setSelectedPokemonUid] = useState<string>('');
  const [selectedItemKey, setSelectedItemKey] = useState<string>('');
  const [sellQuantity, setSellQuantity] = useState<number>(1);
  const [sellCurrency, setSellCurrency] = useState<MarketCurrency>('gold');
  const [sellPriceInput, setSellPriceInput] = useState<string>('5000');

  const eligiblePokemon = useMemo(() => {
    return creatures.filter((c) => {
      if (c.locked) return false;
      if (c.uid === activeCreatureUid) return false;
      if (c.inTeam && teamCount <= 1) return false;
      return true;
    });
  }, [creatures, activeCreatureUid, teamCount]);

  const sellableItems = useMemo<SellableItemEntry[]>(() => {
    const entries: SellableItemEntry[] = [];

    (['poke', 'great', 'ultra', 'premier', 'master'] as BallKind[]).forEach((bk) => {
      const cnt = inventory.balls[bk] ?? 0;
      if (cnt > 0) {
        const cfg = BALL_CONFIG[bk];
        entries.push({
          key: `ball:${bk}`,
          category: 'ball',
          itemId: bk,
          label: cfg.label,
          subLabel: `Poké Ball · ${cfg.rateLabel}`,
          owned: cnt,
          suggestedGold: bk === 'master' ? 18000 : bk === 'premier' ? 1600 : Math.max(150, Math.round(cfg.cost * 0.9)),
          suggestedGems: bk === 'master' ? 8 : bk === 'premier' ? 2 : 1,
          iconUrl: assets.itemUrls[bk],
        });
      }
    });

    if (inventory.potions > 0) {
      entries.push({
        key: 'potion:potion',
        category: 'potion',
        itemId: 'potion',
        label: POTION_CATALOG.potion.name,
        subLabel: POTION_CATALOG.potion.shortEffect,
        owned: inventory.potions,
        suggestedGold: 45,
        suggestedGems: 1,
        iconUrl: assets.itemUrls.potion,
      });
    }
    if ((inventory.superPotions ?? 0) > 0) {
      entries.push({
        key: 'potion:super_potion',
        category: 'potion',
        itemId: 'super_potion',
        label: POTION_CATALOG.super_potion.name,
        subLabel: POTION_CATALOG.super_potion.shortEffect,
        owned: inventory.superPotions ?? 0,
        suggestedGold: 110,
        suggestedGems: 1,
        iconUrl: assets.itemUrls.super_potion,
      });
    }
    REVIVE_ORDER.forEach((rk: ReviveKind) => {
      const cnt = inventory.revives?.[rk] ?? 0;
      if (cnt > 0) {
        const def = REVIVE_CATALOG[rk];
        entries.push({
          key: `potion:${rk}`,
          category: 'potion',
          itemId: rk,
          label: def.name,
          subLabel: def.shortEffect,
          owned: cnt,
          suggestedGold: Math.max(200, Math.round(def.cost * 0.9)),
          suggestedGems: 1,
          iconUrl: assets.reviveUrls[rk],
        });
      }
    });
    STATUS_HEAL_ORDER.forEach((sk: StatusHealKind) => {
      const cnt = inventory.statusHeals?.[sk] ?? 0;
      if (cnt > 0) {
        const def = STATUS_HEAL_CATALOG[sk];
        entries.push({
          key: `potion:${sk}`,
          category: 'potion',
          itemId: sk,
          label: def.name,
          subLabel: def.shortEffect,
          owned: cnt,
          suggestedGold: Math.max(80, Math.round(def.cost * 0.9)),
          suggestedGems: 1,
          iconUrl: assets.statusHealUrls[sk],
        });
      }
    });

    if (inventory.masterKeys > 0) {
      entries.push({
        key: 'stone:master_key',
        category: 'stone',
        itemId: 'master_key',
        label: 'Llave Maestra',
        subLabel: 'Acceso Santuarios Legendarios',
        owned: inventory.masterKeys,
        suggestedGold: 14000,
        suggestedGems: 5,
        iconUrl: assets.masterKeyUrl,
      });
    }

    EVO_STONE_ORDER.forEach((sid: EvoStoneId) => {
      const cnt = inventory.stones[sid] ?? 0;
      if (cnt > 0) {
        const def = EVO_STONES_CATALOG[sid];
        entries.push({
          key: `stone:${sid}`,
          category: 'stone',
          itemId: sid,
          label: def.name,
          subLabel: 'Piedra Evolutiva',
          owned: cnt,
          suggestedGold: sid === 'stone_shiny' ? 12000 : Math.max(1200, Math.round(def.cost * 0.85)),
          suggestedGems: sid === 'stone_shiny' ? 5 : 2,
          iconUrl: assets.stoneUrls[sid],
        });
      }
    });

    HELD_ITEM_ORDER.forEach((hid: HeldItemId) => {
      const cnt = inventory.heldItems[hid] ?? 0;
      if (cnt > 0) {
        const def = HELD_ITEMS_CATALOG[hid];
        entries.push({
          key: `held:${hid}`,
          category: 'held',
          itemId: hid,
          label: def.name,
          subLabel: def.shortEffect,
          owned: cnt,
          suggestedGold: Math.max(2500, Math.round(def.cost * 0.85)),
          suggestedGems: 3,
          iconUrl: assets.heldUrls[hid],
        });
      }
    });

    BERRY_ORDER.forEach((bid: BerryId) => {
      const cnt = inventory.berries[bid] ?? 0;
      if (cnt > 0) {
        const def = BERRIES_CATALOG[bid];
        entries.push({
          key: `berry:${bid}`,
          category: 'berry',
          itemId: bid,
          label: def.name,
          subLabel: def.shortEffect,
          owned: cnt,
          suggestedGold: Math.max(400, Math.round(def.cost * 0.9)),
          suggestedGems: 1,
          iconUrl: assets.berryUrls[bid],
        });
      }
    });

    TM_CATALOG.forEach((tm) => {
      const cnt = inventory.tms[tm.id] ?? 0;
      if (cnt > 0) {
        entries.push({
          key: `tm:${tm.id}`,
          category: 'tm',
          itemId: tm.id,
          label: `${tm.code} ${tm.name}`,
          subLabel: `${tm.element} · P${tm.power} · ${tm.rarity}`,
          owned: cnt,
          suggestedGold: Math.max(2500, Math.round(tm.cost * 0.85)),
          suggestedGems: tm.rarity === 'LEGENDARIO' ? 4 : tm.rarity === 'ÉPICO' ? 3 : 2,
          iconUrl: resolveSkillIconUrl(assets, tm.id, tm.element),
        });
      }
    });

    ESSENCE_ELEMENTS.forEach((el) => {
      const eCnt = inventory.essences[el] ?? 0;
      if (eCnt > 0) {
        entries.push({
          key: `essence:${el}`,
          category: 'essence',
          itemId: el,
          label: `Esencia ${el}`,
          subLabel: '+350 EXP y +1% stats',
          owned: eCnt,
          suggestedGold: 950,
          suggestedGems: 1,
          iconUrl: assets.skillIconUrls[el],
        });
      }
      const cCnt = inventory.candies?.[el] ?? 0;
      if (cCnt > 0) {
        entries.push({
          key: `candy:${el}`,
          category: 'candy',
          itemId: el,
          label: `Caramelo ${el}`,
          subLabel: '+1 Stat permanente',
          owned: cCnt,
          suggestedGold: 1400,
          suggestedGems: 1,
          iconUrl: assets.candyUrls[el],
        });
      }
    });

    return entries;
  }, [inventory, assets]);

  const activeSellPokemon =
    eligiblePokemon.find((c) => c.uid === selectedPokemonUid) ?? eligiblePokemon[0] ?? null;
  const activeSellItem =
    sellableItems.find((i) => i.key === selectedItemKey) ?? sellableItems[0] ?? null;

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = listings.filter((l) => {
      if (currencyFilter !== 'all' && l.currency !== currencyFilter) return false;
      if (browseFilter === 'pokemon' && l.category !== 'pokemon') return false;
      if (browseFilter === 'tm' && l.category !== 'tm') return false;
      if (browseFilter === 'held' && l.category !== 'held') return false;
      if (browseFilter === 'ball' && l.category !== 'ball') return false;
      if (browseFilter === 'stone_essence' && l.category !== 'stone' && l.category !== 'essence') {
        return false;
      }
      if (
        browseFilter === 'consumables' &&
        l.category !== 'berry' &&
        l.category !== 'potion' &&
        l.category !== 'candy'
      ) {
        return false;
      }
      if (q) {
        const nameTarget = l.pokemon
          ? `${l.pokemon.nickname} ${POKEMON_BY_SLUG[l.pokemon.speciesSlug]?.name ?? ''}`
          : l.itemLabel ?? '';
        const haystack = `${nameTarget} ${l.sellerName} ${getCategoryLabel(l.category)}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') {
        if (a.currency !== b.currency) return a.currency === 'gold' ? -1 : 1;
        return a.price - b.price;
      }
      if (sortBy === 'price_desc') {
        if (a.currency !== b.currency) return a.currency === 'gems' ? -1 : 1;
        return b.price - a.price;
      }
      return b.createdAt - a.createdAt;
    });
  }, [listings, currencyFilter, browseFilter, search, sortBy]);

  const myListings = useMemo(
    () =>
      listings.filter((l) =>
        l.sellerUid ? Boolean(l.isPlayerSeller) : Boolean(l.isPlayerSeller || l.sellerName === playerName)
      ),
    [listings, playerName]
  );

  const suggestPriceForPokemon = (c: CreatureInstance, cur: MarketCurrency): number => {
    const baseGold =
      3500 +
      c.level * 260 +
      (c.isShiny ? 22000 : 0) +
      (c.hasRainbowGlow ? 16000 : 0) +
      (c.rarity === 'LEGENDARIO' ? 14000 : c.rarity === 'ÉPICO' ? 7500 : c.rarity === 'RARO' ? 3000 : 0) +
      c.geneticsPct * 90;
    if (cur === 'gold') return Math.round(baseGold / 100) * 100;
    return Math.max(2, Math.round(baseGold / 4500));
  };

  const applySuggestedPrice = (cur: MarketCurrency) => {
    if (sellMode === 'pokemon' && activeSellPokemon) {
      setSellPriceInput(String(suggestPriceForPokemon(activeSellPokemon, cur)));
    } else if (sellMode === 'item' && activeSellItem) {
      const qty = Math.max(1, Math.min(activeSellItem.owned, sellQuantity));
      const unit = cur === 'gold' ? activeSellItem.suggestedGold : activeSellItem.suggestedGems;
      setSellPriceInput(String(Math.max(1, unit * qty)));
    }
  };

  const parsedSellPrice = Math.max(0, Math.floor(Number(sellPriceInput) || 0));

  const handleConfirmPublish = () => {
    if (parsedSellPrice <= 0 || marketActionBusy) return;
    if (sellMode === 'pokemon') {
      if (!activeSellPokemon) return;
      void onPublishPokemon({
        pokemonUid: activeSellPokemon.uid,
        currency: sellCurrency,
        price: parsedSellPrice,
        saleMode: saleModeInput,
      });
      if (isCloudSession) setTab('mine');
    } else {
      if (!activeSellItem) return;
      const qty = Math.max(1, Math.min(activeSellItem.owned, sellQuantity));
      void onPublishItem({
        category: activeSellItem.category,
        itemId: activeSellItem.itemId,
        itemLabel: activeSellItem.label,
        quantity: qty,
        currency: sellCurrency,
        price: parsedSellPrice,
        saleMode: saleModeInput,
      });
      if (isCloudSession) setTab('mine');
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="modal-frame w-full max-w-[1060px] max-h-[90vh] rounded-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Market"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/92 to-[#061830]/75" />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-slate-950/90 border-2 border-amber-400 flex items-center justify-center p-1 overflow-hidden shrink-0">
              <img
                src={assets.dockIconUrls.sub_market}
                alt="Market"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base text-white leading-tight truncate">
                {tr(lang, 'MARKET DE JUGADORES · ORO Y GEMAS ROSADAS')}
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                Compra y vende tus Pokémon, MTs, Piedras y Objetos en el mercado abierto
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:flex items-center gap-2">
              <div className="font-mono-num px-2.5 py-1 rounded-lg bg-slate-950/85 border border-amber-400/45 text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                <span>{gold.toLocaleString('es-ES')}</span>
              </div>
              <div className="font-mono-num px-2.5 py-1 rounded-lg bg-slate-950/85 border border-pink-400/50 text-xs font-extrabold text-pink-200 flex items-center gap-1.5">
                <PinkGemIcon className="w-4 h-4" />
                <span>{gems.toLocaleString('es-ES')}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 py-2.5 bg-[#051122] border-b border-cyan-500/25 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'browse', label: `${tr(lang, 'Explorar')} (${listings.length})`, icon: <Search className="w-3.5 h-3.5" /> },
                { id: 'sell', label: tr(lang, 'Vender'), icon: <PlusCircle className="w-3.5 h-3.5" /> },
                { id: 'mine', label: `${tr(lang, 'Mis Ventas')} (${myListings.length})`, icon: <Tag className="w-3.5 h-3.5" /> },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                  tab === item.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.35)]'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex sm:hidden items-center gap-2 text-xs font-mono-num">
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-amber-400/40 text-amber-300 font-bold">
              {gold.toLocaleString('es-ES')} Oro
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-pink-400/40 text-pink-200 font-bold">
              {gems} Gemas
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#061529] space-y-3">
          {!isCloudSession && (
            <div className="p-3 rounded-xl bg-amber-950/55 border border-amber-400/50 text-xs text-amber-100 flex items-center justify-between gap-3">
              <span>
                El <strong>Market Global entre jugadores</strong> requiere iniciar sesión con{' '}
                <strong>Continuar con Google</strong> para ver, publicar y comprar ofertas en tiempo real.
              </span>
            </div>
          )}

          {marketStatusNote && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                marketStatusNote.ok
                  ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-100'
                  : 'bg-rose-950/65 border-rose-400/55 text-rose-100'
              }`}
            >
              <span>{marketStatusNote.text}</span>
              {onClearMarketStatus && (
                <button
                  type="button"
                  onClick={onClearMarketStatus}
                  className="text-white/75 hover:text-white shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {tab === 'browse' && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="p-3 rounded-xl bg-[#0a2140] border border-cyan-500/30 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar Pokémon, MT, objeto o vendedor..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/90 border border-slate-700 focus:border-cyan-400 text-xs text-white outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1 bg-slate-950/75 border border-slate-700 rounded-lg p-0.5 text-[11px]">
                    {(
                      [
                        { id: 'all', label: 'Todas' },
                        { id: 'gold', label: 'Oro' },
                        { id: 'gems', label: 'Gemas' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setCurrencyFilter(c.id)}
                        className={`px-2.5 py-1 rounded font-bold whitespace-nowrap cursor-pointer ${
                          currencyFilter === c.id
                            ? c.id === 'gems'
                              ? 'bg-pink-500 text-white'
                              : 'bg-amber-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-950/75 border border-slate-700 rounded-lg px-2 py-1 text-[11px]">
                    <ArrowDownUp className="w-3.5 h-3.5 text-cyan-300" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      className="bg-transparent text-white font-semibold outline-none cursor-pointer"
                    >
                      <option value="newest" className="bg-slate-900">Más recientes</option>
                      <option value="price_asc" className="bg-slate-900">Menor precio</option>
                      <option value="price_desc" className="bg-slate-900">Mayor precio</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Todo' },
                      { id: 'pokemon', label: 'Pokémon' },
                      { id: 'tm', label: 'MTs' },
                      { id: 'held', label: 'Equipamiento' },
                      { id: 'stone_essence', label: 'Piedras y Esencias' },
                      { id: 'consumables', label: 'Bayas y Pociones' },
                      { id: 'ball', label: 'Poké Balls' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setBrowseFilter(cat.id)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                        browseFilter === cat.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-slate-950/60 border-slate-700 text-slate-300 hover:border-cyan-500/50'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Listings Grid */}
              {filteredListings.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#0a2140] border border-cyan-500/25 text-center text-xs text-slate-300">
                  No hay publicaciones activas con estos filtros. ¡Publica tus Pokémon u objetos en la pestaña Vender!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredListings.map((listing) => {
                    const isMine = listing.sellerUid
                      ? Boolean(listing.isPlayerSeller)
                      : Boolean(listing.isPlayerSeller || listing.sellerName === playerName);
                    const isAuction = listing.saleMode === 'auction';
                    const bids = listing.bids ?? [];
                    const topBidAmount = bids.length > 0 ? Math.max(...bids.map((b) => b.amount)) : listing.price;
                    const minNextBid =
                      bids.length > 0
                        ? topBidAmount + (listing.currency === 'gold' ? Math.max(100, Math.round(topBidAmount * 0.05)) : 1)
                        : listing.price;
                    const canAfford =
                      listing.currency === 'gold' ? gold >= listing.price : gems >= listing.price;

                    if (listing.category === 'pokemon' && listing.pokemon) {
                      const poke = listing.pokemon;
                      const sp = POKEMON_BY_SLUG[poke.speciesSlug];
                      const rMeta = RARITY_CONFIG[poke.rarity];
                      return (
                        <div
                          key={listing.id}
                          className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 hover:border-cyan-400/75 flex flex-col justify-between gap-3 transition-all"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-16 rounded-xl bg-slate-950/80 border border-slate-700 flex items-center justify-center shrink-0 p-1">
                              <img
                                src={getPokemonAnimUrl(poke.speciesSlug, poke.isShiny)}
                                alt={poke.nickname}
                                className="w-14 h-14 object-contain pixelated"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-display font-extrabold text-sm text-white truncate">
                                  {poke.nickname}
                                </span>
                                <span className="font-mono-num text-[11px] font-bold text-amber-300 shrink-0">
                                  Nv.{poke.level}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 flex-wrap mt-1">
                                <span
                                  className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold whitespace-nowrap ${rMeta.badgeClass}`}
                                >
                                  {rMeta.label}
                                </span>
                                {isAuction && (
                                  <span className="px-1.5 py-0.5 rounded border border-violet-400/70 bg-violet-950/75 text-[9px] font-extrabold text-violet-200 whitespace-nowrap">
                                    Subasta ({bids.length})
                                  </span>
                                )}
                                {poke.isShiny && (
                                  <span className="px-1.5 py-0.5 rounded border border-amber-300/80 bg-gradient-to-r from-amber-500/30 to-yellow-400/20 text-[9px] font-extrabold text-amber-200 whitespace-nowrap">
                                    Shiny
                                  </span>
                                )}
                                {poke.hasRainbowGlow && (
                                  <span className="px-1.5 py-0.5 rounded border border-fuchsia-400/80 bg-gradient-to-r from-pink-500/25 via-cyan-500/25 to-amber-400/25 text-[9px] font-extrabold text-fuchsia-200 whitespace-nowrap">
                                    Rainbow
                                  </span>
                                )}
                                <span className="px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-700 text-[9px] font-mono-num font-bold text-cyan-200 whitespace-nowrap">
                                  IV {poke.geneticsPct}%
                                </span>
                              </div>
                              <div className="flex items-center gap-1 mt-1.5">
                                {sp?.elements.map((el) => (
                                  <span
                                    key={el}
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold text-white ${ELEMENT_COLORS[el].bg}`}
                                  >
                                    {el}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-cyan-500/20">
                            <div className="min-w-0">
                              <div className="text-[10px] text-slate-400 truncate">
                                Vendedor: <span className="text-slate-200 font-semibold">{listing.sellerName}</span>
                              </div>
                              <div className="font-mono-num text-xs font-extrabold flex items-center gap-1 mt-0.5">
                                {listing.currency === 'gold' ? (
                                  <>
                                    <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
                                    <span className="text-amber-300">
                                      {isAuction ? `Puja: ${topBidAmount.toLocaleString('es-ES')}` : listing.price.toLocaleString('es-ES')} Oro
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <PinkGemIcon className="w-4 h-4" />
                                    <span className="text-pink-200">
                                      {isAuction ? `Puja: ${topBidAmount}` : listing.price} Gemas
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                            {isMine ? (
                              <button
                                disabled={marketActionBusy}
                                onClick={() => onCancelListing(listing.id)}
                                className="px-3 py-1.5 rounded-lg bg-rose-950/90 hover:bg-rose-900 disabled:opacity-50 border border-rose-500/60 text-rose-200 font-bold text-xs whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                              >
                                Retirar
                              </button>
                            ) : isAuction ? (
                              <button
                                disabled={!isCloudSession || marketActionBusy}
                                onClick={() => {
                                  setSelectedAuctionId(listing.id);
                                  setBidAmountInput(String(minNextBid));
                                }}
                                className="px-3 py-1.5 rounded-lg bg-violet-500 hover:bg-violet-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-extrabold text-xs whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                              >
                                {tr(lang, 'Pujar')} / Pujas
                              </button>
                            ) : (
                              <button
                                disabled={!isCloudSession || !canAfford || marketActionBusy}
                                onClick={() => onBuyListing(listing.id)}
                                className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                              >
                                {tr(lang, 'Comprar')}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    }

                    const qty = listing.quantity ?? 1;
                    const iconUrl = resolveMarketItemIcon(
                      assets,
                      listing.category as Exclude<MarketCategory, 'pokemon'>,
                      listing.itemId ?? ''
                    );
                    return (
                      <div
                        key={listing.id}
                        className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 hover:border-cyan-400/75 flex flex-col justify-between gap-3 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-xl bg-slate-950/85 border border-slate-700 flex items-center justify-center p-1.5 shrink-0 relative">
                            <img src={iconUrl} alt={listing.itemLabel ?? 'Item'} className="w-full h-full object-contain" />
                            <span className="font-mono-num absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-400/60 text-[10px] font-extrabold text-cyan-200">
                              x{qty}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/40 text-[9px] font-bold text-cyan-300 whitespace-nowrap">
                                {getCategoryLabel(listing.category)}
                              </span>
                              {isAuction && (
                                <span className="px-1.5 py-0.5 rounded border border-violet-400/70 bg-violet-950/75 text-[9px] font-extrabold text-violet-200 whitespace-nowrap">
                                  Subasta ({bids.length})
                                </span>
                              )}
                            </div>
                            <div className="font-display font-extrabold text-sm text-white truncate mt-1">
                              {listing.itemLabel}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              Vendedor: <span className="text-slate-200 font-semibold">{listing.sellerName}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-cyan-500/20">
                          <div className="font-mono-num text-xs font-extrabold flex items-center gap-1">
                            {listing.currency === 'gold' ? (
                              <>
                                <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
                                <span className="text-amber-300">
                                  {isAuction ? `Puja: ${topBidAmount.toLocaleString('es-ES')}` : listing.price.toLocaleString('es-ES')} Oro
                                </span>
                              </>
                            ) : (
                              <>
                                <PinkGemIcon className="w-4 h-4" />
                                <span className="text-pink-200">
                                  {isAuction ? `Puja: ${topBidAmount}` : listing.price} Gemas
                                </span>
                              </>
                            )}
                          </div>
                          {isMine ? (
                            <button
                              disabled={marketActionBusy}
                              onClick={() => onCancelListing(listing.id)}
                              className="px-3 py-1.5 rounded-lg bg-rose-950/90 hover:bg-rose-900 disabled:opacity-50 border border-rose-500/60 text-rose-200 font-bold text-xs whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                            >
                              Retirar
                            </button>
                          ) : isAuction ? (
                            <button
                              disabled={!isCloudSession || marketActionBusy}
                              onClick={() => {
                                setSelectedAuctionId(listing.id);
                                setBidAmountInput(String(minNextBid));
                              }}
                              className="px-3 py-1.5 rounded-lg bg-violet-500 hover:bg-violet-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-extrabold text-xs whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                            >
                              {tr(lang, 'Pujar')} / Pujas
                            </button>
                          ) : (
                            <button
                              disabled={!isCloudSession || !canAfford || marketActionBusy}
                              onClick={() => onBuyListing(listing.id)}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                            >
                              {tr(lang, 'Comprar')}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'sell' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Selection Column */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSellMode('pokemon')}
                    className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      sellMode === 'pokemon'
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Vender Pokémon ({eligiblePokemon.length})</span>
                  </button>
                  <button
                    onClick={() => setSellMode('item')}
                    className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      sellMode === 'item'
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Vender Objetos / MTs ({sellableItems.length})</span>
                  </button>
                </div>

                {sellMode === 'pokemon' ? (
                  eligiblePokemon.length === 0 ? (
                    <div className="p-6 rounded-xl bg-[#0a2140] border border-cyan-500/30 text-xs text-slate-300">
                      No tienes Pokémon disponibles para vender. Recuerda que tu compañero activo, los bloqueados con candado o el último miembro de tu equipo no pueden ponerse en venta.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                      {eligiblePokemon.map((c) => {
                        const selected = activeSellPokemon?.uid === c.uid;
                        const rMeta = RARITY_CONFIG[c.rarity];
                        return (
                          <button
                            key={c.uid}
                            onClick={() => {
                              setSelectedPokemonUid(c.uid);
                              setSellPriceInput(String(suggestPriceForPokemon(c, sellCurrency)));
                            }}
                            className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                              selected
                                ? 'bg-sky-900/60 border-amber-300 ring-1 ring-amber-300'
                                : 'bg-[#0a2140] border-cyan-500/30 hover:border-cyan-400'
                            }`}
                          >
                            <img
                              src={getPokemonAnimUrl(c.speciesSlug, c.isShiny)}
                              alt={c.nickname}
                              className="w-12 h-12 object-contain pixelated bg-slate-950/75 rounded-lg p-1 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-display font-bold text-xs text-white truncate">
                                  {c.nickname}
                                </span>
                                <span className="font-mono-num text-[10px] text-amber-300 font-bold">
                                  Nv.{c.level}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 flex-wrap mt-1">
                                <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${rMeta.badgeClass}`}>
                                  {rMeta.label}
                                </span>
                                {c.isShiny && (
                                  <span className="px-1.5 py-0.5 rounded border border-amber-300/80 bg-amber-500/20 text-[9px] font-bold text-amber-200">
                                    Shiny
                                  </span>
                                )}
                                <span className="font-mono-num text-[9px] text-cyan-200">
                                  IV {c.geneticsPct}%
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )
                ) : sellableItems.length === 0 ? (
                  <div className="p-6 rounded-xl bg-[#0a2140] border border-cyan-500/30 text-xs text-slate-300">
                    Tu mochila no tiene objetos disponibles para listar en el Market en este momento.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {sellableItems.map((item) => {
                      const selected = activeSellItem?.key === item.key;
                      return (
                        <button
                          key={item.key}
                          onClick={() => {
                            setSelectedItemKey(item.key);
                            setSellQuantity(1);
                            setSellPriceInput(
                              String(sellCurrency === 'gold' ? item.suggestedGold : item.suggestedGems)
                            );
                          }}
                          className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                            selected
                              ? 'bg-sky-900/60 border-amber-300 ring-1 ring-amber-300'
                              : 'bg-[#0a2140] border-cyan-500/30 hover:border-cyan-400'
                          }`}
                        >
                          <div className="w-11 h-11 rounded-lg bg-slate-950/80 border border-slate-700 p-1.5 flex items-center justify-center shrink-0">
                            <img src={item.iconUrl} alt={item.label} className="w-full h-full object-contain" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs text-white truncate">{item.label}</span>
                              <span className="font-mono-num text-[10px] font-extrabold text-cyan-300">
                                x{item.owned}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 truncate mt-0.5">{item.subLabel}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Pricing & Publish Panel */}
              <div className="lg:col-span-5">
                <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-400/50 space-y-4">
                  <div className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider">
                    Configurar Publicación
                  </div>

                  {sellMode === 'pokemon' && activeSellPokemon ? (
                    <div className="p-3 rounded-xl bg-slate-950/75 border border-slate-700 flex items-center gap-3">
                      <img
                        src={getPokemonAnimUrl(activeSellPokemon.speciesSlug, activeSellPokemon.isShiny)}
                        alt={activeSellPokemon.nickname}
                        className="w-14 h-14 object-contain pixelated"
                      />
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm text-white truncate">
                          {activeSellPokemon.nickname} · Nv.{activeSellPokemon.level}
                        </div>
                        <div className="text-[11px] text-slate-300 font-mono-num">
                          {activeSellPokemon.rarity} · IV {activeSellPokemon.geneticsPct}%
                        </div>
                      </div>
                    </div>
                  ) : sellMode === 'item' && activeSellItem ? (
                    <div className="p-3 rounded-xl bg-slate-950/75 border border-slate-700 space-y-2.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={activeSellItem.iconUrl}
                          alt={activeSellItem.label}
                          className="w-11 h-11 object-contain"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-white truncate">{activeSellItem.label}</div>
                          <div className="text-[11px] text-slate-400">
                            Disponibles en mochila: <span className="text-cyan-300 font-bold">{activeSellItem.owned}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                          <span>Cantidad a vender</span>
                          <span className="font-mono-num font-bold text-amber-300">
                            {Math.min(activeSellItem.owned, Math.max(1, sellQuantity))} / {activeSellItem.owned}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min={1}
                            max={activeSellItem.owned}
                            value={Math.min(activeSellItem.owned, Math.max(1, sellQuantity))}
                            onChange={(e) => setSellQuantity(Number(e.target.value))}
                            className="flex-1 accent-cyan-400 cursor-pointer"
                          />
                          <input
                            type="number"
                            min={1}
                            max={activeSellItem.owned}
                            value={Math.min(activeSellItem.owned, Math.max(1, sellQuantity))}
                            onChange={(e) =>
                              setSellQuantity(Math.max(1, Math.min(activeSellItem.owned, Number(e.target.value) || 1)))
                            }
                            className="w-16 px-2 py-1 rounded bg-slate-900 border border-slate-600 text-xs font-mono-num text-white text-center"
                          />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                      Modalidad de venta
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSaleModeInput('instant')}
                        className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          saleModeInput === 'instant'
                            ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                            : 'bg-slate-950/70 text-slate-300 border-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span>{tr(lang, 'Venta Rápida')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSaleModeInput('auction')}
                        className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          saleModeInput === 'auction'
                            ? 'bg-violet-500 text-white border-violet-300'
                            : 'bg-slate-950/70 text-slate-300 border-slate-700 hover:border-violet-400'
                        }`}
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>{tr(lang, 'Subasta')}</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                      Moneda de venta
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSellCurrency('gold');
                          applySuggestedPrice('gold');
                        }}
                        className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          sellCurrency === 'gold'
                            ? 'bg-amber-400 text-slate-950 border-amber-200'
                            : 'bg-slate-950/70 text-slate-300 border-slate-700'
                        }`}
                      >
                        <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                        <span>{tr(lang, 'Oro')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSellCurrency('gems');
                          applySuggestedPrice('gems');
                        }}
                        className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          sellCurrency === 'gems'
                            ? 'bg-pink-500 text-white border-pink-300'
                            : 'bg-slate-950/70 text-slate-300 border-slate-700'
                        }`}
                      >
                        <PinkGemIcon className="w-4 h-4" />
                        <span>{tr(lang, 'Gemas Rosadas')}</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 mb-1.5">
                      <span>
                        {saleModeInput === 'auction' ? 'Puja inicial' : 'Precio total'} ({sellCurrency === 'gold' ? 'Oro' : 'Gemas Rosadas'})
                      </span>
                      <button
                        type="button"
                        onClick={() => applySuggestedPrice(sellCurrency)}
                        className="text-cyan-300 hover:text-cyan-200 underline cursor-pointer"
                      >
                        Usar sugerido
                      </button>
                    </div>
                    <input
                      type="number"
                      min={1}
                      max={sellCurrency === 'gold' ? 9999999 : 9999}
                      value={sellPriceInput}
                      onChange={(e) => setSellPriceInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950/90 border border-cyan-500/40 focus:border-amber-300 text-sm font-mono-num font-bold text-white outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={
                      !isCloudSession ||
                      marketActionBusy ||
                      parsedSellPrice <= 0 ||
                      (sellMode === 'pokemon' ? !activeSellPokemon : !activeSellItem)
                    }
                    onClick={handleConfirmPublish}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(16,185,129,0.28)]"
                  >
                    {marketActionBusy ? 'Publicando...' : tr(lang, 'Publicar en Market')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'mine' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-cyan-300">TUS PUBLICACIONES ACTIVAS</div>
                  <div className="text-[11px] text-slate-300">
                    Todas tus publicaciones aparecen en tiempo real para otros entrenadores. Solo jugadores reales pueden comprar o enviar pujas.
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-400/45 text-[10px] font-extrabold text-emerald-200 whitespace-nowrap">
                  Solo Jugadores Reales
                </span>
              </div>

              {myListings.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#0a2140] border border-cyan-500/25 text-center text-xs text-slate-300">
                  No tienes artículos publicados en el Market ahora mismo.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {myListings.map((l) => {
                    const label = l.pokemon
                      ? `${l.pokemon.nickname} Nv.${l.pokemon.level}`
                      : `${l.itemLabel} x${l.quantity ?? 1}`;
                    const iconUrl = l.pokemon
                      ? getPokemonAnimUrl(l.pokemon.speciesSlug, l.pokemon.isShiny)
                      : resolveMarketItemIcon(
                          assets,
                          l.category as Exclude<MarketCategory, 'pokemon'>,
                          l.itemId ?? ''
                        );
                    return (
                      <div
                        key={l.id}
                        className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/40 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={iconUrl}
                              alt={label}
                              className={`w-12 h-12 object-contain bg-slate-950/75 rounded-lg p-1 shrink-0 ${
                                l.pokemon ? 'pixelated' : ''
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-display font-bold text-sm text-white truncate">{label}</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${
                                    l.saleMode === 'auction'
                                      ? 'bg-violet-950/80 border-violet-400/60 text-violet-200'
                                      : 'bg-emerald-950/80 border-emerald-400/50 text-emerald-200'
                                  }`}
                                >
                                  {l.saleMode === 'auction' ? 'Subasta' : 'Venta Rápida'}
                                </span>
                              </div>
                              <div className="font-mono-num text-xs font-extrabold mt-0.5 flex items-center gap-1">
                                {l.currency === 'gold' ? (
                                  <>
                                    <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain shrink-0" />
                                    <span className="text-amber-300">
                                      {l.saleMode === 'auction' ? 'Base: ' : ''}
                                      {l.price.toLocaleString('es-ES')} Oro
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <PinkGemIcon className="w-4 h-4" />
                                    <span className="text-pink-200">
                                      {l.saleMode === 'auction' ? 'Base: ' : ''}
                                      {l.price} Gemas
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <button
                            disabled={marketActionBusy}
                            onClick={() => onCancelListing(l.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-950/90 hover:bg-rose-900 disabled:opacity-50 border border-rose-500/60 text-rose-200 font-bold text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Retirar</span>
                          </button>
                        </div>

                        {l.saleMode === 'auction' && (
                          <div className="pt-2 border-t border-cyan-500/20 space-y-1.5">
                            <div className="text-[10px] font-bold text-violet-300 uppercase">
                              Pujas recibidas ({l.bids?.length ?? 0})
                            </div>
                            {!l.bids || l.bids.length === 0 ? (
                              <div className="text-[11px] text-slate-400">
                                Aún no hay pujas de otros jugadores. Aparecerán aquí en cuanto alguien puje.
                              </div>
                            ) : (
                              <div className="space-y-1 max-h-32 overflow-y-auto">
                                {[...l.bids]
                                  .sort((a, b) => b.amount - a.amount)
                                  .map((bid) => (
                                    <div
                                      key={bid.id}
                                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-violet-500/30 text-xs"
                                    >
                                      <div className="min-w-0">
                                        <span className="font-bold text-white">{bid.bidderName}</span>{' '}
                                        <span className="text-[10px] text-slate-400">· {bid.createdAt}</span>
                                        <div className="font-mono-num text-[11px] font-extrabold text-amber-300">
                                          {bid.amount.toLocaleString('es-ES')} {l.currency === 'gold' ? 'Oro' : 'Gemas'}
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        disabled={marketActionBusy}
                                        onClick={() => onAcceptBid(l.id, bid.id)}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-[11px] whitespace-nowrap cursor-pointer disabled:cursor-not-allowed shrink-0"
                                      >
                                        Vender a {bid.bidderName}
                                      </button>
                                    </div>
                                  ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {soldHistory.length > 0 && (() => {
                const filteredSold = soldHistory.filter((s) => {
                  const mode = s.saleMode ?? 'instant';
                  if (historyFilter === 'instant') return mode !== 'auction';
                  if (historyFilter === 'auction') return mode === 'auction';
                  return true;
                });
                const totalGoldEarned = soldHistory
                  .filter((s) => s.currency === 'gold')
                  .reduce((acc, s) => acc + s.price, 0);
                const totalGemsEarned = soldHistory
                  .filter((s) => s.currency === 'gems')
                  .reduce((acc, s) => acc + s.price, 0);
                const auctionSalesCount = soldHistory.filter((s) => s.saleMode === 'auction').length;
                const instantSalesCount = soldHistory.length - auctionSalesCount;

                return (
                  <div className="p-3.5 rounded-xl bg-slate-950/75 border border-emerald-500/35 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-extrabold text-emerald-300 uppercase">
                          Historial de Ventas y Subastas ({soldHistory.length})
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Cada venta o subasta adjudicada envía un comprobante automático a tu Buzón.
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num font-bold">
                        {totalGoldEarned > 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-400/40 text-amber-300">
                            +{totalGoldEarned.toLocaleString('es-ES')} Oro
                          </span>
                        )}
                        {totalGemsEarned > 0 && (
                          <span className="px-2 py-0.5 rounded bg-pink-950/70 border border-pink-400/40 text-pink-200">
                            +{totalGemsEarned} Gemas
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: 'all', label: `Todas (${soldHistory.length})` },
                          { id: 'instant', label: `Ventas Rápidas (${instantSalesCount})` },
                          { id: 'auction', label: `Subastas (${auctionSalesCount})` },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setHistoryFilter(f.id)}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${
                            historyFilter === f.id
                              ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                              : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-emerald-400/50'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                      {filteredSold.length === 0 ? (
                        <div className="text-[11px] text-slate-400 py-2 text-center">
                          No hay operaciones registradas en este filtro todavía.
                        </div>
                      ) : (
                        filteredSold.map((s) => {
                          const isAuc = s.saleMode === 'auction';
                          return (
                            <div
                              key={s.id}
                              className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-[#091c36] border border-slate-800"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold border shrink-0 ${
                                    isAuc
                                      ? 'bg-violet-950/80 border-violet-400/60 text-violet-200'
                                      : 'bg-emerald-950/80 border-emerald-400/50 text-emerald-200'
                                  }`}
                                >
                                  {isAuc
                                    ? `Subasta${s.bidCount ? ` (${s.bidCount})` : ''}`
                                    : 'Venta Rápida'}
                                </span>
                                <span className="text-slate-200 truncate">
                                  <strong className="text-white">{s.label}</strong> →{' '}
                                  <span className="text-cyan-300">{s.buyer}</span> · {s.at}
                                </span>
                              </div>
                              <span
                                className={`font-mono-num font-bold shrink-0 ml-2 ${
                                  s.currency === 'gold' ? 'text-amber-300' : 'text-pink-200'
                                }`}
                              >
                                +{s.price.toLocaleString('es-ES')} {s.currency === 'gold' ? 'Oro' : 'Gemas'}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Auction Bidders & Place Bid Overlay */}
        {selectedAuctionId && (() => {
          const auc = listings.find((l) => l.id === selectedAuctionId);
          if (!auc) return null;
          const bids = [...(auc.bids ?? [])].sort((a, b) => b.amount - a.amount);
          const highest = bids[0]?.amount ?? auc.price;
          const minBid =
            bids.length > 0
              ? highest + (auc.currency === 'gold' ? Math.max(100, Math.round(highest * 0.05)) : 1)
              : auc.price;
          const parsedBid = Math.max(0, Math.floor(Number(bidAmountInput) || 0));
          const canBid =
            parsedBid >= minBid && (auc.currency === 'gold' ? gold >= parsedBid : gems >= parsedBid);
          const title = auc.pokemon
            ? `${auc.pokemon.nickname} Nv.${auc.pokemon.level}`
            : `${auc.itemLabel ?? auc.itemId} x${auc.quantity ?? 1}`;
          return (
            <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="w-full max-w-md rounded-2xl border-2 border-violet-400/70 bg-gradient-to-b from-[#0b2342] via-[#071830] to-[#040f20] p-5 space-y-3.5 shadow-2xl">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase text-violet-300">
                      SUBASTA EN CURSO · Vendedor: {auc.sellerName}
                    </div>
                    <h3 className="font-display font-extrabold text-base text-white">{title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedAuctionId(null)}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs flex items-center justify-between">
                  <span className="text-slate-300">Puja más alta actual:</span>
                  <span className="font-mono-num font-extrabold text-amber-300">
                    {highest.toLocaleString('es-ES')} {auc.currency === 'gold' ? 'Oro' : 'Gemas Rosadas'}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-cyan-300 uppercase">
                    Historial de Pujas ({bids.length})
                  </div>
                  {bids.length === 0 ? (
                    <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400">
                      Sin pujas aún. ¡Sé el primero en pujar desde {auc.price.toLocaleString('es-ES')}!
                    </div>
                  ) : (
                    <div className="space-y-1 max-h-36 overflow-y-auto">
                      {bids.map((b, i) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-slate-800 text-xs"
                        >
                          <span className="text-slate-200">
                            {i === 0 ? '👑 ' : ''}{b.bidderName} <span className="text-[10px] text-slate-400">· {b.createdAt}</span>
                          </span>
                          <span className="font-mono-num font-bold text-amber-300">
                            {b.amount.toLocaleString('es-ES')} {auc.currency === 'gold' ? 'Oro' : 'Gemas'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <label className="block text-[11px] font-bold text-slate-200">
                    Tu puja (mínimo {minBid.toLocaleString('es-ES')} {auc.currency === 'gold' ? 'Oro' : 'Gemas'})
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={minBid}
                      value={bidAmountInput}
                      onChange={(e) => setBidAmountInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-violet-400/50 text-xs font-mono-num font-bold text-white outline-none"
                    />
                    <button
                      type="button"
                      disabled={!isCloudSession || !canBid || marketActionBusy}
                      onClick={() => {
                        onPlaceBid(auc.id, parsedBid);
                        setSelectedAuctionId(null);
                      }}
                      className="px-4 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-extrabold text-xs whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                    >
                      Enviar Puja
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
