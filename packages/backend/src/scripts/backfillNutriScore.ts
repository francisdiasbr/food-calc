import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { calculateNutriScore } from '../utils/nutriScore.js';

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('[Backfill] Connected to MongoDB');

  const favorites = await FavoriteFood.find();
  console.log(`[Backfill] Found ${favorites.length} favorites`);

  let updated = 0;
  for (const fav of favorites) {
    const score = calculateNutriScore(fav.nutrients);
    await FavoriteFood.updateOne({ _id: fav._id }, { nutriScore: score });
    console.log(`  "${fav.food}" (${fav.quantity}) → IND: ${score}`);
    updated++;
  }

  console.log(`[Backfill] Updated ${updated} documents`);
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
