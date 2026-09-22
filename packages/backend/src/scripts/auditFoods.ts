import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { calculateScore } from '../utils/nutriScore.js';
import { usdaFood } from './usdaFetch.js';
import { applyUsda, type ApplyMode } from './usdaApply.js';

/**
 * Auditoria dos alimentos in natura contra o USDA FoodData Central.
 *
 * Os fdcId vêm de `matchUsda.ts`, que busca candidatos e escolhe o de menor distância
 * de macros — os que a busca errou estão fixados lá e foram conferidos um a um.
 * Modos e regras de preservação: ver `usdaApply.ts`.
 *
 * Dry-run por padrão:  npx tsx src/scripts/auditFoods.ts [--apply]
 */

interface Item { food: string; fdcId: number; grams: number; mode?: ApplyMode }

const ITEMS: Item[] = [
  // --- Crucíferas / Legumes / Tubérculos ---
  { food: 'tomate',               fdcId: 170457, grams: 100 },
  { food: 'Brócolis',             fdcId: 170379, grams: 100 },
  { food: 'repolho',              fdcId: 169975, grams: 100 },
  { food: 'batata',               fdcId: 170026, grams: 100 },
  { food: 'espinafre',            fdcId: 168462, grams: 100 },
  { food: 'cebola roxa',          fdcId: 170000, grams: 100 },
  { food: 'cebola branca',        fdcId: 170000, grams: 100 },
  { food: 'cenoura',              fdcId: 170393, grams: 100 },
  { food: 'abobrinha (zucchini)', fdcId: 169291, grams: 100 },
  { food: 'couve',                fdcId: 168421, grams: 100 },
  { food: 'Pepino japonês',       fdcId: 168409, grams: 100 },
  { food: 'Pimentão verde',       fdcId: 170427, grams: 100 },
  { food: 'Repolho Roxo',         fdcId: 169977, grams: 100 },
  { food: 'Rúcula',               fdcId: 169387, grams: 20  }, // "1 xícara"
  { food: 'Chuchu',               fdcId: 170402, grams: 100 },
  { food: 'beterraba',            fdcId: 169145, grams: 100 },
  { food: 'alface',               fdcId: 168431, grams: 50  },
  { food: 'berinjela',            fdcId: 169228, grams: 100 },
  { food: 'vagem',                fdcId: 169961, grams: 100 },

  // --- Cereais ---
  { food: 'arroz cru',        fdcId: 168877, grams: 100 },
  { food: 'arroz cozido',     fdcId: 169708, grams: 100 },
  { food: 'aveia em flocos',  fdcId: 173904, grams: 40  },
  { food: 'pipoca',           fdcId: 167959, grams: 100 },
  { food: 'Trigo para kibe',  fdcId: 170688, grams: 50  },

  // --- Leguminosas / Grãos / Oleaginosas ---
  { food: 'feijão preto cozido',    fdcId: 175237, grams: 100 },
  { food: 'Feijão vermelho cozido', fdcId: 175242, grams: 100 },
  { food: 'Feijão branco cozido',   fdcId: 175249, grams: 100 },
  { food: 'lentilha vermelha',      fdcId: 172420, grams: 100 },
  { food: 'lentilha normal',        fdcId: 172420, grams: 60  },
  { food: 'Grão de Bico',           fdcId: 173757, grams: 220 },
  { food: 'Linhaça Marrom',         fdcId: 169414, grams: 15  },
  { food: 'Castanha do Pará',       fdcId: 170569, grams: 100 },
  { food: 'amêndoas',               fdcId: 170567, grams: 100 },

  // --- Frutas ---
  { food: 'banana',          fdcId: 173944, grams: 100 },
  { food: 'manga',           fdcId: 169910, grams: 337 }, // "1" = uma manga inteira
  { food: 'manga palmer',    fdcId: 169910, grams: 100 },
  { food: 'mamão',           fdcId: 169926, grams: 100 },
  { food: 'goiaba',          fdcId: 173044, grams: 100 },
  { food: 'maracujá',        fdcId: 169108, grams: 100 },
  { food: 'abacaxi',         fdcId: 169124, grams: 100 },
  { food: 'limão',           fdcId: 167746, grams: 100 },
  { food: 'laranja',         fdcId: 169097, grams: 100 },
  { food: 'avocado',         fdcId: 171705, grams: 100 },
  { food: 'kiwi',            fdcId: 168153, grams: 100 },
  { food: 'morango',         fdcId: 167762, grams: 100 },
  { food: 'uva',             fdcId: 174683, grams: 100 },
  { food: 'blueberry',       fdcId: 171711, grams: 100 },
  { food: 'melancia',        fdcId: 167765, grams: 100 },
  { food: 'Melão espanhol',  fdcId: 169092, grams: 100 }, // os macros gravados são de cantaloupe
  { food: 'pêssego',         fdcId: 169928, grams: 100 },
  { food: 'ameixa',          fdcId: 169949, grams: 100 },
  { food: 'maçã',            fdcId: 171688, grams: 100 },
  { food: 'maçã verde',      fdcId: 168202, grams: 166 },
  { food: 'pera',            fdcId: 169118, grams: 100 },
];

const APPLY = process.argv.includes('--apply');

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!);
  console.log(APPLY ? '>>> GRAVANDO\n' : '>>> DRY-RUN (use --apply para gravar)\n');

  let ok = 0;
  for (const item of ITEMS) {
    const fav = await FavoriteFood.findOne({ food: item.food }, { foodImage: 0, image: 0 });
    if (!fav) { console.log(`⚠️  não encontrado: ${item.food}`); continue; }

    const usda = await usdaFood(item.fdcId, item.grams);
    const { added, changed } = applyUsda(fav.nutrients, usda, item.mode ?? 'fill');

    const before = fav.nutriScore ?? 0;
    const { nutriScore } = calculateScore(fav.nutrients, fav.category, fav.quantity);
    fav.nutriScore = nutriScore;
    if (APPLY) await fav.save({ validateBeforeSave: false });

    const delta = nutriScore - before;
    console.log(
      `${item.food.padEnd(24)} ${String(fav.nutrients.length).padStart(2)} nutr.  ` +
      `IND ${before.toFixed(0).padStart(4)} → ${nutriScore.toFixed(0).padStart(4)} ` +
      `(${delta >= 0 ? '+' : ''}${delta.toFixed(0)})  +${added.length} ~${changed.length}   ${usda.description.slice(0, 44)}`
    );
    ok++;
  }
  console.log(`\n${ok} de ${ITEMS.length} alimentos processados.`);
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
