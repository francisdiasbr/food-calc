import { useCallback, useState } from 'react';
import { useToast } from '../app/toast';
import { CompositionStyles as C, useComposition } from '../component/composition';
import { CategoryMenu } from './components/CategoryMenu';
import { RecipeCard } from './components/RecipeCard';
import { RecipeModal } from './components/RecipeModal';
import recipesService from './service/RecipesService';
import * as S from './styles';
import { Recipe } from './types';
import { useRecipeCategories } from './useRecipeCategories';
import { useRecipeFields } from './useRecipeFields';

/** Aba Receitas: lista em ordem alfabética, menu de categoria por cartão e modal de criar/editar. */
function RecipeForm() {
  const { allCategories } = useRecipeCategories();
  const c = useComposition<Recipe>(recipesService, {
    load: 'Erro ao carregar receitas.',
    remove: 'Não foi possível excluir a receita.',
    save: 'Erro ao salvar receita.',
    saved: 'Receita salva com sucesso!',
  });
  const fields = useRecipeFields();
  const toast = useToast();
  // Menu de categoria aberto: a receita e a posição do selo na tela
  const [categoryMenu, setCategoryMenu] = useState<{ id: string; left: number; top: number } | null>(null);
  const closeCategoryMenu = useCallback(() => setCategoryMenu(null), []);

  const closeModal = () => {
    c.closeModal();
    fields.fill();
  };

  const openEditModal = (recipe: Recipe) => {
    c.openEdit(recipe);
    fields.fill(recipe);
  };

  const handleSubmit = async () => {
    if (await c.save(fields.extra())) closeModal();
  };

  const toggleCategoryMenu = (id: string, anchor: HTMLElement) => {
    if (categoryMenu?.id === id) {
      setCategoryMenu(null);
      return;
    }
    const rect = anchor.getBoundingClientRect();
    setCategoryMenu({ id, left: rect.left, top: rect.bottom + 4 });
  };

  // Otimista: troca na tela e grava; se falhar, volta a categoria anterior e avisa
  const handleCategoryChange = async (id: string, category: string) => {
    const previous = c.items.find(r => r._id === id)?.category;
    c.setItems(prev => prev.map(r => r._id === id ? { ...r, category } : r));
    setCategoryMenu(null);
    try {
      await recipesService.updateCategory(id, category);
    } catch {
      c.setItems(prev => prev.map(r => r._id === id ? { ...r, category: previous } : r));
      toast.error('Não foi possível trocar a categoria da receita.');
    }
  };

  const sortedRecipes = [...c.items].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  return (
    <C.Container>
      {c.error && <C.ErrorText>{c.error}</C.ErrorText>}

      <C.NewButton onClick={c.openNew}>
        + Nova Receita
      </C.NewButton>

      {c.loading ? (
        <C.EmptyText>Carregando receitas...</C.EmptyText>
      ) : c.items.length === 0 ? (
        <C.EmptyText>Nenhuma receita cadastrada.</C.EmptyText>
      ) : (
        <S.RecipeList>
          {sortedRecipes.map(recipe => (
            <RecipeCard
              key={recipe._id}
              expanded={c.expandedIds.has(recipe._id)}
              onCategoryClick={(anchor) => toggleCategoryMenu(recipe._id, anchor)}
              onDelete={() => c.remove(recipe._id)}
              onEdit={() => openEditModal(recipe)}
              onToggle={() => c.toggleExpand(recipe._id)}
              recipe={recipe}
            />
          ))}
        </S.RecipeList>
      )}

      {c.showModal && (
        <RecipeModal categories={allCategories} composition={c} fields={fields} onClose={closeModal} onSubmit={handleSubmit} />
      )}

      {categoryMenu && (
        <CategoryMenu
          activeCategory={c.items.find(r => r._id === categoryMenu.id)?.category}
          categories={allCategories}
          left={categoryMenu.left}
          onClose={closeCategoryMenu}
          onSelect={(cat) => handleCategoryChange(categoryMenu.id, cat)}
          top={categoryMenu.top}
        />
      )}
    </C.Container>
  );
}

export default RecipeForm;
