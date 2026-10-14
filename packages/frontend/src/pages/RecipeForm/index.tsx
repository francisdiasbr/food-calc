import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Recipe } from '../../types';
import { useDvMap } from '../../dv/DvContext';
import { scaleNutrients } from '../../utils/quantity';
import CustomSelect from '../../components/CustomSelect/index.js';
import {
  CompositionCard, CompositionModal, CompositionStyles as C, IngredientListView, IngredientPicker,
  NutritionTotalCard, SavedToast, useComposition,
} from '../../components/composition';
import * as S from './styles';
import { useRecipeCategories } from './useRecipeCategories';
import recipesService from '../../services/RecipesService';
import { compressImage } from '../../utils/compressImage';
import { toggleInSet } from '../../utils/sets';

function RecipeForm() {
  const dvMap = useDvMap();
  const { allCategories } = useRecipeCategories();
  const c = useComposition<Recipe>(recipesService, {
    load: 'Erro ao carregar receitas.',
    save: 'Erro ao salvar receita.',
  });
  const [perServingIds, setPerServingIds] = useState<Set<string>>(new Set());

  const [category, setCategory] = useState('');
  const [instructions, setInstructions] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [servings, setServings] = useState(1);
  const [categoryDropdown, setCategoryDropdown] = useState<{ id: string; left: number; top: number } | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!categoryDropdown) return;
    const close = () => setCategoryDropdown(null);
    document.addEventListener('mousedown', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [categoryDropdown]);

  // Campos próprios da receita: vazios ao fechar, preenchidos com a receita ao editar
  const fillRecipeFields = (recipe?: Recipe) => {
    setCategory(recipe?.category || '');
    setImage(recipe?.image || null);
    setInstructions(recipe?.instructions || '');
    setServings(recipe?.servings || 1);
    setUrl(recipe?.url || '');
  };

  const closeModal = () => {
    c.closeModal();
    fillRecipeFields();
  };

  const openEditModal = (recipe: Recipe) => {
    c.openEdit(recipe);
    fillRecipeFields(recipe);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setImage(await compressImage(file));
    } catch {
      c.setError('Erro ao carregar imagem.');
    }
  };

  const handleSubmit = async () => {
    const saved = await c.save({
      category: category || undefined,
      image,
      instructions: instructions.trim(),
      servings,
      url: url.trim() || undefined,
    });
    if (saved) closeModal();
  };

  const toggleCategoryDropdown = (id: string, anchor: HTMLElement) => {
    if (categoryDropdown?.id === id) {
      setCategoryDropdown(null);
      return;
    }
    const rect = anchor.getBoundingClientRect();
    setCategoryDropdown({ id, left: rect.left, top: rect.bottom + 4 });
  };

  const handleCategoryChange = async (id: string, newCategory: string) => {
    c.setItems(prev => prev.map(r => r._id === id ? { ...r, category: newCategory } : r));
    setCategoryDropdown(null);
    try {
      await recipesService.updateCategory(id, newCategory);
    } catch { /* silently fail */ }
  };

  const togglePerServing = (id: string) => setPerServingIds(prev => toggleInSet(prev, id));

  const sortedRecipes = [...c.items].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  function renderRecipe(recipe: Recipe) {
    const isPerServing = perServingIds.has(recipe._id) && recipe.servings > 1;
    const displayNutrients = isPerServing
      ? scaleNutrients(recipe.totalNutrients ?? [], 1 / recipe.servings, dvMap)
      : (recipe.totalNutrients ?? []);
    const displayCalories = isPerServing
      ? Math.round((recipe.totalCalories ?? 0) / recipe.servings)
      : (recipe.totalCalories ?? 0);
    return (
      <CompositionCard
        key={recipe._id}
        badges={
          <S.CategoryBadgeWrapper
            onClick={(e) => { e.stopPropagation(); toggleCategoryDropdown(recipe._id, e.currentTarget); }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <S.CategoryBadge $hasCategory={!!recipe.category}>
              {recipe.category || 'Categoria'}
            </S.CategoryBadge>
          </S.CategoryBadgeWrapper>
        }
        calories={recipe.totalCalories}
        expanded={c.expandedIds.has(recipe._id)}
        kind="receita"
        lead={recipe.image ? (
          <S.RecipeThumb alt={recipe.name} src={recipe.image} />
        ) : (
          <S.RecipeThumbPlaceholder>🍽</S.RecipeThumbPlaceholder>
        )}
        meta={`${recipe.ingredients.length} ingrediente${recipe.ingredients.length !== 1 ? 's' : ''}${recipe.servings > 1 ? ` · ${recipe.servings} porções` : ''}`}
        name={recipe.name}
        onDelete={() => c.remove(recipe._id)}
        onEdit={() => openEditModal(recipe)}
        onToggle={() => c.toggleExpand(recipe._id)}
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
                <S.ServingToggleBtn
                  $active={!isPerServing}
                  onClick={(e) => { e.stopPropagation(); if (isPerServing) togglePerServing(recipe._id); }}
                >
                  Receita inteira
                </S.ServingToggleBtn>
                <S.ServingToggleBtn
                  $active={isPerServing}
                  onClick={(e) => { e.stopPropagation(); if (!isPerServing) togglePerServing(recipe._id); }}
                >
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
        <S.RecipeList>{sortedRecipes.map(renderRecipe)}</S.RecipeList>
      )}

      {c.showModal && (
        <CompositionModal
          onClose={closeModal}
          onSubmit={handleSubmit}
          submitDisabled={c.saving || c.ingredients.length === 0}
          submitLabel={c.saving ? 'Salvando...' : c.editing ? 'Salvar Alterações' : 'Salvar Receita'}
          title={c.editing ? 'Editar Receita' : 'Nova Receita'}
        >
          <C.FormGroup>
            <label htmlFor="recipe-name">Nome da receita</label>
            <input
              id="recipe-name"
              onChange={(e) => c.setName(e.target.value)}
              placeholder="Ex: Bolo de cenoura"
              required
              type="text"
              value={c.name}
            />
          </C.FormGroup>

          <C.FormGroup>
            <label htmlFor="recipe-category">Categoria</label>
            <CustomSelect
              id="recipe-category"
              onChange={setCategory}
              options={allCategories.map(cat => ({ label: cat, value: cat }))}
              placeholder="Sem categoria"
              value={category}
            />
          </C.FormGroup>

          <IngredientPicker
            ingredients={c.ingredients}
            label="Ingredientes"
            onChange={c.setIngredients}
            placeholder="Buscar alimento para adicionar..."
          />

          <C.FormGroup>
            <label htmlFor="recipe-servings">Porções</label>
            <input
              id="recipe-servings"
              min={1}
              onChange={(e) => setServings(Math.max(1, parseInt(e.target.value) || 1))}
              style={{ width: 80 }}
              type="number"
              value={servings}
            />
          </C.FormGroup>

          <C.FormGroup>
            <label htmlFor="recipe-instructions">Modo de preparo</label>
            <textarea
              id="recipe-instructions"
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Descreva o passo a passo..."
              value={instructions}
            />
          </C.FormGroup>

          <C.FormGroup>
            <label htmlFor="recipe-url">Link</label>
            <input
              id="recipe-url"
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              type="url"
              value={url}
            />
          </C.FormGroup>

          <C.FormGroup>
            <label>Foto</label>
            <input
              ref={imageInputRef}
              accept="image/*"
              onChange={handleImageSelect}
              style={{ display: 'none' }}
              type="file"
            />
            {image ? (
              <S.ImagePreview>
                <S.ImagePreviewImage alt={c.name || 'Foto da receita'} src={image} />
                <S.ImagePreviewRemoveButton onClick={() => setImage(null)} title="Remover foto" type="button">
                  &times;
                </S.ImagePreviewRemoveButton>
              </S.ImagePreview>
            ) : (
              <S.ImagePickerButton onClick={() => imageInputRef.current?.click()} type="button">
                + Adicionar foto
              </S.ImagePickerButton>
            )}
          </C.FormGroup>
        </CompositionModal>
      )}

      {categoryDropdown && createPortal(
        <S.CategoryDropdown style={{ left: categoryDropdown.left, top: categoryDropdown.top }}>
          {allCategories.map(cat => (
            <S.CategoryOption
              key={cat}
              $active={c.items.find(r => r._id === categoryDropdown.id)?.category === cat}
              onMouseDown={(e) => { e.stopPropagation(); handleCategoryChange(categoryDropdown.id, cat); }}
            >
              {cat}
            </S.CategoryOption>
          ))}
        </S.CategoryDropdown>,
        document.body
      )}
      <SavedToast visible={c.toastVisible}>Receita salva com sucesso!</SavedToast>
    </C.Container>
  );
}

export default RecipeForm;
