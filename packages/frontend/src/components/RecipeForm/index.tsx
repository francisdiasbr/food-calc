import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Nutrient, withCurrentDv } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import * as S from './styles';

const DV_MAP = Object.fromEntries(NUTRIENT_DEFS.map(d => [d.key, d.dv]));

interface Ingredient {
  food: string;
  quantity: string;
  calories: number;
  nutrients: Nutrient[];
}

interface Favorite {
  _id: string;
  food: string;
  quantity: string;
  nutrients: Nutrient[];
}

interface Recipe {
  _id: string;
  name: string;
  category?: string;
  ingredients: Ingredient[];
  instructions: string;
  servings: number;
  totalCalories?: number;
  totalNutrients?: Nutrient[];
  createdAt: string;
}

const RECIPE_CATEGORIES = [
  'Doces Fit', 'Salgados Fit', 'Doces', 'Basics',
];

const boldKeys = new Set(['water', 'protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'omega3', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);
const redKeys = new Set(['fat', 'saturatedFat', 'transFat', 'sugar', 'addedSugar']);

function sumNutrients(allNutrients: Nutrient[][]): Nutrient[] {
  const map = new Map<string, Nutrient>();
  for (const nutrients of allNutrients) {
    for (const n of nutrients) {
      const existing = map.get(n.key);
      const dv = DV_MAP[n.key] ?? 0;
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

const formatValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

function RecipeForm() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [perServingIds, setPerServingIds] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [instructions, setInstructions] = useState('');
  const [servings, setServings] = useState(1);
  const [saving, setSaving] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [categoryDropdownId, setCategoryDropdownId] = useState<string | null>(null);

  const [editingQtyIndex, setEditingQtyIndex] = useState<number | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');

  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const res = await fetch(`${base}/api/recipes`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setRecipes(data.map((r: any) => ({ ...r, totalNutrients: withCurrentDv(r.totalNutrients || [], DV_MAP) })));
      } catch {
        setError('Erro ao carregar receitas.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, [base]);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await fetch(`${base}/api/favorites`);
        if (res.ok) setFavorites(await res.json());
      } catch { /* ignore */ }
    };
    fetchFavorites();
  }, [base]);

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
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [showModal]);

  const handleQtySubmit = (index: number) => {
    const ing = ingredients[index];
    const oldMatch = ing.quantity.match(/(\d+(?:\.\d+)?)/);
    const newMatch = editQtyValue.match(/(\d+(?:\.\d+)?)/);
    if (!oldMatch || !newMatch) { setEditingQtyIndex(null); return; }
    const oldNum = parseFloat(oldMatch[1]);
    const newNum = parseFloat(newMatch[1]);
    if (oldNum === 0 || newNum === oldNum) { setEditingQtyIndex(null); return; }
    const ratio = newNum / oldNum;
    setIngredients(prev => prev.map((item, i) => {
      if (i !== index) return item;
      return {
        ...item,
        quantity: editQtyValue,
        calories: item.calories * ratio,
        nutrients: item.nutrients.map(n => {
          const value = parseFloat((n.value * ratio).toFixed(2));
          const dv = DV_MAP[n.key] ?? 0;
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
    setServings(1);
    setSearchQuery('');
    setEditingQtyIndex(null);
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
    setServings(recipe.servings || 1);
    setShowModal(true);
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
    ? sumNutrients(ingredients.map(ing => ing.nutrients))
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
      servings,
      totalCalories: Math.round(totalCalories),
      totalNutrients,
    };

    setSaving(true);
    try {
      if (editingRecipe) {
        const res = await fetch(`${base}/api/recipes/${editingRecipe._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to save');
        const saved: Recipe = await res.json();
        setRecipes(prev => prev.map(r => r._id === saved._id ? saved : r));
      } else {
        const res = await fetch(`${base}/api/recipes`, {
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
      await fetch(`${base}/api/recipes/${id}`, { method: 'DELETE' });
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

  const handleCategoryChange = async (id: string, newCategory: string) => {
    setRecipes(prev => prev.map(r => r._id === id ? { ...r, category: newCategory } : r));
    setCategoryDropdownId(null);
    try {
      await fetch(`${base}/api/recipes/${id}`, {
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
    <S.ModalOverlay onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
      <S.ModalBox>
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
            <select
              id="recipe-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ border: '1px solid #cbd5e1', borderRadius: 8, fontFamily: 'inherit', fontSize: '0.9rem', padding: '10px 14px' }}
            >
              <option value="">Sem categoria</option>
              {RECIPE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </S.FormGroup>

          <S.FormGroup>
            <label>Ingredientes</label>

            {ingredients.map((ing, i) => (
              <S.SelectedItem key={i}>
                <S.SelectedItemInfo>
                  <S.SelectedItemName>{ing.food}</S.SelectedItemName>
                  {editingQtyIndex === i ? (
                    <S.EditQtyInput
                      type="text"
                      value={editQtyValue}
                      onChange={(e) => setEditQtyValue(e.target.value)}
                      onBlur={() => handleQtySubmit(i)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleQtySubmit(i); } }}
                      autoFocus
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

          {totalNutrients.length > 0 && (
            <>
              <S.NutritionCard $highlight>
                <S.NutritionCardHeader>
                  <S.NutritionCardTitle>Total da Receita</S.NutritionCardTitle>
                  <S.NutritionCardCalories>{Math.round(totalCalories)} kcal</S.NutritionCardCalories>
                </S.NutritionCardHeader>
                <S.NutritionCardBody>
                  {totalNutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
                    const isBold = boldKeys.has(n.key);
                    const isIndent = indentKeys.has(n.key);
                    const isFat = redKeys.has(n.key);
                    const over30 = n.percent > 30;
                    return (
                      <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold} $green={over30 && !isFat} $red={over30 && isFat}>
                        <span>{n.label} {formatValue(n)}</span>
                        <span>{n.percent > 0 ? `${n.percent}%` : n.dv > 0 ? '0%' : '-'}</span>
                      </S.NutrientRow>
                    );
                  })}
                </S.NutritionCardBody>
              </S.NutritionCard>

              {servings > 1 && (
                <S.NutritionCard>
                  <S.NutritionCardHeader>
                    <S.NutritionCardTitle>Por Porção (1/{servings})</S.NutritionCardTitle>
                    <S.NutritionCardCalories>{Math.round(totalCalories / servings)} kcal</S.NutritionCardCalories>
                  </S.NutritionCardHeader>
                  <S.NutritionCardBody>
                    {totalNutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
                      const perServing = { ...n, value: parseFloat((n.value / servings).toFixed(2)) };
                      const psDv = DV_MAP[n.key] ?? 0;
                      perServing.percent = psDv > 0 ? Math.round((perServing.value / psDv) * 100) : 0;
                      const isBold = boldKeys.has(n.key);
                      const isIndent = indentKeys.has(n.key);
                      const isFat = redKeys.has(n.key);
                      const over30 = perServing.percent > 30;
                      return (
                        <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold} $green={over30 && !isFat} $red={over30 && isFat}>
                          <span>{n.label} {formatValue(perServing)}</span>
                          <span>{perServing.percent > 0 ? `${perServing.percent}%` : n.dv > 0 ? '0%' : '-'}</span>
                        </S.NutrientRow>
                      );
                    })}
                  </S.NutritionCardBody>
                </S.NutritionCard>
              )}
            </>
          )}

          <S.FormGroup>
            <label htmlFor="recipe-instructions">Modo de preparo</label>
            <textarea
              id="recipe-instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Descreva o passo a passo..."
            />
          </S.FormGroup>

          <S.SubmitButton type="submit" disabled={saving || ingredients.length === 0}>
            {saving ? 'Salvando...' : editingRecipe ? 'Salvar Alterações' : 'Salvar Receita'}
          </S.SubmitButton>
        </S.Form>
      </S.ModalBox>
    </S.ModalOverlay>,
    document.body
  ) : null;

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <S.NewRecipeButton onClick={() => setShowModal(true)}>
        + Nova Receita
      </S.NewRecipeButton>

      {loading ? (
        <S.EmptyText>Carregando receitas...</S.EmptyText>
      ) : recipes.length === 0 ? (
        <S.EmptyText>Nenhuma receita salva.</S.EmptyText>
      ) : (
        recipes.map(recipe => {
          const expanded = expandedIds.has(recipe._id);
          const isPerServing = perServingIds.has(recipe._id) && recipe.servings > 1;
          const displayNutrients = isPerServing
            ? (recipe.totalNutrients ?? []).map(n => {
                const value = parseFloat((n.value / recipe.servings).toFixed(2));
                const dv = DV_MAP[n.key] ?? 0;
                return { ...n, value, percent: dv > 0 ? Math.round((value / dv) * 100) : 0 };
              })
            : (recipe.totalNutrients ?? []);
          const displayCalories = isPerServing
            ? Math.round((recipe.totalCalories ?? 0) / recipe.servings)
            : (recipe.totalCalories ?? 0);
          return (
            <S.RecipeCard key={recipe._id}>
              <S.RecipeHeader onClick={() => toggleExpand(recipe._id)}>
                <S.RecipeName>{recipe.name}</S.RecipeName>
                <S.RecipeMeta>
                  {recipe.ingredients.length} ingrediente{recipe.ingredients.length !== 1 ? 's' : ''}
                  {recipe.servings > 1 && ` · ${recipe.servings} porções`}
                </S.RecipeMeta>
                <S.CategoryBadgeWrapper onClick={(e) => { e.stopPropagation(); setCategoryDropdownId(categoryDropdownId === recipe._id ? null : recipe._id); }}>
                  <S.CategoryBadge $hasCategory={!!recipe.category}>
                    {recipe.category || 'Categoria'}
                  </S.CategoryBadge>
                  {categoryDropdownId === recipe._id && (
                    <S.CategoryDropdown>
                      {RECIPE_CATEGORIES.map(cat => (
                        <S.CategoryOption
                          key={cat}
                          $active={recipe.category === cat}
                          onMouseDown={(e) => { e.stopPropagation(); handleCategoryChange(recipe._id, cat); }}
                        >
                          {cat}
                        </S.CategoryOption>
                      ))}
                    </S.CategoryDropdown>
                  )}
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
                        {displayNutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
                          const isBold = boldKeys.has(n.key);
                          const isIndent = indentKeys.has(n.key);
                          const isFat = redKeys.has(n.key);
                          const over30 = n.percent > 30;
                          return (
                            <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold} $green={over30 && !isFat} $red={over30 && isFat}>
                              <span>{n.label} {formatValue(n)}</span>
                              <span>{n.percent > 0 ? `${n.percent}%` : n.dv > 0 ? '0%' : '-'}</span>
                            </S.NutrientRow>
                          );
                        })}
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
                </S.RecipeDetails>
              </S.ExpandedContent>
            </S.RecipeCard>
          );
        })
      )}

      {modal}
      {createPortal(
        <S.Toast $visible={toastVisible}>Receita salva com sucesso!</S.Toast>,
        document.body
      )}
    </S.Container>
  );
}

export default RecipeForm;
