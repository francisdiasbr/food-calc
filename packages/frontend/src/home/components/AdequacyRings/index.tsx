import { ADEQUACY_LEVELS } from '../../../nutrition/adequacy';
import * as S from './styles';
import { NutrientPercent } from '../../summary';
import NutrientRing from '../NutrientRing';

/** Legenda de adequação e um anel por nutriente (média do período como % do alvo). */
export function AdequacyRings({ nutrients }: { nutrients: NutrientPercent[] }) {
  return (
    <>
      <S.Legend>
        {ADEQUACY_LEVELS.map(level => (
          <S.LegendItem key={level.label} $color={level.color}>● {level.label}</S.LegendItem>
        ))}
      </S.Legend>
      <S.RingGrid>
        {nutrients.map(n => (
          <NutrientRing
            key={n.key}
            avgValue={n.avgValue}
            label={n.shortLabel}
            percent={n.percent}
            title={n.label}
            unit={n.unit}
          />
        ))}
      </S.RingGrid>
    </>
  );
}
