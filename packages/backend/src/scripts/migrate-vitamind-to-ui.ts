/**
 * Migração: converte vitaminD de mcg para UI (×40) em todos os documentos do MongoDB.
 * Coleções afetadas: FavoriteFood, NutritionCache, Meal, Recipe, DailyMeal.
 *
 * Executar uma única vez:
 *   npx tsx src/scripts/migrate-vitamind-to-ui.ts
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/food-calc';

const OLD_DV = 20;
const NEW_DV = 800;
const FACTOR = 40;

function migrateNutrients(nutrients: any[]): { changed: boolean; nutrients: any[] } {
  let changed = false;
  const updated = nutrients.map(n => {
    if (n.key !== 'vitaminD') return n;
    // Já migrado
    if (n.unit === 'UI') return n;
    changed = true;
    const newValue = Math.round(n.value * FACTOR * 10) / 10;
    const newPercent = NEW_DV > 0 ? Math.round((newValue / NEW_DV) * 100) : 0;
    return { ...n, value: newValue, unit: 'UI', dv: NEW_DV, percent: newPercent };
  });
  return { changed, nutrients: updated };
}

async function migrateCollection(
  collectionName: string,
  nutrientPaths: string[][]
) {
  const db = mongoose.connection.db!;
  const collection = db.collection(collectionName);
  const docs = await collection.find({}).toArray();
  let updatedCount = 0;

  for (const doc of docs) {
    let docChanged = false;
    const update: Record<string, any> = {};

    for (const path of nutrientPaths) {
      const getValue = (obj: any, parts: string[]): any => {
        return parts.reduce((curr, p) => curr?.[p], obj);
      };

      const target = getValue(doc, path);
      if (!Array.isArray(target)) continue;

      const { changed, nutrients } = migrateNutrients(target);
      if (changed) {
        update[path.join('.')] = nutrients;
        docChanged = true;
      }
    }

    if (docChanged) {
      await collection.updateOne({ _id: doc._id }, { $set: update });
      updatedCount++;
    }
  }

  console.log(`[${collectionName}] ${updatedCount}/${docs.length} documentos atualizados`);
}

async function migrateNestedArray(
  collectionName: string,
  arrayField: string,
  nutrientField: string
) {
  const db = mongoose.connection.db!;
  const collection = db.collection(collectionName);
  const docs = await collection.find({}).toArray();
  let updatedCount = 0;

  for (const doc of docs) {
    const items: any[] = doc[arrayField] || [];
    let docChanged = false;
    const updatedItems = items.map((item: any) => {
      const nutrients: any[] = item[nutrientField] || [];
      const { changed, nutrients: updated } = migrateNutrients(nutrients);
      if (changed) docChanged = true;
      return { ...item, [nutrientField]: updated };
    });

    if (docChanged) {
      await collection.updateOne({ _id: doc._id }, { $set: { [arrayField]: updatedItems } });
      updatedCount++;
    }
  }

  console.log(`[${collectionName}:${arrayField}] ${updatedCount}/${docs.length} documentos atualizados`);
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log('Conectado ao MongoDB\n');

  // FavoriteFood: nutrients[]
  await migrateCollection('favoritefoods', [['nutrients']]);

  // NutritionCache: nutrients[]
  await migrateCollection('nutritioncaches', [['nutrients']]);

  // Meal: totalNutrients[] + ingredients[].nutrients[]
  await migrateCollection('meals', [['totalNutrients']]);
  await migrateNestedArray('meals', 'ingredients', 'nutrients');

  // Recipe: totalNutrients[] + ingredients[].nutrients[]
  await migrateCollection('recipes', [['totalNutrients']]);
  await migrateNestedArray('recipes', 'ingredients', 'nutrients');

  // DailyMeal: nutrients[] (nível raiz da entrada)
  await migrateCollection('dailymeals', [['nutrients']]);

  console.log('\nMigração concluída.');
  await mongoose.disconnect();
}

main().catch(err => {
  console.error('Erro na migração:', err);
  process.exit(1);
});
