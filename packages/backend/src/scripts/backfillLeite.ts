import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { DailyMeal } from '../models/DailyMeal.js';
import { FavoriteFood } from '../models/FavoriteFood.js';

/**
 * Completa o diário até 2 copos de leite por dia no período auditado.
 *
 * O usuário informou em 2026-09-22 que toma 2 copos por dia, mas o diário registrava
 * 236 ml/dia em média — cerca de um copo. Isto é um backfill de hábito declarado, não
 * de lançamento feito: os registros criados aqui não vieram da rotina normal do app.
 *
 * Conta copos, não mililitros, porque "2 copos" é uma contagem. Dias que já têm 2
 * registros de leite ficam intactos, então rodar de novo não duplica nada.
 *
 * Desfeito em 2026-09-23 a pedido do usuário: o leite responde por 61% do cálcio e 47% da B12
 * do período, então dobrá-lo movia quase todo o painel, e o diário vale mais distinguindo o que
 * foi medido do que foi presumido. O script fica no repositório com `--revert` pelo registro.
 *
 *   npx tsx src/scripts/backfillLeite.ts [--apply]    cria
 *   npx tsx src/scripts/backfillLeite.ts --revert [--apply]   remove o que ele criou
 */

const INICIO = '2026-08-24';
const COPOS_POR_DIA = 2;
const APPLY = process.argv.includes('--apply');
const REVERT = process.argv.includes('--revert');

/** Data em que o backfill rodou — as entradas que ele criou têm createdAt a partir daqui */
const CRIADO_EM = new Date('2026-09-23T00:00:00Z');

/** Só leite líquido conta como "copo" — queijo, iogurte e requeijão não */
const E_COPO_DE_LEITE = /^leite (integral|semi|desnatado)/i;

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!);
  console.log(APPLY ? '>>> GRAVANDO\n' : '>>> DRY-RUN (use --apply para gravar)\n');

  if (REVERT) {
    const where = {
      date: { $gte: INICIO },
      food: 'Leite Integral',
      quantity: '250ml',
      period: 'manha',
      createdAt: { $gte: CRIADO_EM },
    };
    const alvos = await DailyMeal.find(where).lean() as unknown as { date: string }[];
    const porData = new Map<string, number>();
    for (const a of alvos) porData.set(a.date, (porData.get(a.date) ?? 0) + 1);
    for (const [date, n] of [...porData].sort()) console.log(`  ${date}  remove ${n}`);
    if (APPLY) await DailyMeal.deleteMany(where);
    console.log(`\n${alvos.length} entradas ${APPLY ? 'removidas' : 'a remover'}`);
    await mongoose.disconnect();
    return;
  }

  const modelo = await FavoriteFood
    .findOne({ food: 'Leite Integral', quantityKey: '250ml' }, { foodImage: 0, image: 0 })
    .lean() as unknown as { food: string; quantity: string; source?: string; nutrients: unknown[] } | null;
  if (!modelo) { console.error('favorito "Leite Integral" 250ml não encontrado'); process.exit(1); }

  const meals = await DailyMeal.find({ date: { $gte: INICIO } }).lean() as unknown as { date: string; food: string }[];
  const dias = [...new Set(meals.map(m => m.date))].sort();

  let criados = 0;
  for (const date of dias) {
    const jaTem = meals.filter(m => m.date === date && E_COPO_DE_LEITE.test(m.food)).length;
    const faltam = Math.max(0, COPOS_POR_DIA - jaTem);
    console.log(`  ${date}  tem ${jaTem}  → cria ${faltam}`);
    for (let i = 0; i < faltam; i++) {
      if (APPLY) {
        await DailyMeal.create({
          date,
          period: 'manha',
          food: modelo.food,
          quantity: modelo.quantity,
          source: 'alimento',
          nutrients: modelo.nutrients,
        });
      }
      criados++;
    }
  }
  console.log(`\n${dias.length} dias · ${criados} entradas de 250 ml criadas`);
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
