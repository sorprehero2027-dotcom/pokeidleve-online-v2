import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  ASSET_URLS,
  BALL_CONFIG,
  ELEMENT_COLORS,
  POKEMON_LIST,
  RARITY_CONFIG,
} from '../data/worldData';
import {
  HELD_ITEM_ORDER,
  HELD_ITEMS_CATALOG,
  PROFESSION_MATERIALS_CATALOG,
  PROFESSION_MATERIAL_ORDER,
} from '../data/itemsCatalog';
import {
  TM_CATALOG,
  TM_RARITY_META,
  WORLD_BOSS_ROTATION_SLUGS_INFO,
} from './wikiHelpers';
import { LoadedGameAssets } from '../engine/spriteLoader';
import { PinkGemIcon } from './PinkGemIcon';

interface WikiModalProps {
  assets: LoadedGameAssets;
  onClose: () => void;
}

type WikiTab =
  | 'inicio'
  | 'combate'
  | 'captura'
  | 'ivs_fusion'
  | 'mts_items'
  | 'mundo_boss';

export const WikiModal: React.FC<WikiModalProps> = ({ assets, onClose }) => {
  const [tab, setTab] = useState<WikiTab>('inicio');

  const tabs: { id: WikiTab; label: string; iconUrl: string }[] = [
    { id: 'inicio', label: 'Primeros Pasos', iconUrl: assets.hudMenuIconUrls.wiki },
    { id: 'combate', label: 'Tipos y Movimientos', iconUrl: assets.dockIconUrls.sub_arena },
    { id: 'captura', label: 'Captura y Rarezas', iconUrl: assets.itemUrls.ultra },
    { id: 'ivs_fusion', label: 'IVs, Migración y Caramelos', iconUrl: assets.dockIconUrls.sub_fusion },
    { id: 'mts_items', label: 'MTs, Objetos y Profesiones', iconUrl: assets.tmIconUrls.tm05 ?? assets.dockIconUrls.bag },
    { id: 'mundo_boss', label: 'Atlas y Boss Mundial', iconUrl: assets.bossEventIconUrl },
  ];

  const hoennTms = TM_CATALOG.filter((t) => Boolean(t.hoennExclusive));
  const legendaryTms = TM_CATALOG.filter((t) => t.rarity === 'LEGENDARIO' && !t.hoennExclusive);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="modal-frame w-full max-w-[1040px] max-h-[88vh] rounded-2xl overflow-hidden flex flex-col">
        {/* Header with standardized banner artwork background matching game modal shells */}
        <div className="relative h-16 px-5 border-b border-cyan-500/40 flex items-center justify-between overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Wiki Oficial"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/90 to-transparent" />

          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-cyan-950/90 border-2 border-cyan-400 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-[0_0_16px_rgba(34,211,238,0.35)]">
              <img
                src={assets.hudMenuIconUrls.wiki}
                alt="Wiki Oficial"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base sm:text-lg text-white leading-tight truncate">
                WIKI OFICIAL · POKEIDLEVE (Beta Oficial V2.0)
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                Guía completa de mecánicas, tasas de captura, Migración de IV, MTs Legendarias, Profesiones y Boss Mundial
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="relative z-10 w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="Cerrar Wiki"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 py-2.5 bg-[#051122] border-b border-cyan-500/25 flex flex-wrap items-center gap-2 shrink-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                tab === t.id
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.35)]'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
              }`}
            >
              <img
                src={t.iconUrl}
                alt={t.label}
                className="w-4 h-4 object-contain shrink-0"
              />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#061529] space-y-4 text-xs text-slate-200">
          {tab === 'inicio' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.dockIconUrls.hunt} alt="Caza" className="w-8 h-8 object-contain" />
                  <h3 className="font-display font-extrabold text-sm text-cyan-300">
                    Cómo Jugar y Progresar
                  </h3>
                </div>
                <ul className="space-y-2 text-slate-300 leading-relaxed">
                  <li>
                    <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                      <img src={assets.dockIconUrls.sub_village} alt="Villa Brisa" className="w-4 h-4 object-contain inline" />
                      1. Villa Brisa (Ciudad Segura):
                    </span>{' '}
                    Aquí curas gratis con la Enfermera Joy, compras en la Tienda, accedes al Market, Misiones, Profesiones y Ligas.
                  </li>
                  <li>
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                      <img src={assets.hudMenuIconUrls.atlas} alt="Atlas" className="w-4 h-4 object-contain inline" />
                      2. Zonas de Caza y Atlas:
                    </span>{' '}
                    Abre el menú <span className="text-white font-bold">Caza</span> (o el mapa) para viajar entre Kanto (Nv. 1–116), Johto (requiere Nv. 120), Hoenn (requiere Nv. 180) y 21 Santuarios Legendarios (requiere{' '}
                    <span className="inline-flex items-center gap-1 align-middle text-amber-200 font-bold">
                      <img src={assets.masterKeyUrl} alt="Llave Maestra" className="w-3.5 h-3.5 object-contain inline" />
                      Llave Maestra
                    </span>
                    ).
                  </li>
                  <li>
                    <span className="inline-flex items-center gap-1 text-sky-300 font-bold">
                      <img src={assets.hudMenuIconUrls.hunt_target} alt="Combate" className="w-4 h-4 object-contain inline" />
                      3. Combate Automático (Idle) y Manual:
                    </span>{' '}
                    Tu Pokémon activo ataca cuerpo a cuerpo y lanza habilidades en la barra 1–4. Activa el <span className="text-white font-bold">Helper</span> para cazar, curar y capturar automáticamente (incluso en segundo plano).
                  </li>
                  <li>
                    <span className="text-pink-300 font-bold">4. Monedas del Juego:</span>{' '}
                    <span className="inline-flex items-center gap-1 align-middle text-amber-300 font-bold">
                      <img src={assets.goldCoinUrl} alt="Oro" className="w-3.5 h-3.5 object-contain inline" />
                      Oro
                    </span>{' '}
                    se obtiene derrotando Pokémon y en misiones; las{' '}
                    <span className="inline-flex items-center gap-1 align-middle text-pink-300 font-bold">
                      <PinkGemIcon className="w-3.5 h-3.5" />
                      Gemas Rosadas
                    </span>{' '}
                    en Pases, Arena y eventos especiales.
                  </li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#0a2140] border border-amber-400/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.dockIconUrls.sub_missions} alt="Misiones" className="w-8 h-8 object-contain" />
                  <h3 className="font-display font-extrabold text-sm text-amber-300">
                    Misiones, Medallas e Info. De Hunt
                  </h3>
                </div>
                <ul className="space-y-2 text-slate-300 leading-relaxed">
                  <li>
                    <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                      <img src={assets.dockIconUrls.sub_league} alt="Medallas" className="w-4 h-4 object-contain inline" />
                      Misiones Diarias y Ruta Guiada:
                    </span>{' '}
                    Sigue la cadena guiada en <span className="text-white font-bold">Competir → Misiones</span> para conseguir Oro,{' '}
                    <span className="inline-flex items-center gap-1 align-middle text-cyan-200 font-bold">
                      <img src={assets.itemUrls.super_potion} alt="Súper Poción" className="w-3.5 h-3.5 object-contain inline" />
                      Súper Pociones
                    </span>
                    ,{' '}
                    <span className="inline-flex items-center gap-1 align-middle text-rose-200 font-bold">
                      <img src={assets.itemUrls.poke} alt="Poké Ball" className="w-3.5 h-3.5 object-contain inline" />
                      Poké Balls
                    </span>{' '}
                    y{' '}
                    <span className="inline-flex items-center gap-1 align-middle text-amber-200 font-bold">
                      <img src={assets.masterKeyUrl} alt="Llave Maestra" className="w-3.5 h-3.5 object-contain inline" />
                      Llaves Maestras
                    </span>.
                  </li>
                  <li>
                    <span className="inline-flex items-center gap-1 text-cyan-300 font-bold">
                      <img src={assets.hudMenuIconUrls.hunt_target} alt="Info. De Hunt" className="w-4 h-4 object-contain inline" />
                      Info. De Hunt y Segundo Plano:
                    </span>{' '}
                    En la derecha ves cuánto Oro, EXP y Drops obtienes por sesión y por hora. Si cambias de pestaña o cierras con Auto-Hunt activo, acumulas recompensas automáticamente (hasta 4h).
                  </li>
                  <li>
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                      <img src={assets.seasonIconUrls.spring} alt="Estación" className="w-4 h-4 object-contain inline" />
                      <img src={assets.weatherIconUrls.sunny} alt="Clima" className="w-4 h-4 object-contain inline" />
                      Estaciones y Clima Dinámicos:
                    </span>{' '}
                    El reloj en el minimapa indica la estación y clima activos, otorgando bonificaciones elementales de daño, Shiny y Drop.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {tab === 'combate' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.dockIconUrls.sub_sheet} alt="Ficha Pokémon" className="w-8 h-8 object-contain" />
                  <h3 className="font-display font-extrabold text-sm text-cyan-300">
                    Selector de 4 Movimientos en la Ficha Pokémon
                  </h3>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Cada Pokémon puede desbloquear hasta 6 ataques propios por nivel y equipar hasta 4{' '}
                  <span className="inline-flex items-center gap-1 align-middle text-amber-300 font-bold">
                    <img src={assets.tmIconUrls.tm05 ?? assets.dockIconUrls.bag} alt="MT" className="w-4 h-4 object-contain inline" />
                    MTs
                  </span>
                  . Desde la <span className="text-white font-bold">Ficha del Pokémon</span> puedes elegir y enumerar del <span className="font-mono-num font-bold text-cyan-200">1 al 4</span> exactamente qué combinación de movimientos base y MTs irá automáticamente a tu barra de combate.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.skillIconUrls.FUEGO} alt="Elementos" className="w-7 h-7 rounded-md object-cover border border-amber-400/50" />
                  <h3 className="font-display font-extrabold text-sm text-cyan-300">
                    Los 18 Elementos y Tabla Elemental
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {(Object.keys(ELEMENT_COLORS) as (keyof typeof ELEMENT_COLORS)[]).map((el) => (
                    <div
                      key={el}
                      className={`p-2 rounded-lg border flex items-center gap-2 bg-slate-950/80 ${ELEMENT_COLORS[el].border}`}
                    >
                      <img src={assets.skillIconUrls[el]} alt={el} className="w-6 h-6 rounded object-cover" />
                      <span className={`font-bold text-[11px] ${ELEMENT_COLORS[el].text}`}>{el}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'captura' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.itemUrls.poke} alt="Poké Balls" className="w-8 h-8 object-contain pixelated" />
                  <h3 className="font-display font-extrabold text-sm text-cyan-300">
                    Tipos de Poké Ball y Efectividad
                  </h3>
                </div>
                <div className="space-y-2">
                  {(['poke', 'great', 'ultra', 'premier', 'master'] as const).map((bk) => {
                    const cfg = BALL_CONFIG[bk];
                    return (
                      <div key={bk} className="p-2 rounded-lg bg-slate-950/75 border border-slate-700/80 flex items-center gap-3">
                        <img src={assets.itemUrls[bk]} alt={cfg.label} className="w-8 h-8 object-contain pixelated" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-white text-xs">{cfg.label}</div>
                          <div className="text-[11px] text-slate-400">
                            {bk === 'master'
                              ? 'Captura 100% garantizada sin fallos.'
                              : bk === 'premier'
                                ? 'Alta tasa de captura y otorga aura Rainbow al atrapar.'
                                : `Multiplicador de captura ${cfg.rateLabel}.`}
                          </div>
                        </div>
                        <span className="font-mono-num text-xs font-extrabold text-amber-300">{cfg.rateLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0a2140] border border-amber-400/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.stoneUrls.stone_shiny} alt="Rarezas y Shiny" className="w-8 h-8 object-contain" />
                  <h3 className="font-display font-extrabold text-sm text-amber-300">
                    Rarezas y Brillo Shiny / Rainbow
                  </h3>
                </div>
                <div className="space-y-2">
                  {(['NORMAL', 'RARO', 'ÉPICO', 'LEGENDARIO', 'SHINY'] as const).map((r) => {
                    const meta = RARITY_CONFIG[r];
                    return (
                      <div key={r} className="p-2 rounded-lg bg-slate-950/75 border border-slate-700/80 flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded border text-[11px] ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                        <span className="font-mono-num text-xs font-bold text-emerald-300">
                          +{meta.bonusPct}% Bonus Stats Base
                        </span>
                      </div>
                    );
                  })}
                  <p className="text-[11px] text-slate-300 pt-1 leading-relaxed">
                    Consejo: Debilitar la vida del Pokémon salvaje por debajo del 35% PS aumenta drásticamente tus probabilidades de atraparlo al lanzar la Poké Ball.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'ivs_fusion' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.dockIconUrls.sub_fusion} alt="Migración de IV" className="w-8 h-8 object-contain" />
                  <h3 className="font-display font-extrabold text-sm text-cyan-300">
                    Migración de IV (Fusión de Genética)
                  </h3>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Abre <span className="text-white font-bold">Pokémon → Migración de IV</span> para mejorar los IVs (hasta un máximo de <span className="font-mono-num text-amber-300 font-bold">31</span> por stat) de tu compañero principal:
                </p>
                <ul className="space-y-1 text-slate-300">
                  <li>• Coloca <span className="text-white font-bold">2 Pokémon de sacrificio</span> de la <span className="text-cyan-300 font-bold">misma rareza</span> que el receptor.</li>
                  <li>• Al menos un stat de sacrificio debe superar al IV actual del receptor en esa categoría.</li>
                  <li>• Puedes elegir hasta <span className="text-amber-300 font-bold">2 stats de IV</span> para transferir la suma de mejoras en una sola migración.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#0a2140] border border-fuchsia-400/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.candyUrls.FUEGO} alt="Caramelos y Evolución" className="w-8 h-8 object-contain" />
                  <h3 className="font-display font-extrabold text-sm text-fuchsia-300">
                    Caramelos Elementales, Esencias y Evoluciones
                  </h3>
                </div>
                <ul className="space-y-2 text-slate-300 leading-relaxed">
                  <li>
                    <span className="inline-flex items-center gap-1 text-fuchsia-300 font-bold">
                      <img src={assets.candyUrls.ELÉCTRICO} alt="Caramelo" className="w-4 h-4 object-contain inline" />
                      Caramelos (3 Stats × 50 pts = 150 máx.):
                    </span>{' '}
                    Cada Pokémon puede reforzar hasta <span className="text-white font-bold">3 atributos distintos con 50 puntos cada uno</span> usando Caramelos de su elemento.
                  </li>
                  <li>
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                      <img src={assets.essenceUrls.AGUA} alt="Esencia" className="w-4 h-4 object-contain inline" />
                      Esencias Elementales (+10% máx.):
                    </span>{' '}
                    Suben +1% de poder elemental permanente hasta +10% y otorgan +350 EXP.
                  </li>
                  <li>
                    <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                      <img src={assets.stoneUrls.stone_fire} alt="Piedra Evolutiva" className="w-4 h-4 object-contain inline" />
                      <img src={assets.stoneUrls.stone_shiny} alt="Piedra Shiny" className="w-4 h-4 object-contain inline" />
                      Piedras de Evolución y Piedra Shiny:
                    </span>{' '}
                    Las evoluciones requieren Nivel + Piedra elemental correspondiente (y 1 Piedra Shiny adicional si el Pokémon es Shiny).
                  </li>
                </ul>
              </div>
            </div>
          )}

          {tab === 'mts_items' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0a2140] border border-emerald-400/50 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="font-display font-extrabold text-sm text-emerald-300 flex items-center gap-2">
                    <img
                      src={assets.tmIconUrls.tm69 ?? assets.dockIconUrls.bag}
                      alt="MTs de Hoenn"
                      className="w-6 h-6 rounded object-cover"
                    />
                    <span>MTs EMBLEMÁTICAS DE HOENN ({hoennTms.length} · MT69–MT78)</span>
                  </h3>
                  <span className="text-[11px] text-emerald-200 font-semibold">
                    Drop exclusivo en zonas H1–H19 y Santuarios Legendarios de Hoenn
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {hoennTms.map((tm) => (
                    <div
                      key={tm.id}
                      className="p-2 rounded-lg bg-slate-950/85 border border-emerald-400/40 flex items-center gap-2.5"
                    >
                      <img
                        src={assets.tmIconUrls[tm.id] ?? assets.skillIconUrls[tm.element]}
                        alt={tm.name}
                        className="w-9 h-9 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-white text-[11px] truncate">
                          {tm.code} · {tm.name}
                        </div>
                        <div className="text-[10px] text-emerald-300 font-mono-num">
                          {tm.element} · Poder {tm.power} · {TM_RARITY_META[tm.rarity].label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0a2140] border border-amber-400/45 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="font-display font-extrabold text-sm text-amber-300 flex items-center gap-2">
                    <img
                      src={assets.tmIconUrls.tm05 ?? assets.dockIconUrls.bag}
                      alt="MTs Legendarias"
                      className="w-6 h-6 rounded object-cover"
                    />
                    <span>MTs LEGENDARIAS EXCLUSIVAS DE CAZA ({legendaryTms.length})</span>
                  </h3>
                  <span className="text-[11px] text-amber-200 font-semibold">
                    No se venden en Tienda Oficial · Drop exclusivo al cazar
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {legendaryTms.map((tm) => (
                    <div
                      key={tm.id}
                      className="p-2 rounded-lg bg-slate-950/85 border border-amber-400/40 flex items-center gap-2.5"
                    >
                      <img
                        src={assets.tmIconUrls[tm.id] ?? assets.skillIconUrls[tm.element]}
                        alt={tm.name}
                        className="w-9 h-9 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-white text-[11px] truncate">
                          {tm.code} · {tm.name}
                        </div>
                        <div className="text-[10px] text-amber-300 font-mono-num">
                          {tm.element} · Poder {tm.power} · {TM_RARITY_META[tm.rarity].label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <img src={assets.heldUrls.item_leftovers} alt="Objetos Equipables" className="w-7 h-7 object-contain" />
                    <h3 className="font-display font-extrabold text-sm text-cyan-300">
                      Objetos Equipables de Combate
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {HELD_ITEM_ORDER.map((itemId) => {
                      const def = HELD_ITEMS_CATALOG[itemId];
                      return (
                        <div
                          key={itemId}
                          className="p-2 rounded-lg bg-slate-950/80 border border-slate-700/80 flex items-center gap-2.5"
                        >
                          <img
                            src={assets.heldUrls[itemId]}
                            alt={def.name}
                            className="w-8 h-8 object-contain shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-white text-[11px] truncate">{def.name}</div>
                            <div className="text-[10px] text-cyan-200 truncate">{def.shortEffect}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0a2140] border border-emerald-400/35 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <img src={assets.professionIconUrls.guild} alt="Profesiones" className="w-7 h-7 object-contain" />
                    <h3 className="font-display font-extrabold text-sm text-emerald-300">
                      Gremio de Profesiones y Materiales de Hunt
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Desde <span className="text-amber-300 font-bold">Entrenador Nv. 50</span> puedes unirte a 1 profesión en Villa Brisa (<span className="text-white font-bold">Estilista, Inventor o Científico</span>) usando materiales exclusivos que caen en Hunt:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {PROFESSION_MATERIAL_ORDER.map((matId) => {
                      const mat = PROFESSION_MATERIALS_CATALOG[matId];
                      return (
                        <div
                          key={matId}
                          className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-700/80 flex items-center gap-2"
                        >
                          <img
                            src={assets.materialUrls[matId]}
                            alt={mat.name}
                            className="w-6 h-6 object-contain shrink-0"
                          />
                          <span className="text-[10px] font-bold text-slate-200 truncate">{mat.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'mundo_boss' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#0a2140] border border-amber-400/50 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.bossEventIconUrl} alt="Boss Mundial" className="w-9 h-9 object-contain rounded-full border border-amber-400/70" />
                  <h3 className="font-display font-extrabold text-sm text-amber-300">
                    Evento Mundial · Boss Legendario Shiny (2 veces al día)
                  </h3>
                </div>
                <ul className="space-y-1.5 text-slate-300 leading-relaxed">
                  <li>• Ocurre <span className="text-amber-300 font-bold">2 veces cada día (12:00 y 20:00)</span> y rota en orden por todos los Legendarios ({WORLD_BOSS_ROTATION_SLUGS_INFO.length} especies) antes de repetirse.</li>
                  <li>• El Boss aparece siempre <span className="text-yellow-200 font-bold">Shiny y Legendario</span>, con vida y poder colosales.</li>
                  <li>• A falta de <span className="text-white font-bold">5 min</span> aparece un aviso en pantalla; a falta de <span className="text-amber-300 font-bold">1 min</span> parpadea el ícono del Evento bajo Info. De Hunt.</li>
                  <li>• Todos los entrenadores en la zona atacan en automático al Boss. <span className="text-emerald-300 font-bold">El Top #1 de Daño</span> recibe el intento de captura Legendaria al derrotarlo, y tras 2.5 s todos regresan a Villa Brisa.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <img src={assets.hudMenuIconUrls.atlas} alt="Atlas" className="w-8 h-8 object-contain" />
                  <h3 className="font-display font-extrabold text-sm text-cyan-300">
                    Regiones y Estadísticas del Atlas
                  </h3>
                </div>
                <ul className="space-y-1.5 text-slate-300 leading-relaxed">
                  <li>• <span className="text-white font-bold">Total de Especies:</span> {POKEMON_LIST.length} Pokémon entre Kanto (Gen 1), Johto (Gen 2) y Hoenn (Gen 3).</li>
                  <li>• <span className="text-cyan-300 font-bold">Kanto (K1 – K22):</span> Desde la Pradera Inicial (Nv. 1–8) hasta la Cumbre Final K22 con Pidgeot, Charizard, Aerodactyl y Dragonite (Nv. 102–116).</li>
                  <li>• <span className="text-emerald-300 font-bold">Johto (J1 – J17 · Nv. 120–220):</span> Abierto automáticamente al alcanzar Entrenador Nivel 120, organizado por etapa y clase hasta la Cumbre Titán J17 (Donphan, Crobat y Tyranitar).</li>
                  <li>• <span className="text-sky-300 font-bold">Hoenn (H1 – H19 · Nv. 220–320):</span> Desbloqueado al alcanzar Entrenador Nivel 180, con las 135 especies de 3ª Generación hasta Cascada Meteoro H19 (Gardevoir, Aggron, Salamence y Metagross).</li>
                  <li>• <span className="text-amber-300 font-bold">Santuarios Legendarios:</span> Requieren Entrenador Nv. 120 (Nv. 180 en Hoenn) + 1 <span className="inline-flex items-center gap-1"><img src={assets.masterKeyUrl} alt="Llave" className="w-3.5 h-3.5 inline" />Llave Maestra</span> (respawn 24h).</li>
                </ul>
                <div className="p-2.5 rounded-lg bg-slate-950/75 border border-slate-700/80 flex items-center gap-2.5 text-[11px] text-amber-200">
                  <img src={assets.hudMenuIconUrls.wardrobe} alt="Vestuario" className="w-6 h-6 object-contain shrink-0" />
                  <span>Tip: Puedes personalizar el Banner animado de tu HUD, Auras y Atuendos desde tu Perfil o fabricándolos en el Gremio de Profesiones.</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
