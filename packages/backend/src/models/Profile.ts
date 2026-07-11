import mongoose, { Schema, Document } from 'mongoose';

export type Sex = 'M' | 'F';
export type ActivityLevel = 'sedentario' | 'leve' | 'moderado' | 'intenso' | 'muito_intenso';
export type Goal = 'perder' | 'manter' | 'ganhar';

export interface IProfile extends Document {
  key: string; // singleton: sempre 'default' (o app não tem noção de usuário)
  sex: Sex;
  birthDate: string; // YYYY-MM-DD
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  macroSplit: { protein: number; carbs: number; fat: number }; // % das calorias
  overrides: Record<string, number>; // key do nutriente -> VD manual
  createdAt: Date;
  updatedAt: Date;
}

const ProfileSchema = new Schema<IProfile>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    sex: { type: String, enum: ['M', 'F'], required: true },
    birthDate: { type: String, required: true },
    heightCm: { type: Number, required: true },
    weightKg: { type: Number, required: true },
    activityLevel: {
      type: String,
      enum: ['sedentario', 'leve', 'moderado', 'intenso', 'muito_intenso'],
      required: true,
    },
    goal: { type: String, enum: ['perder', 'manter', 'ganhar'], required: true },
    macroSplit: {
      protein: { type: Number, required: true },
      carbs: { type: Number, required: true },
      fat: { type: Number, required: true },
    },
    overrides: { type: Map, of: Number, default: {} },
  },
  { timestamps: true }
);

export const Profile = mongoose.model<IProfile>('Profile', ProfileSchema);
