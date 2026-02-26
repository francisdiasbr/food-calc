import { useState, useRef } from 'react';
import { NutritionResult, Nutrient, getNutrient } from '../../types';
import * as S from './styles';

function NutritionLookup() {
  const [food, setFood] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<NutritionResult | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingQuantity, setEditingQuantity] = useState(false);
  const [customQuantity, setCustomQuantity] = useState('');
  const [favoriting, setFavoriting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchNutrition = async (foodText: string, quantity?: string) => {
    setLoading(true);
    setError('');
    setResult(null);
    setImagePreview(null);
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

      if (!response.ok) throw new Error('Failed to fetch');
      const data: NutritionResult = await response.json();
      console.log('[NutritionLookup]', data);
      setResult(data);
      setCustomQuantity(data.quantity);
    } catch {
      setError('Erro ao buscar informações nutricionais. Verifique se o backend está rodando.');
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

  const handleImageUpload = async (file: File) => {
    setImageLoading(true);
    setError('');
    setResult(null);
    setEditingQuantity(false);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setImagePreview(dataUrl);

      try {
        const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        const response = await fetch(`${base}/api/nutrition-from-image`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: dataUrl }),
        });

        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();

        const foodName = food.trim() || 'Alimento (foto)';
        const foodKey = foodName.toLowerCase().replace(/\s+/g, '_');
        const quantity = data.quantity || 'porção';
        const quantityKey = quantity.toLowerCase().replace(/\s+/g, '_');

        const nutritionResult: NutritionResult = {
          food: foodName,
          quantity,
          source: 'manual',
          nutrients: data.nutrients,
          image: dataUrl,
          favorited: false,
          foodKey,
          quantityKey,
        };

        setResult(nutritionResult);
        setCustomQuantity(quantity);
      } catch {
        setError('Erro ao extrair informações da imagem.');
        setImagePreview(null);
      } finally {
        setImageLoading(false);
      }
    };
    reader.readAsDataURL(file);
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
        // Fetch category and food image in parallel
        const [catResult, imgResult] = await Promise.allSettled([
          fetch(`${base}/api/categorize`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ food: result.food }),
          }).then(r => r.ok ? r.json() : null),
          fetch(`${base}/api/food-image`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ food: result.food }),
          }).then(r => r.ok ? r.json() : null),
        ]);

        const category = catResult.status === 'fulfilled' && catResult.value?.category
          ? catResult.value.category : 'Outros';
        const foodImage = imgResult.status === 'fulfilled' && imgResult.value?.foodImage
          ? imgResult.value.foodImage : undefined;

        await fetch(`${base}/api/favorites`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            food: result.food,
            quantity: result.quantity,
            source: result.source,
            category,
            image: result.image,
            foodImage,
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
          <S.SearchButton type="submit" disabled={loading || imageLoading}>
            {loading ? 'Buscando...' : 'Buscar'}
          </S.SearchButton>
        </S.SearchForm>

        <S.Divider>ou</S.Divider>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImageUpload(file);
            e.target.value = '';
          }}
        />
        <S.PhotoButton
          type="button"
          disabled={loading || imageLoading}
          onClick={() => fileInputRef.current?.click()}
        >
          {imageLoading ? 'Analisando imagem...' : 'Buscar via foto da tabela'}
        </S.PhotoButton>

        {error && <S.Error>{error}</S.Error>}
      </S.Container>

      {result && (() => {
        const caloriesNutrient = getNutrient(result, 'calories');
        const otherNutrients = result.nutrients.filter(n => n.key !== 'calories');

        return (
          <S.ResultContainer>
          <S.ResultWithImage>
          {(imagePreview || result.image) && <S.ImagePreview src={(imagePreview || result.image)!} alt="Tabela nutricional" />}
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
              <strong>{result.food}</strong> —{' '}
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
                    {result.source === 'edamam' ? 'Edamam' : result.source === 'manual' ? 'Manual' : 'OpenAI'}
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
                      {n.percent > 0 ? `${n.percent} %` : n.dv > 0 ? '0 %' : '-'}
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
