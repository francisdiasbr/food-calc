import mongoose, { Schema, Document } from 'mongoose';
import { MEAL_PERIODS, MealPeriod } from './DailyMeal.js';
import { Timestamps } from './shared.js';

interface IMealPhoto extends Document, Timestamps {
  date: string;
  image: string;
  period: MealPeriod;
}

// Coleção à parte dos lançamentos: o resumo da semana não carrega imagens
const MealPhotoSchema = new Schema<IMealPhoto>(
  {
    date: { type: String, required: true, index: true },
    image: { type: String, required: true },
    period: { type: String, required: true, enum: MEAL_PERIODS },
  },
  { timestamps: true }
);

export const MealPhoto = mongoose.model<IMealPhoto>('MealPhoto', MealPhotoSchema);
