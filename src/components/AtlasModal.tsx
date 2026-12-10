import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Filter,
  Lock,
  Map as MapIcon,
  Package,
  Search,
  Sparkles,
  Store,
  Swords,
  Unlock,
  X,
} from 'lucide-react';
import {
  ElementType,
  HuntZoneDef,
  LanguageCode,
  PokemonSpeciesDef,
  RegionId,
} from '../data/gameTypes';
import { formatDurationCompact, tr } from '../data/i18n';
import { resolveFrontBiomeBanner } from '../data/biomeBanners';
import {
  ASSET_URLS,
  ELEMENT_COLORS,
  getPokemonAnimUrl,
  HUNT_ZONES,
  POKEMON_BY_SLUG,
  POKEMON_LIST,
} from '../data/worldData';
import { LoadedGameAssets } from '../engine/spriteLoader';

interface AtlasModalProps {
  assets: LoadedGameAssets;
  currentZoneId: string;
  playerLevel: number;
  discoveredSpecies: Set<string>;
  masterKeys: number;
  defeatedLegendaryUntil?: Record<string, number>;
  lang?: LanguageCode;
  onSelectZone: (zoneId: string, targetSlug?: string) => void;
  onOpenShop: () => void;
  onClose: () => void;
}

const REGIONS: ('Kanto' | 'Johto' | 'Hoenn' | 'Legendarios' | 'Todas')[] = [
  'Kanto',
  'Johto',
  'Hoenn',
  'Legendarios',
  'Todas',
];

const ALL_TYPES: ('TODOS' | ElementType)[] = [
  'TODOS',
  'PLANTA',
  'FUEGO',
  'AGUA',
  'ELÉCTRICO',
  'VOLADOR',
  'BICHO',
  'VENENO',
  'TIERRA',
  'ROCA',
  'PSÍQUICO',
  'HIELO',
  'DRAGÓN',
  'FANTASMA',
  'SINIESTRO',
  'ACERO',
  'LUCHA',
  'HADA',
  'NORMAL',
];

const PAGE_SIZE = 50;

function resolveAtlasDropIcon(assets: LoadedGameAssets, dropId: string): string {
  if (dropId === 'poke_ball') return assets.itemUrls.poke;
  if (dropId === 'great_ball') return assets.itemUrls.great;
  if (dropId === 'ultra_ball') return assets.itemUrls.ultra;
  if (dropId === 'premier_ball') return assets.itemUrls.premier;
  if (dropId === 'pocion') return assets.itemUrls.potion;
  if (dropId.startsWith('esencia_')) {
    const key = dropId.replace('esencia_', '').toUpperCase() as ElementType;
    return assets.essenceUrls?.[key] ?? assets.skillIconUrls[key] ?? assets.itemUrls.potion;
  }
  if (dropId.startsWith('piedra_')) {
    const raw = dropId.replace('piedra_', '').toLowerCase();
    if (raw.includes('fuego')) return assets.stoneUrls.stone_fire;
    if (raw.includes('agua')) return assets.stoneUrls.stone_water;
    if (raw.includes('planta') || raw.includes('bicho')) return assets.stoneUrls.stone_leaf;
    if (raw.includes('eléctr') || raw.includes('electr')) return assets.stoneUrls.stone_thunder;
    if (raw.includes('hielo')) return assets.stoneUrls.stone_ice;
    if (raw.includes('psíq') || raw.includes('psiq') || raw.includes('hada')) return assets.stoneUrls.stone_moon;
    if (raw.includes('siniest') || raw.includes('fantasm') || raw.includes('venen')) return assets.stoneUrls.stone_dusk;
    if (raw.includes('acero') || raw.includes('roca') || raw.includes('tierra')) return assets.stoneUrls.stone_metal;
    return assets.stoneUrls.stone_sun;
  }
  return assets.itemUrls.poke;
}

export const AtlasModal: React.FC<AtlasModalProps> = ({
  assets,
  currentZoneId,
  playerLevel,
  discoveredSpecies,
  masterKeys,
  defeatedLegendaryUntil,
  lang = 'es',
  onSelectZone,
  onOpenShop,
  onClose,
}) => {
  const [regionFilter, setRegionFilter] = useState<'Todas' | RegionId>('Kanto');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [elementFilter, setElementFilter] = useState<'TODOS' | ElementType>('TODOS');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showWorldMap, setShowWorldMap] = useState(false);
  const [dropPreviewKey, setDropPreviewKey] = useState<string | null>(null);
  const [lockAlert, setLockAlert] = useState<'key' | 'level' | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const hasAnyLegendaryCooldown = useMemo(
    () =>
      Object.values(defeatedLegendaryUntil ?? {}).some(
        (ts) => typeof ts === 'number' && ts > Date.now()
      ),
    [defeatedLegendaryUntil]
  );

  useEffect(() => {
    if (!hasAnyLegendaryCooldown) return;
    const t = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(t);
  }, [hasAnyLegendaryCooldown]);

  const hasMasterKey = masterKeys > 0;

  const sortedZones = useMemo(
    () =>
      [...HUNT_ZONES]
        .filter((z) => z.id !== 'world_boss_arena')
        .sort((a, b) => a.order - b.order),
    []
  );

  const regionZones = useMemo(() => {
    return sortedZones.filter((z) => {
      if (z.isSafeHub) return false;
      if (regionFilter === 'Todas') return true;
      return z.region === regionFilter;
    });
  }, [sortedZones, regionFilter]);

  const huntEntries = useMemo(() => {
    const entries: {
      key: string;
      zone: HuntZoneDef;
      pokemon: PokemonSpeciesDef;
      displayLevel: number;
    }[] = [];

    for (const z of sortedZones) {
      if (z.isSafeHub) continue;
      const roster =
        z.curatedSlugs && z.curatedSlugs.length > 0
          ? z.curatedSlugs.map((slug) => POKEMON_BY_SLUG[slug]).filter(Boolean)
          : POKEMON_LIST.filter((p) => p.huntZoneId === z.id);

      roster.forEach((p, idx) => {
        const span = Math.max(1, z.maxLevel - z.minLevel);
        const stepLv =
          roster.length > 1
            ? Math.round(z.minLevel + (idx / (roster.length - 1)) * span)
            : z.minLevel;
        entries.push({
          key: `${z.id}-${p.slug}`,
          zone: z,
          pokemon: p,
          displayLevel: Math.max(z.minLevel, Math.min(z.maxLevel, stepLv)),
        });
      });
    }

    // Strict progression order: Zone order -> Stage/Level (low to high) -> Dex ID
    entries.sort(
      (a, b) =>
        a.zone.order - b.zone.order ||
        a.displayLevel - b.displayLevel ||
        a.pokemon.id - b.pokemon.id
    );
    return entries;
  }, [sortedZones]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return huntEntries.filter((entry) => {
      if (regionFilter !== 'Todas' && entry.zone.region !== regionFilter) {
        return false;
      }
      if (zoneFilter !== 'ALL' && entry.zone.id !== zoneFilter) {
        return false;
      }
      if (elementFilter !== 'TODOS' && !entry.pokemon.elements.includes(elementFilter)) {
        return false;
      }
      if (q) {
        const matchesName = entry.pokemon.name.toLowerCase().includes(q);
        const matchesDex = entry.pokemon.dexNum.toLowerCase().includes(q);
        const matchesZone = entry.zone.name.toLowerCase().includes(q);
        const matchesDrop = entry.pokemon.drops.some((d) => d.name.toLowerCase().includes(q));
        if (!matchesName && !matchesDex && !matchesZone && !matchesDrop) return false;
      }
      return true;
    });
  }, [huntEntries, regionFilter, zoneFilter, elementFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleEntries = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEntries.slice(start, start + PAGE_SIZE);
  }, [filteredEntries, safePage]);

  const handleTryTravel = (zone: HuntZoneDef, slug?: string) => {
    if (zone.requiredPlayerLevel && playerLevel < zone.requiredPlayerLevel) {
      setLockAlert('level');
      return;
    }
    if (zone.requiresMasterKey && !hasMasterKey) {
      setLockAlert('key');
      return;
    }
    onSelectZone(zone.id, slug);
    onClose();
  };

  const biomeGradient = (biome: HuntZoneDef['biome']) => {
    switch (biome) {
      case 'village':
        return 'from-sky-400 via-emerald-700 to-emerald-950';
      case 'meadow':
        return 'from-sky-500 via-lime-700 to-emerald-950';
      case 'autumn':
        return 'from-amber-700 via-orange-900 to-stone-950';
      case 'water':
        return 'from-cyan-500 via-teal-700 to-slate-900';
      case 'volcanic':
        return 'from-orange-600 via-red-900 to-stone-950';
      case 'ice':
        return 'from-sky-300 via-cyan-800 to-slate-950';
      case 'arctic':
        return 'from-slate-400 via-cyan-900 to-slate-950';
      case 'electric':
        return 'from-yellow-500 via-amber-700 to-emerald-950';
      case 'psychic':
        return 'from-fuchsia-600 via-purple-900 to-indigo-950';
      case 'ghost':
        return 'from-indigo-700 via-slate-900 to-zinc-950';
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="modal-frame w-full max-w-[1180px] max-h-[89vh] rounded-2xl overflow-hidden flex flex-col">
        <div className="relative h-18 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Atlas Pokémon"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/85 to-transparent" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-cyan-950/90 border-2 border-cyan-400 flex items-center justify-center p-1 overflow-hidden shrink-0">
              <img
                src={assets.dockIconUrls.hunt}
                alt="Atlas de Caza"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-lg tracking-wide text-white leading-tight">
                {tr(lang, '¿A DÓNDE VAMOS? · ATLAS DE CAZA')}
              </h2>
              <p className="text-xs text-slate-300">
                Kanto (Nv. 1–116) · Johto (Nv. 120+) · Hoenn (Nv. 180+) · 21 Santuarios Legendarios
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2.5">
            <div
              className={`font-mono-num px-3 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5 ${
                playerLevel >= 180
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                  : playerLevel >= 120
                    ? 'bg-sky-950/90 border-sky-400 text-sky-200'
                    : 'bg-slate-950/90 border-cyan-500/50 text-cyan-200'
              }`}
              title="Alcanza Entrenador Nv. 120 para Johto y Nv. 180 para Hoenn (Gen 3)"
            >
              <span>
                {playerLevel >= 180
                  ? `Entrenador Nv. ${playerLevel} · Hoenn Abierto`
                  : playerLevel >= 120
                    ? `Entrenador Nv. ${playerLevel}/180 (Hoenn)`
                    : `Entrenador Nv. ${playerLevel}/120 (Johto)`}
              </span>
            </div>
            <div
              className={`font-mono-num px-3 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5 ${
                hasMasterKey
                  ? 'bg-amber-950/90 border-amber-400 text-amber-200'
                  : 'bg-slate-950/90 border-slate-600 text-slate-300'
              }`}
              title="Requisito para la sección de Pokémon Legendarios"
            >
              <img
                src={assets.masterKeyUrl}
                alt="Llave Maestra"
                className="w-4 h-4 object-contain shrink-0"
              />
              <span>Llave Maestra: {masterKeys}</span>
            </div>
            <span className="font-mono-num px-3 py-1 rounded-lg bg-slate-950/90 border border-cyan-500/50 text-xs font-bold text-slate-100">
              {discoveredSpecies.size} / {POKEMON_LIST.length} Pokédex
            </span>
            <button
              onClick={() => setShowWorldMap((v) => !v)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                showWorldMap
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                  : 'bg-slate-950/90 border-cyan-400/70 text-cyan-200 hover:bg-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>{showWorldMap ? 'VER POKÉMON' : 'MAPA DE ZONAS'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer"
              title="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Region Tabs + Pagination */}
        <div className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 shrink-0 bg-[#061325]">
          <div className="flex items-center gap-2 flex-wrap">
            {REGIONS.map((reg) => {
              const active = regionFilter === reg;
              const isLeg = reg === 'Legendarios';
              const isJohto = reg === 'Johto';
              const isHoenn = reg === 'Hoenn';
              const johtoLocked = isJohto && playerLevel < 120;
              const hoennLocked = isHoenn && playerLevel < 180;
              return (
                <button
                  key={reg}
                  onClick={() => {
                    setRegionFilter(reg);
                    setZoneFilter('ALL');
                    setPage(1);
                    setLockAlert(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
                    active
                      ? isLeg
                        ? 'bg-amber-600/85 border-amber-300 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                        : 'bg-sky-700/85 border-cyan-300 text-white shadow-[0_0_12px_rgba(34,211,238,0.28)]'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-cyan-500/60'
                  }`}
                >
                  {(johtoLocked || hoennLocked) && <Lock className="w-3.5 h-3.5 text-amber-300" />}
                  {isLeg &&
                    (hasMasterKey && playerLevel >= 120 ? (
                      <Crown className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-amber-300" />
                    ))}
                  <span>
                    {reg === 'Kanto'
                      ? 'Región Kanto (Nv. 1–116)'
                      : reg === 'Johto'
                        ? `Región Johto (Nv. 120+ · ${playerLevel >= 120 ? 'Abierto' : 'Req. Nv.120'})`
                        : reg === 'Hoenn'
                          ? `Región Hoenn (Nv. 180+ · ${playerLevel >= 180 ? 'Abierto' : 'Req. Nv.180'})`
                          : reg === 'Legendarios'
                            ? 'Legendarios (Nv. 220–340)'
                            : 'Todas las Regiones'}
                  </span>
                </button>
              );
            })}
          </div>

          {!showWorldMap && (
            <div className="flex items-center gap-2 text-xs text-slate-300 shrink-0">
              <span className="font-mono-num">
                {filteredEntries.length} Pokémon · Pág. {safePage}/{totalPages}
              </span>
              <button
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1 rounded bg-slate-900 border border-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Ordered Zone Filter Strip + Type & Search Bar */}
        <div className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800/80 shrink-0 bg-[#07162b]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => {
                setZoneFilter('ALL');
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-md border text-[11px] font-bold cursor-pointer ${
                zoneFilter === 'ALL'
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-500/60'
              }`}
            >
              Todas las zonas
            </button>
            {regionZones.map((rz) => {
              const needsLv = Boolean(rz.requiredPlayerLevel && playerLevel < rz.requiredPlayerLevel);
              const needsKey = Boolean(rz.requiresMasterKey && !hasMasterKey);
              return (
                <button
                  key={rz.id}
                  onClick={() => {
                    setZoneFilter(rz.id);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-bold cursor-pointer flex items-center gap-1 ${
                    zoneFilter === rz.id
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-500/60'
                  }`}
                >
                  {(needsLv || needsKey) && <Lock className="w-3 h-3 text-amber-300" />}
                  <span>{rz.tierLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end min-w-[260px]">
            <div className="relative flex items-center">
              <Filter className="w-3.5 h-3.5 text-cyan-300 absolute left-2.5 pointer-events-none" />
              <select
                value={elementFilter}
                onChange={(e) => {
                  setElementFilter(e.target.value as 'TODOS' | ElementType);
                  setPage(1);
                }}
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/40 text-xs font-semibold text-slate-100 focus:outline-none cursor-pointer"
              >
                {ALL_TYPES.map((tp) => (
                  <option key={tp} value={tp}>
                    {tp === 'TODOS' ? 'TIPO · Todos' : tp}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex-1 max-w-[240px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar Pokémon o #..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/90 border border-slate-700 focus:border-cyan-400 text-xs text-white placeholder-slate-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Johto Level-120 Unlock Banner */}
        {(regionFilter === 'Johto' || (lockAlert === 'level' && playerLevel < 120)) && (
          <div
            className={`px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
              playerLevel >= 120
                ? 'bg-emerald-950/50 border-emerald-500/40'
                : 'bg-indigo-950/65 border-cyan-400/50'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs">
              {playerLevel >= 120 ? (
                <Unlock className="w-4 h-4 text-emerald-300 shrink-0" />
              ) : (
                <Lock className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <div>
                <span className="font-bold text-white">
                  {playerLevel >= 120
                    ? 'Región Johto (Gen 2) desbloqueada — Entrenador Nv. 120+ alcanzado.'
                    : `Bloqueado hasta Entrenador Nv. 120 (Progreso actual: Nv. ${playerLevel}/120).`}
                </span>
                <span className="text-slate-300 ml-2">
                  {playerLevel >= 120
                    ? 'Caza Pokémon de 2ª Generación agrupados por etapa y clase desde Nv. 120 hasta Nv. 220.'
                    : 'Sube de nivel derrotando Pokémon de Kanto (Nv. 1–116) para cruzar hacia Johto Nv. 120+.'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-32 h-2 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(100, Math.round((playerLevel / 120) * 100))}%` }}
                />
              </div>
              <span className="font-mono-num text-[11px] font-bold text-cyan-200">
                {Math.min(100, Math.round((playerLevel / 120) * 100))}%
              </span>
            </div>
          </div>
        )}

        {/* Hoenn Level-180 Unlock Banner */}
        {(regionFilter === 'Hoenn' || (lockAlert === 'level' && playerLevel >= 120 && playerLevel < 180)) && (
          <div
            className={`px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
              playerLevel >= 180
                ? 'bg-emerald-950/50 border-emerald-500/40'
                : 'bg-sky-950/65 border-cyan-400/50'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs">
              {playerLevel >= 180 ? (
                <Unlock className="w-4 h-4 text-emerald-300 shrink-0" />
              ) : (
                <Lock className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <div>
                <span className="font-bold text-white">
                  {playerLevel >= 180
                    ? 'Región Hoenn (Gen 3) desbloqueada — Entrenador Nv. 180+ alcanzado.'
                    : `Hoenn bloqueado hasta Entrenador Nv. 180 (Progreso actual: Nv. ${playerLevel}/180).`}
                </span>
                <span className="text-slate-300 ml-2">
                  {playerLevel >= 180
                    ? 'Caza las 125 especies de 3ª Generación en rutas H1–H19 (Nv. 220–320) y sus 10 Legendarios en Santuarios.'
                    : 'Entrena en Johto (Nv. 120–220) para alcanzar Nv. 180 y abrir las rutas de Hoenn.'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-32 h-2 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(100, Math.round((playerLevel / 180) * 100))}%` }}
                />
              </div>
              <span className="font-mono-num text-[11px] font-bold text-sky-200">
                {Math.min(100, Math.round((playerLevel / 180) * 100))}%
              </span>
            </div>
          </div>
        )}

        {/* Master Key Banner when viewing Legendarios or triggering a locked Legendary */}
        {(regionFilter === 'Legendarios' || lockAlert === 'key') && (
          <div
            className={`px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
              hasMasterKey && playerLevel >= 120
                ? 'bg-emerald-950/50 border-emerald-500/40'
                : 'bg-amber-950/60 border-amber-400/60'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs">
              {hasMasterKey && playerLevel >= 120 ? (
                <Unlock className="w-4 h-4 text-emerald-300 shrink-0" />
              ) : (
                <img
                  src={assets.masterKeyUrl}
                  alt="Llave Maestra"
                  className="w-6 h-6 object-contain shrink-0"
                />
              )}
              <div>
                <span className="font-bold text-white">
                  {hasMasterKey && playerLevel >= 120
                    ? 'Acceso Legendario verificado — 21 Santuarios Legendarios (Kanto/Johto Nv.120+ · Hoenn Nv.180+).'
                    : 'Requisito: Entrenador Nv. 120 (Nv. 180 Hoenn) + 1 Llave Maestra para los Santuarios Legendarios.'}
                </span>
                <span className="text-slate-300 ml-2">
                  {hasMasterKey
                    ? 'Cada Legendario tiene su santuario propio con poder x2 y respawn cada 24h tras derrotarlo o capturarlo.'
                    : 'Adquiere la Llave Maestra en la Tienda Pokémon de Villa Brisa.'}
                </span>
              </div>
            </div>
            {!hasMasterKey && (
              <button
                onClick={() => {
                  onClose();
                  onOpenShop();
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Comprar Llave Maestra</span>
              </button>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 bg-[#051020]">
          {showWorldMap ? (
            <div className="relative w-full min-h-[460px] rounded-xl border border-cyan-500/40 overflow-hidden bg-slate-950 p-6 flex flex-col justify-between gap-4">
              <img
                src={ASSET_URLS.atlasBannerMeadow}
                alt="Mapa Mundial"
                className="absolute inset-0 w-full h-full object-cover opacity-30"
              />
              <div className="relative z-10 flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-display font-bold text-base text-cyan-200">
                  Ruta de Progresión Ordenada · Kanto, Johto, Hoenn y Santuario Legendario
                </h3>
                <span className="text-xs text-slate-300">
                  Ordenado por dificultad de menor a mayor nivel
                </span>
              </div>

              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 my-auto">
                {sortedZones.map((z) => {
                  const isCur = z.id === currentZoneId;
                  const needsLv = Boolean(z.requiredPlayerLevel && playerLevel < z.requiredPlayerLevel);
                  const needsKey = Boolean(z.requiresMasterKey && !hasMasterKey);
                  const isLocked = needsLv || needsKey;
                  const legSlug = z.legendarySlug;
                  const legCooldownMs = legSlug
                    ? Math.max(0, (defeatedLegendaryUntil?.[legSlug] ?? 0) - nowMs)
                    : 0;
                  const countInZone =
                    z.curatedSlugs?.length ??
                    POKEMON_LIST.filter((p) => p.huntZoneId === z.id).length;
                  return (
                    <button
                      key={z.id}
                      onClick={() => handleTryTravel(z)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-2 relative ${
                        isLocked
                          ? 'bg-slate-950/90 border-amber-500/50 hover:border-amber-300'
                          : isCur
                            ? 'bg-sky-900/85 border-cyan-300 ring-2 ring-cyan-400/50'
                            : 'bg-slate-900/90 border-slate-700 hover:border-cyan-400 hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold text-cyan-300 truncate">
                          {z.isSafeHub ? 'CIUDAD SEGURA' : `${z.order}. ${z.region.toUpperCase()}`}
                        </span>
                        {needsLv ? (
                          <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1 shrink-0">
                            <Lock className="w-3 h-3" />
                            NV.{z.requiredPlayerLevel}
                          </span>
                        ) : needsKey ? (
                          <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1 shrink-0">
                            <Lock className="w-3 h-3" />
                            LLAVE
                          </span>
                        ) : legCooldownMs > 0 ? (
                          <span className="text-[9px] font-bold text-rose-300 flex items-center gap-1 shrink-0 font-mono-num">
                            <Clock className="w-3 h-3" />
                            {formatDurationCompact(legCooldownMs)}
                          </span>
                        ) : isCur ? (
                          <span className="text-[10px] font-bold text-emerald-300">AQUÍ</span>
                        ) : null}
                      </div>
                      <div className="h-20 rounded-lg bg-slate-950/80 flex items-center justify-center border border-slate-800 relative overflow-hidden">
                        <img
                          src={resolveFrontBiomeBanner(z.biome)}
                          alt={`Paisaje ${z.name}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-slate-950/30"
                        />
                        <img
                          src={
                            z.isSafeHub
                              ? assets.propUrls.sanctuary
                              : getPokemonAnimUrl(z.featuredSlug)
                          }
                          alt={z.name}
                          className="relative z-10 h-16 w-16 object-contain pixelated drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
                        />
                        {z.stageLabel && (
                          <span className="relative z-10 absolute bottom-1 right-1.5 text-[9px] font-bold bg-slate-950/90 text-slate-200 px-1.5 py-0.5 rounded border border-slate-700">
                            {z.stageLabel}
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="font-display font-bold text-xs text-white truncate">
                          {z.name}
                        </div>
                        <div className="text-[11px] text-amber-300 font-mono-num">
                          {z.isSafeHub
                            ? 'Centro de Curación & Tienda'
                            : z.isLegendaryZone
                              ? legCooldownMs > 0
                                ? `Respawn en ${formatDurationCompact(legCooldownMs)}`
                                : `${z.tierLabel} · Santuario`
                              : `${z.tierLabel} · ${countInZone} Pokémon`}
                        </div>
                        {z.zoneTypes && (
                          <div className="text-[10px] text-cyan-200/80 font-semibold mt-0.5 truncate">
                            Tipos: {z.zoneTypes.join(' + ')}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="relative z-10 text-xs text-slate-400 flex items-center justify-between">
                <span>
                  Cada zona es un mapa aislado e independiente con 3 Pokémon por tipo y etapa.
                </span>
                <span className="text-cyan-300 font-semibold">Acceso único por el Atlas</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {visibleEntries.map((entry) => {
                const sp = entry.pokemon;
                const isCurrent = entry.zone.id === currentZoneId;
                const isDropOpen = dropPreviewKey === entry.key;
                const needsLv = Boolean(
                  entry.zone.requiredPlayerLevel && playerLevel < entry.zone.requiredPlayerLevel
                );
                const needsKey = Boolean(entry.zone.requiresMasterKey && !hasMasterKey);
                const isLocked = needsLv || needsKey;
                const legCooldownMs = sp.isLegendary
                  ? Math.max(0, (defeatedLegendaryUntil?.[sp.slug] ?? 0) - nowMs)
                  : 0;
                const elStyle = ELEMENT_COLORS[sp.elements[0]];

                return (
                  <div
                    key={entry.key}
                    className={`relative rounded-xl border bg-[#0b1f3a] overflow-hidden flex flex-col transition-all ${
                      isLocked
                        ? 'border-amber-500/50 hover:border-amber-300'
                        : isCurrent
                          ? 'border-emerald-400 shadow-[0_0_18px_rgba(16,185,129,0.25)]'
                          : 'border-slate-700 hover:border-cyan-400'
                    }`}
                  >
                    <div
                      className={`px-2.5 py-1 font-display font-extrabold text-[10px] tracking-widest text-center uppercase truncate ${
                        sp.isLegendary
                          ? 'bg-amber-300 text-slate-950'
                          : 'bg-slate-200 text-slate-900'
                      }`}
                    >
                      {entry.zone.name}
                    </div>

                    <div
                      onClick={() => handleTryTravel(entry.zone, sp.slug)}
                      className={`relative h-28 bg-gradient-to-b ${biomeGradient(entry.zone.biome)} flex items-center justify-center cursor-pointer group overflow-hidden`}
                    >
                      <img
                        src={resolveFrontBiomeBanner(entry.zone.biome, sp.elements[0])}
                        alt={`Zona ${entry.zone.name}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-transparent to-slate-950/70"
                      />
                      <img
                        src={getPokemonAnimUrl(sp.slug)}
                        alt={sp.name}
                        className="relative z-10 w-20 h-20 object-contain pixelated group-hover:scale-110 transition-transform drop-shadow-[0_6px_10px_rgba(0,0,0,0.85)]"
                      />

                      <span className="font-mono-num absolute top-1.5 left-2 z-10 text-[10px] font-bold bg-slate-950/80 text-cyan-200 px-1.5 py-0.5 rounded">
                        {entry.zone.stageLabel ?? entry.zone.region}
                      </span>

                      {isLocked ? (
                        <span className="absolute top-1.5 right-2 z-10 text-[10px] font-bold bg-amber-950/95 border border-amber-400 text-amber-200 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" />
                          <span>{needsLv ? `Nv.${entry.zone.requiredPlayerLevel}` : 'Llave'}</span>
                        </span>
                      ) : legCooldownMs > 0 ? (
                        <span className="font-mono-num absolute top-1.5 right-2 z-10 text-[9px] font-bold bg-rose-950/95 border border-rose-400 text-rose-200 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          <span>Respawn {formatDurationCompact(legCooldownMs)}</span>
                        </span>
                      ) : null}

                      <span className="font-mono-num absolute bottom-1.5 left-2 z-10 text-[10px] font-bold text-white drop-shadow">
                        {sp.dexNum}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDropPreviewKey(isDropOpen ? null : entry.key);
                        }}
                        className="absolute bottom-1.5 right-1.5 z-20 px-2 py-0.5 rounded-full bg-slate-950/90 border border-cyan-400/70 text-[10px] font-bold text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Package className="w-2.5 h-2.5" />
                        <span>Drop</span>
                      </button>
                    </div>

                    <div
                      onClick={() => handleTryTravel(entry.zone, sp.slug)}
                      className="p-2.5 flex items-center gap-2 cursor-pointer hover:bg-slate-800/40"
                    >
                      <span className="font-mono-num px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/50 text-[10px] font-bold text-cyan-200 shrink-0">
                        Nv.{entry.displayLevel}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-xs text-white truncate">
                          {sp.name}
                        </div>
                        <div className={`text-[10px] font-semibold truncate ${elStyle.text}`}>
                          {sp.elements.join(' · ')}
                        </div>
                      </div>
                      {isLocked ? (
                        <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      ) : (
                        <Swords className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      )}
                    </div>

                    {isDropOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-0 z-30 bg-[#07182f]/96 p-3 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-display font-bold text-xs text-cyan-300 flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5" />
                              Botín · {sp.name}
                            </span>
                            <button
                              onClick={() => setDropPreviewKey(null)}
                              className="text-slate-400 hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            {sp.drops.map((d) => (
                              <div
                                key={d.id}
                                className="flex items-center justify-between gap-2 text-[11px] bg-slate-950/80 border border-slate-800 rounded px-2 py-1"
                              >
                                <span className="flex items-center gap-1.5 min-w-0 text-slate-200">
                                  <img
                                    src={resolveAtlasDropIcon(assets, d.id)}
                                    alt={d.name}
                                    className="w-4 h-4 object-contain pixelated shrink-0"
                                  />
                                  <span className="truncate">{d.name}</span>
                                </span>
                                <span className="font-mono-num font-bold text-amber-300 shrink-0">
                                  {d.rate}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => handleTryTravel(entry.zone, sp.slug)}
                          className={`w-full py-1.5 rounded-lg font-bold text-xs cursor-pointer ${
                            isLocked
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                          }`}
                        >
                          {needsLv
                            ? `Requiere Entrenador Nv.${entry.zone.requiredPlayerLevel}`
                            : needsKey
                              ? 'Requiere Llave Maestra'
                              : `Viajar a Cazar ${sp.name}`}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
