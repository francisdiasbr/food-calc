import { Nutrient, NutriScoreFields } from '../../../types';
import NutrientTable from '../../../component/NutrientTable';
import * as S from './styles';
import * as NL from '../../../component/NutritionLookup/styles';
import { GRADE_ORDER } from '../../constants';

export function NutriScoreWidget({ grade, score }: { grade: string; score: number }) {
  return (
    <>
      <S.NutriScoreScale title={`Nutri-Score ${grade} (${score})`}>
        {GRADE_ORDER.map(g => (
          <S.NutriSegment key={g} $active={g === grade} $grade={g}>{g}</S.NutriSegment>
        ))}
      </S.NutriScoreScale>
      <S.NutriScoreValue>{score}</S.NutriScoreValue>
    </>
  );
}

/** Escala Nutri-Score quando há grade (industrializados); senão o IND, se positivo. */
export function NutriScoreDisplay({ nutriScore, nutriScoreGrade }: NutriScoreFields) {
  const score = nutriScore ?? 0;
  if (nutriScoreGrade) return <NutriScoreWidget grade={nutriScoreGrade} score={score} />;
  if (score > 0) return <S.NutriScoreBadge title="Índice de Densidade Nutricional">IND {score}</S.NutriScoreBadge>;
  return null;
}

interface NutritionLabelProps {
  calories: number;
  composition?: string;
  food: string;
  nutrients: Nutrient[];
  onEditClick?: () => void;
  onPropagateClick?: () => void;
  propagating?: boolean;
  quantity: string;
}

export function NutritionLabel({ calories, composition, food, nutrients, onEditClick, onPropagateClick, propagating, quantity }: NutritionLabelProps) {
  return (
    <>
      {composition && <NL.Composition>{composition}</NL.Composition>}
    <NL.Label>
      <S.NutrientLabelTitleRow>
        <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
        <div style={{ alignItems: 'center', display: 'flex' }}>
          {onPropagateClick && (
            <S.NutrientPropagateBtn
              disabled={propagating}
              $loading={propagating}
              onClick={onPropagateClick}
              title="Propagar nutrientes para receitas, refeições e histórico"
            >
              {propagating ? '⏳' : '↺'}
            </S.NutrientPropagateBtn>
          )}
          {onEditClick && (
            <S.NutrientEditPencil onClick={onEditClick} title="Editar nutrientes">✏️</S.NutrientEditPencil>
          )}
        </div>
      </S.NutrientLabelTitleRow>
      <NL.ThinDivider />
      <NL.ServingInfo>
        <strong>{food} — {quantity}</strong>
      </NL.ServingInfo>
      <NL.ThickDivider />

      <NL.CalorieRow>
        <div>
          <NL.CalorieLabel>Total</NL.CalorieLabel>
          <br />
          <NL.CalorieAmount>Calorias</NL.CalorieAmount>
        </div>
        <NL.CalorieAmount>{Math.round(calories)}</NL.CalorieAmount>
      </NL.CalorieRow>
      <NL.MediumDivider />

      <NL.DvHeader>% Valor Diário*</NL.DvHeader>
      <NL.ThinDivider />

      <NutrientTable nutrients={nutrients} />

      <NL.MediumDivider />
      <NL.Footer>
        *Valores Diários baseados em uma dieta de 2.000 kcal.
      </NL.Footer>
    </NL.Label>
    </>
  );
}
