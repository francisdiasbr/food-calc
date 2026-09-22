import path from 'path';
import dotenv from 'dotenv';
// Resolve pelo próprio arquivo para funcionar tanto da raiz quanto de packages/backend
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { NUTRIENT_DEFS } from '../services/edamamApi.js';
import { calculateScore } from '../utils/nutriScore.js';

/**
 * Correção pontual da categoria "Proteínas" contra o USDA FoodData Central.
 *
 * Cada entrada traz os valores JÁ na quantidade salva do favorito (não por 100g).
 * Os nutrientes listados são mesclados sobre os existentes; os demais são preservados.
 * Biotina (B7) não existe no USDA — os valores vêm da tabela alemã BLS
 * (ovo inteiro 20 mcg/100g, concentrada quase toda na gema).
 */

type Patch = {
  /** Fonte USDA usada, para rastreabilidade */
  source: string;
  food?: string;
  foodEN?: string;
  nutrients: Record<string, number>;
};

const PATCHES: Record<string, Patch> = {
  // USDA 05064 — Chicken, breast, meat only, cooked, roasted (×1.00 para 100g)
  'peito de frango assado': {
    source: 'USDA 05064 × 100g',
    food: 'peito de frango assado',
    nutrients: {
      water: 65.3,
      monoFat: 1.01,
      polyFat: 0.77,
      vitaminA: 6,
      vitaminB1: 0.07,
      vitaminB2: 0.114,
      vitaminB3: 13.7,
      vitaminB5: 1.29,
      vitaminB6: 0.6,
      vitaminB8: 85.4,
      vitaminB9: 4,
      folateFood: 4,
      vitaminB12: 0.34,
      vitaminE: 0.27,
      vitaminK: 0.3,
      magnesium: 29,
      phosphorus: 228,
      zinc: 1,
      copper: 0.043,
      manganese: 0.019,
      selenium: 27.6,
    },
  },

  // USDA 01123 — Egg, whole, raw, fresh (×0.50 para 50g)
  egg: {
    source: 'USDA 01123 × 50g',
    nutrients: {
      calories: 71.5,
      water: 38.08,
      protein: 6.28,
      carbs: 0.36,
      netCarbs: 0.36,
      fiber: 0,
      sugar: 0.19,
      fat: 4.76,
      saturatedFat: 1.57,
      transFat: 0.02,
      monoFat: 1.83,
      polyFat: 0.96,
      cholesterol: 186,
      sodium: 71,
      vitaminA: 80,
      vitaminB1: 0.02,
      vitaminB2: 0.229,
      vitaminB3: 0.04,
      vitaminB5: 0.767,
      vitaminB6: 0.085,
      vitaminB7: 10,
      vitaminB8: 146.9,
      vitaminB9: 23.5,
      folateFood: 23.5,
      vitaminB12: 0.445,
      vitaminD: 41,
      vitaminE: 0.53,
      vitaminK: 0.15,
      calcium: 28,
      iron: 0.88,
      magnesium: 6,
      phosphorus: 99,
      potassium: 69,
      zinc: 0.65,
      copper: 0.036,
      manganese: 0.014,
      selenium: 15.35,
    },
  },

  // USDA 01124 — Egg, white, raw, fresh (×0.30 para 30g)
  'egg white': {
    source: 'USDA 01124 × 30g',
    food: 'clara de ovo',
    foodEN: 'egg white',
    nutrients: {
      vitaminB5: 0.057,
      vitaminB8: 0.33,
      copper: 0.007,
      manganese: 0.003,
      selenium: 6,
    },
  },

  // USDA 01125 — Egg, yolk, raw, fresh (×0.20 para 20g)
  'egg yolk': {
    source: 'USDA 01125 × 20g',
    foodEN: 'egg yolk',
    nutrients: {
      vitaminB5: 0.598,
      vitaminB7: 11,
      vitaminB8: 136.4,
      copper: 0.015,
      manganese: 0.011,
      selenium: 11.2,
    },
  },

  // USDA 05062 — Chicken, breast, meat only, raw (×1.00 para 100g)
  'chicken breast': {
    source: 'USDA 05062 × 100g',
    nutrients: {
      vitaminB5: 0.977,
      vitaminB8: 70.4,
      copper: 0.038,
      manganese: 0.014,
      selenium: 22.8,
    },
  },

  // USDA 15236 — Fish, salmon, Atlantic, farmed, raw (×1.25 para 125g)
  // omega3 = ALA + EPA + DPA + DHA
  salmon: {
    source: 'USDA 15236 × 125g',
    nutrients: {
      omega3: 3.24,
      vitaminB5: 1.93,
      vitaminB8: 97.6,
      copper: 0.056,
      manganese: 0.014,
      selenium: 30,
    },
  },
};

const DEF_BY_KEY = new Map(NUTRIENT_DEFS.map(d => [d.key, d]));

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('MONGODB_URI not set'); process.exit(1); }
  await mongoose.connect(uri);

  for (const [foodKey, patch] of Object.entries(PATCHES)) {
    const fav = await FavoriteFood.findOne({ foodKey, category: 'Proteínas' });
    if (!fav) { console.log(`⚠️  não encontrado: ${foodKey}`); continue; }

    const byKey = new Map(fav.nutrients.map(n => [n.key, n]));
    const added: string[] = [];
    const changed: string[] = [];

    for (const [key, value] of Object.entries(patch.nutrients)) {
      const def = DEF_BY_KEY.get(key);
      if (!def) { console.log(`⚠️  ${foodKey}: chave desconhecida "${key}"`); continue; }

      const percent = def.dv > 0 ? Math.round((value / def.dv) * 100) : 0;
      const existing = byKey.get(key);

      if (existing) {
        if (existing.value !== value) changed.push(`${key} ${existing.value} → ${value}`);
        existing.value = value;
        existing.label = def.label;
        existing.unit = def.unit;
        existing.dv = def.dv;
        existing.percent = percent;
      } else {
        added.push(`${key} ${value}${def.unit}`);
        fav.nutrients.push({ key, label: def.label, value, unit: def.unit, dv: def.dv, percent });
      }
    }

    const before = fav.nutriScore ?? 0;
    const { nutriScore } = calculateScore(fav.nutrients, fav.category, fav.quantity);
    fav.nutriScore = nutriScore;
    if (patch.food) fav.food = patch.food;
    if (patch.foodEN) fav.foodEN = patch.foodEN;
    // quantityKey legado pode estar vazio em docs antigos; não revalidar o schema
    await fav.save({ validateBeforeSave: false });

    console.log(`\n### ${fav.food} (${fav.quantity}) — ${patch.source}`);
    console.log(`   IND ${before.toFixed(1)} → ${nutriScore.toFixed(1)}  |  ${fav.nutrients.length} nutrientes`);
    if (added.length) console.log(`   + adicionados (${added.length}): ${added.join(', ')}`);
    if (changed.length) console.log(`   ~ corrigidos (${changed.length}): ${changed.join(', ')}`);
  }

  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
