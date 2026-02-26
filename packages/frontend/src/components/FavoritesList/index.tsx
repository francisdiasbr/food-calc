import { useState, useEffect, useRef } from 'react';
import { Nutrient } from '../../types';
import * as S from './styles';
import * as NL from '../NutritionLookup/styles';

interface FavoriteEntry {
  _id: string;
  foodKey: string;
  quantityKey: string;
  food: string;
  quantity: string;
  source?: string;
  category?: string;
  image?: string;
  foodImage?: string;
  nutrients: Nutrient[];
}

const CATEGORIES = [
  'Frutas', 'Vegetais', 'Grãos', 'Proteínas', 'Laticínios',
  'Industrializado', 'Bebidas', 'Doces', 'Gorduras', 'Outros',
];

const boldKeys = new Set(['water', 'protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);

const formatValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

function NutritionLabel({ food, quantity, calories, nutrients }: {
  food: string;
  quantity: string;
  calories: number;
  nutrients: Nutrient[];
}) {
  const otherNutrients = nutrients.filter(n => n.key !== 'calories');

  return (
    <NL.Label>
      <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
      <NL.ThinDivider />
      <NL.ServingInfo>
        <strong>{food} — {quantity}</strong>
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
  );
}

function FavoritesList() {
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [editingNameKey, setEditingNameKey] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [editingQtyKey, setEditingQtyKey] = useState<string | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');
  const [categoryDropdownKey, setCategoryDropdownKey] = useState<string | null>(null);
  const [categorizingAll, setCategorizingAll] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingFavRef = useRef<FavoriteEntry | null>(null);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const response = await fetch(`${base}/api/favorites`);
        if (!response.ok) throw new Error('Failed to fetch');
        const data: FavoriteEntry[] = await response.json();
        data.sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
        setFavorites(data);
      } catch {
        setError('Erro ao carregar favoritos.');
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, [base]);

  // Close category dropdown on outside click
  useEffect(() => {
    if (!categoryDropdownKey) return;
    const handleClick = () => setCategoryDropdownKey(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [categoryDropdownKey]);

  const composeKey = (f: FavoriteEntry) => `${f.foodKey}::${f.quantityKey}`;

  const toggleExpand = (fav: FavoriteEntry) => {
    const key = composeKey(fav);
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleRemove = async (e: React.MouseEvent, fav: FavoriteEntry) => {
    e.stopPropagation();
    const key = composeKey(fav);
    if (removingIds.has(key)) return;

    setRemovingIds(prev => new Set(prev).add(key));

    try {
      const response = await fetch(`${base}/api/favorites`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey }),
      });

      if (response.ok) {
        setFavorites(prev => prev.filter(f => composeKey(f) !== key));
        setExpandedIds(prev => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      }
    } catch {
      // silently fail
    } finally {
      setRemovingIds(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const startEditName = (e: React.MouseEvent, fav: FavoriteEntry) => {
    e.stopPropagation();
    const key = composeKey(fav);
    setEditingNameKey(key);
    setEditNameValue(fav.food);
  };

  const handleRenameSubmit = async (e: React.FormEvent, fav: FavoriteEntry) => {
    e.preventDefault();
    e.stopPropagation();
    const newName = editNameValue.trim();
    if (!newName) return;

    try {
      const response = await fetch(`${base}/api/favorites`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey, food: newName }),
      });

      if (response.ok) {
        const key = composeKey(fav);
        setFavorites(prev => prev.map(f => composeKey(f) === key ? { ...f, food: newName } : f));
      }
    } catch {
      // silently fail
    } finally {
      setEditingNameKey(null);
    }
  };

  const startEditQuantity = (e: React.MouseEvent, fav: FavoriteEntry) => {
    e.stopPropagation();
    setEditingQtyKey(composeKey(fav));
    setEditQtyValue(fav.quantity);
  };

  const parseNumber = (s: string): number | null => {
    const match = s.replace(',', '.').match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : null;
  };

  const handleQuantitySubmit = async (e: React.FormEvent, fav: FavoriteEntry) => {
    e.preventDefault();
    e.stopPropagation();
    const newQty = editQtyValue.trim();
    if (!newQty || newQty === fav.quantity) {
      setEditingQtyKey(null);
      return;
    }

    const oldNum = parseNumber(fav.quantity);
    const newNum = parseNumber(newQty);
    const ratio = oldNum && newNum ? newNum / oldNum : null;

    const newNutrients = ratio
      ? fav.nutrients.map(n => ({
          ...n,
          value: parseFloat((n.value * ratio).toFixed(2)),
          percent: n.dv > 0 ? Math.round((n.value * ratio / n.dv) * 100) : 0,
        }))
      : fav.nutrients;

    const oldKey = composeKey(fav);
    const newQuantityKey = newQty.toLowerCase().replace(/\s+/g, '_');

    try {
      // Delete old entry (quantityKey changed)
      await fetch(`${base}/api/favorites`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey }),
      });

      // Save with new quantity
      await fetch(`${base}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food: fav.food,
          foodKey: fav.foodKey,
          quantity: newQty,
          quantityKey: newQuantityKey,
          source: fav.source,
          category: fav.category,
          image: fav.image,
          foodImage: fav.foodImage,
          nutrients: newNutrients,
        }),
      });

      const newFav = { ...fav, quantity: newQty, quantityKey: newQuantityKey, nutrients: newNutrients };
      const newKey = composeKey(newFav);

      setFavorites(prev => prev.map(f => composeKey(f) === oldKey ? newFav : f));
      setExpandedIds(prev => {
        const next = new Set(prev);
        if (next.has(oldKey)) {
          next.delete(oldKey);
          next.add(newKey);
        }
        return next;
      });
    } catch {
      // silently fail
    } finally {
      setEditingQtyKey(null);
    }
  };

  const handleCategoryChange = async (fav: FavoriteEntry, newCategory: string) => {
    const key = composeKey(fav);
    setCategoryDropdownKey(null);

    try {
      const response = await fetch(`${base}/api/favorites`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey, category: newCategory }),
      });

      if (response.ok) {
        setFavorites(prev => prev.map(f => composeKey(f) === key ? { ...f, category: newCategory } : f));
      }
    } catch {
      // silently fail
    }
  };

  const handleCategorizeAll = async () => {
    const uncategorized = favorites.filter(f => !f.category);
    if (uncategorized.length === 0) return;

    setCategorizingAll(true);

    for (const fav of uncategorized) {
      try {
        const catRes = await fetch(`${base}/api/categorize`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ food: fav.food }),
        });

        if (!catRes.ok) continue;
        const { category } = await catRes.json();

        await fetch(`${base}/api/favorites`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey, category }),
        });

        const key = composeKey(fav);
        setFavorites(prev => prev.map(f => composeKey(f) === key ? { ...f, category } : f));
      } catch {
        // continue with next
      }
    }

    setCategorizingAll(false);
  };

  const triggerFileInput = (fav: FavoriteEntry) => {
    pendingFavRef.current = fav;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const fav = pendingFavRef.current;
    if (file && fav) handleImageUpload(fav, file);
    e.target.value = '';
  };

  const handleImageUpload = async (fav: FavoriteEntry, file: File) => {
    const key = composeKey(fav);
    setUploadingId(key);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const extractRes = await fetch(`${base}/api/nutrition-from-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUrl }),
      });

      if (!extractRes.ok) throw new Error('Failed to extract');
      const { nutrients, quantity } = await extractRes.json();

      const updatedFav = {
        food: fav.food,
        foodKey: fav.foodKey,
        quantity: quantity || fav.quantity,
        quantityKey: fav.quantityKey,
        source: 'manual',
        category: fav.category,
        image: dataUrl,
        foodImage: fav.foodImage,
        nutrients,
      };

      const saveRes = await fetch(`${base}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFav),
      });

      if (!saveRes.ok) throw new Error('Failed to save');

      setFavorites(prev =>
        prev.map(f =>
          composeKey(f) === key
            ? { ...f, nutrients, source: 'manual', image: dataUrl, quantity: updatedFav.quantity }
            : f
        )
      );
    } catch (err) {
      console.error('Image upload error:', err);
    } finally {
      setUploadingId(null);
      pendingFavRef.current = null;
    }
  };

  if (loading) return <S.LoadingText>Carregando favoritos...</S.LoadingText>;
  if (error) return <S.ErrorText>{error}</S.ErrorText>;
  if (favorites.length === 0) return <S.EmptyText>Nenhum favorito salvo.</S.EmptyText>;

  // Group by category
  const grouped = new Map<string, FavoriteEntry[]>();
  for (const fav of favorites) {
    const cat = fav.category || 'Outros';
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(fav);
  }

  // Sort sections by CATEGORIES order
  const sections = CATEGORIES
    .filter(cat => grouped.has(cat))
    .map(cat => ({ category: cat, items: grouped.get(cat)! }));

  // Add any custom categories not in CATEGORIES
  for (const [cat, items] of grouped) {
    if (!CATEGORIES.includes(cat)) {
      sections.push({ category: cat, items });
    }
  }

  const hasUncategorized = favorites.some(f => !f.category);

  return (
    <S.Container>
      {hasUncategorized && (
        <S.CategorizeAllButton onClick={handleCategorizeAll} disabled={categorizingAll}>
          {categorizingAll ? 'Categorizando...' : 'Categorizar todos'}
        </S.CategorizeAllButton>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      {sections.map(({ category, items }) => (
        <div key={category}>
          <S.CategoryHeader $category={category}>{category}</S.CategoryHeader>
          <S.ListCard $category={category}>
            {items.map(fav => {
              const key = composeKey(fav);
              const expanded = expandedIds.has(key);
              const calories = fav.nutrients.find(n => n.key === 'calories');

              return (
                <S.FavoriteRow key={key}>
                  <S.FavoriteHeader onClick={() => toggleExpand(fav)}>
                    <S.UnfavoriteButton
                      onClick={(e) => handleRemove(e, fav)}
                      disabled={removingIds.has(key)}
                      title="Remover dos favoritos"
                    >
                      ★
                    </S.UnfavoriteButton>
                    <S.CategoryTagWrapper onClick={(e) => e.stopPropagation()}>
                      <S.CategoryTag
                        $category={fav.category || 'Outros'}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCategoryDropdownKey(categoryDropdownKey === key ? null : key);
                        }}
                        title="Alterar categoria"
                      >
                        {fav.category || 'Outros'}
                      </S.CategoryTag>
                      {categoryDropdownKey === key && (
                        <S.CategoryDropdown>
                          {CATEGORIES.map(cat => (
                            <S.CategoryOption
                              key={cat}
                              $active={cat === (fav.category || 'Outros')}
                              onClick={() => handleCategoryChange(fav, cat)}
                            >
                              {cat}
                            </S.CategoryOption>
                          ))}
                        </S.CategoryDropdown>
                      )}
                    </S.CategoryTagWrapper>
                    {fav.foodImage && <S.FoodThumb src={fav.foodImage} alt={fav.food} />}
                    {editingNameKey === key ? (
                      <S.FoodNameEditForm onSubmit={(e) => handleRenameSubmit(e, fav)} onClick={(e) => e.stopPropagation()}>
                        <S.FoodNameInput
                          type="text"
                          value={editNameValue}
                          onChange={(e) => setEditNameValue(e.target.value)}
                          autoFocus
                          onBlur={() => setEditingNameKey(null)}
                        />
                        <S.FoodNameEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</S.FoodNameEditBtn>
                      </S.FoodNameEditForm>
                    ) : (
                      <>
                        <S.FoodName>{fav.food}</S.FoodName>
                        <S.EditIcon onClick={(e) => startEditName(e, fav)} title="Renomear">&#9998;</S.EditIcon>
                      </>
                    )}
                    {editingQtyKey === key ? (
                      <S.FoodNameEditForm onSubmit={(e) => handleQuantitySubmit(e, fav)} onClick={(e) => e.stopPropagation()}>
                        <S.FoodNameInput
                          type="text"
                          value={editQtyValue}
                          onChange={(e) => setEditQtyValue(e.target.value)}
                          autoFocus
                          onBlur={() => setEditingQtyKey(null)}
                          style={{ width: '120px', flex: 'none' }}
                        />
                        <S.FoodNameEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</S.FoodNameEditBtn>
                      </S.FoodNameEditForm>
                    ) : (
                      <>
                        <S.Quantity>{fav.quantity}</S.Quantity>
                        <S.EditIcon onClick={(e) => startEditQuantity(e, fav)} title="Alterar quantidade">&#9998;</S.EditIcon>
                      </>
                    )}
                    <S.SourceBadge $source={fav.source || 'edamam'}>
                      {fav.source === 'manual' ? 'Manual' : fav.source === 'openai' ? 'OpenAI' : 'Edamam'}
                    </S.SourceBadge>
                    <S.CalorieBadge>
                      {calories ? Math.round(calories.value) : 0} kcal
                    </S.CalorieBadge>
                    <S.ChevronIcon $expanded={expanded}>▼</S.ChevronIcon>
                  </S.FavoriteHeader>
                  <S.ExpandedContent $expanded={expanded}>
                    <S.LabelWrapper>
                      <NL.ResultWithImage>
                        {fav.image && <NL.ImagePreview src={fav.image} alt="Tabela nutricional" />}
                        <NutritionLabel
                          food={fav.food}
                          quantity={fav.quantity}
                          calories={calories?.value ?? 0}
                          nutrients={fav.nutrients}
                        />
                      </NL.ResultWithImage>
                    </S.LabelWrapper>
                    <S.PhotoButtonRow>
                      <S.PhotoButton
                        onClick={() => triggerFileInput(fav)}
                        disabled={uploadingId === key}
                      >
                        {uploadingId === key ? 'Analisando...' : 'Atualizar via foto'}
                      </S.PhotoButton>
                      {uploadingId === key && (
                        <S.UploadingText>Analisando imagem...</S.UploadingText>
                      )}
                    </S.PhotoButtonRow>
                  </S.ExpandedContent>
                </S.FavoriteRow>
              );
            })}
          </S.ListCard>
        </div>
      ))}
    </S.Container>
  );
}

export default FavoritesList;
