import React from 'react';
import { Clock, Crown, ShieldAlert, Sparkles, Swords, Trophy, X } from 'lucide-react';
import { WorldBossEventState } from '../data/gameTypes';
import { formatDurationCompact } from '../data/i18n';
import { getPokemonAnimUrl, POKEMON_BY_SLUG, WORLD_BOSS_ROTATION_SLUGS } from '../data/worldData';
import { LoadedGameAssets } from '../engine/spriteLoader';

interface WorldBossModalProps {
  assets: LoadedGameAssets;
  bossState: WorldBossEventState;
  bossHp: number;
  bossMaxHp: number;
  bossLevel: number;
  currentZoneId: string;
  playerName: string;
  playerSessionId?: string;
  nowMs: number;
  onEnterBossArena: () => void;
  onClose: () => void;
}

export const WorldBossModal: React.FC<WorldBossModalProps> = ({
  assets,
  bossState,
  bossHp,
  bossMaxHp,
  bossLevel,
  currentZoneId,
  playerName,
  playerSessionId,
  nowMs,
  onEnterBossArena,
  onClose,
}) => {
  const sp = POKEMON_BY_SLUG[bossState.bossSlug] ?? POKEMON_BY_SLUG.mewtwo;
  const isPreOrActive =
    bossState.status === 'pre5' || bossState.status === 'pre1' || bossState.status === 'active';
  const canTravel = bossState.status === 'active' || bossState.status === 'pre1';
  const inArena = currentZoneId === 'world_boss_arena';
  const msToStart = Math.max(0, bossState.scheduledStartAt - nowMs);
  const hpPct =
    bossMaxHp > 0 ? Math.max(0, Math.min(100, Math.round((bossHp / bossMaxHp) * 100))) : 0;

  const sortedBoard = [...bossState.leaderboard].sort((a, b) => b.damage - a.damage);
  const totalRaidDamage = sortedBoard.reduce((acc, entry) => acc + Math.max(0, entry.damage), 0);

  const isLocalEntry = (entry: WorldBossEventState['leaderboard'][number]) => {
    if (playerSessionId && entry.trainerId === playerSessionId) return true;
    if (entry.trainerId === 'player') return true;
    if (!bossState.isAuthoritative && entry.isPlayer && entry.name === playerName) return true;
    return false;
  };

  const topEntries = sortedBoard.slice(0, 10);
  const myIndex = sortedBoard.findIndex(isLocalEntry);
  const myEntryOutsideTop = myIndex >= 10 ? sortedBoard[myIndex] : null;
  const liveRaiderCount = bossState.raiderCount ?? 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="modal-frame w-full max-w-[880px] max-h-[90vh] rounded-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="h-16 px-5 bg-gradient-to-r from-[#230913] via-[#3d1122] to-[#1a0b24] border-b border-amber-400/55 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={assets.bossEventIconUrl}
              alt="Evento Boss Legendario"
              className="w-11 h-11 rounded-full border-2 border-amber-400 object-contain bg-slate-950 shrink-0 shadow-[0_0_16px_rgba(251,191,36,0.45)]"
            />
            <div>
              <h2 className="font-display font-extrabold text-base sm:text-lg text-amber-200 leading-tight flex items-center gap-2 flex-wrap">
                <span>EVENTO MUNDIAL · BOSS LEGENDARIO SHINY</span>
                {bossState.isAuthoritative && (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-[10px] font-bold">
                    Multijugador en Vivo
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-amber-100/80">
                2 eventos diarios (12:00 y 20:00) · Rotación entre los 11 Legendarios · Captura exclusiva para el Top #1 de Daño
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#061529] space-y-4">
          {/* Showcase + Live HP */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 p-4 rounded-xl bg-gradient-to-b from-[#1e1035] via-[#0d1c3d] to-[#081529] border border-amber-400/55 flex flex-col items-center text-center relative overflow-hidden">
              <div className="flex items-center gap-1.5 mb-2 flex-wrap justify-center">
                <span className="px-2 py-0.5 rounded bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] font-extrabold">
                  LEGENDARIO
                </span>
                <span className="px-2 py-0.5 rounded bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 text-slate-950 text-[10px] font-extrabold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  SHINY
                </span>
                {(bossState.status === 'active' || liveRaiderCount > 0) && (
                  <span className="px-2 py-0.5 rounded bg-cyan-950/90 border border-cyan-400/60 text-cyan-200 text-[10px] font-bold">
                    {liveRaiderCount} en Arena
                  </span>
                )}
              </div>

              <div className="relative w-36 h-36 flex items-center justify-center my-1">
                <div className="absolute inset-2 rounded-full bg-amber-400/20 blur-xl animate-pulse" />
                <img
                  src={getPokemonAnimUrl(sp.slug, true)}
                  alt={sp.name}
                  className="relative z-10 w-32 h-32 object-contain pixelated drop-shadow-[0_10px_18px_rgba(251,191,36,0.45)]"
                />
              </div>

              <h3 className="font-display font-extrabold text-xl text-amber-300">{sp.name} (Boss)</h3>
              <div className="text-[11px] text-cyan-200 font-semibold mt-0.5">
                {sp.elements.join(' · ')} · Nv.{bossLevel}
              </div>

              {(bossState.status === 'active' || bossState.status === 'ended') && bossMaxHp > 0 ? (
                <div className="w-full mt-3 space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-amber-200 font-mono-num">
                    <span>PS DEL BOSS ({hpPct}%)</span>
                    <span>
                      {bossHp.toLocaleString('es-ES')} / {bossMaxHp.toLocaleString('es-ES')}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-950 border border-amber-400/60 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-300 transition-all"
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="w-full mt-3 p-2 rounded-lg bg-slate-950/80 border border-amber-400/40 font-mono-num text-xs text-amber-200 flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {isPreOrActive
                      ? `Comienza en ${formatDurationCompact(msToStart)}`
                      : `Próximo Boss en ${formatDurationCompact(msToStart)}`}
                  </span>
                </div>
              )}

              {/* Tiered Rewards */}
              <div className="w-full mt-3 p-2.5 rounded-lg bg-slate-950/75 border border-amber-400/35 text-left space-y-1">
                <div className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wider">
                  Recompensas por Rango
                </div>
                <div className="text-[10px] text-amber-100">
                  <span className="font-bold text-amber-300">#1 Daño:</span> Captura Shiny + 35.000 Oro + 3 Ultra + 1 Premier
                </div>
                <div className="text-[10px] text-cyan-100">
                  <span className="font-bold text-cyan-300">Top 2–3:</span> 24.000 Oro + 2 Ultra Balls
                </div>
                <div className="text-[10px] text-slate-300">
                  <span className="font-bold text-slate-200">Participantes:</span> 18.000 Oro + 1 Ultra Ball
                </div>
              </div>
            </div>

            {/* Leaderboard + Action */}
            <div className="md:col-span-7 flex flex-col justify-between gap-3">
              <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display font-extrabold text-xs tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4" />
                    <span>TOP DAÑO EN VIVO (CAPTURA #1)</span>
                  </h4>
                  <span className="text-[10px] font-bold text-slate-400 shrink-0">
                    Ciclo {(bossState.rotationIndex % WORLD_BOSS_ROTATION_SLUGS.length) + 1}/{WORLD_BOSS_ROTATION_SLUGS.length}
                  </span>
                </div>

                {topEntries.length === 0 ? (
                  <div className="p-3 rounded-lg bg-slate-950/75 border border-slate-800 text-xs text-slate-300">
                    ¡Sé el primero en entrar a la Arena del Boss Mundial cuando inicie la raid cooperativa!
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                    {topEntries.map((entry, i) => {
                      const rank = i + 1;
                      const isMe = isLocalEntry(entry);
                      const dmgSharePct =
                        totalRaidDamage > 0
                          ? Math.round((entry.damage / totalRaidDamage) * 1000) / 10
                          : 0;
                      const medalUrl =
                        rank <= 3
                          ? assets.rankMedalUrls[rank as 1 | 2 | 3]
                          : undefined;
                      return (
                        <div
                          key={`${entry.trainerId}-${i}`}
                          className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                            rank === 1
                              ? 'bg-amber-950/55 border-amber-400/80'
                              : isMe
                                ? 'bg-cyan-950/60 border-cyan-400/70'
                                : 'bg-slate-950/75 border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {medalUrl ? (
                              <img
                                src={medalUrl}
                                alt={`#${rank}`}
                                className="w-6 h-6 object-contain shrink-0"
                              />
                            ) : (
                              <span className="w-6 h-6 rounded bg-slate-900 border border-slate-700 flex items-center justify-center font-mono-num text-[10px] font-extrabold text-slate-300 shrink-0">
                                {rank}
                              </span>
                            )}
                            <div className="min-w-0">
                              <div className="font-bold text-xs text-white truncate flex items-center gap-1.5">
                                {entry.clanTag && (
                                  <span className="px-1 py-0.5 rounded bg-indigo-950 border border-indigo-400/50 text-[9px] font-extrabold text-indigo-200">
                                    [{entry.clanTag}]
                                  </span>
                                )}
                                <span className="truncate">
                                  #{rank} {entry.name} {isMe ? '(Tú)' : ''}
                                </span>
                                {!entry.isPlayer && (
                                  <span className="text-[9px] px-1 rounded bg-slate-800 text-slate-300">
                                    NPC
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-300">
                                {rank === 1
                                  ? '★ Candidato a Captura Legendaria'
                                  : entry.hits
                                    ? `${entry.hits} golpes · Participante`
                                    : 'Participante de Raid'}
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono-num text-xs font-extrabold text-amber-300">
                              {entry.damage.toLocaleString('es-ES')}
                            </div>
                            <div className="font-mono-num text-[10px] text-cyan-200/80">
                              {dmgSharePct}%
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {myEntryOutsideTop && (
                      <div className="p-2 rounded-lg border bg-cyan-950/60 border-cyan-400/70 flex items-center justify-between gap-2 mt-1">
                        <div className="font-bold text-xs text-cyan-100 truncate">
                          #{myIndex + 1} {myEntryOutsideTop.name} (Tú)
                        </div>
                        <span className="font-mono-num text-xs font-extrabold text-amber-300 shrink-0">
                          {myEntryOutsideTop.damage.toLocaleString('es-ES')} daño
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {bossState.status === 'ended' && bossState.winnerName && (
                  <div className="p-2.5 rounded-lg bg-amber-950/50 border border-amber-400/60 text-xs text-amber-200 font-bold">
                    Ganador Top #1: {bossState.winnerName} · {bossState.winnerCaptured ? '¡Capturó al Legendario Shiny!' : 'El Legendario escapó'}
                  </div>
                )}

                <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300 leading-relaxed flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                  <span>
                    Todos los entrenadores atacan al mismo Boss compartido. Quien logre el <span className="text-amber-300 font-bold">#1 de daño</span> obtendrá el intento de captura Legendario Shiny. Al derrotarlo, tras 2.5 s todos regresarán a Villa Brisa.
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  disabled={!canTravel || inArena || bossState.status === 'ended'}
                  onClick={() => {
                    onEnterBossArena();
                    onClose();
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all disabled:cursor-not-allowed ${
                    inArena
                      ? 'bg-emerald-700/80 border border-emerald-400 text-emerald-100'
                      : canTravel
                        ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 hover:brightness-110 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.45)]'
                        : 'bg-slate-800 border border-slate-700 text-slate-400'
                  }`}
                >
                  <Swords className="w-4 h-4" />
                  <span>
                    {inArena
                      ? 'Ya estás combatiendo en la Zona del Boss'
                      : bossState.status === 'ended'
                        ? 'Boss Derrotado · Regresando a Villa Brisa...'
                        : canTravel
                          ? `Ir a la Zona del Boss (${sp.name})`
                          : `Disponible en ${formatDurationCompact(msToStart)}`}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* 11 Legendary Rotation Preview */}
          <div className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/30 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-cyan-300">
              <span className="flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-300" />
                ROTACIÓN SECUENCIAL DE BOSSES LEGENDARIOS SHINY
              </span>
              <span className="text-slate-400">Se repite tras completar los 11</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-11 gap-1.5">
              {WORLD_BOSS_ROTATION_SLUGS.map((slug, idx) => {
                const lSp = POKEMON_BY_SLUG[slug];
                const isCur = idx === bossState.rotationIndex % WORLD_BOSS_ROTATION_SLUGS.length;
                if (!lSp) return null;
                return (
                  <div
                    key={slug}
                    className={`p-1.5 rounded-lg border flex flex-col items-center text-center ${
                      isCur
                        ? 'bg-amber-950/75 border-amber-400 ring-1 ring-amber-300'
                        : 'bg-slate-950/70 border-slate-800 opacity-80'
                    }`}
                  >
                    <img
                      src={getPokemonAnimUrl(slug, true)}
                      alt={lSp.name}
                      className="w-9 h-9 object-contain pixelated"
                    />
                    <span className="text-[9px] font-bold text-white truncate max-w-full mt-0.5">
                      {lSp.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
