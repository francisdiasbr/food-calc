import { NUTRIENT_DEFS } from '../services/edamamApi.js';
import type { UsdaFood } from './usdaFetch.js';

/**
 * Motor de aplicação dos valores do USDA sobre um favorito. Compartilhado por
 * `fixMeatsDairyUsda.ts` e `auditFoods.ts`.
 *
 * Modos:
 *   'fill'    — só escreve onde o favorito não tem o nutriente OU tem exatamente 0.
 *               Preserva todo valor não-zero (tipicamente rótulo brasileiro ou Edamam).
 *   'micros'  — como 'fill', mas os micronutrientes vêm SEMPRE do análogo. Para itens de
 *               marca: rótulo brasileiro não declara micro nenhum, então não há valor de
 *               rótulo a preservar ali, e o resultado não depende de execuções anteriores.
 *   'replace' — sobrescreve tudo que o USDA devolve. Só para itens que comprovadamente
 *               SÃO o registro USDA apontado.
 */
export type ApplyMode = 'fill' | 'micros' | 'replace';

export interface Nutrient {
  key: string; label: string; value: number; unit: string; dv: number; percent: number;
}

/**
 * Em 'fill'/'micros' o rótulo manda nos carboidratos: puxar `sugar` de um análogo genérico
 * deixaria o açúcar maior que o carboidrato total. `netCarbs` é sempre derivado.
 */
const LABEL_OWNED = new Set(['carbs', 'sugar', 'fiber', 'netCarbs']);

/** O que um rótulo brasileiro declara — em 'micros', só isso escapa do análogo */
const LABEL_MACROS = new Set([
  'calories', 'protein', 'fat', 'saturatedFat', 'transFat', 'sodium', 'cholesterol', 'calcium',
]);

/** Frações da gordura: preenchidas a partir do análogo, precisam caber na gordura do item */
const FAT_FRACTIONS = ['saturatedFat', 'monoFat', 'polyFat', 'transFat', 'omega3'];

const DEF_BY_KEY = new Map(NUTRIENT_DEFS.map(d => [d.key, d]));

export interface ApplyResult { added: string[]; changed: string[] }

export function applyUsda(
  nutrients: Nutrient[],
  usda: UsdaFood,
  mode: ApplyMode,
  opts: { overwrite?: string[]; scale?: number } = {},
): ApplyResult {
  const overwrite = new Set(opts.overwrite ?? []);
  const values = { ...usda.nutrients };

  // Quando a gordura total é do rótulo/TACO e o análogo tem outra, o perfil de ácidos
  // graxos precisa ser reescalado, senão sat+mono+poly estoura a gordura declarada.
  if (mode !== 'replace') {
    const docFat = nutrients.find(n => n.key === 'fat')?.value;
    if (docFat && values.fat && Math.abs(docFat - values.fat) > 0.01) {
      const ratio = docFat / values.fat;
      for (const key of FAT_FRACTIONS) {
        if (values[key] !== undefined) values[key] = parseFloat((values[key] * ratio).toFixed(4));
      }
    }
  }

  const byKey = new Map(nutrients.map(n => [n.key, n]));
  const added: string[] = [];
  const changed: string[] = [];

  for (const [key, raw] of Object.entries(values)) {
    const def = DEF_BY_KEY.get(key);
    if (!def) continue;

    const existing = byKey.get(key);
    if (mode !== 'replace' && !overwrite.has(key)) {
      if (LABEL_OWNED.has(key)) continue;
      const preserve = mode === 'fill' || LABEL_MACROS.has(key);
      if (preserve && existing && existing.value !== 0) continue;
    }

    const value = opts.scale ? parseFloat((raw * opts.scale).toFixed(4)) : raw;
    const percent = def.dv > 0 ? Math.round((value / def.dv) * 100) : 0;
    if (existing) {
      if (existing.value === value) continue;
      changed.push(`${key} ${existing.value} → ${value}`);
      Object.assign(existing, { value, label: def.label, unit: def.unit, dv: def.dv, percent });
    } else {
      added.push(`${key} ${value}${def.unit}`);
      nutrients.push({ key, label: def.label, value, unit: def.unit, dv: def.dv, percent });
    }
  }

  syncNetCarbs(nutrients);
  return { added, changed };
}

/** netCarbs = carbs - fibra, a partir dos valores finais do próprio documento */
function syncNetCarbs(nutrients: Nutrient[]): void {
  const carbs = nutrients.find(n => n.key === 'carbs');
  if (!carbs) return;
  const fiber = nutrients.find(n => n.key === 'fiber')?.value ?? 0;
  const net = nutrients.find(n => n.key === 'netCarbs');
  if (net) net.value = parseFloat(Math.max(0, carbs.value - fiber).toFixed(4));
}
