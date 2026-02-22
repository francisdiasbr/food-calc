import { useState, useEffect } from 'react';
import { NutritionResult, Nutrient, getNutrient } from '../../types';
import * as S from './styles';
import * as NL from '../NutritionLookup/styles';

interface DailyMealEntry {
  _id: string;
  date: string;
  food: string;
  quantity: string;
  source?: string;
  nutrients: Nutrient[];
}

function getTodayDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function computeTotals(meals: DailyMealEntry[]): Nutrient[] {
  if (meals.length === 0) return [];

  const totalsMap = new Map<string, Nutrient>();
  const order: string[] = [];

  for (const meal of meals) {
    for (const n of meal.nutrients) {
      const existing = totalsMap.get(n.key);
      if (existing) {
        existing.value += n.value;
        if (existing.dv > 0) {
          existing.percent = Math.round((existing.value / existing.dv) * 100);
        }
      } else {
        order.push(n.key);
        totalsMap.set(n.key, { ...n });
      }
    }
  }

  return order.map(key => totalsMap.get(key)!);
}

const boldKeys = new Set(['water', 'protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);

const formatValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

function NutritionLabel({ title, subtitle, calories, nutrients, headerRight }: {
  title: string;
  subtitle: string;
  calories: number;
  nutrients: Nutrient[];
  headerRight?: React.ReactNode;
}) {
  const otherNutrients = nutrients.filter(n => n.key !== 'calories');

  return (
    <S.LabelCard>
      <NL.Label>
        <NL.LabelTitle>{title}</NL.LabelTitle>
        <NL.ThinDivider />
        <NL.ServingInfo>
          {headerRight}
          <strong>{subtitle}</strong>
        </NL.ServingInfo>
        <NL.ThickDivider />

        <NL.CalorieRow>
          <div>
            <NL.CalorieLabel>Total</NL.CalorieLabel>
            <br />
            <NL.CalorieAmount>Calorias</NL.CalorieAmount>
          </div>
          <NL.CalorieAmount>{Math.round(calories)}</NL.CalorieAmount>
        </NL.CalorieRow>
        <NL.MediumDivider />

        <NL.DvHeader>% Valor Diário*</NL.DvHeader>
        <NL.ThinDivider />

        {otherNutrients.map(n => {
          const isBold = boldKeys.has(n.key);
          const isIndent = indentKeys.has(n.key);
          const isFirstMicro = n.key === 'vitaminA';

          return (
            <div key={n.key}>
              {isFirstMicro && <NL.ThickDivider />}
              <NL.NutrientRow $indent={isIndent}>
                <NL.NutrientLeft $bold={isBold}>
                  {n.label} {formatValue(n)}
                </NL.NutrientLeft>
                <NL.NutrientDv $bold={isBold}>
                  {n.percent > 0 ? `${n.percent} %` : n.dv > 0 ? '0 %' : '-'}
                </NL.NutrientDv>
              </NL.NutrientRow>
            </div>
          );
        })}

        <NL.MediumDivider />
        <NL.Footer>
          *Valores Diários baseados em uma dieta de 2.000 kcal.
        </NL.Footer>
      </NL.Label>
    </S.LabelCard>
  );
}

function DailyTracker() {
  const [food, setFood] = useState('');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchResult, setSearchResult] = useState<NutritionResult | null>(null);
  const [adding, setAdding] = useState(false);
  const [meals, setMeals] = useState<DailyMealEntry[]>([]);
  const [loadingMeals, setLoadingMeals] = useState(true);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const today = getTodayDate();

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const response = await fetch(`${base}/api/daily-meals?date=${today}`);
        if (response.ok) {
          const data = await response.json();
          setMeals(data);
        }
      } catch {
        // silently fail
      } finally {
        setLoadingMeals(false);
      }
    };
    fetchMeals();
  }, [base, today]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!food.trim()) return;

    setLoading(true);
    setError('');
    setSearchResult(null);

    try {
      const body: Record<string, string> = { food: food.trim() };
      if (quantity.trim()) body.quantity = quantity.trim();

      const response = await fetch(`${base}/api/calories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error('Failed to fetch');
      const data: NutritionResult = await response.json();
      setSearchResult(data);
    } catch {
      setError('Erro ao buscar informações nutricionais.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!searchResult || adding) return;
    setAdding(true);

    try {
      const response = await fetch(`${base}/api/daily-meals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: today,
          food: searchResult.food,
          quantity: searchResult.quantity,
          source: searchResult.source,
          nutrients: searchResult.nutrients,
        }),
      });

      if (!response.ok) throw new Error('Failed to add');
      const newMeal: DailyMealEntry = await response.json();
      setMeals(prev => [...prev, newMeal]);
      setSearchResult(null);
      setFood('');
      setQuantity('');
    } catch {
      setError('Erro ao adicionar alimento.');
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      const response = await fetch(`${base}/api/daily-meals/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setMeals(prev => prev.filter(m => m._id !== id));
      }
    } catch {
      // silently fail
    }
  };

  const totals = computeTotals(meals);
  const totalCalories = getNutrient({ food: '', quantity: '', nutrients: totals }, 'calories');

  return (
    <S.Container>
      {/* Search Card */}
      <S.SearchCard>
        <S.SearchForm onSubmit={handleSearch}>
          <S.FormGroup>
            <label htmlFor="daily-food">Alimento</label>
            <S.InputWrapper>
              <input
                id="daily-food"
                type="text"
                value={food}
                onChange={(e) => setFood(e.target.value)}
                placeholder="Ex: banana, arroz, frango"
                required
              />
              {food && (
                <S.ClearButton type="button" onClick={() => setFood('')} aria-label="Limpar">
                  &times;
                </S.ClearButton>
              )}
            </S.InputWrapper>
          </S.FormGroup>
          <S.FormGroup>
            <label htmlFor="daily-quantity">Quantidade</label>
            <S.QuantityInputWrapper>
              <input
                id="daily-quantity"
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Ex: 100g, 2 unidades"
              />
            </S.QuantityInputWrapper>
          </S.FormGroup>
          <S.SearchButton type="submit" disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar'}
          </S.SearchButton>
        </S.SearchForm>

        {error && <S.Error>{error}</S.Error>}

        {searchResult && (
          <S.PreviewCard>
            <S.PreviewInfo>
              <strong>{searchResult.food}</strong>{' '}
              <span>— {searchResult.quantity} — {getNutrient(searchResult, 'calories')?.value ?? 0} kcal</span>
              {searchResult.source && (
                <S.SourceBadge $source={searchResult.source}>
                  {searchResult.source === 'edamam' ? 'Edamam' : 'OpenAI'}
                </S.SourceBadge>
              )}
            </S.PreviewInfo>
            <S.AddButton onClick={handleAdd} disabled={adding}>
              {adding ? 'Adicionando...' : 'Adicionar'}
            </S.AddButton>
          </S.PreviewCard>
        )}
      </S.SearchCard>

      {/* Totals — Nutrition Facts label */}
      {meals.length > 0 && (
        <NutritionLabel
          title="Resumo do Dia"
          subtitle={`${meals.length} ${meals.length === 1 ? 'alimento' : 'alimentos'}`}
          calories={totalCalories?.value ?? 0}
          nutrients={totals}
        />
      )}

      {/* Loading */}
      {loadingMeals && <S.LoadingText>Carregando refeições...</S.LoadingText>}

      {/* Individual Meal — Nutrition Facts label each */}
      {meals.map(meal => {
        const mealCalories = meal.nutrients.find(n => n.key === 'calories');

        return (
          <NutritionLabel
            key={meal._id}
            title="Informação Nutricional"
            subtitle={`${meal.food} — ${meal.quantity}`}
            calories={mealCalories?.value ?? 0}
            nutrients={meal.nutrients}
            headerRight={
              <S.RemoveButton onClick={() => handleRemove(meal._id)} title="Remover">
                &times;
              </S.RemoveButton>
            }
          />
        );
      })}

      {/* Empty state */}
      {!loadingMeals && meals.length === 0 && (
        <S.EmptyText>Nenhum alimento registrado hoje. Busque e adicione acima.</S.EmptyText>
      )}
    </S.Container>
  );
}

export default DailyTracker;
