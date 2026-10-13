import mongoose, { Schema, Document } from 'mongoose';
import { Composition, CompositionFields, Timestamps } from './shared.js';

// Categoria do FavoriteFood que espelha cada refeição (ver routes/meals.ts e services/propagate.ts)
export const MEAL_CATEGORY = 'Refeições';

interface IMeal extends Document, Composition, Timestamps {}

const MealSchema = new Schema<IMeal>(CompositionFields, { timestamps: true });

export const Meal = mongoose.model<IMeal>('Meal', MealSchema);
