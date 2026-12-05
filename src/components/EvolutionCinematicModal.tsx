import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, TrendingUp, X } from 'lucide-react';
import { BaseStatsBlock, RarityTier } from '../data/gameTypes';
import { getPokemonAnimUrl, RARITY_CONFIG } from '../data/worldData';

export interface EvolutionCinematicEvent {
  uid: string;
  oldSlug: string;
  oldName: string;
  newSlug: string;
  newName: string;
  isShiny: boolean;
  hasRainbowGlow: boolean;
  rarity: RarityTier;
  stoneName: string;
  usedShinyStone: boolean;
  oldStats: BaseStatsBlock;
  newStats: BaseStatsBlock;
  boostedIvs: { stat: string; delta: number; nextVal: number }[];
  preservedIvsPct: number;
}

interface EvolutionCinematicModalProps {
  event: EvolutionCinematicEvent | null;
  onClose: () => void;
}

const STAT_ROWS: { key: keyof BaseStatsBlock; label: string }[] = [
  { key: 'ps', label: 'PS' },
  { key: 'atk', label: 'ATQ' },
  { key: 'def', label: 'DEF' },
  { key: 'spAtk', label: 'AT.ESP' },
  { key: 'spDef', label: 'DEF.ESP' },
  { key: 'vel', label: 'VEL' },
];

export const EvolutionCinematicModal: React.FC<EvolutionCinematicModalProps> = ({
  event,
  onClose,
}) => {
  const [phase, setPhase] = useState<'intro' | 'morph' | 'reveal'>('intro');

  useEffect(() => {
    if (!event) return;
    setPhase('intro');
    const t1 = window.setTimeout(() => setPhase('morph'), 900);
    const t2 = window.setTimeout(() => setPhase('reveal'), 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [event]);

  if (!event) return null;

  const rarityMeta = RARITY_CONFIG[event.rarity];
  const isRevealed = phase === 'reveal';
  const isMorphing = phase === 'morph';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 overflow-hidden">
      {/* Animated cosmic backdrop glow */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-700"
        style={{
          background: event.isShiny
            ? 'radial-gradient(circle at 50% 42%, rgba(250, 204, 21, 0.25), rgba(14, 165, 233, 0.14) 45%, rgba(2, 6, 23, 0.98) 80%)'
            : 'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.25), rgba(139, 92, 246, 0.14) 45%, rgba(2, 6, 23, 0.98) 80%)',
        }}
      />

      {/* Orbital light rays */}
      <div className="relative z-10 w-full max-w-[680px] rounded-2xl border-2 border-amber-400/75 bg-gradient-to-b from-[#0a1d3b] via-[#07142b] to-[#040c1a] shadow-[0_0_70px_rgba(56,189,248,0.35)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-cyan-500/30 flex items-center justify-between bg-slate-950/55">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="font-display font-extrabold text-sm tracking-wider text-amber-300 uppercase">
              {isRevealed ? '¡EVOLUCIÓN COMPLETADA!' : 'PROCESO EVOLUTIVO EN CURSO...'}
            </span>
          </div>
          {!isRevealed ? (
            <button
              type="button"
              onClick={() => setPhase('reveal')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold text-slate-200 cursor-pointer"
            >
              Saltar animación
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-5 flex flex-col items-center">
          {/* Evolution Visual Stage */}
          <div className="relative w-full h-60 rounded-xl bg-[#040e1f] border border-cyan-500/30 flex items-center justify-center overflow-hidden mb-4">
            {/* Ambient radial energy aura */}
            <div
              className={`absolute w-56 h-56 rounded-full blur-2xl pointer-events-none transition-all duration-700 ${
                isMorphing
                  ? 'bg-amber-300/45 scale-125'
                  : isRevealed
                    ? event.isShiny
                      ? 'bg-amber-400/30 scale-110'
                      : 'bg-cyan-400/30 scale-110'
                    : 'bg-sky-400/20 scale-95'
              }`}
            />

            {/* Rotating cosmic energy circles dead-center */}
            <div
              className={`absolute w-52 h-52 rounded-full border-2 border-dashed transition-all duration-700 ${
                isMorphing
                  ? 'scale-120 border-amber-300 animate-spin'
                  : isRevealed
                    ? 'scale-105 border-cyan-400/75'
                    : 'scale-100 border-cyan-400/50 animate-spin'
              }`}
              style={{ animationDuration: isMorphing ? '1.6s' : '7.5s' }}
            />
            <div
              className={`absolute w-40 h-40 rounded-full border-2 transition-all duration-500 ${
                isMorphing
                  ? 'scale-110 border-white bg-amber-300/25 shadow-[0_0_60px_rgba(255,255,255,0.95)]'
                  : isRevealed
                    ? 'scale-100 border-amber-400/80 bg-cyan-500/10 shadow-[0_0_32px_rgba(56,189,248,0.4)]'
                    : 'scale-95 border-sky-300/60 bg-sky-500/10 shadow-[0_0_24px_rgba(56,189,248,0.3)]'
              }`}
            />

            {/* Morphing Light Nova Flash */}
            {isMorphing && (
              <div className="absolute inset-0 bg-gradient-radial from-white/80 via-amber-200/40 to-transparent animate-pulse pointer-events-none z-20" />
            )}

            {/* Centered Inside-Circle Sprite Presentation */}
            <div className="relative z-10 flex flex-col items-center justify-center">
              <div className="relative w-36 h-36 flex items-center justify-center">
                {!isRevealed && (
                  <img
                    src={getPokemonAnimUrl(event.oldSlug, event.isShiny)}
                    alt={event.oldName}
                    className={`absolute inset-0 m-auto w-28 h-28 object-contain pixelated transition-all duration-700 ${
                      isMorphing
                        ? 'scale-50 brightness-200 opacity-0 rotate-12'
                        : 'scale-105 opacity-100 drop-shadow-[0_0_18px_rgba(56,189,248,0.85)]'
                    }`}
                  />
                )}
                <img
                  src={getPokemonAnimUrl(event.newSlug, event.isShiny)}
                  alt={event.newName}
                  className={`absolute inset-0 m-auto w-32 h-32 object-contain pixelated transition-all duration-700 ${
                    isRevealed
                      ? `scale-105 opacity-100 ${
                          event.hasRainbowGlow
                            ? 'drop-shadow-[0_0_14px_rgba(244,114,182,0.95)]'
                            : event.isShiny
                              ? 'drop-shadow-[0_0_18px_rgba(250,204,21,0.95)]'
                              : 'drop-shadow-[0_0_18px_rgba(56,189,248,0.9)]'
                        }`
                      : isMorphing
                        ? 'scale-110 brightness-200 opacity-95 drop-shadow-[0_0_28px_rgba(255,255,255,0.95)]'
                        : 'scale-75 opacity-0 pointer-events-none'
                  }`}
                />
              </div>

              <div className="mt-1 flex items-center gap-2 px-3 py-0.5 rounded-full bg-slate-950/85 border border-cyan-500/40 text-xs font-extrabold">
                <span className={isRevealed ? 'text-slate-400 line-through' : 'text-cyan-200'}>
                  {event.oldName}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                <span className={isRevealed ? 'text-amber-300' : 'text-slate-400'}>
                  {isRevealed || isMorphing ? event.newName : '???'}
                </span>
              </div>
            </div>

            {/* Subtle Before Thumbnail Corner Card after Reveal */}
            {isRevealed && (
              <div className="absolute left-3 bottom-3 z-20 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-950/85 border border-slate-700/80 opacity-85">
                <img
                  src={getPokemonAnimUrl(event.oldSlug, event.isShiny)}
                  alt={event.oldName}
                  className="w-8 h-8 object-contain pixelated"
                />
                <span className="text-[10px] font-semibold text-slate-300">{event.oldName}</span>
              </div>
            )}
          </div>

          {/* Preservation & IV Upgrade Readout */}
          <div className="w-full space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <span
                className={`px-2.5 py-0.5 rounded border font-bold bg-slate-950/80 ${rarityMeta.textClass} border-current`}
              >
                Rareza Conservada: {rarityMeta.label}
              </span>
              <span className="px-2.5 py-0.5 rounded border border-cyan-400/60 bg-slate-950/80 font-bold text-cyan-200">
                Genética IVs: {event.preservedIvsPct}%
              </span>
              {event.isShiny && (
                <span className="px-2.5 py-0.5 rounded border border-amber-300 bg-slate-950/80 font-bold text-amber-200">
                  Shiny Preservado
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded border border-slate-600 bg-slate-950/80 text-slate-300">
                Piedra: {event.stoneName}
                {event.usedShinyStone ? ' + Piedra Shiny' : ''}
              </span>
            </div>

            {event.boostedIvs.length > 0 && (
              <div className="p-2.5 rounded-xl bg-amber-950/45 border border-amber-400/75 flex items-center justify-center gap-2 flex-wrap text-xs">
                <TrendingUp className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="font-bold text-amber-200">
                  ¡Bono Genético Raro al Evolucionar!
                </span>
                {event.boostedIvs.map((b) => (
                  <span
                    key={b.stat}
                    className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono-num font-extrabold text-[11px]"
                  >
                    +{b.delta} IV {b.stat} (→ {b.nextVal}/31)
                  </span>
                ))}
              </div>
            )}

            {/* Before -> After Stats Table */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {STAT_ROWS.map((row) => {
                const prevVal = event.oldStats[row.key];
                const nextVal = event.newStats[row.key];
                const diff = nextVal - prevVal;
                return (
                  <div
                    key={row.key}
                    className="p-2 rounded-lg bg-[#081a35] border border-cyan-500/30 text-center"
                  >
                    <div className="text-[10px] font-bold text-cyan-300">{row.label}</div>
                    <div className="font-mono-num text-[11px] text-slate-400 line-through">
                      {prevVal}
                    </div>
                    <div className="font-mono-num text-sm font-extrabold text-white">
                      {nextVal}
                    </div>
                    <div className="font-mono-num text-[10px] font-bold text-emerald-300">
                      {diff >= 0 ? `+${diff}` : diff}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 px-7 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 text-slate-950 font-display font-extrabold text-sm flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(251,191,36,0.45)]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isRevealed ? '¡Genial! Continuar' : 'Completar Evolución'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
