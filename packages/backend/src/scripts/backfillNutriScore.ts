import path from 'path';
import dotenv from 'dotenv';
// Resolve pelo próprio arquivo para funcionar tanto da raiz quanto de packages/backend
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { calculateScore } from '../utils/nutriScore.js';

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('[Backfill] Connected to MongoDB');

  // Projeta fora as imagens em base64: com elas o find carrega ~100 MB à toa
  const favorites = await FavoriteFood.find({}, { foodImage: 0, image: 0 }).sort({ category: 1, food: 1 });
  console.log(`[Backfill] Found ${favorites.length} favorites`);

  let updated = 0;
  for (const fav of favorites) {
    const { nutriScore, nutriScoreGrade } = calculateScore(fav.nutrients, fav.category, fav.quantity);
    await FavoriteFood.updateOne(
      { _id: fav._id },
      { nutriScore, nutriScoreGrade: nutriScoreGrade ?? null },
    );
    const label = nutriScoreGrade ? `Nutri-Score ${nutriScoreGrade} (${nutriScore})` : `IND ${nutriScore}`;
    console.log(`  [${fav.category ?? 'sem categoria'}] "${fav.food}" → ${label}`);
    updated++;
  }

  console.log(`[Backfill] Updated ${updated} documents`);
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
