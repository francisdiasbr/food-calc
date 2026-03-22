import { useState } from 'react';
import { NutritionResult, Nutrient, getNutrient } from '../../types';
import * as S from './styles';

function NutritionLookup() {
  const [food, setFood] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<NutritionResult | null>(null);
  const [editingQuantity, setEditingQuantity] = useState(false);
  const [customQuantity, setCustomQuantity] = useState('');
  const [editingFoodName, setEditingFoodName] = useState(false);
  const [customFoodName, setCustomFoodName] = useState('');
  const [favoriting, setFavoriting] = useState(false);

  const fetchNutrition = async (foodText: string, quantity?: string) => {
    setLoading(true);
    setError('');
    setResult(null);
    setEditingQuantity(false);

    try {
      const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const body: Record<string, string> = { food: foodText };
      if (quantity) body.quantity = quantity;

      const response = await fetch(`${base}/api/calories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        if (response.status === 404) {
          const data = await response.json();
          throw new Error(data.error || 'Alimento não encontrado.');
        }
        throw new Error('Failed to fetch');
      }
      const data: NutritionResult = await response.json();
      console.log('[NutritionLookup]', data);
      setResult(data);
      setCustomQuantity(data.quantity);
      setCustomFoodName(data.food);
    } catch (err: any) {
      setError(err?.message || 'Erro ao buscar informações nutricionais. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!food.trim()) return;
    await fetchNutrition(food.trim());
  };

  const handleQuantitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuantity.trim() || !food.trim()) return;
    await fetchNutrition(food.trim(), customQuantity.trim());
  };

  const handleFoodNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newName = customFoodName.trim();
    if (!newName || !result) return;
    const newFoodKey = newName.toLowerCase().replace(/\s+/g, '_');
    const updated = { ...result, food: newName, foodKey: newFoodKey };
    setResult(updated);
    setEditingFoodName(false);

    if (result.favorited) {
      const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      try {
        await fetch(`${base}/api/favorites`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            foodKey: result.foodKey,
            quantityKey: result.quantityKey,
            food: newName,
          }),
        });
      } catch (err) { console.warn('[NutritionLookup] Falha ao sincronizar nome do favorito:', err); }
    }
  };

  const handleToggleFavorite = async () => {
    if (!result || favoriting) return;
    setFavoriting(true);

    const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    try {
      if (result.favorited) {
        await fetch(`${base}/api/favorites`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foodKey: result.foodKey, quantityKey: result.quantityKey }),
        });
        setResult({ ...result, favorited: false });
      } else {
        // Fetch category, then save
        let category = 'Outros';
        try {
          const catRes = await fetch(`${base}/api/categorize`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ food: result.food }),
          });
          if (catRes.ok) {
            const catData = await catRes.json();
            if (catData?.category) category = catData.category;
          }
        } catch { /* keep default */ }

        await fetch(`${base}/api/favorites`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            food: result.food,
            quantity: result.quantity,
            source: result.source,
            category,
            nutrients: result.nutrients,
            foodKey: result.foodKey,
            quantityKey: result.quantityKey,
          }),
        });
        setResult({ ...result, favorited: true });
      }
    } catch {
      // silently fail
    } finally {
      setFavoriting(false);
    }
  };

  // Nutrientes que aparecem em negrito (macros principais)
  const boldKeys = new Set(['water', 'protein', 'carbs', 'fat', 'sodium']);
  // Nutrientes que aparecem indentados (sub-items)
  const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);

  const formatValue = (n: Nutrient) => {
    if (n.key === 'calories') return String(n.value);
    if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
    return `${Math.round(n.value)} ${n.unit}`;
  };

  return (
    <>
      <S.Container>
        <S.SearchForm onSubmit={handleSubmit}>
          <S.FormGroup>
            <label htmlFor="lookup-food">Alimento</label>
            <S.InputWrapper>
              <input
                id="lookup-food"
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
          <S.SearchButton type="submit" disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar'}
          </S.SearchButton>
        </S.SearchForm>

        {error && <S.Error>{error}</S.Error>}
        <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: '10px 0 0', textAlign: 'center' }}>
          Quantidade: 200g · 200ml · 1kg · 1l · 2un · 200 (unidades) · 1 cup · 2 tbsp
        </p>
      </S.Container>

      {result && (() => {
        const caloriesNutrient = getNutrient(result, 'calories');
        const otherNutrients = result.nutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0);

        return (
          <S.ResultContainer>
          <S.ResultWithImage>
          {result.image && <S.ImagePreview src={result.image} alt="Tabela nutricional" />}
          <S.Label>
            <S.LabelTitle>Informação Nutricional</S.LabelTitle>
            <S.ThinDivider />
            <S.ServingInfo>
              <S.FavoriteButton
                $active={!!result.favorited}
                disabled={favoriting}
                onClick={handleToggleFavorite}
                title={result.favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              >
                {result.favorited ? '★' : '☆'}
              </S.FavoriteButton>
              {' '}
              {editingFoodName ? (
                <S.QuantityEditForm onSubmit={handleFoodNameSubmit} style={{ display: 'inline-flex' }}>
                  <S.QuantityInput
                    type="text"
                    value={customFoodName}
                    onChange={(e) => setCustomFoodName(e.target.value)}
                    autoFocus
                    onBlur={() => setEditingFoodName(false)}
                  />
                  <S.QuantityEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</S.QuantityEditBtn>
                </S.QuantityEditForm>
              ) : (
                <S.FoodNameLink onClick={() => { setCustomFoodName(result.food); setEditingFoodName(true); }}>
                  {result.food}
                </S.FoodNameLink>
              )}
              {' — '}
              {editingQuantity ? (
                <S.QuantityEditForm onSubmit={handleQuantitySubmit}>
                  <S.QuantityInput
                    type="text"
                    value={customQuantity}
                    onChange={(e) => setCustomQuantity(e.target.value)}
                    autoFocus
                    onBlur={() => setEditingQuantity(false)}
                  />
                  <S.QuantityEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</S.QuantityEditBtn>
                </S.QuantityEditForm>
              ) : (
                <S.QuantityLink onClick={() => setEditingQuantity(true)}>
                  {result.quantity}
                </S.QuantityLink>
              )}
              {result.source && (
                <>
                  {' '}
                  <S.SourceBadge $source={result.source}>
                    {result.source === 'edamam' ? 'Edamam' : result.source === 'manual' ? 'Manual' : 'Claude'}
                  </S.SourceBadge>
                </>
              )}
            </S.ServingInfo>
            <S.ThickDivider />

            <S.CalorieRow>
              <div>
                <S.CalorieLabel>Por Porção</S.CalorieLabel>
                <br />
                <S.CalorieAmount>Calorias</S.CalorieAmount>
              </div>
              <S.CalorieAmount>{caloriesNutrient?.value ?? 0}</S.CalorieAmount>
            </S.CalorieRow>
            <S.MediumDivider />

            <S.DvHeader>% Valor Diário*</S.DvHeader>
            <S.ThinDivider />

            {otherNutrients.map(n => {
              const isBold = boldKeys.has(n.key);
              const isIndent = indentKeys.has(n.key);
              const isFirstMicro = n.key === 'vitaminA';

              return (
                <div key={n.key}>
                  {isFirstMicro && <S.ThickDivider />}
                  <S.NutrientRow $indent={isIndent}>
                    <S.NutrientLeft $bold={isBold}>
                      {n.label} {formatValue(n)}
                    </S.NutrientLeft>
                    <S.NutrientDv $bold={isBold}>
                      {n.percent > 0 ? `${n.percent} %` : '-'}
                    </S.NutrientDv>
                  </S.NutrientRow>
                </div>
              );
            })}

            <S.MediumDivider />
            <S.Footer>
              *Valores Diários baseados em uma dieta de 2.000 kcal.
            </S.Footer>
          </S.Label>
          </S.ResultWithImage>
          </S.ResultContainer>
        );
      })()}
    </>
  );
}

export default NutritionLookup;
