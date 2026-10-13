import { WITHOUT_IMAGES, connectDb, disconnectDb, run } from './lib.js';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { calculateScore } from '../utils/nutriScore.js';

async function main() {
  await connectDb();
  console.log('[Backfill] Connected to MongoDB');

  const favorites = await FavoriteFood.find({}, WITHOUT_IMAGES).sort({ category: 1, food: 1 });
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
  await disconnectDb();
}

run(main);
