import { Ingredient } from '../../../../types';
import * as S from './styles';

/** Lista de ingredientes (nome, quantidade e calorias) dentro do cartão expandido. */
export function IngredientListView({ ingredients, title }: { ingredients: Ingredient[]; title: string }) {
  return (
    <div>
      <S.SectionTitle>{title}</S.SectionTitle>
      <S.IngredientList>
        {ingredients.map((ing, i) => (
          <S.IngredientItem key={i}>
            {ing.food} — <span>{ing.quantity}</span>
            {ing.calories != null && ing.calories > 0 && (
              <S.IngredientCalorieBadge>{ing.calories} kcal</S.IngredientCalorieBadge>
            )}
          </S.IngredientItem>
        ))}
      </S.IngredientList>
    </div>
  );
}
