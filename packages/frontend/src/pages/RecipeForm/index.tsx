import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Recipe } from '../../types';
import { useDvMap } from '../../dv/DvContext';
import { scaleNutrients } from '../../utils/quantity';
import CustomSelect from '../../components/CustomSelect/index.js';
import {
  CompositionCard, CompositionModal, CompositionStyles as C, IngredientListView, IngredientPicker,
  NutritionTotalCard, SavedToast, toggleInSet, useComposition,
} from '../../components/composition';
import * as S from './styles';
import { useRecipeCategories } from './useRecipeCategories';
import { api } from '../../utils/api';
import { compressImage } from '../../utils/compressImage';

function RecipeForm() {
  const dvMap = useDvMap();
  const { allCategories } = useRecipeCategories();
  const c = useComposition<Recipe>('/api/recipes', {
    load: 'Erro ao carregar receitas.',
    save: 'Erro ao salvar receita.',
  });
  const [perServingIds, setPerServingIds] = useState<Set<string>>(new Set());

  const [category, setCategory] = useState('');
  const [instructions, setInstructions] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [servings, setServings] = useState(1);
  const [categoryDropdown, setCategoryDropdown] = useState<{ id: string; top: number; left: number } | null>(null);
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

  const closeModal = () => {
    c.closeModal();
    setCategory('');
    setInstructions('');
    setUrl('');
    setImage(null);
    setServings(1);
  };

  const openEditModal = (recipe: Recipe) => {
    c.openEdit(recipe);
    setCategory(recipe.category || '');
    setInstructions(recipe.instructions || '');
    setUrl(recipe.url || '');
    setImage(recipe.image || null);
    setServings(recipe.servings || 1);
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
      instructions: instructions.trim(),
      url: url.trim() || undefined,
      image,
      servings,
    });
    if (saved) closeModal();
  };

  const toggleCategoryDropdown = (id: string, anchor: HTMLElement) => {
    if (categoryDropdown?.id === id) {
      setCategoryDropdown(null);
      return;
    }
    const rect = anchor.getBoundingClientRect();
    setCategoryDropdown({ id, top: rect.bottom + 4, left: rect.left });
  };

  const handleCategoryChange = async (id: string, newCategory: string) => {
    c.setItems(prev => prev.map(r => r._id === id ? { ...r, category: newCategory } : r));
    setCategoryDropdown(null);
    try {
      await api.patch(`/api/recipes/${id}`, { category: newCategory });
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
        kind="receita"
        name={recipe.name}
        meta={`${recipe.ingredients.length} ingrediente${recipe.ingredients.length !== 1 ? 's' : ''}${recipe.servings > 1 ? ` · ${recipe.servings} porções` : ''}`}
        calories={recipe.totalCalories}
        expanded={c.expandedIds.has(recipe._id)}
        onToggle={() => c.toggleExpand(recipe._id)}
        onEdit={() => openEditModal(recipe)}
        onDelete={() => c.remove(recipe._id)}
        lead={recipe.image ? (
          <S.RecipeThumb src={recipe.image} alt={recipe.name} />
        ) : (
          <S.RecipeThumbPlaceholder>🍽</S.RecipeThumbPlaceholder>
        )}
        badges={
          <S.CategoryBadgeWrapper
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); toggleCategoryDropdown(recipe._id, e.currentTarget); }}
          >
            <S.CategoryBadge $hasCategory={!!recipe.category}>
              {recipe.category || 'Categoria'}
            </S.CategoryBadge>
          </S.CategoryBadgeWrapper>
        }
      >
        {recipe.image && <S.RecipeImage src={recipe.image} alt={recipe.name} />}
        {recipe.totalNutrients && recipe.totalNutrients.length > 0 && (
          <NutritionTotalCard
            title={isPerServing ? `Por Porção (1/${recipe.servings})` : 'Total da Receita'}
            calories={displayCalories}
            nutrients={displayNutrients}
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
        <IngredientListView title="Ingredientes" ingredients={recipe.ingredients} />
        {recipe.instructions && (
          <div>
            <C.SectionTitle>Modo de Preparo</C.SectionTitle>
            <S.Instructions>{recipe.instructions}</S.Instructions>
          </div>
        )}
        {recipe.url && (
          <S.RecipeLink href={recipe.url} target="_blank" rel="noopener noreferrer">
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
          title={c.editing ? 'Editar Receita' : 'Nova Receita'}
          submitLabel={c.saving ? 'Salvando...' : c.editing ? 'Salvar Alterações' : 'Salvar Receita'}
          submitDisabled={c.saving || c.ingredients.length === 0}
          onClose={closeModal}
          onSubmit={handleSubmit}
        >
          <C.FormGroup>
            <label htmlFor="recipe-name">Nome da receita</label>
            <input
              id="recipe-name"
              type="text"
              value={c.name}
              onChange={(e) => c.setName(e.target.value)}
              placeholder="Ex: Bolo de cenoura"
              required
            />
          </C.FormGroup>

          <C.FormGroup>
            <label htmlFor="recipe-category">Categoria</label>
            <CustomSelect
              id="recipe-category"
              value={category}
              onChange={setCategory}
              placeholder="Sem categoria"
              options={allCategories.map(cat => ({ value: cat, label: cat }))}
            />
          </C.FormGroup>

          <IngredientPicker
            label="Ingredientes"
            placeholder="Buscar alimento para adicionar..."
            ingredients={c.ingredients}
            onChange={c.setIngredients}
          />

          <C.FormGroup>
            <label htmlFor="recipe-servings">Porções</label>
            <input
              id="recipe-servings"
              type="number"
              min={1}
              value={servings}
              onChange={(e) => setServings(Math.max(1, parseInt(e.target.value) || 1))}
              style={{ width: 80 }}
            />
          </C.FormGroup>

          <C.FormGroup>
            <label htmlFor="recipe-instructions">Modo de preparo</label>
            <textarea
              id="recipe-instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Descreva o passo a passo..."
            />
          </C.FormGroup>

          <C.FormGroup>
            <label htmlFor="recipe-url">Link</label>
            <input
              id="recipe-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
            />
          </C.FormGroup>

          <C.FormGroup>
            <label>Foto</label>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              style={{ display: 'none' }}
            />
            {image ? (
              <S.ImagePreview>
                <S.ImagePreviewImage src={image} alt={c.name || 'Foto da receita'} />
                <S.ImagePreviewRemoveButton type="button" onClick={() => setImage(null)} title="Remover foto">
                  &times;
                </S.ImagePreviewRemoveButton>
              </S.ImagePreview>
            ) : (
              <S.ImagePickerButton type="button" onClick={() => imageInputRef.current?.click()}>
                + Adicionar foto
              </S.ImagePickerButton>
            )}
          </C.FormGroup>
        </CompositionModal>
      )}

      {categoryDropdown && createPortal(
        <S.CategoryDropdown style={{ top: categoryDropdown.top, left: categoryDropdown.left }}>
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
