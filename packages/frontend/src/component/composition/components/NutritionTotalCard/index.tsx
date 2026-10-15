import { ReactNode } from 'react';
import { Nutrient } from '../../../../types';
import NutrientTable from '../../../NutrientTable';
import * as S from './styles';

/** Cartão com o total nutricional; `children` entra no cabeçalho (ex.: alternador por porção). */
export function NutritionTotalCard({ calories, children, nutrients, title }: {
  calories: number;
  children?: ReactNode;
  nutrients: Nutrient[];
  title: string;
}) {
  return (
    <S.NutritionCard>
      <S.NutritionCardHeader>
        <S.NutritionCardTitle>{title}</S.NutritionCardTitle>
        {children}
        <S.CalorieBadge>{calories} kcal</S.CalorieBadge>
      </S.NutritionCardHeader>
      <S.NutritionCardBody>
        <NutrientTable nutrients={nutrients} />
      </S.NutritionCardBody>
    </S.NutritionCard>
  );
}
