import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Dna,
  Lock,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { BaseStatsBlock, CreatureInstance, LanguageCode } from '../data/gameTypes';
import { tr } from '../data/i18n';
import {
  ASSET_URLS,
  ELEMENT_COLORS,
  getPokemonAnimUrl,
  POKEMON_BY_SLUG,
  RARITY_CONFIG,
} from '../data/worldData';
import { LoadedGameAssets } from '../engine/spriteLoader';

interface IvFusionModalProps {
  assets: LoadedGameAssets;
  creatures: CreatureInstance[];
  activeCreatureUid: string;
  lang?: LanguageCode;
  onFuseIvs: (
    baseUid: string,
    sacrificeUids: [string, string],
    selectedStats: (keyof BaseStatsBlock)[]
  ) => void;
  onClose: () => void;
}

const IV_STAT_META: { key: keyof BaseStatsBlock; label: string; short: string }[] = [
  { key: 'ps', label: 'PS (Salud)', short: 'PS' },
  { key: 'atk', label: 'Ataque', short: 'ATQ' },
  { key: 'def', label: 'Defensa', short: 'DEF' },
  { key: 'spAtk', label: 'At. Especial', short: 'AT.ESP' },
  { key: 'spDef', label: 'Def. Especial', short: 'DEF.ESP' },
  { key: 'vel', label: 'Velocidad', short: 'VEL' },
];

function getIvSum(ivs: BaseStatsBlock): number {
  return ivs.ps + ivs.atk + ivs.def + ivs.spAtk + ivs.spDef + ivs.vel;
}

export const IvFusionModal: React.FC<IvFusionModalProps> = ({
  assets,
  creatures,
  activeCreatureUid,
  lang = 'es',
  onFuseIvs,
  onClose,
}) => {
  const [baseUid, setBaseUid] = useState<string>(
    () => activeCreatureUid || creatures[0]?.uid || ''
  );
  const [slot1Uid, setSlot1Uid] = useState<string | null>(null);
  const [slot2Uid, setSlot2Uid] = useState<string | null>(null);
  const [selectedStats, setSelectedStats] = useState<(keyof BaseStatsBlock)[]>([]);
  const [pickingForSlot, setPickingForSlot] = useState<1 | 2 | null>(null);
  const [fusionSuccessFlash, setFusionSuccessFlash] = useState(false);

  const baseCreature = useMemo(
    () => creatures.find((c) => c.uid === baseUid) ?? creatures[0] ?? null,
    [creatures, baseUid]
  );

  const usedLifetimeStats = useMemo(
    () => baseCreature?.ivFusionStats ?? [],
    [baseCreature]
  );

  const teamCount = useMemo(
    () => creatures.filter((c) => c.inTeam).length,
    [creatures]
  );

  const sac1 = useMemo(
    () => (slot1Uid ? creatures.find((c) => c.uid === slot1Uid) ?? null : null),
    [creatures, slot1Uid]
  );
  const sac2 = useMemo(
    () => (slot2Uid ? creatures.find((c) => c.uid === slot2Uid) ?? null : null),
    [creatures, slot2Uid]
  );

  const handleSelectBase = (uid: string) => {
    setBaseUid(uid);
    setSlot1Uid(null);
    setSlot2Uid(null);
    setSelectedStats([]);
    setPickingForSlot(null);
  };

  const toggleStat = (key: keyof BaseStatsBlock) => {
    if (!baseCreature) return;
    if (baseCreature.ivs[key] >= 31) return;

    const alreadySelected = selectedStats.includes(key);
    if (alreadySelected) {
      setSelectedStats((prev) => prev.filter((k) => k !== key));
      return;
    }

    // Enforce lifetime 2-IV-stat limit per Pokémon
    const combinedUnique = new Set([...usedLifetimeStats, ...selectedStats, key]);
    if (combinedUnique.size > 2) {
      return;
    }
    if (selectedStats.length >= 2) return;
    setSelectedStats((prev) => [...prev, key]);
  };

  // Evaluate sacrifice eligibility against baseCreature (same rarity, unlocked/non-favorite/non-active only)
  const checkSacrificeEligibility = (
    cand: CreatureInstance
  ): { ok: boolean; reason?: string } => {
    if (!baseCreature) return { ok: false, reason: 'Sin Pokémon base' };
    if (cand.uid === baseCreature.uid) return { ok: false, reason: 'Es el Pokémon base' };
    if (cand.uid === activeCreatureUid) return { ok: false, reason: 'Compañero activo' };
    if (cand.locked) return { ok: false, reason: 'Bloqueado (Candado)' };
    if (cand.favorite) return { ok: false, reason: 'Marcado Favorito' };
    if (cand.inTeam && teamCount <= 1) return { ok: false, reason: 'Último del equipo' };
    if (cand.rarity !== baseCreature.rarity) {
      return {
        ok: false,
        reason: `Requiere rareza ${RARITY_CONFIG[baseCreature.rarity].label}`,
      };
    }
    return { ok: true };
  };

  // Live preview of fused IVs
  const previewResult = useMemo(() => {
    if (!baseCreature || selectedStats.length === 0) return null;
    const nextIvs: BaseStatsBlock = { ...baseCreature.ivs };
    const deltas: Partial<Record<keyof BaseStatsBlock, number>> = {};

    for (const sk of selectedStats) {
      const g1 = sac1 ? Math.max(0, sac1.ivs[sk] - baseCreature.ivs[sk]) : 0;
      const g2 = sac2 ? Math.max(0, sac2.ivs[sk] - baseCreature.ivs[sk]) : 0;
      const totalGain = g1 + g2;
      const cappedNext = Math.min(31, baseCreature.ivs[sk] + totalGain);
      deltas[sk] = cappedNext - baseCreature.ivs[sk];
      nextIvs[sk] = cappedNext;
    }

    const prevSum = getIvSum(baseCreature.ivs);
    const nextSum = getIvSum(nextIvs);
    const nextPct = Math.round((nextSum / 186) * 100);
    return { nextIvs, deltas, prevSum, nextSum, nextPct };
  }, [baseCreature, sac1, sac2, selectedStats]);

  const canExecuteFusion = Boolean(
    baseCreature &&
      sac1 &&
      sac2 &&
      sac1.uid !== sac2.uid &&
      selectedStats.length > 0 &&
      checkSacrificeEligibility(sac1).ok &&
      checkSacrificeEligibility(sac2).ok &&
      previewResult &&
      selectedStats.some((sk) => (previewResult.deltas[sk] ?? 0) > 0)
  );

  const handleConfirmFusion = () => {
    if (!baseCreature || !sac1 || !sac2 || !canExecuteFusion) return;
    onFuseIvs(baseCreature.uid, [sac1.uid, sac2.uid], selectedStats);
    setSlot1Uid(null);
    setSlot2Uid(null);
    setSelectedStats([]);
    setPickingForSlot(null);
    setFusionSuccessFlash(true);
    window.setTimeout(() => setFusionSuccessFlash(false), 1200);
  };

  const baseSp = baseCreature ? POKEMON_BY_SLUG[baseCreature.speciesSlug] : null;
  const baseRarity = baseCreature ? RARITY_CONFIG[baseCreature.rarity] : null;

  const pickerCandidates = useMemo(() => {
    if (!baseCreature) return [];
    return creatures
      .filter((c) => {
        if (c.uid === baseCreature.uid) return false;
        if (pickingForSlot === 1 && c.uid === slot2Uid) return false;
        if (pickingForSlot === 2 && c.uid === slot1Uid) return false;
        return true;
      })
      .sort((a, b) => {
        const aOk = checkSacrificeEligibility(a).ok ? 1 : 0;
        const bOk = checkSacrificeEligibility(b).ok ? 1 : 0;
        if (aOk !== bOk) return bOk - aOk;
        return getIvSum(b.ivs) - getIvSum(a.ivs);
      });
  }, [creatures, baseCreature, pickingForSlot, slot1Uid, slot2Uid, selectedStats]);

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="modal-frame w-full max-w-[980px] max-h-[90vh] rounded-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Migración de IV"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/92 to-[#130c2e]/80" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-slate-950/90 border-2 border-cyan-400 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-[0_0_16px_rgba(34,211,238,0.45)]">
              <img
                src={assets.dockIconUrls.sub_fusion}
                alt="Migración de IV"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-base text-white leading-tight flex items-center gap-2">
                <span>{tr(lang, 'FUSIÓN DE IVs GENÉTICOS')}</span>
                <span className="text-[10px] font-mono-num font-bold text-cyan-300 border border-cyan-400/50 bg-cyan-950/70 px-2 py-0.5 rounded">
                  MÁX. 2 IVs POR POKÉMON
                </span>
              </h2>
              <p className="text-[11px] text-slate-300">
                Sacrifica 2 Pokémon de la misma rareza (aunque tengan menor % IV total) para potenciar hasta 2 IVs del base que superen (límite 31/31).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative z-10 w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#061529] space-y-4">
          {creatures.length === 0 ? (
            <div className="p-8 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-slate-400 text-xs">
              No tienes Pokémon disponibles todavía.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Column: Base Selection + 2 Sacrifice Slots */}
              <div className="lg:col-span-7 space-y-3.5">
                {/* Base Creature Selector */}
                <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-cyan-300 tracking-wide uppercase flex items-center gap-1.5">
                      <Dna className="w-4 h-4" />
                      1. Pokémon Base a Mejorar
                    </span>
                    <select
                      value={baseCreature?.uid ?? ''}
                      onChange={(e) => handleSelectBase(e.target.value)}
                      className="max-w-[260px] px-2.5 py-1 rounded-lg bg-slate-950 border border-cyan-500/45 text-xs font-bold text-white focus:outline-none cursor-pointer"
                    >
                      {creatures.map((c) => (
                        <option key={c.uid} value={c.uid}>
                          {c.nickname} · Nv.{c.level} · {RARITY_CONFIG[c.rarity].label} · IV {c.geneticsPct}%
                        </option>
                      ))}
                    </select>
                  </div>

                  {baseCreature && baseSp && baseRarity && (
                    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950/70 border border-cyan-500/25">
                      <div className="w-16 h-16 rounded-xl bg-slate-900 border border-cyan-400/40 flex items-center justify-center shrink-0">
                        <img
                          src={getPokemonAnimUrl(baseCreature.speciesSlug, baseCreature.isShiny)}
                          alt={baseCreature.nickname}
                          className="w-14 h-14 object-contain pixelated"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-extrabold text-sm text-white">
                            {baseCreature.nickname}
                          </span>
                          <span className={`text-[11px] font-extrabold ${baseRarity.textClass}`}>
                            {baseRarity.label}
                          </span>
                          {baseCreature.isShiny && (
                            <span className="text-[10px] font-bold text-amber-300">★ Shiny</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5 flex flex-wrap items-center gap-2">
                          <span>Nv.{baseCreature.level}</span>
                          <span>·</span>
                          <span className="font-mono-num text-cyan-300 font-bold">
                            Genética: {baseCreature.geneticsPct}% ({getIvSum(baseCreature.ivs)}/186)
                          </span>
                          <span>·</span>
                          <span className="font-mono-num text-violet-300 font-bold">
                            IVs Fusionados: {usedLifetimeStats.length}/2
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {baseSp.elements.map((el) => (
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
                  )}
                </div>

                {/* 2 Sacrifice Slots */}
                <div className="p-3.5 rounded-xl bg-[#0a2140] border border-violet-400/40 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-violet-300 tracking-wide uppercase">
                      2. Dos Pokémon de Sacrificio (Misma Rareza)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Aportan sus IVs superiores al base
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {([
                      { num: 1 as const, unit: sac1, clear: () => setSlot1Uid(null) },
                      { num: 2 as const, unit: sac2, clear: () => setSlot2Uid(null) },
                    ]).map(({ num, unit, clear }) => {
                      const elig = unit ? checkSacrificeEligibility(unit) : null;
                      return (
                        <div
                          key={num}
                          className={`p-3 rounded-xl border transition-all min-h-[116px] flex flex-col justify-between ${
                            unit
                              ? elig?.ok
                                ? 'bg-slate-950/85 border-emerald-400/65'
                                : 'bg-rose-950/35 border-rose-400/65'
                              : pickingForSlot === num
                                ? 'bg-sky-950/60 border-cyan-300'
                                : 'bg-slate-950/65 border-dashed border-slate-600'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-extrabold uppercase">
                            <span className="text-cyan-300">Sacrificio {num}</span>
                            {unit && (
                              <button
                                type="button"
                                onClick={clear}
                                className="text-rose-300 hover:text-rose-200 flex items-center gap-0.5 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Quitar</span>
                              </button>
                            )}
                          </div>

                          {unit ? (
                            <div className="flex items-center gap-2.5 mt-1.5">
                              <img
                                src={getPokemonAnimUrl(unit.speciesSlug, unit.isShiny)}
                                alt={unit.nickname}
                                className="w-12 h-12 object-contain pixelated shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-xs text-white truncate">
                                  {unit.nickname}
                                </div>
                                <div className="font-mono-num text-[10px] text-cyan-200">
                                  Nv.{unit.level} · IV {unit.geneticsPct}% ({getIvSum(unit.ivs)})
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {selectedStats.map((sk) => {
                                    const diff = unit.ivs[sk] - (baseCreature?.ivs[sk] ?? 0);
                                    const meta = IV_STAT_META.find((m) => m.key === sk);
                                    return (
                                      <span
                                        key={sk}
                                        className={`font-mono-num text-[9.5px] font-bold px-1 rounded ${
                                          diff > 0
                                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                                            : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                                        }`}
                                      >
                                        {meta?.short} {unit.ivs[sk]} ({diff >= 0 ? `+${diff}` : diff})
                                      </span>
                                    );
                                  })}
                                </div>
                                {elig && !elig.ok && (
                                  <div className="text-[10px] text-rose-300 font-bold mt-1">
                                    {elig.reason}
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setPickingForSlot((cur) => (cur === num ? null : num))
                              }
                              className="my-auto py-3 rounded-lg border border-cyan-500/35 bg-slate-900/70 hover:bg-slate-800 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Seleccionar Pokémon</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Candidate Picker Drawer */}
                  {pickingForSlot && baseCreature && (
                    <div className="p-2.5 rounded-xl bg-slate-950/90 border border-cyan-400/60 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-cyan-200">
                        <span>
                          Elegir para Slot {pickingForSlot} · Requiere rareza{' '}
                          <strong className={baseRarity?.textClass}>{baseRarity?.label}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setPickingForSlot(null)}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cerrar
                        </button>
                      </div>
                      <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                        {pickerCandidates.length === 0 ? (
                          <div className="col-span-full py-4 text-center text-[11px] text-slate-400">
                            No tienes otros Pokémon en tu equipo o caja.
                          </div>
                        ) : (
                          pickerCandidates.map((cand) => {
                            const elig = checkSacrificeEligibility(cand);
                            const boostableStats = IV_STAT_META.filter(
                              (m) =>
                                baseCreature.ivs[m.key] < 31 &&
                                cand.ivs[m.key] > baseCreature.ivs[m.key]
                            );
                            return (
                              <button
                                key={cand.uid}
                                type="button"
                                disabled={!elig.ok}
                                onClick={() => {
                                  if (pickingForSlot === 1) setSlot1Uid(cand.uid);
                                  else setSlot2Uid(cand.uid);
                                  setPickingForSlot(null);
                                }}
                                className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-colors ${
                                  elig.ok
                                    ? 'bg-[#0a2140] border-cyan-500/40 hover:border-emerald-400 cursor-pointer'
                                    : 'bg-slate-900/60 border-slate-800 opacity-55 cursor-not-allowed'
                                }`}
                              >
                                <img
                                  src={getPokemonAnimUrl(cand.speciesSlug, cand.isShiny)}
                                  alt={cand.nickname}
                                  className="w-9 h-9 object-contain pixelated shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1 text-[11px]">
                                    <span className="font-bold text-white truncate">
                                      {cand.nickname}
                                    </span>
                                    <span className={`font-bold ${RARITY_CONFIG[cand.rarity].textClass}`}>
                                      {RARITY_CONFIG[cand.rarity].label}
                                    </span>
                                  </div>
                                  <div className="font-mono-num text-[10px] text-cyan-300">
                                    Nv.{cand.level} · IV {cand.geneticsPct}% ({getIvSum(cand.ivs)})
                                  </div>
                                  {elig.ok && boostableStats.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-0.5">
                                      {boostableStats.slice(0, 4).map((m) => (
                                        <span
                                          key={m.key}
                                          className="font-mono-num text-[9px] font-bold px-1 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-500/40"
                                        >
                                          {m.short} +{cand.ivs[m.key] - baseCreature.ivs[m.key]}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  {elig.ok && boostableStats.length === 0 && (
                                    <div className="text-[9.5px] text-slate-400 truncate">
                                      Sin stats mayores (usable para completar slot)
                                    </div>
                                  )}
                                  {!elig.ok && (
                                    <div className="text-[9.5px] text-rose-300 truncate">
                                      {elig.reason}
                                    </div>
                                  )}
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Choose up to 2 IVs + Live Fusion Preview */}
              <div className="lg:col-span-5 space-y-3.5">
                <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-amber-300 uppercase">
                      3. Escoge los IVs a Subir (Máx. 2)
                    </span>
                    <span className="font-mono-num text-[10px] font-bold text-violet-200">
                      Usados: {new Set([...usedLifetimeStats, ...selectedStats]).size}/2
                    </span>
                  </div>

                  {usedLifetimeStats.length >= 2 && (
                    <div className="p-2 rounded-lg bg-amber-950/50 border border-amber-400/50 text-[10.5px] text-amber-200 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>
                        Este Pokémon ya seleccionó sus 2 stats máximos de fusión ({usedLifetimeStats.map((k) => IV_STAT_META.find((m) => m.key === k)?.short).join(' y ')}). Solo puede seguir subiendo esos mismos hasta 31/31.
                      </span>
                    </div>
                  )}

                  {baseCreature && (
                    <div className="space-y-1.5">
                      {IV_STAT_META.map((row) => {
                        const baseVal = baseCreature.ivs[row.key];
                        const isSelected = selectedStats.includes(row.key);
                        const isPreviouslyFused = usedLifetimeStats.includes(row.key);
                        const uniqueAfterPick = new Set([
                          ...usedLifetimeStats,
                          ...selectedStats,
                          row.key,
                        ]).size;
                        const lockedOut =
                          !isSelected &&
                          (baseVal >= 31 || uniqueAfterPick > 2 || selectedStats.length >= 2);
                        const delta =
                          isSelected && previewResult ? previewResult.deltas[row.key] ?? 0 : 0;
                        const nextVal = Math.min(31, baseVal + delta);

                        return (
                          <button
                            key={row.key}
                            type="button"
                            disabled={lockedOut && !isSelected}
                            onClick={() => toggleStat(row.key)}
                            className={`w-full p-2 rounded-lg border text-left flex items-center gap-2 transition-all ${
                              isSelected
                                ? 'bg-cyan-950/75 border-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.22)] cursor-pointer'
                                : lockedOut
                                  ? 'bg-slate-950/55 border-slate-800 opacity-45 cursor-not-allowed'
                                  : 'bg-slate-950/80 border-slate-700 hover:border-cyan-400 cursor-pointer'
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                isSelected
                                  ? 'bg-cyan-400 border-cyan-200 text-slate-950'
                                  : 'bg-slate-900 border-slate-600'
                              }`}
                            >
                              {isSelected ? (
                                <Check className="w-3 h-3 font-bold" />
                              ) : isPreviouslyFused ? (
                                <Sparkles className="w-2.5 h-2.5 text-violet-300" />
                              ) : lockedOut ? (
                                <Lock className="w-2.5 h-2.5 text-slate-500" />
                              ) : null}
                            </div>

                            <div className="w-16 text-[11px] font-bold text-slate-200 shrink-0">
                              {row.short}
                            </div>

                            <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden relative">
                              <div
                                className="h-full bg-cyan-500"
                                style={{ width: `${(baseVal / 31) * 100}%` }}
                              />
                              {delta > 0 && (
                                <div
                                  className="absolute inset-y-0 bg-emerald-400"
                                  style={{
                                    left: `${(baseVal / 31) * 100}%`,
                                    width: `${(delta / 31) * 100}%`,
                                  }}
                                />
                              )}
                            </div>

                            <div className="font-mono-num text-[11px] font-bold text-right w-20 shrink-0">
                              <span className="text-white">{baseVal}</span>
                              {delta > 0 ? (
                                <span className="text-emerald-300">
                                  {' '}
                                  → {nextVal} (+{delta})
                                </span>
                              ) : (
                                <span className="text-slate-500">/31</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Summary & Action */}
                  <div className="pt-2 border-t border-cyan-500/20 space-y-2.5">
                    {previewResult && baseCreature && (
                      <div className="p-2.5 rounded-lg bg-slate-950/80 border border-emerald-500/35 flex items-center justify-between text-xs">
                        <span className="text-slate-300 font-semibold">Genética Final:</span>
                        <span className="font-mono-num font-extrabold text-emerald-300 flex items-center gap-1.5">
                          <span>{baseCreature.geneticsPct}%</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                          <span>
                            {previewResult.nextPct}% ({previewResult.nextSum}/186)
                          </span>
                        </span>
                      </div>
                    )}

                    {fusionSuccessFlash && (
                      <div className="p-2 rounded-lg bg-emerald-950/75 border border-emerald-400 text-emerald-200 text-xs font-bold text-center">
                        ¡Fusión Genética completada con éxito!
                      </div>
                    )}

                    <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-[10.5px] text-slate-300 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      <span>
                        Los 2 Pokémon de sacrificio suman sus excedentes sobre el IV elegido (tope 31/31) y desaparecen permanentemente tras la fusión.
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={!canExecuteFusion}
                      onClick={handleConfirmFusion}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-400 to-violet-500 hover:brightness-110 disabled:opacity-40 disabled:grayscale text-slate-950 font-display font-extrabold text-xs uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                    >
                      <Dna className="w-4 h-4" />
                      <span>Fusionar IVs ahora</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
