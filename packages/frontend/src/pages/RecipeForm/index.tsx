import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Nutrient, withCurrentDv } from '../../types';
import { useDvMap } from '../../dv/DvContext';
import QtySelect from '../../components/QtySelect/index.js';
import CustomSelect from '../../components/CustomSelect/index.js';
import NutrientTable from '../../components/NutrientTable/index';
import * as S from './styles';
import CategoryGrid from './CategoryGrid';
import { UNCATEGORIZED } from './constants';
import { useRecipeCategories } from './useRecipeCategories';
import { Favorite, Ingredient, Recipe } from './types';
import { API_BASE } from '../../utils/apiBase';
import { compressImage } from '../../utils/compressImage';


function sumNutrients(allNutrients: Nutrient[][], dvMap: Record<string, number>): Nutrient[] {
  const map = new Map<string, Nutrient>();
  for (const nutrients of allNutrients) {
    for (const n of nutrients) {
      const existing = map.get(n.key);
      const dv = dvMap[n.key] ?? 0;
      if (existing) {
        const value = parseFloat((existing.value + n.value).toFixed(2));
        const percent = dv > 0 ? Math.round((value / dv) * 100) : 0;
        map.set(n.key, { ...existing, value, dv, percent });
      } else {
        const percent = dv > 0 && n.value > 0 ? Math.round((n.value / dv) * 100) : 0;
        map.set(n.key, { ...n, dv, percent });
      }
    }
  }
  return Array.from(map.values());
}

function RecipeForm() {
  const dvMap = useDvMap();
  const { sections, allCategories, addCategory, deleteCategory } = useRecipeCategories();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [perServingIds, setPerServingIds] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [instructions, setInstructions] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [servings, setServings] = useState(1);
  const [saving, setSaving] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [categoryDropdown, setCategoryDropdown] = useState<{ id: string; top: number; left: number } | null>(null);

  const [editingQtyIndex, setEditingQtyIndex] = useState<number | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');

  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/recipes`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setRecipes(data.map((r: any) => ({ ...r, totalNutrients: withCurrentDv(r.totalNutrients || [], dvMap) })));
      } catch {
        setError('Erro ao carregar receitas.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, [API_BASE]);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/favorites`);
        if (res.ok) setFavorites(await res.json());
      } catch { /* ignore */ }
    };
    fetchFavorites();
  }, [API_BASE]);

  useEffect(() => {
    if (!showDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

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

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [showModal]);

  const handleQtySubmit = (index: number, override?: string) => {
    const ing = ingredients[index];
    const newQty = override ?? editQtyValue;
    const oldMatch = ing.quantity.match(/(\d+(?:\.\d+)?)/);
    const newMatch = newQty.match(/(\d+(?:\.\d+)?)/);
    if (!oldMatch || !newMatch) { setEditingQtyIndex(null); return; }
    const oldNum = parseFloat(oldMatch[1]);
    const newNum = parseFloat(newMatch[1]);
    if (oldNum === 0 || newNum === oldNum) { setEditingQtyIndex(null); return; }
    const ratio = newNum / oldNum;
    setIngredients(prev => prev.map((item, i) => {
      if (i !== index) return item;
      return {
        ...item,
        quantity: newQty,
        calories: item.calories * ratio,
        nutrients: item.nutrients.map(n => {
          const value = parseFloat((n.value * ratio).toFixed(2));
          const dv = dvMap[n.key] ?? 0;
          const percent = dv > 0 ? Math.round((value / dv) * 100) : 0;
          return { ...n, value, dv, percent };
        }),
      };
    }));
    setEditingQtyIndex(null);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRecipe(null);
    setName('');
    setCategory('');
    setIngredients([]);
    setInstructions('');
    setUrl('');
    setImage(null);
    setServings(1);
    setSearchQuery('');
    setEditingQtyIndex(null);
  };

  const openNewModal = () => {
    if (selectedCategory && selectedCategory !== UNCATEGORIZED) setCategory(selectedCategory);
    setShowModal(true);
  };

  const openEditModal = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setName(recipe.name);
    setCategory(recipe.category || '');
    setIngredients(recipe.ingredients.map(ing => ({
      food: ing.food,
      quantity: ing.quantity,
      calories: ing.calories ?? 0,
      nutrients: ing.nutrients ?? [],
    })));
    setInstructions(recipe.instructions || '');
    setUrl(recipe.url || '');
    setImage(recipe.image || null);
    setServings(recipe.servings || 1);
    setShowModal(true);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setImage(await compressImage(file));
    } catch {
      setError('Erro ao carregar imagem.');
    }
  };

  const getFilteredFavorites = () => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [...favorites].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
    return favorites.filter(f => f.food.toLowerCase().includes(q));
  };

  const addFavorite = (fav: Favorite) => {
    const cal = fav.nutrients?.find(n => n.key === 'calories');
    setIngredients(prev => [...prev, {
      food: fav.food,
      quantity: fav.quantity,
      calories: cal?.value ?? 0,
      nutrients: fav.nutrients || [],
    }]);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const removeIngredient = (index: number) => {
    setIngredients(prev => prev.filter((_, i) => i !== index));
  };

  const totalCalories = ingredients.reduce((sum, ing) => sum + ing.calories, 0);
  const totalNutrients = ingredients.length > 0
    ? sumNutrients(ingredients.map(ing => ing.nutrients), dvMap)
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || ingredients.length === 0) return;

    const payload = {
      name: name.trim(),
      category: category || undefined,
      ingredients: ingredients.map(ing => ({
        food: ing.food,
        quantity: ing.quantity,
        calories: Math.round(ing.calories),
        nutrients: ing.nutrients,
      })),
      instructions: instructions.trim(),
      url: url.trim() || undefined,
      image,
      servings,
      totalCalories: Math.round(totalCalories),
      totalNutrients,
    };

    setSaving(true);
    try {
      if (editingRecipe) {
        const res = await fetch(`${API_BASE}/api/recipes/${editingRecipe._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to save');
        const saved: Recipe = await res.json();
        setRecipes(prev => prev.map(r => r._id === saved._id ? saved : r));
      } else {
        const res = await fetch(`${API_BASE}/api/recipes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to save');
        const saved: Recipe = await res.json();
        setRecipes(prev => [saved, ...prev]);
      }
      closeModal();
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 2500);
    } catch {
      setError('Erro ao salvar receita.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${API_BASE}/api/recipes/${id}`, { method: 'DELETE' });
      setRecipes(prev => prev.filter(r => r._id !== id));
      setExpandedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch {
      // silently fail
    }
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
    setRecipes(prev => prev.map(r => r._id === id ? { ...r, category: newCategory } : r));
    setCategoryDropdown(null);
    try {
      await fetch(`${API_BASE}/api/recipes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: newCategory }),
      });
    } catch { /* silently fail */ }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePerServing = (id: string) => {
    setPerServingIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const modal = showModal ? createPortal(
    <S.ModalOverlay onClick={closeModal}>
      <S.ModalBox onClick={(e) => e.stopPropagation()}>
        <S.ModalHeader>
          <S.ModalTitle>{editingRecipe ? 'Editar Receita' : 'Nova Receita'}</S.ModalTitle>
          <S.ModalClose onClick={closeModal}>&times;</S.ModalClose>
        </S.ModalHeader>

        <S.Form onSubmit={handleSubmit}>
          <S.FormGroup>
            <label htmlFor="recipe-name">Nome da receita</label>
            <input
              id="recipe-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Bolo de cenoura"
              required
            />
          </S.FormGroup>

          <S.FormGroup>
            <label htmlFor="recipe-category">Categoria</label>
            <CustomSelect
              id="recipe-category"
              value={category}
              onChange={setCategory}
              placeholder="Sem categoria"
              options={allCategories.map(cat => ({ value: cat, label: cat }))}
            />
          </S.FormGroup>

          <S.FormGroup>
            <label>Ingredientes</label>

            {ingredients.map((ing, i) => (
              <S.SelectedItem key={i}>
                <S.SelectedItemInfo>
                  <S.SelectedItemName>{ing.food}</S.SelectedItemName>
                  {editingQtyIndex === i ? (
                    <QtySelect
                      quantity={ing.quantity}
                      onSelect={(qty) => handleQtySubmit(i, qty)}
                      onCancel={() => setEditingQtyIndex(null)}
                    />
                  ) : (
                    <S.SelectedItemQty onClick={() => { setEditingQtyIndex(i); setEditQtyValue(ing.quantity); }}>
                      {ing.quantity}
                    </S.SelectedItemQty>
                  )}
                  <S.IngredientCalorieBadge>{Math.round(ing.calories)} kcal</S.IngredientCalorieBadge>
                </S.SelectedItemInfo>
                <S.RemoveButton type="button" onClick={() => removeIngredient(i)} title="Remover">
                  &times;
                </S.RemoveButton>
              </S.SelectedItem>
            ))}

            <S.AutocompleteWrapper ref={dropdownRef}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Buscar alimento para adicionar..."
                autoComplete="off"
              />
              {showDropdown && (() => {
                const filtered = getFilteredFavorites();
                return filtered.length > 0 ? (
                  <S.Dropdown>
                    {filtered.map(fav => {
                      const cal = fav.nutrients?.find(n => n.key === 'calories');
                      return (
                        <S.DropdownItem key={fav._id} onMouseDown={() => addFavorite(fav)}>
                          <span>{fav.food}</span>
                          <S.DropdownItemMeta>
                            <span>{fav.quantity}</span>
                            {cal && <span>{Math.round(cal.value)} kcal</span>}
                          </S.DropdownItemMeta>
                        </S.DropdownItem>
                      );
                    })}
                  </S.Dropdown>
                ) : searchQuery.trim() ? (
                  <S.Dropdown>
                    <S.DropdownEmpty>Nenhum favorito encontrado</S.DropdownEmpty>
                  </S.Dropdown>
                ) : null;
              })()}
            </S.AutocompleteWrapper>
          </S.FormGroup>

          <S.FormGroup>
            <label htmlFor="recipe-servings">Porções</label>
            <input
              id="recipe-servings"
              type="number"
              min={1}
              value={servings}
              onChange={(e) => setServings(Math.max(1, parseInt(e.target.value) || 1))}
              style={{ width: 80 }}
            />
          </S.FormGroup>

          <S.FormGroup>
            <label htmlFor="recipe-instructions">Modo de preparo</label>
            <textarea
              id="recipe-instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Descreva o passo a passo..."
            />
          </S.FormGroup>

          <S.FormGroup>
            <label htmlFor="recipe-url">Link</label>
            <input
              id="recipe-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
            />
          </S.FormGroup>

          <S.FormGroup>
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
                <S.ImagePreviewImage src={image} alt={name || 'Foto da receita'} />
                <S.ImagePreviewRemoveButton type="button" onClick={() => setImage(null)} title="Remover foto">
                  &times;
                </S.ImagePreviewRemoveButton>
              </S.ImagePreview>
            ) : (
              <S.ImagePickerButton type="button" onClick={() => imageInputRef.current?.click()}>
                + Adicionar foto
              </S.ImagePickerButton>
            )}
          </S.FormGroup>

          <S.SubmitButton type="submit" disabled={saving || ingredients.length === 0}>
            {saving ? 'Salvando...' : editingRecipe ? 'Salvar Alterações' : 'Salvar Receita'}
          </S.SubmitButton>
        </S.Form>
      </S.ModalBox>
    </S.ModalOverlay>,
    document.body
  ) : null;

  function renderRecipeList(list: Recipe[]) {
    return (
      <S.RecipeList>
        {list.map(recipe => {
          const expanded = expandedIds.has(recipe._id);
          const isPerServing = perServingIds.has(recipe._id) && recipe.servings > 1;
          const displayNutrients = isPerServing
            ? (recipe.totalNutrients ?? []).map(n => {
                const value = parseFloat((n.value / recipe.servings).toFixed(2));
                const dv = dvMap[n.key] ?? 0;
                return { ...n, value, percent: dv > 0 ? Math.round((value / dv) * 100) : 0 };
              })
            : (recipe.totalNutrients ?? []);
          const displayCalories = isPerServing
            ? Math.round((recipe.totalCalories ?? 0) / recipe.servings)
            : (recipe.totalCalories ?? 0);
          return (
            <S.RecipeCard key={recipe._id}>
              <S.RecipeHeader onClick={() => toggleExpand(recipe._id)}>
                {recipe.image ? (
                  <S.RecipeThumb src={recipe.image} alt={recipe.name} />
                ) : (
                  <S.RecipeThumbPlaceholder>🍽</S.RecipeThumbPlaceholder>
                )}
                <S.RecipeName>{recipe.name}</S.RecipeName>
                <S.RecipeMeta>
                  {recipe.ingredients.length} ingrediente{recipe.ingredients.length !== 1 ? 's' : ''}
                  {recipe.servings > 1 && ` · ${recipe.servings} porções`}
                </S.RecipeMeta>
                <S.CategoryBadgeWrapper
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => { e.stopPropagation(); toggleCategoryDropdown(recipe._id, e.currentTarget); }}
                >
                  <S.CategoryBadge $hasCategory={!!recipe.category}>
                    {recipe.category || 'Categoria'}
                  </S.CategoryBadge>
                </S.CategoryBadgeWrapper>
                {recipe.totalCalories != null && recipe.totalCalories > 0 && (
                  <S.RecipeCalorieBadge>{recipe.totalCalories} kcal</S.RecipeCalorieBadge>
                )}
                <S.EditButton
                  onClick={(e) => { e.stopPropagation(); openEditModal(recipe); }}
                  title="Editar receita"
                >
                  ✎
                </S.EditButton>
                <S.DeleteButton
                  onClick={(e) => { e.stopPropagation(); handleDelete(recipe._id); }}
                  title="Excluir receita"
                >
                  &times;
                </S.DeleteButton>
                <S.ChevronIcon $expanded={expanded}>&#9660;</S.ChevronIcon>
              </S.RecipeHeader>
              <S.ExpandedContent $expanded={expanded}>
                <S.RecipeDetails>
                  {recipe.image && <S.RecipeImage src={recipe.image} alt={recipe.name} />}
                  {recipe.totalNutrients && recipe.totalNutrients.length > 0 && (
                    <S.NutritionCard $highlight>
                      <S.NutritionCardHeader>
                        <S.NutritionCardTitle>
                          {isPerServing ? `Por Porção (1/${recipe.servings})` : 'Total da Receita'}
                        </S.NutritionCardTitle>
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
                        <S.NutritionCardCalories>{displayCalories} kcal</S.NutritionCardCalories>
                      </S.NutritionCardHeader>
                      <S.NutritionCardBody>
                        <NutrientTable nutrients={displayNutrients} />
                      </S.NutritionCardBody>
                    </S.NutritionCard>
                  )}
                  <div>
                    <S.SectionTitle>Ingredientes</S.SectionTitle>
                    <S.IngredientList>
                      {recipe.ingredients.map((ing, i) => (
                        <S.IngredientItem key={i}>
                          {ing.food} — <span>{ing.quantity}</span>
                          {ing.calories != null && ing.calories > 0 && (
                            <S.IngredientCalorieBadge>{ing.calories} kcal</S.IngredientCalorieBadge>
                          )}
                        </S.IngredientItem>
                      ))}
                    </S.IngredientList>
                  </div>
                  {recipe.instructions && (
                    <div>
                      <S.SectionTitle>Modo de Preparo</S.SectionTitle>
                      <S.Instructions>{recipe.instructions}</S.Instructions>
                    </div>
                  )}
                  {recipe.url && (
                    <S.RecipeLink href={recipe.url} target="_blank" rel="noopener noreferrer">
                      ▶ Ver receita
                    </S.RecipeLink>
                  )}
                </S.RecipeDetails>
              </S.ExpandedContent>
            </S.RecipeCard>
          );
        })}
      </S.RecipeList>
    );
  }

  const categoryRecipes = selectedCategory
    ? recipes.filter(r => (r.category || UNCATEGORIZED) === selectedCategory)
    : [];

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      {selectedCategory && (
        <S.CategoryHeader>
          <S.BackButton onClick={() => setSelectedCategory(null)}>← Voltar</S.BackButton>
          <S.CategoryTitle>{selectedCategory}</S.CategoryTitle>
        </S.CategoryHeader>
      )}

      <S.NewRecipeButton onClick={openNewModal}>
        + Nova Receita
      </S.NewRecipeButton>

      {loading ? (
        <S.EmptyText>Carregando receitas...</S.EmptyText>
      ) : !selectedCategory ? (
        <CategoryGrid
          recipes={recipes}
          sections={sections}
          onSelect={setSelectedCategory}
          onAdd={addCategory}
          onDelete={deleteCategory}
        />
      ) : categoryRecipes.length === 0 ? (
        <S.EmptyText>Nenhuma receita nesta categoria.</S.EmptyText>
      ) : (
        renderRecipeList(categoryRecipes)
      )}

      {modal}
      {categoryDropdown && createPortal(
        <S.CategoryDropdown style={{ top: categoryDropdown.top, left: categoryDropdown.left }}>
          {allCategories.map(cat => (
            <S.CategoryOption
              key={cat}
              $active={recipes.find(r => r._id === categoryDropdown.id)?.category === cat}
              onMouseDown={(e) => { e.stopPropagation(); handleCategoryChange(categoryDropdown.id, cat); }}
            >
              {cat}
            </S.CategoryOption>
          ))}
        </S.CategoryDropdown>,
        document.body
      )}
      {createPortal(
        <S.Toast $visible={toastVisible}>Receita salva com sucesso!</S.Toast>,
        document.body
      )}
    </S.Container>
  );
}

export default RecipeForm;
