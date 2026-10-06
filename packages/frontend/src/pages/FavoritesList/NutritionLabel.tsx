import { Nutrient } from '../../types';
import NutrientTable from '../../components/NutrientTable/index';
import * as S from './styles';
import * as NL from '../../components/NutritionLookup/styles';
import { GRADE_ORDER } from './constants';

export function NutriScoreWidget({ grade, score }: { grade: string; score: number }) {
  return (
    <>
      <S.NutriScoreScale title={`Nutri-Score ${grade} (${score})`}>
        {GRADE_ORDER.map(g => (
          <S.NutriSegment key={g} $grade={g} $active={g === grade}>{g}</S.NutriSegment>
        ))}
      </S.NutriScoreScale>
      <S.NutriScoreValue>{score}</S.NutriScoreValue>
    </>
  );
}

export function NutritionLabel({ food, quantity, calories, nutrients, composition, onEditClick, onPropagateClick, propagating }: {
  food: string;
  quantity: string;
  calories: number;
  nutrients: Nutrient[];
  composition?: string;
  onEditClick?: () => void;
  onPropagateClick?: () => void;
  propagating?: boolean;
}) {
  return (
    <>
      {composition && <NL.Composition>{composition}</NL.Composition>}
    <NL.Label>
      <S.NutrientLabelTitleRow>
        <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {onPropagateClick && (
            <S.NutrientPropagateBtn
              onClick={onPropagateClick}
              disabled={propagating}
              $loading={propagating}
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
