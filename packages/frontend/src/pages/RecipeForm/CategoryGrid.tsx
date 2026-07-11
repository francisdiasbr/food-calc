import { useState } from 'react';
import * as S from './styles';
import { UNCATEGORIZED } from './constants';
import { CategoryGroup, CategorySection } from './useRecipeCategories';
import { Recipe } from './types';

interface CategoryGridProps {
  onAdd: (name: string, group: CategoryGroup) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onSelect: (category: string) => void;
  recipes: Recipe[];
  sections: CategorySection[];
}

function CategoryGrid({ onAdd, onDelete, onSelect, recipes, sections }: CategoryGridProps) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [group, setGroup] = useState<CategoryGroup>('outras');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const counts = new Map<string, number>();
  for (const recipe of recipes) {
    const cat = recipe.category || UNCATEGORIZED;
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }

  const submit = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setError('');
    try {
      await onAdd(name.trim(), group);
      setName('');
      setAdding(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar a categoria.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await onDelete(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir a categoria.');
    }
  };

  return (
    <>
      <S.CategoryToolbar>
        {adding ? (
          <S.NewCategoryForm
            onSubmit={(e) => { e.preventDefault(); submit(); }}
          >
            <S.NewCategoryInput
              autoFocus
              placeholder="Nome da categoria"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <S.NewCategorySelect value={group} onChange={(e) => setGroup(e.target.value as CategoryGroup)}>
              <option value="outras">Outras</option>
              <option value="mundo">Receitas do mundo</option>
            </S.NewCategorySelect>
            <S.NewCategoryButton type="submit" disabled={saving || !name.trim()}>
              {saving ? 'Salvando...' : 'Criar'}
            </S.NewCategoryButton>
            <S.CancelButton type="button" onClick={() => { setAdding(false); setName(''); setError(''); }}>
              Cancelar
            </S.CancelButton>
          </S.NewCategoryForm>
        ) : (
          <S.AddCategoryButton onClick={() => setAdding(true)}>+ Nova categoria</S.AddCategoryButton>
        )}
      </S.CategoryToolbar>

      {error && <S.ErrorText>{error}</S.ErrorText>}

      {sections.map(section => {
        const categories = section.group === 'outras' && counts.has(UNCATEGORIZED)
          ? [...section.categories, { name: UNCATEGORIZED, custom: undefined }]
          : section.categories;

        return (
          <S.CategoryGroup key={section.title}>
            <S.CategoryGroupLabel>{section.title}</S.CategoryGroupLabel>
            <S.CategoryGrid>
              {categories.map(({ name: cat, custom }) => {
                const count = counts.get(cat) ?? 0;
                return (
                  <S.CategoryCard key={cat} onClick={() => onSelect(cat)}>
                    <S.CategoryCardName>{cat}</S.CategoryCardName>
                    <S.CategoryCardCount>
                      {count} receita{count !== 1 ? 's' : ''}
                    </S.CategoryCardCount>
                    {custom && count === 0 && (
                      <S.CategoryDelete
                        title="Excluir categoria"
                        onClick={(e) => { e.stopPropagation(); remove(custom._id); }}
                      >
                        &times;
                      </S.CategoryDelete>
                    )}
                  </S.CategoryCard>
                );
              })}
            </S.CategoryGrid>
          </S.CategoryGroup>
        );
      })}
    </>
  );
}

export default CategoryGrid;
