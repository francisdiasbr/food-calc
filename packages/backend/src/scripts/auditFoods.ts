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

interface Item {
  food: string;
  /** só quando o mesmo nome tem mais de uma porção cadastrada (chia, pão de forma) */
  quantityKey?: string;
  fdcId: number;
  grams: number;
  mode?: ApplyMode;
}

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

  // --- Sementes com mais de uma porção cadastrada ---
  { food: 'chia', quantityKey: '',    fdcId: 170554, grams: 100 },
  { food: 'chia', quantityKey: '20g', fdcId: 170554, grams: 20  },
  { food: 'chia', quantityKey: '15g', fdcId: 170554, grams: 15  },

  // --- Massas (todas secas; o análogo genérico é o mesmo) ---
  { food: 'Massa spaghetti rummo',             fdcId: 169736, grams: 80  },
  { food: 'Massa fusilli rummo',               fdcId: 169736, grams: 80  },
  { food: 'Massa farfalle de cecco',           fdcId: 169736, grams: 80  },
  { food: 'Massa de lasanha',                  fdcId: 169736, grams: 80  },
  { food: 'Massa tagliatelle / lasagnette',    fdcId: 169736, grams: 100 },
  { food: 'Massa Garofalo',                    fdcId: 169736, grams: 85  },
  { food: 'Massa de Arroz Urbano Zero Glúten', fdcId: 169742, grams: 80  }, // macarrão de arroz
  { food: 'Miojo Turma da Mônica Tomate Suave', fdcId: 171177, grams: 85, mode: 'micros' },

  // --- Pães ---
  { food: 'pão de sal (cacetinho)',   fdcId: 172795, grams: 50  },
  { food: 'Pão de Hambúrguer',        fdcId: 172796, grams: 50  },
  { food: 'Pão de Hot Dog Bauducco',  fdcId: 172796, grams: 50  },
  { food: 'pão de queijo',            fdcId: 167944, grams: 100 },
  { food: 'Pão de queijo',            fdcId: 167944, grams: 50  },
  { food: 'pão de forma', quantityKey: '50_gram_(2_fatias)', fdcId: 174924, grams: 50 },
  { food: 'pão de forma', quantityKey: '25g_(1_fatia)',      fdcId: 174924, grams: 25 },

  // --- Condimentos ---
  { food: 'gengibre',                    fdcId: 169231, grams: 20  },
  { food: 'manjericão',                  fdcId: 172232, grams: 100 },
  { food: 'Ketchup',                     fdcId: 168556, grams: 12,  mode: 'micros' },
  { food: 'Mostarda Heinz',              fdcId: 172234, grams: 12,  mode: 'micros' },
  { food: 'Filippo Berio Classic Pesto', fdcId: 171185, grams: 100, mode: 'micros' },
  { food: 'Shoyu light',                 fdcId: 174277, grams: 15,  mode: 'micros' },

  // --- Não categorizado ---
  { food: 'milho',                              fdcId: 169998, grams: 100 },
  { food: 'alface americana (iceberg lettuce)', fdcId: 169248, grams: 100 },
  { food: 'oak leaf lettuce',                   fdcId: 168431, grams: 100 },
  { food: 'tangerine',                          fdcId: 169105, grams: 100 },
  { food: 'suco de laranja',                    fdcId: 169098, grams: 100 },
  { food: 'Alho cru',                           fdcId: 169230, grams: 100 },
  { food: 'Ervilha verde congelada',            fdcId: 170016, grams: 100 },
  { food: 'Filé de Tilápia Cru',                fdcId: 175176, grams: 100 },
  { food: 'Alcatra crua',                       fdcId: 174763, grams: 100 },
  { food: 'queijo mussarela',                   fdcId: 170845, grams: 20,  mode: 'micros' },
  { food: 'Champignon em conserva',             fdcId: 169254, grams: 50,  mode: 'micros' },
  { food: 'Batata palha',                       fdcId: 168854, grams: 25,  mode: 'micros' },
  { food: 'Açúcar mascavo',                     fdcId: 168833, grams: 15,  mode: 'micros' },
  { food: 'Fermento em pó químico',             fdcId: 172804, grams: 4.5, mode: 'micros' },

  // --- Farinhas / Gorduras (o rótulo manda nos macros, análogo só traz micros) ---
  { food: 'farinha de trigo sêmola',       fdcId: 168894,  grams: 100 },
  { food: 'farinha de amêndoas',           fdcId: 2261420, grams: 100 },
  { food: 'Farinha de arroz',              fdcId: 790214,  grams: 100 },
  { food: 'Farinha de rosca',              fdcId: 174928,  grams: 30,  mode: 'micros' },
  { food: 'amido de milho',                fdcId: 169698,  grams: 20,  mode: 'micros' },
  { food: 'Tapioca',                       fdcId: 169717,  grams: 100, mode: 'micros' },
  { food: 'açúcar',                        fdcId: 169655,  grams: 100 },
  { food: 'farinha de Linhaça Dourada',    fdcId: 169414,  grams: 15,  mode: 'micros' },
  { food: 'óleo de soja',                  fdcId: 171411,  grams: 15,  mode: 'micros' },
  { food: 'óleo',                          fdcId: 171411,  grams: 111, mode: 'micros' },
  { food: 'azeite de oliva',               fdcId: 171413,  grams: 13,  mode: 'micros' },
  { food: 'manteiga',                      fdcId: 173430,  grams: 10,  mode: 'micros' },
  { food: 'Pasta de amendoim',             fdcId: 172458,  grams: 15,  mode: 'micros' },
  { food: 'Pasta de gergelim tahine',      fdcId: 168604,  grams: 20,  mode: 'micros' },

  // --- Industrializado ---
  { food: 'salsicha',            fdcId: 172964,  grams: 50,  mode: 'micros' },
  { food: 'Granola',             fdcId: 171646,  grams: 40,  mode: 'micros' },
  { food: 'Cream Cheese',        fdcId: 173418,  grams: 30,  mode: 'micros' },
  { food: 'Cheddar Processado',  fdcId: 171254,  grams: 30,  mode: 'micros' },
  { food: 'creme de Ricota',     fdcId: 170851,  grams: 30,  mode: 'micros' },
  { food: 'Creme de leite',      fdcId: 170858,  grams: 100, mode: 'micros' },
  { food: "Maionese Hellmann's", fdcId: 2758986, grams: 12,  mode: 'micros' },
  { food: 'Maionese oderich',    fdcId: 2758986, grams: 12,  mode: 'micros' },
  { food: 'Atum Sólido Natural', fdcId: 175158,  grams: 120, mode: 'micros' },
  { food: 'Atum Ralado Natural', fdcId: 173709,  grams: 120, mode: 'micros' },
  { food: 'Extrato de tomate',   fdcId: 170459,  grams: 30,  mode: 'micros' },
  { food: 'Molho De Tomate',     fdcId: 170054,  grams: 100, mode: 'micros' },
  { food: 'Passata di Pomodoro', fdcId: 170054,  grams: 100, mode: 'micros' },
  { food: 'PEPINO em conserva',  fdcId: 324653,  grams: 50,  mode: 'micros' },
  { food: 'Bacon',               fdcId: 168322,  grams: 100, mode: 'micros' },
  { food: 'Peito de peru',       fdcId: 172941,  grams: 40,  mode: 'micros' },
  { food: 'Whey protein',        fdcId: 173180,  grams: 30,  mode: 'micros' },
  { food: 'Salame Tipo Italiano Fatiado', fdcId: 174603, grams: 40, mode: 'micros' },
  { food: 'Doritos Queijo Nacho', fdcId: 167559, grams: 25,  mode: 'micros' },
  { food: 'Bebida de aveia',     fdcId: 174832,  grams: 200, mode: 'micros' },
  { food: 'Texas Burguer',       fdcId: 173317,  grams: 56,  mode: 'micros' },

  // --- Doces ---
  { food: 'Chocolate Meio Amargo 40%', quantityKey: '25g', fdcId: 169592, grams: 25, mode: 'micros' },
  { food: 'Chocolate Meio Amargo 40%', quantityKey: '80g', fdcId: 169592, grams: 80, mode: 'micros' },
  { food: 'Cacau em Pó 100% Dois Frades',    fdcId: 169593, grams: 20, mode: 'micros' },
  { food: 'chocolate em Pó 50% Dois Frades', fdcId: 171886, grams: 20, mode: 'micros' },
  { food: 'CHOColate AO LEITE 25g',          fdcId: 167587, grams: 25, mode: 'micros' },
  { food: 'Leite Condensado',                fdcId: 171275, grams: 20, mode: 'micros' },
  { food: 'Doce de leite',                   fdcId: 171275, grams: 20, mode: 'micros' },

  // --- Fast Food / Bebidas com análogo defensável ---
  { food: 'french fries',      fdcId: 169264, grams: 100, mode: 'micros' },
  { food: 'Sorvete',           fdcId: 168810, grams: 180, mode: 'micros' },
  { food: 'vinho tinto',       fdcId: 173190, grams: 149, mode: 'micros' },
  { food: 'vinho branco',      fdcId: 174837, grams: 100, mode: 'micros' },
  { food: 'cerveja IPA',       fdcId: 168746, grams: 250, mode: 'micros' },
  { food: 'Cerveja Zero',      fdcId: 169572, grams: 330, mode: 'micros' },
  { food: 'suco de maracujá',  fdcId: 169109, grams: 100, mode: 'micros' },
];

/**
 * Sem análogo razoável no USDA — ficam de fora conscientemente:
 * psyllium husk (não há registro), Pasta de curry verde, Hossomaki salmão, Quarterão,
 * cheeseburguer M, Pastel de queijo de feira, Pizza de Calabresa e Top Sundae Chocolate
 * (lanches montados, sem análogo de composição parecida), Chimarrão, Cápsula Illy e
 * SUCO ARTIFICIAL (praticamente água), Paçoca Rolha (doce brasileiro sem equivalente).
 *
 * ⚠️ Nos itens em modo 'micros' o rótulo manda nos macros e os micronutrientes vêm de um
 * análogo genérico do USDA — são ESTIMATIVAS, especialmente frouxas nos industrializados
 * de marca, onde a formulação brasileira pode diferir bastante da americana.
 */

const APPLY = process.argv.includes('--apply');

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!);
  console.log(APPLY ? '>>> GRAVANDO\n' : '>>> DRY-RUN (use --apply para gravar)\n');

  let ok = 0;
  for (const item of ITEMS) {
    const where = item.quantityKey === undefined
      ? { food: item.food }
      : { food: item.food, quantityKey: item.quantityKey };
    const fav = await FavoriteFood.findOne(where, { foodImage: 0, image: 0 });
    if (!fav) { console.log(`⚠️  não encontrado: ${item.food}`); continue; }

    const usda = await usdaFood(item.fdcId, item.grams);
    const { added, changed } = applyUsda(fav.nutrients, usda, item.mode ?? 'fill');

    const before = fav.nutriScore ?? 0;
    // Pães, Industrializado, Fast Food, Doces e Bebidas usam a escala Nutri-Score A–E,
    // que só olha macros — os micros entram no diário mas não mudam a nota.
    const { nutriScore, nutriScoreGrade } = calculateScore(fav.nutrients, fav.category, fav.quantity);
    fav.nutriScore = nutriScore;
    fav.nutriScoreGrade = nutriScoreGrade ?? undefined;
    if (APPLY) await fav.save({ validateBeforeSave: false });

    const delta = nutriScore - before;
    console.log(
      `${item.food.padEnd(24)} ${String(fav.nutrients.length).padStart(2)} nutr.  ` +
      `IND ${before.toFixed(0).padStart(4)} → ${nutriScore.toFixed(0).padStart(4)} ` +
      `(${delta >= 0 ? '+' : ''}${delta.toFixed(0)})${nutriScoreGrade ? ` ${nutriScoreGrade}` : ''}  +${added.length} ~${changed.length}   ${usda.description.slice(0, 44)}`
    );
    ok++;
  }
  console.log(`\n${ok} de ${ITEMS.length} alimentos processados.`);
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
