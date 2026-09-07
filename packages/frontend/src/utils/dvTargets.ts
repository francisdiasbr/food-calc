import { NUTRIENT_DEFS } from '../nutrientDefs';

export type Sex = 'M' | 'F';
export type ActivityLevel = 'sedentario' | 'leve' | 'moderado' | 'intenso' | 'muito_intenso';
export type Goal = 'perder' | 'manter' | 'ganhar';

export interface Profile {
  sex: Sex;
  birthDate: string;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  macroSplit: { protein: number; carbs: number; fat: number };
  overrides: Record<string, number>;
}

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentario: 1.2,
  leve: 1.375,
  moderado: 1.55,
  intenso: 1.725,
  muito_intenso: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentario: 'Sedentário (pouco ou nenhum exercício)',
  leve: 'Leve (1–3 dias/semana)',
  moderado: 'Moderado (3–5 dias/semana)',
  intenso: 'Intenso (6–7 dias/semana)',
  muito_intenso: 'Muito intenso (2x/dia, trabalho físico)',
};

export const GOAL_LABELS: Record<Goal, string> = {
  perder: 'Perder peso (−15%)',
  manter: 'Manter peso',
  ganhar: 'Ganhar peso (+10%)',
};

const GOAL_FACTORS: Record<Goal, number> = {
  perder: 0.85,
  manter: 1,
  ganhar: 1.1,
};

export const DEFAULT_MACRO_SPLIT = { protein: 25, carbs: 45, fat: 30 };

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
export const SPLIT_KEYS = ['protein', 'carbs', 'fat', 'fiber'] as const;

export function macroTargets(profile: Profile) {
  const calories = profile.overrides?.calories > 0 ? profile.overrides.calories : calorieTarget(profile);
  const { protein, carbs, fat } = profile.macroSplit;
  return {
    calories,
    protein: Math.round((calories * (protein / 100)) / 4),
    carbs: Math.round((calories * (carbs / 100)) / 4),
    fat: Math.round((calories * (fat / 100)) / 9),
    fiber: Math.round((calories / 1000) * 14), // 14g por 1000 kcal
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
    vitaminA: isMale ? 900 : 700,
    vitaminB1: isMale ? 1.2 : 1.1,
    vitaminB2: isMale ? 1.3 : 1.1,
    vitaminB3: isMale ? 16 : 14,
    vitaminB5: 5,
    vitaminB6: over50 ? (isMale ? 1.7 : 1.5) : 1.3,
    vitaminB7: 30,
    vitaminB8: isMale ? 550 : 425,
    vitaminB9: 400,
    vitaminB12: 2.4,
    vitaminC: isMale ? 90 : 75,
    vitaminD: age > 70 ? 800 : 600, // UI
    vitaminE: 15,
    vitaminK: isMale ? 120 : 90,
    calcium: (isMale ? age > 70 : over50) ? 1200 : 1000,
    iron: !isMale && !over50 ? 18 : 8, // mulher em idade fértil perde ferro na menstruação
    magnesium: isMale ? (age > 30 ? 420 : 400) : (age > 30 ? 320 : 310),
    phosphorus: 700,
    potassium: isMale ? 3400 : 2600,
    zinc: isMale ? 11 : 8,
    copper: 0.9,
    manganese: isMale ? 2.3 : 1.8,
    selenium: 55,
  };
}

// Alvos efetivos: padrão -> RDA por sexo/idade -> calculado pelo perfil -> override manual
export function computeDvMap(profile: Profile | null): Record<string, number> {
  const dvMap = { ...DEFAULT_DV_MAP };

  if (profile) {
    Object.assign(dvMap, microTargets(profile.sex, ageFrom(profile.birthDate)));

    const targets = macroTargets(profile);
    dvMap.calories = targets.calories;
    dvMap.protein = targets.protein;
    dvMap.carbs = targets.carbs;
    dvMap.fat = targets.fat;
    dvMap.fiber = targets.fiber;

    for (const [key, value] of Object.entries(profile.overrides ?? {})) {
      if (value > 0 && !(SPLIT_KEYS as readonly string[]).includes(key) && key !== 'bmr') dvMap[key] = value;
    }
  }

  return dvMap;
}
