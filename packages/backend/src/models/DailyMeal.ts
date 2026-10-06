import mongoose, { Schema, Document } from 'mongoose';
import { Nutrient, NutrientSchema } from './shared.js';

export interface IDailyMeal extends Document {
  date: string;
  period: 'manha' | 'almoco' | 'tarde' | 'noite';
  food: string;
  quantity: string;
  source?: string;
  nutrients: Nutrient[];
  createdAt: Date;
  updatedAt: Date;
}

const DailyMealSchema = new Schema<IDailyMeal>(
  {
    date: { type: String, required: true },
    period: { type: String, required: true, enum: ['manha', 'almoco', 'tarde', 'noite'], default: 'manha' },
    food: { type: String, required: true },
    quantity: { type: String, required: true },
    source: { type: String },
    nutrients: [NutrientSchema],
  },
  { timestamps: true }
);

DailyMealSchema.index({ date: 1 });

export const DailyMeal = mongoose.model<IDailyMeal>('DailyMeal', DailyMealSchema);
