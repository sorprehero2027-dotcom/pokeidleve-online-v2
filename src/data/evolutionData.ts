import { ElementType, EvoStoneId } from './gameTypes';

export interface EvoStoneDef {
  id: EvoStoneId;
  name: string;
  colorClass: string;
  cost: number;
  description: string;
}

export const EVO_STONES_CATALOG: Record<EvoStoneId, EvoStoneDef> = {
  stone_fire: {
    id: 'stone_fire',
    name: 'Piedra Fuego',
    colorClass: 'text-orange-300 border-orange-400/60 bg-orange-950/50',
    cost: 2400,
    description: 'Irradia calor ígneo para evolucionar Pokémon de tipo Fuego.',
  },
  stone_water: {
    id: 'stone_water',
    name: 'Piedra Agua',
    colorClass: 'text-sky-300 border-sky-400/60 bg-sky-950/50',
    cost: 2400,
    description: 'Cristal azul oceánico que despierta evoluciones acuáticas.',
  },
  stone_leaf: {
    id: 'stone_leaf',
    name: 'Piedra Hoja',
    colorClass: 'text-emerald-300 border-emerald-400/60 bg-emerald-950/50',
    cost: 2400,
    description: 'Gema selvática indispensable para evoluciones Planta/Bicho.',
  },
  stone_thunder: {
    id: 'stone_thunder',
    name: 'Piedra Trueno',
    colorClass: 'text-amber-300 border-amber-400/60 bg-amber-950/50',
    cost: 2400,
    description: 'Contiene carga voltaica pura para evolucionar tipos Eléctrico.',
  },
  stone_ice: {
    id: 'stone_ice',
    name: 'Piedra Hielo',
    colorClass: 'text-cyan-300 border-cyan-400/60 bg-cyan-950/50',
    cost: 2800,
    description: 'Copo glacial eterno para evoluciones de Hielo y Dragón.',
  },
  stone_moon: {
    id: 'stone_moon',
    name: 'Piedra Lunar',
    colorClass: 'text-indigo-300 border-indigo-400/60 bg-indigo-950/50',
    cost: 2800,
    description: 'Piedra astral que evoluciona tipos Normal, Hada y Psíquico.',
  },
  stone_sun: {
    id: 'stone_sun',
    name: 'Piedra Solar',
    colorClass: 'text-rose-300 border-rose-400/60 bg-rose-950/50',
    cost: 2800,
    description: 'Núcleo radiante para formas solares y Psíquico/Lucha.',
  },
  stone_dusk: {
    id: 'stone_dusk',
    name: 'Piedra Ocaso',
    colorClass: 'text-purple-300 border-purple-400/60 bg-purple-950/50',
    cost: 3200,
    description: 'Orbe sombrío requerido por Pokémon Siniestro, Fantasma y Veneno.',
  },
  stone_metal: {
    id: 'stone_metal',
    name: 'Piedra Metálica',
    colorClass: 'text-slate-200 border-slate-400/60 bg-slate-800/70',
    cost: 3500,
    description: 'Núcleo de acero puro para Scizor, Steelix, Kingdra y titanes.',
  },
  stone_shiny: {
    id: 'stone_shiny',
    name: 'Piedra Shiny',
    colorClass: 'text-amber-200 border-amber-300/80 bg-gradient-to-br from-amber-950/80 to-fuchsia-950/70',
    cost: 9500,
    description: 'Gema prismática obtenida al derrotar Pokémon Shiny salvajes (~30% drop). Requerida para evolucionar cualquier Pokémon Shiny.',
  },
};

export const EVO_STONE_ORDER: EvoStoneId[] = [
  'stone_fire',
  'stone_water',
  'stone_leaf',
  'stone_thunder',
  'stone_ice',
  'stone_moon',
  'stone_sun',
  'stone_dusk',
  'stone_metal',
  'stone_shiny',
];

export function elementToStoneId(el: ElementType): EvoStoneId {
  switch (el) {
    case 'FUEGO':
      return 'stone_fire';
    case 'AGUA':
      return 'stone_water';
    case 'PLANTA':
    case 'BICHO':
      return 'stone_leaf';
    case 'ELÉCTRICO':
      return 'stone_thunder';
    case 'HIELO':
    case 'DRAGÓN':
      return 'stone_ice';
    case 'NORMAL':
    case 'HADA':
    case 'VOLADOR':
      return 'stone_moon';
    case 'PSÍQUICO':
    case 'LUCHA':
      return 'stone_sun';
    case 'FANTASMA':
    case 'SINIESTRO':
    case 'VENENO':
      return 'stone_dusk';
    case 'ACERO':
    case 'ROCA':
    case 'TIERRA':
    default:
      return 'stone_metal';
  }
}

export interface EvolutionRule {
  targetSlug: string;
  minLevel: number;
  stoneId: EvoStoneId;
  stoneCount: number;
}

export const EVOLUTION_CHAINS: Record<string, EvolutionRule[]> = {
  // Kanto Gen 1 (Escalado lógico para progresión Nv 1–100 Kanto / Nv 120–250 Johto)
  bulbasaur: [{ targetSlug: 'ivysaur', minLevel: 40, stoneId: 'stone_leaf', stoneCount: 1 }],
  ivysaur: [{ targetSlug: 'venusaur', minLevel: 90, stoneId: 'stone_leaf', stoneCount: 1 }],
  charmander: [{ targetSlug: 'charmeleon', minLevel: 40, stoneId: 'stone_fire', stoneCount: 1 }],
  charmeleon: [{ targetSlug: 'charizard', minLevel: 90, stoneId: 'stone_fire', stoneCount: 1 }],
  squirtle: [{ targetSlug: 'wartortle', minLevel: 40, stoneId: 'stone_water', stoneCount: 1 }],
  wartortle: [{ targetSlug: 'blastoise', minLevel: 90, stoneId: 'stone_water', stoneCount: 1 }],
  caterpie: [{ targetSlug: 'metapod', minLevel: 14, stoneId: 'stone_leaf', stoneCount: 1 }],
  metapod: [{ targetSlug: 'butterfree', minLevel: 32, stoneId: 'stone_leaf', stoneCount: 1 }],
  weedle: [{ targetSlug: 'kakuna', minLevel: 14, stoneId: 'stone_dusk', stoneCount: 1 }],
  kakuna: [{ targetSlug: 'beedrill', minLevel: 32, stoneId: 'stone_dusk', stoneCount: 1 }],
  pidgey: [{ targetSlug: 'pidgeotto', minLevel: 34, stoneId: 'stone_moon', stoneCount: 1 }],
  pidgeotto: [{ targetSlug: 'pidgeot', minLevel: 78, stoneId: 'stone_moon', stoneCount: 1 }],
  rattata: [{ targetSlug: 'raticate', minLevel: 36, stoneId: 'stone_moon', stoneCount: 1 }],
  spearow: [{ targetSlug: 'fearow', minLevel: 40, stoneId: 'stone_moon', stoneCount: 1 }],
  ekans: [{ targetSlug: 'arbok', minLevel: 44, stoneId: 'stone_dusk', stoneCount: 1 }],
  pichu: [{ targetSlug: 'pikachu', minLevel: 25, stoneId: 'stone_thunder', stoneCount: 1 }],
  pikachu: [{ targetSlug: 'raichu', minLevel: 62, stoneId: 'stone_thunder', stoneCount: 1 }],
  sandshrew: [{ targetSlug: 'sandslash', minLevel: 46, stoneId: 'stone_metal', stoneCount: 1 }],
  'nidoran-f': [{ targetSlug: 'nidorina', minLevel: 34, stoneId: 'stone_dusk', stoneCount: 1 }],
  nidorina: [{ targetSlug: 'nidoqueen', minLevel: 78, stoneId: 'stone_moon', stoneCount: 1 }],
  'nidoran-m': [{ targetSlug: 'nidorino', minLevel: 34, stoneId: 'stone_dusk', stoneCount: 1 }],
  nidorino: [{ targetSlug: 'nidoking', minLevel: 78, stoneId: 'stone_moon', stoneCount: 1 }],
  cleffa: [{ targetSlug: 'clefairy', minLevel: 25, stoneId: 'stone_moon', stoneCount: 1 }],
  clefairy: [{ targetSlug: 'clefable', minLevel: 62, stoneId: 'stone_moon', stoneCount: 1 }],
  vulpix: [{ targetSlug: 'ninetales', minLevel: 64, stoneId: 'stone_fire', stoneCount: 1 }],
  igglybuff: [{ targetSlug: 'jigglypuff', minLevel: 25, stoneId: 'stone_moon', stoneCount: 1 }],
  jigglypuff: [{ targetSlug: 'wigglytuff', minLevel: 60, stoneId: 'stone_moon', stoneCount: 1 }],
  zubat: [{ targetSlug: 'golbat', minLevel: 36, stoneId: 'stone_dusk', stoneCount: 1 }],
  golbat: [{ targetSlug: 'crobat', minLevel: 85, stoneId: 'stone_dusk', stoneCount: 1 }],
  oddish: [{ targetSlug: 'gloom', minLevel: 36, stoneId: 'stone_leaf', stoneCount: 1 }],
  gloom: [
    { targetSlug: 'vileplume', minLevel: 76, stoneId: 'stone_leaf', stoneCount: 1 },
    { targetSlug: 'bellossom', minLevel: 76, stoneId: 'stone_sun', stoneCount: 1 },
  ],
  paras: [{ targetSlug: 'parasect', minLevel: 42, stoneId: 'stone_leaf', stoneCount: 1 }],
  venonat: [{ targetSlug: 'venomoth', minLevel: 50, stoneId: 'stone_dusk', stoneCount: 1 }],
  diglett: [{ targetSlug: 'dugtrio', minLevel: 46, stoneId: 'stone_metal', stoneCount: 1 }],
  meowth: [{ targetSlug: 'persian', minLevel: 46, stoneId: 'stone_moon', stoneCount: 1 }],
  psyduck: [{ targetSlug: 'golduck', minLevel: 56, stoneId: 'stone_water', stoneCount: 1 }],
  mankey: [{ targetSlug: 'primeape', minLevel: 52, stoneId: 'stone_sun', stoneCount: 1 }],
  growlithe: [{ targetSlug: 'arcanine', minLevel: 72, stoneId: 'stone_fire', stoneCount: 1 }],
  poliwag: [{ targetSlug: 'poliwhirl', minLevel: 38, stoneId: 'stone_water', stoneCount: 1 }],
  poliwhirl: [
    { targetSlug: 'poliwrath', minLevel: 82, stoneId: 'stone_water', stoneCount: 1 },
    { targetSlug: 'politoed', minLevel: 82, stoneId: 'stone_metal', stoneCount: 1 },
  ],
  abra: [{ targetSlug: 'kadabra', minLevel: 40, stoneId: 'stone_sun', stoneCount: 1 }],
  kadabra: [{ targetSlug: 'alakazam', minLevel: 92, stoneId: 'stone_sun', stoneCount: 1 }],
  machop: [{ targetSlug: 'machoke', minLevel: 42, stoneId: 'stone_sun', stoneCount: 1 }],
  machoke: [{ targetSlug: 'machamp', minLevel: 92, stoneId: 'stone_sun', stoneCount: 1 }],
  bellsprout: [{ targetSlug: 'weepinbell', minLevel: 36, stoneId: 'stone_leaf', stoneCount: 1 }],
  weepinbell: [{ targetSlug: 'victreebel', minLevel: 76, stoneId: 'stone_leaf', stoneCount: 1 }],
  tentacool: [{ targetSlug: 'tentacruel', minLevel: 58, stoneId: 'stone_water', stoneCount: 1 }],
  geodude: [{ targetSlug: 'graveler', minLevel: 40, stoneId: 'stone_metal', stoneCount: 1 }],
  graveler: [{ targetSlug: 'golem', minLevel: 90, stoneId: 'stone_metal', stoneCount: 1 }],
  ponyta: [{ targetSlug: 'rapidash', minLevel: 62, stoneId: 'stone_fire', stoneCount: 1 }],
  slowpoke: [
    { targetSlug: 'slowbro', minLevel: 64, stoneId: 'stone_water', stoneCount: 1 },
    { targetSlug: 'slowking', minLevel: 64, stoneId: 'stone_metal', stoneCount: 1 },
  ],
  magnemite: [{ targetSlug: 'magneton', minLevel: 56, stoneId: 'stone_thunder', stoneCount: 1 }],
  doduo: [{ targetSlug: 'dodrio', minLevel: 52, stoneId: 'stone_moon', stoneCount: 1 }],
  seel: [{ targetSlug: 'dewgong', minLevel: 56, stoneId: 'stone_ice', stoneCount: 1 }],
  grimer: [{ targetSlug: 'muk', minLevel: 58, stoneId: 'stone_dusk', stoneCount: 1 }],
  shellder: [{ targetSlug: 'cloyster', minLevel: 64, stoneId: 'stone_water', stoneCount: 1 }],
  gastly: [{ targetSlug: 'haunter', minLevel: 42, stoneId: 'stone_dusk', stoneCount: 1 }],
  haunter: [{ targetSlug: 'gengar', minLevel: 94, stoneId: 'stone_dusk', stoneCount: 1 }],
  onix: [{ targetSlug: 'steelix', minLevel: 72, stoneId: 'stone_metal', stoneCount: 1 }],
  drowzee: [{ targetSlug: 'hypno', minLevel: 52, stoneId: 'stone_sun', stoneCount: 1 }],
  krabby: [{ targetSlug: 'kingler', minLevel: 54, stoneId: 'stone_water', stoneCount: 1 }],
  voltorb: [{ targetSlug: 'electrode', minLevel: 54, stoneId: 'stone_thunder', stoneCount: 1 }],
  exeggcute: [{ targetSlug: 'exeggutor', minLevel: 66, stoneId: 'stone_leaf', stoneCount: 1 }],
  cubone: [{ targetSlug: 'marowak', minLevel: 52, stoneId: 'stone_metal', stoneCount: 1 }],
  tyrogue: [
    { targetSlug: 'hitmonlee', minLevel: 48, stoneId: 'stone_sun', stoneCount: 1 },
    { targetSlug: 'hitmonchan', minLevel: 48, stoneId: 'stone_metal', stoneCount: 1 },
    { targetSlug: 'hitmontop', minLevel: 48, stoneId: 'stone_moon', stoneCount: 1 },
  ],
  koffing: [{ targetSlug: 'weezing', minLevel: 58, stoneId: 'stone_dusk', stoneCount: 1 }],
  rhyhorn: [{ targetSlug: 'rhydon', minLevel: 70, stoneId: 'stone_metal', stoneCount: 1 }],
  chansey: [{ targetSlug: 'blissey', minLevel: 72, stoneId: 'stone_moon', stoneCount: 1 }],
  horsea: [{ targetSlug: 'seadra', minLevel: 45, stoneId: 'stone_water', stoneCount: 1 }],
  seadra: [{ targetSlug: 'kingdra', minLevel: 95, stoneId: 'stone_metal', stoneCount: 1 }],
  goldeen: [{ targetSlug: 'seaking', minLevel: 50, stoneId: 'stone_water', stoneCount: 1 }],
  staryu: [{ targetSlug: 'starmie', minLevel: 66, stoneId: 'stone_water', stoneCount: 1 }],
  scyther: [{ targetSlug: 'scizor', minLevel: 74, stoneId: 'stone_metal', stoneCount: 1 }],
  elekid: [{ targetSlug: 'electabuzz', minLevel: 52, stoneId: 'stone_thunder', stoneCount: 1 }],
  magby: [{ targetSlug: 'magmar', minLevel: 52, stoneId: 'stone_fire', stoneCount: 1 }],
  magikarp: [{ targetSlug: 'gyarados', minLevel: 68, stoneId: 'stone_water', stoneCount: 1 }],
  eevee: [
    { targetSlug: 'vaporeon', minLevel: 58, stoneId: 'stone_water', stoneCount: 1 },
    { targetSlug: 'jolteon', minLevel: 58, stoneId: 'stone_thunder', stoneCount: 1 },
    { targetSlug: 'flareon', minLevel: 58, stoneId: 'stone_fire', stoneCount: 1 },
    { targetSlug: 'espeon', minLevel: 66, stoneId: 'stone_sun', stoneCount: 1 },
    { targetSlug: 'umbreon', minLevel: 66, stoneId: 'stone_dusk', stoneCount: 1 },
  ],
  porygon: [{ targetSlug: 'porygon2', minLevel: 68, stoneId: 'stone_metal', stoneCount: 1 }],
  omanyte: [{ targetSlug: 'omastar', minLevel: 68, stoneId: 'stone_water', stoneCount: 1 }],
  kabuto: [{ targetSlug: 'kabutops', minLevel: 68, stoneId: 'stone_metal', stoneCount: 1 }],
  dratini: [{ targetSlug: 'dragonair', minLevel: 62, stoneId: 'stone_ice', stoneCount: 1 }],
  dragonair: [{ targetSlug: 'dragonite', minLevel: 110, stoneId: 'stone_ice', stoneCount: 1 }],

  // Johto Gen 2
  chikorita: [{ targetSlug: 'bayleef', minLevel: 40, stoneId: 'stone_leaf', stoneCount: 1 }],
  bayleef: [{ targetSlug: 'meganium', minLevel: 90, stoneId: 'stone_leaf', stoneCount: 1 }],
  cyndaquil: [{ targetSlug: 'quilava', minLevel: 40, stoneId: 'stone_fire', stoneCount: 1 }],
  quilava: [{ targetSlug: 'typhlosion', minLevel: 90, stoneId: 'stone_fire', stoneCount: 1 }],
  totodile: [{ targetSlug: 'croconaw', minLevel: 40, stoneId: 'stone_water', stoneCount: 1 }],
  croconaw: [{ targetSlug: 'feraligatr', minLevel: 90, stoneId: 'stone_water', stoneCount: 1 }],
  sentret: [{ targetSlug: 'furret', minLevel: 36, stoneId: 'stone_moon', stoneCount: 1 }],
  hoothoot: [{ targetSlug: 'noctowl', minLevel: 42, stoneId: 'stone_moon', stoneCount: 1 }],
  ledyba: [{ targetSlug: 'ledian', minLevel: 38, stoneId: 'stone_leaf', stoneCount: 1 }],
  spinarak: [{ targetSlug: 'ariados', minLevel: 42, stoneId: 'stone_dusk', stoneCount: 1 }],
  chinchou: [{ targetSlug: 'lanturn', minLevel: 52, stoneId: 'stone_thunder', stoneCount: 1 }],
  togepi: [{ targetSlug: 'togetic', minLevel: 45, stoneId: 'stone_sun', stoneCount: 1 }],
  natu: [{ targetSlug: 'xatu', minLevel: 52, stoneId: 'stone_sun', stoneCount: 1 }],
  mareep: [{ targetSlug: 'flaaffy', minLevel: 36, stoneId: 'stone_thunder', stoneCount: 1 }],
  flaaffy: [{ targetSlug: 'ampharos', minLevel: 84, stoneId: 'stone_thunder', stoneCount: 1 }],
  marill: [{ targetSlug: 'azumarill', minLevel: 42, stoneId: 'stone_water', stoneCount: 1 }],
  hoppip: [{ targetSlug: 'skiploom', minLevel: 34, stoneId: 'stone_leaf', stoneCount: 1 }],
  skiploom: [{ targetSlug: 'jumpluff', minLevel: 72, stoneId: 'stone_leaf', stoneCount: 1 }],
  sunkern: [{ targetSlug: 'sunflora', minLevel: 42, stoneId: 'stone_sun', stoneCount: 1 }],
  wooper: [{ targetSlug: 'quagsire', minLevel: 44, stoneId: 'stone_water', stoneCount: 1 }],
  pineco: [{ targetSlug: 'forretress', minLevel: 56, stoneId: 'stone_metal', stoneCount: 1 }],
  snubbull: [{ targetSlug: 'granbull', minLevel: 50, stoneId: 'stone_moon', stoneCount: 1 }],
  teddiursa: [{ targetSlug: 'ursaring', minLevel: 66, stoneId: 'stone_moon', stoneCount: 1 }],
  slugma: [{ targetSlug: 'magcargo', minLevel: 56, stoneId: 'stone_fire', stoneCount: 1 }],
  swinub: [{ targetSlug: 'piloswine', minLevel: 58, stoneId: 'stone_ice', stoneCount: 1 }],
  remoraid: [{ targetSlug: 'octillery', minLevel: 52, stoneId: 'stone_water', stoneCount: 1 }],
  houndour: [{ targetSlug: 'houndoom', minLevel: 66, stoneId: 'stone_dusk', stoneCount: 1 }],
  phanpy: [{ targetSlug: 'donphan', minLevel: 64, stoneId: 'stone_metal', stoneCount: 1 }],
  smoochum: [{ targetSlug: 'jynx', minLevel: 48, stoneId: 'stone_ice', stoneCount: 1 }],
  larvitar: [{ targetSlug: 'pupitar', minLevel: 64, stoneId: 'stone_metal', stoneCount: 1 }],
  pupitar: [{ targetSlug: 'tyranitar', minLevel: 115, stoneId: 'stone_dusk', stoneCount: 1 }],

  // Hoenn Gen 3
  treecko: [{ targetSlug: 'grovyle', minLevel: 40, stoneId: 'stone_leaf', stoneCount: 1 }],
  grovyle: [{ targetSlug: 'sceptile', minLevel: 90, stoneId: 'stone_leaf', stoneCount: 1 }],
  torchic: [{ targetSlug: 'combusken', minLevel: 40, stoneId: 'stone_fire', stoneCount: 1 }],
  combusken: [{ targetSlug: 'blaziken', minLevel: 90, stoneId: 'stone_fire', stoneCount: 1 }],
  mudkip: [{ targetSlug: 'marshtomp', minLevel: 40, stoneId: 'stone_water', stoneCount: 1 }],
  marshtomp: [{ targetSlug: 'swampert', minLevel: 90, stoneId: 'stone_water', stoneCount: 1 }],
  poochyena: [{ targetSlug: 'mightyena', minLevel: 42, stoneId: 'stone_dusk', stoneCount: 1 }],
  zigzagoon: [{ targetSlug: 'linoone', minLevel: 40, stoneId: 'stone_moon', stoneCount: 1 }],
  wurmple: [
    { targetSlug: 'silcoon', minLevel: 16, stoneId: 'stone_leaf', stoneCount: 1 },
    { targetSlug: 'cascoon', minLevel: 16, stoneId: 'stone_dusk', stoneCount: 1 },
  ],
  silcoon: [{ targetSlug: 'beautifly', minLevel: 42, stoneId: 'stone_leaf', stoneCount: 1 }],
  cascoon: [{ targetSlug: 'dustox', minLevel: 42, stoneId: 'stone_dusk', stoneCount: 1 }],
  lotad: [{ targetSlug: 'lombre', minLevel: 34, stoneId: 'stone_water', stoneCount: 1 }],
  lombre: [{ targetSlug: 'ludicolo', minLevel: 78, stoneId: 'stone_leaf', stoneCount: 1 }],
  seedot: [{ targetSlug: 'nuzleaf', minLevel: 34, stoneId: 'stone_leaf', stoneCount: 1 }],
  nuzleaf: [{ targetSlug: 'shiftry', minLevel: 78, stoneId: 'stone_dusk', stoneCount: 1 }],
  taillow: [{ targetSlug: 'swellow', minLevel: 46, stoneId: 'stone_moon', stoneCount: 1 }],
  wingull: [{ targetSlug: 'pelipper', minLevel: 48, stoneId: 'stone_water', stoneCount: 1 }],
  ralts: [{ targetSlug: 'kirlia', minLevel: 38, stoneId: 'stone_sun', stoneCount: 1 }],
  kirlia: [{ targetSlug: 'gardevoir', minLevel: 86, stoneId: 'stone_sun', stoneCount: 1 }],
  surskit: [{ targetSlug: 'masquerain', minLevel: 46, stoneId: 'stone_leaf', stoneCount: 1 }],
  shroomish: [{ targetSlug: 'breloom', minLevel: 50, stoneId: 'stone_leaf', stoneCount: 1 }],
  slakoth: [{ targetSlug: 'vigoroth', minLevel: 42, stoneId: 'stone_moon', stoneCount: 1 }],
  vigoroth: [{ targetSlug: 'slaking', minLevel: 98, stoneId: 'stone_moon', stoneCount: 1 }],
  nincada: [
    { targetSlug: 'ninjask', minLevel: 48, stoneId: 'stone_leaf', stoneCount: 1 },
    { targetSlug: 'shedinja', minLevel: 48, stoneId: 'stone_dusk', stoneCount: 1 },
  ],
  whismur: [{ targetSlug: 'loudred', minLevel: 42, stoneId: 'stone_moon', stoneCount: 1 }],
  loudred: [{ targetSlug: 'exploud', minLevel: 84, stoneId: 'stone_moon', stoneCount: 1 }],
  makuhita: [{ targetSlug: 'hariyama', minLevel: 54, stoneId: 'stone_sun', stoneCount: 1 }],
  azurill: [{ targetSlug: 'marill', minLevel: 28, stoneId: 'stone_water', stoneCount: 1 }],
  skitty: [{ targetSlug: 'delcatty', minLevel: 44, stoneId: 'stone_moon', stoneCount: 1 }],
  aron: [{ targetSlug: 'lairon', minLevel: 54, stoneId: 'stone_metal', stoneCount: 1 }],
  lairon: [{ targetSlug: 'aggron', minLevel: 96, stoneId: 'stone_metal', stoneCount: 1 }],
  meditite: [{ targetSlug: 'medicham', minLevel: 62, stoneId: 'stone_sun', stoneCount: 1 }],
  electrike: [{ targetSlug: 'manectric', minLevel: 56, stoneId: 'stone_thunder', stoneCount: 1 }],
  gulpin: [{ targetSlug: 'swalot', minLevel: 52, stoneId: 'stone_dusk', stoneCount: 1 }],
  carvanha: [{ targetSlug: 'sharpedo', minLevel: 60, stoneId: 'stone_dusk', stoneCount: 1 }],
  wailmer: [{ targetSlug: 'wailord', minLevel: 76, stoneId: 'stone_water', stoneCount: 1 }],
  numel: [{ targetSlug: 'camerupt', minLevel: 62, stoneId: 'stone_fire', stoneCount: 1 }],
  spoink: [{ targetSlug: 'grumpig', minLevel: 60, stoneId: 'stone_sun', stoneCount: 1 }],
  trapinch: [{ targetSlug: 'vibrava', minLevel: 56, stoneId: 'stone_metal', stoneCount: 1 }],
  vibrava: [{ targetSlug: 'flygon', minLevel: 96, stoneId: 'stone_ice', stoneCount: 1 }],
  cacnea: [{ targetSlug: 'cacturne', minLevel: 60, stoneId: 'stone_dusk', stoneCount: 1 }],
  swablu: [{ targetSlug: 'altaria', minLevel: 72, stoneId: 'stone_ice', stoneCount: 1 }],
  barboach: [{ targetSlug: 'whiscash', minLevel: 58, stoneId: 'stone_water', stoneCount: 1 }],
  corphish: [{ targetSlug: 'crawdaunt', minLevel: 58, stoneId: 'stone_dusk', stoneCount: 1 }],
  baltoy: [{ targetSlug: 'claydol', minLevel: 66, stoneId: 'stone_sun', stoneCount: 1 }],
  lileep: [{ targetSlug: 'cradily', minLevel: 72, stoneId: 'stone_leaf', stoneCount: 1 }],
  anorith: [{ targetSlug: 'armaldo', minLevel: 72, stoneId: 'stone_metal', stoneCount: 1 }],
  feebas: [{ targetSlug: 'milotic', minLevel: 78, stoneId: 'stone_water', stoneCount: 1 }],
  shuppet: [{ targetSlug: 'banette', minLevel: 64, stoneId: 'stone_dusk', stoneCount: 1 }],
  duskull: [{ targetSlug: 'dusclops', minLevel: 64, stoneId: 'stone_dusk', stoneCount: 1 }],
  wynaut: [{ targetSlug: 'wobbuffet', minLevel: 36, stoneId: 'stone_sun', stoneCount: 1 }],
  snorunt: [{ targetSlug: 'glalie', minLevel: 72, stoneId: 'stone_ice', stoneCount: 1 }],
  spheal: [{ targetSlug: 'sealeo', minLevel: 54, stoneId: 'stone_ice', stoneCount: 1 }],
  sealeo: [{ targetSlug: 'walrein', minLevel: 92, stoneId: 'stone_ice', stoneCount: 1 }],
  clamperl: [
    { targetSlug: 'huntail', minLevel: 68, stoneId: 'stone_water', stoneCount: 1 },
    { targetSlug: 'gorebyss', minLevel: 68, stoneId: 'stone_moon', stoneCount: 1 },
  ],
  bagon: [{ targetSlug: 'shelgon', minLevel: 64, stoneId: 'stone_ice', stoneCount: 1 }],
  shelgon: [{ targetSlug: 'salamence', minLevel: 115, stoneId: 'stone_ice', stoneCount: 1 }],
  beldum: [{ targetSlug: 'metang', minLevel: 64, stoneId: 'stone_metal', stoneCount: 1 }],
  metang: [{ targetSlug: 'metagross', minLevel: 115, stoneId: 'stone_metal', stoneCount: 1 }],
};

export function getEvolutionsForSpecies(slug: string): EvolutionRule[] {
  return EVOLUTION_CHAINS[slug] ?? [];
}
