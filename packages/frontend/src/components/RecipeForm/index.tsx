import { useState, useEffect } from 'react';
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

interface Recipe {
  _id: string;
  name: string;
  ingredients: Ingredient[];
  instructions: string;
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
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ food: '', quantity: '' }]);
  const [nutritionMap, setNutritionMap] = useState<Map<number, IngredientNutrition>>(new Map());
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const res = await fetch(`${base}/api/recipes`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data: Recipe[] = await res.json();
        setRecipes(data);
      } catch {
        setError('Erro ao carregar receitas.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, [base]);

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
      const res = await fetch(`${base}/api/recipes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          ingredients: validIngredients,
          instructions: instructions.trim(),
          totalCalories: Math.round(totalCalories),
          totalNutrients,
        }),
      });

      if (!res.ok) throw new Error('Failed to save');
      const saved: Recipe = await res.json();
      setRecipes(prev => [saved, ...prev]);
      setName('');
      setIngredients([{ food: '', quantity: '' }]);
      setNutritionMap(new Map());
      setInstructions('');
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
          {ingredients.map((ing, i) => {
            const nutrition = nutritionMap.get(i);
            return (
              <div key={i}>
                <S.IngredientRow>
                  <S.IngredientInputs>
                    <input
                      type="text"
                      value={ing.food}
                      onChange={(e) => updateIngredient(i, 'food', e.target.value)}
                      placeholder="Alimento"
                    />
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
            + Adicionar ingrediente
          </S.AddIngredientButton>
        </S.FormGroup>

        {totalNutrients.length > 0 && (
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

        <S.SubmitButton type="submit" disabled={saving}>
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
                <S.RecipeMeta>{recipe.ingredients.length} ingrediente{recipe.ingredients.length !== 1 ? 's' : ''}</S.RecipeMeta>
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
                    {recipe.ingredients.map((ing, i) => (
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
