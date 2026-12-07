import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, RefreshCw, Sparkles, Vote, X } from 'lucide-react';
import { ActiveBoostState } from '../data/gameTypes';
import { ASSET_URLS } from '../data/worldData';
import { LoadedGameAssets } from '../engine/spriteLoader';
import { PinkGemIcon } from './PinkGemIcon';

const VOTE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface VoteModalProps {
  assets: LoadedGameAssets;
  playerName: string;
  lastVoteAt: number;
  totalVotes: number;
  activeBoosts: ActiveBoostState;
  voteStatusNote: string | null;
  onCheckVoteNow: () => void;
  onClose: () => void;
}

export const VoteModal: React.FC<VoteModalProps> = ({
  assets,
  playerName,
  lastVoteAt,
  totalVotes,
  activeBoosts,
  voteStatusNote,
  onCheckVoteNow,
  onClose,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [awaitingReturn, setAwaitingReturn] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const cleanPlayerName = playerName.trim() || 'Entrenador';
  const voteUrl = useMemo(
    () =>
      `https://topidle.com/jogo/pokeidleve-online-6c414d?votar=1&playerIdentifier=${encodeURIComponent(
        cleanPlayerName
      )}`,
    [cleanPlayerName]
  );

  const nextVoteAt = lastVoteAt > 0 ? lastVoteAt + VOTE_COOLDOWN_MS : 0;
  const remainingMs = nextVoteAt > nowMs ? nextVoteAt - nowMs : 0;
  const canVoteNow = remainingMs === 0;

  useEffect(() => {
    if (!awaitingReturn) return;
    const poller = window.setInterval(() => {
      onCheckVoteNow();
    }, 6000);
    return () => window.clearInterval(poller);
  }, [awaitingReturn, onCheckVoteNow]);

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/78 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="modal-frame w-full max-w-[780px] max-h-[90vh] rounded-2xl overflow-hidden flex flex-col border border-cyan-500/45 shadow-[0_24px_70px_rgba(2,6,23,0.92),0_0_32px_rgba(244,114,182,0.18)]">
        {/* Banner Header */}
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Votar en TopIdle"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/92 to-pink-950/55" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-cyan-950/90 border-2 border-amber-400 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-[0_0_16px_rgba(251,191,36,0.35)]">
              <img
                src={assets.dockIconUrls.sub_vote}
                alt="Votar"
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-base text-white leading-tight flex items-center gap-2">
                <span>Votar cada 24h · TopIdle</span>
                <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-400/50 text-pink-200">
                  {totalVotes} votos
                </span>
              </h2>
              <p className="text-[11px] text-slate-300">
                Apoya a PokeIdleVe y recibe Gemas Rosadas y Boosts de 1h al instante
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#061529] space-y-4">
          {/* Status / Cooldown Banner */}
          <div
            className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              canVoteNow
                ? 'bg-gradient-to-r from-emerald-950/75 via-[#07233b] to-amber-950/45 border-emerald-400/55 shadow-[0_0_24px_rgba(16,185,129,0.16)]'
                : 'bg-gradient-to-r from-slate-900/90 via-[#081d38] to-slate-900/90 border-cyan-500/35'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                  canVoteNow
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                    : 'bg-cyan-500/15 border-cyan-400/45 text-cyan-300'
                }`}
              >
                {canVoteNow ? <Sparkles className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <span>
                    {canVoteNow ? '¡Voto Diario Disponible!' : 'Enfriamiento de Voto (24h)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {canVoteNow
                    ? `Tu entrenador "${cleanPlayerName}" ya está listo para votar en TopIdle.`
                    : 'Ya recibiste tu recompensa de voto reciente. Podrás volver a votar al terminar el contador.'}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2 self-start sm:self-center">
              {canVoteNow ? (
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-extrabold text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Listo (24h)
                </span>
              ) : (
                <div className="px-3.5 py-2 rounded-xl bg-slate-950/85 border border-cyan-400/40 text-center">
                  <div className="text-[9px] uppercase tracking-wider text-cyan-300 font-bold">
                    Siguiente voto en
                  </div>
                  <div className="font-mono-num text-base font-extrabold text-amber-300">
                    {formatCountdown(remainingMs)}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Automatic Reward Showcase */}
          <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-b from-[#0a2140] to-[#061428] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Vote className="w-4 h-4 text-amber-300" />
                <h3 className="font-display font-extrabold text-sm text-white">
                  Recompensa Automática por Voto Confirmado
                </h3>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200">
                Entrega automática · Cada 24h
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* 10 Pink Gems */}
              <div className="rounded-xl border border-pink-400/45 bg-slate-950/75 p-3 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-pink-950/70 border border-pink-400/55 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(244,114,182,0.28)]">
                  <PinkGemIcon className="w-8 h-8" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono-num font-extrabold text-sm text-pink-200">
                    +10 Gemas Rosadas
                  </div>
                  <div className="text-[11px] text-slate-300 leading-tight mt-0.5">
                    Acreditadas directo a tu saldo al confirmar el voto.
                  </div>
                </div>
              </div>

              {/* Boost EXP 1h */}
              <div className="rounded-xl border border-emerald-400/45 bg-slate-950/75 p-3 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-950/70 border border-emerald-400/55 flex items-center justify-center p-1.5 shrink-0 relative">
                  <img
                    src={assets.boostUrls.poke_exp}
                    alt="Boost EXP 1h"
                    className="w-full h-full object-contain drop-shadow"
                  />
                  <span className="font-mono-num absolute -bottom-1 -right-1 px-1 rounded bg-slate-950 border border-emerald-400 text-[9px] font-extrabold text-emerald-300">
                    1h
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-sm text-emerald-200">
                    Boost EXP x2 (1 h)
                  </div>
                  <div className="text-[11px] text-slate-300 leading-tight mt-0.5">
                    EXP Pokémon y Entrenador x2 activado 60 min (acumulable).
                  </div>
                </div>
              </div>

              {/* Boost Captura 1h */}
              <div className="rounded-xl border border-cyan-400/45 bg-slate-950/75 p-3 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-cyan-950/70 border border-cyan-400/55 flex items-center justify-center p-1.5 shrink-0 relative">
                  <img
                    src={assets.boostUrls.capture}
                    alt="Boost Captura 1h"
                    className="w-full h-full object-contain drop-shadow"
                  />
                  <span className="font-mono-num absolute -bottom-1 -right-1 px-1 rounded bg-slate-950 border border-cyan-400 text-[9px] font-extrabold text-cyan-300">
                    1h
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-sm text-cyan-200">
                    Boost Captura +40% (1 h)
                  </div>
                  <div className="text-[11px] text-slate-300 leading-tight mt-0.5">
                    Aumenta +40% la captura durante 60 min automáticamente.
                  </div>
                </div>
              </div>
            </div>

            {/* Active Boost Timers Indicator */}
            <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-2 text-[10px]">
              <span className="text-slate-400 font-semibold">Estado actual:</span>
              {(['poke_exp', 'trainer_exp', 'capture'] as const).map((kind) => {
                const slot = activeBoosts[kind];
                const rem = slot && slot.expiresAt > nowMs ? slot.expiresAt - nowMs : 0;
                const label =
                  kind === 'poke_exp'
                    ? 'EXP Pkm'
                    : kind === 'trainer_exp'
                      ? 'EXP Entrenador'
                      : 'Captura';
                return (
                  <span
                    key={kind}
                    className={`px-2 py-0.5 rounded-full border font-mono-num ${
                      rem > 0
                        ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200'
                        : 'bg-slate-900/70 border-slate-700 text-slate-400'
                    }`}
                  >
                    {label}: {rem > 0 ? formatCountdown(rem) : 'Inactivo'}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Vote CTA Section */}
          <div className="rounded-2xl border border-cyan-500/35 bg-[#081a33] p-4 space-y-3">
            {voteStatusNote && (
              <div className="px-3.5 py-2.5 rounded-xl bg-cyan-950/70 border border-cyan-400/45 text-xs text-cyan-100 font-semibold">
                {voteStatusNote}
              </div>
            )}

            {awaitingReturn && canVoteNow && (
              <div className="px-3.5 py-2 rounded-xl bg-amber-950/60 border border-amber-400/45 text-[11px] text-amber-200 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span>
                  Esperando confirmación automática de TopIdle para{' '}
                  <strong>{cleanPlayerName}</strong>...
                </span>
              </div>
            )}

            <a
              href={voteUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setAwaitingReturn(true)}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:brightness-110 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(251,191,36,0.38)] transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Votar en TopIdle.com</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
