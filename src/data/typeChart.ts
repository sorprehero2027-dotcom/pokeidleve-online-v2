import { ElementType } from './gameTypes';

export const ALL_ELEMENTS: ElementType[] = [
  'NORMAL',
  'FUEGO',
  'AGUA',
  'PLANTA',
  'ELÉCTRICO',
  'HIELO',
  'LUCHA',
  'VENENO',
  'TIERRA',
  'VOLADOR',
  'PSÍQUICO',
  'BICHO',
  'ROCA',
  'FANTASMA',
  'DRAGÓN',
  'SINIESTRO',
  'ACERO',
  'HADA',
];

// Official 18x18 Pokémon Type Effectiveness Matrix (attacker -> defender -> multiplier)
export const TYPE_CHART: Record<ElementType, Partial<Record<ElementType, number>>> = {
  NORMAL: { ROCA: 0.5, FANTASMA: 0, ACERO: 0.5 },
  FUEGO: {
    FUEGO: 0.5,
    AGUA: 0.5,
    PLANTA: 2,
    HIELO: 2,
    BICHO: 2,
    ROCA: 0.5,
    DRAGÓN: 0.5,
    ACERO: 2,
  },
  AGUA: {
    FUEGO: 2,
    AGUA: 0.5,
    PLANTA: 0.5,
    TIERRA: 2,
    ROCA: 2,
    DRAGÓN: 0.5,
  },
  PLANTA: {
    FUEGO: 0.5,
    AGUA: 2,
    PLANTA: 0.5,
    VENENO: 0.5,
    TIERRA: 2,
    VOLADOR: 0.5,
    BICHO: 0.5,
    ROCA: 2,
    DRAGÓN: 0.5,
    ACERO: 0.5,
  },
  ELÉCTRICO: {
    AGUA: 2,
    PLANTA: 0.5,
    ELÉCTRICO: 0.5,
    TIERRA: 0,
    VOLADOR: 2,
    DRAGÓN: 0.5,
  },
  HIELO: {
    FUEGO: 0.5,
    AGUA: 0.5,
    PLANTA: 2,
    HIELO: 0.5,
    TIERRA: 2,
    VOLADOR: 2,
    DRAGÓN: 2,
    ACERO: 0.5,
  },
  LUCHA: {
    NORMAL: 2,
    HIELO: 2,
    VENENO: 0.5,
    VOLADOR: 0.5,
    PSÍQUICO: 0.5,
    BICHO: 0.5,
    ROCA: 2,
    FANTASMA: 0,
    SINIESTRO: 2,
    ACERO: 2,
    HADA: 0.5,
  },
  VENENO: {
    PLANTA: 2,
    VENENO: 0.5,
    TIERRA: 0.5,
    ROCA: 0.5,
    FANTASMA: 0.5,
    ACERO: 0,
    HADA: 2,
  },
  TIERRA: {
    FUEGO: 2,
    PLANTA: 0.5,
    ELÉCTRICO: 2,
    VENENO: 2,
    VOLADOR: 0,
    BICHO: 0.5,
    ROCA: 2,
    ACERO: 2,
  },
  VOLADOR: {
    PLANTA: 2,
    ELÉCTRICO: 0.5,
    LUCHA: 2,
    BICHO: 2,
    ROCA: 0.5,
    ACERO: 0.5,
  },
  PSÍQUICO: {
    LUCHA: 2,
    VENENO: 2,
    PSÍQUICO: 0.5,
    SINIESTRO: 0,
    ACERO: 0.5,
  },
  BICHO: {
    FUEGO: 0.5,
    PLANTA: 2,
    LUCHA: 0.5,
    VENENO: 0.5,
    VOLADOR: 0.5,
    PSÍQUICO: 2,
    FANTASMA: 0.5,
    SINIESTRO: 2,
    ACERO: 0.5,
    HADA: 0.5,
  },
  ROCA: {
    FUEGO: 2,
    HIELO: 2,
    LUCHA: 0.5,
    TIERRA: 0.5,
    VOLADOR: 2,
    BICHO: 2,
    ACERO: 0.5,
  },
  FANTASMA: {
    NORMAL: 0,
    PSÍQUICO: 2,
    FANTASMA: 2,
    SINIESTRO: 0.5,
  },
  DRAGÓN: {
    DRAGÓN: 2,
    ACERO: 0.5,
    HADA: 0,
  },
  SINIESTRO: {
    LUCHA: 0.5,
    PSÍQUICO: 2,
    FANTASMA: 2,
    SINIESTRO: 0.5,
    HADA: 0.5,
  },
  ACERO: {
    FUEGO: 0.5,
    AGUA: 0.5,
    ELÉCTRICO: 0.5,
    HIELO: 2,
    ROCA: 2,
    ACERO: 0.5,
    HADA: 2,
  },
  HADA: {
    FUEGO: 0.5,
    LUCHA: 2,
    VENENO: 0.5,
    DRAGÓN: 2,
    SINIESTRO: 2,
    ACERO: 0.5,
  },
};

export function getTypeEffectiveness(
  attackType: ElementType,
  defenderTypes: ElementType[]
): number {
  let mult = 1;
  const row = TYPE_CHART[attackType];
  for (const def of defenderTypes) {
    const m = row?.[def];
    if (m !== undefined) mult *= m;
  }
  return mult;
}

export interface DefenseMatchupSummary {
  weaknesses: { element: ElementType; mult: number }[];
  resistances: { element: ElementType; mult: number }[];
  immunities: ElementType[];
}

export function getDefensiveMatchups(defenderTypes: ElementType[]): DefenseMatchupSummary {
  const weaknesses: { element: ElementType; mult: number }[] = [];
  const resistances: { element: ElementType; mult: number }[] = [];
  const immunities: ElementType[] = [];

  for (const atk of ALL_ELEMENTS) {
    const mult = getTypeEffectiveness(atk, defenderTypes);
    if (mult === 0) {
      immunities.push(atk);
    } else if (mult > 1) {
      weaknesses.push({ element: atk, mult });
    } else if (mult < 1) {
      resistances.push({ element: atk, mult });
    }
  }

  weaknesses.sort((a, b) => b.mult - a.mult);
  resistances.sort((a, b) => a.mult - b.mult);

  return { weaknesses, resistances, immunities };
}
