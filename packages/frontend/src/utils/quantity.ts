import { Nutrient } from '../types';

export type QuantityType = 'weight' | 'volume' | 'count';

export interface ParsedQuantity {
  /** Normalizado: gramas para peso, mililitros para volume, unidades para contagem. */
  value: number;
  type: QuantityType;
}

const TYPE_LABELS: Record<QuantityType, string> = {
  weight: 'peso (g/kg)',
  volume: 'volume (ml/l)',
  count: 'contagem',
};

/**
 * Interpreta uma quantidade escrita à mão ("100g", "0,5 kg", "1 litro", "2")
 * normalizando para uma unidade base por tipo, para que a comparação entre
 * duas quantidades independa da unidade que o usuário digitou.
 */
export function parseQuantity(s: string): ParsedQuantity | null {
  const n = s.replace(',', '.').toLowerCase().trim();
  const kg = n.match(/(\d+(?:\.\d+)?)\s*kg/);                     if (kg) return { value: parseFloat(kg[1]) * 1000, type: 'weight' };
  const g  = n.match(/(\d+(?:\.\d+)?)\s*g(?:r(?:ama?s?)?)?\b/);   if (g)  return { value: parseFloat(g[1]),         type: 'weight' };
  const mg = n.match(/(\d+(?:\.\d+)?)\s*mg/);                     if (mg) return { value: parseFloat(mg[1]) / 1000, type: 'weight' };
  const l  = n.match(/(\d+(?:\.\d+)?)\s*l(?:itro?s?)?\b/);        if (l)  return { value: parseFloat(l[1]) * 1000,  type: 'volume' };
  const cl = n.match(/(\d+(?:\.\d+)?)\s*cl/);                     if (cl) return { value: parseFloat(cl[1]) * 10,   type: 'volume' };
  const ml = n.match(/(\d+(?:\.\d+)?)\s*ml/);                     if (ml) return { value: parseFloat(ml[1]),        type: 'volume' };
  const num = n.match(/(\d+(?:\.\d+)?)/);                         if (num) return { value: parseFloat(num[1]),      type: 'count'  };
  return null;
}

/**
 * Fator de conversão entre duas quantidades.
 * - `'incompatible'` quando os tipos diferem (não dá para virar 100g em 200ml)
 * - `null` quando alguma quantidade não é interpretável ou a original é zero
 */
export function calcRatio(oldQty: string, newQty: string): number | 'incompatible' | null {
  const old = parseQuantity(oldQty);
  const next = parseQuantity(newQty);
  if (!old || !next) return null;
  if (old.type !== next.type) return 'incompatible';
  if (old.value === 0) return null;
  return next.value / old.value;
}

/** Mensagem de erro para o caso `'incompatible'`, com os dois tipos por extenso. */
export function incompatibleQuantityMessage(oldQty: string, newQty: string): string {
  const oldType = parseQuantity(oldQty)?.type;
  const newType = parseQuantity(newQty)?.type;
  const label = (t?: QuantityType) => (t ? TYPE_LABELS[t] : 'desconhecido');
  return `Unidades incompatíveis: "${oldQty}" é ${label(oldType)} e "${newQty}" é ${label(newType)}. Use a mesma unidade.`;
}

/**
 * Reescala nutrientes por um fator, recalculando o percentual.
 *
 * Passando `dvMap`, o dv de cada nutriente também é renovado pelo perfil atual —
 * necessário onde os nutrientes vêm gravados com o dv da época em que foram salvos.
 * Sem `dvMap`, o dv já normalizado do próprio nutriente é preservado.
 */
export function scaleNutrients(
  nutrients: Nutrient[],
  ratio: number,
  dvMap?: Record<string, number>,
): Nutrient[] {
  return nutrients.map(n => {
    const value = parseFloat((n.value * ratio).toFixed(2));
    const dv = dvMap ? dvMap[n.key] ?? 0 : n.dv;
    return { ...n, value, dv, percent: dv > 0 ? Math.round((value / dv) * 100) : 0 };
  });
}
