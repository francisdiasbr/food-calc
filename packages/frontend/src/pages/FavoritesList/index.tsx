import React, { useState, useEffect, useRef } from 'react';
import { compressImage } from '../../utils/compressImage';
import { FavoriteEntry, NutritionResult, Nutrient, getNutrient } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import ManualFoodForm from '../../components/ManualFoodForm';
import NutrientTable from '../../components/NutrientTable/index';
import * as S from './styles';
import * as NL from '../../components/NutritionLookup/styles';
import { CATEGORIES, CATEGORY_GROUPS, GRADE_ORDER } from './constants';
import { api } from '../../utils/api';
import { useClickOutside } from '../../hooks/useClickOutside';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../utils/quantity';

// Toda subcategoria fora dos grupos conhecidos cai em "Outros" no menu
const GROUP_OF_CATEGORY = new Map(CATEGORY_GROUPS.flatMap(g => g.categories.map(c => [c, g.label] as const)));
const groupOf = (category: string) => GROUP_OF_CATEGORY.get(category) ?? 'Outros';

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

function NutritionLabel({ food, quantity, calories, nutrients, composition, onEditClick, onPropagateClick, propagating }: {
  food: string;
  quantity: string;
  calories: number;
  nutrients: Nutrient[];
  composition?: string;
  onEditClick?: () => void;
  onPropagateClick?: () => void;
  propagating?: boolean;
}) {
  return (
    <>
      {composition && <NL.Composition>{composition}</NL.Composition>}
    <NL.Label>
      <S.NutrientLabelTitleRow>
        <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {onPropagateClick && (
            <S.NutrientPropagateBtn
              onClick={onPropagateClick}
              disabled={propagating}
              $loading={propagating}
              title="Propagar nutrientes para receitas, refeições e histórico"
            >
              {propagating ? '⏳' : '↺'}
            </S.NutrientPropagateBtn>
          )}
          {onEditClick && (
            <S.NutrientEditPencil onClick={onEditClick} title="Editar nutrientes">✏️</S.NutrientEditPencil>
          )}
        </div>
      </S.NutrientLabelTitleRow>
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

      <NutrientTable nutrients={nutrients} />

      <NL.MediumDivider />
      <NL.Footer>
        *Valores Diários baseados em uma dieta de 2.000 kcal.
      </NL.Footer>
    </NL.Label>
    </>
  );
}

const boldKeys = new Set(['protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'omega3', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);
const NUTRIENT_ORDER = new Map(NUTRIENT_DEFS.map((d, i) => [d.key, i]));

function NutritionEditor({ fav, onSave, onCancel }: {
  fav: FavoriteEntry;
  onSave: (nutrients: Nutrient[], composition: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const n of fav.nutrients) {
      if (n.value > 0) init[n.key] = String(n.value);
    }
    return init;
  });
  const [composition, setComposition] = useState(fav.composition ?? '');
  const [saving, setSaving] = useState(false);
  const [addKey, setAddKey] = useState('');

  const shownKeys = new Set(
    NUTRIENT_DEFS
      .filter(d => d.key !== 'calories' && d.key !== 'water' && draft[d.key])
      .map(d => d.key)
  );

  const availableToAdd = NUTRIENT_DEFS.filter(
    d => d.key !== 'calories' && d.key !== 'water' && !shownKeys.has(d.key)
  );

  const handleAdd = () => {
    if (!addKey) return;
    setDraft(prev => ({ ...prev, [addKey]: '' }));
    setAddKey('');
  };

  const handleSave = async () => {
    setSaving(true);
    const nutrients: Nutrient[] = NUTRIENT_DEFS
      .map(def => {
        const raw = draft[def.key];
        const value = raw ? parseFloat(raw.replace(',', '.')) : 0;
        if (!value || isNaN(value)) return null;
        const percent = def.dv > 0 ? Math.round((value / def.dv) * 100) : 0;
        return { key: def.key, label: def.label, value, unit: def.unit, dv: def.dv, percent };
      })
      .filter((n): n is Nutrient => n !== null);
    await onSave(nutrients, composition);
    setSaving(false);
  };

  const visibleNutrients = NUTRIENT_DEFS
    .filter(d => d.key !== 'calories' && d.key !== 'water' && shownKeys.has(d.key))
    .sort((a, b) => (NUTRIENT_ORDER.get(a.key) ?? 999) - (NUTRIENT_ORDER.get(b.key) ?? 999));

  const calDef = NUTRIENT_DEFS.find(d => d.key === 'calories')!;

  return (
    <>
      <S.NutrientEditCompositionGroup>
        <label htmlFor="edit-composition">Composição / Ingredientes</label>
        <textarea
          id="edit-composition"
          value={composition}
          onChange={e => setComposition(e.target.value)}
          placeholder="Ex: Tomates 82%, cebola, sal, azeite..."
          rows={3}
        />
      </S.NutrientEditCompositionGroup>
      <NL.Label style={{ padding: '4px 8px' }}>
        <S.NutrientLabelTitleRow>
          <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <S.AltQtyCancelBtn type="button" onClick={onCancel}>Cancelar</S.AltQtyCancelBtn>
            <S.FoodNameEditBtn type="button" onClick={handleSave} disabled={saving}>
              {saving ? '...' : 'OK'}
            </S.FoodNameEditBtn>
          </div>
        </S.NutrientLabelTitleRow>
        <NL.ThinDivider />
        <NL.ServingInfo>
          <strong>{fav.food} — {fav.quantity}</strong>
        </NL.ServingInfo>
        <NL.ThickDivider />

        <NL.CalorieRow>
          <div>
            <NL.CalorieLabel>Total</NL.CalorieLabel>
            <br />
            <NL.CalorieAmount>Calorias</NL.CalorieAmount>
          </div>
          <S.CalorieEditInput
            type="number"
            min="0"
            step="0.1"
            value={draft[calDef.key] ?? ''}
            onChange={e => setDraft(prev => ({ ...prev, [calDef.key]: e.target.value }))}
            placeholder="0"
          />
        </NL.CalorieRow>
        <NL.MediumDivider />

        <NL.DvHeader>% Valor Diário*</NL.DvHeader>
        <NL.ThinDivider />

        {visibleNutrients.map(def => {
          const isBold = boldKeys.has(def.key);
          const isIndent = indentKeys.has(def.key);
          const isFirstMicro = def.key === 'vitaminA';
          return (
            <div key={def.key}>
              {isFirstMicro && <NL.ThickDivider />}
              <NL.NutrientRow $indent={isIndent}>
                <NL.NutrientLeft $bold={isBold}>{def.label}</NL.NutrientLeft>
                <S.NutrientInlineEdit>
                  <S.NutrientValueInput
                    type="number"
                    min="0"
                    step="0.01"
                    value={draft[def.key] ?? ''}
                    onChange={e => setDraft(prev => ({ ...prev, [def.key]: e.target.value }))}
                    placeholder="0"
                  />
                  <S.NutrientEditUnit>{def.unit}</S.NutrientEditUnit>
                </S.NutrientInlineEdit>
              </NL.NutrientRow>
            </div>
          );
        })}

        {availableToAdd.length > 0 && (
          <S.AddNutrientRow>
            <select value={addKey} onChange={e => setAddKey(e.target.value)}>
              <option value="">+ Adicionar nutriente</option>
              {availableToAdd.map(d => (
                <option key={d.key} value={d.key}>{d.label} ({d.unit})</option>
              ))}
            </select>
            {addKey && (
              <S.FoodNameEditBtn type="button" onClick={handleAdd}>+</S.FoodNameEditBtn>
            )}
          </S.AddNutrientRow>
        )}

        <NL.MediumDivider />
        <NL.Footer>*Valores Diários baseados em uma dieta de 2.000 kcal.</NL.Footer>
      </NL.Label>
    </>
  );
}

interface FavoritesListProps {
  favorites: FavoriteEntry[];
  loading: boolean;
  error: string;
  setFavorites: React.Dispatch<React.SetStateAction<FavoriteEntry[]>>;
}

function FavoritesList({ favorites, loading, error, setFavorites }: FavoritesListProps) {
  // --- UI state ---
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [editingNameKey, setEditingNameKey] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [editingBrandKey, setEditingBrandKey] = useState<string | null>(null);
  const [editBrandValue, setEditBrandValue] = useState('');
  const [editingQtyKey, setEditingQtyKey] = useState<string | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');
  const [categoryDropdownKey, setCategoryDropdownKey] = useState<string | null>(null);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const mobileCatRef = useRef<HTMLDivElement>(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoPhase, setPhotoPhase] = useState<'parse' | 'result' | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [photoInitialValues, setPhotoInitialValues] = useState<{ composition?: string; food?: string; foodImage?: string; nutrients?: Record<string, number>; quantity?: string } | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const foodImageInputRef = useRef<HTMLInputElement>(null);
  // A listagem não traz foodImage (base64 pesado); busca ao abrir o detalhe.
  const fetchedImageKeys = useRef<Set<string>>(new Set());
  const [imageLoadingKey, setImageLoadingKey] = useState<string | null>(null);
  const [addingAltQty, setAddingAltQty] = useState(false);
  const [altQtyValue, setAltQtyValue] = useState('');
  const [altQtySaving, setAltQtySaving] = useState(false);
  const [editingNutrients, setEditingNutrients] = useState(false);
  const [propagating, setPropagating] = useState(false);
  const [propagateToast, setPropagateToast] = useState<string | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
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


  useEffect(() => {
    if (!showToast) return;
    const timer = setTimeout(() => {
      setShowToast(false);
      setSearchResult(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [showToast]);

  // Reset nutrient edit mode when selection changes
  useEffect(() => { setEditingNutrients(false); }, [selectedKey]);

  // Close category dropdown on outside click
  useEffect(() => {
    if (!categoryDropdownKey) return;
    const handleClick = () => setCategoryDropdownKey(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [categoryDropdownKey]);

  useClickOutside(mobileCatRef, () => setMobileCatOpen(false), mobileCatOpen);

  const composeKey = (f: FavoriteEntry) => `${f.foodKey}::${f.quantityKey}`;

  // Carrega a imagem do item selecionado sob demanda e mescla no estado, para que
  // editar/duplicar quantidade (que reenviam fav.foodImage) preservem a foto.
  useEffect(() => {
    if (!selectedKey) return;
    const fav = favorites.find(f => composeKey(f) === selectedKey);
    if (!fav || fav.foodImage || fetchedImageKeys.current.has(selectedKey)) return;

    let cancelled = false;
    setImageLoadingKey(selectedKey);
    api.get<{ foodImage: string | null }>(
      `/api/favorites/image?foodKey=${encodeURIComponent(fav.foodKey)}&quantityKey=${encodeURIComponent(fav.quantityKey)}`
    )
      .then(({ foodImage }) => {
        fetchedImageKeys.current.add(selectedKey);
        if (cancelled || !foodImage) return;
        setFavorites(prev => prev.map(f => composeKey(f) === selectedKey ? { ...f, foodImage } : f));
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setImageLoadingKey(null); });

    return () => { cancelled = true; };
  }, [selectedKey]);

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

      // O ApiError já carrega a mensagem do backend (404 de não encontrado,
      // 429 de rate limit da Edamam), exibida pelo catch abaixo.
      const data = await api.post<NutritionResult>('/api/calories', body);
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
        await api.delete('/api/favorites', { foodKey: searchResult.foodKey, quantityKey: searchResult.quantityKey });
        setSearchResult({ ...searchResult, favorited: false });
        setFavorites(prev => prev.filter(f =>
          !(f.foodKey === searchResult.foodKey && f.quantityKey === searchResult.quantityKey)
        ));
      } else {
        const saved = await api.post<FavoriteEntry>('/api/favorites', {
          food: searchResult.food,
          quantity: searchResult.quantity,
          source: searchResult.source,
          category: 'Não categorizado',
          nutrients: searchResult.nutrients,
          foodKey: searchResult.foodKey,
          quantityKey: searchResult.quantityKey,
        });
        setSearchResult({ ...searchResult, favorited: true });
        setShowToast(true);
        setFavorites(prev => {
          const key = `${saved.foodKey}::${saved.quantityKey}`;
          const without = prev.filter(f => composeKey(f) !== key);
          return [...without, saved].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
        });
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
      await api.delete('/api/favorites', { foodKey: fav.foodKey, quantityKey: fav.quantityKey });
      setFavorites(prev => prev.filter(f => composeKey(f) !== key));
      if (selectedKey === key) setSelectedKey(null);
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
      await api.patch('/api/favorites', { foodKey: fav.foodKey, quantityKey: fav.quantityKey, food: newName });
      const key = composeKey(fav);
      setFavorites(prev => prev.map(f => composeKey(f) === key ? { ...f, food: newName } : f));
    } catch {
      // silently fail
    } finally {
      setEditingNameKey(null);
    }
  };

  const startEditBrand = (e: React.MouseEvent, fav: FavoriteEntry) => {
    e.stopPropagation();
    setEditingBrandKey(composeKey(fav));
    setEditBrandValue(fav.brand || '');
  };

  const handleBrandSubmit = async (e: React.FormEvent | null, fav: FavoriteEntry) => {
    e?.preventDefault();
    e?.stopPropagation();
    const newBrand = editBrandValue.trim();
    if (newBrand === (fav.brand || '')) {
      setEditingBrandKey(null);
      return;
    }

    try {
      await api.patch('/api/favorites', { foodKey: fav.foodKey, quantityKey: fav.quantityKey, brand: newBrand || null });
      const k = composeKey(fav);
      setFavorites(prev => prev.map(f => composeKey(f) === k ? { ...f, brand: newBrand || undefined } : f));
    } catch {
      // silently fail
    } finally {
      setEditingBrandKey(null);
    }
  };

  const startEditQuantity = (e: React.MouseEvent, fav: FavoriteEntry) => {
    e.stopPropagation();
    setEditingQtyKey(composeKey(fav));
    setEditQtyValue(fav.quantity);
  };

  const handleQuantitySubmit = async (e: React.FormEvent | null, fav: FavoriteEntry) => {
    e?.preventDefault();
    e?.stopPropagation();
    const newQty = editQtyValue.trim();
    if (!newQty || newQty === fav.quantity) {
      setEditingQtyKey(null);
      return;
    }

    const ratio = calcRatio(fav.quantity, newQty);
    if (ratio === 'incompatible') {
      setQtyError(incompatibleQuantityMessage(fav.quantity, newQty));
      return;
    }
    setQtyError(null);

    const newNutrients = ratio
      ? scaleNutrients(fav.nutrients, ratio)
      : fav.nutrients;

    const oldKey = composeKey(fav);
    const newQuantityKey = newQty.toLowerCase().replace(/\s+/g, '_');

    try {
      await api.delete('/api/favorites', { foodKey: fav.foodKey, quantityKey: fav.quantityKey });

      await api.post('/api/favorites', {
        food: fav.food,
        foodKey: fav.foodKey,
        quantity: newQty,
        quantityKey: newQuantityKey,
        source: fav.source,
        category: fav.category,
        brand: fav.brand,
        image: fav.image,
        foodImage: fav.foodImage,
        nutrients: newNutrients,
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
      await api.patch('/api/favorites', { foodKey: fav.foodKey, quantityKey: fav.quantityKey, category: newCategory });
      setFavorites(prev => prev.map(f => composeKey(f) === key ? { ...f, category: newCategory } : f));
    } catch {
      // silently fail
    }
  };


  const handleNutrientSave = async (nutrients: Nutrient[], composition: string) => {
    const fav = favorites.find(f => composeKey(f) === selectedKey);
    if (!fav) return;
    await api.patch('/api/favorites', {
      foodKey: fav.foodKey, quantityKey: fav.quantityKey, nutrients, composition: composition || undefined,
    });
    setFavorites(prev => prev.map(f =>
      composeKey(f) === selectedKey ? { ...f, nutrients, composition: composition || undefined } : f
    ));
    setEditingNutrients(false);
  };

  const handlePropagate = async () => {
    const fav = favorites.find(f => composeKey(f) === selectedKey);
    if (!fav) return;
    setPropagating(true);
    try {
      const data = await api.post<{ dailyMealsUpdated: number; recipesUpdated: number; mealsUpdated: number }>(
        '/api/favorites/propagate',
        { foodKey: fav.foodKey, quantityKey: fav.quantityKey },
      );
      const parts = [];
      if (data.dailyMealsUpdated > 0) parts.push(`${data.dailyMealsUpdated} entrada${data.dailyMealsUpdated > 1 ? 's' : ''} no histórico`);
      if (data.recipesUpdated > 0) parts.push(`${data.recipesUpdated} receita${data.recipesUpdated > 1 ? 's' : ''}`);
      if (data.mealsUpdated > 0) parts.push(`${data.mealsUpdated} refeição${data.mealsUpdated > 1 ? 'ões' : ''}`);
      setPropagateToast(parts.length > 0 ? `Atualizado: ${parts.join(', ')}` : 'Nenhuma ocorrência encontrada');
      setTimeout(() => setPropagateToast(null), 4000);
    } finally {
      setPropagating(false);
    }
  };

  const handleAltQtySubmit = async (e: React.FormEvent, fav: FavoriteEntry) => {
    e.preventDefault();
    const newQty = altQtyValue.trim();
    if (!newQty) return;

    const ratio = calcRatio(fav.quantity, newQty);
    if (ratio === 'incompatible') {
      setQtyError(incompatibleQuantityMessage(fav.quantity, newQty));
      return;
    }
    setQtyError(null);

    const newNutrients = ratio
      ? scaleNutrients(fav.nutrients, ratio)
      : fav.nutrients;

    const newQuantityKey = newQty.toLowerCase().replace(/\s+/g, '_');

    setAltQtySaving(true);
    try {
      const saved = await api.post<FavoriteEntry>('/api/favorites', {
        food: fav.food,
        foodKey: fav.foodKey,
        quantity: newQty,
        quantityKey: newQuantityKey,
        source: fav.source,
        category: fav.category,
        brand: fav.brand,
        foodImage: fav.foodImage,
        nutrients: newNutrients,
      });
      setFavorites(prev => {
        const newKey = `${saved.foodKey}::${saved.quantityKey}`;
        const without = prev.filter(f => composeKey(f) !== newKey);
        return [...without, saved].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
      });
      setSelectedKey(`${saved.foodKey}::${saved.quantityKey}`);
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
    setPhotoPhase('parse');

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const { id } = await api.post<{ id: string }>('/api/parse-nutrition-label', {
        image: base64, mimeType: file.type,
      });
      setPhotoPhase('result');

      // Poll until Claude Code submits the result (max 5min)
      const deadline = Date.now() + 300_000;
      const poll = async (): Promise<void> => {
        if (Date.now() > deadline) throw new Error('Tempo esgotado.');
        const data = await api.get<any>(`/api/parse-nutrition-label/${id}/result`);
        if (data.status === 'pending') {
          await new Promise(resolve => setTimeout(resolve, 2000));
          return poll();
        }
        setPhotoInitialValues({ composition: data.composition, food: data.food, foodImage: data.foodImage, nutrients: data.nutrients, quantity: data.quantity });
        setShowManualForm(true);
        setPhotoLoading(false);
        setPhotoPhase(null);
      };

      poll().catch(() => {
        setPhotoError('Não foi possível processar a foto. Tente novamente.');
        setPhotoLoading(false);
        setPhotoPhase(null);
      });
    } catch {
      setPhotoError('Não foi possível enviar a imagem.');
      setPhotoLoading(false);
      setPhotoPhase(null);
    }
  };

  // =============================================
  // Food image upload
  // =============================================

  const handleFoodImageSelect = async (e: React.ChangeEvent<HTMLInputElement>, fav: FavoriteEntry) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setPhotoError('');
    try {
      const base64 = await compressImage(file);
      await api.patch('/api/favorites', { foodKey: fav.foodKey, quantityKey: fav.quantityKey, foodImage: base64 });
      const key = composeKey(fav);
      setFavorites(prev => prev.map(f => composeKey(f) === key ? { ...f, foodImage: base64 } : f));
    } catch {
      setPhotoError('Não foi possível salvar a foto.');
    }
  };

  // =============================================
  // Render: Search section
  // =============================================

  const searchForm = (
    <NL.SearchForm onSubmit={handleSearchSubmit}>
      <NL.FormGroup>
        <NL.InputWrapper>
          <input
            id="search-food"
            type="text"
            value={searchFood}
            onChange={(e) => setSearchFood(e.target.value)}
            placeholder="Adicionar alimento"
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
        <S.BtnLabel>{searchLoading ? 'Buscando...' : 'Buscar no Edamam'}</S.BtnLabel>
        <S.BtnIcon>🔍</S.BtnIcon>
      </NL.SearchButton>
      <S.AddManualButton type="button" onClick={() => { setPhotoInitialValues(null); setShowManualForm(prev => !prev); }}>
        <S.BtnLabel>{showManualForm ? '− Manual' : '+ Manual'}</S.BtnLabel>
        <S.BtnIcon>✍️</S.BtnIcon>
      </S.AddManualButton>
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handlePhotoSelect}
      />
      <S.PhotoButton type="button" onClick={() => !photoLoading && photoInputRef.current?.click()} disabled={photoLoading} title={photoLoading ? 'Aguardando Claude Code processar a foto...' : 'Inserir via foto de tabela nutricional'}>
        {photoPhase === 'parse' ? 'Aguardando o parse...' : photoPhase === 'result' ? 'Aguardando o resultado...' : (
          <>
            <S.BtnLabel>+ Imagem</S.BtnLabel>
            <S.BtnIcon>📷</S.BtnIcon>
          </>
        )}
      </S.PhotoButton>
    </NL.SearchForm>
  );

  const searchResults = (
    <>
      {searchError && <NL.Error>{searchError}</NL.Error>}

      {searchResult && (() => {
        const caloriesNutrient = getNutrient(searchResult, 'calories');
        const searchComputed = {
          nutriScore: searchResult.nutriScore ?? 0,
          nutriScoreGrade: searchResult.nutriScoreGrade ?? null,
        };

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

                <NutrientTable nutrients={searchResult.nutrients} />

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

  if (error) return (
    <S.Container>
      <S.SearchBar>{searchForm}</S.SearchBar>
      {searchResults}
      <S.ErrorText>{error}</S.ErrorText>
    </S.Container>
  );

  // Group by category
  const grouped = new Map<string, FavoriteEntry[]>();
  for (const fav of favorites) {
    const cat = fav.category || 'Não categorizado';
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(fav);
  }

  // O menu lista os grupos (Frutas, Vegetais...), cada um somando as suas subcategorias
  const listable = favorites.filter(f => (f.category || 'Não categorizado') !== 'Refeições');
  const groupSections = CATEGORY_GROUPS
    .map(g => ({ label: g.label, items: listable.filter(f => groupOf(f.category || 'Não categorizado') === g.label) }))
    .filter(g => loading || g.items.length > 0);

  const allCategories = Array.from(new Set([
    ...CATEGORIES,
    ...Array.from(grouped.keys()).filter(cat => cat !== 'Refeições'),
  ])).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const filterTerm = normalize(tableFilter.trim());
  const filteredItems = filterTerm ? listable.filter(f => normalize(f.food).includes(filterTerm)) : listable;

  // Sem grupo escolhido, a lista abre nos últimos alimentos inseridos — antes
  // caía na maior categoria (Industrializado), que não mostra nada de novo.
  const effectiveGroup = groupSections.find(g => g.label === selectedGroup) ?? null;

  const recentItems = [...favorites].sort((a, b) =>
    (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
  );

  // Com um grupo escolhido, a lista se divide em blocos por subcategoria, na
  // ordem em que elas aparecem no grupo; busca e recentes ficam num bloco só
  const displaySections: { title: string | null; items: FavoriteEntry[] }[] = filterTerm
    ? [{ title: null, items: filteredItems }]
    : effectiveGroup
      ? Array.from(new Set([
          ...(CATEGORY_GROUPS.find(g => g.label === effectiveGroup.label)?.categories ?? []),
          ...effectiveGroup.items.map(f => f.category || 'Não categorizado'),
        ]))
          .map(cat => ({ title: cat, items: effectiveGroup.items.filter(f => (f.category || 'Não categorizado') === cat) }))
          .filter(sec => sec.items.length > 0)
      : [{ title: null, items: recentItems }];
  const displayItems = displaySections.flatMap(sec => sec.items);


  const handleManualSaved = (saved: FavoriteEntry) => {
    setFavorites(prev => {
      const key = `${saved.foodKey}::${saved.quantityKey}`;
      const without = prev.filter(f => composeKey(f) !== key);
      return [...without, saved].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
    });
    setShowManualForm(false);
  };

  function renderSidebarContent() {
    return groupSections.map(({ label, items }) => (
      <S.SidebarGroupItem
        key={label}
        $active={!filterTerm && effectiveGroup?.label === label}
        $groupLabel={label}
        onClick={() => { setSelectedGroup(label); setTableFilter(''); }}
      >
        <S.SidebarLabel>{label}</S.SidebarLabel>
        {!loading && <S.SidebarCount>{items.length}</S.SidebarCount>}
      </S.SidebarGroupItem>
    ));
  }

  return (
    <>
      {showToast && (
        <S.Toast>
          ✓ Adicionado aos favoritos
          <S.ToastClose onClick={() => { setShowToast(false); setSearchResult(null); }}>×</S.ToastClose>
        </S.Toast>
      )}
      {propagateToast && (
        <S.Toast>
          ↺ {propagateToast}
        </S.Toast>
      )}
    <S.Container>
      <S.SearchBar>{searchForm}</S.SearchBar>
      {searchResults}
      {photoError && <NL.Error>{photoError}</NL.Error>}
      {showManualForm && (
        <ManualFoodForm
          initialValues={photoInitialValues ?? undefined}
          onSaved={(entry) => { setPhotoInitialValues(null); handleManualSaved(entry); }}
          onCancel={() => { setPhotoInitialValues(null); setShowManualForm(false); }}
        />
      )}
      {(!loading && favorites.length === 0) ? (
        <S.EmptyText>Nenhum favorito salvo.</S.EmptyText>
      ) : (
        <S.MasterDetail>
          <S.Sidebar $collapsed={sidebarCollapsed}>
            <S.SidebarToggleBtn onClick={() => setSidebarCollapsed(c => !c)} title={sidebarCollapsed ? 'Expandir categorias' : 'Colapsar categorias'} $collapsed={sidebarCollapsed}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="1.5" y="1.5" width="15" height="15" rx="3" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="6" y1="1.5" x2="6" y2="16.5" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
            </S.SidebarToggleBtn>
            {!sidebarCollapsed && renderSidebarContent()}
          </S.Sidebar>
          <S.MasterList>
            <S.FilterGroup>
              <S.FilterBar>
                <S.FilterInput
                  type="text"
                  placeholder="Pesquisar favoritos"
                  value={tableFilter}
                  onChange={e => setTableFilter(e.target.value)}
                />
                {tableFilter && (
                  <S.FilterClear type="button" onClick={() => setTableFilter('')} aria-label="Limpar filtro">
                    &times;
                  </S.FilterClear>
                )}
              </S.FilterBar>
              {!filterTerm && (
                <S.MobileCategoryWrapper ref={mobileCatRef}>
                  <S.MobileCategoryButton $open={mobileCatOpen} onClick={() => setMobileCatOpen(o => !o)}>
                    <span>{effectiveGroup?.label ?? 'Recentes'}</span>
                    <S.MobileCategoryChevron $open={mobileCatOpen}>▼</S.MobileCategoryChevron>
                  </S.MobileCategoryButton>
                  {mobileCatOpen && (
                    <S.MobileCategoryDropdown>
                      {groupSections.map(({ label, items }) => (
                        <S.MobileCategoryOption
                          key={label}
                          $active={label === effectiveGroup?.label}
                          onClick={() => { setSelectedGroup(label); setTableFilter(''); setMobileCatOpen(false); }}
                        >
                          {label} ({items.length})
                        </S.MobileCategoryOption>
                      ))}
                    </S.MobileCategoryDropdown>
                  )}
                </S.MobileCategoryWrapper>
              )}
            </S.FilterGroup>
            {loading ? (
              <S.LoadingText>Carregando favoritos...</S.LoadingText>
            ) : displayItems.length === 0 ? (
              <S.EmptyText>Nenhum resultado.</S.EmptyText>
            ) : (
              displaySections.map(section => (
                <S.ListSection key={section.title ?? 'all'}>
                  {section.title && <S.ListSectionTitle $category={section.title}>{section.title}</S.ListSectionTitle>}
                  <S.ListCard>
                    {section.items.map(fav => {
                      const key = composeKey(fav);
                      const isSelected = selectedKey === key;
                      const calories = fav.nutrients.find(n => n.key === 'calories');
                      const computed = { nutriScore: fav.nutriScore ?? 0, nutriScoreGrade: fav.nutriScoreGrade ?? null };
                      return (
                        <S.FavoriteRow key={key}>
                          <S.FavoriteHeader onClick={() => selectItem(fav)} $selected={isSelected}>
                            <S.FoodNameGroup>
                              <S.FoodNameTexts>
                                <S.FoodName>{fav.food}</S.FoodName>
                                {fav.brand && <S.BrandTag>{fav.brand}</S.BrandTag>}
                              </S.FoodNameTexts>
                            </S.FoodNameGroup>
                            <S.FoodMeta>
                              <S.Quantity>{fav.quantity}</S.Quantity>
                              <S.CalorieBadge>
                                {calories ? Math.round(calories.value) : 0} kcal
                              </S.CalorieBadge>
                              <S.FoodMetaRight>
                              {computed.nutriScoreGrade ? (
                                <NutriScoreWidget grade={computed.nutriScoreGrade} score={computed.nutriScore} />
                              ) : computed.nutriScore > 0 ? (
                                <S.NutriScoreBadge title="Índice de Densidade Nutricional">
                                  IND {computed.nutriScore}
                                </S.NutriScoreBadge>
                              ) : null}
                              </S.FoodMetaRight>
                            </S.FoodMeta>
                          </S.FavoriteHeader>
                        </S.FavoriteRow>
                      );
                    })}
                  </S.ListCard>
                </S.ListSection>
              ))
            )}
          </S.MasterList>

          <S.DetailPanel $visible={!!selectedKey}>
            {(() => {
              const selectedFav = selectedKey ? favorites.find(f => composeKey(f) === selectedKey) : null;
              if (!selectedFav) return <S.DetailEmpty>Selecione um alimento para ver detalhes</S.DetailEmpty>;

              const key = composeKey(selectedFav);
              const calories = selectedFav.nutrients.find(n => n.key === 'calories');
              const detailComputed = {
                nutriScore: selectedFav.nutriScore ?? 0,
                nutriScoreGrade: selectedFav.nutriScoreGrade ?? null,
              };

              return (
                <>
                  <S.DetailHeader>
                    <input
                      ref={foodImageInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={e => handleFoodImageSelect(e, selectedFav)}
                    />
                    <S.DetailFoodImageWrapper>
                      {selectedFav.foodImage ? (
                        <>
                          <S.DetailFoodImage src={selectedFav.foodImage} alt={selectedFav.food} />
                          <S.DetailFoodImageEditBtn
                            type="button"
                            title="Trocar foto"
                            onClick={() => foodImageInputRef.current?.click()}
                          >
                            ✎
                          </S.DetailFoodImageEditBtn>
                        </>
                      ) : imageLoadingKey === key ? (
                        <S.DetailFoodImagePlaceholder title="Carregando foto" $loading />
                      ) : (
                        <S.DetailFoodImagePlaceholder
                          title="Adicionar foto"
                          onClick={() => foodImageInputRef.current?.click()}
                        >
                          📷
                        </S.DetailFoodImagePlaceholder>
                      )}
                    </S.DetailFoodImageWrapper>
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
                    {editingBrandKey === key ? (
                      <S.FoodNameEditForm onSubmit={(e) => handleBrandSubmit(e, selectedFav)}>
                        <S.DetailBrandInput
                          type="text"
                          value={editBrandValue}
                          onChange={(e) => setEditBrandValue(e.target.value)}
                          autoFocus
                          placeholder="Marca do produto"
                          onBlur={() => handleBrandSubmit(null, selectedFav)}
                          onKeyDown={(e) => { if (e.key === 'Escape') { setEditingBrandKey(null); } }}
                        />
                        <S.FoodNameEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</S.FoodNameEditBtn>
                      </S.FoodNameEditForm>
                    ) : (
                      <S.DetailBrand
                        onClick={() => startEditBrand({ stopPropagation: () => {} } as React.MouseEvent, selectedFav)}
                        title="Clique para editar marca"
                      >
                        {selectedFav.brand || '+ marca'}
                        <S.DetailEditHint>&#9998;</S.DetailEditHint>
                      </S.DetailBrand>
                    )}
                    <S.DetailMeta>
                      {detailComputed.nutriScoreGrade ? (
                        <NutriScoreWidget grade={detailComputed.nutriScoreGrade} score={detailComputed.nutriScore} />
                      ) : detailComputed.nutriScore > 0 ? (
                        <S.NutriScoreBadge title="Índice de Densidade Nutricional">
                          IND {detailComputed.nutriScore}
                        </S.NutriScoreBadge>
                      ) : null}
                      {editingQtyKey === key ? (
                        <>
                        <S.FoodNameEditForm onSubmit={(e) => handleQuantitySubmit(e, selectedFav)}>
                          <S.FoodNameInput
                            type="text"
                            value={editQtyValue}
                            onChange={(e) => { setEditQtyValue(e.target.value); setQtyError(null); }}
                            autoFocus
                            onBlur={() => handleQuantitySubmit(null, selectedFav)}
                            onKeyDown={(e) => { if (e.key === 'Escape') { setEditingQtyKey(null); setQtyError(null); } }}
                            style={{ width: '140px' }}
                          />
                          <S.FoodNameEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</S.FoodNameEditBtn>
                        </S.FoodNameEditForm>
                        {qtyError && <S.QtyError>{qtyError}</S.QtyError>}
                        </>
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
                          $category={selectedFav.category || 'Não categorizado'}
                          onClick={(e) => { e.stopPropagation(); setCategoryDropdownKey(categoryDropdownKey === key ? null : key); }}
                          title="Alterar categoria"
                        >
                          {selectedFav.category || 'Não categorizado'}
                        </S.CategoryTag>
                        {categoryDropdownKey === key && (
                          <S.CategoryDropdown>
                            {allCategories.map(cat => (
                              <S.CategoryOption
                                key={cat}
                                $active={cat === (selectedFav.category || 'Não categorizado')}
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
                      <>
                      <S.AltQtyForm onSubmit={(e) => handleAltQtySubmit(e, selectedFav)}>
                        <S.FoodNameInput
                          type="text"
                          value={altQtyValue}
                          onChange={(e) => { setAltQtyValue(e.target.value); setQtyError(null); }}
                          placeholder="Ex: 30g"
                          autoFocus
                          onKeyDown={(e) => { if (e.key === 'Escape') { setAddingAltQty(false); setAltQtyValue(''); setQtyError(null); } }}
                          style={{ width: '120px' }}
                        />
                        <S.FoodNameEditBtn type="submit" disabled={altQtySaving} onMouseDown={(e) => e.preventDefault()}>
                          {altQtySaving ? '...' : 'Salvar'}
                        </S.FoodNameEditBtn>
                        <S.AltQtyCancelBtn type="button" onClick={() => { setAddingAltQty(false); setAltQtyValue(''); setQtyError(null); }}>
                          Cancelar
                        </S.AltQtyCancelBtn>
                      </S.AltQtyForm>
                      {qtyError && <S.QtyError>{qtyError}</S.QtyError>}
                      </>
                    ) : (
                      <S.AltQtyButton onClick={() => { setAddingAltQty(true); setAltQtyValue(''); }}>
                        + Salvar outra quantidade
                      </S.AltQtyButton>
                    )}
                  </S.DetailHeader>
                  {selectedFav.image && <NL.ImagePreview src={selectedFav.image} alt="Tabela nutricional" />}
                  {editingNutrients ? (
                    <NutritionEditor
                      fav={selectedFav}
                      onSave={handleNutrientSave}
                      onCancel={() => setEditingNutrients(false)}
                    />
                  ) : (
                    <NutritionLabel
                      food={selectedFav.food}
                      quantity={selectedFav.quantity}
                      calories={calories?.value ?? 0}
                      nutrients={selectedFav.nutrients}
                      composition={selectedFav.composition}
                      onEditClick={() => setEditingNutrients(true)}
                      onPropagateClick={handlePropagate}
                      propagating={propagating}
                    />
                  )}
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
