import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { usdaSearch, usdaFood } from './usdaFetch.js';
import { GRAMS_BY_FOOD, resolveAmount } from './propagateFavorites.js';

/**
 * Propõe o registro USDA de cada favorito: busca por um termo em inglês, normaliza os
 * macros dos candidatos para 100 g e escolhe o de menor distância aos macros já gravados.
 * Só imprime a proposta — quem aplica é `auditFoods.ts`, com os fdcId já revisados.
 *
 *   npx tsx src/scripts/matchUsda.ts <categoria> [<categoria> ...]
 */

/**
 * Registro fixado à mão, quando a busca por macro escolhe errado — tipicamente porque
 * versões crua e enlatada do mesmo vegetal têm macros quase idênticos, ou porque o termo
 * casa com outro alimento ("japonês" puxou caqui em vez de pepino).
 */
const FDC_OVERRIDES: Record<string, number> = {
  tomate: 170457,            // raw, não enlatado
  'aveia em flocos': 173904, // busca trouxe pão pumpernickel
  'maçã': 171688,            // busca trouxe suco de maçã de papinha
  laranja: 169097,           // variedades comerciais, não a Flórida
  uva: 174683,               // tipo europeu, não muscadine
  kiwi: 168153,              // busca trouxe papinha de kiwi
  pipoca: 167959,            // busca trouxe frango empanado da KFC
  'Castanha do Pará': 170569,// busca trouxe pinhão — e é aqui que mora o selênio
  'amêndoas': 170567,        // busca trouxe arrowhead
  'lentilha normal': 172420, // os macros gravados são de lentilha crua, não cozida
  'Grão de Bico': 173757,    // busca trouxe bulgur
  manga: 169910,
  batata: 170026,            // flesh and skin, raw
  'Pepino japonês': 168409,  // cucumber with peel, raw
  'Repolho Roxo': 169977,    // cabbage, red, raw
  'Rúcula': 169387,          // arugula, raw
  alface: 168431,            // lettuce, red leaf, raw
};

/** Termo de busca por alimento, quando o `foodEN` está vazio ou é ruim para busca */
const QUERY_OVERRIDES: Record<string, string> = {
  blueberry: 'blueberries raw',
  'Melão espanhol': 'honeydew melon raw',
  'manga palmer': 'mango raw',
  abacaxi: 'pineapple raw',
  'cebola branca': 'onion raw',
  berinjela: 'eggplant raw',
  vagem: 'green snap beans raw',
  'Repolho Roxo': 'red cabbage raw',
  'Rúcula': 'arugula raw',
  alface: 'lettuce green leaf raw',
  beterraba: 'beets raw',
  'lentilha vermelha': 'lentils raw',
  'Grão de Bico': 'chickpeas cooked',
  'Feijão vermelho cozido': 'kidney beans cooked boiled',
  'Feijão branco cozido': 'white beans cooked boiled',
  'lentilha normal': 'lentils cooked boiled',
  'feijão preto cozido': 'black beans cooked boiled',
  'Linhaça Marrom': 'flaxseed',
  'psyllium husk': 'psyllium',
  'amêndoas': 'almonds raw',
  'Castanha do Pará': 'brazil nuts dried',
  'Trigo para kibe': 'bulgur dry',
  'arroz cru': 'rice white long grain raw',
  'arroz cozido': 'rice white long grain cooked',
  pipoca: 'popcorn air popped',
  chia: 'chia seeds dried',
  'aveia em flocos': 'oats rolled',
  milho: 'corn sweet yellow raw',
  'alface americana (iceberg lettuce)': 'lettuce iceberg raw',
  'oak leaf lettuce': 'lettuce green leaf raw',
  tangerine: 'tangerines raw',
  'Alho cru': 'garlic raw',
  'Ervilha verde congelada': 'peas green frozen',
  'Alcatra crua': 'beef top sirloin raw',
  'Filé de Tilápia Cru': 'tilapia raw',
  'suco de laranja': 'orange juice raw',
  'maçã verde': 'apple raw with skin',
  'Massa de lasanha': 'pasta dry enriched',
  'Massa Garofalo': 'pasta dry enriched',
  'Massa de Arroz Urbano Zero Glúten': 'rice pasta dry',
  'pão de forma': 'bread white commercially prepared',
  'pão de queijo': 'cheese bread',
  'Pão de queijo': 'cheese bread',
};

function macroDistance(a: Record<string, number>, b: Record<string, number>): number {
  const keys: [string, number][] = [['calories', 400], ['protein', 25], ['fat', 30], ['carbs', 60]];
  let d = 0;
  for (const [k, scale] of keys) {
    if (a[k] === undefined || b[k] === undefined) continue;
    d += Math.abs(a[k] - b[k]) / scale;
  }
  return d;
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!);
  const cats = process.argv.slice(2);
  const docs = await FavoriteFood
    .find({ category: { $in: cats } }, { foodImage: 0, image: 0 })
    .lean() as unknown as { food: string; foodEN?: string; foodKey: string; quantityKey: string; quantity: string; category: string; nutrients: { key: string; value: number }[] }[];

  for (const d of docs) {
    const grams = resolveAmount(d.food, d.quantity);
    const val = (k: string) => d.nutrients.find(n => n.key === k)?.value;
    if (!grams) { console.log(`?? ${d.food} — quantidade não parseável (${d.quantity})`); continue; }

    const f = 100 / grams;
    const mine: Record<string, number> = {};
    for (const k of ['calories', 'protein', 'fat', 'carbs']) {
      const v = val(k); if (v !== undefined) mine[k] = v * f;
    }

    const pinned = FDC_OVERRIDES[d.food];
    let best: { id: number; desc: string; dist: number; n: Record<string, number> } | null = null;
    if (pinned) {
      const food = await usdaFood(pinned, 100);
      best = { id: pinned, desc: food.description, dist: macroDistance(mine, food.nutrients), n: food.nutrients };
      console.log(
        `📌 ${best.dist.toFixed(2)}  ${String(best.id).padEnd(8)} ${d.food.padEnd(32)}` +
        ` meu[${mine.calories?.toFixed(0)}/${mine.protein?.toFixed(1)}/${mine.fat?.toFixed(1)}/${mine.carbs?.toFixed(1)}]` +
        ` usda[${best.n.calories}/${best.n.protein}/${best.n.fat}/${best.n.carbs}]  ${best.desc.slice(0, 58)}`);
      continue;
    }
    const query = QUERY_OVERRIDES[d.food] ?? d.foodEN ?? d.food;
    try {
      for (const cand of (await usdaSearch(query, 6))) {
        const food = await usdaFood(cand.fdcId, 100);
        if (food.nutrients.calories === undefined) continue;
        const dist = macroDistance(mine, food.nutrients);
        if (!best || dist < best.dist) best = { id: cand.fdcId, desc: food.description, dist, n: food.nutrients };
      }
    } catch (e) { console.log(`!! ${d.food} — ${(e as Error).message}`); continue; }

    if (!best) { console.log(`?? ${d.food} — nenhum candidato para "${query}"`); continue; }
    const flag = best.dist < 0.15 ? '✓✓' : best.dist < 0.4 ? '✓ ' : best.dist < 0.9 ? '~ ' : '✗ ';
    console.log(
      `${flag} ${best.dist.toFixed(2)}  ${String(best.id).padEnd(8)} ${d.food.padEnd(32)}` +
      ` meu[${mine.calories?.toFixed(0)}/${mine.protein?.toFixed(1)}/${mine.fat?.toFixed(1)}/${mine.carbs?.toFixed(1)}]` +
      ` usda[${best.n.calories}/${best.n.protein}/${best.n.fat}/${best.n.carbs}]  ${best.desc.slice(0, 58)}`
    );
  }
  await mongoose.disconnect();
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
