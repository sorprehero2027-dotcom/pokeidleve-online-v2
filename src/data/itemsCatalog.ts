import {
  BallKind,
  BaseStatsBlock,
  BerryId,
  BoostItemId,
  BoostKind,
  BoxBagId,
  CarColorId,
  ClanDef,
  ClanEmblemId,
  ClanMember,
  ClanPassiveKind,
  ClanState,
  ClanWeeklyProgress,
  ElementType,
  GuildDonorEntry,
  HeldItemId,
  HeroBannerId,
  MountId,
  PotionKind,
  ProfessionId,
  ProfessionMaterialDef,
  ProfessionMaterialId,
  ProfessionMissionDef,
  RarityTier,
  ReviveKind,
  SantaCandyKind,
  SantaEventProgressState,
  SeasonId,
  StatusAilment,
  StatusHealKind,
  TmDef,
  TmRarity,
  TrainerAuraId,
  TrainerOutfitId,
  VipDurationDays,
  VipTierId,
  WeatherId,
} from './gameTypes';

export const TM_RARITY_META: Record<
  TmRarity,
  { label: string; badgeClass: string; borderClass: string; textClass: string }
> = {
  NORMAL: {
    label: 'Normal',
    badgeClass: 'bg-slate-800 border-slate-500 text-slate-200',
    borderClass: 'border-slate-500/60',
    textClass: 'text-slate-300',
  },
  RARO: {
    label: 'Raro',
    badgeClass: 'bg-sky-950 border-sky-400 text-sky-200',
    borderClass: 'border-sky-400/70',
    textClass: 'text-sky-300',
  },
  ÉPICO: {
    label: 'Épico',
    badgeClass: 'bg-fuchsia-950 border-fuchsia-400 text-fuchsia-200',
    borderClass: 'border-fuchsia-400/70',
    textClass: 'text-fuchsia-300',
  },
  LEGENDARIO: {
    label: 'Legendario',
    badgeClass: 'bg-amber-950 border-amber-400 text-amber-200',
    borderClass: 'border-amber-400/80',
    textClass: 'text-amber-300',
  },
};

// 50 MTs completas distribuidas por los 18 tipos y 4 rarezas (Normal, Raro, Épico, Legendario)
// Nota: Las MTs LEGENDARIAS nunca se venden en Tienda Oficial; solo se obtienen por drop de caza.
export const TM_CATALOG: TmDef[] = [
  // PLANTA (3)
  { id: 'tm01', code: 'MT01', name: 'Corte Cepa', element: 'PLANTA', category: 'Físico', targeting: 'Objetivo', power: 48, cooldown: 1.9, rarity: 'NORMAL', cost: 3600, description: 'Látigo inicial rápido de tipo Planta.' },
  { id: 'tm02', code: 'MT02', name: 'Gigadrenado', element: 'PLANTA', category: 'Especial', targeting: 'Objetivo', power: 76, cooldown: 3.1, rarity: 'RARO', cost: 9800, description: 'Energía vegetal que drena vitalidad rival.' },
  { id: 'tm03', code: 'MT03', name: 'Lluevehojas', element: 'PLANTA', category: 'Especial', targeting: 'Área', power: 118, cooldown: 5.8, rarity: 'LEGENDARIO', cost: 48000, description: 'Tormenta de hojas legendaria de máximo impacto (Solo drop de caza).' },

  // FUEGO (3)
  { id: 'tm04', code: 'MT04', name: 'Ascua Ígnea', element: 'FUEGO', category: 'Especial', targeting: 'Objetivo', power: 46, cooldown: 1.8, rarity: 'NORMAL', cost: 3600, description: 'Chispas ígneas iniciales veloces.' },
  { id: 'tm05', code: 'MT05', name: 'Colmillo Ígneo', element: 'FUEGO', category: 'Físico', targeting: 'Objetivo', power: 72, cooldown: 2.8, rarity: 'RARO', cost: 9800, description: 'Mordida abrasadora con alto crítico.' },
  { id: 'tm06', code: 'MT06', name: 'Envite Ígneo', element: 'FUEGO', category: 'Físico', targeting: 'Área', power: 112, cooldown: 5.2, rarity: 'ÉPICO', cost: 22500, description: 'Carga de fuego total devastadora.' },

  // AGUA (3)
  { id: 'tm07', code: 'MT07', name: 'Rayo Burbuja', element: 'AGUA', category: 'Especial', targeting: 'Objetivo', power: 48, cooldown: 1.9, rarity: 'NORMAL', cost: 3600, description: 'Ráfaga básica de burbujas a presión.' },
  { id: 'tm08', code: 'MT08', name: 'Acua Cola', element: 'AGUA', category: 'Físico', targeting: 'Objetivo', power: 82, cooldown: 3.1, rarity: 'RARO', cost: 10500, description: 'Azote hidráulico físico potente.' },
  { id: 'tm09', code: 'MT09', name: 'Surf Torrencial', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 98, cooldown: 4.1, rarity: 'ÉPICO', cost: 21500, description: 'Ola gigante que arrasa objetivos.' },

  // ELÉCTRICO (3)
  { id: 'tm10', code: 'MT10', name: 'Chispa Viva', element: 'ELÉCTRICO', category: 'Físico', targeting: 'Objetivo', power: 52, cooldown: 1.9, rarity: 'NORMAL', cost: 3900, description: 'Embestida cargada de electricidad inicial.' },
  { id: 'tm11', code: 'MT11', name: 'Voltiocambio', element: 'ELÉCTRICO', category: 'Especial', targeting: 'Objetivo', power: 74, cooldown: 2.7, rarity: 'RARO', cost: 10500, description: 'Descarga eléctrica táctica veloz.' },
  { id: 'tm12', code: 'MT12', name: 'Voltio Cruel', element: 'ELÉCTRICO', category: 'Físico', targeting: 'Área', power: 116, cooldown: 5.5, rarity: 'LEGENDARIO', cost: 48000, description: 'Impacto electromagnético legendario (Solo drop de caza).' },

  // VOLADOR (3)
  { id: 'tm13', code: 'MT13', name: 'Picotazo Aéreo', element: 'VOLADOR', category: 'Físico', targeting: 'Objetivo', power: 46, cooldown: 1.7, rarity: 'NORMAL', cost: 3600, description: 'Ataque veloz desde el aire.' },
  { id: 'tm14', code: 'MT14', name: 'Golpe Aéreo', element: 'VOLADOR', category: 'Físico', targeting: 'Objetivo', power: 68, cooldown: 2.5, rarity: 'RARO', cost: 9400, description: 'Corte preciso que nunca falla.' },
  { id: 'tm15', code: 'MT15', name: 'Pájaro Osado', element: 'VOLADOR', category: 'Físico', targeting: 'Área', power: 114, cooldown: 5.4, rarity: 'ÉPICO', cost: 23200, description: 'Picado envolvente de enorme potencia.' },

  // BICHO (3)
  { id: 'tm16', code: 'MT16', name: 'Picadura Feroz', element: 'BICHO', category: 'Físico', targeting: 'Objetivo', power: 54, cooldown: 1.8, rarity: 'NORMAL', cost: 3750, description: 'Golpe directo rápido de tipo Bicho.' },
  { id: 'tm17', code: 'MT17', name: 'Ida y Vuelta', element: 'BICHO', category: 'Físico', targeting: 'Objetivo', power: 74, cooldown: 2.6, rarity: 'RARO', cost: 9800, description: 'Embestida ágil con retorno inmediato.' },
  { id: 'tm18', code: 'MT18', name: 'Megacuerno', element: 'BICHO', category: 'Físico', targeting: 'Objetivo', power: 118, cooldown: 5.7, rarity: 'LEGENDARIO', cost: 47500, description: 'Estocada titánica de energía Bicho (Solo drop de caza).' },

  // VENENO (3)
  { id: 'tm19', code: 'MT19', name: 'Ácido Corrosivo', element: 'VENENO', category: 'Especial', targeting: 'Objetivo', power: 45, cooldown: 1.8, rarity: 'NORMAL', cost: 3600, description: 'Salpicadura ácida inicial.' },
  { id: 'tm20', code: 'MT20', name: 'Carga Tóxica', element: 'VENENO', category: 'Especial', targeting: 'Área', power: 75, cooldown: 2.9, rarity: 'RARO', cost: 9800, description: 'Onda tóxica concentrada.' },
  { id: 'tm21', code: 'MT21', name: 'Lanza Mugre', element: 'VENENO', category: 'Físico', targeting: 'Objetivo', power: 110, cooldown: 5.1, rarity: 'ÉPICO', cost: 22000, description: 'Proyectil venenoso de máxima densidad.' },

  // TIERRA (3)
  { id: 'tm22', code: 'MT22', name: 'Disparo Lodo', element: 'TIERRA', category: 'Especial', targeting: 'Objetivo', power: 55, cooldown: 2.0, rarity: 'NORMAL', cost: 3900, description: 'Proyectil de barro pesado inicial.' },
  { id: 'tm23', code: 'MT23', name: 'Terratemblor', element: 'TIERRA', category: 'Físico', targeting: 'Área', power: 70, cooldown: 2.8, rarity: 'RARO', cost: 10200, description: 'Sacudida sísmica controlada.' },
  { id: 'tm24', code: 'MT24', name: 'Fuerza Telúrica', element: 'TIERRA', category: 'Especial', targeting: 'Área', power: 115, cooldown: 5.5, rarity: 'LEGENDARIO', cost: 48500, description: 'Fisura tectónica legendaria (Solo drop de caza).' },

  // ROCA (3)
  { id: 'tm25', code: 'MT25', name: 'Pedrada', element: 'ROCA', category: 'Físico', targeting: 'Objetivo', power: 50, cooldown: 1.9, rarity: 'NORMAL', cost: 3750, description: 'Ráfaga rápida de rocas.' },
  { id: 'tm26', code: 'MT26', name: 'Tumba Rocas', element: 'ROCA', category: 'Físico', targeting: 'Área', power: 68, cooldown: 2.7, rarity: 'RARO', cost: 9600, description: 'Bloques pesados que frenan al rival.' },
  { id: 'tm27', code: 'MT27', name: 'Testarazo', element: 'ROCA', category: 'Físico', targeting: 'Objetivo', power: 112, cooldown: 5.2, rarity: 'ÉPICO', cost: 23200, description: 'Impacto pétreo de destrucción total.' },

  // PSÍQUICO (3)
  { id: 'tm28', code: 'MT28', name: 'Onda Mental', element: 'PSÍQUICO', category: 'Especial', targeting: 'Objetivo', power: 50, cooldown: 1.9, rarity: 'NORMAL', cost: 3900, description: 'Pulso psíquico inicial.' },
  { id: 'tm29', code: 'MT29', name: 'Psicocorte', element: 'PSÍQUICO', category: 'Físico', targeting: 'Objetivo', power: 78, cooldown: 2.8, rarity: 'RARO', cost: 10600, description: 'Hojas telequinéticas de alto crítico.' },
  { id: 'tm30', code: 'MT30', name: 'Onda Mental Suprema', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 120, cooldown: 5.9, rarity: 'LEGENDARIO', cost: 51000, description: 'Explosión psíquica digna de Mewtwo (Solo drop de caza).' },

  // HIELO (3)
  { id: 'tm31', code: 'MT31', name: 'Nieve Polvo', element: 'HIELO', category: 'Especial', targeting: 'Área', power: 46, cooldown: 1.8, rarity: 'NORMAL', cost: 3600, description: 'Brisa glacial inicial.' },
  { id: 'tm32', code: 'MT32', name: 'Colmillo Hielo', element: 'HIELO', category: 'Físico', targeting: 'Objetivo', power: 72, cooldown: 2.7, rarity: 'RARO', cost: 9800, description: 'Mordida congelante afilada.' },
  { id: 'tm33', code: 'MT33', name: 'Frío Polar', element: 'HIELO', category: 'Especial', targeting: 'Área', power: 108, cooldown: 5.0, rarity: 'ÉPICO', cost: 22500, description: 'Tormenta cristalina de hielo extremo.' },

  // DRAGÓN (2)
  { id: 'tm34', code: 'MT34', name: 'Dragoaliento', element: 'DRAGÓN', category: 'Especial', targeting: 'Objetivo', power: 65, cooldown: 2.5, rarity: 'RARO', cost: 11400, description: 'Aliento dracónico ancestral.' },
  { id: 'tm35', code: 'MT35', name: 'Enfado Dracónico', element: 'DRAGÓN', category: 'Físico', targeting: 'Área', power: 122, cooldown: 5.9, rarity: 'LEGENDARIO', cost: 52000, description: 'Furia dracónica desatada (Solo drop de caza).' },

  // FANTASMA (3)
  { id: 'tm36', code: 'MT36', name: 'Sombra Vil', element: 'FANTASMA', category: 'Físico', targeting: 'Objetivo', power: 48, cooldown: 1.6, rarity: 'NORMAL', cost: 3900, description: 'Ataque espectral instantáneo.' },
  { id: 'tm37', code: 'MT37', name: 'Infortunio', element: 'FANTASMA', category: 'Especial', targeting: 'Área', power: 76, cooldown: 2.9, rarity: 'RARO', cost: 10200, description: 'Maleficio sombrío penetrante.' },
  { id: 'tm38', code: 'MT38', name: 'Golpe Fantasma', element: 'FANTASMA', category: 'Físico', targeting: 'Objetivo', power: 102, cooldown: 4.5, rarity: 'ÉPICO', cost: 22000, description: 'Asalto desde otra dimensión.' },

  // SINIESTRO (3)
  { id: 'tm39', code: 'MT39', name: 'Finta Oscura', element: 'SINIESTRO', category: 'Físico', targeting: 'Objetivo', power: 56, cooldown: 1.9, rarity: 'NORMAL', cost: 3900, description: 'Golpe sorpresivo veloz.' },
  { id: 'tm40', code: 'MT40', name: 'Tajo Umbrío', element: 'SINIESTRO', category: 'Físico', targeting: 'Objetivo', power: 78, cooldown: 2.8, rarity: 'RARO', cost: 10600, description: 'Corte oscuro de alto crítico.' },
  { id: 'tm41', code: 'MT41', name: 'Juego Sucio', element: 'SINIESTRO', category: 'Físico', targeting: 'Objetivo', power: 104, cooldown: 4.6, rarity: 'ÉPICO', cost: 22200, description: 'Contragolpe implacable entre sombras.' },

  // ACERO (3)
  { id: 'tm42', code: 'MT42', name: 'Puño Bala', element: 'ACERO', category: 'Físico', targeting: 'Objetivo', power: 50, cooldown: 1.6, rarity: 'NORMAL', cost: 4050, description: 'Impacto metálico de alta prioridad.' },
  { id: 'tm43', code: 'MT43', name: 'Cabeza Hierro', element: 'ACERO', category: 'Físico', targeting: 'Objetivo', power: 82, cooldown: 3.1, rarity: 'RARO', cost: 11000, description: 'Cabezazo de acero sólido.' },
  { id: 'tm44', code: 'MT44', name: 'Cañón Destello', element: 'ACERO', category: 'Especial', targeting: 'Área', power: 104, cooldown: 4.5, rarity: 'ÉPICO', cost: 22400, description: 'Haz luminoso de energía metálica.' },

  // LUCHA (2)
  { id: 'tm45', code: 'MT45', name: 'Golpe Roca', element: 'LUCHA', category: 'Físico', targeting: 'Objetivo', power: 48, cooldown: 1.8, rarity: 'NORMAL', cost: 3600, description: 'Puño marcial inicial rompedor.' },
  { id: 'tm46', code: 'MT46', name: 'A Bocajarro', element: 'LUCHA', category: 'Físico', targeting: 'Objetivo', power: 115, cooldown: 5.4, rarity: 'ÉPICO', cost: 23800, description: 'Asalto marcial cuerpo a cuerpo total.' },

  // HADA (2)
  { id: 'tm47', code: 'MT47', name: 'Voz Cautivadora', element: 'HADA', category: 'Especial', targeting: 'Área', power: 50, cooldown: 1.8, rarity: 'NORMAL', cost: 3750, description: 'Melodía brillante inicial.' },
  { id: 'tm48', code: 'MT48', name: 'Carantoña', element: 'HADA', category: 'Físico', targeting: 'Objetivo', power: 98, cooldown: 4.2, rarity: 'ÉPICO', cost: 21800, description: 'Embestida feérica de gran fuerza.' },

  // NORMAL (2)
  { id: 'tm49', code: 'MT49', name: 'Corte Veloz', element: 'NORMAL', category: 'Físico', targeting: 'Objetivo', power: 52, cooldown: 1.7, rarity: 'NORMAL', cost: 3400, description: 'Tajo clásico compatible con casi todos.' },
  { id: 'tm50', code: 'MT50', name: 'Giga Impacto', element: 'NORMAL', category: 'Físico', targeting: 'Área', power: 124, cooldown: 6.1, rarity: 'LEGENDARIO', cost: 54000, description: 'La técnica suprema física definitiva (Solo drop de caza).' },

  // 18 NUEVAS MTs LEGENDARIAS DE ÉLITE (1 por clase elemental · Solo drop de caza)
  { id: 'tm51', code: 'MT51', name: 'Ira de la Naturaleza', element: 'PLANTA', category: 'Especial', targeting: 'Área', power: 128, cooldown: 6.1, rarity: 'LEGENDARIO', cost: 62000, description: 'Desata pilares de raíces esmeralda y lianas ancestrales sobre el área (Solo drop de caza).' },
  { id: 'tm52', code: 'MT52', name: 'Impacto Meteoro', element: 'FUEGO', category: 'Especial', targeting: 'Área', power: 130, cooldown: 6.2, rarity: 'LEGENDARIO', cost: 64000, description: 'Convoca un meteoro magmático ardiente que detona con ondas de fuego (Solo drop de caza).' },
  { id: 'tm53', code: 'MT53', name: 'Maelstrom Abisal', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 126, cooldown: 6.0, rarity: 'LEGENDARIO', cost: 62000, description: 'Remolino oceánico abisal con géiseres y espuma cristalina de alta presión (Solo drop de caza).' },
  { id: 'tm54', code: 'MT54', name: 'Cadena de Relámpagos', element: 'ELÉCTRICO', category: 'Especial', targeting: 'Área', power: 128, cooldown: 6.0, rarity: 'LEGENDARIO', cost: 63000, description: 'Descarga arcos voltaicos encadenados que fulminan a todo objetivo cercano (Solo drop de caza).' },
  { id: 'tm55', code: 'MT55', name: 'Tifón Celestial', element: 'VOLADOR', category: 'Especial', targeting: 'Área', power: 124, cooldown: 5.9, rarity: 'LEGENDARIO', cost: 60000, description: 'Vórtice huracanado de cuchillas celestes de viento ascendente (Solo drop de caza).' },
  { id: 'tm56', code: 'MT56', name: 'Enjambre Imperial', element: 'BICHO', category: 'Físico', targeting: 'Área', power: 124, cooldown: 5.9, rarity: 'LEGENDARIO', cost: 60000, description: 'Formación de aguijones bioluminiscentes esmeralda que atraviesan defensas (Solo drop de caza).' },
  { id: 'tm57', code: 'MT57', name: 'Plaga Carmesí', element: 'VENENO', category: 'Especial', targeting: 'Área', power: 125, cooldown: 6.0, rarity: 'LEGENDARIO', cost: 61000, description: 'Géiseres corrosivos púrpura y neblina tóxica de alto impacto (Solo drop de caza).' },
  { id: 'tm58', code: 'MT58', name: 'Falla Tectónica', element: 'TIERRA', category: 'Físico', targeting: 'Área', power: 129, cooldown: 6.2, rarity: 'LEGENDARIO', cost: 63000, description: 'Resquebraja la corteza terrestre liberando grietas sísmicas y magma (Solo drop de caza).' },
  { id: 'tm59', code: 'MT59', name: 'Púas de Obsidiana', element: 'ROCA', category: 'Físico', targeting: 'Área', power: 126, cooldown: 6.0, rarity: 'LEGENDARIO', cost: 62000, description: 'Erupción de estalagmitas afiladas de obsidiana que empalan el área (Solo drop de caza).' },
  { id: 'tm60', code: 'MT60', name: 'Singularidad Astral', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 130, cooldown: 6.3, rarity: 'LEGENDARIO', cost: 65000, description: 'Colapso telequinético estelar con anillos de gravedad psíquica (Solo drop de caza).' },
  { id: 'tm61', code: 'MT61', name: 'Invierno Eterno', element: 'HIELO', category: 'Especial', targeting: 'Área', power: 128, cooldown: 6.1, rarity: 'LEGENDARIO', cost: 63000, description: 'Tormenta glacial absoluta con cristales y pilares de hielo eterno (Solo drop de caza).' },
  { id: 'tm62', code: 'MT62', name: 'Juicio Dracónico', element: 'DRAGÓN', category: 'Especial', targeting: 'Área', power: 132, cooldown: 6.4, rarity: 'LEGENDARIO', cost: 68000, description: 'Fulgor dracónico ancestral con runas imperiales y meteoros violeta (Solo drop de caza).' },
  { id: 'tm63', code: 'MT63', name: 'Juicio Espectral', element: 'FANTASMA', category: 'Especial', targeting: 'Área', power: 126, cooldown: 6.0, rarity: 'LEGENDARIO', cost: 62000, description: 'Fuego fatuo abismal y sello espectral que consume la energía vital (Solo drop de caza).' },
  { id: 'tm64', code: 'MT64', name: 'Golpe del Verdugo', element: 'SINIESTRO', category: 'Físico', targeting: 'Objetivo', power: 130, cooldown: 5.8, rarity: 'LEGENDARIO', cost: 64000, description: 'Tajo doble del verdugo con destellos carmesí y sombras cortantes (Solo drop de caza).' },
  { id: 'tm65', code: 'MT65', name: 'Forja Orbital', element: 'ACERO', category: 'Físico', targeting: 'Área', power: 127, cooldown: 6.1, rarity: 'LEGENDARIO', cost: 62000, description: 'Lluvia de hojas de acero sagrado con ondas expansivas metálicas (Solo drop de caza).' },
  { id: 'tm66', code: 'MT66', name: 'Puño Cataclismo', element: 'LUCHA', category: 'Físico', targeting: 'Objetivo', power: 130, cooldown: 5.9, rarity: 'LEGENDARIO', cost: 64000, description: 'Impacto marcial sónico con onda de choque dorada y estela ígnea (Solo drop de caza).' },
  { id: 'tm67', code: 'MT67', name: 'Resplandor Estelar', element: 'HADA', category: 'Especial', targeting: 'Área', power: 126, cooldown: 6.0, rarity: 'LEGENDARIO', cost: 62000, description: 'Constelación de estrellas feéricas que detonan en un halo prismático (Solo drop de caza).' },
  { id: 'tm68', code: 'MT68', name: 'Colapso Supremo', element: 'NORMAL', category: 'Especial', targeting: 'Área', power: 132, cooldown: 6.4, rarity: 'LEGENDARIO', cost: 66000, description: 'Implosión pura de energía blanca y ondas concéntricas definitivas (Solo drop de caza).' },

  // 10 MTs EMBLEMÁTICAS DE HOENN (Exclusivas de caza en zonas H1–H19 y Santuarios de Hoenn)
  { id: 'tm69', code: 'MT69', name: 'Hoja Aguda', element: 'PLANTA', category: 'Físico', targeting: 'Área', power: 118, cooldown: 4.2, rarity: 'ÉPICO', cost: 29500, hoennExclusive: true, description: 'Torbellino esmeralda de hojas afiladas insignia de Sceptile (Exclusiva de caza en Hoenn).' },
  { id: 'tm70', code: 'MT70', name: 'Patada Ígnea', element: 'FUEGO', category: 'Físico', targeting: 'Área', power: 122, cooldown: 4.5, rarity: 'ÉPICO', cost: 31000, hoennExclusive: true, description: 'Patada marcial envuelta en chorros solares de Blaziken (Exclusiva de caza en Hoenn).' },
  { id: 'tm71', code: 'MT71', name: 'Agua Lodosa', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 120, cooldown: 4.4, rarity: 'ÉPICO', cost: 30500, hoennExclusive: true, description: 'Maelstrom abisal de oleaje y lodo tectónico de Swampert (Exclusiva de caza en Hoenn).' },
  { id: 'tm72', code: 'MT72', name: 'Puño Meteoro', element: 'ACERO', category: 'Físico', targeting: 'Área', power: 134, cooldown: 5.7, rarity: 'LEGENDARIO', cost: 69000, hoennExclusive: true, description: 'Cometa metálico estelar de impacto colosal insignia de Metagross (Exclusiva de caza en Hoenn).' },
  { id: 'tm73', code: 'MT73', name: 'Ascenso Draco', element: 'VOLADOR', category: 'Físico', targeting: 'Área', power: 138, cooldown: 6.1, rarity: 'LEGENDARIO', cost: 76000, hoennExclusive: true, description: 'Descenso esmeralda imperial de Rayquaza desde la estratosfera (Exclusiva de caza en Hoenn).' },
  { id: 'tm74', code: 'MT74', name: 'Pulso Primigenio', element: 'AGUA', category: 'Especial', targeting: 'Área', power: 136, cooldown: 6.0, rarity: 'LEGENDARIO', cost: 75000, hoennExclusive: true, description: 'Orbe oceánico ancestral de Kyogre que desata olas primigenias (Exclusiva de caza en Hoenn).' },
  { id: 'tm75', code: 'MT75', name: 'Filo del Abismo', element: 'TIERRA', category: 'Físico', targeting: 'Área', power: 136, cooldown: 6.0, rarity: 'LEGENDARIO', cost: 75000, hoennExclusive: true, description: 'Hojas tectónicas de magma de Groudon que parten la corteza (Exclusiva de caza en Hoenn).' },
  { id: 'tm76', code: 'MT76', name: 'Deseo Oculto', element: 'ACERO', category: 'Especial', targeting: 'Área', power: 135, cooldown: 5.9, rarity: 'LEGENDARIO', cost: 74000, hoennExclusive: true, description: 'Destello celestial dorado invocado desde las estrellas por Jirachi (Exclusiva de caza en Hoenn).' },
  { id: 'tm77', code: 'MT77', name: 'Psicoataque', element: 'PSÍQUICO', category: 'Especial', targeting: 'Área', power: 138, cooldown: 6.2, rarity: 'LEGENDARIO', cost: 76000, hoennExclusive: true, description: 'Hélice cósmica de energía psíquica pura desatada por Deoxys (Exclusiva de caza en Hoenn).' },
  { id: 'tm78', code: 'MT78', name: 'Pulso Dragón', element: 'DRAGÓN', category: 'Especial', targeting: 'Área', power: 132, cooldown: 5.6, rarity: 'LEGENDARIO', cost: 71000, hoennExclusive: true, description: 'Onda dracónica prismática de Salamence, Latios y Latias (Exclusiva de caza en Hoenn).' },
];

export const TM_BY_ID: Record<string, TmDef> = Object.fromEntries(
  TM_CATALOG.map((t) => [t.id, t])
);

export interface HeldItemDef {
  id: HeldItemId;
  name: string;
  cost: number;
  gemCost: number;
  shortEffect: string;
  description: string;
}

export const HELD_ITEMS_CATALOG: Record<HeldItemId, HeldItemDef> = {
  item_leftovers: {
    id: 'item_leftovers',
    name: 'Restos',
    cost: 12500,
    gemCost: 12,
    shortEffect: '+6% PS/turno',
    description: 'Restaura 6% de PS máximos periódicamente durante la caza y Arena. Exclusivo de Tienda VIP y Pase.',
  },
  item_choice_band: {
    id: 'item_choice_band',
    name: 'Cinta Elección',
    cost: 14500,
    gemCost: 12,
    shortEffect: '+20% ATQ / AT.ESP',
    description: 'Incrementa el ataque físico y especial del Pokémon en un 20%. Exclusivo de Tienda VIP y Pase.',
  },
  item_life_orb: {
    id: 'item_life_orb',
    name: 'Vidasfera',
    cost: 18500,
    gemCost: 12,
    shortEffect: '+28% Daño',
    description: 'Potencia un 28% todos los golpes (consume 3% PS al atacar). Exclusivo de Tienda VIP y Pase.',
  },
  item_rocky_helmet: {
    id: 'item_rocky_helmet',
    name: 'Casco Dentado',
    cost: 13800,
    gemCost: 12,
    shortEffect: '+18% DEF · Refleja',
    description: 'Aumenta 18% las defensas y devuelve 15% del daño al atacante. Exclusivo de Tienda VIP y Pase.',
  },
  item_focus_sash: {
    id: 'item_focus_sash',
    name: 'Banda Focus',
    cost: 16500,
    gemCost: 12,
    shortEffect: '+12% Esquiva · Focus',
    description: 'Suma +12% Evasión y resiste con 1 PS un golpe letal. Exclusivo de Tienda VIP y Pase.',
  },
  item_expert_belt: {
    id: 'item_expert_belt',
    name: 'Cinturón Experto',
    cost: 17200,
    gemCost: 12,
    shortEffect: '+18% VEL · +10% Crít · +22% Sup. Ef.',
    description: 'Aumenta 18% la Velocidad, +10% Prob. Crítica y +22% de daño en golpes Súper Eficaces. Exclusivo de Tienda VIP y Pase.',
  },
};

export const HELD_ITEM_ORDER: HeldItemId[] = [
  'item_leftovers',
  'item_choice_band',
  'item_life_orb',
  'item_rocky_helmet',
  'item_focus_sash',
  'item_expert_belt',
];

export function rollRandomWelcomeHeldItem(rng: () => number = Math.random): HeldItemId {
  const idx = Math.min(
    HELD_ITEM_ORDER.length - 1,
    Math.max(0, Math.floor(rng() * HELD_ITEM_ORDER.length))
  );
  return HELD_ITEM_ORDER[idx];
}

export interface BerryDef {
  id: BerryId;
  name: string;
  cost: number;
  shortEffect: string;
  description: string;
}

// Duración menor a 5 minutos para todas las bayas y efecto moderado
export const BERRY_DURATION_MS: Record<BerryId, number> = {
  berry_sitrus: 4 * 60 * 1000,
  berry_lum: 4.5 * 60 * 1000,
  berry_oran: 3.5 * 60 * 1000,
  berry_cheri: 4 * 60 * 1000,
};

export const BERRIES_CATALOG: Record<BerryId, BerryDef> = {
  berry_sitrus: {
    id: 'berry_sitrus',
    name: 'Baya Zidra',
    cost: 1750,
    shortEffect: 'Cura +14% PS · 4m',
    description: 'Dura 4 min. Al bajar de 45% PS cura +14% de salud periódicamente.',
  },
  berry_lum: {
    id: 'berry_lum',
    name: 'Baya Ziuela',
    cost: 2100,
    shortEffect: '-8% Daño · Cura 4m30s',
    description: 'Dura 4m 30s. Reduce 8% el daño recibido y recupera +10% PS críticos.',
  },
  berry_oran: {
    id: 'berry_oran',
    name: 'Baya Aranja',
    cost: 1250,
    shortEffect: 'Cura +75 PS · 3m30s',
    description: 'Dura 3m 30s. Restaura +75 PS automáticamente al bajar de 55% PS.',
  },
  berry_cheri: {
    id: 'berry_cheri',
    name: 'Baya Zreza',
    cost: 1650,
    shortEffect: '-7% CD · +5% VEL · 4m',
    description: 'Dura 4 min. Acelera 7% la recarga de habilidades y suma +5% Velocidad.',
  },
};

export const BERRY_ORDER: BerryId[] = [
  'berry_sitrus',
  'berry_lum',
  'berry_oran',
  'berry_cheri',
];

export interface ReviveItemDef {
  id: ReviveKind;
  name: string;
  restorePct: 50 | 100;
  cost: number;
  shortEffect: string;
  description: string;
}

export const REVIVE_ORDER: ReviveKind[] = ['revive_50', 'revive_100'];

export const REVIVE_CATALOG: Record<ReviveKind, ReviveItemDef> = {
  revive_50: {
    id: 'revive_50',
    name: 'Revivir (50% PS)',
    restorePct: 50,
    cost: 4600,
    shortEffect: 'Revive con 50% PS',
    description:
      'Poción revitalizante cristalina que reanima a un Pokémon debilitado devolviéndole el 50% de sus PS máximos.',
  },
  revive_100: {
    id: 'revive_100',
    name: 'Revivir Máximo (100% PS)',
    restorePct: 100,
    cost: 10500,
    shortEffect: 'Revive con 100% PS',
    description:
      'Elixir estelar supremo que reanima a un Pokémon debilitado restaurando el 100% de sus PS.',
  },
};

export interface StatusHealItemDef {
  id: StatusHealKind;
  name: string;
  cures: StatusAilment;
  statusLabel: string;
  cost: number;
  shortEffect: string;
  description: string;
}

export const STATUS_HEAL_ORDER: StatusHealKind[] = ['burn_heal', 'antidote'];

export const STATUS_HEAL_CATALOG: Record<StatusHealKind, StatusHealItemDef> = {
  burn_heal: {
    id: 'burn_heal',
    name: 'Antiquemar',
    cures: 'burn',
    statusLabel: 'Quemadura',
    cost: 1650,
    shortEffect: 'Cura Quemadura',
    description:
      'Aerosol refrescante que alivia al instante la Quemadura de tu Pokémon y evita el daño por calor y la pérdida de Ataque físico.',
  },
  antidote: {
    id: 'antidote',
    name: 'Antídoto',
    cures: 'poison',
    statusLabel: 'Envenenamiento',
    cost: 1550,
    shortEffect: 'Cura Veneno',
    description:
      'Poción purificadora que neutraliza el Veneno en sangre y detiene la pérdida periódica de PS en combate.',
  },
};

export const ESSENCE_ELEMENTS: ElementType[] = [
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

export const CANDY_MAX_PER_STAT = 50;
export const CANDY_MAX_STATS = 3;
export const CANDY_MAX_POINTS = CANDY_MAX_PER_STAT * CANDY_MAX_STATS;

export const CANDY_STAT_META: { key: keyof BaseStatsBlock; label: string }[] = [
  { key: 'ps', label: 'PS' },
  { key: 'atk', label: 'ATQ' },
  { key: 'def', label: 'DEF' },
  { key: 'spAtk', label: 'AT.ESP' },
  { key: 'spDef', label: 'DEF.ESP' },
  { key: 'vel', label: 'VEL' },
];

export function getCreatureCandySummary(candyStats?: Partial<BaseStatsBlock>): {
  totalPoints: number;
  remainingPoints: number;
  unlockedStats: { key: keyof BaseStatsBlock; label: string; points: number }[];
  maxPoints: number;
  maxStats: number;
  perStatMax: number;
} {
  const unlockedStats: { key: keyof BaseStatsBlock; label: string; points: number }[] = [];
  let totalPoints = 0;
  for (const m of CANDY_STAT_META) {
    const pts = Math.min(CANDY_MAX_PER_STAT, Math.max(0, Math.floor(candyStats?.[m.key] ?? 0)));
    if (pts > 0) {
      unlockedStats.push({ key: m.key, label: m.label, points: pts });
      totalPoints += pts;
    }
  }
  return {
    totalPoints: Math.min(CANDY_MAX_POINTS, totalPoints),
    remainingPoints: Math.max(0, CANDY_MAX_POINTS - totalPoints),
    unlockedStats: unlockedStats.slice(0, CANDY_MAX_STATS),
    maxPoints: CANDY_MAX_POINTS,
    maxStats: CANDY_MAX_STATS,
    perStatMax: CANDY_MAX_PER_STAT,
  };
}

export interface LeagueLeaderDef {
  id: string;
  order: number;
  name: string;
  title: string;
  badgeName: string;
  specialty: ElementType;
  recommendedLevel: number;
  rewardGold: number;
  rewardPotions: number;
  rewardSuperPotions: number;
  rewardAntidotes: number;
  rewardBurnHeals: number;
  rewardTmId: string;
  team: { slug: string; level: number }[];
}

export const LEAGUE_LEADERS: LeagueLeaderDef[] = [
  {
    id: 'leader_brock',
    order: 1,
    name: 'Brock',
    title: 'Líder de Ciudad Plateada',
    badgeName: 'Medalla Roca',
    specialty: 'ROCA',
    recommendedLevel: 14,
    rewardGold: 2800,
    rewardPotions: 6,
    rewardSuperPotions: 1,
    rewardAntidotes: 3,
    rewardBurnHeals: 3,
    rewardTmId: 'tm26',
    team: [
      { slug: 'geodude', level: 12 },
      { slug: 'onix', level: 15 },
    ],
  },
  {
    id: 'leader_misty',
    order: 2,
    name: 'Misty',
    title: 'Líder de Ciudad Celeste',
    badgeName: 'Medalla Cascada',
    specialty: 'AGUA',
    recommendedLevel: 24,
    rewardGold: 4500,
    rewardPotions: 8,
    rewardSuperPotions: 2,
    rewardAntidotes: 4,
    rewardBurnHeals: 4,
    rewardTmId: 'tm08',
    team: [
      { slug: 'staryu', level: 21 },
      { slug: 'starmie', level: 25 },
    ],
  },
  {
    id: 'leader_surge',
    order: 3,
    name: 'Lt. Surge',
    title: 'Líder de Ciudad Carmín',
    badgeName: 'Medalla Trueno',
    specialty: 'ELÉCTRICO',
    recommendedLevel: 34,
    rewardGold: 7000,
    rewardPotions: 10,
    rewardSuperPotions: 3,
    rewardAntidotes: 5,
    rewardBurnHeals: 5,
    rewardTmId: 'tm11',
    team: [
      { slug: 'pikachu', level: 30 },
      { slug: 'raichu', level: 35 },
    ],
  },
  {
    id: 'leader_erika',
    order: 4,
    name: 'Erika',
    title: 'Líder de Ciudad Azulona',
    badgeName: 'Medalla Arcoíris',
    specialty: 'PLANTA',
    recommendedLevel: 46,
    rewardGold: 10000,
    rewardPotions: 10,
    rewardSuperPotions: 4,
    rewardAntidotes: 6,
    rewardBurnHeals: 5,
    rewardTmId: 'tm02',
    team: [
      { slug: 'victreebel', level: 42 },
      { slug: 'vileplume', level: 45 },
      { slug: 'venusaur', level: 48 },
    ],
  },
  {
    id: 'leader_sabrina',
    order: 5,
    name: 'Sabrina',
    title: 'Maestra Psíquica de Azafrán',
    badgeName: 'Medalla Pantano',
    specialty: 'PSÍQUICO',
    recommendedLevel: 64,
    rewardGold: 13500,
    rewardPotions: 12,
    rewardSuperPotions: 5,
    rewardAntidotes: 7,
    rewardBurnHeals: 7,
    rewardTmId: 'tm29',
    team: [
      { slug: 'espeon', level: 60 },
      { slug: 'alakazam', level: 65 },
    ],
  },
  {
    id: 'leader_blaine',
    order: 6,
    name: 'Blaine',
    title: 'Señor Volcánico de Canela',
    badgeName: 'Medalla Volcán',
    specialty: 'FUEGO',
    recommendedLevel: 82,
    rewardGold: 18000,
    rewardPotions: 12,
    rewardSuperPotions: 6,
    rewardAntidotes: 8,
    rewardBurnHeals: 10,
    rewardTmId: 'tm06',
    team: [
      { slug: 'arcanine', level: 78 },
      { slug: 'magmar', level: 80 },
      { slug: 'charizard', level: 84 },
    ],
  },
  {
    id: 'leader_lance',
    order: 7,
    name: 'Lance',
    title: 'Campeón Dragón de la Meseta',
    badgeName: 'Emblema Dragón',
    specialty: 'DRAGÓN',
    recommendedLevel: 105,
    rewardGold: 26000,
    rewardPotions: 14,
    rewardSuperPotions: 8,
    rewardAntidotes: 10,
    rewardBurnHeals: 10,
    rewardTmId: 'tm35',
    team: [
      { slug: 'gyarados', level: 98 },
      { slug: 'kingdra', level: 102 },
      { slug: 'dragonite', level: 108 },
    ],
  },
  {
    id: 'leader_red',
    order: 8,
    name: 'Entrenador Rojo',
    title: 'Leyenda de Cumbre Plateada',
    badgeName: 'Corona PokeIdleVe',
    specialty: 'NORMAL',
    recommendedLevel: 140,
    rewardGold: 45000,
    rewardPotions: 15,
    rewardSuperPotions: 12,
    rewardAntidotes: 12,
    rewardBurnHeals: 12,
    rewardTmId: 'tm50',
    team: [
      { slug: 'pikachu', level: 132 },
      { slug: 'tyranitar', level: 138 },
      { slug: 'lugia', level: 145 },
    ],
  },
];

export interface GuildMemberDef {
  name: string;
  level: number;
  role: string;
  aceSlug: string;
  contribution: number;
}

export interface GuildDef {
  id: string;
  name: string;
  motto: string;
  bonusLabel: string;
  accentClass: string;
  members: GuildMemberDef[];
}

export const GUILDS_CATALOG: GuildDef[] = [
  {
    id: 'orden_kanto',
    name: 'Orden de Kanto',
    motto: 'Disciplina elemental y dominio de los gimnasios clásicos.',
    bonusLabel: '+12% Oro y +10% EXP de Caza',
    accentClass: 'border-cyan-400/70 text-cyan-300',
    members: [
      { name: 'Rojo Kanto', level: 145, role: 'Gran Maestre', aceSlug: 'charizard', contribution: 4820 },
      { name: 'Sabrina', level: 118, role: 'Comandante', aceSlug: 'alakazam', contribution: 3490 },
      { name: 'Azul', level: 114, role: 'Estratega', aceSlug: 'blastoise', contribution: 3120 },
      { name: 'Erika', level: 92, role: 'Oficial', aceSlug: 'vileplume', contribution: 2150 },
      { name: 'Misty', level: 84, role: 'Exploradora', aceSlug: 'starmie', contribution: 1740 },
    ],
  },
  {
    id: 'guardianes_johto',
    name: 'Guardianes de Johto',
    motto: 'Exploradores de ruinas ancestrales y santuarios legendarios.',
    bonusLabel: '+15% Prob. Drops de Piedras y MTs',
    accentClass: 'border-amber-400/70 text-amber-300',
    members: [
      { name: 'Lance', level: 152, role: 'Gran Maestre', aceSlug: 'dragonite', contribution: 5210 },
      { name: 'Oro Johto', level: 136, role: 'Comandante', aceSlug: 'typhlosion', contribution: 4080 },
      { name: 'Yasmina', level: 112, role: 'Estratega', aceSlug: 'steelix', contribution: 2890 },
      { name: 'Morti', level: 98, role: 'Oficial', aceSlug: 'gengar', contribution: 2310 },
      { name: 'Plata', level: 95, role: 'Cazador', aceSlug: 'tyranitar', contribution: 1960 },
    ],
  },
  {
    id: 'vanguardia_shiny',
    name: 'Vanguardia Shiny',
    motto: 'Cazadores competitivos de variantes cromáticas y Arena PvP.',
    bonusLabel: '+10% Daño en Arena y Liga',
    accentClass: 'border-fuchsia-400/70 text-fuchsia-300',
    members: [
      { name: 'Lira Prismática', level: 140, role: 'Gran Maestre', aceSlug: 'espeon', contribution: 4950 },
      { name: 'Koga Sombrío', level: 126, role: 'Comandante', aceSlug: 'crobat', contribution: 3740 },
      { name: 'Lorelei', level: 119, role: 'Estratega', aceSlug: 'lapras', contribution: 3040 },
      { name: 'Blaine', level: 105, role: 'Oficial', aceSlug: 'arcanine', contribution: 2420 },
      { name: 'Cristal', level: 94, role: 'Rastreadora', aceSlug: 'suicune', contribution: 1880 },
    ],
  },
];

export interface BoostItemDef {
  id: BoostItemId;
  kind: BoostKind;
  name: string;
  shortLabel: string;
  durationMin: number;
  powerPct: number;
  tierBadge: '30m' | '1h' | '2h';
  gemCost: number;
  description: string;
  accentClass: string;
}

export const BOOST_CATALOG: Record<BoostItemId, BoostItemDef> = {
  boost_poke_exp_30m: {
    id: 'boost_poke_exp_30m',
    kind: 'poke_exp',
    name: 'Bono EXP Pokémon (30 min)',
    shortLabel: 'x2 EXP Pkm · 30m',
    durationMin: 30,
    powerPct: 100,
    tierBadge: '30m',
    gemCost: 3,
    description: 'Duplica (x2) toda la experiencia que ganan tus Pokémon en combate durante 30 minutos.',
    accentClass: 'border-emerald-400/70 text-emerald-300',
  },
  boost_poke_exp_1h: {
    id: 'boost_poke_exp_1h',
    kind: 'poke_exp',
    name: 'Bono EXP Pokémon (1 h)',
    shortLabel: 'x2 EXP Pkm · 1h',
    durationMin: 60,
    powerPct: 100,
    tierBadge: '1h',
    gemCost: 5,
    description: 'Duplica (x2) toda la experiencia que ganan tus Pokémon en combate durante 1 hora.',
    accentClass: 'border-emerald-400/70 text-emerald-300',
  },
  boost_poke_exp_2h: {
    id: 'boost_poke_exp_2h',
    kind: 'poke_exp',
    name: 'Bono EXP Pokémon (2 h)',
    shortLabel: 'x2 EXP Pkm · 2h',
    durationMin: 120,
    powerPct: 100,
    tierBadge: '2h',
    gemCost: 9,
    description: 'Duplica (x2) toda la experiencia Pokémon durante 2 horas (Edición Premium).',
    accentClass: 'border-emerald-300 text-emerald-200',
  },
  boost_trainer_exp_30m: {
    id: 'boost_trainer_exp_30m',
    kind: 'trainer_exp',
    name: 'Bono EXP Entrenador (30 min)',
    shortLabel: 'x2 EXP Ent · 30m',
    durationMin: 30,
    powerPct: 100,
    tierBadge: '30m',
    gemCost: 3,
    description: 'Duplica (x2) la experiencia de Entrenador para alcanzar antes el Nv. 120 (30 min).',
    accentClass: 'border-sky-400/70 text-sky-300',
  },
  boost_trainer_exp_1h: {
    id: 'boost_trainer_exp_1h',
    kind: 'trainer_exp',
    name: 'Bono EXP Entrenador (1 h)',
    shortLabel: 'x2 EXP Ent · 1h',
    durationMin: 60,
    powerPct: 100,
    tierBadge: '1h',
    gemCost: 5,
    description: 'Duplica (x2) la experiencia de Entrenador para subir rápido de rango durante 1 hora.',
    accentClass: 'border-sky-400/70 text-sky-300',
  },
  boost_trainer_exp_2h: {
    id: 'boost_trainer_exp_2h',
    kind: 'trainer_exp',
    name: 'Bono EXP Entrenador (2 h)',
    shortLabel: 'x2 EXP Ent · 2h',
    durationMin: 120,
    powerPct: 100,
    tierBadge: '2h',
    gemCost: 9,
    description: 'Duplica (x2) la experiencia de Entrenador durante 2 horas (Edición Premium).',
    accentClass: 'border-sky-300 text-sky-200',
  },
  boost_capture_25_30m: {
    id: 'boost_capture_25_30m',
    kind: 'capture',
    name: 'Bono Captura +25% (30 min)',
    shortLabel: '+25% Cap · 30m',
    durationMin: 30,
    powerPct: 25,
    tierBadge: '30m',
    gemCost: 4,
    description: 'Aumenta +25% la probabilidad de éxito al lanzar cualquier Poké Ball durante 30 minutos.',
    accentClass: 'border-cyan-400/70 text-cyan-300',
  },
  boost_capture_40_1h: {
    id: 'boost_capture_40_1h',
    kind: 'capture',
    name: 'Bono Captura +40% (1 h)',
    shortLabel: '+40% Cap · 1h',
    durationMin: 60,
    powerPct: 40,
    tierBadge: '1h',
    gemCost: 7,
    description: 'Aumenta +40% la tasa de captura con Poké Balls durante 1 hora completa.',
    accentClass: 'border-cyan-300 text-cyan-200',
  },
  boost_capture_40_2h: {
    id: 'boost_capture_40_2h',
    kind: 'capture',
    name: 'Bono Captura +40% (2 h)',
    shortLabel: '+40% Cap · 2h',
    durationMin: 120,
    powerPct: 40,
    tierBadge: '2h',
    gemCost: 11,
    description: 'Aumenta +40% la tasa de captura durante 2 horas continuas (Edición Premium).',
    accentClass: 'border-cyan-300 text-cyan-200',
  },
  boost_shiny_25_30m: {
    id: 'boost_shiny_25_30m',
    kind: 'shiny',
    name: 'Bono Shiny +25% (30 min)',
    shortLabel: '+25% Shiny · 30m',
    durationMin: 30,
    powerPct: 25,
    tierBadge: '30m',
    gemCost: 4,
    description: 'Suma +25% de probabilidad de aparición y respawn de Pokémon Shiny durante 30 minutos.',
    accentClass: 'border-amber-400/70 text-amber-300',
  },
  boost_shiny_40_1h: {
    id: 'boost_shiny_40_1h',
    kind: 'shiny',
    name: 'Bono Shiny +40% (1 h)',
    shortLabel: '+40% Shiny · 1h',
    durationMin: 60,
    powerPct: 40,
    tierBadge: '1h',
    gemCost: 7,
    description: 'Suma +40% de probabilidad de aparición y respawn de Pokémon Shiny durante 1 hora.',
    accentClass: 'border-amber-300 text-amber-200',
  },
  boost_shiny_40_2h: {
    id: 'boost_shiny_40_2h',
    kind: 'shiny',
    name: 'Bono Shiny +40% (2 h)',
    shortLabel: '+40% Shiny · 2h',
    durationMin: 120,
    powerPct: 40,
    tierBadge: '2h',
    gemCost: 12,
    description: 'Suma +40% de probabilidad de aparición Shiny durante 2 horas (Edición Premium).',
    accentClass: 'border-amber-300 text-amber-200',
  },
};

export const BOOST_ORDER: BoostItemId[] = [
  'boost_poke_exp_30m',
  'boost_poke_exp_1h',
  'boost_poke_exp_2h',
  'boost_trainer_exp_30m',
  'boost_trainer_exp_1h',
  'boost_trainer_exp_2h',
  'boost_capture_25_30m',
  'boost_capture_40_1h',
  'boost_capture_40_2h',
  'boost_shiny_25_30m',
  'boost_shiny_40_1h',
  'boost_shiny_40_2h',
];

export interface OutfitDef {
  id: TrainerOutfitId;
  maleName: string;
  femaleName: string;
  tagline: string;
  gemCost: number;
  accentHex: string;
  badgeClass: string;
  layersMale: string[];
  layersFemale: string[];
}

export const OUTFIT_CATALOG: OutfitDef[] = [
  {
    id: 'classic',
    maleName: 'Explorador Clásico',
    femaleName: 'Exploradora Clásica',
    tagline: 'Capa azul de viajero y túnica de cuero original de Villa Brisa.',
    gemCost: 0,
    accentHex: '#38bdf8',
    badgeClass: 'bg-sky-950 border-sky-400 text-sky-200',
    layersMale: ['Capa azul cobalto', 'Túnica de cuero', 'Báculo de madera'],
    layersFemale: ['Capa azul cobalto', 'Túnica con bandolera', 'Báculo de madera'],
  },
  {
    id: 'royal',
    maleName: 'Atuendo de Rey',
    femaleName: 'Atuendo de Reina',
    tagline: 'Corona dorada con gemas, manto carmesí de armiño y cetro real de oro.',
    gemCost: 8,
    accentHex: '#fbbf24',
    badgeClass: 'bg-amber-950 border-amber-400 text-amber-200',
    layersMale: [
      'Capa: Manto carmesí imperial con cuello de armiño blanco',
      'Túnica: Jubón azul real con cinturón de oro',
      'Cabeza y Arma: Corona de Rey + Cetro de oro y rubí',
    ],
    layersFemale: [
      'Capa: Manto carmesí real con cuello de armiño nevado',
      'Vestimenta: Traje imperial zafiro con broche áureo',
      'Cabeza y Arma: Tiara Corona de Reina + Cetro real',
    ],
  },
  {
    id: 'tuxedo',
    maleName: 'Smoking Negro',
    femaleName: 'Gala Nocturna',
    tagline: 'Elegante sastrería negra, pechera blanca con corbatín/perlas y sombrero de copa.',
    gemCost: 10,
    accentHex: '#e2e8f0',
    badgeClass: 'bg-zinc-900 border-slate-300 text-slate-100',
    layersMale: [
      'Saco: Levita Smoking Negro azabache de gala',
      'Pechera: Camisa blanca en V con corbatín carmesí',
      'Cabeza y Bastón: Sombrero de copa negro + Bastón de ébano y plata',
    ],
    layersFemale: [
      'Vestido: Abrigo y vestido negro satinado de gala',
      'Pechera: Collar de perlas blanco marfil y broche',
      'Cabeza y Bastón: Tocado de terciopelo negro + Bastón rosado',
    ],
  },
  {
    id: 'knight',
    maleName: 'Guerrero Medieval',
    femaleName: 'Guerrera Medieval',
    tagline: 'Armadura de acero bruñido, hombreras reforzadas, capa de batalla y espada.',
    gemCost: 12,
    accentHex: '#f87171',
    badgeClass: 'bg-red-950 border-red-400 text-red-200',
    layersMale: [
      'Capa: Estandarte rojo de caballero',
      'Armadura: Coraza de acero, hombreras y emblema cruzado',
      'Cabeza y Arma: Yelmo con penacho carmesí + Espada de acero',
    ],
    layersFemale: [
      'Capa: Manto escarlata de orden valquiria',
      'Armadura: Coraza plateada articulada con hombreras doradas',
      'Cabeza y Arma: Diadema alada de acero + Lanza templada',
    ],
  },
  {
    id: 'akatsuki',
    maleName: 'Manto Akatsuki',
    femaleName: 'Kunoichi Akatsuki',
    tagline: 'Túnica negra de cuello alto carmesí con nubes rojas bordadas, manos libres.',
    gemCost: 25,
    accentHex: '#ef4444',
    badgeClass: 'bg-rose-950 border-red-500 text-red-200',
    layersMale: [
      'Capa: Túnica negro azabache con nubes rojas bordadas',
      'Cuello: Cuello alto rígido con forro interior carmesí',
      'Manos: Guanteletes shinobi libres sin báculo',
    ],
    layersFemale: [
      'Capa: Túnica kunoichi negra con nubes rojas icónicas',
      'Cuello: Cuello alto carmesí estilizado con bordes limpios',
      'Manos: Brazaletes kunoichi libres sin báculo',
    ],
  },
  {
    id: 'epic_adventurer',
    maleName: 'Aventurero Épico',
    femaleName: 'Aventurera Épica',
    tagline: 'Manto esmeralda real con ribetes dorados, bandolera áurea y cetro reliquia.',
    gemCost: 22,
    accentHex: '#10b981',
    badgeClass: 'bg-emerald-950 border-emerald-400 text-emerald-200',
    layersMale: [
      'Capa: Manto esmeralda imperial con filigrana dorada',
      'Túnica: Chaleco azul noche con hombreras y hebilla áurea',
      'Arma: Báculo reliquia dorado con gema esmeralda',
    ],
    layersFemale: [
      'Capa: Manto verde bosque con bordado dorado de gala',
      'Vestimenta: Túnica azul abismal con cinto y broche de oro',
      'Arma: Báculo reliquia con cristal esmeralda vivo',
    ],
  },
  {
    id: 'poke_ace',
    maleName: 'As Pokémon',
    femaleName: 'As Estelar',
    tagline: 'Chaqueta escarlata y blanca de entrenador campeón con gorra clásica, manos libres.',
    gemCost: 25,
    accentHex: '#f43f5e',
    badgeClass: 'bg-red-950 border-rose-400 text-rose-100',
    layersMale: [
      'Chaqueta: Abrigo deportivo rojo campeón con ribete blanco',
      'Cabeza: Gorra clásica roja y blanca de liga',
      'Manos: Guantes de torneo libres sin bastón',
    ],
    layersFemale: [
      'Chaqueta: Capa corta carmesí y blanco perla de torneo',
      'Cabeza: Gorra estética bicolor roja y blanca',
      'Manos: Mitones de torneo libres sin cetro',
    ],
  },
  {
    id: 'poke_ranger',
    maleName: 'Ranger Estelar',
    femaleName: 'Ranger Cobalto',
    tagline: 'Uniforme técnico cian eléctrico y grafito con pañuelo táctico y vara styler.',
    gemCost: 20,
    accentHex: '#06b6d4',
    badgeClass: 'bg-cyan-950 border-cyan-400 text-cyan-200',
    layersMale: [
      'Manto: Capa táctica cian océano con bordes luminosos',
      'Traje: Armadura ligera grafito con arnés plateado',
      'Arma: Vara Styler con núcleo eléctrico cian',
    ],
    layersFemale: [
      'Manto: Capa Ranger turquesa con pañuelo cian brillante',
      'Traje: Túnica táctica oscura con cinto tecnológico',
      'Arma: Vara Styler cristalina de captura',
    ],
  },
  {
    id: 'astronaut',
    maleName: 'Astronauta Orbital',
    femaleName: 'Astronauta Estelar',
    tagline: 'Traje espacial blanco presurizado con mochila de oxígeno y visor abierto para lucir tu rostro.',
    gemCost: 30,
    accentHex: '#38bdf8',
    badgeClass: 'bg-sky-950 border-sky-300 text-sky-100',
    layersMale: [
      'Casco: Cúpula espacial con visor translúcido y franja azul orbital',
      'Traje: Armadura blanca lunar con módulo pectoral y cinturón dorado',
      'Espalda: Mochila propulsora de oxígeno con luces de telemetría',
    ],
    layersFemale: [
      'Casco: Visor espacial luminoso que deja ver el rostro completo',
      'Traje: Traje orbital blanco con ribetes turquesa y botas presurizadas',
      'Espalda: Unidad propulsora compacta con núcleo cian',
    ],
  },
  {
    id: 'pikachu_hoodie',
    maleName: 'Capucha Pikachu',
    femaleName: 'Capucha Pikachu',
    tagline: 'Sudadera amarilla eléctrica con capucha de orejas negras y cola de rayo dejando tu cara libre.',
    gemCost: 30,
    accentHex: '#facc15',
    badgeClass: 'bg-amber-950 border-yellow-300 text-yellow-200',
    layersMale: [
      'Capucha: Capucha amarilla acolchada con orejas de punta negra sin cubrir la cara',
      'Traje: Sudadera Pikachu eléctrico con franjas marrones dorsales',
      'Cola: Cola en zigzag dorado con base marrón animada al caminar',
    ],
    layersFemale: [
      'Capucha: Capucha Pikachu suave con orejas erguidas y rostro totalmente visible',
      'Traje: Sudadera amarilla vibrante con detalles eléctricos en mangas',
      'Cola: Cola relámpago estilizada visible en todas las direcciones',
    ],
  },
  {
    id: 'pirate',
    maleName: 'Capitán Pirata',
    femaleName: 'Capitana Pirata',
    tagline: 'Tricorne marino con emblema calavera, casaca carmesí con botones dorados y botas altas de corsario.',
    gemCost: 30,
    accentHex: '#ef4444',
    badgeClass: 'bg-red-950 border-amber-400 text-amber-200',
    layersMale: [
      'Sombrero: Tricornio pirata azul marino con ribete dorado y emblema',
      'Casaca: Abrigo largo carmesí abierto sobre chaleco oscuro y faja roja',
      'Botas: Botas altas de corsario listas para navegar',
    ],
    layersFemale: [
      'Sombrero: Tricornio pirata estilizado con pluma carmesí y borde de oro',
      'Casaca: Chaqueta corsaria carmesí entallada con solapas doradas',
      'Botas: Cinturón de hebilla y botas altas de aventurera',
    ],
  },
  {
    id: 'sailor',
    maleName: 'Marinero Naval',
    femaleName: 'Marinera Naval',
    tagline: 'Gorra marinera blanca, cuello azul marino con doble franja y pañuelo rojo de alta mar.',
    gemCost: 15,
    accentHex: '#38bdf8',
    badgeClass: 'bg-sky-950 border-sky-300 text-sky-100',
    layersMale: [
      'Gorra: Gorra marinera blanca clásica con cinta azul oscuro',
      'Uniforme: Túnica naval blanca con cuello azul y pañuelo rojo',
      'Calzado: Pantalón marino y botas de cubierta',
    ],
    layersFemale: [
      'Boina: Boina naval blanca con broche dorado de ancla',
      'Uniforme: Blusa marinera blanca y azul con lazo rojo',
      'Falda: Falda plisada azul marino y botas navales',
    ],
  },
  {
    id: 'armada',
    maleName: 'Uniforme Armada',
    femaleName: 'Comandante Armada',
    tagline: 'Uniforme militar táctico verde oliva y azul marino con boina y botas, totalmente desarmado.',
    gemCost: 30,
    accentHex: '#84cc16',
    badgeClass: 'bg-lime-950 border-lime-400 text-lime-200',
    layersMale: [
      'Boina: Boina militar verde oliva con emblema dorado',
      'Uniforme: Chaqueta táctica con charreteras, insignias y cinturón',
      'Manos: Manos completamente libres sin armas',
    ],
    layersFemale: [
      'Boina: Boina táctica armada verde oliva con escudo áureo',
      'Uniforme: Chaqueta militar entallada con solapas y pantalón de campaña',
      'Manos: Manos libres sin armamento',
    ],
  },
  {
    id: 'doctor',
    maleName: 'Doctor Médico',
    femaleName: 'Doctora Médica',
    tagline: 'Bata blanca impecable sobre traje quirúrgico azul cielo, estetoscopio y credencial oficial.',
    gemCost: 30,
    accentHex: '#38bdf8',
    badgeClass: 'bg-sky-950 border-sky-300 text-sky-100',
    layersMale: [
      'Bata: Bata médica blanca larga con credencial clínica',
      'Vestimenta: Traje médico azul cielo con estetoscopio plateado',
      'Calzado: Pantalón azul marino y zapatos clínicos limpios',
    ],
    layersFemale: [
      'Bata: Bata clínica blanca entallada con placa identificativa',
      'Vestimenta: Pijama quirúrgico celeste con estetoscopio al cuello',
      'Calzado: Pantalón oscuro y calzado sanitario confortable',
    ],
  },
  {
    id: 'brawler',
    maleName: 'Luchador Titán',
    femaleName: 'Luchadora Titán',
    tagline: 'Atuendo de combate cuerpo a cuerpo con vendajes de nudillos, faja campeona y pantalones marciales.',
    gemCost: 30,
    accentHex: '#ef4444',
    badgeClass: 'bg-red-950 border-orange-400 text-orange-200',
    layersMale: [
      'Torso: Pecho descubierto de entrenador combatiente sin camisa',
      'Puños: Vendas deportivas blancas y carmesí en muñecas y nudillos',
      'Combate: Pantalón marcial oscuro con faja campeona roja y oro',
    ],
    layersFemale: [
      'Top: Top deportivo marcial grafito y carmesí de alta movilidad',
      'Puños: Vendajes de entrenamiento en antebrazos y puños libres',
      'Combate: Pantalón ancho de combate con cinta roja y dorada',
    ],
  },
  {
    id: 'santa_noel',
    maleName: 'Traje Navideño de Santa',
    femaleName: 'Traje Navideño de Noel',
    tagline: 'Abrigo de terciopelo rojo carmesí con cuello nevado, cinturón áureo y gorro festivo de Navidad.',
    gemCost: 35,
    accentHex: '#ef4444',
    badgeClass: 'bg-rose-950 border-rose-400 text-rose-100',
    layersMale: [
      'Gorro: Gorro navideño rojo con borde blanco afelpado y pompón',
      'Abrigo: Casaca roja de Santa con cuello de piel blanca y cinturón dorado',
      'Botas: Botas invernales oscuras con puños nevados',
    ],
    layersFemale: [
      'Gorro: Gorro navideño rojo con ribete blanco suave y pompón',
      'Abrigo: Vestido y abrigo carmesí de Noel con cuello nevado y hebilla de oro',
      'Botas: Botas invernales oscuras con detalle navideño',
    ],
  },
];

export interface HudBannerDef {
  id: HeroBannerId;
  name: string;
  tagline: string;
  gemCost: number;
  vipOnly?: boolean;
  accentClass: string;
  glowHex: string;
}

export const HUD_BANNER_CATALOG: HudBannerDef[] = [
  {
    id: 'default',
    name: 'Clásico PokeIdleVe',
    tagline: 'Panel azul abismal clásico de alto contraste.',
    gemCost: 0,
    accentClass: 'border-cyan-400/70 text-cyan-200 bg-cyan-950/70',
    glowHex: '#22d3ee',
  },
  {
    id: 'blizzard',
    name: 'Ventisca y Rayo',
    tagline: 'Tormenta glacial animada con viento ártico y relámpagos cian.',
    gemCost: 15,
    vipOnly: true,
    accentClass: 'border-sky-300 text-sky-100 bg-sky-950/75',
    glowHex: '#38bdf8',
  },
  {
    id: 'lava',
    name: 'Lava y Erupciones',
    tagline: 'Cráter volcánico en erupción con ríos de magma y chispas ígneas.',
    gemCost: 15,
    vipOnly: true,
    accentClass: 'border-orange-400 text-orange-100 bg-orange-950/75',
    glowHex: '#f97316',
  },
  {
    id: 'meadow',
    name: 'Pradera Viva',
    tagline: 'Brisa dorada entre árboles, hierba fresca y luz natural en movimiento.',
    gemCost: 15,
    vipOnly: true,
    accentClass: 'border-emerald-400 text-emerald-100 bg-emerald-950/75',
    glowHex: '#34d399',
  },
  {
    id: 'dark_storm',
    name: 'Tormenta Oscura',
    tagline: 'Nubes sombrías con un rayo central vibrante y altos destellos violeta.',
    gemCost: 15,
    vipOnly: true,
    accentClass: 'border-violet-400 text-violet-100 bg-violet-950/80',
    glowHex: '#c084fc',
  },
  {
    id: 'meteor_shower',
    name: 'Lluvia de Meteoros',
    tagline: 'Cielo cósmico estrellado con meteoros dorados, carmesí y cian en caída continua.',
    gemCost: 18,
    vipOnly: true,
    accentClass: 'border-amber-300 text-amber-100 bg-indigo-950/85',
    glowHex: '#f59e0b',
  },
  {
    id: 'christmas_eve',
    name: 'Nochebuena Aurora',
    tagline: 'Cielo invernal con aurora boreal, nieve dorada y el trineo mágico de Santa sobre los pinos.',
    gemCost: 20,
    vipOnly: true,
    accentClass: 'border-emerald-400 text-emerald-100 bg-rose-950/80',
    glowHex: '#34d399',
  },
];

export interface AuraDef {
  id: TrainerAuraId;
  name: string;
  tagline: string;
  gemCost: number;
  primaryHex: string;
  secondaryHex: string;
  coreHex: string;
  badgeClass: string;
}

export const AURA_CATALOG: AuraDef[] = [
  {
    id: 'none',
    name: 'Sin Aura',
    tagline: 'Apariencia natural de entrenador sin aura energética.',
    gemCost: 0,
    primaryHex: '#64748b',
    secondaryHex: '#94a3b8',
    coreHex: '#e2e8f0',
    badgeClass: 'bg-slate-900 border-slate-500 text-slate-300',
  },
  {
    id: 'power_cyan',
    name: 'Aura Power-Up Cian',
    tagline: 'Energía pixel-art ascendente con destellos azul eléctrico sin parpadeo.',
    gemCost: 8,
    primaryHex: '#06b6d4',
    secondaryHex: '#38bdf8',
    coreHex: '#e0f2fe',
    badgeClass: 'bg-cyan-950 border-cyan-400 text-cyan-200',
  },
  {
    id: 'power_gold',
    name: 'Aura Power-Up Dorada',
    tagline: 'Flama pixel-art solar de campeón con chispas áureas ascendentes.',
    gemCost: 18,
    primaryHex: '#f59e0b',
    secondaryHex: '#fde047',
    coreHex: '#fef9c3',
    badgeClass: 'bg-amber-950 border-amber-400 text-amber-200',
  },
  {
    id: 'power_crimson',
    name: 'Aura Power-Up Carmesí',
    tagline: 'Aura ardiente pixel-art rojo rubí y naranja en flujo continuo.',
    gemCost: 10,
    primaryHex: '#dc2626',
    secondaryHex: '#fb923c',
    coreHex: '#fef08a',
    badgeClass: 'bg-rose-950 border-rose-400 text-rose-200',
  },
  {
    id: 'power_violet',
    name: 'Aura Power-Up Espectral',
    tagline: 'Columnas pixel-art violeta místico y magenta alrededor del entrenador.',
    gemCost: 12,
    primaryHex: '#7c3aed',
    secondaryHex: '#c084fc',
    coreHex: '#f5d0fe',
    badgeClass: 'bg-violet-950 border-violet-400 text-violet-200',
  },
  {
    id: 'power_obsidian',
    name: 'Aura Sombra Ondulante',
    tagline: 'Figuras ondulantes negras finas y estilizadas con silueta azabache y destellos plata.',
    gemCost: 15,
    primaryHex: '#090b10',
    secondaryHex: '#334155',
    coreHex: '#e2e8f0',
    badgeClass: 'bg-zinc-950 border-slate-400 text-slate-200',
  },
  {
    id: 'shadow_blue',
    name: 'Aura Sombra Ondulante Azul',
    tagline: 'Cintas sombrías perpendiculares en azul cobalto profundo con destellos cian eléctrico.',
    gemCost: 15,
    primaryHex: '#0b2563',
    secondaryHex: '#2563eb',
    coreHex: '#7dd3fc',
    badgeClass: 'bg-blue-950 border-blue-400 text-blue-200',
  },
  {
    id: 'shadow_red',
    name: 'Aura Sombra Ondulante Roja',
    tagline: 'Cintas sombrías perpendiculares en rojo carmesí oscuro con filo rubí brillante.',
    gemCost: 15,
    primaryHex: '#5c0914',
    secondaryHex: '#dc2626',
    coreHex: '#fda4af',
    badgeClass: 'bg-red-950 border-red-400 text-red-200',
  },
  {
    id: 'shadow_fuchsia',
    name: 'Aura Sombra Ondulante Fucsia',
    tagline: 'Cintas sombrías perpendiculares en fucsia intenso y magenta con chispas neón.',
    gemCost: 15,
    primaryHex: '#580a4c',
    secondaryHex: '#d946ef',
    coreHex: '#f5d0fe',
    badgeClass: 'bg-fuchsia-950 border-fuchsia-400 text-fuchsia-200',
  },
];

// --- MATERIALES DE RECOLECCIÓN EN HUNT Y MISIONES DE PROFESIONES ---
export const PROFESSION_MATERIAL_ORDER: ProfessionMaterialId[] = [
  'mat_tela_seda',
  'mat_tinte_espectral',
  'mat_hilo_oro',
  'mat_nucleo_energia',
  'mat_chatarra_acero',
  'mat_cristal_forja',
];

export const PROFESSION_MATERIALS_CATALOG: Record<ProfessionMaterialId, ProfessionMaterialDef> = {
  mat_tela_seda: {
    id: 'mat_tela_seda',
    name: 'Tela Seda Real',
    rarity: 'Común',
    dropHint: 'Todas las rutas (mayor drop en Planta, Normal, Bicho, Hada y Volador)',
    accentClass: 'border-emerald-400/50 text-emerald-200 bg-emerald-950/60',
    description: 'Fibra tejida recogida de Pokémon salvajes para sastrería fina y banners.',
  },
  mat_tinte_espectral: {
    id: 'mat_tinte_espectral',
    name: 'Tinte Prismático',
    rarity: 'Raro',
    dropHint: 'Raro/Épico/Legendario y Pokémon Psíquico, Fantasma, Siniestro, Agua o Fuego',
    accentClass: 'border-fuchsia-400/55 text-fuchsia-200 bg-fuchsia-950/60',
    description: 'Pigmento luminoso utilizado por Estilistas para trajes de gala y auras.',
  },
  mat_hilo_oro: {
    id: 'mat_hilo_oro',
    name: 'Hilo Dorado',
    rarity: 'Épico',
    dropHint: 'Épico, Legendario, Shiny y Pokémon Eléctrico, Dragón o Acero',
    accentClass: 'border-amber-400/60 text-amber-200 bg-amber-950/60',
    description: 'Filamento áureo de alta pureza para bordados reales y estandartes.',
  },
  mat_nucleo_energia: {
    id: 'mat_nucleo_energia',
    name: 'Núcleo de Energía',
    rarity: 'Raro',
    dropHint: 'Pokémon Eléctrico, Fuego, Psíquico, Fantasma, Dragón o Agua',
    accentClass: 'border-cyan-400/55 text-cyan-200 bg-cyan-950/60',
    description: 'Cápsula elemental que canaliza Auras Power-Up y artefactos de Inventor.',
  },
  mat_chatarra_acero: {
    id: 'mat_chatarra_acero',
    name: 'Aleación Acero',
    rarity: 'Común',
    dropHint: 'Todas las rutas (mayor drop en Acero, Roca, Tierra y Lucha)',
    accentClass: 'border-slate-300/50 text-slate-200 bg-slate-900/75',
    description: 'Placas metálicas resistentes usadas en armaduras e ingeniería de Inventor.',
  },
  mat_cristal_forja: {
    id: 'mat_cristal_forja',
    name: 'Cristal de Forja',
    rarity: 'Épico',
    dropHint: 'Épico, Legendario, Shiny o especies fuertes (BST 460+)',
    accentClass: 'border-sky-300/60 text-sky-200 bg-sky-950/65',
    description: 'Gema de alta densidad indispensable para forjar equipamiento de combate.',
  },
};

export function rollProfessionMaterialDrop(
  elements: ElementType[],
  rarity: RarityTier,
  isShiny: boolean,
  stoneDropMult = 1,
  rng: () => number = Math.random
): ProfessionMaterialDef | null {
  const baseChance =
    (rarity === 'LEGENDARIO' || isShiny
      ? 0.11
      : rarity === 'ÉPICO'
        ? 0.055
        : rarity === 'RARO'
          ? 0.028
          : 0.015) * Math.min(1.25, Math.max(0.85, stoneDropMult));
  if (rng() >= Math.min(0.16, baseChance)) return null;

  const has = (...els: ElementType[]) => elements.some((e) => els.includes(e));
  const weights: { id: ProfessionMaterialId; w: number }[] = [
    { id: 'mat_tela_seda', w: has('PLANTA', 'NORMAL', 'BICHO', 'HADA', 'VOLADOR') ? 32 : 16 },
    { id: 'mat_chatarra_acero', w: has('ACERO', 'ROCA', 'TIERRA', 'LUCHA') ? 30 : 14 },
    { id: 'mat_tinte_espectral', w: (has('PSÍQUICO', 'FANTASMA', 'SINIESTRO', 'AGUA', 'FUEGO') ? 18 : 9) + (rarity === 'RARO' || rarity === 'ÉPICO' ? 6 : 0) },
    { id: 'mat_nucleo_energia', w: has('ELÉCTRICO', 'FUEGO', 'PSÍQUICO', 'FANTASMA', 'DRAGÓN', 'AGUA') ? 20 : 8 },
    { id: 'mat_hilo_oro', w: (rarity === 'ÉPICO' || rarity === 'LEGENDARIO' || isShiny ? 14 : 4) + (has('ELÉCTRICO', 'DRAGÓN', 'ACERO') ? 5 : 0) },
    { id: 'mat_cristal_forja', w: rarity === 'LEGENDARIO' || isShiny ? 15 : rarity === 'ÉPICO' ? 10 : 3 },
  ];
  const total = weights.reduce((acc, x) => acc + x.w, 0);
  let roll = rng() * total;
  for (const entry of weights) {
    roll -= entry.w;
    if (roll <= 0) return PROFESSION_MATERIALS_CATALOG[entry.id];
  }
  return PROFESSION_MATERIALS_CATALOG.mat_tela_seda;
}

export const PROFESSION_MIN_TRAINER_LEVEL = 50;
export const PROFESSION_CRAFT_DURATION_MS = 5 * 60 * 1000;

export const PROFESSION_META: Record<
  ProfessionId,
  {
    id: ProfessionId;
    name: string;
    shortName: string;
    tagline: string;
    accentText: string;
  }
> = {
  stylist: {
    id: 'stylist',
    name: 'Estilista y Sastre',
    shortName: 'Estilista',
    tagline: 'Confecciona atuendos exclusivos, canaliza auras y teje banners HUD animados.',
    accentText: 'text-emerald-300',
  },
  inventor: {
    id: 'inventor',
    name: 'Inventor',
    shortName: 'Inventor',
    tagline: 'Forja equipamiento táctico repetible para potenciar tu equipo Pokémon.',
    accentText: 'text-amber-300',
  },
  scientist: {
    id: 'scientist',
    name: 'Científico',
    shortName: 'Científico',
    tagline: 'Sintetiza lotes múltiples de Poké Balls con materiales ligeros de Hunt.',
    accentText: 'text-cyan-300',
  },
};

// Auras, Banners, Equipamiento y Poké Balls disponibles mediante misiones en Profesiones:
// - Auras excluidas (SOLO Gemas Rosadas): power_gold (amarilla) y power_obsidian (negra)
// - Banners excluidos (3 SOLO Gemas Rosadas): blizzard, lava, dark_storm
// - Equipamiento excluido (3 SOLO Gemas Rosadas): item_life_orb, item_focus_sash, item_expert_belt
export const PROFESSION_MISSIONS: ProfessionMissionDef[] = [
  // --- ESTILISTA Y SASTRE: ATUENDOS (6 de los 11 desbloqueables) ---
  {
    id: 'prof_outfit_royal',
    profession: 'stylist',
    category: 'outfit',
    title: 'Vestidura Real',
    subtitle: 'Teje el manto imperial y la corona real recolectando sedas e hilos en caza.',
    rewardId: 'royal',
    minDefeats: 60,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 28 },
      { kind: 'material', id: 'mat_hilo_oro', label: 'Hilo Dorado', count: 12 },
      { kind: 'essence', id: 'FUEGO', label: 'Esencia FUEGO', count: 10 },
    ],
  },
  {
    id: 'prof_outfit_tuxedo',
    profession: 'stylist',
    category: 'outfit',
    title: 'Sastrería de Gala Nocturna',
    subtitle: 'Confecciona el Smoking Negro / Gala Nocturna con pigmentos sombríos.',
    rewardId: 'tuxedo',
    minDefeats: 90,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 32 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 16 },
      { kind: 'essence', id: 'SINIESTRO', label: 'Esencia SINIESTRO', count: 12 },
    ],
  },
  {
    id: 'prof_outfit_poke_ace',
    profession: 'stylist',
    category: 'outfit',
    title: 'Chaqueta de Torneo As',
    subtitle: 'Diseña la chaqueta oficial de campeón de liga sin gastar diamantes.',
    rewardId: 'poke_ace',
    minDefeats: 120,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 36 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 18 },
      { kind: 'essence', id: 'LUCHA', label: 'Esencia LUCHA', count: 14 },
    ],
  },
  {
    id: 'prof_outfit_knight',
    profession: 'stylist',
    category: 'outfit',
    title: 'Armadura de Orden Medieval',
    subtitle: 'Combina sedas reforzadas y placas de acero recolectadas en batalla.',
    rewardId: 'knight',
    minDefeats: 160,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 34 },
      { kind: 'material', id: 'mat_chatarra_acero', label: 'Aleación Acero', count: 30 },
      { kind: 'material', id: 'mat_hilo_oro', label: 'Hilo Dorado', count: 14 },
    ],
  },
  {
    id: 'prof_outfit_pikachu_hoodie',
    profession: 'stylist',
    category: 'outfit',
    title: 'Sudadera Capucha Pikachu',
    subtitle: 'Costura artesanal de capucha eléctrica con energía de caza.',
    rewardId: 'pikachu_hoodie',
    minDefeats: 210,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 42 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 22 },
      { kind: 'essence', id: 'ELÉCTRICO', label: 'Esencia ELÉCTRICO', count: 16 },
    ],
  },
  {
    id: 'prof_outfit_sailor',
    profession: 'stylist',
    category: 'outfit',
    title: 'Uniforme Marinero de Alta Mar',
    subtitle: 'Sastrería naval blanca y azul con pañuelo tejido a mano.',
    rewardId: 'sailor',
    minDefeats: 260,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 48 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 24 },
      { kind: 'essence', id: 'AGUA', label: 'Esencia AGUA', count: 18 },
    ],
  },

  // --- ESTILISTA Y SASTRE: AURAS (3 de 5; Amarilla y Negra quedan SOLO por Gemas) ---
  {
    id: 'prof_aura_cyan',
    profession: 'stylist',
    category: 'aura',
    title: 'Canalización Power-Up Cian',
    subtitle: 'Condensa energía oceánica pura para proyectar el aura azul eléctrico.',
    rewardId: 'power_cyan',
    minDefeats: 110,
    requirements: [
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 22 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 18 },
      { kind: 'essence', id: 'AGUA', label: 'Esencia AGUA', count: 14 },
    ],
  },
  {
    id: 'prof_aura_crimson',
    profession: 'stylist',
    category: 'aura',
    title: 'Canalización Power-Up Carmesí',
    subtitle: 'Despierta una flama rubí continua recolectando núcleos ígneos.',
    rewardId: 'power_crimson',
    minDefeats: 180,
    requirements: [
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 28 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 22 },
      { kind: 'essence', id: 'FUEGO', label: 'Esencia FUEGO', count: 16 },
    ],
  },
  {
    id: 'prof_aura_violet',
    profession: 'stylist',
    category: 'aura',
    title: 'Canalización Power-Up Espectral',
    subtitle: 'Teje columnas violetas místicas alrededor de tu entrenador.',
    rewardId: 'power_violet',
    minDefeats: 250,
    requirements: [
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 34 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 26 },
      { kind: 'essence', id: 'FANTASMA', label: 'Esencia FANTASMA', count: 18 },
    ],
  },

  // --- ESTILISTA Y SASTRE: BANNERS HUD (Pradera Viva + Lluvia de Meteoros; 3 restantes SOLO Gemas) ---
  {
    id: 'prof_banner_meadow',
    profession: 'stylist',
    category: 'banner',
    title: 'Tapiz Animado: Pradera Viva',
    subtitle: 'Borda el estandarte natural animado para la tarjeta HUD de tu entrenador.',
    rewardId: 'meadow',
    minDefeats: 190,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 38 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 22 },
      { kind: 'material', id: 'mat_hilo_oro', label: 'Hilo Dorado', count: 14 },
      { kind: 'essence', id: 'PLANTA', label: 'Esencia PLANTA', count: 18 },
    ],
  },
  {
    id: 'prof_banner_meteor',
    profession: 'stylist',
    category: 'banner',
    title: 'Tapiz Cósmico: Lluvia de Meteoros',
    subtitle: 'Teje un firmamento nocturno con estelas estelares animadas para tu HUD.',
    rewardId: 'meteor_shower',
    minDefeats: 320,
    requirements: [
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 40 },
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 24 },
      { kind: 'material', id: 'mat_hilo_oro', label: 'Hilo Dorado', count: 18 },
      { kind: 'material', id: 'mat_cristal_forja', label: 'Cristal de Forja', count: 14 },
      { kind: 'essence', id: 'DRAGÓN', label: 'Esencia DRAGÓN', count: 16 },
    ],
  },

  // --- INVENTOR: EQUIPAMIENTO (3 de 6; Vidasfera, Banda Focus y Cinturón Experto quedan SOLO por Gemas) ---
  {
    id: 'prof_held_leftovers',
    profession: 'inventor',
    category: 'held',
    title: 'Ensamblaje: Restos (+6% PS/turno)',
    subtitle: 'Refina extractos botánicos y fibras resistentes para regeneración constante.',
    rewardId: 'item_leftovers',
    repeatable: true,
    minDefeats: 90,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 30 },
      { kind: 'material', id: 'mat_chatarra_acero', label: 'Aleación Acero', count: 24 },
      { kind: 'essence', id: 'PLANTA', label: 'Esencia PLANTA', count: 16 },
    ],
  },
  {
    id: 'prof_held_rocky_helmet',
    profession: 'inventor',
    category: 'held',
    title: 'Forja: Casco Dentado (+18% DEF · Refleja)',
    subtitle: 'Templa púas de acero y cristales de forja para reflejar daño físico.',
    rewardId: 'item_rocky_helmet',
    repeatable: true,
    minDefeats: 150,
    requirements: [
      { kind: 'material', id: 'mat_chatarra_acero', label: 'Aleación Acero', count: 42 },
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 18 },
      { kind: 'material', id: 'mat_cristal_forja', label: 'Cristal de Forja', count: 12 },
      { kind: 'stone', id: 'stone_metal', label: 'Piedra Acero', count: 1 },
    ],
  },
  {
    id: 'prof_held_choice_band',
    profession: 'inventor',
    category: 'held',
    title: 'Ingeniería: Cinta Elección (+20% ATQ / AT.ESP)',
    subtitle: 'Calibra un amplificador ofensivo de élite con núcleos de energía y forja.',
    rewardId: 'item_choice_band',
    repeatable: true,
    minDefeats: 220,
    requirements: [
      { kind: 'material', id: 'mat_chatarra_acero', label: 'Aleación Acero', count: 40 },
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 26 },
      { kind: 'material', id: 'mat_cristal_forja', label: 'Cristal de Forja', count: 16 },
      { kind: 'essence', id: 'ELÉCTRICO', label: 'Esencia ELÉCTRICO', count: 16 },
    ],
  },

  // --- CIENTÍFICO: SÍNTESIS DE POKÉ BALLS (Requisitos accesibles + selector de cantidad) ---
  {
    id: 'prof_ball_poke',
    profession: 'scientist',
    category: 'ball',
    title: 'Sintetizador: 5× Poké Ball',
    subtitle: 'Ensambla un lote estándar de 5 Poké Balls con aleación ligera de Hunt.',
    rewardId: 'poke',
    rewardCount: 5,
    repeatable: true,
    minDefeats: 10,
    requirements: [
      { kind: 'material', id: 'mat_chatarra_acero', label: 'Aleación Acero', count: 3 },
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 2 },
      { kind: 'essence', id: 'PLANTA', label: 'Esencia PLANTA', count: 1 },
    ],
  },
  {
    id: 'prof_ball_great',
    profession: 'scientist',
    category: 'ball',
    title: 'Laboratorio: 4× Super Ball',
    subtitle: 'Sintetiza cápsulas azules de captura mejorada con energía estabilizada.',
    rewardId: 'great',
    rewardCount: 4,
    repeatable: true,
    minDefeats: 25,
    requirements: [
      { kind: 'material', id: 'mat_chatarra_acero', label: 'Aleación Acero', count: 5 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 3 },
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 2 },
      { kind: 'essence', id: 'AGUA', label: 'Esencia AGUA', count: 2 },
    ],
  },
  {
    id: 'prof_ball_ultra',
    profession: 'scientist',
    category: 'ball',
    title: 'Alta Ingeniería: 3× Ultra Ball',
    subtitle: 'Construye cápsulas de alta precisión magnética con filamento dorado.',
    rewardId: 'ultra',
    rewardCount: 3,
    repeatable: true,
    minDefeats: 45,
    requirements: [
      { kind: 'material', id: 'mat_chatarra_acero', label: 'Aleación Acero', count: 7 },
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 4 },
      { kind: 'material', id: 'mat_hilo_oro', label: 'Hilo Dorado', count: 3 },
      { kind: 'essence', id: 'ELÉCTRICO', label: 'Esencia ELÉCTRICO', count: 3 },
    ],
  },
  {
    id: 'prof_ball_premier',
    profession: 'scientist',
    category: 'ball',
    title: 'Edición Gala: 2× Premier Ball',
    subtitle: 'Acuña esferas conmemorativas blancas selladas con cristal de forja.',
    rewardId: 'premier',
    rewardCount: 2,
    repeatable: true,
    minDefeats: 65,
    requirements: [
      { kind: 'material', id: 'mat_tela_seda', label: 'Tela Seda Real', count: 8 },
      { kind: 'material', id: 'mat_tinte_espectral', label: 'Tinte Prismático', count: 5 },
      { kind: 'material', id: 'mat_hilo_oro', label: 'Hilo Dorado', count: 4 },
      { kind: 'material', id: 'mat_cristal_forja', label: 'Cristal de Forja', count: 2 },
    ],
  },
  {
    id: 'prof_ball_master',
    profession: 'scientist',
    category: 'ball',
    title: 'Proyecto Maestro: 1× Master Ball',
    subtitle: 'El culmen de la ciencia Pokémon: cápsula infalible con 100% de captura.',
    rewardId: 'master',
    rewardCount: 1,
    repeatable: true,
    minDefeats: 150,
    requirements: [
      { kind: 'material', id: 'mat_chatarra_acero', label: 'Aleación Acero', count: 18 },
      { kind: 'material', id: 'mat_nucleo_energia', label: 'Núcleo de Energía', count: 12 },
      { kind: 'material', id: 'mat_cristal_forja', label: 'Cristal de Forja', count: 8 },
      { kind: 'material', id: 'mat_hilo_oro', label: 'Hilo Dorado', count: 6 },
      { kind: 'essence', id: 'PSÍQUICO', label: 'Esencia PSÍQUICO', count: 5 },
      { kind: 'stone', id: 'stone_shiny', label: 'Piedra Shiny', count: 1 },
    ],
  },
];

export const POTION_ORDER: PotionKind[] = ['potion', 'super_potion'];

export const POTION_CATALOG: Record<
  PotionKind,
  {
    id: PotionKind;
    name: string;
    healPct: number;
    shortEffect: string;
    cost: number;
    description: string;
  }
> = {
  potion: {
    id: 'potion',
    name: 'Poción Curativa',
    healPct: 0.4,
    shortEffect: '+40% PS',
    cost: 140,
    description: 'Restaura 40% de PS al instante manualmente o con Auto-Curación.',
  },
  super_potion: {
    id: 'super_potion',
    name: 'Súper Poción',
    healPct: 0.8,
    shortEffect: '+80% PS',
    cost: 360,
    description: 'Fórmula concentrada que restaura 80% de PS al instante.',
  },
};

export const DEFAULT_GUILD_DONORS: Record<string, GuildDonorEntry[]> = {
  orden_kanto: [
    { name: 'Red_Beta', amount: 12000, at: 'Hoy 14:20' },
    { name: 'Misty_Kanto', amount: 6500, at: 'Hoy 13:05' },
    { name: 'Brock_Roca', amount: 5000, at: 'Hoy 11:42' },
  ],
  guardianes_johto: [
    { name: 'Gold_Johto', amount: 15000, at: 'Hoy 15:10' },
    { name: 'Jasmine_Acero', amount: 8000, at: 'Hoy 12:34' },
    { name: 'Morty_Fant', amount: 4500, at: 'Hoy 10:15' },
  ],
  vanguardia_shiny: [
    { name: 'Cynthia_Pro', amount: 18500, at: 'Hoy 16:02' },
    { name: 'Lance_Dragón', amount: 10000, at: 'Hoy 14:48' },
    { name: 'N_Esmeralda', amount: 5000, at: 'Hoy 11:18' },
  ],
};

export const CLAN_CREATE_MIN_LEVEL = 25;
export const CLAN_CREATE_GOLD_COST = 25000;
export const CLAN_MAX_MEMBERS = 30;

export const CLAN_EMBLEMS: {
  id: ClanEmblemId;
  label: string;
  accentClass: string;
  hex: string;
}[] = [
  { id: 'dragon', label: 'Dragón', accentClass: 'border-violet-400 text-violet-300 bg-violet-950/70', hex: '#a78bfa' },
  { id: 'phoenix', label: 'Fénix', accentClass: 'border-orange-400 text-orange-300 bg-orange-950/70', hex: '#fb923c' },
  { id: 'crystal', label: 'Cristal', accentClass: 'border-cyan-400 text-cyan-300 bg-cyan-950/70', hex: '#22d3ee' },
  { id: 'shadow', label: 'Sombra', accentClass: 'border-rose-400 text-rose-300 bg-rose-950/70', hex: '#fb7185' },
  { id: 'crown', label: 'Corona', accentClass: 'border-amber-400 text-amber-300 bg-amber-950/70', hex: '#fbbf24' },
];

export const CLAN_PASSIVES: {
  id: ClanPassiveKind;
  label: string;
  desc: string;
  basePct: number;
  perLvPct: number;
}[] = [
  {
    id: 'gold_hunt',
    label: 'Tesorería de Caza',
    desc: '+10% Oro de caza (+2% por Nivel de Clan)',
    basePct: 10,
    perLvPct: 2,
  },
  {
    id: 'exp_boost',
    label: 'Maestría Pokémon',
    desc: '+10% EXP Pokémon (+2% por Nivel de Clan)',
    basePct: 10,
    perLvPct: 2,
  },
  {
    id: 'capture_rate',
    label: 'Red de Captura',
    desc: '+6% Tasa de Captura (+1.5% por Nivel de Clan)',
    basePct: 6,
    perLvPct: 1.5,
  },
];

export interface ClanBuffTierDef {
  level: number;
  requiredExp: number;
  requiresFullClan: boolean;
  label: string;
  goldBonusPct: number;
  expBonusPct: number;
  captureBonusPct: number;
}

export const CLAN_BUFF_TIERS: ClanBuffTierDef[] = [
  { level: 1, requiredExp: 0, requiresFullClan: false, label: 'Nv. 1 · +4% Oro · +4% EXP', goldBonusPct: 4, expBonusPct: 4, captureBonusPct: 1 },
  { level: 2, requiredExp: 60, requiresFullClan: false, label: 'Nv. 2 · +7% Oro · +7% EXP · +2% Cap.', goldBonusPct: 7, expBonusPct: 7, captureBonusPct: 2 },
  { level: 3, requiredExp: 160, requiresFullClan: false, label: 'Nv. 3 · +10% Oro · +10% EXP · +3% Cap.', goldBonusPct: 10, expBonusPct: 10, captureBonusPct: 3 },
  { level: 4, requiredExp: 320, requiresFullClan: false, label: 'Nv. 4 · +14% Oro · +14% EXP · +4% Cap.', goldBonusPct: 14, expBonusPct: 14, captureBonusPct: 4 },
  { level: 5, requiredExp: 550, requiresFullClan: true, label: 'Nv. 5 · +20% Oro · +20% EXP · +6% Cap. (30/30)', goldBonusPct: 20, expBonusPct: 20, captureBonusPct: 6 },
];

export function computeClanEffectiveLevel(exp: number, memberCount: number): {
  level: number;
  nextTier: ClanBuffTierDef | null;
  blockedByMemberCap: boolean;
} {
  let lv = 1;
  let blocked = false;
  for (const t of CLAN_BUFF_TIERS) {
    if (exp >= t.requiredExp) {
      if (t.requiresFullClan && memberCount < CLAN_MAX_MEMBERS) {
        blocked = true;
      } else {
        lv = t.level;
      }
    }
  }
  const nextTier = CLAN_BUFF_TIERS.find((t) => t.level === lv + 1) ?? null;
  return { level: lv, nextTier, blockedByMemberCap: blocked };
}

function makeBetaMembers(seedOffset: number, count: number, leaderName: string, leaderAce: string): ClanMember[] {
  const pool = [
    { name: 'Kira_Viento', slug: 'pidgeot', lv: 48 },
    { name: 'Dante_Ígneo', slug: 'arcanine', lv: 52 },
    { name: 'Sora_Acua', slug: 'lapras', lv: 44 },
    { name: 'Nero_Rayo', slug: 'jolteon', lv: 41 },
    { name: 'Luna_Psi', slug: 'espeon', lv: 56 },
    { name: 'Vex_Sombra', slug: 'gengar', lv: 60 },
    { name: 'Aria_Hoja', slug: 'venusaur', lv: 46 },
    { name: 'Ryu_Acero', slug: 'scizor', lv: 63 },
    { name: 'Zack_Roca', slug: 'tyranitar', lv: 71 },
    { name: 'Maya_Hada', slug: 'togetic', lv: 39 },
    { name: 'Toby_Fuego', slug: 'typhlosion', lv: 54 },
    { name: 'Hana_Hielo', slug: 'dewgong', lv: 42 },
    { name: 'Leo_Dragón', slug: 'dragonair', lv: 51 },
    { name: 'Ciro_Tierra', slug: 'sandslash', lv: 38 },
    { name: 'Nadia_Bicho', slug: 'heracross', lv: 58 },
    { name: 'Gael_Volador', slug: 'crobat', lv: 49 },
    { name: 'Elena_Luz', slug: 'ampharos', lv: 45 },
    { name: 'Marco_Puño', slug: 'machamp', lv: 53 },
    { name: 'Iker_Fango', slug: 'quagsire', lv: 36 },
    { name: 'Valeria_Sol', slug: 'bellossom', lv: 43 },
  ];
  const list: ClanMember[] = [
    {
      id: `cm-leader-${seedOffset}`,
      name: leaderName,
      level: 68 + seedOffset * 5,
      role: 'Líder',
      aceSlug: leaderAce,
      contribution: 2850 + seedOffset * 410,
      joinedAt: '2026-01-12',
    },
  ];
  for (let i = 0; i < count - 1; i++) {
    const pick = pool[(i + seedOffset * 3) % pool.length];
    const day = 14 + ((i + seedOffset) % 15);
    list.push({
      id: `cm-${seedOffset}-${i}`,
      name: `${pick.name}${i >= pool.length ? i : ''}`,
      level: pick.lv + ((seedOffset + i) % 12),
      role: i < 2 ? 'Oficial' : 'Miembro',
      aceSlug: pick.slug,
      contribution: Math.max(120, 1800 - i * 85),
      joinedAt: `2026-02-${String(day).padStart(2, '0')}`,
    });
  }
  return list;
}

export const BETA_CLANS_CATALOG: ClanDef[] = [
  {
    id: 'clan_astral_kanto',
    name: 'Escuadrón Astral',
    tag: 'AST',
    motto: 'Captura estratégica y caza nocturna en equipo por toda Kanto y Johto.',
    description: 'Clan táctico centrado en completar el Atlas, optimizar capturas Shiny y coordinar incursiones en rutas de Kanto y Johto.',
    emblem: 'crystal',
    passive: 'capture_rate',
    level: 3,
    exp: 190,
    maxMembers: CLAN_MAX_MEMBERS,
    leaderName: 'Aiden_Beta',
    subLeaderName: 'Nero_Rayo',
    createdAt: '2026-01-12',
    members: makeBetaMembers(1, 14, 'Aiden_Beta', 'gyarados'),
    treasuryGold: 42000,
  },
  {
    id: 'clan_furia_carmesi',
    name: 'Legión Carmesí',
    tag: 'CRM',
    motto: 'Entrenadores disciplinados enfocados en experiencia rápida y poder de combate.',
    description: 'Hermandad competitiva orientada al farmeo constante, entrenamiento de equipos Élite y preparación para la Liga.',
    emblem: 'phoenix',
    passive: 'exp_boost',
    level: 4,
    exp: 360,
    maxMembers: CLAN_MAX_MEMBERS,
    leaderName: 'Kael_Fuego',
    subLeaderName: 'Aria_Hoja',
    createdAt: '2026-01-08',
    members: makeBetaMembers(2, 19, 'Kael_Fuego', 'charizard'),
    treasuryGold: 68500,
  },
  {
    id: 'clan_corona_dorada',
    name: 'Hermandad Áurea',
    tag: 'ORO',
    motto: 'Rutas de farmeo de oro, tesoros raros y comercio de Villa Brisa.',
    description: 'Cofradía de exploradores expertos en economía, recaudación de oro y mejoras de tesorería del clan.',
    emblem: 'crown',
    passive: 'gold_hunt',
    level: 2,
    exp: 95,
    maxMembers: CLAN_MAX_MEMBERS,
    leaderName: 'Selene_Oro',
    subLeaderName: 'Maya_Hada',
    createdAt: '2026-01-19',
    members: makeBetaMembers(3, 11, 'Selene_Oro', 'alakazam'),
    treasuryGold: 55200,
  },
];

export const CLAN_RECRUIT_POOL: Omit<ClanMember, 'id'>[] = [
  { name: 'Axel_Kanto', level: 29, role: 'Miembro', aceSlug: 'charmeleon', contribution: 0 },
  { name: 'Sofía_Brisa', level: 32, role: 'Miembro', aceSlug: 'wartortle', contribution: 0 },
  { name: 'Mateo_Rayo', level: 27, role: 'Miembro', aceSlug: 'pikachu', contribution: 0 },
  { name: 'Camila_Hoja', level: 35, role: 'Miembro', aceSlug: 'ivysaur', contribution: 0 },
  { name: 'Bruno_Roca', level: 41, role: 'Miembro', aceSlug: 'graveler', contribution: 0 },
  { name: 'Lucía_Agua', level: 34, role: 'Miembro', aceSlug: 'vaporeon', contribution: 0 },
  { name: 'Diego_Fuego', level: 38, role: 'Miembro', aceSlug: 'flareon', contribution: 0 },
  { name: 'Valeria_Psi', level: 44, role: 'Miembro', aceSlug: 'kadabra', contribution: 0 },
  { name: 'Héctor_Acero', level: 46, role: 'Miembro', aceSlug: 'steelix', contribution: 0 },
  { name: 'Nora_Hielo', level: 40, role: 'Miembro', aceSlug: 'lapras', contribution: 0 },
  { name: 'Thiago_Sombra', level: 49, role: 'Miembro', aceSlug: 'haunter', contribution: 0 },
  { name: 'Alma_Hada', level: 31, role: 'Miembro', aceSlug: 'clefable', contribution: 0 },
];

export interface ClanWeeklyChallengeDef {
  id: string;
  title: string;
  description: string;
  metric: 'wildDefeats' | 'captures' | 'bossOrLeagueWins' | 'goldDonated';
  target: number;
  reward: {
    gold: number;
    gems?: number;
    clanExp: number;
    ball?: { kind: BallKind; qty: number };
  };
}

export const CLAN_WEEKLY_CHALLENGES: ClanWeeklyChallengeDef[] = [
  {
    id: 'cw_defeats',
    title: 'Patrulla del Clan',
    description: 'Derrota 80 Pokémon salvajes en cualquier ruta mientras perteneces al Clan.',
    metric: 'wildDefeats',
    target: 80,
    reward: { gold: 3200, clanExp: 35, ball: { kind: 'ultra', qty: 3 } },
  },
  {
    id: 'cw_captures',
    title: 'Reclutamiento de Campo',
    description: 'Captura 15 Pokémon salvajes para fortalecer el registro del Clan.',
    metric: 'captures',
    target: 15,
    reward: { gold: 2800, clanExp: 30, ball: { kind: 'ultra', qty: 3 } },
  },
  {
    id: 'cw_boss_league',
    title: 'Honor Competitivo',
    description: 'Consigue 4 victorias en Liga Pokémon, Arena PvP o Boss Mundial.',
    metric: 'bossOrLeagueWins',
    target: 4,
    reward: { gold: 4500, gems: 1, clanExp: 45 },
  },
  {
    id: 'cw_donate',
    title: 'Tesorería Unida',
    description: 'Aporta al menos 5.000 Oro semanalmente a la tesorería del Clan.',
    metric: 'goldDonated',
    target: 5000,
    reward: { gold: 3500, clanExp: 40, ball: { kind: 'premier', qty: 1 } },
  },
];

export function getCurrentIsoWeekKey(nowMs = Date.now()): string {
  const date = new Date(nowMs);
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function createFreshClanWeeklyProgress(weekKey = getCurrentIsoWeekKey()): ClanWeeklyProgress {
  return {
    weekKey,
    wildDefeats: 0,
    captures: 0,
    bossOrLeagueWins: 0,
    goldDonated: 0,
    claimedChallengeIds: [],
    weeklyChestClaimed: false,
  };
}

export function ensureCurrentClanWeekly(clanState: ClanState, nowMs = Date.now()): ClanState {
  const curWeek = getCurrentIsoWeekKey(nowMs);
  const w = clanState.weekly;
  if (w && w.weekKey === curWeek) {
    return {
      ...clanState,
      weekly: {
        weekKey: curWeek,
        wildDefeats: typeof w.wildDefeats === 'number' ? w.wildDefeats : 0,
        captures: typeof w.captures === 'number' ? w.captures : 0,
        bossOrLeagueWins: typeof w.bossOrLeagueWins === 'number' ? w.bossOrLeagueWins : 0,
        goldDonated: typeof w.goldDonated === 'number' ? w.goldDonated : 0,
        claimedChallengeIds: Array.isArray(w.claimedChallengeIds) ? w.claimedChallengeIds : [],
        weeklyChestClaimed: Boolean(w.weeklyChestClaimed),
      },
    };
  }
  return {
    ...clanState,
    weekly: createFreshClanWeeklyProgress(curWeek),
  };
}

export function computeClanWeeklyChestReward(
  clanLevel: number,
  completedChallenges: number,
  hasGuildSynergy: boolean
): {
  gold: number;
  gems: number;
  ultraBalls: number;
  premierBalls: number;
  masterBalls: number;
  clanExp: number;
} {
  const lvScale = Math.max(1, clanLevel);
  const tierScale = 1 + Math.max(0, completedChallenges) * 0.35;
  const synMult = hasGuildSynergy ? 1.25 : 1;
  return {
    gold: Math.round((4500 + lvScale * 1800) * tierScale * synMult),
    gems: completedChallenges >= 4 ? 3 : completedChallenges >= 2 ? 2 : 1,
    ultraBalls: 2 + Math.min(4, completedChallenges),
    premierBalls: completedChallenges >= 2 ? (hasGuildSynergy ? 3 : 2) : 1,
    masterBalls: completedChallenges >= 4 && lvScale >= 4 ? 1 : 0,
    clanExp: 45 + completedChallenges * 15,
  };
}

export const PREMIUM_PASS_GEM_COST = 15;

export type BattlePassRewardDef =
  | { kind: 'gold'; amount: number; label: string }
  | { kind: 'gems'; amount: number; label: string }
  | { kind: 'ball'; ball: 'poke' | 'great' | 'ultra' | 'premier' | 'master'; amount: number; label: string }
  | { kind: 'potion'; amount: number; label: string }
  | { kind: 'stone'; stoneId: 'stone_fire' | 'stone_water' | 'stone_leaf' | 'stone_thunder' | 'stone_ice' | 'stone_moon' | 'stone_sun' | 'stone_dusk' | 'stone_metal'; amount: number; label: string }
  | { kind: 'berry'; berryId: 'berry_sitrus' | 'berry_lum' | 'berry_oran' | 'berry_cheri'; amount: number; label: string }
  | { kind: 'held'; heldId: HeldItemId; amount: number; label: string }
  | { kind: 'tm'; tmId: string; amount: number; label: string }
  | { kind: 'boost'; boostId: BoostItemId; amount: number; label: string }
  | { kind: 'master_key'; amount: number; label: string };

const STONE_CYCLE: ('stone_fire' | 'stone_water' | 'stone_leaf' | 'stone_thunder' | 'stone_ice' | 'stone_moon' | 'stone_sun' | 'stone_dusk' | 'stone_metal')[] = [
  'stone_fire',
  'stone_water',
  'stone_leaf',
  'stone_thunder',
  'stone_ice',
  'stone_moon',
  'stone_sun',
  'stone_dusk',
  'stone_metal',
];

const STONE_SHORT_NAMES: Record<string, string> = {
  stone_fire: 'Piedra Fuego',
  stone_water: 'Piedra Agua',
  stone_leaf: 'Piedra Hoja',
  stone_thunder: 'Piedra Trueno',
  stone_ice: 'Piedra Hielo',
  stone_moon: 'Piedra Lunar',
  stone_sun: 'Piedra Solar',
  stone_dusk: 'Piedra Noche',
  stone_metal: 'Rev. Metálico',
};

const BERRY_CYCLE: BerryId[] = ['berry_oran', 'berry_sitrus', 'berry_lum', 'berry_cheri'];
const BERRY_SHORT_NAMES: Record<BerryId, string> = {
  berry_oran: 'Baya Aranja',
  berry_sitrus: 'Baya Zidra',
  berry_lum: 'Baya Ziuela',
  berry_cheri: 'Baya Zreza',
};

const PREMIUM_TMS = ['tm05', 'tm11', 'tm17', 'tm29', 'tm34', 'tm38', 'tm43', 'tm06', 'tm15', 'tm30', 'tm35', 'tm50'];

const FREE_BOOST_30M_CYCLE: BoostItemId[] = [
  'boost_poke_exp_30m',
  'boost_trainer_exp_30m',
  'boost_capture_25_30m',
  'boost_shiny_25_30m',
];
const FREE_BOOST_1H_CYCLE: BoostItemId[] = [
  'boost_poke_exp_1h',
  'boost_trainer_exp_1h',
  'boost_capture_40_1h',
  'boost_shiny_40_1h',
];
const PREMIUM_BOOST_1H_CYCLE: BoostItemId[] = [
  'boost_poke_exp_1h',
  'boost_trainer_exp_1h',
  'boost_capture_40_1h',
  'boost_shiny_40_1h',
];
const PREMIUM_BOOST_2H_CYCLE: BoostItemId[] = [
  'boost_poke_exp_2h',
  'boost_trainer_exp_2h',
  'boost_capture_40_2h',
  'boost_shiny_40_2h',
];

export interface BattlePassTierDef {
  tier: number;
  free: BattlePassRewardDef;
  premium: BattlePassRewardDef;
}

function buildFreePassReward(tier: number): BattlePassRewardDef {
  // Cada 4 niveles: Bono temporal de EXP Pokémon, EXP Entrenador, Captura +25%/+40% o Shiny +25%/+40%
  if (tier % 4 === 0) {
    const slot = (Math.floor(tier / 4) - 1) % 4;
    const boostId = tier >= 28 ? FREE_BOOST_1H_CYCLE[slot] : FREE_BOOST_30M_CYCLE[slot];
    const bDef = BOOST_CATALOG[boostId];
    return { kind: 'boost', boostId, amount: 1, label: bDef.shortLabel };
  }
  if (tier === 50) return { kind: 'ball', ball: 'master', amount: 1, label: '1× Master Ball' };
  if (tier === 25) return { kind: 'ball', ball: 'premier', amount: 6, label: '6× Premier Ball' };
  if (tier === 10 || tier === 18 || tier === 30 || tier === 38 || tier === 46) {
    return { kind: 'gems', amount: 2, label: '2 Gemas Rosadas' };
  }
  if (tier % 5 === 0) {
    const st = STONE_CYCLE[Math.floor(tier / 5) % STONE_CYCLE.length];
    return { kind: 'stone', stoneId: st, amount: tier >= 35 ? 2 : 1, label: `${tier >= 35 ? 2 : 1}× ${STONE_SHORT_NAMES[st]}` };
  }
  switch (tier % 4) {
    case 1: {
      const goldAmt = 1900 + tier * 280;
      return { kind: 'gold', amount: goldAmt, label: `${goldAmt.toLocaleString('es-ES')} Oro` };
    }
    case 2:
      return {
        kind: 'ball',
        ball: tier >= 30 ? 'ultra' : tier >= 12 ? 'great' : 'poke',
        amount: tier >= 30 ? 5 : 8,
        label: tier >= 30 ? '5× Ultra Ball' : tier >= 12 ? '8× Super Ball' : '8× Poké Ball',
      };
    case 3:
      if (tier % 9 === 0) {
        const bId = BERRY_CYCLE[tier % BERRY_CYCLE.length];
        return { kind: 'berry', berryId: bId, amount: 3, label: `3× ${BERRY_SHORT_NAMES[bId]}` };
      }
      return { kind: 'potion', amount: 7 + Math.floor(tier / 6), label: `${7 + Math.floor(tier / 6)}× Poción` };
    default: {
      const bId = BERRY_CYCLE[tier % BERRY_CYCLE.length];
      return { kind: 'berry', berryId: bId, amount: 3, label: `3× ${BERRY_SHORT_NAMES[bId]}` };
    }
  }
}

function buildPremiumPassReward(tier: number): BattlePassRewardDef {
  // Cada 4 niveles: Bonos Premium con mayor duración (1h primeros niveles, 2h en niveles altos)
  if (tier % 4 === 0) {
    const slot = (Math.floor(tier / 4) - 1) % 4;
    const boostId = tier >= 24 ? PREMIUM_BOOST_2H_CYCLE[slot] : PREMIUM_BOOST_1H_CYCLE[slot];
    const bDef = BOOST_CATALOG[boostId];
    return { kind: 'boost', boostId, amount: 1, label: bDef.shortLabel };
  }
  if (tier === 50) return { kind: 'master_key', amount: 1, label: '1× Llave Maestra' };
  if (tier === 49) return { kind: 'tm', tmId: 'tm50', amount: 1, label: 'MT50 Giga Impacto' };
  if (tier === 42) return { kind: 'ball', ball: 'master', amount: 1, label: '1× Master Ball' };
  if (tier === 30) return { kind: 'held', heldId: 'item_life_orb', amount: 1, label: '1× Vidasfera' };
  if (tier === 21) return { kind: 'held', heldId: 'item_choice_band', amount: 1, label: '1× Cinta Elección' };
  if (tier === 10) return { kind: 'held', heldId: 'item_leftovers', amount: 1, label: '1× Restos' };

  if (tier % 5 === 0) {
    const tmId = PREMIUM_TMS[Math.floor(tier / 5) % PREMIUM_TMS.length];
    const tm = TM_BY_ID[tmId];
    return { kind: 'tm', tmId, amount: 1, label: `${tm?.code ?? 'MT'} ${tm?.name ?? ''}`.trim() };
  }
  if (tier === 7 || tier === 14 || tier === 22 || tier === 26 || tier === 34 || tier === 46) {
    const gemAmt = tier >= 34 ? 4 : 3;
    return { kind: 'gems', amount: gemAmt, label: `${gemAmt} Gemas Rosadas` };
  }
  if (tier % 3 === 0) {
    const st = STONE_CYCLE[tier % STONE_CYCLE.length];
    return { kind: 'stone', stoneId: st, amount: 2, label: `2× ${STONE_SHORT_NAMES[st]}` };
  }
  if (tier % 2 === 0) {
    return {
      kind: 'ball',
      ball: tier >= 26 ? 'premier' : 'ultra',
      amount: tier >= 26 ? 6 : 8,
      label: tier >= 26 ? '6× Premier Ball' : '8× Ultra Ball',
    };
  }
  const premGold = 6000 + tier * 520;
  return {
    kind: 'gold',
    amount: premGold,
    label: `${premGold.toLocaleString('es-ES')} Oro`,
  };
}

export const BATTLE_PASS_TIERS: BattlePassTierDef[] = Array.from({ length: 50 }, (_, idx) => {
  const tier = idx + 1;
  return {
    tier,
    free: buildFreePassReward(tier),
    premium: buildPremiumPassReward(tier),
  };
});

export function getPassExpRequired(level: number): number {
  return Math.round(85 + Math.max(0, level - 1) * 16);
}

export interface SeasonMeta {
  id: SeasonId;
  nameEs: string;
  namePt: string;
  strongTypes: ElementType[];
  weakTypes: ElementType[];
  bonusLabelEs: string;
  bonusLabelPt: string;
  dropBonusPct: number;
  expBonusPct: number;
}

export const SEASON_CATALOG: Record<SeasonId, SeasonMeta> = {
  spring: {
    id: 'spring',
    nameEs: 'Primavera',
    namePt: 'Primavera',
    strongTypes: ['PLANTA', 'BICHO', 'HADA'],
    weakTypes: ['HIELO'],
    bonusLabelEs: '+6% Daño Planta/Bicho/Hada · -5% Hielo · +4% Drop',
    bonusLabelPt: '+6% Dano Planta/Inseto/Fada · -5% Gelo · +4% Drop',
    dropBonusPct: 4,
    expBonusPct: 4,
  },
  summer: {
    id: 'summer',
    nameEs: 'Verano',
    namePt: 'Verão',
    strongTypes: ['FUEGO', 'DRAGÓN', 'LUCHA'],
    weakTypes: ['PLANTA'],
    bonusLabelEs: '+6% Daño Fuego/Dragón/Lucha · -5% Planta · +5% Oro',
    bonusLabelPt: '+6% Dano Fogo/Dragão/Lutador · -5% Planta · +5% Ouro',
    dropBonusPct: 3,
    expBonusPct: 4,
  },
  autumn: {
    id: 'autumn',
    nameEs: 'Otoño',
    namePt: 'Outono',
    strongTypes: ['FANTASMA', 'SINIESTRO', 'TIERRA'],
    weakTypes: ['AGUA'],
    bonusLabelEs: '+6% Daño Fantasma/Siniestro/Tierra · -5% Agua · +5% EXP',
    bonusLabelPt: '+6% Dano Fantasma/Sombrio/Terra · -5% Água · +5% EXP',
    dropBonusPct: 4,
    expBonusPct: 5,
  },
  winter: {
    id: 'winter',
    nameEs: 'Invierno',
    namePt: 'Inverno',
    strongTypes: ['HIELO', 'ACERO', 'PSÍQUICO'],
    weakTypes: ['FUEGO'],
    bonusLabelEs: '+6% Daño Hielo/Acero/Psíquico · -5% Fuego · +4% Drop',
    bonusLabelPt: '+6% Dano Gelo/Aço/Psíquico · -5% Fogo · +4% Drop',
    dropBonusPct: 5,
    expBonusPct: 3,
  },
};

export interface WeatherMeta {
  id: WeatherId;
  nameEs: string;
  namePt: string;
  strongTypes: ElementType[];
  weakTypes: ElementType[];
  bonusLabelEs: string;
  bonusLabelPt: string;
  shinyBonusPct: number;
}

export const WEATHER_CATALOG: Record<WeatherId, WeatherMeta> = {
  sunny: {
    id: 'sunny',
    nameEs: 'Soleado',
    namePt: 'Ensolarado',
    strongTypes: ['FUEGO', 'PLANTA'],
    weakTypes: ['AGUA'],
    bonusLabelEs: '+6% Daño Fuego/Planta · -5% Agua · +4% Shiny',
    bonusLabelPt: '+6% Dano Fogo/Planta · -5% Água · +4% Shiny',
    shinyBonusPct: 4,
  },
  rain: {
    id: 'rain',
    nameEs: 'Lluvia',
    namePt: 'Chuva',
    strongTypes: ['AGUA', 'ELÉCTRICO'],
    weakTypes: ['FUEGO'],
    bonusLabelEs: '+6% Daño Agua/Eléctrico · -5% Fuego · +4% Drop',
    bonusLabelPt: '+6% Dano Água/Elétrico · -5% Fogo · +4% Drop',
    shinyBonusPct: 3,
  },
  storm: {
    id: 'storm',
    nameEs: 'Tormenta',
    namePt: 'Tempestade',
    strongTypes: ['ELÉCTRICO', 'VOLADOR', 'DRAGÓN'],
    weakTypes: ['ROCA'],
    bonusLabelEs: '+7% Daño Eléctrico/Volador/Dragón · -5% Roca · +5% Shiny',
    bonusLabelPt: '+7% Dano Elétrico/Voador/Dragão · -5% Pedra · +5% Shiny',
    shinyBonusPct: 5,
  },
  snow: {
    id: 'snow',
    nameEs: 'Nevando',
    namePt: 'Nevando',
    strongTypes: ['HIELO', 'ACERO'],
    weakTypes: ['TIERRA'],
    bonusLabelEs: '+7% Daño Hielo/Acero · -5% Tierra · +4% Shiny',
    bonusLabelPt: '+7% Dano Gelo/Aço · -5% Terra · +4% Shiny',
    shinyBonusPct: 4,
  },
  wind: {
    id: 'wind',
    nameEs: 'Viento',
    namePt: 'Ventania',
    strongTypes: ['VOLADOR', 'PSÍQUICO', 'BICHO'],
    weakTypes: ['VENENO'],
    bonusLabelEs: '+6% Daño Volador/Psíquico/Bicho · -5% Veneno · +3% Shiny',
    bonusLabelPt: '+6% Dano Voador/Psíquico/Inseto · -5% Veneno · +3% Shiny',
    shinyBonusPct: 3,
  },
  clear: {
    id: 'clear',
    nameEs: 'Despejado',
    namePt: 'Céu Limpo',
    strongTypes: ['NORMAL', 'ROCA', 'LUCHA'],
    weakTypes: ['FANTASMA'],
    bonusLabelEs: '+6% Daño Normal/Roca/Lucha · -5% Fantasma · +3% EXP',
    bonusLabelPt: '+6% Dano Normal/Pedra/Lutador · -5% Fantasma · +3% EXP',
    shinyBonusPct: 2,
  },
};

const SEASON_CYCLE: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];
const WEATHER_BY_SEASON: Record<SeasonId, WeatherId[]> = {
  spring: ['sunny', 'rain', 'wind', 'clear'],
  summer: ['sunny', 'clear', 'storm', 'wind'],
  autumn: ['wind', 'rain', 'clear', 'storm'],
  winter: ['snow', 'wind', 'clear', 'snow'],
};

export function getDailyWorldWeather(nowMs = Date.now()): {
  season: SeasonMeta;
  weather: WeatherMeta;
} {
  // Repeating deterministic daily seasons & 6-hour weather shifts
  const dayIndex = Math.floor(nowMs / 86_400_000);
  const sixHourSlot = Math.floor(nowMs / 21_600_000);
  const seasonId = SEASON_CYCLE[dayIndex % SEASON_CYCLE.length];
  const pool = WEATHER_BY_SEASON[seasonId];
  const weatherId = pool[sixHourSlot % pool.length];
  return {
    season: SEASON_CATALOG[seasonId],
    weather: WEATHER_CATALOG[weatherId],
  };
}

export function getElementWeatherMultiplier(
  element: ElementType,
  season: SeasonMeta,
  weather: WeatherMeta
): number {
  let mult = 1;
  if (season.strongTypes.includes(element)) mult += 0.06;
  else if (season.weakTypes.includes(element)) mult -= 0.05;
  if (weather.strongTypes.includes(element)) mult += 0.06;
  else if (weather.weakTypes.includes(element)) mult -= 0.05;
  return Math.max(0.9, Math.min(1.12, Number(mult.toFixed(2))));
}

export interface VipDurationOption {
  days: VipDurationDays;
  label: string;
  shortLabel: string;
  gemCost: number;
  tag?: string;
}

export interface VipTierDef {
  id: VipTierId;
  name: string;
  subtitle: string;
  gemCost: number;
  durationOptions: VipDurationOption[];
  badgeLabel: string;
  accentBorder: string;
  accentBg: string;
  textClass: string;
  goldBonusPct: number;
  expBonusPct: number;
  captureBonusPct: number;
  shinyBonusPct: number;
  perks: string[];
  rewards: BattlePassRewardDef[];
  dailyReward: {
    gold: number;
    superPotions: number;
    balls: { kind: 'great' | 'ultra' | 'premier'; amount: number };
    boostId?: BoostItemId;
  };
}

export const VIP_TIERS_CATALOG: VipTierDef[] = [
  {
    id: 'bronze',
    name: 'VIP Bronce',
    subtitle: 'Membresía inicial con acceso inmediato a Tienda VIP y cacerías rápidas',
    gemCost: 8,
    durationOptions: [
      { days: 7, label: '7 Días', shortLabel: '7d', gemCost: 5 },
      { days: 30, label: '30 Días (1 Mes)', shortLabel: '30d', gemCost: 8, tag: 'Estándar' },
      { days: 60, label: '60 Días (2 Meses)', shortLabel: '60d', gemCost: 16, tag: '2 Meses' },
    ],
    badgeLabel: 'Rango I',
    accentBorder: 'border-amber-500/70',
    accentBg: 'from-amber-950/75 via-[#0a2140] to-[#081933]',
    textClass: 'text-amber-300',
    goldBonusPct: 15,
    expBonusPct: 12,
    captureBonusPct: 4,
    shinyBonusPct: 2,
    perks: [
      'Habilita al instante la Tienda VIP (Atuendos, Auras, Equipamiento y Boosts)',
      'Desbloquea la Auto-Captura del Helper (captura automática Normal y Shiny)',
      'Insignia Vip con corona junto a tu nick en todos los canales del chat y mapa',
      '+15% Oro obtenido y +12% EXP Pokémon',
      'Cofre Diario VIP con Super Balls y Súper Pociones',
    ],
    rewards: [
      { kind: 'gold', amount: 14500, label: '14.500 Oro' },
      { kind: 'ball', ball: 'ultra', amount: 10, label: '10× Ultra Ball' },
      { kind: 'ball', ball: 'premier', amount: 4, label: '4× Premier Ball' },
      { kind: 'stone', stoneId: 'stone_fire', amount: 2, label: '2× Piedra Fuego' },
      { kind: 'boost', boostId: 'boost_poke_exp_1h', amount: 2, label: '2× EXP Pkm 1h' },
      { kind: 'boost', boostId: 'boost_capture_40_1h', amount: 1, label: '1× +40% Cap 1h' },
    ],
    dailyReward: {
      gold: 2800,
      superPotions: 3,
      balls: { kind: 'great', amount: 5 },
    },
  },
  {
    id: 'gold',
    name: 'VIP Oro',
    subtitle: 'Ventajas de élite, Tienda VIP completa e Insignia Dorada en tu nick',
    gemCost: 18,
    durationOptions: [
      { days: 7, label: '7 Días', shortLabel: '7d', gemCost: 10 },
      { days: 30, label: '30 Días (1 Mes)', shortLabel: '30d', gemCost: 18, tag: 'Estándar' },
      { days: 60, label: '60 Días (2 Meses)', shortLabel: '60d', gemCost: 36, tag: '2 Meses' },
    ],
    badgeLabel: 'Rango II · Recomendado',
    accentBorder: 'border-yellow-400/85',
    accentBg: 'from-yellow-950/70 via-[#0d2548] to-[#071832]',
    textClass: 'text-yellow-300',
    goldBonusPct: 30,
    expBonusPct: 25,
    captureBonusPct: 8,
    shinyBonusPct: 6,
    perks: [
      'Habilita al instante la Tienda VIP con Atuendos, Auras y más',
      'Desbloquea la Auto-Captura del Helper (captura automática Normal y Shiny)',
      'Insignia Vip con corona en chat global, mapa y tarjeta de entrenador',
      '+30% Oro obtenido, +25% EXP y +6% Shiny',
      'Cofre Diario VIP con Ultra Balls y Bono de 1 hora',
    ],
    rewards: [
      { kind: 'gold', amount: 34000, label: '34.000 Oro' },
      { kind: 'ball', ball: 'ultra', amount: 20, label: '20× Ultra Ball' },
      { kind: 'ball', ball: 'premier', amount: 10, label: '10× Premier Ball' },
      { kind: 'held', heldId: 'item_choice_band', amount: 1, label: '1× Cinta Elección' },
      { kind: 'stone', stoneId: 'stone_metal', amount: 2, label: '2× Rev. Metálico' },
      { kind: 'tm', tmId: 'tm06', amount: 1, label: 'MT06 Envite Ígneo' },
      { kind: 'boost', boostId: 'boost_shiny_40_1h', amount: 2, label: '2× +40% Shiny 1h' },
      { kind: 'boost', boostId: 'boost_trainer_exp_1h', amount: 2, label: '2× EXP Ent 1h' },
    ],
    dailyReward: {
      gold: 5600,
      superPotions: 5,
      balls: { kind: 'ultra', amount: 4 },
      boostId: 'boost_poke_exp_30m',
    },
  },
  {
    id: 'diamond',
    name: 'VIP Diamante Real',
    subtitle: 'Estatus supremo con Master Ball, Tienda VIP completa y bonos de 2 h',
    gemCost: 35,
    durationOptions: [
      { days: 7, label: '7 Días', shortLabel: '7d', gemCost: 22 },
      { days: 30, label: '30 Días (1 Mes)', shortLabel: '30d', gemCost: 35, tag: 'Estándar' },
      { days: 60, label: '60 Días (2 Meses)', shortLabel: '60d', gemCost: 70, tag: '2 Meses' },
    ],
    badgeLabel: 'Rango III · Supremo',
    accentBorder: 'border-pink-400/85',
    accentBg: 'from-pink-950/75 via-[#18163b] to-[#091832]',
    textClass: 'text-pink-300',
    goldBonusPct: 50,
    expBonusPct: 45,
    captureBonusPct: 14,
    shinyBonusPct: 12,
    perks: [
      'Habilita al instante la Tienda VIP con Atuendos, Auras, Equipamiento y Boosts',
      'Desbloquea la Auto-Captura del Helper (captura automática Normal y Shiny)',
      'Insignia Vip con corona en todos los canales del chat, mapa y perfil',
      '+50% Oro, +45% EXP, +14% Captura y +12% Shiny',
      'Cofre Diario Real con Premier Balls y Bono Shiny',
    ],
    rewards: [
      { kind: 'gold', amount: 72000, label: '72.000 Oro' },
      { kind: 'ball', ball: 'master', amount: 1, label: '1× Master Ball' },
      { kind: 'ball', ball: 'premier', amount: 18, label: '18× Premier Ball' },
      { kind: 'master_key', amount: 1, label: '1× Llave Maestra' },
      { kind: 'held', heldId: 'item_life_orb', amount: 1, label: '1× Vidasfera' },
      { kind: 'stone', stoneId: 'stone_ice', amount: 3, label: '3× Piedra Hielo' },
      { kind: 'tm', tmId: 'tm15', amount: 1, label: 'MT15 Pájaro Osado' },
      { kind: 'boost', boostId: 'boost_shiny_40_2h', amount: 2, label: '2× +40% Shiny 2h' },
      { kind: 'boost', boostId: 'boost_capture_40_2h', amount: 2, label: '2× +40% Cap 2h' },
      { kind: 'boost', boostId: 'boost_poke_exp_2h', amount: 2, label: '2× EXP Pkm 2h' },
    ],
    dailyReward: {
      gold: 11200,
      superPotions: 8,
      balls: { kind: 'premier', amount: 4 },
      boostId: 'boost_shiny_25_30m',
    },
  },
];

export function getShopTms(): TmDef[] {
  return TM_CATALOG.filter((tm) => !tm.hoennExclusive && tm.rarity !== 'LEGENDARIO');
}

export function selectHuntTmDrop(
  elements: ElementType[],
  rolledRarity: TmRarity,
  isHoennContext: boolean,
  rng: () => number = Math.random
): TmDef | null {
  const eligible = TM_CATALOG.filter((t) => !t.hoennExclusive || isHoennContext);
  if (eligible.length === 0) return null;

  const hoennPool = isHoennContext
    ? eligible.filter((t) => t.hoennExclusive && t.rarity === rolledRarity)
    : [];
  const hoennSameElem = hoennPool.filter((t) => elements.includes(t.element));
  if (isHoennContext && (hoennSameElem.length > 0 || hoennPool.length > 0) && rng() < 0.45) {
    const hPool = hoennSameElem.length > 0 ? hoennSameElem : hoennPool;
    return hPool[Math.floor(rng() * hPool.length)] ?? null;
  }

  const sameElemRarity = eligible.filter(
    (t) => t.rarity === rolledRarity && elements.includes(t.element)
  );
  const sameRarityAny = eligible.filter((t) => t.rarity === rolledRarity);
  const sameElemAny = eligible.filter((t) => elements.includes(t.element));
  const pool =
    sameElemRarity.length > 0
      ? sameElemRarity
      : sameRarityAny.length > 0
        ? sameRarityAny
        : sameElemAny.length > 0
          ? sameElemAny
          : eligible;

  return pool[Math.floor(rng() * pool.length)] ?? null;
}

export interface CarMountColorDef {
  id: CarColorId;
  name: string;
  primaryHex: string;
  darkHex: string;
  highlightHex: string;
  stripeHex: string;
  swatchClass: string;
}

export const CAR_MOUNT_COLORS: CarMountColorDef[] = [
  {
    id: 'red',
    name: 'Rojo Navidad',
    primaryHex: '#dc2626',
    darkHex: '#7f1d1d',
    highlightHex: '#fca5a5',
    stripeHex: '#fde047',
    swatchClass: 'bg-gradient-to-br from-red-500 to-rose-700 border-amber-300',
  },
  {
    id: 'blue',
    name: 'Azul Zafiro',
    primaryHex: '#0284c7',
    darkHex: '#0c4a6e',
    highlightHex: '#7dd3fc',
    stripeHex: '#e0f2fe',
    swatchClass: 'bg-gradient-to-br from-sky-400 to-blue-700 border-cyan-200',
  },
  {
    id: 'white',
    name: 'Blanco Polar',
    primaryHex: '#f1f5f9',
    darkHex: '#94a3b8',
    highlightHex: '#ffffff',
    stripeHex: '#ef4444',
    swatchClass: 'bg-gradient-to-br from-white to-slate-300 border-rose-300',
  },
  {
    id: 'green',
    name: 'Verde Pino',
    primaryHex: '#16a34a',
    darkHex: '#14532d',
    highlightHex: '#86efac',
    stripeHex: '#fde047',
    swatchClass: 'bg-gradient-to-br from-emerald-400 to-green-700 border-amber-300',
  },
];

export interface SantaCandyDef {
  id: SantaCandyKind;
  name: string;
  stolenByType: ElementType;
  accentHex: string;
  dropRateLabel: string;
  dropChance: number;
  zoneHint: string;
  lore: string;
}

export const SANTA_CANDY_DEFS: Record<SantaCandyKind, SantaCandyDef> = {
  candy_mint: {
    id: 'candy_mint',
    name: 'Bastón Navideño de Menta',
    stolenByType: 'PLANTA',
    accentHex: '#34d399',
    dropRateLabel: 'Drop ~8% (farmeable)',
    dropChance: 0.08,
    zoneHint: 'Praderas y Bosques (Kanto, Johto o Hoenn)',
    lore: 'Objeto Navideño de Evento (no es un caramelo de stats). Los Pokémon de tipo Planta escondieron estos bastones navideños entre los pinos nevados.',
  },
  candy_star: {
    id: 'candy_star',
    name: 'Dulce Estrella Navideño',
    stolenByType: 'ELÉCTRICO',
    accentHex: '#facc15',
    dropRateLabel: 'Drop ~6% (desafío medio)',
    dropChance: 0.06,
    zoneHint: 'Centrales Eléctricas y Llanuras de Voltaje',
    lore: 'Objeto Navideño de Evento (no es un caramelo de stats). Estrella festiva glaseada que los Pokémon Eléctricos robaron del árbol de Navidad.',
  },
  candy_ruby: {
    id: 'candy_ruby',
    name: 'Bombón Navideño Polar',
    stolenByType: 'HIELO',
    accentHex: '#38bdf8',
    dropRateLabel: 'Drop ~3.5% (zona alta difícil)',
    dropChance: 0.035,
    zoneHint: 'Gruta Helada (Nv.60+), Glaciar Ártico (Nv.92+) y Abismo Glacial',
    lore: 'Objeto Navideño de Evento (no es un caramelo de stats). Esfera navideña rellena de menta polar custodiada por Pokémon de Hielo en cumbres altas.',
  },
};

export interface SantaPhaseRewardDef {
  gold: number;
  gems: number;
  balls: Partial<Record<BallKind, number>>;
  heldItemId: HeldItemId;
  boostId: BoostItemId;
  unlocksBannerId?: HeroBannerId;
  unlocksCarMount?: boolean;
}

export interface SantaEventPhaseDef {
  phase: 1 | 2 | 3;
  title: string;
  subtitle: string;
  candyId: SantaCandyKind;
  requiredCount: number;
  targetElement: ElementType;
  difficultyLabel: string;
  rewards: SantaPhaseRewardDef;
}

export const SANTA_EVENT_PHASES: SantaEventPhaseDef[] = [
  {
    phase: 1,
    title: 'Fase 1 · Travesura en la Arboleda',
    subtitle: 'Recupera 3 bastones navideños de menta derrotando Pokémon salvajes de tipo Planta.',
    candyId: 'candy_mint',
    requiredCount: 3,
    targetElement: 'PLANTA',
    difficultyLabel: 'Acceso Temprano / Medio',
    rewards: {
      gold: 18000,
      gems: 5,
      balls: { great: 25, ultra: 10 },
      heldItemId: 'item_leftovers',
      boostId: 'boost_poke_exp_1h',
    },
  },
  {
    phase: 2,
    title: 'Fase 2 · Chispa Fugitiva',
    subtitle: 'Recupera 4 dulces estrella navideños derrotando Pokémon salvajes de tipo Eléctrico.',
    candyId: 'candy_star',
    requiredCount: 4,
    targetElement: 'ELÉCTRICO',
    difficultyLabel: 'Nivel Intermedio · Desafío',
    rewards: {
      gold: 35000,
      gems: 8,
      balls: { ultra: 20, premier: 12 },
      heldItemId: 'item_choice_band',
      boostId: 'boost_capture_40_1h',
      unlocksBannerId: 'christmas_eve',
    },
  },
  {
    phase: 3,
    title: 'Fase 3 · Asalto en el Glaciar',
    subtitle: 'Recupera 5 bombones navideños polares de Pokémon de tipo Hielo en zonas heladas de alto nivel.',
    candyId: 'candy_ruby',
    requiredCount: 5,
    targetElement: 'HIELO',
    difficultyLabel: 'Zona Alta · Desafío Polar',
    rewards: {
      gold: 75000,
      gems: 15,
      balls: { ultra: 30, premier: 18, master: 3 },
      heldItemId: 'item_expert_belt',
      boostId: 'boost_shiny_40_1h',
      unlocksCarMount: true,
    },
  },
];

export function createDefaultSantaEventState(): SantaEventProgressState {
  return {
    candies: {
      candy_mint: 0,
      candy_star: 0,
      candy_ruby: 0,
    },
    claimedPhases: [],
  };
}

export function normalizeSantaEventState(
  raw?: Partial<SantaEventProgressState>
): SantaEventProgressState {
  const c = raw?.candies;
  const claimed = Array.isArray(raw?.claimedPhases)
    ? Array.from(
        new Set(
          raw!.claimedPhases.filter(
            (p): p is number => typeof p === 'number' && (p === 1 || p === 2 || p === 3)
          )
        )
      ).sort((a, b) => a - b)
    : [];
  return {
    candies: {
      candy_mint: Math.max(0, Math.min(3, Math.floor(c?.candy_mint ?? 0))),
      candy_star: Math.max(0, Math.min(4, Math.floor(c?.candy_star ?? 0))),
      candy_ruby: Math.max(0, Math.min(5, Math.floor(c?.candy_ruby ?? 0))),
    },
    claimedPhases: claimed,
    completedAt: typeof raw?.completedAt === 'number' ? raw.completedAt : undefined,
  };
}

export function rollSantaCandyDrop(
  elements: ElementType[],
  santaState: SantaEventProgressState,
  isShiny: boolean,
  rng: () => number = Math.random
): SantaCandyKind | null {
  for (const phase of SANTA_EVENT_PHASES) {
    if (santaState.claimedPhases.includes(phase.phase)) continue;
    const current = santaState.candies[phase.candyId] ?? 0;
    if (current >= phase.requiredCount) continue;
    if (!elements.includes(phase.targetElement)) continue;
    const def = SANTA_CANDY_DEFS[phase.candyId];
    const chance = def.dropChance * (isShiny ? 1.45 : 1);
    if (rng() < chance) {
      return phase.candyId;
    }
  }
  return null;
}

export const BOX_BASE_CAPACITY = 100;

export interface BoxBackpackDef {
  id: BoxBagId;
  name: string;
  shortLabel: string;
  extraSlots: number;
  gemCost: number;
  tagline: string;
  badgeClass: string;
}

export const BOX_BACKPACK_CATALOG: BoxBackpackDef[] = [
  {
    id: 'box_bag_50',
    name: 'Mochila de Expedición (+50 Slots)',
    shortLabel: '+50 Espacios',
    extraSlots: 50,
    gemCost: 10,
    tagline:
      'Mochila VIP reforzada que amplía en +50 espacios la capacidad de tu Caja de Reserva.',
    badgeClass: 'bg-cyan-950 border-cyan-400 text-cyan-200',
  },
  {
    id: 'box_bag_100',
    name: 'Mochila Real Maestra (+100 Slots)',
    shortLabel: '+100 Espacios',
    extraSlots: 100,
    gemCost: 20,
    tagline:
      'Mochila VIP de doble compartimento con broche áureo que suma +100 espacios extra en tu Caja.',
    badgeClass: 'bg-amber-950 border-amber-400 text-amber-200',
  },
];

export function getMaxBoxCapacity(unlockedBoxBags?: BoxBagId[]): number {
  if (!Array.isArray(unlockedBoxBags) || unlockedBoxBags.length === 0) {
    return BOX_BASE_CAPACITY;
  }
  const seen = new Set<BoxBagId>();
  let extra = 0;
  for (const bag of BOX_BACKPACK_CATALOG) {
    if (unlockedBoxBags.includes(bag.id) && !seen.has(bag.id)) {
      seen.add(bag.id);
      extra += bag.extraSlots;
    }
  }
  return BOX_BASE_CAPACITY + extra;
}

export interface VipMountDef {
  id: Exclude<MountId, 'none'>;
  name: string;
  gemCost: number;
  speedBonusPct: number;
  tagline: string;
  sourceLabel: string;
}

export const CHRISTMAS_HORSE_GEM_COST = 25;

export const VIP_MOUNT_CATALOG: VipMountDef[] = [
  {
    id: 'christmas_horse',
    name: 'Caballo Navideño Real',
    gemCost: CHRISTMAS_HORSE_GEM_COST,
    speedBonusPct: 28,
    tagline:
      'Corcel invernal con silla festiva bordada en carmesí y oro, riendas artesanales y estela luminosa de Navidad.',
    sourceLabel: 'Exclusivo Tienda VIP',
  },
];



