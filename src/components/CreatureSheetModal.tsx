import React, { useEffect, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Check,
  Edit3,
  Heart,
  Lock,
  Minus,
  Plus,
  Share2,
  Sparkles,
  Star,
  Swords,
  Unlock,
  Wind,
  X,
} from 'lucide-react';
import {
  BaseStatsBlock,
  BerryId,
  CreatureInstance,
  ElementType,
  EvoStoneId,
  HeldItemId,
  InventoryState,
  LanguageCode,
  StatusHealKind,
} from '../data/gameTypes';
import { EVO_STONES_CATALOG, getEvolutionsForSpecies } from '../data/evolutionData';
import {
  BERRIES_CATALOG,
  BERRY_ORDER,
  CANDY_MAX_PER_STAT,
  CANDY_MAX_POINTS,
  CANDY_MAX_STATS,
  getCreatureCandySummary,
  HELD_ITEM_ORDER,
  HELD_ITEMS_CATALOG,
  STATUS_HEAL_CATALOG,
  TM_BY_ID,
  TM_CATALOG,
  TM_RARITY_META,
} from '../data/itemsCatalog';
import { getDefensiveMatchups } from '../data/typeChart';
import { formatDurationCompact, tr } from '../data/i18n';
import {
  ASSET_URLS,
  BALL_CONFIG,
  computeEquippedCreatureStats,
  ELEMENT_COLORS,
  getPokemonAnimUrl,
  POKEMON_BY_SLUG,
  RARITY_CONFIG,
} from '../data/worldData';
import { LoadedGameAssets, resolveSkillIconUrl } from '../engine/spriteLoader';

interface CreatureSheetModalProps {
  assets: LoadedGameAssets;
  creature: CreatureInstance;
  inventory: InventoryState;
  isActive: boolean;
  teamCount?: number;
  lang?: LanguageCode;
  onSetActive: (uid: string) => void;
  onToggleTeam?: (uid: string) => void;
  onToggleLock: (uid: string) => void;
  onToggleFavorite: (uid: string) => void;
  onRename: (uid: string, name: string) => void;
  onEvolveCreature: (uid: string, targetSlug: string, stoneId: EvoStoneId) => void;
  onEquipTm: (uid: string, slotIdx: number, tmId: string | null) => void;
  onEquipHeldItem: (uid: string, slotIdx: number, itemId: HeldItemId | null) => void;
  onEquipBerry: (uid: string, berryId: BerryId | null) => void;
  onUseEssence: (uid: string, element: ElementType) => void;
  onUseCandy: (uid: string, element: ElementType, amount?: number) => void;
  onAdjustCandyStat: (uid: string, statKey: keyof BaseStatsBlock, delta: 1 | -1) => void;
  onUseStatusHeal?: (kind: StatusHealKind, targetUid?: string) => void;
  onShareToChat?: (creature: CreatureInstance) => void;
  onUpdateSelectedSkills?: (uid: string, skillIds: string[]) => void;
  onClose: () => void;
}

export const CreatureSheetModal: React.FC<CreatureSheetModalProps> = ({
  assets,
  creature,
  inventory,
  isActive,
  teamCount = 1,
  lang = 'es',
  onSetActive,
  onToggleTeam,
  onToggleLock,
  onToggleFavorite,
  onRename,
  onEvolveCreature,
  onEquipTm,
  onEquipHeldItem,
  onEquipBerry,
  onUseEssence,
  onUseCandy,
  onAdjustCandyStat,
  onUseStatusHeal,
  onShareToChat,
  onUpdateSelectedSkills,
  onClose,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(creature.nickname);
  const [activeTmSlot, setActiveTmSlot] = useState<number | null>(null);
  const [activeItemSlot, setActiveItemSlot] = useState<number | null>(null);
  const [berryPickerOpen, setBerryPickerOpen] = useState(false);
  const [sharedJustNow, setSharedJustNow] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!creature.berryExpiresAt || creature.berryExpiresAt <= Date.now()) return;
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [creature.berryExpiresAt]);

  const sp = POKEMON_BY_SLUG[creature.speciesSlug] ?? POKEMON_BY_SLUG.scyther;
  const berryRemainingMs =
    creature.berry && creature.berryExpiresAt
      ? Math.max(0, creature.berryExpiresAt - nowMs)
      : 0;
  const rarityInfo = RARITY_CONFIG[creature.rarity];
  const ballInfo = BALL_CONFIG[creature.caughtBall];
  const evolutions = getEvolutionsForSpecies(creature.speciesSlug);
  const matchups = getDefensiveMatchups(sp.elements);

  const ivSum =
    creature.ivs.ps +
    creature.ivs.atk +
    creature.ivs.def +
    creature.ivs.spAtk +
    creature.ivs.spDef +
    creature.ivs.vel;
  const ivRatingLabel = (v: number) =>
    v >= 31 ? 'PERFECTO' : v >= 26 ? 'EXCELENTE' : v >= 20 ? 'MUY BUENO' : 'BUENO';
  const ivRatingColor = (v: number) =>
    v >= 31
      ? 'text-amber-300'
      : v >= 26
        ? 'text-cyan-300'
        : v >= 20
          ? 'text-sky-400'
          : 'text-slate-400';

  const calculatedStats = computeEquippedCreatureStats(creature, sp);
  const hastePct = Math.min(
    45,
    Math.round(calculatedStats.vel / 7) + (creature.berry === 'berry_cheri' ? 15 : 0)
  );
  const dodgePct = Math.min(
    42,
    Math.round((calculatedStats.vel / 22 + 3) + (creature.equippedItems.includes('item_focus_sash') ? 12 : 0))
  );

  const powerTotal =
    calculatedStats.ps +
    calculatedStats.atk +
    calculatedStats.def +
    calculatedStats.spAtk +
    calculatedStats.spDef +
    calculatedStats.vel;

  const hpPct = Math.round((creature.hp / creature.maxHp) * 100);
  const expPct = Math.round((creature.exp / creature.nextExp) * 100);
  const essencePct = creature.essenceBonusPct ?? 0;
  const candySummary = getCreatureCandySummary(creature.candyStats);

  const ownedTms = TM_CATALOG.filter((tm) => (inventory.tms[tm.id] ?? 0) > 0);
  const equippedTmCount = creature.equippedTms.filter(Boolean).length;
  const equippedItemCount = creature.equippedItems.filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="modal-frame w-full max-w-[1180px] max-h-[92vh] rounded-2xl overflow-hidden flex flex-col">
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Ficha Pokémon"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/90 to-transparent" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-cyan-950/90 border-2 border-cyan-400 flex items-center justify-center p-1 overflow-hidden shrink-0">
              <img
                src={assets.dockIconUrls.sub_sheet}
                alt="Ficha Pokémon"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-base text-white leading-tight">
                TARJETA DE IDENTIFICACIÓN · {sp.dexNum}
              </h2>
              <p className="text-[11px] text-slate-300">
                {creature.nickname} ({sp.name} · Gen {sp.gen}) · Evolución, Efectividad, MTs y Equipo
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="relative z-10 w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 bg-[#061529]">
          {/* Left Column: Identity Card, Capture Verification, Evolution & Essences */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="rounded-xl border border-cyan-500/35 bg-[#0a2140] p-4 flex flex-col items-center relative overflow-hidden">
              <div className="w-full flex items-center justify-between mb-2">
                <span className="font-mono-num px-2.5 py-0.5 rounded bg-sky-700/80 text-white text-xs font-bold">
                  Nv.{creature.level}
                </span>
                <div className="flex items-center gap-1.5">
                  {sp.elements.map((el) => (
                    <span
                      key={el}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${ELEMENT_COLORS[el].bg}`}
                    >
                      {el}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative w-44 h-44 flex items-center justify-center my-1">
                {creature.isShiny && (
                  <div className="absolute inset-6 rounded-full bg-amber-400/20 blur-md" />
                )}
                <img
                  src={getPokemonAnimUrl(creature.speciesSlug, creature.isShiny)}
                  alt={creature.nickname}
                  className="relative z-10 w-32 h-32 object-contain pixelated drop-shadow-[0_10px_14px_rgba(0,0,0,0.75)]"
                />
              </div>

              <div className="flex items-center gap-2 mt-1">
                {editingName ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (draftName.trim()) onRename(creature.uid, draftName.trim());
                      setEditingName(false);
                    }}
                    className="flex items-center gap-1"
                  >
                    <input
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      autoFocus
                      maxLength={18}
                      className="px-2 py-0.5 rounded bg-slate-950 border border-cyan-400 text-sm font-bold text-amber-300 w-36 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="p-1 rounded bg-emerald-600 text-white cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="font-display font-extrabold text-xl text-amber-300">
                      {creature.nickname}
                    </span>
                    <button
                      onClick={() => {
                        setDraftName(creature.nickname);
                        setEditingName(true);
                      }}
                      className="p-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      title="Renombrar"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center flex-wrap justify-center gap-1.5 text-[11px] font-bold mt-1.5">
                <span className={`px-2 py-0.5 rounded border ${rarityInfo.badgeClass}`}>
                  {rarityInfo.label} (+{creature.rarityBonusPct}%)
                </span>
                {creature.isShiny && creature.rarity !== 'SHINY' && (
                  <span className="px-2 py-0.5 rounded border border-white/90 bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 text-slate-950 font-extrabold">
                    Shiny
                  </span>
                )}
                {creature.hasRainbowGlow && (
                  <span className="px-2 py-0.5 rounded border border-white/85 bg-gradient-to-r from-rose-500 via-amber-300 via-emerald-300 to-cyan-400 text-slate-950 font-extrabold">
                    Rainbow
                  </span>
                )}
                {creature.caughtBall === 'master' && (
                  <span className="px-2 py-0.5 rounded border border-purple-300 bg-gradient-to-r from-purple-700 via-fuchsia-600 to-violet-700 text-white font-extrabold">
                    Master Ball
                  </span>
                )}
                <span className="px-2 py-0.5 rounded border border-slate-600/80 bg-slate-900/90 text-slate-200">
                  {creature.trait}
                </span>
                <span className="px-2 py-0.5 rounded border border-cyan-500/50 bg-cyan-950/70 text-cyan-200">
                  {creature.role}
                </span>
              </div>

              <div className="relative group inline-flex items-center gap-2 my-2 cursor-help">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < creature.stars
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-600 fill-slate-700/60'
                    }`}
                  />
                ))}
                <div className="hidden group-hover:block absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-40 w-60 p-2.5 rounded-xl bg-slate-950/95 border border-amber-400/65 shadow-xl text-left pointer-events-none">
                  <div className="text-[10px] font-extrabold text-amber-300 uppercase mb-0.5">
                    Rango de Estrellas ({creature.stars}★)
                  </div>
                  <p className="text-[10px] text-slate-200 leading-snug">
                    Mide la jerarquía visual de rareza: 3★ Normal/Raro, 4★ Épico/Legendario y 5★ Shiny. Su fuerza real depende de Nivel, IVs, Rareza %, Caramelos y Esencias.
                  </p>
                </div>
              </div>

              <div className="w-full space-y-1.5 mb-3">
                <div className="relative h-5 rounded-md bg-slate-950 border border-slate-700 overflow-hidden flex items-center justify-center">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-600 to-amber-500"
                    style={{ width: `${hpPct}%` }}
                  />
                  <span className="relative z-10 font-mono-num text-[11px] font-bold text-white drop-shadow">
                    {creature.hp} / {creature.maxHp} PS
                  </span>
                </div>
                <div className="relative h-4 rounded-md bg-slate-950 border border-slate-700 overflow-hidden flex items-center justify-center">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-sky-600 to-cyan-400"
                    style={{ width: `${expPct}%` }}
                  />
                  <span className="relative z-10 font-mono-num text-[10px] font-bold text-slate-200">
                    EXP {expPct}%
                  </span>
                </div>
              </div>

              {creature.statusEffect && (
                <div
                  className={`w-full mb-3 p-2 rounded-lg border flex items-center justify-between gap-2 ${
                    creature.statusEffect === 'burn'
                      ? 'bg-orange-950/65 border-orange-400/70'
                      : 'bg-purple-950/65 border-purple-400/70'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={
                        assets.statusHealUrls[
                          creature.statusEffect === 'burn' ? 'burn_heal' : 'antidote'
                        ]
                      }
                      alt=""
                      className="w-6 h-6 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <div
                        className={`text-[11px] font-extrabold ${
                          creature.statusEffect === 'burn'
                            ? 'text-orange-300'
                            : 'text-purple-300'
                        }`}
                      >
                        {creature.statusEffect === 'burn'
                          ? 'QUEMADO (Daño/t · -15% ATQ)'
                          : 'ENVENENADO (Daño continuo)'}
                      </div>
                    </div>
                  </div>
                  {onUseStatusHeal && (
                    <button
                      type="button"
                      disabled={
                        (inventory.statusHeals?.[
                          creature.statusEffect === 'burn' ? 'burn_heal' : 'antidote'
                        ] ?? 0) <= 0
                      }
                      onClick={() =>
                        onUseStatusHeal(
                          creature.statusEffect === 'burn' ? 'burn_heal' : 'antidote',
                          creature.uid
                        )
                      }
                      className="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-[10px] cursor-pointer disabled:cursor-not-allowed shrink-0"
                    >
                      Curar (x
                      {inventory.statusHeals?.[
                        creature.statusEffect === 'burn' ? 'burn_heal' : 'antidote'
                      ] ?? 0}
                      )
                    </button>
                  )}
                </div>
              )}

              <button
                onClick={() => onSetActive(creature.uid)}
                className={`w-full py-2 rounded-lg font-bold text-xs cursor-pointer transition-colors mb-2 ${
                  isActive
                    ? 'bg-emerald-700/80 border border-emerald-400 text-emerald-100'
                    : 'bg-sky-700 hover:bg-sky-600 border border-cyan-300 text-white'
                }`}
              >
                {isActive ? '✓ En el equipo activo' : '+ Usar como compañero activo'}
              </button>

              <div className="grid grid-cols-2 gap-2 w-full">
                <button
                  onClick={() => onToggleLock(creature.uid)}
                  className={`py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    creature.locked
                      ? 'bg-slate-800 border-amber-400/70 text-amber-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {creature.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span>{creature.locked ? 'Bloqueado' : 'Bloquear'}</span>
                </button>
                <button
                  onClick={() => onToggleFavorite(creature.uid)}
                  className={`py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    creature.favorite
                      ? 'bg-amber-950/70 border-amber-400 text-amber-300'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${creature.favorite ? 'fill-amber-400' : ''}`} />
                  <span>Favorito</span>
                </button>
              </div>

              {creature.inTeam && onToggleTeam && (
                <button
                  type="button"
                  disabled={teamCount <= 1}
                  onClick={() => onToggleTeam(creature.uid)}
                  title={
                    teamCount <= 1
                      ? 'Debes conservar al menos 1 Pokémon en tu equipo activo'
                      : 'Guardar este Pokémon en la Caja de Reserva'
                  }
                  className="w-full mt-2 py-1.5 rounded-lg bg-slate-900/85 border border-cyan-500/35 hover:border-amber-300/75 hover:bg-slate-800/90 disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-semibold text-cyan-200 hover:text-amber-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Guardar en Caja de Reserva</span>
                </button>
              )}

              {onShareToChat && (
                <button
                  type="button"
                  onClick={() => {
                    onShareToChat(creature);
                    setSharedJustNow(true);
                    window.setTimeout(() => setSharedJustNow(false), 1800);
                  }}
                  className={`w-full mt-2 py-1.5 px-3 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    sharedJustNow
                      ? 'bg-emerald-700/85 border-emerald-400 text-emerald-100'
                      : 'bg-cyan-950/85 hover:bg-cyan-900 border-cyan-400/55 hover:border-cyan-300 text-cyan-200 hover:text-white'
                  }`}
                >
                  {sharedJustNow ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>¡Linkeado al Chat Global!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Linkear al Chat</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Poké Ball Verification */}
            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/30 p-3 flex items-center gap-3">
              <img
                src={assets.itemUrls[creature.caughtBall]}
                alt={ballInfo.label}
                className="w-9 h-9 object-contain pixelated shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
                  ID POKÉDEX {sp.dexNum} · GEN {sp.gen} · BST {sp.bst}
                </div>
                <div className="text-[13px] text-slate-200 mt-0.5 truncate">
                  Capturado en <span className="font-bold text-white">{ballInfo.label}</span> ({ballInfo.rateLabel})
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            </div>

            {/* Evolution Panel */}
            <div className="rounded-xl bg-[#0a2140] border border-amber-400/40 p-3.5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-bold text-sm tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>EVOLUCIÓN CON PIEDRA</span>
                </h3>
                <span className="text-xs text-slate-300">
                  {evolutions.length > 0 ? `${evolutions.length} ruta(s)` : 'Máxima'}
                </span>
              </div>

              {evolutions.length === 0 ? (
                <p className="text-xs text-slate-300">
                  {sp.name} ya se encuentra en su etapa evolutiva final.
                </p>
              ) : (
                <div className="space-y-2">
                  {evolutions.map((rule) => {
                    const targetSp = POKEMON_BY_SLUG[rule.targetSlug];
                    if (!targetSp) return null;
                    const stoneMeta = EVO_STONES_CATALOG[rule.stoneId];
                    const ownedStone = inventory.stones[rule.stoneId] ?? 0;
                    const needsShinyStone = creature.isShiny;
                    const ownedShinyStone = inventory.stones.stone_shiny ?? 0;
                    const levelOk = creature.level >= rule.minLevel;
                    const stoneOk = ownedStone >= rule.stoneCount;
                    const shinyStoneOk = !needsShinyStone || ownedShinyStone >= 1;
                    const canEvolve = levelOk && stoneOk && shinyStoneOk;

                    return (
                      <div
                        key={rule.targetSlug}
                        className="p-2.5 rounded-lg bg-slate-950/75 border border-slate-700/80 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={getPokemonAnimUrl(targetSp.slug, creature.isShiny)}
                            alt={targetSp.name}
                            className="w-11 h-11 object-contain pixelated shrink-0 bg-slate-900 rounded-md p-0.5"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1 text-[13px] font-bold text-white truncate">
                              <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                              <span className="truncate">{targetSp.name}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5 text-[11px]">
                              <span className={levelOk ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                                Nv.{rule.minLevel}
                              </span>
                              <span className="text-slate-500">·</span>
                              <img
                                src={assets.stoneUrls[rule.stoneId]}
                                alt={stoneMeta.name}
                                className="w-4 h-4 object-contain pixelated shrink-0"
                              />
                              <span className={stoneOk ? 'text-cyan-200 font-semibold' : 'text-rose-300 font-semibold'}>
                                {stoneMeta.name} ({ownedStone}/{rule.stoneCount})
                              </span>
                              {needsShinyStone && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="text-slate-500">+</span>
                                  <img
                                    src={assets.stoneUrls.stone_shiny}
                                    alt="Piedra Shiny"
                                    className="w-4 h-4 object-contain pixelated shrink-0"
                                  />
                                  <span className={shinyStoneOk ? 'text-amber-300 font-semibold' : 'text-rose-300 font-semibold'}>
                                    Piedra Shiny ({ownedShinyStone}/1)
                                  </span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          disabled={!canEvolve}
                          onClick={() => onEvolveCreature(creature.uid, rule.targetSlug, rule.stoneId)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition-all ${
                            canEvolve
                              ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                              : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                          }`}
                        >
                          Evolucionar
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Elemental Essences Boost */}
            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/30 p-3.5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-bold text-sm tracking-wider text-cyan-300">
                  ESENCIAS ELEMENTALES
                </h3>
                <span className="font-mono-num text-xs font-bold text-emerald-300">
                  +{essencePct}% / +10% máx.
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden mb-2.5">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(100, essencePct * 10)}%` }}
                />
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {sp.elements.map((el) => {
                  const owned = inventory.essences[el] ?? 0;
                  const atEssenceCap = essencePct >= 10;
                  return (
                    <button
                      key={el}
                      disabled={owned <= 0 || atEssenceCap}
                      onClick={() => onUseEssence(creature.uid, el)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-700 hover:border-cyan-400 disabled:opacity-50 flex items-center justify-between text-[11px] cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span className="flex items-center gap-1.5 font-semibold text-white">
                        <img
                          src={assets.essenceUrls[el] ?? assets.skillIconUrls[el]}
                          alt={el}
                          className="w-4 h-4 object-contain"
                        />
                        <span>Esencia {el} (x{owned})</span>
                      </span>
                      <span className={`font-mono-num font-bold ${atEssenceCap ? 'text-amber-300' : 'text-emerald-300'}`}>
                        {atEssenceCap ? 'Máximo +10% alcanzado' : '+350 EXP · +1%'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center Column: Genetics, IVs, Stats & Type Effectiveness Chart */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/35 p-3.5">
              <h3 className="font-display font-bold text-sm tracking-wider text-cyan-300 mb-2">
                GENÉTICA Y NATURALEZA
              </h3>
              <div className="space-y-1.5 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">POWER TOTAL</span>
                  <span className="font-mono-num font-extrabold text-amber-300">
                    {powerTotal}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">GENÉTICA IVs</span>
                  <span className="font-mono-num font-bold text-emerald-300">
                    {creature.geneticsPct}% ({ivSum}/186)
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">NATURALEZA</span>
                  <span className="font-semibold text-white text-right">
                    {creature.nature} (
                    <span className="text-emerald-400">{creature.natureUp} 10%+</span>
                    {' · '}
                    <span className="text-rose-400">{creature.natureDown} 10%-</span>)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">RAREZA / ESENCIAS</span>
                  <span className={`font-bold ${rarityInfo.textClass}`}>
                    {rarityInfo.label} {creature.isShiny ? '(Shiny)' : ''}
                    {essencePct > 0 ? ` · +${essencePct}% Esencia` : ''}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/35 p-3.5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-bold text-sm tracking-wider text-cyan-300">
                  IVS INDIVIDUALES (0–31)
                </h3>
                <span className="font-mono-num text-[13px] font-bold text-violet-300">
                  {ivSum}/186 · {ivSum >= 155 ? 'Sobresaliente' : ivSum >= 120 ? 'Muy bueno' : 'Equilibrado'}
                </span>
              </div>

              <div className="space-y-1.5">
                {[
                  { label: 'PS', val: creature.ivs.ps },
                  { label: 'ATQ', val: creature.ivs.atk },
                  { label: 'DEF', val: creature.ivs.def },
                  { label: 'AT.ESP', val: creature.ivs.spAtk },
                  { label: 'DEF.ESP', val: creature.ivs.spDef },
                  { label: 'VEL', val: creature.ivs.vel },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-2 text-xs">
                    <span className="w-16 text-slate-200 font-semibold">{row.label}</span>
                    <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          row.val >= 31
                            ? 'bg-amber-400'
                            : row.val >= 26
                              ? 'bg-violet-400'
                              : 'bg-sky-400'
                        }`}
                        style={{ width: `${Math.round((row.val / 31) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono-num w-7 text-right font-bold text-white text-[13px]">
                      {row.val}
                    </span>
                    <span className={`w-20 text-right text-[11px] font-bold ${ivRatingColor(row.val)}`}>
                      {ivRatingLabel(row.val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/35 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-sm tracking-wider text-cyan-300">
                    STATS (NV.{creature.level})
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-fuchsia-950/75 border border-fuchsia-400/55 font-mono-num text-[11px] font-extrabold text-amber-300">
                    ({candySummary.totalPoints}/{CANDY_MAX_POINTS}) ·{' '}
                    {candySummary.unlockedStats.length}/{CANDY_MAX_STATS} stats (máx {CANDY_MAX_PER_STAT}/stat)
                  </span>
                </div>
                <span className="text-xs text-cyan-200 flex items-center gap-1 font-mono-num">
                  <Wind className="w-3.5 h-3.5 text-cyan-300" />
                  Recarga -{hastePct}% · Esquiva {dodgePct}%
                </span>
              </div>

              {(() => {
                const totalMatchingCandy = sp.elements.reduce(
                  (sum, el) => sum + (inventory.candies?.[el] ?? 0),
                  0
                );
                return (
                  <>
                    <div className="space-y-1.5">
                      {(
                        [
                          { key: 'ps', label: 'PS', real: calculatedStats.ps },
                          { key: 'atk', label: 'ATQ', real: calculatedStats.atk },
                          { key: 'def', label: 'DEF', real: calculatedStats.def },
                          { key: 'spAtk', label: 'AT.ESP', real: calculatedStats.spAtk },
                          { key: 'spDef', label: 'DEF.ESP', real: calculatedStats.spDef },
                          { key: 'vel', label: 'VEL', real: calculatedStats.vel },
                        ] as const
                      ).map((row) => {
                        const candyPts = creature.candyStats?.[row.key] ?? 0;
                        const canAdd =
                          totalMatchingCandy > 0 &&
                          candyPts < CANDY_MAX_PER_STAT &&
                          candySummary.remainingPoints > 0 &&
                          (candyPts > 0 ||
                            candySummary.unlockedStats.length < CANDY_MAX_STATS);
                        const canSub = candyPts > 0;
                        return (
                          <div key={row.key} className="flex items-center gap-1.5 text-[13px]">
                            <span className="w-16 text-slate-200 font-semibold text-xs shrink-0">
                              {row.label}
                            </span>
                            <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                                style={{
                                  width: `${Math.min(100, (row.real / Math.max(120, creature.level * 5.2)) * 100)}%`,
                                }}
                              />
                            </div>
                            <span className="font-mono-num w-11 text-right font-bold text-emerald-300 shrink-0">
                              {row.real}
                            </span>
                            <span
                              className={`font-mono-num w-13 text-right text-[11px] font-bold shrink-0 ${
                                candyPts >= CANDY_MAX_PER_STAT
                                  ? 'text-amber-300'
                                  : candyPts > 0
                                    ? 'text-fuchsia-300'
                                    : 'text-slate-600'
                              }`}
                            >
                              {candyPts > 0 ? `+${candyPts}/${CANDY_MAX_PER_STAT}` : `+0/${CANDY_MAX_PER_STAT}`}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={!canSub}
                                onClick={() => onAdjustCandyStat(creature.uid, row.key, -1)}
                                title={
                                  canSub
                                    ? `Quitar 1 punto de Caramelo en ${row.label} (reembolsa 1 Caramelo)`
                                    : `Sin puntos de Caramelo en ${row.label}`
                                }
                                className="w-5 h-5 rounded bg-slate-900 border border-slate-600 hover:border-rose-400 disabled:opacity-35 text-rose-300 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={!canAdd}
                                onClick={() => onAdjustCandyStat(creature.uid, row.key, 1)}
                                title={
                                  canAdd
                                    ? `Usar 1 Caramelo en ${row.label} (+1 pt · máx ${CANDY_MAX_PER_STAT})`
                                    : candyPts >= CANDY_MAX_PER_STAT
                                      ? `Límite de ${CANDY_MAX_PER_STAT} pts alcanzado en ${row.label}`
                                      : candySummary.unlockedStats.length >= CANDY_MAX_STATS &&
                                          candyPts === 0
                                        ? `Máximo ${CANDY_MAX_STATS} stats distintos por Pokémon`
                                        : 'Consigue Caramelos de su tipo cazando'
                                }
                                className="w-5 h-5 rounded bg-fuchsia-700/80 border border-fuchsia-400/70 hover:bg-fuchsia-600 disabled:bg-slate-900 disabled:border-slate-700 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-cyan-500/20 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {sp.elements.map((el) => {
                          const owned = inventory.candies?.[el] ?? 0;
                          return (
                            <div
                              key={el}
                              className="px-2 py-1 rounded-lg bg-slate-950/80 border border-fuchsia-400/40 flex items-center gap-1.5"
                            >
                              <img
                                src={assets.candyUrls[el]}
                                alt={`Caramelo ${el}`}
                                className="w-4 h-4 object-contain"
                              />
                              <span className="text-[11px] font-bold text-slate-200">
                                {el}
                              </span>
                              <span className="font-mono-num text-[11px] font-extrabold text-amber-300">
                                x{owned}
                              </span>
                              {owned > 0 && candySummary.remainingPoints > 0 && (
                                <button
                                  type="button"
                                  onClick={() => onUseCandy(creature.uid, el, 1)}
                                  title="Aplicar +1 Caramelo en un stat aleatorio"
                                  className="ml-0.5 px-2 py-0.5 rounded bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-[10.5px] font-extrabold cursor-pointer"
                                >
                                  Azar +1
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <span className="text-[11px] text-slate-300">
                        1 Caramelo = +1 pt · Máx. 3 stats × {CANDY_MAX_PER_STAT} ({candySummary.totalPoints}/{CANDY_MAX_POINTS})
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Type Effectiveness Table */}
            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/35 p-3.5">
              <h3 className="font-display font-bold text-sm tracking-wider text-cyan-300 mb-2.5">
                EFECTIVIDAD DE TIPOS (DEFENSA)
              </h3>
              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="text-rose-300 font-extrabold mb-1.5">DÉBIL CONTRA:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {matchups.weaknesses.length === 0 ? (
                      <span className="text-slate-400">Ninguno</span>
                    ) : (
                      matchups.weaknesses.map((w) => (
                        <span
                          key={w.element}
                          className={`px-2 py-0.5 rounded font-bold text-white border ${ELEMENT_COLORS[w.element].bg} ${ELEMENT_COLORS[w.element].border}`}
                        >
                          {w.element} x{w.mult}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-emerald-300 font-extrabold mb-1.5">RESISTE:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {matchups.resistances.length === 0 ? (
                      <span className="text-slate-400">Ninguno</span>
                    ) : (
                      matchups.resistances.map((r) => (
                        <span
                          key={r.element}
                          className={`px-2 py-0.5 rounded font-bold text-white border ${ELEMENT_COLORS[r.element].bg} ${ELEMENT_COLORS[r.element].border}`}
                        >
                          {r.element} x{r.mult}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {matchups.immunities.length > 0 && (
                  <div>
                    <div className="text-amber-300 font-extrabold mb-1.5">INMUNE (x0):</div>
                    <div className="flex flex-wrap gap-1.5">
                      {matchups.immunities.map((el) => (
                        <span
                          key={el}
                          className={`px-2 py-0.5 rounded font-bold text-white border ${ELEMENT_COLORS[el].bg} ${ELEMENT_COLORS[el].border}`}
                        >
                          {el} x0
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Moves with 1-4 Ordering, Interactive MTs, Held Items & Berry */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            {(() => {
              const unlockedBase = sp.skills.filter((s) => creature.level >= s.unlockLevel);
              const equippedTmDefs = creature.equippedTms
                .slice(0, 4)
                .map((id) => (id ? TM_BY_ID[id] : null))
                .filter((x): x is NonNullable<typeof x> => Boolean(x));
              const validPoolIds = new Set<string>([
                ...unlockedBase.map((s) => s.id),
                ...equippedTmDefs.map((t) => t.id),
              ]);
              const activeOrderIds: string[] =
                creature.selectedSkillIds && creature.selectedSkillIds.length > 0
                  ? creature.selectedSkillIds.filter((id) => validPoolIds.has(id)).slice(0, 4)
                  : [
                      ...equippedTmDefs.map((t) => t.id),
                      ...unlockedBase.map((s) => s.id),
                    ]
                      .filter((v, idx, arr) => arr.indexOf(v) === idx)
                      .slice(0, 4);

              const handleToggleMoveOrder = (skillId: string) => {
                if (!onUpdateSelectedSkills || !validPoolIds.has(skillId)) return;
                const idx = activeOrderIds.indexOf(skillId);
                if (idx >= 0) {
                  if (activeOrderIds.length <= 1) return;
                  onUpdateSelectedSkills(
                    creature.uid,
                    activeOrderIds.filter((id) => id !== skillId)
                  );
                } else {
                  const next =
                    activeOrderIds.length >= 4
                      ? [...activeOrderIds.slice(0, 3), skillId]
                      : [...activeOrderIds, skillId];
                  onUpdateSelectedSkills(creature.uid, next);
                }
              };

              return (
                <>
                  <div className="rounded-xl bg-[#0a2140] border border-cyan-500/35 p-3.5">
                    <div className="flex items-center justify-between mb-1.5">
                      <h3 className="font-display font-bold text-sm tracking-wider text-cyan-300 flex items-center gap-1.5">
                        <Swords className="w-4 h-4" />
                        <span>MOVIMIENTOS BASE (ELIGE 1–4)</span>
                      </h3>
                      <div className="flex items-center gap-2">
                        {creature.selectedSkillIds && creature.selectedSkillIds.length > 0 && onUpdateSelectedSkills && (
                          <button
                            type="button"
                            onClick={() => onUpdateSelectedSkills(creature.uid, [])}
                            className="text-xs font-bold text-amber-300 hover:text-amber-200 underline cursor-pointer"
                          >
                            Auto
                          </button>
                        )}
                        <span className="font-mono-num text-xs font-bold text-slate-200">
                          {activeOrderIds.length}/4 en barra
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 mb-2.5">
                      Toca los ataques desbloqueados o MTs para enumerarlos del 1 al 4 y fijarlos automáticamente en la barra de combate.
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      {sp.skills.map((sk) => {
                        const unlocked = creature.level >= sk.unlockLevel;
                        const el = ELEMENT_COLORS[sk.element];
                        const orderIdx = activeOrderIds.indexOf(sk.id);
                        return (
                          <button
                            key={sk.id}
                            type="button"
                            disabled={!unlocked || !onUpdateSelectedSkills}
                            onClick={() => handleToggleMoveOrder(sk.id)}
                            className={`p-2 rounded-lg border text-left relative transition-all ${
                              !unlocked
                                ? 'bg-slate-950/70 border-slate-800 opacity-60 cursor-not-allowed'
                                : orderIdx >= 0
                                  ? 'bg-sky-950/80 border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)] cursor-pointer'
                                  : 'bg-slate-900/90 border-slate-600 hover:border-cyan-400/70 cursor-pointer'
                            }`}
                          >
                            {orderIdx >= 0 && (
                              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 border border-slate-950 text-slate-950 font-mono-num text-[11px] font-black flex items-center justify-center shadow">
                                {orderIdx + 1}
                              </span>
                            )}
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <img
                                src={resolveSkillIconUrl(assets, sk.id, sk.element)}
                                alt={sk.name}
                                className="w-6 h-6 object-cover shrink-0 rounded-md"
                              />
                              <span className="font-bold text-xs text-white truncate flex-1">
                                {sk.name}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className={el.text}>{sk.element}</span>
                              <span className="text-slate-300">{sk.category}</span>
                            </div>
                            <div className="font-mono-num text-[11px] text-amber-300 mt-1 flex items-center justify-between">
                              <span>Poder {sk.power}</span>
                              <span>{sk.cooldown}s</span>
                            </div>
                            {!unlocked && (
                              <div className="text-[10.5px] text-rose-300 font-bold mt-0.5">
                                Desbloquea Nv.{sk.unlockLevel}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {equippedTmDefs.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-cyan-500/20">
                        <div className="text-[11px] font-bold text-amber-300 mb-1.5">
                          INCLUIR MTs EQUIPADAS EN BARRA (1–4):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {equippedTmDefs.map((tm) => {
                            const orderIdx = activeOrderIds.indexOf(tm.id);
                            return (
                              <button
                                key={tm.id}
                                type="button"
                                onClick={() => handleToggleMoveOrder(tm.id)}
                                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                                  orderIdx >= 0
                                    ? 'bg-amber-950/85 border-amber-400 text-amber-200'
                                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/70'
                                }`}
                              >
                                {orderIdx >= 0 && (
                                  <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-mono-num text-[10px] font-black flex items-center justify-center">
                                    {orderIdx + 1}
                                  </span>
                                )}
                                <img
                                  src={resolveSkillIconUrl(assets, tm.id, tm.element)}
                                  alt={tm.name}
                                  className="w-4 h-4 rounded object-cover"
                                />
                                <span>{tm.code} {tm.name}</span>
                                <span className="font-mono-num text-[10.5px] text-cyan-300">
                                  · {tm.cooldown}s
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Interactive 4 MT Slots (1:1 with 4-slot skill bar) */}
                  <div className="rounded-xl bg-[#0a2140] border border-cyan-500/35 p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-display font-bold text-sm tracking-wider text-cyan-300">
                        MÁQUINAS TÉCNICAS (MTs)
                      </h3>
                      <span className="font-mono-num text-xs text-cyan-200 font-bold">
                        {creature.equippedTms.slice(0, 4).filter(Boolean).length}/4 activas
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mb-2">
                      Haz clic en una ranura para equipar una MT de tu Mochila y usarla en la barra de 4 poderes:
                    </p>

              <div className="grid grid-cols-4 gap-2">
                {creature.equippedTms.slice(0, 4).map((tmId, i) => {
                  const tm = tmId ? TM_BY_ID[tmId] : null;
                  const isOpen = activeTmSlot === i;
                  const rarityTone =
                    tm?.rarity === 'LEGENDARIO'
                      ? 'bg-gradient-to-br from-amber-950/75 via-orange-950/60 to-slate-900 border-amber-400/85 shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                      : tm?.rarity === 'ÉPICO'
                        ? 'bg-gradient-to-br from-fuchsia-950/75 via-purple-950/60 to-slate-900 border-fuchsia-400/85 shadow-[0_0_10px_rgba(232,121,249,0.22)]'
                        : tm
                          ? `bg-slate-900/90 ${TM_RARITY_META[tm.rarity].borderClass}`
                          : 'bg-slate-950/80 border-slate-700 hover:border-cyan-400 text-cyan-400/70';
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        setActiveItemSlot(null);
                        setBerryPickerOpen(false);
                        setActiveTmSlot(isOpen ? null : i);
                      }}
                      className={`h-16 rounded-lg border flex flex-col items-center justify-center p-1 cursor-pointer transition-all ${
                        isOpen ? 'bg-sky-900/70 border-cyan-300 ring-1 ring-cyan-300' : rarityTone
                      }`}
                      title={
                        tm
                          ? `${tm.code} ${tm.name} (${tm.element} · Poder ${tm.power} · Recarga ${tm.cooldown}s)`
                          : 'Equipar MT'
                      }
                    >
                      {tm ? (
                        <>
                          <img
                            src={resolveSkillIconUrl(assets, tm.id, tm.element)}
                            alt={tm.name}
                            className="w-7 h-7 object-cover rounded-md"
                          />
                          <span className="text-[9px] font-bold text-white truncate max-w-full leading-tight">
                            {tm.code}
                          </span>
                          <span className="font-mono-num text-[8px] font-bold text-cyan-300 leading-none">
                            {tm.cooldown}s
                          </span>
                        </>
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </button>
                  );
                })}
              </div>

              {activeTmSlot !== null && (
                <div className="mt-2.5 p-2.5 rounded-lg bg-slate-950/90 border border-cyan-500/40 space-y-1.5 max-h-44 overflow-y-auto">
                  <div className="flex items-center justify-between text-[10px] font-bold text-cyan-300">
                    <span>RANURA MT #{activeTmSlot + 1}</span>
                    {creature.equippedTms[activeTmSlot] && (
                      <button
                        onClick={() => {
                          onEquipTm(creature.uid, activeTmSlot, null);
                          setActiveTmSlot(null);
                        }}
                        className="text-rose-300 hover:text-rose-200 cursor-pointer"
                      >
                        Quitar MT
                      </button>
                    )}
                  </div>
                  {ownedTms.length === 0 ? (
                    <div className="text-[11px] text-slate-400 py-1">
                      No tienes MTs disponibles en la Mochila. ¡Cómpralas en la Tienda o consíguelas en Caza y Liga!
                    </div>
                  ) : (
                    [...ownedTms]
                      .sort((a, b) => {
                        const aOk = sp.elements.includes(a.element) ? 0 : 1;
                        const bOk = sp.elements.includes(b.element) ? 0 : 1;
                        return aOk - bOk;
                      })
                      .map((tm) => {
                        const isCompatible = sp.elements.includes(tm.element);
                        return (
                          <button
                            key={tm.id}
                            disabled={!isCompatible}
                            onClick={() => {
                              if (!isCompatible) return;
                              onEquipTm(creature.uid, activeTmSlot, tm.id);
                              setActiveTmSlot(null);
                            }}
                            title={
                              isCompatible
                                ? `Equipar ${tm.code} ${tm.name}`
                                : `Incompatible: solo Pokémon tipo ${tm.element} (${sp.name} es ${sp.elements.join('/')})`
                            }
                            className={`w-full p-1.5 rounded-md border flex items-center justify-between gap-2 text-left transition-colors ${
                              isCompatible
                                ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 cursor-pointer'
                                : 'bg-slate-950/75 border-rose-500/30 opacity-55 cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={resolveSkillIconUrl(assets, tm.id, tm.element)}
                                alt={tm.name}
                                className="w-7 h-7 object-cover rounded-md shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold text-white truncate flex items-center gap-1.5">
                                  <span className="truncate">{tm.code} {tm.name}</span>
                                  {!isCompatible && (
                                    <span className="text-[9px] font-extrabold text-rose-300 shrink-0">
                                      Solo {tm.element}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[9px] text-slate-400">
                                  {tm.element} · Poder {tm.power} ·{' '}
                                  <span className="text-cyan-300 font-semibold">
                                    Recarga {tm.cooldown}s
                                  </span>{' '}
                                  · {TM_RARITY_META[tm.rarity].label}
                                </div>
                              </div>
                            </div>
                            <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                              x{inventory.tms[tm.id]}
                            </span>
                          </button>
                        );
                      })
                  )}
                </div>
              )}
            </div>
                </>
              );
            })()}

            {/* Interactive 2 Held Item Slots + 1 Berry Slot */}
            <div className="rounded-xl bg-[#0a2140] border border-cyan-500/35 p-3.5 space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display font-bold text-sm tracking-wider text-cyan-300">
                    OBJETOS EQUIPADOS
                  </h3>
                  <span className="font-mono-num text-xs text-cyan-200 font-bold">
                    {equippedItemCount}/2
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {creature.equippedItems.map((itemId, i) => {
                    const def = itemId ? HELD_ITEMS_CATALOG[itemId as HeldItemId] : null;
                    const isOpen = activeItemSlot === i;
                    return (
                      <button
                        key={i}
                        onClick={() => {
                          setActiveTmSlot(null);
                          setBerryPickerOpen(false);
                          setActiveItemSlot(isOpen ? null : i);
                        }}
                        className={`p-2 rounded-lg border flex items-center gap-2 text-left cursor-pointer ${
                          isOpen
                            ? 'bg-sky-900/70 border-cyan-300'
                            : def
                              ? 'bg-slate-900/90 border-amber-400/60'
                              : 'bg-slate-950/80 border-slate-700 hover:border-cyan-400'
                        }`}
                      >
                        {def ? (
                          <>
                            <img
                              src={assets.heldUrls[def.id]}
                              alt={def.name}
                              className="w-8 h-8 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">{def.name}</div>
                              <div className="text-[10.5px] text-emerald-300 truncate">{def.shortEffect}</div>
                            </div>
                          </>
                        ) : (
                          <div className="w-full text-center text-xs text-slate-300 py-1.5">
                            + Ranura Objeto {i + 1}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {activeItemSlot !== null && (
                  <div className="mt-2 p-2.5 rounded-lg bg-slate-950/90 border border-cyan-500/40 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-cyan-300">
                      <span>ELEGIR OBJETO (RANURA {activeItemSlot + 1})</span>
                      {creature.equippedItems[activeItemSlot] && (
                        <button
                          onClick={() => {
                            onEquipHeldItem(creature.uid, activeItemSlot, null);
                            setActiveItemSlot(null);
                          }}
                          className="text-rose-300 hover:text-rose-200 cursor-pointer"
                        >
                          Quitar
                        </button>
                      )}
                    </div>
                    {HELD_ITEM_ORDER.filter((id) => (inventory.heldItems[id] ?? 0) > 0).length === 0 ? (
                      <div className="text-[11px] text-slate-400">
                        Sin objetos en la Mochila. Consíguelos en Tienda VIP con Gemas Rosadas o en el Pase.
                      </div>
                    ) : (
                      HELD_ITEM_ORDER.filter((id) => (inventory.heldItems[id] ?? 0) > 0).map((id) => {
                        const def = HELD_ITEMS_CATALOG[id];
                        return (
                          <button
                            key={id}
                            onClick={() => {
                              onEquipHeldItem(creature.uid, activeItemSlot, id);
                              setActiveItemSlot(null);
                            }}
                            className="w-full p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img src={assets.heldUrls[id]} alt={def.name} className="w-6 h-6 object-contain" />
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold text-white truncate">{def.name}</div>
                                <div className="text-[9px] text-emerald-300">{def.shortEffect}</div>
                              </div>
                            </div>
                            <span className="font-mono-num text-[10px] text-amber-300 font-bold">
                              x{inventory.heldItems[id]}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-cyan-500/20">
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="font-display font-bold text-xs tracking-wider text-emerald-300">
                    {tr(lang, 'BAYA EQUIPADA')}
                  </h4>
                  <span className="text-[11px] font-mono-num text-emerald-200 font-bold">
                    {berryRemainingMs > 0
                      ? `Activa: ${formatDurationCompact(berryRemainingMs)}`
                      : 'Duración < 5m en combate'}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setActiveTmSlot(null);
                    setActiveItemSlot(null);
                    setBerryPickerOpen((v) => !v);
                  }}
                  className={`w-full p-2 rounded-lg border flex items-center justify-between gap-2 cursor-pointer ${
                    creature.berry
                      ? 'bg-slate-900/90 border-emerald-400/60'
                      : 'bg-slate-950/80 border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {creature.berry && BERRIES_CATALOG[creature.berry as BerryId] ? (
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={assets.berryUrls[creature.berry as BerryId]}
                        alt={BERRIES_CATALOG[creature.berry as BerryId].name}
                        className="w-7 h-7 object-contain shrink-0"
                      />
                      <div className="text-left min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {BERRIES_CATALOG[creature.berry as BerryId].name}
                        </div>
                        <div className="text-[10.5px] text-emerald-300 truncate">
                          {BERRIES_CATALOG[creature.berry as BerryId].shortEffect}
                          {berryRemainingMs > 0 ? ` · ${formatDurationCompact(berryRemainingMs)}` : ''}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-300">+ Equipar Baya táctica</span>
                  )}
                  <span className="text-[11px] text-cyan-300 font-bold">Cambiar</span>
                </button>

                {berryPickerOpen && (
                  <div className="mt-2 p-2.5 rounded-lg bg-slate-950/90 border border-emerald-500/40 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                      <span>ELEGIR BAYA</span>
                      {creature.berry && (
                        <button
                          onClick={() => {
                            onEquipBerry(creature.uid, null);
                            setBerryPickerOpen(false);
                          }}
                          className="text-rose-300 hover:text-rose-200 cursor-pointer"
                        >
                          Quitar
                        </button>
                      )}
                    </div>
                    {BERRY_ORDER.filter((id) => (inventory.berries[id] ?? 0) > 0).length === 0 ? (
                      <div className="text-[11px] text-slate-400">
                        Sin bayas disponibles. ¡Cómpralas en la Tienda o consíguelas en caza!
                      </div>
                    ) : (
                      BERRY_ORDER.filter((id) => (inventory.berries[id] ?? 0) > 0).map((id) => {
                        const b = BERRIES_CATALOG[id];
                        return (
                          <button
                            key={id}
                            onClick={() => {
                              onEquipBerry(creature.uid, id);
                              setBerryPickerOpen(false);
                            }}
                            className="w-full p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img src={assets.berryUrls[id]} alt={b.name} className="w-6 h-6 object-contain" />
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold text-white truncate">{b.name}</div>
                                <div className="text-[9px] text-emerald-300">{b.shortEffect}</div>
                              </div>
                            </div>
                            <span className="font-mono-num text-[10px] text-amber-300 font-bold">
                              x{inventory.berries[id]}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
