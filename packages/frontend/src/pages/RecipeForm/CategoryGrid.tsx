import * as S from './styles';
import { RECIPE_CATEGORIES, UNCATEGORIZED } from './constants';
import { Recipe } from './types';

interface CategoryGridProps {
  onSelect: (category: string) => void;
  recipes: Recipe[];
}

function CategoryGrid({ onSelect, recipes }: CategoryGridProps) {
  const counts = new Map<string, number>();
  for (const recipe of recipes) {
    const cat = recipe.category || UNCATEGORIZED;
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }

  const categories: string[] = [...RECIPE_CATEGORIES];
  if (counts.has(UNCATEGORIZED)) categories.push(UNCATEGORIZED);

  return (
    <S.CategoryGrid>
      {categories.map(cat => {
        const count = counts.get(cat) ?? 0;
        return (
          <S.CategoryCard key={cat} onClick={() => onSelect(cat)}>
            <S.CategoryCardName>{cat}</S.CategoryCardName>
            <S.CategoryCardCount>
              {count} receita{count !== 1 ? 's' : ''}
            </S.CategoryCardCount>
          </S.CategoryCard>
        );
      })}
    </S.CategoryGrid>
  );
}

export default CategoryGrid;
