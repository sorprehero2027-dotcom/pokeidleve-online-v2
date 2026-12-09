import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  Gift,
  Hand,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { CloudPublicTrainer } from '../lib/cloudSave';
import {
  ArenaState,
  CharacterGender,
  ClanDef,
  ClanEmblemId,
  ClanPassiveKind,
  ClanState,
  CreatureInstance,
  ElementType,
  EvoStoneId,
  GuildState,
  InventoryState,
  LanguageCode,
  SkillDef,
  TrainerOutfitId,
} from '../data/gameTypes';
import { EVO_STONES_CATALOG, EVO_STONE_ORDER } from '../data/evolutionData';
import {
  BETA_CLANS_CATALOG,
  CLAN_BUFF_TIERS,
  CLAN_CREATE_GOLD_COST,
  CLAN_CREATE_MIN_LEVEL,
  CLAN_EMBLEMS,
  CLAN_MAX_MEMBERS,
  CLAN_PASSIVES,
  CLAN_WEEKLY_CHALLENGES,
  computeClanEffectiveLevel,
  computeClanWeeklyChestReward,
  DEFAULT_GUILD_DONORS,
  ensureCurrentClanWeekly,
  GUILDS_CATALOG,
  LEAGUE_LEADERS,
  LeagueLeaderDef,
  TM_BY_ID,
} from '../data/itemsCatalog';
import { tr } from '../data/i18n';
import { getTypeEffectiveness } from '../data/typeChart';
import {
  ASSET_URLS,
  computeEquippedCreatureStats,
  ELEMENT_COLORS,
  getCreatureCombatSkills,
  getPokemonAnimUrl,
  POKEMON_BY_SLUG,
} from '../data/worldData';
import { LoadedGameAssets, resolveSkillIconUrl } from '../engine/spriteLoader';

export type CompeteTab = 'league' | 'arena' | 'ranking' | 'guild' | 'clan';

interface FighterUnit {
  uid: string;
  name: string;
  slug: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  spAtk: number;
  def: number;
  spDef: number;
  vel: number;
  elements: ElementType[];
  isShiny: boolean;
  skills: SkillDef[];
  equippedItems: (string | null)[];
  berry: string | null;
  berryUsed?: boolean;
  sashUsed?: boolean;
}

interface BattleVisualFx {
  id: number;
  attackerSide: 'player' | 'enemy';
  hitSide: 'player' | 'enemy';
  skillName: string;
  element: ElementType;
  dmgText: string;
  isCrit: boolean;
  isSuper: boolean;
  isDodged: boolean;
}

interface ActiveBattle {
  mode: 'league' | 'arena';
  title: string;
  subtitle: string;
  leaderId?: string;
  rewardGold: number;
  rewardPotions?: number;
  rewardSuperPotions?: number;
  rewardAntidotes?: number;
  rewardBurnHeals?: number;
  rewardTmId?: string;
  eloGain?: number;
  playerTeam: FighterUnit[];
  playerIdx: number;
  enemyTeam: FighterUnit[];
  enemyIdx: number;
  logs: string[];
  finished: 'playing' | 'won' | 'lost';
}

interface CompeteGuildModalProps {
  assets: LoadedGameAssets;
  initialTab: CompeteTab;
  playerName: string;
  playerLevel: number;
  heroGender?: CharacterGender;
  heroOutfit?: TrainerOutfitId;
  team: CreatureInstance[];
  gold: number;
  inventory: InventoryState;
  discoveredCount: number;
  arenaState: ArenaState;
  guildState: GuildState;
  clanState: ClanState;
  currentDay: number;
  collectionDmgBonusPct?: number;
  lang?: LanguageCode;
  onBattleActiveChange?: (active: boolean) => void;
  onLeagueVictory: (leader: LeagueLeaderDef) => void;
  onArenaResult: (won: boolean, rewardGold: number, eloDelta: number, rewardStone?: EvoStoneId) => void;
  onJoinGuild: (guildId: string) => void;
  onLeaveGuild: () => void;
  onDonateGuildGold: (cost: number, expGain: number) => void;
  onClaimGuildSupply: () => void;
  onCreateClan: (draft: {
    name: string;
    tag: string;
    motto: string;
    emblem: ClanEmblemId;
    passive: ClanPassiveKind;
  }) => void;
  onJoinClan: (clan: ClanDef) => void;
  onLeaveClan: () => void;
  onDonateClanGold: (cost: number, expGain: number) => void;
  onRecruitClanMember: (trainerName: string) => void;
  onManageClanMember: (memberId: string, action: 'promote' | 'demote' | 'kick') => void;
  onClaimClanChest: () => void;
  onClaimClanWeeklyChallenge?: (challengeId: string) => void;
  onClaimClanWeeklyChest?: () => void;
  isCloudSession?: boolean;
  cloudUid?: string | null;
  cloudRankingTrainers?: CloudPublicTrainer[];
  cloudRankingLoading?: boolean;
  onRefreshCloudRanking?: () => void;
  cloudClans?: ClanDef[];
  onClose: () => void;
}

function buildEnemyFighter(slug: string, level: number, idx: number): FighterUnit {
  const sp = POKEMON_BY_SLUG[slug] ?? POKEMON_BY_SLUG.pikachu;
  const scale = 1 + level * 0.032;
  const maxHp = Math.max(70, Math.round((sp.baseStats.ps * 2.5 + level * 15) * 1.1));
  return {
    uid: `enemy-${slug}-${idx}`,
    name: sp.name,
    slug: sp.slug,
    level,
    hp: maxHp,
    maxHp,
    atk: Math.round((sp.baseStats.atk * 0.55 + level * 1.55) * scale * 0.65),
    spAtk: Math.round((sp.baseStats.spAtk * 0.55 + level * 1.55) * scale * 0.65),
    def: Math.round(sp.baseStats.def * 0.5 + level * 1.2),
    spDef: Math.round(sp.baseStats.spDef * 0.5 + level * 1.2),
    vel: Math.round(sp.baseStats.vel * 0.5 + level * 1.15),
    elements: sp.elements,
    isShiny: false,
    skills: sp.skills.slice(0, 4),
    equippedItems: [],
    berry: null,
  };
}

function buildPlayerFighters(team: CreatureInstance[]): FighterUnit[] {
  return team.map((c) => {
    const sp = POKEMON_BY_SLUG[c.speciesSlug] ?? POKEMON_BY_SLUG.scyther;
    const stats = computeEquippedCreatureStats(c, sp);
    const skills = getCreatureCombatSkills(c, sp);
    return {
      uid: c.uid,
      name: c.nickname,
      slug: c.speciesSlug,
      level: c.level,
      hp: Math.max(1, c.hp > 0 ? c.hp : c.maxHp),
      maxHp: c.maxHp,
      atk: stats.atk,
      spAtk: stats.spAtk,
      def: stats.def,
      spDef: stats.spDef,
      vel: stats.vel,
      elements: sp.elements,
      isShiny: c.isShiny,
      skills,
      equippedItems: c.equippedItems,
      berry: c.berry,
      berryUsed: false,
      sashUsed: false,
    };
  });
}

export const CompeteGuildModal: React.FC<CompeteGuildModalProps> = ({
  assets,
  initialTab,
  playerName,
  playerLevel,
  heroGender = 'male',
  heroOutfit = 'classic',
  team,
  gold,
  inventory,
  discoveredCount,
  arenaState,
  guildState,
  clanState,
  currentDay,
  collectionDmgBonusPct = 0,
  lang = 'es',
  onBattleActiveChange,
  onLeagueVictory,
  onArenaResult,
  onJoinGuild,
  onLeaveGuild,
  onDonateGuildGold,
  onClaimGuildSupply,
  onCreateClan,
  onJoinClan,
  onLeaveClan,
  onDonateClanGold,
  onRecruitClanMember,
  onManageClanMember,
  onClaimClanChest,
  onClaimClanWeeklyChallenge,
  onClaimClanWeeklyChest,
  isCloudSession = false,
  cloudUid = null,
  cloudRankingTrainers = [],
  cloudRankingLoading = false,
  onRefreshCloudRanking,
  cloudClans = [],
  onClose,
}) => {
  const [tab, setTab] = useState<CompeteTab>(initialTab);
  const [battle, setBattle] = useState<ActiveBattle | null>(null);
  const [battleControlMode, setBattleControlMode] = useState<'manual' | 'auto'>('auto');
  const [autoSpeed, setAutoSpeed] = useState<1 | 2>(1);
  const [visualFx, setVisualFx] = useState<BattleVisualFx | null>(null);
  const [showSwitchDrawer, setShowSwitchDrawer] = useState(false);
  const [preBattleSplash, setPreBattleSplash] = useState(false);

  useEffect(() => {
    onBattleActiveChange?.(battle !== null);
    return () => {
      onBattleActiveChange?.(false);
    };
  }, [battle, onBattleActiveChange]);

  useEffect(() => {
    if (!preBattleSplash) return;
    const t = window.setTimeout(() => {
      setPreBattleSplash(false);
    }, 1900);
    return () => clearTimeout(t);
  }, [preBattleSplash]);

  useEffect(() => {
    if (tab === 'ranking' && isCloudSession) {
      onRefreshCloudRanking?.();
    }
  }, [tab, isCloudSession, onRefreshCloudRanking]);

  const [clanNameInput, setClanNameInput] = useState('');
  const [clanTagInput, setClanTagInput] = useState('');
  const [clanMottoInput, setClanMottoInput] = useState('');
  const [clanEmblemInput, setClanEmblemInput] = useState<ClanEmblemId>('dragon');
  const [clanPassiveInput, setClanPassiveInput] = useState<ClanPassiveKind>('gold_hunt');
  const [showRecruitBox, setShowRecruitBox] = useState(false);
  const [recruitNameInput, setRecruitNameInput] = useState('');

  const teamPower = useMemo(() => {
    return team.reduce((acc, c) => {
      const sp = POKEMON_BY_SLUG[c.speciesSlug];
      if (!sp) return acc;
      const st = computeEquippedCreatureStats(c, sp);
      return acc + st.ps + st.atk + st.def + st.spAtk + st.spDef + st.vel;
    }, 0);
  }, [team]);

  const activeGuild = GUILDS_CATALOG.find((g) => g.id === guildState.joinedGuildId) ?? null;
  const guildDmgBonus =
    (guildState.joinedGuildId === 'vanguardia_shiny'
      ? 1.1 + guildState.guildLevel * 0.01
      : 1 + (guildState.joinedGuildId ? guildState.guildLevel * 0.01 : 0)) *
    (1 + (collectionDmgBonusPct ?? 0) / 100);

  const arenaRivals = useMemo(() => {
    const baseLv = Math.max(12, Math.round(team.reduce((s, c) => s + c.level, 0) / Math.max(1, team.length)));
    return [
      {
        id: 'rival_1',
        name: 'Entrenadora Aura',
        rank: 'Aspirante Plata',
        elo: Math.max(950, arenaState.elo - 45),
        rewardGold: 1800 + baseLv * 32,
        eloGain: 22,
        team: [
          { slug: 'gardevoir' in POKEMON_BY_SLUG ? 'gardevoir' : 'alakazam', level: Math.max(8, baseLv - 2) },
          { slug: 'blaziken' in POKEMON_BY_SLUG ? 'blaziken' : 'arcanine', level: baseLv },
        ],
      },
      {
        id: 'rival_2',
        name: 'Maestro Azul',
        rank: 'Élite Oro',
        elo: arenaState.elo + 25,
        rewardGold: 2800 + baseLv * 45,
        eloGain: 28,
        team: [
          { slug: 'pidgeot', level: baseLv },
          { slug: 'gyarados', level: baseLv + 2 },
          { slug: 'alakazam', level: baseLv + 3 },
        ],
      },
      {
        id: 'rival_3',
        name: 'Campeón Plata',
        rank: 'Gran Maestro',
        elo: arenaState.elo + 95,
        rewardGold: 3900 + baseLv * 60,
        eloGain: 36,
        team: [
          { slug: 'sneasel', level: baseLv + 3 },
          { slug: 'feraligatr', level: baseLv + 5 },
          { slug: 'tyranitar', level: baseLv + 7 },
        ],
      },
    ];
  }, [team, arenaState.elo]);

  const startLeagueBattle = (leader: LeagueLeaderDef) => {
    if (team.length === 0) return;
    const pTeam = buildPlayerFighters(team);
    const eTeam = leader.team.map((m, i) => buildEnemyFighter(m.slug, m.level, i));
    setShowSwitchDrawer(false);
    setVisualFx(null);
    setPreBattleSplash(true);
    setBattle({
      mode: 'league',
      title: `LIGA · ${leader.name}`,
      subtitle: `${leader.title} (${leader.badgeName})`,
      leaderId: leader.id,
      rewardGold: leader.rewardGold,
      rewardPotions: leader.rewardPotions,
      rewardSuperPotions: leader.rewardSuperPotions,
      rewardAntidotes: leader.rewardAntidotes,
      rewardBurnHeals: leader.rewardBurnHeals,
      rewardTmId: leader.rewardTmId,
      playerTeam: pTeam,
      playerIdx: 0,
      enemyTeam: eTeam,
      enemyIdx: 0,
      logs: [`¡${leader.name} envía a ${eTeam[0].name} Nv.${eTeam[0].level}!`],
      finished: 'playing',
    });
  };

  const startArenaBattle = (rival: (typeof arenaRivals)[number]) => {
    if (team.length === 0) return;
    const pTeam = buildPlayerFighters(team);
    const eTeam = rival.team.map((m, i) => buildEnemyFighter(m.slug, m.level, i));
    setShowSwitchDrawer(false);
    setVisualFx(null);
    setPreBattleSplash(true);
    setBattle({
      mode: 'arena',
      title: `ARENA PVP · ${rival.name}`,
      subtitle: `${rival.rank} · ${rival.elo} ELO`,
      rewardGold: rival.rewardGold,
      eloGain: rival.eloGain,
      playerTeam: pTeam,
      playerIdx: 0,
      enemyTeam: eTeam,
      enemyIdx: 0,
      logs: [`¡Combate de Arena contra ${rival.name}! Sale ${eTeam[0].name} Nv.${eTeam[0].level}.`],
      finished: 'playing',
    });
  };

  const computeTurnHit = (
    attacker: FighterUnit,
    defender: FighterUnit,
    skill: SkillDef,
    dmgBonus = 1
  ): { dmg: number; mult: number; dodged: boolean; crit: boolean } => {
    const isSureHit = skill.id === 'tm14' || skill.id === 'tm42' || skill.id === 'tm36';
    const dodgeChance = isSureHit
      ? 0
      : Math.min(
          0.38,
          Math.max(0.03, (defender.vel - attacker.vel * 0.45) / 260) +
            (defender.equippedItems.includes('item_focus_sash') ? 0.12 : 0)
        );
    if (Math.random() < dodgeChance) {
      return { dmg: 0, mult: 1, dodged: true, crit: false };
    }
    const mult = getTypeEffectiveness(skill.element, defender.elements);
    if (mult === 0) {
      return { dmg: 0, mult: 0, dodged: false, crit: false };
    }
    const off = skill.category === 'Especial' ? attacker.spAtk : attacker.atk;
    const def = skill.category === 'Especial' ? defender.spDef : defender.def;
    const stab = attacker.elements.includes(skill.element) ? 1.2 : 1.0;
    const highCritMoves = new Set(['tm05', 'tm29', 'tm40', 'hoja_afilada', 'roca_afilada', 'garra_umb']);
    const hasExpertBelt = attacker.equippedItems.includes('item_expert_belt');
    const critChance = (highCritMoves.has(skill.id) ? 0.36 : 0.16) + (hasExpertBelt ? 0.1 : 0);
    const crit = Math.random() < critChance;
    const lifeOrbMult = attacker.equippedItems.includes('item_life_orb') ? 1.28 : 1.0;
    const expertBeltMult = hasExpertBelt && mult > 1 ? 1.22 : 1.0;
    const lumResist = defender.berry === 'berry_lum' ? 0.92 : 1.0;
    const raw =
      ((skill.power * 0.65 + off * 0.9 + attacker.level * 1.6) *
        (100 / (100 + def * 0.5)) *
        stab *
        mult *
        lifeOrbMult *
        expertBeltMult *
        lumResist *
        dmgBonus *
        (crit ? 1.5 : 1) *
        (0.92 + Math.random() * 0.16));
    return { dmg: Math.max(4, Math.round(raw)), mult, dodged: false, crit };
  };

  const handleBattleMove = useCallback(
    (skillIdx: number) => {
      if (!battle || battle.finished !== 'playing') return;
      const pTeam = battle.playerTeam.map((f) => ({ ...f }));
      const eTeam = battle.enemyTeam.map((f) => ({ ...f }));
      let pIdx = battle.playerIdx;
      let eIdx = battle.enemyIdx;
      const logs = [...battle.logs];

      const pUnit = pTeam[pIdx];
      const eUnit = eTeam[eIdx];
      const pSkill = pUnit.skills[skillIdx] ?? pUnit.skills[0];
      const eSkill = eUnit.skills[Math.floor(Math.random() * eUnit.skills.length)] ?? eUnit.skills[0];

      const playerFirst = pUnit.vel >= eUnit.vel;
      let lastVisual: BattleVisualFx | null = null;

      const executePlayerStrike = () => {
        if (pUnit.hp <= 0 || eUnit.hp <= 0) return;
        const hit = computeTurnHit(pUnit, eUnit, pSkill, guildDmgBonus);
        if (hit.dodged) {
          logs.push(`💨 ¡${eUnit.name} esquivó ${pSkill.name}!`);
          lastVisual = {
            id: Date.now() + Math.random(),
            attackerSide: 'player',
            hitSide: 'enemy',
            skillName: pSkill.name,
            element: pSkill.element,
            dmgText: '¡ESQUIVADO!',
            isCrit: false,
            isSuper: false,
            isDodged: true,
          };
        } else if (hit.mult === 0) {
          logs.push(`🛡️ ${pSkill.name} no afecta a ${eUnit.name} (Inmune).`);
          lastVisual = {
            id: Date.now() + Math.random(),
            attackerSide: 'player',
            hitSide: 'enemy',
            skillName: pSkill.name,
            element: pSkill.element,
            dmgText: 'INMUNE',
            isCrit: false,
            isSuper: false,
            isDodged: true,
          };
        } else {
          eUnit.hp = Math.max(0, eUnit.hp - hit.dmg);
          const effTag = hit.mult >= 2 ? ' ¡Súper eficaz!' : hit.mult < 1 ? ' (Poco eficaz)' : '';
          logs.push(
            `⚡ ${pUnit.name} usó ${pSkill.name}: -${hit.dmg} PS${hit.crit ? ' ¡CRÍTICO!' : ''}${effTag}`
          );
          lastVisual = {
            id: Date.now() + Math.random(),
            attackerSide: 'player',
            hitSide: 'enemy',
            skillName: pSkill.name,
            element: pSkill.element,
            dmgText: `-${hit.dmg}${hit.crit ? ' ¡CRÍTICO!' : ''}`,
            isCrit: hit.crit,
            isSuper: hit.mult >= 2,
            isDodged: false,
          };
          if (pSkill.id === 'tm02' && pUnit.hp < pUnit.maxHp) {
            const drain = Math.max(4, Math.round(hit.dmg * 0.3));
            pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + drain);
            logs.push(`🌿 ${pSkill.name} drenó +${drain} PS para ${pUnit.name}.`);
          }
          if (pUnit.equippedItems.includes('item_life_orb') && pUnit.hp > 1) {
            pUnit.hp = Math.max(1, pUnit.hp - Math.round(pUnit.maxHp * 0.03));
          }
        }
        if (eUnit.hp === 0) {
          logs.push(`🏆 ¡${eUnit.name} rival debilitado!`);
        }
      };

      const executeEnemyStrike = () => {
        if (eUnit.hp <= 0 || pUnit.hp <= 0) return;
        const hit = computeTurnHit(eUnit, pUnit, eSkill, 1);
        if (hit.dodged) {
          logs.push(`💨 ¡${pUnit.name} esquivó ${eSkill.name} gracias a su VEL!`);
          if (!lastVisual) {
            lastVisual = {
              id: Date.now() + Math.random(),
              attackerSide: 'enemy',
              hitSide: 'player',
              skillName: eSkill.name,
              element: eSkill.element,
              dmgText: '¡ESQUIVADO!',
              isCrit: false,
              isSuper: false,
              isDodged: true,
            };
          }
        } else if (hit.mult === 0) {
          logs.push(`🛡️ ${pUnit.name} es inmune a ${eSkill.name}.`);
        } else {
          let finalDmg = hit.dmg;
          if (
            pUnit.hp - finalDmg <= 0 &&
            pUnit.equippedItems.includes('item_focus_sash') &&
            !pUnit.sashUsed
          ) {
            finalDmg = Math.max(0, pUnit.hp - 1);
            pUnit.sashUsed = true;
            logs.push(`🎀 ¡Banda Focus permitió a ${pUnit.name} resistir con 1 PS!`);
          }
          pUnit.hp = Math.max(0, pUnit.hp - finalDmg);
          logs.push(`💥 ${eUnit.name} usó ${eSkill.name}: -${finalDmg} PS.`);
          if (!lastVisual) {
            lastVisual = {
              id: Date.now() + Math.random(),
              attackerSide: 'enemy',
              hitSide: 'player',
              skillName: eSkill.name,
              element: eSkill.element,
              dmgText: `-${finalDmg}`,
              isCrit: hit.crit,
              isSuper: hit.mult >= 2,
              isDodged: false,
            };
          }
          if (pUnit.equippedItems.includes('item_rocky_helmet') && eUnit.hp > 0) {
            const reflect = Math.max(3, Math.round(finalDmg * 0.15));
            eUnit.hp = Math.max(0, eUnit.hp - reflect);
            logs.push(`🪨 Casco Dentado devolvió ${reflect} de daño a ${eUnit.name}.`);
          }
          if (pUnit.hp > 0 && pUnit.berry && !pUnit.berryUsed) {
            if (pUnit.berry === 'berry_sitrus' && pUnit.hp <= pUnit.maxHp * 0.45) {
              const heal = Math.round(pUnit.maxHp * 0.14);
              pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + heal);
              pUnit.berryUsed = true;
              logs.push(`🍏 Baya Zidra curó +${heal} PS a ${pUnit.name}.`);
            } else if (pUnit.berry === 'berry_oran' && pUnit.hp <= pUnit.maxHp * 0.6) {
              pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + 75);
              pUnit.berryUsed = true;
              logs.push(`🍊 Baya Aranja curó +75 PS a ${pUnit.name}.`);
            } else if (pUnit.berry === 'berry_lum' && pUnit.hp <= pUnit.maxHp * 0.38) {
              const heal = Math.round(pUnit.maxHp * 0.1);
              pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + heal);
              pUnit.berryUsed = true;
              logs.push(`🫐 Baya Ziuela restauró +${heal} PS.`);
            }
          }
        }
        if (pUnit.hp === 0) {
          logs.push(`💀 ¡${pUnit.name} cayó debilitado!`);
        }
      };

      if (playerFirst) {
        executePlayerStrike();
        executeEnemyStrike();
      } else {
        executeEnemyStrike();
        executePlayerStrike();
      }

      const fxSnap = lastVisual as BattleVisualFx | null;
      if (fxSnap) {
        setVisualFx(fxSnap);
        window.setTimeout(() => {
          setVisualFx((cur) => (cur?.id === fxSnap.id ? null : cur));
        }, 560);
      }

      if (pUnit.hp > 0 && pUnit.equippedItems.includes('item_leftovers')) {
        const heal = Math.max(5, Math.round(pUnit.maxHp * 0.06));
        pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + heal);
      }

      let finished: ActiveBattle['finished'] = 'playing';
      if (eUnit.hp === 0) {
        const nextE = eTeam.findIndex((f) => f.hp > 0);
        if (nextE === -1) {
          finished = 'won';
          logs.push(`🎉 ¡VICTORIA! Recompensa obtenida: +${battle.rewardGold.toLocaleString('es-ES')} Oro.`);
          if (battle.mode === 'league' && battle.leaderId) {
            const leader = LEAGUE_LEADERS.find((l) => l.id === battle.leaderId);
            if (leader) onLeagueVictory(leader);
          } else {
            let rewardStone: EvoStoneId | undefined;
            if (Math.random() < 0.65) {
              const standardStones = EVO_STONE_ORDER.filter((s) => s !== 'stone_shiny');
              rewardStone =
                Math.random() < 0.12
                  ? 'stone_shiny'
                  : standardStones[Math.floor(Math.random() * standardStones.length)];
              logs.push(`💎 ¡Drop de Arena: +1 ${EVO_STONES_CATALOG[rewardStone].name}!`);
            }
            onArenaResult(true, battle.rewardGold, battle.eloGain ?? 25, rewardStone);
          }
        } else {
          eIdx = nextE;
          logs.push(`➡️ El rival envía a ${eTeam[nextE].name} Nv.${eTeam[nextE].level}.`);
        }
      }

      if (finished === 'playing' && pUnit.hp === 0) {
        const nextP = pTeam.findIndex((f) => f.hp > 0);
        if (nextP === -1) {
          finished = 'lost';
          logs.push('❌ Tu equipo ha sido derrotado en combate.');
          if (battle.mode === 'arena') {
            onArenaResult(false, 0, -12);
          }
        } else {
          pIdx = nextP;
          logs.push(`➡️ ¡Adelante ${pTeam[nextP].name}!`);
        }
      }

      setBattle({
        ...battle,
        playerTeam: pTeam,
        playerIdx: pIdx,
        enemyTeam: eTeam,
        enemyIdx: eIdx,
        logs: logs.slice(-8),
        finished,
      });
    },
    [battle, guildDmgBonus, onLeagueVictory, onArenaResult]
  );

  const handleBattleMoveRef = useRef(handleBattleMove);
  handleBattleMoveRef.current = handleBattleMove;

  // Auto-combat simulation inside the Arena PvP / League stage when Automático is active
  useEffect(() => {
    if (!battle || battle.finished !== 'playing' || battleControlMode !== 'auto' || preBattleSplash) {
      return;
    }
    const delayMs = autoSpeed === 2 ? 950 : 1450;
    const timer = window.setTimeout(() => {
      const activeP = battle.playerTeam[battle.playerIdx];
      const activeE = battle.enemyTeam[battle.enemyIdx];
      if (!activeP || !activeE) return;
      let bestIdx = 0;
      let bestScore = -1;
      activeP.skills.forEach((sk, idx) => {
        const eff = getTypeEffectiveness(sk.element, activeE.elements);
        const stab = activeP.elements.includes(sk.element) ? 1.2 : 1.0;
        const score = (sk.power || 35) * eff * stab;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = idx;
        }
      });
      handleBattleMoveRef.current(bestIdx);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [battle, battleControlMode, autoSpeed, preBattleSplash]);

  const handleBattleSwitch = (newIdx: number) => {
    if (!battle || battle.finished !== 'playing') return;
    if (newIdx === battle.playerIdx || battle.playerTeam[newIdx].hp <= 0) return;
    setShowSwitchDrawer(false);
    setBattle({
      ...battle,
      playerIdx: newIdx,
      logs: [...battle.logs.slice(-7), `🔄 Cambias a ${battle.playerTeam[newIdx].name}!`],
    });
  };

  const leaderboard = useMemo(() => {
    const playerAce = team[0]?.speciesSlug ?? 'pikachu';
    const playerAceShiny = Boolean(team[0]?.isShiny);
    type LeaderboardRow = {
      key: string;
      name: string;
      isPlayer: boolean;
      level: number;
      power: number;
      badges: number;
      elo: number;
      dex: number;
      gender: CharacterGender;
      outfit: TrainerOutfitId;
      aceSlug: string;
      aceShiny?: boolean;
      clanTag?: string;
    };

    const playerEntry: LeaderboardRow = {
      key: cloudUid ?? `local:${playerName}`,
      name: playerName,
      isPlayer: true,
      level: playerLevel,
      power: teamPower,
      badges: arenaState.defeatedLeaderIds.length,
      elo: arenaState.elo,
      dex: discoveredCount,
      gender: heroGender,
      outfit: heroOutfit,
      aceSlug: playerAce,
      aceShiny: playerAceShiny,
      clanTag: clanState.activeClan?.tag,
    };

    if (isCloudSession) {
      const normalizedSelfName = playerName.trim().toLowerCase();
      const cloudEntries: LeaderboardRow[] = cloudRankingTrainers
        .filter(
          (t) =>
            (!cloudUid || t.uid !== cloudUid) &&
            t.playerName.trim().toLowerCase() !== normalizedSelfName
        )
        .map((t) => ({
          key: t.uid,
          name: t.playerName,
          isPlayer: false,
          level: Math.max(1, t.playerLevel),
          power: t.teamPower ?? Math.max(t.trainerRankScore * 2, t.playerLevel * 45),
          badges: t.badgesCount ?? 0,
          elo: t.arenaElo ?? 1000,
          dex: t.dexCount ?? 0,
          gender: t.heroGender,
          outfit: (t.heroOutfit as TrainerOutfitId) || 'classic',
          aceSlug: t.aceSlug && t.aceSlug in POKEMON_BY_SLUG ? t.aceSlug : 'pikachu',
          aceShiny: Boolean(t.aceShiny),
          clanTag: t.clanTag,
        }));
      return [playerEntry, ...cloudEntries].sort(
        (a, b) => b.elo + b.power * 0.08 - (a.elo + a.power * 0.08)
      );
    }

    // Keep Ranking Global clean with real cloud players only (no hardcoded NPCs)
    return [playerEntry];
  }, [
    playerName,
    playerLevel,
    teamPower,
    arenaState.defeatedLeaderIds.length,
    arenaState.elo,
    discoveredCount,
    heroGender,
    heroOutfit,
    team,
    clanState.activeClan?.tag,
    isCloudSession,
    cloudUid,
    cloudRankingTrainers,
  ]);

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="modal-frame w-full max-w-[1040px] max-h-[90vh] rounded-2xl overflow-hidden flex flex-col">
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-cyan-500/40 overflow-hidden shrink-0">
          <img
            src={ASSET_URLS.atlasBannerMeadow}
            alt="Competición y Gremio"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061830] via-[#061830]/90 to-transparent" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-slate-950/90 border-2 border-amber-400 flex items-center justify-center p-1 overflow-hidden shrink-0">
              <img
                src={
                  tab === 'guild'
                    ? assets.dockIconUrls.sub_guild
                    : tab === 'clan'
                      ? assets.dockIconUrls.sub_clan
                      : tab === 'ranking'
                        ? assets.dockIconUrls.sub_ranking
                        : tab === 'arena'
                          ? assets.dockIconUrls.sub_arena
                          : assets.dockIconUrls.sub_league
                }
                alt={tab}
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-base text-white leading-tight">
                COMPETICIÓN POKEIDLEVE · LIGA, ARENA, GREMIO Y CLAN
              </h2>
              <p className="text-[11px] text-slate-300">
                Medallas: {arenaState.defeatedLeaderIds.length}/8 · ELO Arena: {arenaState.elo} · Poder Equipo: {teamPower.toLocaleString('es-ES')}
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

        {/* Tab Bar */}
        <div className="px-5 py-2.5 bg-[#051122] border-b border-cyan-500/25 flex flex-wrap items-center gap-2 shrink-0">
          {(
            [
              { id: 'league', label: 'Liga Pokémon (8)', iconUrl: assets.dockIconUrls.sub_league },
              { id: 'arena', label: 'Arena PvP', iconUrl: assets.dockIconUrls.sub_arena },
              { id: 'ranking', label: 'Ranking Global', iconUrl: assets.dockIconUrls.sub_ranking },
              { id: 'guild', label: 'Gremio', iconUrl: assets.dockIconUrls.sub_guild },
              { id: 'clan', label: 'Clan (Máx. 30)', iconUrl: assets.dockIconUrls.sub_clan },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setBattle(null);
                setTab(item.id);
              }}
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                tab === item.id
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400'
              }`}
            >
              <img src={item.iconUrl} alt={item.label} className="w-4 h-4 object-contain" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#061529]">
          {/* Active Arena / League Visual Battle Screen */}
          {battle ? (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-extrabold text-base text-amber-300">{battle.title}</h3>
                  <p className="text-xs text-slate-300">{battle.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Manual / Automatic Toggle */}
                  <div className="flex items-center rounded-lg bg-slate-950 border border-cyan-500/40 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setBattleControlMode('manual')}
                      className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                        battleControlMode === 'manual'
                          ? 'bg-cyan-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Hand className="w-3 h-3" />
                      <span>{tr(lang, 'Manual')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBattleControlMode('auto')}
                      className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                        battleControlMode === 'auto'
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Bot className="w-3 h-3" />
                      <span>{tr(lang, 'Automático')}</span>
                    </button>
                  </div>

                  {battleControlMode === 'auto' && (
                    <button
                      type="button"
                      onClick={() => setAutoSpeed((s) => (s === 1 ? 2 : 1))}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-amber-400/50 text-[11px] font-mono-num font-extrabold text-amber-300 hover:bg-slate-800 cursor-pointer"
                    >
                      x{autoSpeed}
                    </button>
                  )}

                  <button
                    onClick={() => setBattle(null)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    {battle.finished === 'playing' ? 'Retirarse' : 'Volver'}
                  </button>
                </div>
              </div>

              {/* Arena Visual Battlefield Stage */}
              {(() => {
                const p = battle.playerTeam[battle.playerIdx];
                const e = battle.enemyTeam[battle.enemyIdx];
                const pPct = Math.max(0, Math.min(100, Math.round((p.hp / p.maxHp) * 100)));
                const ePct = Math.max(0, Math.min(100, Math.round((e.hp / e.maxHp) * 100)));
                const playerLunging = visualFx?.attackerSide === 'player';
                const enemyLunging = visualFx?.attackerSide === 'enemy';
                const playerHit = visualFx?.hitSide === 'player' && !visualFx.isDodged;
                const enemyHit = visualFx?.hitSide === 'enemy' && !visualFx.isDodged;
                const fxColor = visualFx ? ELEMENT_COLORS[visualFx.element].hex : '#22d3ee';

                return (
                  <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden border-2 border-cyan-400/60 bg-[#040b18] shadow-[0_14px_40px_rgba(0,0,0,0.65)] select-none">
                    {/* Rectangular Arena Battleground */}
                    <img
                      src={assets.arenaStageUrl}
                      alt="Arena PvP"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/45" />

                    {/* Comic Rivalry Pre-Battle Splash */}
                    {preBattleSplash ? (
                      <div className="absolute inset-0 z-40 overflow-hidden bg-slate-950 flex items-center justify-between px-4 sm:px-8">
                        <img
                          src={assets.arenaComicVsUrl}
                          alt="Rivalidad Cómic"
                          className="absolute inset-0 w-full h-full object-cover opacity-90"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-950/75 via-transparent to-rose-950/75" />

                        {/* Left Challenger (Player Pokémon facing right) */}
                        <div className="relative z-10 flex flex-col items-center animate-comic-left w-[36%]">
                          <div className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center">
                            <div className="absolute inset-2 rounded-full bg-cyan-400/30 blur-xl" />
                            <img
                              src={getPokemonAnimUrl(p.slug, p.isShiny)}
                              alt={p.name}
                              className="relative w-full h-full object-contain -scale-x-100 drop-shadow-[0_10px_18px_rgba(0,0,0,0.95)]"
                            />
                          </div>
                          <div className="mt-1 px-3 py-1 rounded-lg bg-slate-950/90 border border-cyan-400 text-center shadow-lg">
                            <div className="font-display font-extrabold text-xs sm:text-sm text-cyan-300 uppercase tracking-wide truncate max-w-[140px]">
                              {p.name}
                            </div>
                            <div className="text-[10px] font-bold text-white">
                              {playerName} · Nv.{p.level}
                            </div>
                          </div>
                        </div>

                        {/* Center Comic VS */}
                        <div className="relative z-20 flex flex-col items-center animate-comic-vs">
                          <div className="px-4 py-2 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-500 to-rose-600 border-4 border-slate-950 shadow-[0_0_30px_rgba(251,191,36,0.9)] -skew-x-12">
                            <span className="font-display font-black text-2xl sm:text-4xl text-slate-950 tracking-tighter drop-shadow">
                              VS
                            </span>
                          </div>
                          <span className="mt-2 px-2.5 py-0.5 rounded bg-slate-950/85 border border-amber-400/60 text-[10px] font-extrabold text-amber-200 uppercase tracking-widest">
                            ¡Duelo Pokémon!
                          </span>
                        </div>

                        {/* Right Rival (Enemy Pokémon facing left) */}
                        <div className="relative z-10 flex flex-col items-center animate-comic-right w-[36%]">
                          <div className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center">
                            <div className="absolute inset-2 rounded-full bg-rose-500/30 blur-xl" />
                            <img
                              src={getPokemonAnimUrl(e.slug, e.isShiny)}
                              alt={e.name}
                              className="relative w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.95)]"
                            />
                          </div>
                          <div className="mt-1 px-3 py-1 rounded-lg bg-slate-950/90 border border-rose-400 text-center shadow-lg">
                            <div className="font-display font-extrabold text-xs sm:text-sm text-rose-300 uppercase tracking-wide truncate max-w-[140px]">
                              {e.name}
                            </div>
                            <div className="text-[10px] font-bold text-white">
                              Rival · Nv.{e.level}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPreBattleSplash(false)}
                          className="absolute bottom-2.5 right-3 z-30 px-3 py-1 rounded-lg bg-slate-950/90 border border-amber-400/70 text-[11px] font-extrabold text-amber-200 hover:bg-slate-900 cursor-pointer"
                        >
                          Saltar VS →
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* Top-Left Player Status HUD */}
                        <div className="absolute top-3 left-3 z-20 w-[44%] max-w-[270px] rounded-xl bg-slate-950/85 backdrop-blur-sm border border-cyan-400/60 px-3 py-2">
                          <div className="flex items-center justify-between gap-1 text-xs">
                            <span className="font-display font-extrabold text-amber-300 truncate">{p.name}</span>
                            <span className="font-mono-num font-bold text-white shrink-0">Nv.{p.level}</span>
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            {p.elements.map((el) => (
                              <span key={el} className={`px-1 py-0.5 rounded text-[8px] font-bold text-white ${ELEMENT_COLORS[el].bg}`}>
                                {el}
                              </span>
                            ))}
                            <span className="ml-auto font-mono-num text-[9px] text-cyan-200 flex items-center gap-0.5">
                              <Wind className="w-2.5 h-2.5" /> {p.vel}
                            </span>
                          </div>
                          <div className="h-3.5 mt-1.5 rounded bg-slate-900 border border-slate-700 overflow-hidden relative flex items-center justify-center">
                            <div className="absolute inset-y-0 left-0 bg-emerald-500 transition-all duration-300" style={{ width: `${pPct}%` }} />
                            <span className="relative z-10 font-mono-num text-[9px] font-extrabold text-white drop-shadow">
                              {p.hp} / {p.maxHp} PS
                            </span>
                          </div>
                          <div className="text-[9px] font-mono-num text-cyan-300 mt-1">
                            Equipo: {battle.playerTeam.filter((f) => f.hp > 0).length}/{battle.playerTeam.length} vivos
                          </div>
                        </div>

                        {/* Top-Right Enemy Status HUD */}
                        <div className="absolute top-3 right-3 z-20 w-[44%] max-w-[270px] rounded-xl bg-slate-950/85 backdrop-blur-sm border border-rose-400/60 px-3 py-2">
                          <div className="flex items-center justify-between gap-1 text-xs">
                            <span className="font-display font-extrabold text-white truncate">{e.name}</span>
                            <span className="font-mono-num font-bold text-amber-300 shrink-0">Nv.{e.level}</span>
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            {e.elements.map((el) => (
                              <span key={el} className={`px-1 py-0.5 rounded text-[8px] font-bold text-white ${ELEMENT_COLORS[el].bg}`}>
                                {el}
                              </span>
                            ))}
                            <span className="ml-auto font-mono-num text-[9px] text-rose-200 flex items-center gap-0.5">
                              <Wind className="w-2.5 h-2.5" /> {e.vel}
                            </span>
                          </div>
                          <div className="h-3.5 mt-1.5 rounded bg-slate-900 border border-slate-700 overflow-hidden relative flex items-center justify-center">
                            <div className="absolute inset-y-0 left-0 bg-rose-500 transition-all duration-300" style={{ width: `${ePct}%` }} />
                            <span className="relative z-10 font-mono-num text-[9px] font-extrabold text-white drop-shadow">
                              {e.hp} / {e.maxHp} PS
                            </span>
                          </div>
                          <div className="text-[9px] font-mono-num text-rose-300 mt-1 text-right">
                            Rival: {battle.enemyTeam.filter((f) => f.hp > 0).length}/{battle.enemyTeam.length} vivos
                          </div>
                        </div>

                        {/* Left Fighter (Player - Flipped to face Rival + Continuous Zig-Zag movement) */}
                        <div
                          className={`absolute left-[14%] sm:left-[18%] bottom-[13%] z-10 flex flex-col items-center ${
                            battle.finished === 'playing' ? 'animate-arena-zigzag-left' : ''
                          }`}
                        >
                          <div
                            className={`w-24 sm:w-28 h-24 sm:h-28 relative flex items-center justify-center transition-all duration-300 ${
                              playerLunging ? 'translate-x-12 -translate-y-2 scale-115' : ''
                            } ${playerHit ? '-translate-x-3 brightness-150 scale-95' : ''}`}
                          >
                            <img
                              src={getPokemonAnimUrl(p.slug, p.isShiny)}
                              alt={p.name}
                              className="w-full h-full object-contain pixelated -scale-x-100 drop-shadow-[0_10px_14px_rgba(0,0,0,0.85)]"
                            />
                            {playerHit && (
                              <div
                                className="absolute inset-0 rounded-full animate-ping opacity-60"
                                style={{ backgroundColor: fxColor }}
                              />
                            )}
                          </div>
                        </div>

                        {/* Right Fighter (Enemy - Continuous Counter Zig-Zag movement) */}
                        <div
                          className={`absolute right-[14%] sm:right-[18%] bottom-[16%] z-10 flex flex-col items-center ${
                            battle.finished === 'playing' ? 'animate-arena-zigzag-right' : ''
                          }`}
                        >
                          <div
                            className={`w-24 sm:w-28 h-24 sm:h-28 relative flex items-center justify-center transition-all duration-300 ${
                              enemyLunging ? '-translate-x-12 translate-y-2 scale-115' : ''
                            } ${enemyHit ? 'translate-x-3 brightness-150 scale-95' : ''}`}
                          >
                            <img
                              src={getPokemonAnimUrl(e.slug, e.isShiny)}
                              alt={e.name}
                              className="w-full h-full object-contain pixelated drop-shadow-[0_10px_14px_rgba(0,0,0,0.85)]"
                            />
                            {enemyHit && (
                              <div
                                className="absolute inset-0 rounded-full animate-ping opacity-60"
                                style={{ backgroundColor: fxColor }}
                              />
                            )}
                          </div>
                        </div>

                        {/* Active Attack Beam / Floating Damage Callout inside Arena */}
                        {visualFx && (
                          <>
                            <div className="absolute inset-x-[24%] bottom-[34%] z-20 pointer-events-none flex items-center justify-center">
                              <div
                                className="h-2.5 w-full rounded-full opacity-90 animate-pulse shadow-[0_0_24px_currentColor]"
                                style={{
                                  background: `linear-gradient(90deg, transparent, ${fxColor}, #ffffff, ${fxColor}, transparent)`,
                                  color: fxColor,
                                }}
                              />
                            </div>
                            <div
                              className={`absolute bottom-[46%] z-30 pointer-events-none px-3 py-1 rounded-xl bg-slate-950/90 border-2 shadow-lg animate-bounce text-center ${
                                visualFx.hitSide === 'enemy' ? 'right-[14%] sm:right-[19%]' : 'left-[14%] sm:left-[19%]'
                              }`}
                              style={{ borderColor: fxColor }}
                            >
                              <div className="text-[10px] font-bold text-slate-200 flex items-center justify-center gap-1">
                                <Zap className="w-3 h-3" style={{ color: fxColor }} />
                                <span>{visualFx.skillName}</span>
                              </div>
                              <div
                                className={`font-mono-num text-xs font-extrabold ${
                                  visualFx.isCrit
                                    ? 'text-amber-300'
                                    : visualFx.isSuper
                                      ? 'text-emerald-300'
                                      : visualFx.isDodged
                                        ? 'text-cyan-300'
                                        : 'text-rose-300'
                                }`}
                              >
                                {visualFx.dmgText}
                              </div>
                            </div>
                          </>
                        )}

                        {/* Mode Status Pill */}
                        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-slate-950/85 border border-cyan-500/40 text-[10px] font-bold text-slate-200 whitespace-nowrap">
                          {battle.finished === 'playing'
                            ? battleControlMode === 'auto'
                              ? `Simulación Automática x${autoSpeed} en curso...`
                              : 'Modo Manual · Elige tu ataque abajo'
                            : battle.finished === 'won'
                              ? '¡Combate finalizado · Victoria!'
                              : 'Combate finalizado · Derrota'}
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}

              {/* Combat Log */}
              <div className="p-3 rounded-xl bg-slate-950/85 border border-cyan-500/30 space-y-1 text-xs max-h-28 overflow-y-auto">
                {battle.logs.map((line, i) => (
                  <div key={i} className="text-slate-200">{line}</div>
                ))}
              </div>

              {/* Action Moves & Switch */}
              {battle.finished === 'playing' ? (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {battle.playerTeam[battle.playerIdx].skills.map((sk, idx) => {
                      const enemyEls = battle.enemyTeam[battle.enemyIdx].elements;
                      const mult = getTypeEffectiveness(sk.element, enemyEls);
                      const effBadge =
                        mult === 0
                          ? 'Inmune x0'
                          : mult >= 2
                            ? `x${mult} Eficaz`
                            : mult < 1
                              ? `x${mult} Débil`
                              : 'x1';
                      return (
                        <button
                          key={`${sk.id}-${idx}`}
                          disabled={battleControlMode === 'auto'}
                          onClick={() => handleBattleMove(idx)}
                          className="p-2.5 rounded-xl bg-[#0a2140] hover:bg-sky-900/70 disabled:opacity-70 border border-cyan-500/40 hover:border-amber-300 flex items-center gap-2.5 text-left cursor-pointer disabled:cursor-default transition-all"
                        >
                          <img
                            src={resolveSkillIconUrl(assets, sk.id, sk.element)}
                            alt={sk.name}
                            className="w-9 h-9 object-cover rounded-lg shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs text-white truncate">{sk.name}</span>
                              {sk.isTm && (
                                <span className="px-1 rounded bg-cyan-500 text-slate-950 text-[8px] font-extrabold">
                                  MT
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between text-[10px] mt-0.5">
                              <span className={ELEMENT_COLORS[sk.element].text}>{sk.element} · P{sk.power}</span>
                              <span
                                className={
                                  mult >= 2
                                    ? 'text-emerald-300 font-bold'
                                    : mult === 0 || mult < 1
                                      ? 'text-rose-300 font-bold'
                                      : 'text-slate-400'
                                }
                              >
                                {effBadge}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setShowSwitchDrawer((v) => !v)}
                      className="px-3.5 py-2 rounded-lg bg-slate-900 border border-cyan-500/50 text-xs font-bold text-cyan-200 hover:text-white cursor-pointer"
                    >
                      {showSwitchDrawer ? 'Ocultar Equipo' : 'Cambiar Pokémon Activo'}
                    </button>
                  </div>

                  {showSwitchDrawer && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {battle.playerTeam.map((f, idx) => (
                        <button
                          key={f.uid}
                          disabled={f.hp <= 0 || idx === battle.playerIdx}
                          onClick={() => handleBattleSwitch(idx)}
                          className="p-2 rounded-lg bg-slate-950 border border-slate-700 hover:border-cyan-400 disabled:opacity-45 flex items-center gap-2 text-left cursor-pointer"
                        >
                          <img src={getPokemonAnimUrl(f.slug, f.isShiny)} alt={f.name} className="w-8 h-8 object-contain pixelated" />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-white truncate">{f.name}</div>
                            <div className="text-[10px] font-mono-num text-emerald-300">
                              {f.hp}/{f.maxHp} PS
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-400/60 flex items-center justify-between">
                  <div className="text-sm font-bold text-amber-200">
                    {battle.finished === 'won'
                      ? '¡Combate ganado! Recompensas acreditadas en tu cuenta.'
                      : 'Cura tu equipo en Villa Brisa o ajusta tus MTs y vuelve a intentarlo.'}
                  </div>
                  <button
                    onClick={() => setBattle(null)}
                    className="px-4 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    Continuar
                  </button>
                </div>
              )}
            </div>
          ) : tab === 'league' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {LEAGUE_LEADERS.map((leader) => {
                const defeated = arenaState.defeatedLeaderIds.includes(leader.id);
                const tm = TM_BY_ID[leader.rewardTmId];
                return (
                  <div
                    key={leader.id}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 ${
                      defeated
                        ? 'bg-emerald-950/25 border-emerald-500/50'
                        : 'bg-[#0a2140] border-cyan-500/35'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num text-xs font-bold text-amber-300">#{leader.order}</span>
                          <span className="font-display font-extrabold text-sm text-white">{leader.name}</span>
                          {defeated && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-600/80 text-[10px] font-bold text-white flex items-center gap-1">
                              <Check className="w-3 h-3" /> {leader.badgeName}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5">
                          {leader.title} · Nv. Rec. {leader.recommendedLevel}
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${ELEMENT_COLORS[leader.specialty].bg}`}>
                        {leader.specialty}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {leader.team.map((m) => (
                        <div key={m.slug} className="px-2 py-1 rounded-lg bg-slate-950/75 border border-slate-700 flex items-center gap-1.5">
                          <img src={getPokemonAnimUrl(m.slug)} alt={m.slug} className="w-7 h-7 object-contain pixelated" />
                          <span className="text-[10px] font-mono-num text-slate-200">Nv.{m.level}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cyan-500/20 text-[11px]">
                      <div className="flex items-center flex-wrap gap-2 text-amber-200 font-mono-num">
                        <span className="flex items-center gap-1">
                          <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                          {leader.rewardGold.toLocaleString('es-ES')}
                        </span>
                        <span className="flex items-center gap-1 text-emerald-300" title="Pociones Curativas">
                          <img src={assets.itemUrls.potion} alt="Poción" className="w-4 h-4 object-contain" />
                          +{leader.rewardPotions}
                        </span>
                        <span className="flex items-center gap-1 text-sky-300" title="Súper Pociones">
                          <img src={assets.itemUrls.super_potion} alt="Súper Poción" className="w-4 h-4 object-contain" />
                          +{leader.rewardSuperPotions}
                        </span>
                        <span className="flex items-center gap-1 text-purple-300" title="Antídotos">
                          <img src={assets.statusHealUrls.antidote} alt="Antídoto" className="w-4 h-4 object-contain" />
                          +{leader.rewardAntidotes}
                        </span>
                        <span className="flex items-center gap-1 text-orange-300" title="Antiquemaduras">
                          <img src={assets.statusHealUrls.burn_heal} alt="Antiquemadura" className="w-4 h-4 object-contain" />
                          +{leader.rewardBurnHeals}
                        </span>
                        {tm && <span className="text-cyan-300 font-bold">{tm.code}</span>}
                      </div>
                      <button
                        disabled={team.length === 0}
                        onClick={() => startLeagueBattle(leader)}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        {defeated ? 'Revancha' : 'Desafiar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : tab === 'arena' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-cyan-300">CLASIFICACIÓN EN ARENA PVP</div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    ELO Actual: <span className="text-amber-300 font-mono-num">{arenaState.elo}</span> · Victorias:{' '}
                    <span className="text-emerald-300 font-mono-num">{arenaState.wins}</span> · Derrotas:{' '}
                    <span className="text-rose-300 font-mono-num">{arenaState.losses}</span> · Racha:{' '}
                    <span className="text-cyan-300 font-mono-num">{arenaState.streak}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1">
                    Usa tus MTs, Bayas, Objetos Equipados y Tabla de Tipos dentro de la Arena PvP
                  </div>
                </div>

                {/* Pre-battle Battle Mode Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-300">Modo de Combate:</span>
                  <div className="flex items-center rounded-lg bg-slate-950 border border-cyan-500/40 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setBattleControlMode('manual')}
                      className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                        battleControlMode === 'manual'
                          ? 'bg-cyan-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Hand className="w-3 h-3" />
                      <span>Manual</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBattleControlMode('auto')}
                      className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                        battleControlMode === 'auto'
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Bot className="w-3 h-3" />
                      <span>Automático</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Arena Preview Banner */}
              <div className="relative h-28 rounded-xl overflow-hidden border border-cyan-500/35 bg-[#040b18]">
                <img
                  src={assets.arenaStageUrl}
                  alt="Estadio Arena PvP"
                  className="w-full h-full object-contain object-center opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#061529]/90 via-[#061529]/45 to-[#061529]/85 flex items-center justify-between px-5">
                  <div>
                    <div className="text-[10px] font-extrabold tracking-wider text-amber-300 uppercase">
                      ESTADIO OFICIAL POKEIDLEVE
                    </div>
                    <div className="font-display font-extrabold text-base text-white">
                      Arena PvP · Oro, ELO y Piedras Evolutivas
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-slate-950/80 border border-cyan-400/50 text-xs font-bold text-cyan-200 hidden sm:inline-block">
                    Escoge un rival abajo para entrar a la Arena
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {arenaRivals.map((rival) => (
                  <div
                    key={rival.id}
                    className="p-4 rounded-xl bg-[#0a2140] border border-cyan-500/35 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-sm text-white">{rival.name}</span>
                        <span className="font-mono-num text-xs font-bold text-amber-300">{rival.elo} ELO</span>
                      </div>
                      <div className="text-[11px] text-cyan-300 font-semibold">{rival.rank}</div>
                      <div className="text-[10px] text-emerald-300 font-bold mt-0.5">
                        Posible drop: Piedra Evolutiva
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {rival.team.map((m) => (
                        <div key={m.slug} className="px-2 py-1 rounded bg-slate-950/75 border border-slate-700 flex items-center gap-1">
                          <img src={getPokemonAnimUrl(m.slug)} alt={m.slug} className="w-7 h-7 object-contain pixelated" />
                          <span className="font-mono-num text-[10px] text-slate-200">Nv.{m.level}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-cyan-500/20 text-xs">
                      <span className="font-mono-num text-amber-300 font-bold">
                        +{rival.rewardGold.toLocaleString('es-ES')} Oro · +{rival.eloGain} ELO
                      </span>
                      <button
                        disabled={team.length === 0}
                        onClick={() => startArenaBattle(rival)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        Combatir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === 'ranking' ? (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-[#092140] via-[#0d2d57] to-[#092140] border border-cyan-500/35 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-200 min-w-0">
                  <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    {isCloudSession ? (
                      <>
                        Clasificación real en la nube según <strong className="text-amber-300">ELO de Arena</strong>,{' '}
                        <strong className="text-cyan-300">Poder de Equipo</strong>, Medallas y Pokédex.
                      </>
                    ) : (
                      <>
                        Modo invitado: inicia sesión con <strong className="text-emerald-300">Google</strong> para competir en el Ranking Global real con otros entrenadores.
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isCloudSession && onRefreshCloudRanking && (
                    <button
                      type="button"
                      disabled={cloudRankingLoading}
                      onClick={onRefreshCloudRanking}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-200 font-bold text-[11px] flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${cloudRankingLoading ? 'animate-spin' : ''}`} />
                      <span>{cloudRankingLoading ? 'Cargando...' : 'Actualizar'}</span>
                    </button>
                  )}
                  <span className="font-mono-num text-[11px] font-bold text-cyan-200 px-2.5 py-0.5 rounded bg-slate-950/75 border border-cyan-500/30">
                    Tu puesto: #{leaderboard.findIndex((r) => r.isPlayer) + 1} / {leaderboard.length}
                  </span>
                </div>
              </div>

              {/* Top 3 Podium with Custom Numbered Medal Icons + Trainer & Ace Showcase */}
              <div
                className={`grid gap-3 items-end pt-1 ${
                  leaderboard.length === 1
                    ? 'grid-cols-1 max-w-md mx-auto'
                    : leaderboard.length === 2
                      ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
                      : 'grid-cols-1 sm:grid-cols-3'
                }`}
              >
                {leaderboard.slice(0, 3).map((row, idx) => {
                  const rankNum = (idx + 1) as 1 | 2 | 3;
                  const medalUrl = assets.rankMedalUrls[rankNum];
                  const trainerPortrait =
                    assets.heroOutfitPortraits?.[row.outfit]?.[row.gender] ??
                    assets.heroPortraitUrls[row.gender];
                  const podiumMeta =
                    idx === 0
                      ? {
                          badge: 'CAMPEÓN #1',
                          ring: 'border-amber-400/85 bg-gradient-to-b from-amber-950/65 via-[#0b2345] to-[#071730] shadow-[0_0_26px_rgba(251,191,36,0.22)] sm:order-2 sm:-mt-3',
                          pill: 'bg-amber-400 text-slate-950',
                          iconColor: 'text-amber-300',
                        }
                      : idx === 1
                        ? {
                            badge: 'PLATA #2',
                            ring: 'border-slate-300/70 bg-gradient-to-b from-slate-800/55 via-[#0a2140] to-[#071730] sm:order-1',
                            pill: 'bg-slate-300 text-slate-950',
                            iconColor: 'text-slate-200',
                          }
                        : {
                            badge: 'BRONCE #3',
                            ring: 'border-orange-400/70 bg-gradient-to-b from-orange-950/55 via-[#0a2140] to-[#071730] sm:order-3',
                            pill: 'bg-orange-400 text-slate-950',
                            iconColor: 'text-orange-300',
                          };
                  return (
                    <div
                      key={row.key}
                      className={`p-3.5 rounded-xl border-2 flex flex-col gap-2.5 transition-all ${podiumMeta.ring} ${
                        row.isPlayer ? 'ring-2 ring-cyan-300' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded font-mono-num text-[10px] font-extrabold ${podiumMeta.pill}`}>
                          {podiumMeta.badge}
                        </span>
                        {idx === 0 ? (
                          <Crown className={`w-4 h-4 ${podiumMeta.iconColor}`} />
                        ) : (
                          <Award className={`w-4 h-4 ${podiumMeta.iconColor}`} />
                        )}
                      </div>

                      {/* Sculpted Rank Medal + Trainer Character + Ace Preview */}
                      <div className="relative rounded-xl bg-slate-950/75 border border-white/10 p-2.5 flex items-center justify-between gap-2">
                        <div className="w-14 h-14 shrink-0 flex items-center justify-center">
                          <img
                            src={medalUrl}
                            alt={`Medalla #${rankNum}`}
                            className="w-14 h-14 object-contain drop-shadow-[0_4px_12px_rgba(251,191,36,0.4)]"
                          />
                        </div>

                        <div className="flex items-end justify-center gap-1 flex-1">
                          <img
                            src={trainerPortrait}
                            alt={row.name}
                            className="w-14 h-14 object-contain pixelated drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
                          />
                          <img
                            src={getPokemonAnimUrl(row.aceSlug, row.aceShiny)}
                            alt={row.aceSlug}
                            className="w-12 h-12 object-contain pixelated drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="font-display font-extrabold text-sm text-white flex items-center gap-1.5 truncate">
                          {row.clanTag && (
                            <span className="font-mono-num px-1 py-0.5 rounded bg-slate-950 border border-amber-400/50 text-amber-300 text-[9px] shrink-0">
                              [{row.clanTag}]
                            </span>
                          )}
                          <span className="truncate">{row.name}</span>
                          {row.isPlayer && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 text-[9px] font-extrabold shrink-0">
                              TÚ
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-300 font-mono-num mt-0.5">
                          Nv.{row.level} · {row.badges}/8 Medallas · {row.dex} Dex
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono-num text-xs">
                        <span className="font-extrabold text-amber-300">{row.elo} ELO</span>
                        <span className="font-bold text-cyan-200">{row.power.toLocaleString('es-ES')} Pod.</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Ranked Ladder (#4+) */}
              {leaderboard.length > 3 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider px-1">
                    Clasificación General
                  </div>
                  {leaderboard.slice(3).map((row, offset) => {
                    const rankPos = offset + 4;
                    const trainerPortrait =
                      assets.heroOutfitPortraits?.[row.outfit]?.[row.gender] ??
                      assets.heroPortraitUrls[row.gender];
                    return (
                      <div
                        key={row.key}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                          row.isPlayer
                            ? 'bg-sky-900/55 border-cyan-300 ring-1 ring-cyan-300'
                            : 'bg-[#0a2140] border-slate-700/85'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono-num w-8 h-8 rounded-lg bg-slate-950 border border-cyan-500/40 flex items-center justify-center text-xs font-extrabold text-cyan-200 shrink-0">
                            #{rankPos}
                          </span>
                          <div className="w-10 h-10 rounded-lg bg-slate-950/85 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                            <img
                              src={trainerPortrait}
                              alt={row.name}
                              className="w-9 h-9 object-contain pixelated"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm text-white flex items-center gap-2">
                              {row.clanTag && (
                                <span className="font-mono-num px-1 py-0.5 rounded bg-slate-950 border border-amber-400/50 text-amber-300 text-[9px] shrink-0">
                                  [{row.clanTag}]
                                </span>
                              )}
                              <span className="truncate">{row.name}</span>
                              {row.isPlayer && (
                                <span className="px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 text-[9px] font-extrabold shrink-0">
                                  TÚ
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-300 font-mono-num">
                              Entrenador Nv.{row.level} · {row.badges}/8 Medallas · {row.dex} Pokédex
                            </div>
                          </div>
                        </div>

                        <div className="text-right font-mono-num shrink-0">
                          <div className="text-xs font-extrabold text-amber-300">{row.elo} ELO</div>
                          <div className="text-[11px] text-cyan-200">{row.power.toLocaleString('es-ES')} Poder</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : tab === 'guild' ? (
            /* Guild Tab */
            <div className="space-y-4">
              {activeGuild ? (
                (() => {
                  const expNeeded = Math.max(100, guildState.guildLevel * 100);
                  const expPct = Math.min(100, Math.round((guildState.guildExp / expNeeded) * 100));
                  const donorLedger =
                    guildState.donorHistory && guildState.donorHistory.length > 0
                      ? guildState.donorHistory
                      : DEFAULT_GUILD_DONORS[activeGuild.id] ?? [];
                  return (
                    <div className="p-4 rounded-xl bg-[#0a2140] border border-cyan-400/60 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-16 h-16 rounded-xl bg-slate-950/90 border border-cyan-400/50 p-1.5 flex items-center justify-center shrink-0">
                            <img
                              src={assets.guildLogos[activeGuild.id]}
                              alt={activeGuild.name}
                              className="w-full h-full object-contain drop-shadow"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold text-cyan-300 uppercase">TU GREMIO ACTUAL (MÁX. 1 GREMIO)</div>
                            <h3 className="font-display font-extrabold text-lg text-white flex items-center gap-2 flex-wrap">
                              <span>{activeGuild.name}</span>
                              <span className="font-mono-num px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-xs font-extrabold">
                                Nv.{guildState.guildLevel}
                              </span>
                            </h3>
                            <p className="text-xs text-slate-300 mt-0.5">{activeGuild.motto}</p>
                          </div>
                        </div>
                        <div className="text-right min-w-[200px]">
                          <div className="text-xs font-bold text-emerald-300">{activeGuild.bonusLabel}</div>
                          <div className="text-[11px] text-slate-300 font-mono-num">
                            Contribución: {guildState.contributionPoints} pts · EXP {guildState.guildExp}/{expNeeded}
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-950 border border-cyan-500/30 overflow-hidden mt-1.5">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                              style={{ width: `${expPct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-cyan-500/25">
                        <button
                          disabled={gold < 1500}
                          onClick={() => onDonateGuildGold(1500, 45)}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                          <span>Donar 1.500 Oro (+45 EXP)</span>
                        </button>

                        <button
                          disabled={gold < 5000}
                          onClick={() => onDonateGuildGold(5000, 150)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                          <span>Donar 5.000 Oro (+150 EXP)</span>
                        </button>

                        <button
                          disabled={guildState.lastSupplyDay >= currentDay}
                          onClick={onClaimGuildSupply}
                          className="ml-auto px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>
                            {guildState.lastSupplyDay >= currentDay
                              ? 'Suministro Diario Reclamado'
                              : 'Reclamar Suministro Diario'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={onLeaveGuild}
                          className="px-3 py-1.5 rounded-lg bg-rose-950/90 hover:bg-rose-900 border border-rose-500/60 text-rose-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Salir del Gremio</span>
                        </button>
                      </div>

                      {/* Gold Donor Preview Ledger */}
                      <div className="p-3 rounded-xl bg-slate-950/65 border border-amber-400/25 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-amber-300">
                          <span className="flex items-center gap-1.5">
                            <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                            <span>REGISTRO DE DONACIONES DE ORO</span>
                          </span>
                          <span className="text-[10px] font-normal text-slate-400">
                            Aportes recientes de los integrantes
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {donorLedger.slice(0, 6).map((entry, idx) => (
                            <div
                              key={`${entry.name}-${entry.at}-${idx}`}
                              className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-[11px] ${
                                entry.name === playerName
                                  ? 'bg-sky-900/45 border-cyan-400/60'
                                  : 'bg-[#091c36] border-slate-700/75'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="font-bold text-white truncate">{entry.name}</div>
                                <div className="text-[9px] text-slate-400">{entry.at}</div>
                              </div>
                              <span className="font-mono-num font-extrabold text-amber-300 shrink-0">
                                +{entry.amount.toLocaleString('es-ES')} Oro
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Active Guild Member Roster */}
                      <div className="pt-2 border-t border-cyan-500/20">
                        <div className="text-[11px] font-bold text-cyan-300 mb-2 flex items-center justify-between">
                          <span>MIEMBROS ACTIVOS DEL GREMIO ({activeGuild.members.length + 1})</span>
                          <span className="text-slate-400 font-normal">Rango · Pokémon Insignia · Aporte</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {[
                            {
                              name: playerName,
                              level: playerLevel,
                              role: 'Miembro Activo (Tú)',
                              aceSlug: team[0]?.speciesSlug ?? 'pikachu',
                              contribution: guildState.contributionPoints,
                              isSelf: true,
                            },
                            ...activeGuild.members.map((m) => ({ ...m, isSelf: false })),
                          ].map((mem) => (
                            <div
                              key={mem.name}
                              className={`px-2.5 py-2 rounded-lg border flex items-center gap-2.5 ${
                                mem.isSelf
                                  ? 'bg-sky-900/50 border-cyan-300'
                                  : 'bg-slate-950/75 border-slate-700/80'
                              }`}
                            >
                              <img
                                src={getPokemonAnimUrl(mem.aceSlug)}
                                alt={mem.name}
                                className="w-8 h-8 object-contain pixelated shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-bold text-white truncate">
                                    {mem.name}
                                  </span>
                                  <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                                    Nv.{mem.level}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-[10px] text-slate-300">
                                  <span className={mem.isSelf ? 'text-cyan-300 font-semibold' : ''}>
                                    {mem.role}
                                  </span>
                                  <span className="font-mono-num text-emerald-300">
                                    {mem.contribution} pts
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="p-3.5 rounded-xl bg-amber-950/35 border border-amber-400/50 text-xs text-amber-200">
                  Únete a un solo Gremio a la vez para activar bonificaciones permanentes de Oro, EXP, Drops de Piedras/MTs o Daño en Liga y Arena.
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {GUILDS_CATALOG.map((g) => {
                  const isJoined = guildState.joinedGuildId === g.id;
                  const blockedByOtherGuild = Boolean(guildState.joinedGuildId && !isJoined);
                  return (
                    <div
                      key={g.id}
                      className={`p-4 rounded-xl bg-[#0a2140] border-2 flex flex-col justify-between gap-3 ${
                        isJoined ? 'border-cyan-300 ring-1 ring-cyan-300' : g.accentClass
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-xl bg-slate-950/85 border border-white/15 p-1 flex items-center justify-center shrink-0">
                            <img
                              src={assets.guildLogos[g.id]}
                              alt={g.name}
                              className="w-full h-full object-contain drop-shadow"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-display font-bold text-sm text-white leading-tight">
                                {g.name}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[10px] text-cyan-300 font-semibold mt-0.5">
                              <Users className="w-3 h-3" />
                              {g.members.length + (isJoined ? 1 : 0)} Miembros
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300">{g.motto}</p>

                        <div className="px-2.5 py-1.5 rounded bg-slate-950/80 border border-slate-700 text-[11px] font-bold text-emerald-300">
                          {g.bonusLabel}
                        </div>

                        <div className="rounded-lg bg-slate-950/65 border border-white/10 p-2 space-y-1">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">
                            Integrantes destacados
                          </div>
                          {g.members.slice(0, 4).map((m) => (
                            <div
                              key={m.name}
                              className="flex items-center justify-between text-[11px] text-slate-200"
                            >
                              <span className="flex items-center gap-1.5 truncate">
                                <img
                                  src={getPokemonAnimUrl(m.aceSlug)}
                                  alt={m.name}
                                  className="w-4 h-4 object-contain pixelated shrink-0"
                                />
                                <span className="truncate font-semibold">{m.name}</span>
                              </span>
                              <span className="text-[10px] text-amber-300 font-mono-num shrink-0">
                                {m.role} · Nv.{m.level}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <button
                        disabled={isJoined || blockedByOtherGuild}
                        onClick={() => onJoinGuild(g.id)}
                        className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-emerald-800/70 disabled:text-emerald-200 text-slate-950 font-bold text-xs cursor-pointer disabled:cursor-not-allowed"
                      >
                        {isJoined
                          ? '✓ Gremio Activo'
                          : blockedByOtherGuild
                            ? 'Sal de tu Gremio primero'
                            : 'Unirse al Gremio'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Clan Tab */}
          {!battle && tab === 'clan' && (() => {
            const renderClanEmblemIcon = (emblemId: ClanEmblemId, sizeClass = 'w-7 h-7') => (
              <img
                src={assets.clanEmblemUrls[emblemId]}
                alt={emblemId}
                className={`${sizeClass} object-contain drop-shadow`}
              />
            );

            const activeClan = clanState.activeClan;
            const meetsLevel = playerLevel >= CLAN_CREATE_MIN_LEVEL;
            const meetsGold = gold >= CLAN_CREATE_GOLD_COST;
            const cleanName = clanNameInput.trim();
            const cleanTag = clanTagInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
            const canCreateClan =
              meetsLevel && meetsGold && cleanName.length >= 3 && cleanTag.length >= 2;

            return (
              <div className="space-y-4">
                {/* Guild + Clan Logical Synergy Banner */}
                <div className="p-3 rounded-xl bg-gradient-to-r from-[#092140] via-[#0c284d] to-[#092140] border border-cyan-500/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <Shield className="w-4 h-4 text-cyan-300 shrink-0" />
                    <span className="text-slate-200">
                      <strong className="text-white">Gremio</strong> es tu facción global y{' '}
                      <strong className="text-amber-300">Clan</strong> es tu escuadrón privado (máx. {CLAN_MAX_MEMBERS} miembros).
                      {activeGuild && activeClan
                        ? ' ¡Sinergia activa: recibes +25% extra en el Cofre Diario del Clan!'
                        : ''}
                    </span>
                  </div>
                  {activeGuild && (
                    <span className="px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/60 text-emerald-200 font-bold text-[10px] shrink-0">
                      Facción: {activeGuild.name}
                    </span>
                  )}
                </div>

                {activeClan ? (() => {
                  const emblemMeta =
                    CLAN_EMBLEMS.find((e) => e.id === activeClan.emblem) ?? CLAN_EMBLEMS[0];
                  const passiveMeta =
                    CLAN_PASSIVES.find((p) => p.id === activeClan.passive) ?? CLAN_PASSIVES[0];
                  const clanProg = computeClanEffectiveLevel(activeClan.exp, activeClan.members.length);
                  const effectiveLv = Math.max(activeClan.level, clanProg.level);
                  const passiveVal =
                    passiveMeta.basePct + (effectiveLv - 1) * passiveMeta.perLvPct;
                  const passiveLabel =
                    activeClan.passive === 'gold_hunt'
                      ? `+${passiveVal}% Oro de Caza`
                      : activeClan.passive === 'exp_boost'
                        ? `+${passiveVal}% EXP Pokémon`
                        : `+${passiveVal}% Tasa de Captura`;
                  const isLeader =
                    activeClan.isCloudClan && cloudUid
                      ? activeClan.leaderUid === cloudUid
                      : activeClan.leaderName === playerName;
                  const isSubLeader =
                    activeClan.isCloudClan && cloudUid
                      ? activeClan.subLeaderUid === cloudUid ||
                        activeClan.members.some(
                          (m) => m.uid === cloudUid && m.role === 'Oficial'
                        )
                      : activeClan.subLeaderName === playerName ||
                        activeClan.members.some(
                          (m) => (m.isPlayer || m.name === playerName) && m.role === 'Oficial'
                        );
                  const subLeaderDisplay =
                    activeClan.subLeaderName ||
                    activeClan.members.find((m) => m.role === 'Oficial')?.name ||
                    'Sin Sublíder';
                  const expNeeded = clanProg.nextTier?.requiredExp ?? 550;
                  const expPct =
                    effectiveLv >= 5
                      ? 100
                      : Math.min(100, Math.round((activeClan.exp / Math.max(1, expNeeded)) * 100));
                  const canRecruit =
                    (isLeader || isSubLeader) && activeClan.members.length < CLAN_MAX_MEMBERS;

                  return (
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-[#0a2140] border-2 border-amber-400/60 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div
                              className={`w-16 h-16 rounded-2xl border-2 p-1.5 flex items-center justify-center shrink-0 shadow-lg ${emblemMeta.accentClass}`}
                            >
                              {renderClanEmblemIcon(activeClan.emblem, 'w-11 h-11')}
                            </div>
                            <div className="min-w-0">
                              <div className="text-[10px] font-bold text-amber-300 uppercase">
                                {isLeader
                                  ? 'TU CLAN FUNDADO · ERES EL LÍDER'
                                  : isSubLeader
                                    ? 'SUBLÍDER DEL CLAN'
                                    : 'MIEMBRO DE CLAN'}
                              </div>
                              <h3 className="font-display font-extrabold text-lg text-white flex items-center gap-2 flex-wrap">
                                <span className="font-mono-num px-1.5 py-0.5 rounded bg-slate-950 border border-amber-400/70 text-amber-300 text-xs">
                                  [{activeClan.tag}]
                                </span>
                                <span>{activeClan.name}</span>
                                <span className="font-mono-num px-2 py-0.5 rounded bg-cyan-500 text-slate-950 text-xs font-extrabold">
                                  Nv.{effectiveLv}
                                </span>
                              </h3>
                              <p className="text-xs text-slate-300 mt-0.5">{activeClan.motto}</p>
                              {activeClan.description && (
                                <p className="text-[11px] text-cyan-200/85 mt-0.5">
                                  {activeClan.description}
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[10px] text-slate-300">
                                <span>
                                  Líder: <strong className="text-amber-300">{activeClan.leaderName}</strong>
                                </span>
                                <span>
                                  Sublíder: <strong className="text-cyan-300">{subLeaderDisplay}</strong>
                                </span>
                                {activeClan.createdAt && (
                                  <span className="font-mono-num text-slate-400">
                                    Fundado: {activeClan.createdAt}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="text-right min-w-[230px]">
                            <div className="text-xs font-extrabold text-emerald-300">{passiveLabel}</div>
                            <div className="text-[11px] text-slate-300 font-mono-num">
                              Miembros: {activeClan.members.length}/{CLAN_MAX_MEMBERS} ·{' '}
                              {effectiveLv >= 5 ? 'NIVEL MÁXIMO' : `EXP ${activeClan.exp}/${expNeeded}`}
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-950 border border-cyan-500/35 overflow-hidden mt-1.5">
                              <div
                                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
                                style={{ width: `${expPct}%` }}
                              />
                            </div>
                            {clanProg.blockedByMemberCap && (
                              <div className="text-[10px] font-bold text-amber-300 mt-1">
                                Nivel 5 requiere 30/30 miembros ({activeClan.members.length}/30)
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Clan Levels 1-5 Progression Tiers */}
                        <div className="pt-2 border-t border-cyan-500/20">
                          <div className="flex items-center justify-between text-[10px] font-bold text-cyan-300 uppercase mb-1.5">
                            <span>{tr(lang, 'Beneficios del Clan por Nivel (1–5)')}</span>
                            <span className="text-amber-300 font-normal">
                              Sube cazando o donando Oro · Nv.5 pide 30/30 miembros
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
                            {CLAN_BUFF_TIERS.map((tier) => {
                              const unlocked = effectiveLv >= tier.level;
                              const isCurrent = effectiveLv === tier.level;
                              return (
                                <div
                                  key={tier.level}
                                  className={`p-2 rounded-lg border text-[10px] ${
                                    isCurrent
                                      ? 'bg-sky-900/65 border-amber-400 ring-1 ring-amber-400/50'
                                      : unlocked
                                        ? 'bg-emerald-950/35 border-emerald-500/45'
                                        : 'bg-slate-950/70 border-slate-800 opacity-75'
                                  }`}
                                >
                                  <div className="flex items-center justify-between font-bold">
                                    <span className={unlocked ? 'text-amber-300' : 'text-slate-400'}>
                                      Nv.{tier.level}
                                    </span>
                                    <span className="font-mono-num text-[9px] text-cyan-300">
                                      {tier.requiresFullClan ? '30/30' : `${tier.requiredExp} EXP`}
                                    </span>
                                  </div>
                                  <div className="text-slate-200 font-semibold mt-0.5 leading-tight">
                                    {tier.label}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-cyan-500/25">
                          <button
                            type="button"
                            disabled={gold < 1000}
                            onClick={() => onDonateClanGold(1000, 50)}
                            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                            <span>Donar 1.000 Oro (+50 EXP)</span>
                          </button>

                          <button
                            type="button"
                            disabled={clanState.lastChestDay >= currentDay}
                            onClick={onClaimClanChest}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5" />
                            <span>
                              {clanState.lastChestDay >= currentDay
                                ? 'Cofre Diario Reclamado'
                                : 'Reclamar Cofre del Clan'}
                            </span>
                          </button>

                          {(isLeader || isSubLeader) && (
                            <button
                              type="button"
                              disabled={!canRecruit}
                              onClick={() => setShowRecruitBox((v) => !v)}
                              className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>
                                {activeClan.members.length >= CLAN_MAX_MEMBERS
                                  ? 'Clan Completo (30/30)'
                                  : `${tr(lang, 'Reclutar Entrenador')} (${activeClan.members.length}/${CLAN_MAX_MEMBERS})`}
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={onLeaveClan}
                            className="ml-auto px-3 py-1.5 rounded-lg bg-rose-950/90 hover:bg-rose-900 border border-rose-500/60 text-rose-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            {isLeader ? <Trash2 className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
                            <span>{isLeader ? 'Disolver Clan' : 'Abandonar Clan'}</span>
                          </button>
                        </div>

                        {showRecruitBox && canRecruit && (
                          <div className="p-3 rounded-xl bg-slate-950/85 border border-cyan-400/50 space-y-2.5">
                            <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                              <span>INVITAR ENTRENADOR POR NOMBRE (Líder / Sublíder)</span>
                              <button
                                type="button"
                                onClick={() => setShowRecruitBox(false)}
                                className="text-slate-400 hover:text-white cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const clean = recruitNameInput.trim();
                                if (clean.length < 2) return;
                                onRecruitClanMember(clean);
                                setRecruitNameInput('');
                                setShowRecruitBox(false);
                              }}
                              className="flex flex-wrap items-center gap-2"
                            >
                              <input
                                type="text"
                                maxLength={20}
                                value={recruitNameInput}
                                onChange={(e) => setRecruitNameInput(e.target.value)}
                                placeholder="Nombre exacto del entrenador..."
                                className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/40 focus:border-amber-300 text-xs text-white outline-none"
                              />
                              <button
                                type="submit"
                                disabled={recruitNameInput.trim().length < 2}
                                className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                              >
                                {tr(lang, 'Enviar Invitación')}
                              </button>
                            </form>
                            {activeClan.pendingInvites && activeClan.pendingInvites.length > 0 && (
                              <div className="pt-1.5 border-t border-white/10 space-y-1">
                                <div className="text-[10px] font-bold text-slate-400 uppercase">
                                  Últimas invitaciones enviadas
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {activeClan.pendingInvites.slice(0, 6).map((inv) => (
                                    <span
                                      key={inv.id}
                                      className="px-2 py-0.5 rounded bg-slate-900 border border-cyan-500/35 text-[10px] text-cyan-200"
                                    >
                                      {inv.trainerName} · {inv.sentAt} ({inv.status === 'accepted' ? 'Unido' : 'Enviada'})
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Retos Cooperativos Semanales & Cofre Semanal del Clan */}
                      {(() => {
                        const normClan = ensureCurrentClanWeekly(clanState);
                        const weekly = normClan.weekly!;
                        const completedCount = CLAN_WEEKLY_CHALLENGES.filter(
                          (ch) => (weekly[ch.metric] ?? 0) >= ch.target
                        ).length;
                        const hasGuildSynergy = Boolean(guildState.joinedGuildId);
                        const chestPreview = computeClanWeeklyChestReward(
                          effectiveLv,
                          completedCount,
                          hasGuildSynergy
                        );

                        return (
                          <div className="p-4 rounded-xl bg-gradient-to-br from-[#081c3a] via-[#0a2140] to-[#111936] border border-amber-400/50 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                                  <Trophy className="w-3.5 h-3.5" />
                                  <span>RETOS COOPERATIVOS Y COFRE SEMANAL ({weekly.weekKey})</span>
                                </div>
                                <div className="text-[11px] text-slate-300 mt-0.5">
                                  Completa objetivos en ruta, captura, competencia y tesorería para mejorar el Cofre Semanal ({completedCount}/4 retos listos).
                                </div>
                              </div>
                              {onClaimClanWeeklyChest && (
                                <button
                                  type="button"
                                  disabled={weekly.weeklyChestClaimed}
                                  onClick={onClaimClanWeeklyChest}
                                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow cursor-pointer disabled:cursor-not-allowed shrink-0"
                                >
                                  <Gift className="w-3.5 h-3.5" />
                                  <span>
                                    {weekly.weeklyChestClaimed
                                      ? 'Cofre Semanal Reclamado'
                                      : 'Reclamar Cofre Semanal'}
                                  </span>
                                </button>
                              )}
                            </div>

                            <div className="px-3 py-2 rounded-lg bg-slate-950/75 border border-amber-400/30 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <span className="text-slate-300 font-semibold">
                                Botín actual del Cofre Semanal (Nv.{effectiveLv} · {completedCount}/4 retos{hasGuildSynergy ? ' · +25% Sinergia Gremio' : ''}):
                              </span>
                              <div className="flex flex-wrap items-center gap-2 font-mono-num font-extrabold">
                                <span className="text-amber-300">+{chestPreview.gold.toLocaleString('es-ES')} Oro</span>
                                <span className="text-pink-300">+{chestPreview.gems} Gemas</span>
                                <span className="text-sky-300">+{chestPreview.ultraBalls} Ultra</span>
                                <span className="text-cyan-200">+{chestPreview.premierBalls} Premier</span>
                                {chestPreview.masterBalls > 0 && (
                                  <span className="text-fuchsia-300">+{chestPreview.masterBalls} Master</span>
                                )}
                                <span className="text-emerald-300">+{chestPreview.clanExp} EXP Clan</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {CLAN_WEEKLY_CHALLENGES.map((ch) => {
                                const rawVal = weekly[ch.metric] ?? 0;
                                const curVal = Math.min(ch.target, rawVal);
                                const pct = Math.min(100, Math.round((curVal / ch.target) * 100));
                                const done = rawVal >= ch.target;
                                const claimed = weekly.claimedChallengeIds.includes(ch.id);
                                return (
                                  <div
                                    key={ch.id}
                                    className={`p-3 rounded-xl border space-y-2 ${
                                      claimed
                                        ? 'bg-slate-950/60 border-slate-800 opacity-75'
                                        : done
                                          ? 'bg-emerald-950/30 border-emerald-400/65'
                                          : 'bg-[#071830] border-cyan-500/30'
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="min-w-0">
                                        <div className="text-xs font-extrabold text-white truncate">
                                          {ch.title}
                                        </div>
                                        <div className="text-[10.5px] text-slate-300 leading-snug mt-0.5">
                                          {ch.description}
                                        </div>
                                      </div>
                                      {claimed ? (
                                        <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-300 text-[10px] font-bold flex items-center gap-1 shrink-0">
                                          <Check className="w-3 h-3" /> Listo
                                        </span>
                                      ) : done && onClaimClanWeeklyChallenge ? (
                                        <button
                                          type="button"
                                          onClick={() => onClaimClanWeeklyChallenge(ch.id)}
                                          className="px-2.5 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-[10.5px] cursor-pointer shrink-0"
                                        >
                                          Reclamar
                                        </button>
                                      ) : (
                                        <span className="font-mono-num text-[10px] font-bold text-cyan-300 shrink-0">
                                          {curVal.toLocaleString('es-ES')}/{ch.target.toLocaleString('es-ES')}
                                        </span>
                                      )}
                                    </div>
                                    <div className="h-1.5 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                                      <div
                                        className={`h-full transition-all ${done ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-num font-bold">
                                      <span className="text-amber-300">+{ch.reward.gold.toLocaleString('es-ES')} Oro</span>
                                      {ch.reward.gems && <span className="text-pink-300">+{ch.reward.gems} Gema</span>}
                                      {ch.reward.ball && (
                                        <span className="text-sky-300">
                                          +{ch.reward.ball.qty} {ch.reward.ball.kind === 'premier' ? 'Premier' : 'Ultra'}
                                        </span>
                                      )}
                                      <span className="text-emerald-300">+{ch.reward.clanExp} EXP Clan</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Member Roster (up to 30/30) */}
                      <div className="p-4 rounded-xl bg-[#071830] border border-cyan-500/35 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                          <span>
                            INTEGRANTES DEL CLAN ({activeClan.members.length} / {CLAN_MAX_MEMBERS})
                          </span>
                          <span className="text-[11px] font-normal text-slate-400">
                            Aporte total propio: {clanState.contributionPoints} pts
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto pr-1">
                          {activeClan.members.map((mem) => {
                            const isSelf =
                              mem.uid && cloudUid
                                ? mem.uid === cloudUid
                                : Boolean(mem.isPlayer || mem.name === playerName);
                            return (
                              <div
                                key={mem.id}
                                className={`p-2.5 rounded-lg border flex items-center gap-2.5 ${
                                  isSelf
                                    ? 'bg-sky-900/55 border-cyan-300'
                                    : 'bg-slate-950/75 border-slate-700/85'
                                }`}
                              >
                                <img
                                  src={getPokemonAnimUrl(mem.aceSlug)}
                                  alt={mem.name}
                                  className="w-8 h-8 object-contain pixelated shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-xs font-bold text-white truncate">
                                      {mem.name}
                                    </span>
                                    <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                                      Nv.{mem.level}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-1 text-[10px] mt-0.5">
                                    <span
                                      className={`font-semibold ${
                                        mem.role === 'Líder'
                                          ? 'text-amber-300'
                                          : mem.role === 'Oficial'
                                            ? 'text-cyan-300'
                                            : 'text-slate-400'
                                      }`}
                                    >
                                      {mem.role}{mem.joinedAt ? ` · ${mem.joinedAt}` : ''}
                                    </span>
                                    <span className="font-mono-num text-emerald-300">
                                      {mem.contribution} pts
                                    </span>
                                  </div>
                                </div>

                                {isLeader && !isSelf && (
                                  <div className="flex flex-col gap-0.5 shrink-0">
                                    {mem.role === 'Miembro' ? (
                                      <button
                                        type="button"
                                        title="Ascender a Oficial"
                                        onClick={() => onManageClanMember(mem.id, 'promote')}
                                        className="w-5 h-5 rounded bg-slate-800 hover:bg-cyan-600 text-cyan-200 flex items-center justify-center cursor-pointer"
                                      >
                                        <ChevronUp className="w-3 h-3" />
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        title="Degradar a Miembro"
                                        onClick={() => onManageClanMember(mem.id, 'demote')}
                                        className="w-5 h-5 rounded bg-slate-800 hover:bg-amber-600 text-amber-200 flex items-center justify-center cursor-pointer"
                                      >
                                        <ChevronDown className="w-3 h-3" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      title="Expulsar del Clan"
                                      onClick={() => onManageClanMember(mem.id, 'kick')}
                                      className="w-5 h-5 rounded bg-slate-800 hover:bg-rose-600 text-rose-300 flex items-center justify-center cursor-pointer"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })() : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Create Your Own Clan Card (Requires Lv. 25 + 25.000 Gold, Max 30 Members) */}
                    <div className="lg:col-span-5 p-4 rounded-xl bg-gradient-to-b from-[#0b2345] to-[#071730] border-2 border-amber-400/70 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300">
                            <Plus className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-display font-extrabold text-sm text-white">
                              CREAR TU PROPIO CLAN
                            </h3>
                            <p className="text-[11px] text-amber-200/85">
                              Capacidad máxima: {CLAN_MAX_MEMBERS} miembros
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Strict Requirements Indicators */}
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div
                          className={`p-2 rounded-lg border font-mono-num font-bold flex items-center justify-between ${
                            meetsLevel
                              ? 'bg-emerald-950/60 border-emerald-400/70 text-emerald-200'
                              : 'bg-rose-950/50 border-rose-500/60 text-rose-200'
                          }`}
                        >
                          <span>Nivel Mín. {CLAN_CREATE_MIN_LEVEL}</span>
                          <span>Nv.{playerLevel}</span>
                        </div>
                        <div
                          className={`p-2 rounded-lg border font-mono-num font-bold flex items-center justify-between ${
                            meetsGold
                              ? 'bg-emerald-950/60 border-emerald-400/70 text-emerald-200'
                              : 'bg-rose-950/50 border-rose-500/60 text-rose-200'
                          }`}
                        >
                          <span>Coste Oro</span>
                          <span>{CLAN_CREATE_GOLD_COST.toLocaleString('es-ES')}</span>
                        </div>
                      </div>

                      <div className="space-y-2.5 text-xs">
                        <div className="grid grid-cols-3 gap-2">
                          <div className="col-span-2">
                            <label className="block text-[10px] font-bold text-cyan-300 uppercase mb-1">
                              Nombre del Clan
                            </label>
                            <input
                              type="text"
                              maxLength={22}
                              value={clanNameInput}
                              onChange={(e) => setClanNameInput(e.target.value)}
                              placeholder="Ej. Fénix Kanto"
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-cyan-500/45 focus:border-amber-300 focus:outline-none text-white font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-cyan-300 uppercase mb-1">
                              TAG (2-4)
                            </label>
                            <input
                              type="text"
                              maxLength={4}
                              value={clanTagInput}
                              onChange={(e) => setClanTagInput(e.target.value.toUpperCase())}
                              placeholder="FNX"
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-cyan-500/45 focus:border-amber-300 focus:outline-none text-amber-300 font-mono-num font-extrabold uppercase"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-cyan-300 uppercase mb-1">
                            Lema del Clan
                          </label>
                          <input
                            type="text"
                            maxLength={70}
                            value={clanMottoInput}
                            onChange={(e) => setClanMottoInput(e.target.value)}
                            placeholder="Entrenadores unidos por la supremacía..."
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-cyan-500/45 focus:border-amber-300 focus:outline-none text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-cyan-300 uppercase mb-1">
                            Emblema del Clan (Se muestra arriba de tu Nick)
                          </label>
                          <div className="grid grid-cols-5 gap-1.5">
                            {CLAN_EMBLEMS.map((em) => (
                              <button
                                key={em.id}
                                type="button"
                                onClick={() => setClanEmblemInput(em.id)}
                                className={`py-1.5 rounded-lg border flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                                  clanEmblemInput === em.id
                                    ? `${em.accentClass} ring-1 ring-amber-300`
                                    : 'bg-slate-950/75 border-slate-700 text-slate-400 hover:border-cyan-400'
                                }`}
                              >
                                {renderClanEmblemIcon(em.id, 'w-7 h-7')}
                                <span className="text-[9px] font-bold">{em.label}</span>
                              </button>
                            ))}
                          </div>
                          <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-slate-950/70 border border-cyan-500/25 flex items-center gap-2 text-[11px]">
                            <span className="text-slate-400">Vista previa:</span>
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#07162c] border border-amber-400/60 text-amber-200 font-bold">
                              {renderClanEmblemIcon(clanEmblemInput, 'w-4 h-4')}
                              <span>{cleanName || 'Tu Clan'}</span>
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-cyan-300 uppercase mb-1">
                            Bono Pasivo del Clan
                          </label>
                          <div className="space-y-1">
                            {CLAN_PASSIVES.map((pv) => (
                              <button
                                key={pv.id}
                                type="button"
                                onClick={() => setClanPassiveInput(pv.id)}
                                className={`w-full px-2.5 py-1.5 rounded-lg border text-left flex items-center justify-between cursor-pointer ${
                                  clanPassiveInput === pv.id
                                    ? 'bg-sky-900/60 border-cyan-300 text-white'
                                    : 'bg-slate-950/70 border-slate-700 text-slate-300 hover:border-cyan-500/50'
                                }`}
                              >
                                <span className="font-bold text-[11px]">{pv.label}</span>
                                <span className="text-[10px] text-emerald-300">{pv.desc}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canCreateClan}
                        onClick={() =>
                          onCreateClan({
                            name: cleanName,
                            tag: cleanTag,
                            motto:
                              clanMottoInput.trim() ||
                              'Unidos hacia la cima de Kanto y Johto.',
                            emblem: clanEmblemInput,
                            passive: clanPassiveInput,
                          })
                        }
                        className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
                      >
                        <img src={assets.goldCoinUrl} alt="Oro" className="w-4 h-4 object-contain shrink-0" />
                        <span>
                          {!meetsLevel
                            ? `Requiere Entrenador Nv. ${CLAN_CREATE_MIN_LEVEL} (Eres Nv.${playerLevel})`
                            : !meetsGold
                              ? `Falta Oro (${CLAN_CREATE_GOLD_COST.toLocaleString('es-ES')} Oro)`
                              : cleanName.length < 3 || cleanTag.length < 2
                                ? 'Completa Nombre y TAG (2-4 letras)'
                                : `Fundar Clan (${CLAN_CREATE_GOLD_COST.toLocaleString('es-ES')} Oro)`}
                        </span>
                      </button>
                    </div>

                    {/* Existing Clans List (Real Cloud Clans when authenticated, Catalog for Guest preview) */}
                    <div className="lg:col-span-7 space-y-2.5">
                      {isCloudSession && cloudUid && (() => {
                        const myInvites = cloudClans.filter(
                          (c) => Array.isArray(c.invitedUids) && c.invitedUids.includes(cloudUid)
                        );
                        if (myInvites.length === 0) return null;
                        return (
                          <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-950/65 via-[#0a2140] to-cyan-950/55 border border-emerald-400/70 space-y-2">
                            <div className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5">
                              <UserPlus className="w-4 h-4" />
                              <span>INVITACIONES DE CLAN RECIBIDAS ({myInvites.length})</span>
                            </div>
                            <div className="space-y-1.5">
                              {myInvites.map((invClan) => (
                                <div
                                  key={`inv-clan-${invClan.id}`}
                                  className="px-3 py-2 rounded-lg bg-slate-950/75 border border-emerald-500/35 flex flex-wrap items-center justify-between gap-2 text-xs"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    {renderClanEmblemIcon(invClan.emblem, 'w-6 h-6')}
                                    <div className="min-w-0">
                                      <div className="font-bold text-white truncate">
                                        [{invClan.tag}] {invClan.name}{' '}
                                        <span className="font-mono-num text-cyan-300 text-[10px]">
                                          Nv.{invClan.level}
                                        </span>
                                      </div>
                                      <div className="text-[10px] text-slate-300">
                                        Líder: {invClan.leaderName} · {invClan.members.length}/{invClan.maxMembers} miembros
                                      </div>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={invClan.members.length >= invClan.maxMembers}
                                    onClick={() => onJoinClan(invClan)}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs cursor-pointer"
                                  >
                                    Aceptar Invitación
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-extrabold text-sm text-cyan-200">
                          {isCloudSession
                            ? `CLANES REALES EN LA NUBE (HASTA ${CLAN_MAX_MEMBERS} MIEMBROS)`
                            : `CLANES DE PRÁCTICA (HASTA ${CLAN_MAX_MEMBERS} MIEMBROS)`}
                        </h3>
                        <span className="text-[11px] text-slate-400">
                          Únete o funda el tuyo al Nv.{CLAN_CREATE_MIN_LEVEL}
                        </span>
                      </div>

                      {!isCloudSession && (
                        <div className="p-2.5 rounded-lg bg-amber-950/35 border border-amber-400/45 text-[11px] text-amber-200">
                          Inicia sesión con Google o correo verificado para fundar y compartir un Clan real en la nube con otros jugadores.
                        </div>
                      )}

                      <div className="space-y-2.5">
                        {isCloudSession && cloudClans.length === 0 ? (
                          <div className="p-6 rounded-xl bg-[#0a2140] border border-cyan-500/35 text-center space-y-2">
                            <Shield className="w-8 h-8 text-cyan-400/70 mx-auto" />
                            <div className="font-display font-bold text-sm text-white">
                              Aún no hay Clanes fundados en la nube
                            </div>
                            <p className="text-xs text-slate-300 max-w-md mx-auto">
                              Al alcanzar Entrenador Nv.{CLAN_CREATE_MIN_LEVEL} podrás fundar el primer Clan real de PokeIdleVe e invitar a tus amigos por su nombre de entrenador.
                            </p>
                          </div>
                        ) : (
                          (isCloudSession ? cloudClans : BETA_CLANS_CATALOG).map((c) => {
                            const em =
                              CLAN_EMBLEMS.find((x) => x.id === c.emblem) ?? CLAN_EMBLEMS[0];
                            const pv =
                              CLAN_PASSIVES.find((x) => x.id === c.passive) ?? CLAN_PASSIVES[0];
                            const pvVal = pv.basePct + (c.level - 1) * pv.perLvPct;
                            const full = c.members.length >= c.maxMembers;
                            return (
                              <div
                                key={c.id}
                                className="p-3.5 rounded-xl bg-[#0a2140] border border-cyan-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <div
                                    className={`w-12 h-12 rounded-xl border-2 p-1 flex items-center justify-center shrink-0 ${em.accentClass}`}
                                  >
                                    {renderClanEmblemIcon(c.emblem, 'w-9 h-9')}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="font-mono-num px-1.5 py-0.5 rounded bg-slate-950 border border-amber-400/60 text-amber-300 text-[10px] font-extrabold">
                                        [{c.tag}]
                                      </span>
                                      <span className="font-display font-bold text-sm text-white">
                                        {c.name}
                                      </span>
                                      <span className="font-mono-num text-[10px] font-bold text-cyan-300">
                                        Nv.{c.level}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-300 mt-0.5">{c.motto}</p>
                                    {c.description && (
                                      <p className="text-[10px] text-cyan-200/80 mt-0.5 line-clamp-1">
                                        {c.description}
                                      </p>
                                    )}
                                    <div className="flex flex-wrap items-center gap-3 mt-1 text-[10px]">
                                      <span className="text-emerald-300 font-bold">
                                        {c.passive === 'gold_hunt'
                                          ? `+${pvVal}% Oro`
                                          : c.passive === 'exp_boost'
                                            ? `+${pvVal}% EXP Pokémon`
                                            : `+${pvVal}% Captura`}
                                      </span>
                                      <span className="text-slate-300 font-mono-num">
                                        Líder: {c.leaderName}
                                        {c.subLeaderName ? ` · Sub: ${c.subLeaderName}` : ''}
                                      </span>
                                      <span className="text-amber-300 font-mono-num font-bold">
                                        {c.members.length}/{c.maxMembers} Miembros
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  disabled={full}
                                  onClick={() => onJoinClan(c)}
                                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs shrink-0 cursor-pointer"
                                >
                                  {full ? 'Lleno (30/30)' : 'Unirse al Clan'}
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
