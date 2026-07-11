import * as S from './styles';
import { CATEGORY_GROUPS, UNCATEGORIZED } from './constants';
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

  const groups = CATEGORY_GROUPS.map(group => ({
    ...group,
    categories: group.title === 'Outras' && counts.has(UNCATEGORIZED)
      ? [...group.categories, UNCATEGORIZED]
      : group.categories,
  }));

  return (
    <>
      {groups.map(group => (
        <S.CategoryGroup key={group.title}>
          <S.CategoryGroupLabel>{group.title}</S.CategoryGroupLabel>
          <S.CategoryGrid>
            {group.categories.map(cat => {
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
        </S.CategoryGroup>
      ))}
    </>
  );
}

export default CategoryGrid;
