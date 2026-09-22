import path from 'path';
import dotenv from 'dotenv';
// Resolve pelo próprio arquivo para funcionar tanto da raiz quanto de packages/backend
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { calculateScore, NUTRI_SCORE_CATEGORIES } from '../utils/nutriScore.js';

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('MONGODB_URI not set'); process.exit(1); }
  await mongoose.connect(uri);

  // Projeta fora as imagens em base64: com elas o sort estoura o limite de memória do Mongo
  const favorites = await FavoriteFood
    .find({}, { foodImage: 0, image: 0 })
    .sort({ category: 1, food: 1 })
    .lean();
  const rows: { food: string; category: string; before: number; after: number; diff: string }[] = [];

  for (const fav of favorites) {
    if (fav.category && NUTRI_SCORE_CATEGORIES.has(fav.category)) continue; // skip Nutri-Score items
    const before = fav.nutriScore ?? 0;
    const { nutriScore: after } = calculateScore(fav.nutrients, fav.category, fav.quantity);
    await FavoriteFood.updateOne({ _id: fav._id }, { nutriScore: after, nutriScoreGrade: null });
    const diff = after - before;
    rows.push({ food: fav.food, category: fav.category ?? '—', before, after, diff: (diff >= 0 ? '+' : '') + diff.toFixed(1) });
  }

  // Print TSV for easy reading
  console.log(['Alimento', 'Categoria', 'Antes', 'Depois', 'Δ'].join('\t'));
  for (const r of rows) {
    console.log([r.food, r.category, r.before.toFixed(1), r.after.toFixed(1), r.diff].join('\t'));
  }
  console.log(`\nTotal recalculado: ${rows.length} alimentos`);
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
