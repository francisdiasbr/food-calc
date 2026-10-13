import mongoose, { Schema, Document } from 'mongoose';
import { FoodRecord, FoodRecordFields, Timestamps } from './shared.js';

interface INutritionCache extends Document, FoodRecord, Timestamps {}

const NutritionCacheSchema = new Schema<INutritionCache>(FoodRecordFields, { timestamps: true });

NutritionCacheSchema.index({ foodKey: 1, quantityKey: 1 }, { unique: true });

export const NutritionCache = mongoose.model<INutritionCache>('NutritionCache', NutritionCacheSchema);
