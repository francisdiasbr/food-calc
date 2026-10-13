import { APPLY, WITHOUT_IMAGES, connectDb, disconnectDb, run } from './lib.js';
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
  fdcId: number;
  food: string;
  grams: number;
  mode?: ApplyMode;
  /** só quando o mesmo nome tem mais de uma porção cadastrada (chia, pão de forma) */
  quantityKey?: string;
}

const ITEMS: Item[] = [
  // --- Crucíferas / Legumes / Tubérculos ---
  { fdcId:  170457, food: 'tomate',               grams: 100 },
  { fdcId:  170379, food: 'Brócolis',             grams: 100 },
  { fdcId:  169975, food: 'repolho',              grams: 100 },
  { fdcId:  170026, food: 'batata',               grams: 100 },
  { fdcId:  168462, food: 'espinafre',            grams: 100 },
  { fdcId:  170000, food: 'cebola roxa',          grams: 100 },
  { fdcId:  170000, food: 'cebola branca',        grams: 100 },
  { fdcId:  170393, food: 'cenoura',              grams: 100 },
  { fdcId:  169291, food: 'abobrinha (zucchini)', grams: 100 },
  { fdcId:  168421, food: 'couve',                grams: 100 },
  { fdcId:  168409, food: 'Pepino japonês',       grams: 100 },
  { fdcId:  170427, food: 'Pimentão verde',       grams: 100 },
  { fdcId:  169977, food: 'Repolho Roxo',         grams: 100 },
  { fdcId:  169387, food: 'Rúcula',               grams:  20 }, // "1 xícara"
  { fdcId:  170402, food: 'Chuchu',               grams: 100 },
  { fdcId:  169145, food: 'beterraba',            grams: 100 },
  { fdcId:  168431, food: 'alface',               grams:  50 },
  { fdcId:  169228, food: 'berinjela',            grams: 100 },
  { fdcId:  169961, food: 'vagem',                grams: 100 },

  // --- Cereais ---
  { fdcId:  168877, food: 'arroz cru',       grams: 100 },
  { fdcId:  169708, food: 'arroz cozido',    grams: 100 },
  { fdcId:  173904, food: 'aveia em flocos', grams:  40 },
  { fdcId:  167959, food: 'pipoca',          grams: 100 },
  { fdcId:  170688, food: 'Trigo para kibe', grams:  50 },

  // --- Leguminosas / Grãos / Oleaginosas ---
  { fdcId:  175237, food: 'feijão preto cozido',    grams: 100 },
  { fdcId:  175242, food: 'Feijão vermelho cozido', grams: 100 },
  { fdcId:  175249, food: 'Feijão branco cozido',   grams: 100 },
  { fdcId:  172420, food: 'lentilha vermelha',      grams: 100 },
  { fdcId:  172420, food: 'lentilha normal',        grams:  60 },
  { fdcId:  173757, food: 'Grão de Bico',           grams: 220 },
  { fdcId:  169414, food: 'Linhaça Marrom',         grams:  15 },
  { fdcId:  170569, food: 'Castanha do Pará',       grams: 100 },
  { fdcId:  170567, food: 'amêndoas',               grams: 100 },

  // --- Frutas ---
  { fdcId:  173944, food: 'banana',         grams: 100 },
  { fdcId:  169910, food: 'manga',          grams: 337 }, // "1" = uma manga inteira
  { fdcId:  169910, food: 'manga palmer',   grams: 100 },
  { fdcId:  169926, food: 'mamão',          grams: 100 },
  { fdcId:  173044, food: 'goiaba',         grams: 100 },
  { fdcId:  169108, food: 'maracujá',       grams: 100 },
  { fdcId:  169124, food: 'abacaxi',        grams: 100 },
  { fdcId:  167746, food: 'limão',          grams: 100 },
  { fdcId:  169097, food: 'laranja',        grams: 100 },
  { fdcId:  171705, food: 'avocado',        grams: 100 },
  { fdcId:  168153, food: 'kiwi',           grams: 100 },
  { fdcId:  167762, food: 'morango',        grams: 100 },
  { fdcId:  174683, food: 'uva',            grams: 100 },
  { fdcId:  171711, food: 'blueberry',      grams: 100 },
  { fdcId:  167765, food: 'melancia',       grams: 100 },
  { fdcId:  169092, food: 'Melão espanhol', grams: 100 }, // os macros gravados são de cantaloupe
  { fdcId:  169928, food: 'pêssego',        grams: 100 },
  { fdcId:  169949, food: 'ameixa',         grams: 100 },
  { fdcId:  171688, food: 'maçã',           grams: 100 },
  { fdcId:  168202, food: 'maçã verde',     grams: 166 },
  { fdcId:  169118, food: 'pera',           grams: 100 },

  // --- Sementes com mais de uma porção cadastrada ---
  { fdcId:  170554, food: 'chia', grams: 100, quantityKey: '' },
  { fdcId:  170554, food: 'chia', grams:  20, quantityKey: '20g' },
  { fdcId:  170554, food: 'chia', grams:  15, quantityKey: '15g' },

  // --- Massas (todas secas; o análogo genérico é o mesmo) ---
  { fdcId:  169736, food: 'Massa spaghetti rummo',              grams:  80 },
  { fdcId:  169736, food: 'Massa fusilli rummo',                grams:  80 },
  { fdcId:  169736, food: 'Massa farfalle de cecco',            grams:  80 },
  { fdcId:  169736, food: 'Massa de lasanha',                   grams:  80 },
  { fdcId:  169736, food: 'Massa tagliatelle / lasagnette',     grams: 100 },
  { fdcId:  169736, food: 'Massa Garofalo',                     grams:  85 },
  { fdcId:  169742, food: 'Massa de Arroz Urbano Zero Glúten',  grams:  80 }, // macarrão de arroz
  { fdcId:  171177, food: 'Miojo Turma da Mônica Tomate Suave', grams:  85, mode: 'micros' },

  // --- Pães ---
  { fdcId:  172795, food: 'pão de sal (cacetinho)',  grams:  50 },
  { fdcId:  172796, food: 'Pão de Hambúrguer',       grams:  50 },
  { fdcId:  172796, food: 'Pão de Hot Dog Bauducco', grams:  50 },
  { fdcId:  167944, food: 'pão de queijo',           grams: 100 },
  { fdcId:  167944, food: 'Pão de queijo',           grams:  50 },
  { fdcId:  174924, food: 'pão de forma',            grams:  50, quantityKey: '50_gram_(2_fatias)' },
  { fdcId:  174924, food: 'pão de forma',            grams:  25, quantityKey: '25g_(1_fatia)' },

  // --- Condimentos ---
  { fdcId:  169231, food: 'gengibre',                    grams:  20 },
  { fdcId:  172232, food: 'manjericão',                  grams: 100 },
  { fdcId:  168556, food: 'Ketchup',                     grams:  12, mode: 'micros' },
  { fdcId:  172234, food: 'Mostarda Heinz',              grams:  12, mode: 'micros' },
  { fdcId:  171185, food: 'Filippo Berio Classic Pesto', grams: 100, mode: 'micros' },
  { fdcId:  174277, food: 'Shoyu light',                 grams:  15, mode: 'micros' },

  // --- Não categorizado ---
  { fdcId:  169998, food: 'milho',                              grams: 100 },
  { fdcId:  169248, food: 'alface americana (iceberg lettuce)', grams: 100 },
  { fdcId:  168431, food: 'oak leaf lettuce',                   grams: 100 },
  { fdcId:  169105, food: 'tangerine',                          grams: 100 },
  { fdcId:  169098, food: 'suco de laranja',                    grams: 100 },
  { fdcId:  169230, food: 'Alho cru',                           grams: 100 },
  { fdcId:  170016, food: 'Ervilha verde congelada',            grams: 100 },
  { fdcId:  175176, food: 'Filé de Tilápia Cru',                grams: 100 },
  { fdcId:  174763, food: 'Alcatra crua',                       grams: 100 },
  { fdcId:  170845, food: 'queijo mussarela',                   grams:  20, mode: 'micros' },
  { fdcId:  169254, food: 'Champignon em conserva',             grams:  50, mode: 'micros' },
  { fdcId:  168854, food: 'Batata palha',                       grams:  25, mode: 'micros' },
  { fdcId:  168833, food: 'Açúcar mascavo',                     grams:  15, mode: 'micros' },
  { fdcId:  172804, food: 'Fermento em pó químico',             grams: 4.5, mode: 'micros' },

  // --- Farinhas / Gorduras (o rótulo manda nos macros, análogo só traz micros) ---
  { fdcId:  168894, food: 'farinha de trigo sêmola',    grams: 100 },
  { fdcId: 2261420, food: 'farinha de amêndoas',        grams: 100 },
  { fdcId:  790214, food: 'Farinha de arroz',           grams: 100 },
  { fdcId:  174928, food: 'Farinha de rosca',           grams:  30, mode: 'micros' },
  { fdcId:  169698, food: 'amido de milho',             grams:  20, mode: 'micros' },
  { fdcId:  169717, food: 'Tapioca',                    grams: 100, mode: 'micros' },
  { fdcId:  169655, food: 'açúcar',                     grams: 100 },
  { fdcId:  169414, food: 'farinha de Linhaça Dourada', grams:  15, mode: 'micros' },
  { fdcId:  171411, food: 'óleo de soja',               grams:  15, mode: 'micros' },
  { fdcId:  171411, food: 'óleo',                       grams: 111, mode: 'micros' },
  { fdcId:  171413, food: 'azeite de oliva',            grams:  13, mode: 'micros' },
  { fdcId:  173430, food: 'manteiga',                   grams:  10, mode: 'micros' },
  { fdcId:  172458, food: 'Pasta de amendoim',          grams:  15, mode: 'micros' },
  { fdcId:  168604, food: 'Pasta de gergelim tahine',   grams:  20, mode: 'micros' },

  // --- Industrializado ---
  { fdcId:  172964, food: 'salsicha',                     grams:  50, mode: 'micros' },
  { fdcId:  171646, food: 'Granola',                      grams:  40, mode: 'micros' },
  { fdcId:  173418, food: 'Cream Cheese',                 grams:  30, mode: 'micros' },
  { fdcId:  171254, food: 'Cheddar Processado',           grams:  30, mode: 'micros' },
  { fdcId:  170851, food: 'creme de Ricota',              grams:  30, mode: 'micros' },
  { fdcId:  170858, food: 'Creme de leite',               grams: 100, mode: 'micros' },
  { fdcId: 2758986, food: "Maionese Hellmann's",          grams:  12, mode: 'micros' },
  { fdcId: 2758986, food: 'Maionese oderich',             grams:  12, mode: 'micros' },
  { fdcId:  175158, food: 'Atum Sólido Natural',          grams: 120, mode: 'micros' },
  { fdcId:  173709, food: 'Atum Ralado Natural',          grams: 120, mode: 'micros' },
  { fdcId:  170459, food: 'Extrato de tomate',            grams:  30, mode: 'micros' },
  { fdcId:  170054, food: 'Molho De Tomate',              grams: 100, mode: 'micros' },
  { fdcId:  170054, food: 'Passata di Pomodoro',          grams: 100, mode: 'micros' },
  { fdcId:  324653, food: 'PEPINO em conserva',           grams:  50, mode: 'micros' },
  { fdcId:  168322, food: 'Bacon',                        grams: 100, mode: 'micros' },
  { fdcId:  172941, food: 'Peito de peru',                grams:  40, mode: 'micros' },
  { fdcId:  173180, food: 'Whey protein',                 grams:  30, mode: 'micros' },
  { fdcId:  174603, food: 'Salame Tipo Italiano Fatiado', grams:  40, mode: 'micros' },
  { fdcId:  167559, food: 'Doritos Queijo Nacho',         grams:  25, mode: 'micros' },
  { fdcId:  174832, food: 'Bebida de aveia',              grams: 200, mode: 'micros' },
  { fdcId:  173317, food: 'Texas Burguer',                grams:  56, mode: 'micros' },

  // --- Doces ---
  { fdcId:  169592, food: 'Chocolate Meio Amargo 40%',       grams:  25, mode: 'micros', quantityKey: '25g' },
  { fdcId:  169592, food: 'Chocolate Meio Amargo 40%',       grams:  80, mode: 'micros', quantityKey: '80g' },
  { fdcId:  169593, food: 'Cacau em Pó 100% Dois Frades',    grams:  20, mode: 'micros' },
  { fdcId:  171886, food: 'chocolate em Pó 50% Dois Frades', grams:  20, mode: 'micros' },
  { fdcId:  167587, food: 'CHOColate AO LEITE 25g',          grams:  25, mode: 'micros' },
  { fdcId:  171275, food: 'Leite Condensado',                grams:  20, mode: 'micros' },
  { fdcId:  171275, food: 'Doce de leite',                   grams:  20, mode: 'micros' },

  // --- Fast Food / Bebidas com análogo defensável ---
  { fdcId:  169264, food: 'french fries',     grams: 100, mode: 'micros' },
  { fdcId:  168810, food: 'Sorvete',          grams: 180, mode: 'micros' },
  { fdcId:  173190, food: 'vinho tinto',      grams: 149, mode: 'micros' },
  { fdcId:  174837, food: 'vinho branco',     grams: 100, mode: 'micros' },
  { fdcId:  168746, food: 'cerveja IPA',      grams: 250, mode: 'micros' },
  { fdcId:  169572, food: 'Cerveja Zero',     grams: 330, mode: 'micros' },
  { fdcId:  169109, food: 'suco de maracujá', grams: 100, mode: 'micros' },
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

async function main() {
  await connectDb();
  console.log(APPLY ? '>>> GRAVANDO\n' : '>>> DRY-RUN (use --apply para gravar)\n');

  let ok = 0;
  for (const item of ITEMS) {
    const where = item.quantityKey === undefined
      ? { food: item.food }
      : { food: item.food, quantityKey: item.quantityKey };
    const fav = await FavoriteFood.findOne(where, WITHOUT_IMAGES);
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
  await disconnectDb();
}

run(main);
