import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { NutritionResult, Nutrient, getNutrient } from '../../types';
import { calculateScore } from '../../utils/nutriScore';
import { SEARCH_PORTAL_ID } from '../App/index';
import ManualFoodForm from '../ManualFoodForm';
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
  composition?: string;
  nutriScore?: number;
  nutriScoreGrade?: string | null;
  nutrients: Nutrient[];
}

const CATEGORIES = [
  'Bebidas', 'Cereais', 'Condimentos', 'Doces', 'Fast Food', 'Frutas', 'Gorduras', 'Grãos',
  'Industrializado', 'Laticínios', 'Outros', 'Proteínas', 'Receitas', 'Refinados', 'Vegetais',
];

const CATEGORY_ORDER_KEY = 'food-calc:category-order';
const COLLAPSED_CATS_KEY = 'food-calc:collapsed-categories';

function useCategoryOrder(defaultOrder: string[]): [string[], (newOrder: string[]) => void] {
  const [order, setOrder] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(CATEGORY_ORDER_KEY);
      if (!stored) return defaultOrder;
      const parsed: string[] = JSON.parse(stored);
      const defaultSet = new Set(defaultOrder);
      const storedSet = new Set(parsed);
      const sameCategories = defaultOrder.every(c => storedSet.has(c)) && parsed.every(c => defaultSet.has(c));
      if (!sameCategories) return defaultOrder;
      return parsed;
    } catch {
      return defaultOrder;
    }
  });

  const updateOrder = (newOrder: string[]) => {
    setOrder(newOrder);
    localStorage.setItem(CATEGORY_ORDER_KEY, JSON.stringify(newOrder));
  };

  return [order, updateOrder];
}

const GRADE_ORDER = ['A', 'B', 'C', 'D', 'E'];

function NutriScoreWidget({ grade, score }: { grade: string; score: number }) {
  return (
    <>
      <S.NutriScoreScale title={`Nutri-Score ${grade} (${score})`}>
        {GRADE_ORDER.map(g => (
          <S.NutriSegment key={g} $grade={g} $active={g === grade}>{g}</S.NutriSegment>
        ))}
      </S.NutriScoreScale>
      <S.NutriScoreValue>{score}</S.NutriScoreValue>
    </>
  );
}

const boldKeys = new Set(['water', 'protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);

const formatValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

function NutritionLabel({ food, quantity, calories, nutrients, composition }: {
  food: string;
  quantity: string;
  calories: number;
  nutrients: Nutrient[];
  composition?: string;
}) {
  const otherNutrients = nutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0);

  return (
    <>
      {composition && <NL.Composition>{composition}</NL.Composition>}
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
                {n.percent > 0 ? `${n.percent} %` : '-'}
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
    </>
  );
}

function SortableCategoryWrapper({ id, children }: { id: string; children: (listeners: Record<string, unknown>) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      {children(listeners ?? {})}
    </div>
  );
}

function FavoritesList() {
  // --- Favorites state ---
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [editingNameKey, setEditingNameKey] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [editingQtyKey, setEditingQtyKey] = useState<string | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');
  const [categoryDropdownKey, setCategoryDropdownKey] = useState<string | null>(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [photoInitialValues, setPhotoInitialValues] = useState<{ composition?: string; food?: string; foodImage?: string; nutrients?: Record<string, number>; quantity?: string } | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [addingAltQty, setAddingAltQty] = useState(false);
  const [altQtyValue, setAltQtyValue] = useState('');
  const [altQtySaving, setAltQtySaving] = useState(false);
  const [collapsedCats, setCollapsedCats] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem(COLLAPSED_CATS_KEY);
      if (!stored) return new Set(CATEGORIES);
      return new Set(JSON.parse(stored) as string[]);
    } catch {
      return new Set(CATEGORIES);
    }
  });
  const [categoryOrder, setCategoryOrder] = useCategoryOrder(CATEGORIES);
  const [tableFilter, setTableFilter] = useState('');

  // --- Search state ---
  const [searchFood, setSearchFood] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchResult, setSearchResult] = useState<NutritionResult | null>(null);
  const [searchEditingQty, setSearchEditingQty] = useState(false);
  const [searchCustomQty, setSearchCustomQty] = useState('');
  const [searchEditingName, setSearchEditingName] = useState(false);
  const [searchCustomName, setSearchCustomName] = useState('');
  const [searchFavoriting, setSearchFavoriting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    if (!showToast) return;
    const timer = setTimeout(() => {
      setShowToast(false);
      setSearchResult(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [showToast]);

  // --- Fetch favorites on mount ---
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

  // =============================================
  // Search functions
  // =============================================

  const fetchNutrition = async (foodText: string, quantity?: string) => {
    setSearchLoading(true);
    setSearchError('');
    setSearchResult(null);
    setSearchEditingQty(false);
    setSearchEditingName(false);

    try {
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
      setSearchResult(data);
      setSearchCustomQty(data.quantity);
      setSearchCustomName(data.food);
    } catch (err: any) {
      setSearchError(err?.message || 'Erro ao buscar informações nutricionais.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchFood.trim()) return;
    await fetchNutrition(searchFood.trim());
  };

  const handleSearchQuantitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCustomQty.trim() || !searchFood.trim()) return;
    await fetchNutrition(searchFood.trim(), searchCustomQty.trim());
  };

  const handleSearchFoodNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newName = searchCustomName.trim();
    if (!newName || !searchResult) return;
    const newFoodKey = newName.toLowerCase().replace(/\s+/g, '_');
    setSearchResult({ ...searchResult, food: newName, foodKey: newFoodKey });
    setSearchEditingName(false);
  };

  const handleSearchToggleFavorite = async () => {
    if (!searchResult || searchFavoriting) return;
    setSearchFavoriting(true);

    try {
      if (searchResult.favorited) {
        // Unfavorite: delete and remove from list
        await fetch(`${base}/api/favorites`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foodKey: searchResult.foodKey, quantityKey: searchResult.quantityKey }),
        });
        setSearchResult({ ...searchResult, favorited: false });
        setFavorites(prev => prev.filter(f =>
          !(f.foodKey === searchResult.foodKey && f.quantityKey === searchResult.quantityKey)
        ));
      } else {
        const saveRes = await fetch(`${base}/api/favorites`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            food: searchResult.food,
            quantity: searchResult.quantity,
            source: searchResult.source,
            category: 'Outros',
            nutrients: searchResult.nutrients,
            foodKey: searchResult.foodKey,
            quantityKey: searchResult.quantityKey,
          }),
        });

        if (saveRes.ok) {
          const saved: FavoriteEntry = await saveRes.json();
          setSearchResult({ ...searchResult, favorited: true });
          setShowToast(true);
          setFavorites(prev => {
            const key = `${saved.foodKey}::${saved.quantityKey}`;
            const without = prev.filter(f => composeKey(f) !== key);
            return [...without, saved].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
          });
        }
      }
    } catch {
      // silently fail
    } finally {
      setSearchFavoriting(false);
    }
  };

  // =============================================
  // Favorites list functions
  // =============================================

  const selectItem = (fav: FavoriteEntry) => {
    const key = composeKey(fav);
    setSelectedKey(prev => prev === key ? null : key);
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
        if (selectedKey === key) setSelectedKey(null);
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

  const handleRenameSubmit = async (e: React.FormEvent | null, fav: FavoriteEntry) => {
    e?.preventDefault();
    e?.stopPropagation();
    const newName = editNameValue.trim();
    if (!newName || newName === fav.food) {
      setEditingNameKey(null);
      return;
    }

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

  const handleQuantitySubmit = async (e: React.FormEvent | null, fav: FavoriteEntry) => {
    e?.preventDefault();
    e?.stopPropagation();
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
      await fetch(`${base}/api/favorites`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey }),
      });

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
      if (selectedKey === oldKey) setSelectedKey(newKey);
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


  const handleAltQtySubmit = async (e: React.FormEvent, fav: FavoriteEntry) => {
    e.preventDefault();
    const newQty = altQtyValue.trim();
    if (!newQty) return;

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

    const newQuantityKey = newQty.toLowerCase().replace(/\s+/g, '_');

    setAltQtySaving(true);
    try {
      const saveRes = await fetch(`${base}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food: fav.food,
          foodKey: fav.foodKey,
          quantity: newQty,
          quantityKey: newQuantityKey,
          source: fav.source,
          category: fav.category,
          foodImage: fav.foodImage,
          nutrients: newNutrients,
        }),
      });

      if (saveRes.ok) {
        const saved: FavoriteEntry = await saveRes.json();
        setFavorites(prev => {
          const newKey = `${saved.foodKey}::${saved.quantityKey}`;
          const without = prev.filter(f => composeKey(f) !== newKey);
          return [...without, saved].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
        });
        setSelectedKey(`${saved.foodKey}::${saved.quantityKey}`);
      }
    } catch {
      // silently fail
    } finally {
      setAltQtySaving(false);
      setAddingAltQty(false);
      setAltQtyValue('');
    }
  };

  // =============================================
  // Photo: parse nutritional label
  // =============================================

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setPhotoError('');
    setPhotoLoading(true);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const uploadRes = await fetch(`${base}/api/parse-nutrition-label`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, mimeType: file.type }),
      });

      if (!uploadRes.ok) throw new Error('Erro ao enviar imagem.');

      const { id } = await uploadRes.json();

      // Poll until Claude Code submits the result (max 90s)
      const deadline = Date.now() + 90_000;
      const poll = async (): Promise<void> => {
        if (Date.now() > deadline) throw new Error('Tempo esgotado.');
        const r = await fetch(`${base}/api/parse-nutrition-label/${id}/result`);
        if (!r.ok) throw new Error('Erro ao buscar resultado.');
        const data = await r.json();
        if (data.status === 'pending') {
          await new Promise(resolve => setTimeout(resolve, 2000));
          return poll();
        }
        setPhotoInitialValues({ composition: data.composition, food: data.food, foodImage: data.foodImage, nutrients: data.nutrients, quantity: data.quantity });
        setShowManualForm(true);
        setPhotoLoading(false);
      };

      poll().catch(() => {
        setPhotoError('Não foi possível processar a foto. Tente novamente.');
        setPhotoLoading(false);
      });
    } catch {
      setPhotoError('Não foi possível enviar a imagem.');
      setPhotoLoading(false);
    }
  };

  // =============================================
  // Render: Search section
  // =============================================

  const portalTarget = document.getElementById(SEARCH_PORTAL_ID);

  const searchForm = (
    <NL.SearchForm onSubmit={handleSearchSubmit}>
      <NL.FormGroup>
        <NL.InputWrapper>
          <input
            id="search-food"
            type="text"
            value={searchFood}
            onChange={(e) => setSearchFood(e.target.value)}

            required
          />
          {searchFood && (
            <NL.ClearButton type="button" onClick={() => setSearchFood('')} aria-label="Limpar">
              &times;
            </NL.ClearButton>
          )}
        </NL.InputWrapper>
      </NL.FormGroup>
      <NL.SearchButton type="submit" disabled={searchLoading}>
        {searchLoading ? 'Buscando...' : 'Buscar'}
      </NL.SearchButton>
      <S.AddManualButton type="button" onClick={() => { setPhotoInitialValues(null); setShowManualForm(prev => !prev); }}>
        {showManualForm ? '− Manual' : '+ Manual'}
      </S.AddManualButton>
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handlePhotoSelect}
      />
      <S.PhotoButton type="button" onClick={() => !photoLoading && photoInputRef.current?.click()} disabled={photoLoading} title={photoLoading ? 'Aguardando Claude Code processar a foto...' : 'Inserir via foto de tabela nutricional'}>
        {photoLoading ? 'Aguardando...' : '📷'}
      </S.PhotoButton>
    </NL.SearchForm>
  );

  const searchResults = (
    <>
      {searchError && <NL.Error>{searchError}</NL.Error>}

      {searchResult && (() => {
        const caloriesNutrient = getNutrient(searchResult, 'calories');
        const otherNutrients = searchResult.nutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0);
        const searchComputed = calculateScore(searchResult.nutrients, undefined, searchResult.quantity);

        return (
          <NL.ResultContainer>
            <NL.ResultWithImage>
              {searchResult.image && (
                <NL.ImagePreview src={searchResult.image} alt="Tabela nutricional" />
              )}
              <NL.Label>
                <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
                <NL.ThinDivider />
                <NL.ServingInfo>
                  <NL.FavoriteButton
                    $active={!!searchResult.favorited}
                    disabled={searchFavoriting}
                    onClick={handleSearchToggleFavorite}
                    title={searchResult.favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                  >
                    {searchResult.favorited ? '★' : '☆'}
                  </NL.FavoriteButton>
                  {' '}
                  {searchEditingName ? (
                    <NL.QuantityEditForm onSubmit={handleSearchFoodNameSubmit} style={{ display: 'inline-flex' }}>
                      <NL.QuantityInput
                        type="text"
                        value={searchCustomName}
                        onChange={(e) => setSearchCustomName(e.target.value)}
                        autoFocus
                        onBlur={() => setSearchEditingName(false)}
                      />
                      <NL.QuantityEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</NL.QuantityEditBtn>
                    </NL.QuantityEditForm>
                  ) : (
                    <NL.FoodNameLink onClick={() => { setSearchCustomName(searchResult.food); setSearchEditingName(true); }}>
                      {searchResult.food}
                    </NL.FoodNameLink>
                  )}
                  {' — '}
                  {searchEditingQty ? (
                    <NL.QuantityEditForm onSubmit={handleSearchQuantitySubmit}>
                      <NL.QuantityInput
                        type="text"
                        value={searchCustomQty}
                        onChange={(e) => setSearchCustomQty(e.target.value)}
                        autoFocus
                        onBlur={() => setSearchEditingQty(false)}
                      />
                      <NL.QuantityEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</NL.QuantityEditBtn>
                    </NL.QuantityEditForm>
                  ) : (
                    <NL.QuantityLink onClick={() => setSearchEditingQty(true)}>
                      {searchResult.quantity}
                    </NL.QuantityLink>
                  )}
                  {searchResult.source && (
                    <>
                      {' '}
                      <NL.SourceBadge $source={searchResult.source}>
                        {searchResult.source === 'edamam' ? 'Edamam' : searchResult.source === 'manual' ? 'Manual' : 'Claude'}
                      </NL.SourceBadge>
                    </>
                  )}
                </NL.ServingInfo>
                <NL.ThickDivider />

                <NL.CalorieRow>
                  <div>
                    <NL.CalorieLabel>Por Porção</NL.CalorieLabel>
                    <br />
                    <NL.CalorieAmount>Calorias</NL.CalorieAmount>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <NL.CalorieAmount>{caloriesNutrient?.value ?? 0}</NL.CalorieAmount>
                    {searchComputed.nutriScoreGrade ? (
                      <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                        <NutriScoreWidget grade={searchComputed.nutriScoreGrade} score={searchComputed.nutriScore} />
                      </div>
                    ) : searchComputed.nutriScore > 0 ? (
                      <div>
                        <S.NutriScoreBadge title="Índice de Densidade Nutricional">
                          IND {searchComputed.nutriScore}
                        </S.NutriScoreBadge>
                      </div>
                    ) : null}
                  </div>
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
                          {n.percent > 0 ? `${n.percent} %` : '-'}
                        </NL.NutrientDv>
                      </NL.NutrientRow>
                    </div>
                  );
                })}

                <NL.MediumDivider />
                <NL.Footer>
                  *Valores Diários baseados em uma dieta de 2.000 kcal.
                </NL.Footer>
                <NL.QuantityHint>Quantidade aceita (formatos): 200g, 200ml, 1kg, 1L, 10un</NL.QuantityHint>
              </NL.Label>
            </NL.ResultWithImage>
          </NL.ResultContainer>
        );
      })()}
    </>
  );

  // =============================================
  // Render: Favorites list
  // =============================================

  if (loading) return (
    <>
      {portalTarget && createPortal(searchForm, portalTarget)}
      <S.Container>{searchResults}<S.LoadingText>Carregando favoritos...</S.LoadingText></S.Container>
    </>
  );
  if (error) return (
    <>
      {portalTarget && createPortal(searchForm, portalTarget)}
      <S.Container>{searchResults}<S.ErrorText>{error}</S.ErrorText></S.Container>
    </>
  );

  // Group by category
  const grouped = new Map<string, FavoriteEntry[]>();
  for (const fav of favorites) {
    const cat = fav.category || 'Outros';
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(fav);
  }

  const sections = categoryOrder
    .filter(cat => grouped.has(cat) && cat !== 'Refeições')
    .map(cat => ({ category: cat, items: grouped.get(cat)! }));

  for (const [cat, items] of grouped) {
    if (!categoryOrder.includes(cat) && cat !== 'Refeições') {
      sections.push({ category: cat, items });
    }
  }

  const filterTerm = tableFilter.trim().toLowerCase();
  const filteredSections = filterTerm
    ? sections
        .map(s => ({ ...s, items: s.items.filter(f => f.food.toLowerCase().includes(filterTerm)) }))
        .filter(s => s.items.length > 0)
    : sections;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = categoryOrder.indexOf(active.id as string);
    const newIndex = categoryOrder.indexOf(over.id as string);
    if (oldIndex === -1 || newIndex === -1) return;
    setCategoryOrder(arrayMove(categoryOrder, oldIndex, newIndex));
  };


  const handleManualSaved = (saved: FavoriteEntry) => {
    setFavorites(prev => {
      const key = `${saved.foodKey}::${saved.quantityKey}`;
      const without = prev.filter(f => composeKey(f) !== key);
      return [...without, saved].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
    });
    setShowManualForm(false);
  };

  return (
    <>
      {portalTarget && createPortal(searchForm, portalTarget)}
      {showToast && (
        <S.Toast>
          ✓ Adicionado aos favoritos
          <S.ToastClose onClick={() => { setShowToast(false); setSearchResult(null); }}>×</S.ToastClose>
        </S.Toast>
      )}
    <S.Container>
      {searchResults}
      {photoError && <NL.Error>{photoError}</NL.Error>}
      {showManualForm && (
        <ManualFoodForm
          initialValues={photoInitialValues ?? undefined}
          onSaved={(entry) => { setPhotoInitialValues(null); handleManualSaved(entry); }}
          onCancel={() => { setPhotoInitialValues(null); setShowManualForm(false); }}
        />
      )}
      {favorites.length === 0 ? (
        <S.EmptyText>Nenhum favorito salvo.</S.EmptyText>
      ) : (
        <S.MasterDetail>
          <S.MasterList>
            <S.FilterBar>
              <S.FilterInput
                type="text"
                placeholder="Filtrar na lista..."
                value={tableFilter}
                onChange={e => setTableFilter(e.target.value)}
              />
              {tableFilter && (
                <S.FilterClear type="button" onClick={() => setTableFilter('')} aria-label="Limpar filtro">
                  &times;
                </S.FilterClear>
              )}
            </S.FilterBar>
            <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={filteredSections.map(s => s.category)} strategy={verticalListSortingStrategy}>
            {filteredSections.map(({ category, items }) => {
              const collapsed = filterTerm ? false : collapsedCats.has(category);
              return (
                <SortableCategoryWrapper key={category} id={category}>
                  {(dragListeners) => (<>
                  <S.CategoryHeader
                    $category={category}
                    onClick={() => setCollapsedCats(prev => {
                      const next = new Set(prev);
                      if (next.has(category)) next.delete(category);
                      else next.add(category);
                      localStorage.setItem(COLLAPSED_CATS_KEY, JSON.stringify([...next]));
                      return next;
                    })}
                  >
                    <S.DragHandle
                      {...dragListeners}
                      onClick={(e) => e.stopPropagation()}
                    >⠿</S.DragHandle>
                    <S.CategoryChevron $collapsed={collapsed}>&#9660;</S.CategoryChevron>
                    {category}
                    <S.CategoryCount>{items.length}</S.CategoryCount>
                  </S.CategoryHeader>
                  {!collapsed && (
                    <S.ListCard $category={category}>
                      {items.map(fav => {
                        const key = composeKey(fav);
                        const isSelected = selectedKey === key;
                        const calories = fav.nutrients.find(n => n.key === 'calories');

                        const computed = fav.nutriScoreGrade !== undefined
                          ? { nutriScore: fav.nutriScore ?? 0, nutriScoreGrade: fav.nutriScoreGrade }
                          : calculateScore(fav.nutrients, fav.category, fav.quantity);

                        return (
                          <S.FavoriteRow key={key}>
                            <S.FavoriteHeader onClick={() => selectItem(fav)} $foodImage={fav.foodImage} $selected={isSelected}>
                              <S.FoodName>{fav.food}</S.FoodName>
                              <S.Quantity>{fav.quantity}</S.Quantity>
                              <S.CalorieBadge>
                                {calories ? Math.round(calories.value) : 0} kcal
                              </S.CalorieBadge>
                              {computed.nutriScoreGrade ? (
                                <NutriScoreWidget grade={computed.nutriScoreGrade} score={computed.nutriScore} />
                              ) : computed.nutriScore > 0 ? (
                                <S.NutriScoreBadge title="Índice de Densidade Nutricional">
                                  IND {computed.nutriScore}
                                </S.NutriScoreBadge>
                              ) : null}
                            </S.FavoriteHeader>
                          </S.FavoriteRow>
                        );
                      })}
                    </S.ListCard>
                  )}
                  </>)}
                </SortableCategoryWrapper>
              );
            })}
              </SortableContext>
            </DndContext>
          </S.MasterList>

          <S.DetailPanel $visible={!!selectedKey}>
            {(() => {
              const selectedFav = selectedKey ? favorites.find(f => composeKey(f) === selectedKey) : null;
              if (!selectedFav) return <S.DetailEmpty>Selecione um alimento para ver detalhes</S.DetailEmpty>;

              const key = composeKey(selectedFav);
              const calories = selectedFav.nutrients.find(n => n.key === 'calories');
              const detailComputed = selectedFav.nutriScoreGrade !== undefined
                ? { nutriScore: selectedFav.nutriScore ?? 0, nutriScoreGrade: selectedFav.nutriScoreGrade }
                : calculateScore(selectedFav.nutrients, selectedFav.category, selectedFav.quantity);

              return (
                <>
                  <S.DetailHeader>
                    {selectedFav.foodImage && <S.DetailFoodImage src={selectedFav.foodImage} alt={selectedFav.food} />}
                    <S.DetailTitleRow>
                      <S.UnfavoriteButton
                        onClick={(e) => { e.stopPropagation(); handleRemove(e, selectedFav); }}
                        disabled={removingIds.has(key)}
                        title="Remover dos favoritos"
                      >
                        ★
                      </S.UnfavoriteButton>
                    {editingNameKey === key ? (
                      <S.FoodNameEditForm onSubmit={(e) => handleRenameSubmit(e, selectedFav)}>
                        <S.DetailNameInput
                          type="text"
                          value={editNameValue}
                          onChange={(e) => setEditNameValue(e.target.value)}
                          autoFocus
                          onBlur={() => handleRenameSubmit(null, selectedFav)}
                          onKeyDown={(e) => { if (e.key === 'Escape') { setEditingNameKey(null); } }}
                        />
                        <S.FoodNameEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</S.FoodNameEditBtn>
                      </S.FoodNameEditForm>
                    ) : (
                      <S.DetailTitle onClick={() => startEditName({ stopPropagation: () => {} } as React.MouseEvent, selectedFav)} title="Clique para renomear">
                        {selectedFav.food}
                        <S.DetailEditHint>&#9998;</S.DetailEditHint>
                      </S.DetailTitle>
                    )}
                    </S.DetailTitleRow>
                    <S.DetailMeta>
                      {detailComputed.nutriScoreGrade ? (
                        <NutriScoreWidget grade={detailComputed.nutriScoreGrade} score={detailComputed.nutriScore} />
                      ) : detailComputed.nutriScore > 0 ? (
                        <S.NutriScoreBadge title="Índice de Densidade Nutricional">
                          IND {detailComputed.nutriScore}
                        </S.NutriScoreBadge>
                      ) : null}
                      {editingQtyKey === key ? (
                        <S.FoodNameEditForm onSubmit={(e) => handleQuantitySubmit(e, selectedFav)}>
                          <S.FoodNameInput
                            type="text"
                            value={editQtyValue}
                            onChange={(e) => setEditQtyValue(e.target.value)}
                            autoFocus
                            onBlur={() => handleQuantitySubmit(null, selectedFav)}
                            onKeyDown={(e) => { if (e.key === 'Escape') { setEditingQtyKey(null); } }}
                            style={{ width: '140px' }}
                          />
                          <S.FoodNameEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</S.FoodNameEditBtn>
                        </S.FoodNameEditForm>
                      ) : (
                        <S.DetailQuantity onClick={() => startEditQuantity({ stopPropagation: () => {} } as React.MouseEvent, selectedFav)} title="Clique para alterar quantidade">
                          {selectedFav.quantity}
                          <S.DetailEditHint>&#9998;</S.DetailEditHint>
                        </S.DetailQuantity>
                      )}
                      <S.SourceBadge $source={selectedFav.source || 'edamam'}>
                        {selectedFav.source === 'manual' ? 'Manual' : selectedFav.source === 'openai' || selectedFav.source === 'claude' ? 'Claude' : 'Edamam'}
                      </S.SourceBadge>
                      <S.CategoryTagWrapper>
                        <S.CategoryTag
                          $category={selectedFav.category || 'Outros'}
                          onClick={(e) => { e.stopPropagation(); setCategoryDropdownKey(categoryDropdownKey === key ? null : key); }}
                          title="Alterar categoria"
                        >
                          {selectedFav.category || 'Outros'}
                        </S.CategoryTag>
                        {categoryDropdownKey === key && (
                          <S.CategoryDropdown>
                            {CATEGORIES.map(cat => (
                              <S.CategoryOption
                                key={cat}
                                $active={cat === (selectedFav.category || 'Outros')}
                                onClick={() => handleCategoryChange(selectedFav, cat)}
                              >
                                {cat}
                              </S.CategoryOption>
                            ))}
                          </S.CategoryDropdown>
                        )}
                      </S.CategoryTagWrapper>
                    </S.DetailMeta>
                    {addingAltQty ? (
                      <S.AltQtyForm onSubmit={(e) => handleAltQtySubmit(e, selectedFav)}>
                        <S.FoodNameInput
                          type="text"
                          value={altQtyValue}
                          onChange={(e) => setAltQtyValue(e.target.value)}
                          placeholder="Ex: 30g"
                          autoFocus
                          onKeyDown={(e) => { if (e.key === 'Escape') { setAddingAltQty(false); setAltQtyValue(''); } }}
                          style={{ width: '120px' }}
                        />
                        <S.FoodNameEditBtn type="submit" disabled={altQtySaving} onMouseDown={(e) => e.preventDefault()}>
                          {altQtySaving ? '...' : 'Salvar'}
                        </S.FoodNameEditBtn>
                        <S.AltQtyCancelBtn type="button" onClick={() => { setAddingAltQty(false); setAltQtyValue(''); }}>
                          Cancelar
                        </S.AltQtyCancelBtn>
                      </S.AltQtyForm>
                    ) : (
                      <S.AltQtyButton onClick={() => { setAddingAltQty(true); setAltQtyValue(''); }}>
                        + Salvar outra quantidade
                      </S.AltQtyButton>
                    )}
                  </S.DetailHeader>
                  {selectedFav.image && <NL.ImagePreview src={selectedFav.image} alt="Tabela nutricional" />}
                  <NutritionLabel
                    food={selectedFav.food}
                    quantity={selectedFav.quantity}
                    calories={calories?.value ?? 0}
                    nutrients={selectedFav.nutrients}
                    composition={selectedFav.composition}
                  />
                </>
              );
            })()}
          </S.DetailPanel>
        </S.MasterDetail>
      )}
    </S.Container>
    </>
  );
}

export default FavoritesList;
