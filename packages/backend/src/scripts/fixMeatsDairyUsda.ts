import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { FavoriteFood } from '../models/FavoriteFood.js';
import { NUTRIENT_DEFS } from '../services/edamamApi.js';
import { calculateScore } from '../utils/nutriScore.js';
import { usdaFood } from './usdaFetch.js';

/**
 * Correção das categorias "Carnes" e "Laticínios" contra o USDA FoodData Central,
 * puxando os valores da API em tempo de execução (nada digitado à mão).
 *
 * Modos:
 *   'fill'    — só escreve onde o favorito não tem o nutriente OU tem exatamente 0.
 *               Preserva todo valor não-zero (tipicamente rótulo brasileiro) e nunca toca
 *               em carbs/sugar/fiber: ali um 0 é declaração do rótulo, não dado faltante.
 *   'micros'  — como 'fill', mas os micronutrientes vêm SEMPRE do análogo. Para itens de
 *               marca: rótulo brasileiro não declara micro nenhum, então não há valor de
 *               rótulo a preservar ali, e o resultado não depende de execuções anteriores.
 *   'replace' — sobrescreve tudo que o USDA devolve. Só para itens que comprovadamente
 *               SÃO o registro USDA apontado.
 *
 * `overwrite` força a sobrescrita de chaves específicas mesmo em 'fill' (valor errado conhecido).
 * `scale` dilui os valores do análogo quando o item é um preparo (não o corte puro).
 *
 * ⚠️ Itens de marca (Parmalat, Vigor, Aviação, Sans Souci, Atilatte) mantêm os macros do
 * rótulo; os micros vêm de um análogo genérico do USDA e são ESTIMATIVAS, não o rótulo.
 */

interface Entry {
  foodKey: string;
  quantityKey: string;
  /** registro do USDA FoodData Central */
  fdcId: number;
  /** gramas/ml da porção do favorito */
  grams: number;
  mode: 'fill' | 'micros' | 'replace';
  /** chaves a sobrescrever mesmo em 'fill' */
  overwrite?: string[];
  /** fator aplicado aos valores do análogo (item é preparo diluído) */
  scale?: number;
  food?: string;
  foodEN?: string;
  note: string;
}

const ENTRIES: Entry[] = [
  // ---------- CARNES ----------
  {
    foodKey: 'carne_de_boi,_fígado,_refogado', quantityKey: '100g',
    fdcId: 168626, grams: 100, mode: 'replace',
    foodEN: 'beef liver, braised',
    note: 'macros batem dígito a dígito com o registro USDA; realinha tudo e preenche colesterol/cobre/fósforo/selênio/manganês que estavam gravados como 0',
  },
  {
    foodKey: 'chicken thigh', quantityKey: '100g',
    fdcId: 173625, grams: 100, mode: 'replace',
    foodEN: 'chicken thigh, meat and skin, roasted',
    note: 'o item se chama "assada" mas tinha os valores da CRUA com pele (USDA 172385); troca pelos da assada',
  },
  {
    foodKey: 'patinho_cru', quantityKey: '100g',
    fdcId: 173369, grams: 100, mode: 'fill', overwrite: ['monoFat', 'polyFat', 'transFat', 'omega3'],
   
    foodEN: 'beef round knuckle, raw',
    note: 'macros TACO preservados; 38 micros vinham gravados como 0; a TACO não publica o perfil de ácidos graxos, que vem do análogo reescalado pela gordura total',
  },
  {
    foodKey: 'patinho_moído_cru', quantityKey: '100g',
    fdcId: 171790, grams: 100, mode: 'fill', overwrite: ['monoFat', 'polyFat', 'transFat', 'omega3'],
   
    foodEN: 'ground beef, 95% lean, raw',
    note: 'macros TACO preservados; micros + colesterol e sódio vinham gravados como 0; a TACO não publica o perfil de ácidos graxos, que vem do análogo reescalado pela gordura total',
  },
  {
    foodKey: 'meat', quantityKey: '',
    fdcId: 173369, grams: 100, mode: 'fill',
    note: 'valores Edamam preservados; só completa B5, colina, cobre, manganês e selênio',
  },
  {
    foodKey: 'beef ribs', quantityKey: '',
    fdcId: 168675, grams: 100, mode: 'fill',
    note: 'valores Edamam preservados; só completa B5, colina, cobre, manganês e selênio',
  },
  {
    foodKey: 'ossobuco', quantityKey: 'ossobuco_100g',
    fdcId: 169442, grams: 100, mode: 'fill', scale: 0.79,
    note: 'preparo composto (tem carboidrato e fibra); micros faltantes vêm do músculo bovino cozido, diluídos pela razão de proteína 26,5/33,7',
  },

  // ---------- LATICÍNIOS ----------
  {
    foodKey: 'alimento_(foto)', quantityKey: '160g',
    fdcId: 171284, grams: 160, mode: 'micros',
    note: 'fósforo estava em 37 mg (parecia o %VD lido como mg); todos os micros do iogurte integral genérico',
  },
  {
    foodKey: 'atilatte_ricota_fresca', quantityKey: '100g',
    fdcId: 170851, grams: 100, mode: 'micros',
    note: 'rótulo preservado; micros da ricota integral USDA — subestimam, pois a ricota do rótulo tem 2,4× a proteína da americana',
  },
  {
    foodKey: 'leite desnatado parmalat', quantityKey: '200ml (1 copo)',
    fdcId: 173432, grams: 200, mode: 'micros',
    note: 'análogo sem fortificação de vit. A/D, como o leite brasileiro',
  },
  {
    foodKey: 'leite semi desnatado parmalat', quantityKey: '200ml (1 copo)',
    fdcId: 173441, grams: 200, mode: 'micros',
    note: 'leite 1% sem fortificação — macros do análogo batem com o rótulo (42 kcal, 3,4 g prot, 1 g gord)',
  },
  {
    foodKey: 'leite integral parmalat', quantityKey: '200ml',
    fdcId: 172217, grams: 200, mode: 'micros',
    note: 'leite integral 3,25% sem fortificação',
  },
  {
    foodKey: 'leite integral parmalat', quantityKey: '250ml',
    fdcId: 172217, grams: 250, mode: 'micros',
    note: 'mesmo produto, porção de 250 ml',
  },
  {
    foodKey: 'iogurte sans souci', quantityKey: '200g (1 copo)',
    fdcId: 170886, grams: 200, mode: 'micros',
    note: 'micros do iogurte natural desnatado genérico',
  },
  {
    foodKey: 'queijo ralado vigor', quantityKey: '10g',
    fdcId: 170848, grams: 10, mode: 'micros', overwrite: ['calcium'],
    note: 'o rótulo não declara cálcio, então ele também vem do análogo; análogo é o parmesão puro (o ralado americano do USDA leva amido e dilui os minerais)',
  },
  {
    foodKey: 'mussarela fatiada santa clara', quantityKey: '20g',
    fdcId: 170845, grams: 20, mode: 'micros',
    foodEN: 'mozzarella cheese',
    note: 'rótulo preservado; micros da mussarela integral USDA',
  },
  {
    foodKey: 'requeijão_aviação', quantityKey: '15g_(1_col_sopa)',
    fdcId: 169081, grams: 15, mode: 'micros',
    foodEN: 'cream cheese spread',
    note: 'rótulo preservado; 38 campos vinham gravados como 0, micros do cream cheese spread USDA',
  },
];

const DEF_BY_KEY = new Map(NUTRIENT_DEFS.map(d => [d.key, d]));

/**
 * Em 'fill' o rótulo manda nos carboidratos: puxar `sugar` de um análogo genérico
 * deixaria o açúcar maior que o carboidrato total. `netCarbs` é sempre derivado.
 */
const LABEL_OWNED = new Set(['carbs', 'sugar', 'fiber', 'netCarbs']);

/** O que um rótulo brasileiro declara — em 'micros', só isso escapa do análogo */
const LABEL_MACROS = new Set([
  'calories', 'protein', 'fat', 'saturatedFat', 'transFat', 'sodium', 'cholesterol', 'calcium',
]);

/** Frações da gordura: preenchidas a partir do análogo, precisam caber na gordura do item */
const FAT_FRACTIONS = ['saturatedFat', 'monoFat', 'polyFat', 'transFat', 'omega3'];

/** netCarbs = carbs - fibra, a partir dos valores finais do próprio documento */
function syncNetCarbs(nutrients: { key: string; value: number; percent: number }[]): void {
  const carbs = nutrients.find(n => n.key === 'carbs');
  if (!carbs) return;
  const fiber = nutrients.find(n => n.key === 'fiber')?.value ?? 0;
  const net = nutrients.find(n => n.key === 'netCarbs');
  if (net) net.value = parseFloat(Math.max(0, carbs.value - fiber).toFixed(4));
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('MONGODB_URI not set'); process.exit(1); }
  if (!process.env.USDA_API_KEY) { console.error('USDA_API_KEY not set'); process.exit(1); }
  await mongoose.connect(uri);

  for (const entry of ENTRIES) {
    const fav = await FavoriteFood.findOne({ foodKey: entry.foodKey, quantityKey: entry.quantityKey });
    if (!fav) { console.log(`⚠️  não encontrado: ${entry.foodKey} / ${entry.quantityKey}`); continue; }

    const usda = await usdaFood(entry.fdcId, entry.grams);

    // Quando a gordura total é do rótulo/TACO e o análogo tem outra, o perfil de ácidos
    // graxos precisa ser reescalado, senão sat+mono+poly estoura a gordura declarada.
    if (entry.mode !== 'replace') {
      const docFat = fav.nutrients.find(n => n.key === 'fat')?.value;
      const usdaFat = usda.nutrients.fat;
      if (docFat && usdaFat && Math.abs(docFat - usdaFat) > 0.01) {
        const ratio = docFat / usdaFat;
        for (const key of FAT_FRACTIONS) {
          if (usda.nutrients[key] !== undefined) {
            usda.nutrients[key] = parseFloat((usda.nutrients[key] * ratio).toFixed(4));
          }
        }
      }
    }
    const overwrite = new Set(entry.overwrite ?? []);
    const byKey = new Map(fav.nutrients.map(n => [n.key, n]));
    const added: string[] = [];
    const changed: string[] = [];

    for (const [key, raw] of Object.entries(usda.nutrients)) {
      const def = DEF_BY_KEY.get(key);
      if (!def) continue;

      const value = entry.scale ? parseFloat((raw * entry.scale).toFixed(4)) : raw;
      const existing = byKey.get(key);

      if (entry.mode !== 'replace' && !overwrite.has(key)) {
        if (LABEL_OWNED.has(key)) continue;
        // em 'micros' só os macros do rótulo escapam do análogo
        const preserve = entry.mode === 'fill' || LABEL_MACROS.has(key);
        if (preserve && existing && existing.value !== 0) continue;
      }

      const percent = def.dv > 0 ? Math.round((value / def.dv) * 100) : 0;
      if (existing) {
        if (existing.value === value) continue;
        changed.push(`${key} ${existing.value} → ${value}`);
        Object.assign(existing, { value, label: def.label, unit: def.unit, dv: def.dv, percent });
      } else {
        added.push(`${key} ${value}${def.unit}`);
        fav.nutrients.push({ key, label: def.label, value, unit: def.unit, dv: def.dv, percent });
      }
    }

    syncNetCarbs(fav.nutrients);

    const before = fav.nutriScore ?? 0;
    const { nutriScore } = calculateScore(fav.nutrients, fav.category, fav.quantity);
    fav.nutriScore = nutriScore;
    if (entry.food) fav.food = entry.food;
    if (entry.foodEN) fav.foodEN = entry.foodEN;
    // quantityKey legado pode estar vazio em docs antigos; não revalidar o schema
    await fav.save({ validateBeforeSave: false });

    console.log(`\n### ${fav.food} (${fav.quantity}) — ${entry.mode} · USDA ${usda.fdcId}`);
    console.log(`    ${usda.description}`);
    console.log(`    ${entry.note}`);
    console.log(`    IND ${before.toFixed(1)} → ${nutriScore.toFixed(1)}  |  ${fav.nutrients.length} nutrientes`);
    if (added.length) console.log(`    + ${added.length} adicionados: ${added.join(', ')}`);
    if (changed.length) console.log(`    ~ ${changed.length} corrigidos: ${changed.join(', ')}`);
  }

  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
