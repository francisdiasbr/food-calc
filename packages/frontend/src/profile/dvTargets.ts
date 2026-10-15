import { NUTRIENT_DEFS } from '../nutrition/nutrientDefs';

// Arrays na ordem de exibição dos selects (espelho dos enums de models/Profile.ts no backend)
export const ACTIVITY_LEVELS = ['sedentario', 'leve', 'moderado', 'intenso', 'muito_intenso'] as const;
export const GOALS = ['perder', 'manter', 'ganhar'] as const;

export type ActivityLevel = typeof ACTIVITY_LEVELS[number];
export type Goal = typeof GOALS[number];
export type Sex = 'F' | 'M';

/** % das calorias de cada macro */
export interface MacroSplit {
  carbs: number;
  fat: number;
  protein: number;
}

export interface Profile {
  activityLevel: ActivityLevel;
  birthDate: string;
  goal: Goal;
  heightCm: number;
  macroSplit: MacroSplit;
  overrides: Record<string, number>;
  sex: Sex;
  weightKg: number;
}

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  intenso: 1.725,
  leve: 1.375,
  moderado: 1.55,
  muito_intenso: 1.9,
  sedentario: 1.2,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  intenso: 'Intenso (6–7 dias/semana)',
  leve: 'Leve (1–3 dias/semana)',
  moderado: 'Moderado (3–5 dias/semana)',
  muito_intenso: 'Muito intenso (2x/dia, trabalho físico)',
  sedentario: 'Sedentário (pouco ou nenhum exercício)',
};

export const GOAL_LABELS: Record<Goal, string> = {
  ganhar: 'Ganhar peso (+10%)',
  manter: 'Manter peso',
  perder: 'Perder peso (−15%)',
};

const GOAL_FACTORS: Record<Goal, number> = {
  ganhar: 1.1,
  manter: 1,
  perder: 0.85,
};

export const DEFAULT_MACRO_SPLIT: MacroSplit = { carbs: 45, fat: 30, protein: 25 };

export const DEFAULT_DV_MAP: Record<string, number> = Object.fromEntries(
  NUTRIENT_DEFS.map(def => [def.key, def.dv])
);

export function ageFrom(birthDate: string): number {
  const birth = new Date(`${birthDate}T00:00:00`);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

// Mifflin-St Jeor: taxa metabólica basal estimada pelos dados do perfil
export function estimatedBasalRate(profile: Profile): number {
  const { sex, weightKg, heightCm } = profile;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageFrom(profile.birthDate);
  return sex === 'M' ? base + 5 : base - 161;
}

// Basal efetivo: o valor medido/informado pelo usuário vence a fórmula
export function basalMetabolicRate(profile: Profile): number {
  return profile.overrides?.bmr > 0 ? profile.overrides.bmr : estimatedBasalRate(profile);
}

// Gasto energético total, já ajustado pelo objetivo
export function calorieTarget(profile: Profile): number {
  const tdee = basalMetabolicRate(profile) * ACTIVITY_FACTORS[profile.activityLevel];
  return Math.round(tdee * GOAL_FACTORS[profile.goal]);
}

// Macros derivados da divisão em %: a única forma de ajustá-los é pela divisão ou pelas calorias
export const SPLIT_KEYS = ['carbs', 'fat', 'fiber', 'protein'] as const;

export function macroTargets(profile: Profile) {
  const calories = profile.overrides?.calories > 0 ? profile.overrides.calories : calorieTarget(profile);
  const { carbs, fat, protein } = profile.macroSplit;
  return {
    calories,
    carbs: Math.round((calories * (carbs / 100)) / 4),
    fat: Math.round((calories * (fat / 100)) / 9),
    fiber: Math.round((calories / 1000) * 14), // 14g por 1000 kcal
    protein: Math.round((calories * (protein / 100)) / 4),
  };
}

/**
 * RDA/AI de micronutrientes por sexo e idade (adultos).
 *
 * Os valores em NUTRIENT_DEFS são os Daily Values da FDA: uma régua única e
 * unissex que adota o maior valor entre os sexos, e por isso superestima a
 * necessidade de mulheres em vários nutrientes (vitamina A, zinco, magnésio...).
 * Com o perfil sabemos sexo e idade, então usamos a recomendação real.
 *
 * Sódio e colesterol ficam de fora de propósito — são limites, não metas.
 */
export function microTargets(sex: Sex, age: number): Record<string, number> {
  const isMale = sex === 'M';
  const over50 = age > 50;

  return {
    calcium: (isMale ? age > 70 : over50) ? 1200 : 1000,
    copper: 0.9,
    iron: !isMale && !over50 ? 18 : 8, // mulher em idade fértil perde ferro na menstruação
    magnesium: isMale ? (age > 30 ? 420 : 400) : (age > 30 ? 320 : 310),
    manganese: isMale ? 2.3 : 1.8,
    phosphorus: 700,
    potassium: isMale ? 3400 : 2600,
    selenium: 55,
    vitaminA: isMale ? 900 : 700,
    vitaminB1: isMale ? 1.2 : 1.1,
    vitaminB12: 2.4,
    vitaminB2: isMale ? 1.3 : 1.1,
    vitaminB3: isMale ? 16 : 14,
    vitaminB5: 5,
    vitaminB6: over50 ? (isMale ? 1.7 : 1.5) : 1.3,
    vitaminB7: 30,
    vitaminB8: isMale ? 550 : 425,
    vitaminB9: 400,
    vitaminC: isMale ? 90 : 75,
    vitaminD: age > 70 ? 800 : 600, // UI
    vitaminE: 15,
    vitaminK: isMale ? 120 : 90,
    zinc: isMale ? 11 : 8,
  };
}

// Alvos efetivos: padrão -> RDA por sexo/idade -> calculado pelo perfil -> override manual
export function computeDvMap(profile: Profile | null): Record<string, number> {
  const dvMap = { ...DEFAULT_DV_MAP };

  if (profile) {
    Object.assign(dvMap, microTargets(profile.sex, ageFrom(profile.birthDate)));

    Object.assign(dvMap, macroTargets(profile));

    for (const [key, value] of Object.entries(profile.overrides ?? {})) {
      if (value > 0 && !(SPLIT_KEYS as readonly string[]).includes(key) && key !== 'bmr') dvMap[key] = value;
    }
  }

  return dvMap;
}
