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

// Mifflin-St Jeor: taxa metabólica basal
export function basalMetabolicRate(profile: Profile): number {
  const { sex, weightKg, heightCm } = profile;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageFrom(profile.birthDate);
  return sex === 'M' ? base + 5 : base - 161;
}

// Gasto energético total, já ajustado pelo objetivo
export function calorieTarget(profile: Profile): number {
  const tdee = basalMetabolicRate(profile) * ACTIVITY_FACTORS[profile.activityLevel];
  return Math.round(tdee * GOAL_FACTORS[profile.goal]);
}

export function macroTargets(profile: Profile) {
  const calories = calorieTarget(profile);
  const { protein, carbs, fat } = profile.macroSplit;
  return {
    calories,
    protein: Math.round((calories * (protein / 100)) / 4),
    carbs: Math.round((calories * (carbs / 100)) / 4),
    fat: Math.round((calories * (fat / 100)) / 9),
    fiber: Math.round((calories / 1000) * 14), // 14g por 1000 kcal
  };
}

// Alvos efetivos: padrão -> calculado pelo perfil -> override manual
export function computeDvMap(profile: Profile | null): Record<string, number> {
  const dvMap = { ...DEFAULT_DV_MAP };

  if (profile) {
    const targets = macroTargets(profile);
    dvMap.calories = targets.calories;
    dvMap.protein = targets.protein;
    dvMap.carbs = targets.carbs;
    dvMap.fat = targets.fat;
    dvMap.fiber = targets.fiber;
    for (const [key, value] of Object.entries(profile.overrides ?? {})) {
      if (value > 0) dvMap[key] = value;
    }
  }

  return dvMap;
}
