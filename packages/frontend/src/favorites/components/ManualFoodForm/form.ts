import { NUTRIENT_DEFS, NUTRIENT_SECTIONS } from '../../../nutrition/nutrientDefs';
import { nutrientFromDef } from '../../../nutrition/nutrients';
import { Nutrient } from '../../../types';
import { ParsedLabel } from '../../types';

/** Campos de texto do formulário (os nutrientes ficam à parte, por chave). */
export interface ManualFields {
  brand: string;
  category: string;
  composition: string;
  food: string;
  quantity: string;
}

/** Vindo da foto, a composição indica produto industrializado. */
export const fieldsFrom = (values?: ParsedLabel): ManualFields => ({
  brand: values?.brand ?? '',
  category: values?.composition ? 'Industrializado' : '',
  composition: values?.composition ?? '',
  food: values?.food ?? '',
  quantity: values?.quantity ?? '',
});

/** Nutrientes lidos da foto como texto dos campos; zeros ficam vazios. */
export const nutrientValuesFrom = (values?: ParsedLabel): Record<string, string> =>
  values?.nutrients
    ? Object.fromEntries(Object.entries(values.nutrients).filter(([, v]) => v > 0).map(([k, v]) => [k, String(v)]))
    : {};

/** Macronutrientes sempre abertos; da foto, abre também as seções que trouxeram valores. */
export function expandedSectionsFrom(values?: ParsedLabel): Set<string> {
  const expanded = new Set(['Macronutrientes']);
  if (values?.nutrients) {
    for (const section of NUTRIENT_SECTIONS) {
      if (section.keys.some(k => (values.nutrients![k] ?? 0) > 0)) expanded.add(section.title);
    }
  }
  return expanded;
}

/** Todos os nutrientes conhecidos, com vírgula aceita como decimal; vazio vale zero. */
export const toNutrients = (values: Record<string, string>): Nutrient[] =>
  NUTRIENT_DEFS.map(def => {
    const raw = values[def.key];
    return nutrientFromDef(def, raw ? parseFloat(raw.replace(',', '.')) || 0 : 0);
  });
