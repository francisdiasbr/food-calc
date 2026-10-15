import * as S from './styles';
import { Nutrient } from '../../types';
import { BOLD_KEYS, INDENT_KEYS, NUTRIENT_ORDER, RED_KEYS, VITAMIN_KEYS, formatNutrientValue } from '../../nutrition/nutrients';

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
        const isBold = BOLD_KEYS.has(n.key);
        const isIndent = INDENT_KEYS.has(n.key);
        const isFirstMicro = n.key === 'vitaminA';
        const isRed = n.percent > 30 && RED_KEYS.has(n.key);
        const isGreen = !RED_KEYS.has(n.key) && (VITAMIN_KEYS.has(n.key) ? n.percent > 20 : n.percent > 30);

        return (
          <div key={n.key}>
            {isFirstMicro && <S.ThickDivider />}
            <S.NutrientRow $indent={isIndent}>
              <S.NutrientLeft $bold={isBold} $green={isGreen} $red={isRed}>
                {n.label} {formatNutrientValue(n)}
              </S.NutrientLeft>
              <S.NutrientDv $bold={isBold} $green={isGreen} $red={isRed}>
                {n.percent > 0 ? `${n.percent}%` : n.dv > 0 ? '0%' : '-'}
              </S.NutrientDv>
            </S.NutrientRow>
          </div>
        );
      })}
    </>
  );
}
