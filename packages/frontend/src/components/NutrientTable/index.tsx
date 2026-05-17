import { Nutrient } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import * as NL from '../NutritionLookup/styles';

const boldKeys = new Set(['protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'omega3', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);
const redKeys = new Set(['fat', 'saturatedFat', 'transFat', 'sugar', 'addedSugar']);
const vitaminKeys = new Set(['vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB5', 'vitaminB6', 'vitaminB7', 'vitaminB8', 'vitaminB9', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'folateFood', 'folicAcid']);

const NUTRIENT_ORDER = new Map(NUTRIENT_DEFS.map((d, i) => [d.key, i]));

export const formatNutrientValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

interface Props {
  nutrients: Nutrient[];
}

export default function NutrientTable({ nutrients }: Props) {
  const sorted = [...nutrients]
    .filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0)
    .sort((a, b) => (NUTRIENT_ORDER.get(a.key) ?? 999) - (NUTRIENT_ORDER.get(b.key) ?? 999));

  return (
    <>
      {sorted.map(n => {
        const isBold = boldKeys.has(n.key);
        const isIndent = indentKeys.has(n.key);
        const isFirstMicro = n.key === 'vitaminA';
        const isRed = n.percent > 30 && redKeys.has(n.key);
        const isGreen = !redKeys.has(n.key) && (vitaminKeys.has(n.key) ? n.percent > 20 : n.percent > 30);

        return (
          <div key={n.key}>
            {isFirstMicro && <NL.ThickDivider />}
            <NL.NutrientRow $indent={isIndent}>
              <NL.NutrientLeft $bold={isBold} $green={isGreen} $red={isRed}>
                {n.label} {formatNutrientValue(n)}
              </NL.NutrientLeft>
              <NL.NutrientDv $bold={isBold} $green={isGreen} $red={isRed}>
                {n.percent > 0 ? `${n.percent}%` : n.dv > 0 ? '0%' : '-'}
              </NL.NutrientDv>
            </NL.NutrientRow>
          </div>
        );
      })}
    </>
  );
}
