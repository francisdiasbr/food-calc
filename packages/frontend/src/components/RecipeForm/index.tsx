import { useState, useEffect, useRef } from 'react';
import { Nutrient } from '../../types';
import * as S from './styles';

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
  ingredients: Ingredient[];
  instructions: string;
  servings: number;
  totalCalories?: number;
  totalNutrients?: Nutrient[];
  createdAt: string;
}

const boldKeys = new Set(['water', 'protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);

function sumNutrients(allNutrients: Nutrient[][]): Nutrient[] {
  const map = new Map<string, Nutrient>();
  for (const nutrients of allNutrients) {
    for (const n of nutrients) {
      const existing = map.get(n.key);
      if (existing) {
        const value = parseFloat((existing.value + n.value).toFixed(2));
        const percent = n.dv > 0 ? Math.round((value / n.dv) * 100) : 0;
        map.set(n.key, { ...existing, value, percent });
      } else {
        map.set(n.key, { ...n });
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

  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [instructions, setInstructions] = useState('');
  const [servings, setServings] = useState(1);
  const [saving, setSaving] = useState(false);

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
        setRecipes(await res.json());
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

  const getFilteredFavorites = () => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return favorites.slice(0, 8);
    return favorites.filter(f => f.food.toLowerCase().includes(q)).slice(0, 8);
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

    setSaving(true);
    try {
      const res = await fetch(`${base}/api/recipes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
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
        }),
      });

      if (!res.ok) throw new Error('Failed to save');
      const saved: Recipe = await res.json();
      setRecipes(prev => [saved, ...prev]);
      setName('');
      setIngredients([]);
      setInstructions('');
      setServings(1);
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

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <S.Container>
      <S.Form onSubmit={handleSubmit}>
        <S.FormTitle>Nova Receita</S.FormTitle>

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
          <label>Ingredientes</label>

          {ingredients.map((ing, i) => (
            <S.SelectedItem key={i}>
              <S.SelectedItemInfo>
                <S.SelectedItemName>{ing.food}</S.SelectedItemName>
                <S.SelectedItemQty>{ing.quantity}</S.SelectedItemQty>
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
                  return (
                    <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold}>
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
                    perServing.percent = n.dv > 0 ? Math.round((perServing.value / n.dv) * 100) : 0;
                    const isBold = boldKeys.has(n.key);
                    const isIndent = indentKeys.has(n.key);
                    return (
                      <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold}>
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
          {saving ? 'Salvando...' : 'Salvar Receita'}
        </S.SubmitButton>
      </S.Form>

      {error && <S.ErrorText>{error}</S.ErrorText>}

      {loading ? (
        <S.EmptyText>Carregando receitas...</S.EmptyText>
      ) : recipes.length === 0 ? (
        <S.EmptyText>Nenhuma receita salva.</S.EmptyText>
      ) : (
        recipes.map(recipe => {
          const expanded = expandedIds.has(recipe._id);
          return (
            <S.RecipeCard key={recipe._id}>
              <S.RecipeHeader onClick={() => toggleExpand(recipe._id)}>
                <S.RecipeName>{recipe.name}</S.RecipeName>
                <S.RecipeMeta>
                  {recipe.ingredients.length} ingrediente{recipe.ingredients.length !== 1 ? 's' : ''}
                  {recipe.servings > 1 && ` · ${recipe.servings} porções`}
                </S.RecipeMeta>
                {recipe.totalCalories != null && recipe.totalCalories > 0 && (
                  <S.RecipeCalorieBadge>{recipe.totalCalories} kcal</S.RecipeCalorieBadge>
                )}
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
                        <S.NutritionCardTitle>Total da Receita</S.NutritionCardTitle>
                        <S.NutritionCardCalories>{recipe.totalCalories ?? 0} kcal</S.NutritionCardCalories>
                      </S.NutritionCardHeader>
                      <S.NutritionCardBody>
                        {recipe.totalNutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
                          const isBold = boldKeys.has(n.key);
                          const isIndent = indentKeys.has(n.key);
                          return (
                            <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold}>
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
    </S.Container>
  );
}

export default RecipeForm;
