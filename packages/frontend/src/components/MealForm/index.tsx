import { useState, useEffect, useRef } from 'react';
import { Nutrient } from '../../types';
import * as S from './styles';

interface Ingredient {
  food: string;
  quantity: string;
  calories?: number;
  nutrients?: Nutrient[];
}

interface IngredientNutrition {
  food: string;
  quantity: string;
  calories: number;
  nutrients: Nutrient[];
  loading: boolean;
  error: string;
}

interface Favorite {
  _id: string;
  food: string;
  quantity: string;
  nutrients: Nutrient[];
}

interface Meal {
  _id: string;
  name: string;
  ingredients: Ingredient[];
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

function MealForm() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ food: '', quantity: '' }]);
  const [nutritionMap, setNutritionMap] = useState<Map<number, IngredientNutrition>>(new Map());
  const [saving, setSaving] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [dropdownIndex, setDropdownIndex] = useState<number | null>(null);
  const dropdownRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const res = await fetch(`${base}/api/meals`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data: Meal[] = await res.json();
        setMeals(data);
      } catch {
        setError('Erro ao carregar refeições.');
      } finally {
        setLoading(false);
      }
    };
    fetchMeals();
  }, [base]);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await fetch(`${base}/api/favorites`);
        if (!res.ok) return;
        const data: Favorite[] = await res.json();
        setFavorites(data);
      } catch { /* ignore */ }
    };
    fetchFavorites();
  }, [base]);

  useEffect(() => {
    if (dropdownIndex === null) return;
    const handleClickOutside = (e: MouseEvent) => {
      const el = dropdownRefs.current.get(dropdownIndex);
      if (el && !el.contains(e.target as Node)) {
        setDropdownIndex(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownIndex]);

  const fetchNutrition = async (index: number, food: string, quantity: string) => {
    setNutritionMap(prev => {
      const next = new Map(prev);
      next.set(index, { food, quantity, calories: 0, nutrients: [], loading: true, error: '' });
      return next;
    });

    try {
      const res = await fetch(`${base}/api/calories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ food, quantity }),
      });

      if (!res.ok) {
        const data = res.status === 404 ? await res.json() : null;
        throw new Error(data?.error || 'Alimento não encontrado.');
      }

      const data = await res.json();
      const cal = data.nutrients?.find((n: Nutrient) => n.key === 'calories');

      setNutritionMap(prev => {
        const next = new Map(prev);
        next.set(index, {
          food: data.food,
          quantity: data.quantity,
          calories: cal?.value ?? 0,
          nutrients: data.nutrients || [],
          loading: false,
          error: '',
        });
        return next;
      });
    } catch (err: any) {
      setNutritionMap(prev => {
        const next = new Map(prev);
        next.set(index, { food, quantity, calories: 0, nutrients: [], loading: false, error: err?.message || 'Erro' });
        return next;
      });
    }
  };

  const handleLookup = (index: number) => {
    const ing = ingredients[index];
    if (!ing.food.trim() || !ing.quantity.trim()) return;
    fetchNutrition(index, ing.food.trim(), ing.quantity.trim());
  };

  const addIngredient = () => {
    setIngredients(prev => [...prev, { food: '', quantity: '' }]);
  };

  const removeIngredient = (index: number) => {
    setIngredients(prev => prev.filter((_, i) => i !== index));
    setNutritionMap(prev => {
      const next = new Map<number, IngredientNutrition>();
      for (const [k, v] of prev) {
        if (k === index) continue;
        next.set(k < index ? k : k - 1, v);
      }
      return next;
    });
  };

  const updateIngredient = (index: number, field: keyof Ingredient, value: string) => {
    setIngredients(prev => prev.map((ing, i) => i === index ? { ...ing, [field]: value } : ing));
    if (field === 'food') setDropdownIndex(value.trim() ? index : null);
  };

  const selectFavorite = (index: number, fav: Favorite) => {
    setIngredients(prev => prev.map((ing, i) => i === index ? { ...ing, food: fav.food, quantity: fav.quantity } : ing));
    setDropdownIndex(null);
    const cal = fav.nutrients?.find(n => n.key === 'calories');
    setNutritionMap(prev => {
      const next = new Map(prev);
      next.set(index, {
        food: fav.food,
        quantity: fav.quantity,
        calories: cal?.value ?? 0,
        nutrients: fav.nutrients || [],
        loading: false,
        error: '',
      });
      return next;
    });
  };

  const getFilteredFavorites = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return favorites.filter(f => f.food.toLowerCase().includes(q)).slice(0, 8);
  };

  const nutritionValues = Array.from(nutritionMap.values()).filter(n => !n.loading && !n.error && n.nutrients.length > 0);
  const totalCalories = nutritionValues.reduce((sum, n) => sum + n.calories, 0);
  const totalNutrients = nutritionValues.length > 0
    ? sumNutrients(nutritionValues.map(n => n.nutrients))
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validIngredients = ingredients
      .map((ing, i) => {
        if (!ing.food.trim() || !ing.quantity.trim()) return null;
        const nutrition = nutritionMap.get(i);
        return {
          food: ing.food.trim(),
          quantity: ing.quantity.trim(),
          calories: nutrition ? Math.round(nutrition.calories) : undefined,
          nutrients: nutrition?.nutrients || undefined,
        };
      })
      .filter(Boolean);
    if (!name.trim() || validIngredients.length === 0) return;

    setSaving(true);
    try {
      const res = await fetch(`${base}/api/meals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          ingredients: validIngredients,
          totalCalories: Math.round(totalCalories),
          totalNutrients,
        }),
      });

      if (!res.ok) throw new Error('Failed to save');
      const saved: Meal = await res.json();
      setMeals(prev => [saved, ...prev]);
      setName('');
      setIngredients([{ food: '', quantity: '' }]);
      setNutritionMap(new Map());
    } catch {
      setError('Erro ao salvar refeição.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${base}/api/meals/${id}`, { method: 'DELETE' });
      setMeals(prev => prev.filter(m => m._id !== id));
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
        <S.FormTitle>Nova Refeição</S.FormTitle>

        <S.FormGroup>
          <label htmlFor="meal-name">Nome da refeição</label>
          <input
            id="meal-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Almoço de domingo"
            required
          />
        </S.FormGroup>

        <S.FormGroup>
          <label>Alimentos</label>
          {ingredients.map((ing, i) => {
            const nutrition = nutritionMap.get(i);
            return (
              <div key={i}>
                <S.IngredientRow>
                  <S.IngredientInputs>
                    <S.AutocompleteWrapper ref={(el: HTMLDivElement | null) => { if (el) dropdownRefs.current.set(i, el); else dropdownRefs.current.delete(i); }}>
                      <input
                        type="text"
                        value={ing.food}
                        onChange={(e) => updateIngredient(i, 'food', e.target.value)}
                        onFocus={() => { if (ing.food.trim()) setDropdownIndex(i); }}
                        placeholder="Alimento"
                        autoComplete="off"
                      />
                      {dropdownIndex === i && (() => {
                        const filtered = getFilteredFavorites(ing.food);
                        return filtered.length > 0 ? (
                          <S.Dropdown>
                            {filtered.map(fav => (
                              <S.DropdownItem key={fav._id} onMouseDown={() => selectFavorite(i, fav)}>
                                <span>{fav.food}</span>
                                <span>{fav.quantity}</span>
                              </S.DropdownItem>
                            ))}
                          </S.Dropdown>
                        ) : null;
                      })()}
                    </S.AutocompleteWrapper>
                    <input
                      type="text"
                      value={ing.quantity}
                      onChange={(e) => updateIngredient(i, 'quantity', e.target.value)}
                      placeholder="Quantidade"
                    />
                  </S.IngredientInputs>
                  <S.LookupButton
                    type="button"
                    onClick={() => handleLookup(i)}
                    disabled={!ing.food.trim() || !ing.quantity.trim() || !!nutrition?.loading}
                  >
                    {nutrition?.loading ? '...' : 'Buscar'}
                  </S.LookupButton>
                  {ingredients.length > 1 && (
                    <S.RemoveButton type="button" onClick={() => removeIngredient(i)} title="Remover">
                      &times;
                    </S.RemoveButton>
                  )}
                </S.IngredientRow>

                {nutrition && !nutrition.loading && !nutrition.error && nutrition.nutrients.length > 0 && (
                  <S.NutritionCard>
                    <S.NutritionCardHeader>
                      <S.NutritionCardTitle>{nutrition.food} — {nutrition.quantity}</S.NutritionCardTitle>
                      <S.NutritionCardCalories>{Math.round(nutrition.calories)} kcal</S.NutritionCardCalories>
                    </S.NutritionCardHeader>
                    <S.NutritionCardBody>
                      {nutrition.nutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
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

                {nutrition && !nutrition.loading && nutrition.error && (
                  <S.IngredientError>{nutrition.error}</S.IngredientError>
                )}
              </div>
            );
          })}
          <S.AddIngredientButton type="button" onClick={addIngredient}>
            + Adicionar alimento
          </S.AddIngredientButton>
        </S.FormGroup>

        {totalNutrients.length > 0 && (
          <S.NutritionCard $highlight>
            <S.NutritionCardHeader>
              <S.NutritionCardTitle>Total da Refeição</S.NutritionCardTitle>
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
        )}

        <S.SubmitButton type="submit" disabled={saving}>
          {saving ? 'Salvando...' : 'Salvar Refeição'}
        </S.SubmitButton>
      </S.Form>

      {error && <S.ErrorText>{error}</S.ErrorText>}

      {loading ? (
        <S.EmptyText>Carregando refeições...</S.EmptyText>
      ) : meals.length === 0 ? (
        <S.EmptyText>Nenhuma refeição salva.</S.EmptyText>
      ) : (
        meals.map(meal => {
          const expanded = expandedIds.has(meal._id);
          return (
            <S.MealCard key={meal._id}>
              <S.MealHeader onClick={() => toggleExpand(meal._id)}>
                <S.MealName>{meal.name}</S.MealName>
                <S.MealMeta>{meal.ingredients.length} alimento{meal.ingredients.length !== 1 ? 's' : ''}</S.MealMeta>
                {meal.totalCalories != null && meal.totalCalories > 0 && (
                  <S.MealCalorieBadge>{meal.totalCalories} kcal</S.MealCalorieBadge>
                )}
                <S.DeleteButton
                  onClick={(e) => { e.stopPropagation(); handleDelete(meal._id); }}
                  title="Excluir refeição"
                >
                  &times;
                </S.DeleteButton>
                <S.ChevronIcon $expanded={expanded}>&#9660;</S.ChevronIcon>
              </S.MealHeader>
              <S.ExpandedContent $expanded={expanded}>
                <S.MealDetails>
                  {meal.totalNutrients && meal.totalNutrients.length > 0 && (
                    <S.NutritionCard $highlight>
                      <S.NutritionCardHeader>
                        <S.NutritionCardTitle>Total da Refeição</S.NutritionCardTitle>
                        <S.NutritionCardCalories>{meal.totalCalories ?? 0} kcal</S.NutritionCardCalories>
                      </S.NutritionCardHeader>
                      <S.NutritionCardBody>
                        {meal.totalNutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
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
                    <S.SectionTitle>Alimentos</S.SectionTitle>
                    {meal.ingredients.map((ing, i) => (
                      <div key={i}>
                        {ing.nutrients && ing.nutrients.length > 0 ? (
                          <S.NutritionCard>
                            <S.NutritionCardHeader>
                              <S.NutritionCardTitle>{ing.food} — {ing.quantity}</S.NutritionCardTitle>
                              <S.NutritionCardCalories>{ing.calories ?? 0} kcal</S.NutritionCardCalories>
                            </S.NutritionCardHeader>
                            <S.NutritionCardBody>
                              {ing.nutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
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
                        ) : (
                          <S.IngredientList>
                            <S.IngredientItem>
                              {ing.food} — <span>{ing.quantity}</span>
                            </S.IngredientItem>
                          </S.IngredientList>
                        )}
                      </div>
                    ))}
                  </div>
                </S.MealDetails>
              </S.ExpandedContent>
            </S.MealCard>
          );
        })
      )}
    </S.Container>
  );
}

export default MealForm;
