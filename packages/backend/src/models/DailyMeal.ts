import mongoose, { Schema, Document } from 'mongoose';
import { Nutrient, NutrientSchema, Timestamps } from './shared.js';

export const MEAL_PERIODS = ['manha', 'almoco', 'tarde', 'noite'] as const;

export type MealPeriod = typeof MEAL_PERIODS[number];

interface IDailyMeal extends Document, Timestamps {
  date: string;
  food: string;
  nutrients: Nutrient[];
  period: MealPeriod;
  quantity: string;
  source?: string;
}

const DailyMealSchema = new Schema<IDailyMeal>(
  {
    date: { type: String, required: true },
    food: { type: String, required: true },
    nutrients: [NutrientSchema],
    period: { type: String, required: true, enum: MEAL_PERIODS, default: 'manha' },
    quantity: { type: String, required: true },
    source: { type: String },
  },
  { timestamps: true }
);

DailyMealSchema.index({ date: 1 });

export const DailyMeal = mongoose.model<IDailyMeal>('DailyMeal', DailyMealSchema);
