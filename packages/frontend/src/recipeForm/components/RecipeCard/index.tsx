import { useState } from 'react';
import { CompositionCard, CompositionStyles as C, IngredientListView, NutritionTotalCard } from '../../../component/composition';
import { scaleNutrients } from '../../../nutrition/quantity';
import { useDvMap } from '../../../profile/ProfileContext';
import * as S from './styles';
import { Recipe } from '../../types';

interface Props {
  expanded: boolean;
  /** Abre o menu de categoria ancorado no selo. */
  onCategoryClick: (anchor: HTMLElement) => void;
  onDelete: () => void;
  onEdit: () => void;
  onToggle: () => void;
  recipe: Recipe;
}

/** Cartão da receita: foto, categoria, totais (inteira ou por porção), ingredientes, preparo e link. */
export function RecipeCard({ expanded, onCategoryClick, onDelete, onEdit, onToggle, recipe }: Props) {
  const dvMap = useDvMap();
  const [perServing, setPerServing] = useState(false);

  const isPerServing = perServing && recipe.servings > 1;
  const displayNutrients = isPerServing
    ? scaleNutrients(recipe.totalNutrients ?? [], 1 / recipe.servings, dvMap)
    : (recipe.totalNutrients ?? []);
  const displayCalories = isPerServing
    ? Math.round((recipe.totalCalories ?? 0) / recipe.servings)
    : (recipe.totalCalories ?? 0);

  return (
    <CompositionCard
      badges={
        <S.CategoryBadgeWrapper
          onClick={(e) => { e.stopPropagation(); onCategoryClick(e.currentTarget); }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <S.CategoryBadge $hasCategory={!!recipe.category}>
            {recipe.category || 'Categoria'}
          </S.CategoryBadge>
        </S.CategoryBadgeWrapper>
      }
      calories={recipe.totalCalories}
      expanded={expanded}
      kind="receita"
      lead={recipe.image ? (
        <S.RecipeThumb alt={recipe.name} src={recipe.image} />
      ) : (
        <S.RecipeThumbPlaceholder>🍽</S.RecipeThumbPlaceholder>
      )}
      meta={`${recipe.ingredients.length} ingrediente${recipe.ingredients.length !== 1 ? 's' : ''}${recipe.servings > 1 ? ` · ${recipe.servings} porções` : ''}`}
      name={recipe.name}
      onDelete={onDelete}
      onEdit={onEdit}
      onToggle={onToggle}
    >
      {recipe.image && <S.RecipeImage alt={recipe.name} src={recipe.image} />}
      {recipe.totalNutrients && recipe.totalNutrients.length > 0 && (
        <NutritionTotalCard
          calories={displayCalories}
          nutrients={displayNutrients}
          title={isPerServing ? `Por Porção (1/${recipe.servings})` : 'Total da Receita'}
        >
          {recipe.servings > 1 && (
            <S.ServingToggle>
              <S.ServingToggleBtn $active={!isPerServing} onClick={(e) => { e.stopPropagation(); setPerServing(false); }}>
                Receita inteira
              </S.ServingToggleBtn>
              <S.ServingToggleBtn $active={isPerServing} onClick={(e) => { e.stopPropagation(); setPerServing(true); }}>
                Por porção
              </S.ServingToggleBtn>
            </S.ServingToggle>
          )}
        </NutritionTotalCard>
      )}
      <IngredientListView ingredients={recipe.ingredients} title="Ingredientes" />
      {recipe.instructions && (
        <div>
          <C.SectionTitle>Modo de Preparo</C.SectionTitle>
          <S.Instructions>{recipe.instructions}</S.Instructions>
        </div>
      )}
      {recipe.url && (
        <S.RecipeLink href={recipe.url} rel="noopener noreferrer" target="_blank">
          ▶ Ver receita
        </S.RecipeLink>
      )}
    </CompositionCard>
  );
}
