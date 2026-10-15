import { findNutrient } from '../../../nutrition/nutrients';
import * as S from './styles';
import { NutriScoreDisplay } from '../NutritionLabel';
import { FavoriteEntry } from '../../types';

interface Props {
  fav: FavoriteEntry;
  onSelect: (fav: FavoriteEntry) => void;
  selected: boolean;
}

export function FavoriteRow({ fav, onSelect, selected }: Props) {
  const calories = findNutrient(fav.nutrients, 'calories');
  return (
    <S.FavoriteRow>
      <S.FavoriteHeader onClick={() => onSelect(fav)} $selected={selected}>
        <S.FoodNameGroup>
          <S.FoodNameTexts>
            <S.FoodName>{fav.food}</S.FoodName>
            {fav.brand && <S.BrandTag>{fav.brand}</S.BrandTag>}
          </S.FoodNameTexts>
        </S.FoodNameGroup>
        <S.FoodMeta>
          <S.Quantity>{fav.quantity}</S.Quantity>
          <S.CalorieBadge>
            {calories ? Math.round(calories.value) : 0} kcal
          </S.CalorieBadge>
          <S.FoodMetaRight>
            <NutriScoreDisplay nutriScore={fav.nutriScore} nutriScoreGrade={fav.nutriScoreGrade} />
          </S.FoodMetaRight>
        </S.FoodMeta>
      </S.FavoriteHeader>
    </S.FavoriteRow>
  );
}
