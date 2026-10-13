import mongoose, { Schema, Document } from 'mongoose';
import { Timestamps } from './shared.js';

export const ACTIVITY_LEVELS = ['sedentario', 'leve', 'moderado', 'intenso', 'muito_intenso'] as const;
export const GOALS = ['perder', 'manter', 'ganhar'] as const;
export const SEXES = ['M', 'F'] as const;

export type ActivityLevel = typeof ACTIVITY_LEVELS[number];
export type Goal = typeof GOALS[number];
export type Sex = typeof SEXES[number];

interface MacroSplit {
  carbs: number;
  fat: number;
  protein: number;
}

interface IProfile extends Document, Timestamps {
  activityLevel: ActivityLevel;
  birthDate: string; // YYYY-MM-DD
  goal: Goal;
  heightCm: number;
  key: string; // singleton: sempre 'default' (o app não tem noção de usuário)
  macroSplit: MacroSplit; // % das calorias
  overrides: Record<string, number>; // key do nutriente -> VD manual
  sex: Sex;
  weightKg: number;
}

const ProfileSchema = new Schema<IProfile>(
  {
    activityLevel: { type: String, enum: ACTIVITY_LEVELS, required: true },
    birthDate: { type: String, required: true },
    goal: { type: String, enum: GOALS, required: true },
    heightCm: { type: Number, required: true },
    key: { type: String, required: true, unique: true, default: 'default' },
    macroSplit: {
      carbs: { type: Number, required: true },
      fat: { type: Number, required: true },
      protein: { type: Number, required: true },
    },
    overrides: { type: Map, of: Number, default: {} },
    sex: { type: String, enum: SEXES, required: true },
    weightKg: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Profile = mongoose.model<IProfile>('Profile', ProfileSchema);
