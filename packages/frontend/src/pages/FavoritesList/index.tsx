import React, { useState, useEffect, useRef } from 'react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FavoriteEntry, NutritionResult, Nutrient, getNutrient } from '../../types';
import { calculateScore } from '../../utils/nutriScore';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import ManualFoodForm from '../../components/ManualFoodForm';
import NutrientTable from '../../components/NutrientTable/index';
import * as S from './styles';
import * as NL from '../../components/NutritionLookup/styles';
import { CATEGORIES, CATEGORY_GROUPS, GRADE_ORDER } from './constants';
import { API_BASE } from '../../utils/apiBase';

const allGroupedCats = new Set(CATEGORY_GROUPS.flatMap(g => g.categories));

const CATEGORY_ORDER_KEY = 'food-calc:category-order';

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
  const [addingAltQty, setAddingAltQty] = useState(false);
  const [altQtyValue, setAltQtyValue] = useState('');
  const [altQtySaving, setAltQtySaving] = useState(false);
  const [editingNutrients, setEditingNutrients] = useState(false);
  const [propagating, setPropagating] = useState(false);
  const [propagateToast, setPropagateToast] = useState<string | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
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

  // Close mobile category dropdown on outside click
  useEffect(() => {
    if (!mobileCatOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (mobileCatRef.current && !mobileCatRef.current.contains(e.target as Node)) {
        setMobileCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [mobileCatOpen]);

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

      const response = await fetch(`${API_BASE}/api/calories`, {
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
        await fetch(`${API_BASE}/api/favorites`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foodKey: searchResult.foodKey, quantityKey: searchResult.quantityKey }),
        });
        setSearchResult({ ...searchResult, favorited: false });
        setFavorites(prev => prev.filter(f =>
          !(f.foodKey === searchResult.foodKey && f.quantityKey === searchResult.quantityKey)
        ));
      } else {
        const saveRes = await fetch(`${API_BASE}/api/favorites`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            food: searchResult.food,
            quantity: searchResult.quantity,
            source: searchResult.source,
            category: 'Não categorizado',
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
      const response = await fetch(`${API_BASE}/api/favorites`, {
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
      const response = await fetch(`${API_BASE}/api/favorites`, {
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
      const response = await fetch(`${API_BASE}/api/favorites`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey, brand: newBrand || null }),
      });

      if (response.ok) {
        const k = composeKey(fav);
        setFavorites(prev => prev.map(f => composeKey(f) === k ? { ...f, brand: newBrand || undefined } : f));
      }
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

  const parseQty = (s: string): { API_BASE: number; type: 'weight' | 'volume' | 'count' } | null => {
    const n = s.replace(',', '.').toLowerCase().trim();
    const kg  = n.match(/(\d+(?:\.\d+)?)\s*kg/);        if (kg)  return { API_BASE: parseFloat(kg[1])  * 1000, type: 'weight' };
    const g   = n.match(/(\d+(?:\.\d+)?)\s*g(?:r(?:ama?s?)?)?\b/); if (g) return { API_BASE: parseFloat(g[1]),         type: 'weight' };
    const mg  = n.match(/(\d+(?:\.\d+)?)\s*mg/);        if (mg)  return { API_BASE: parseFloat(mg[1])  / 1000, type: 'weight' };
    const l   = n.match(/(\d+(?:\.\d+)?)\s*l(?:itro?s?)?\b/); if (l) return { API_BASE: parseFloat(l[1]) * 1000, type: 'volume' };
    const cl  = n.match(/(\d+(?:\.\d+)?)\s*cl/);        if (cl)  return { API_BASE: parseFloat(cl[1])  * 10,   type: 'volume' };
    const ml  = n.match(/(\d+(?:\.\d+)?)\s*ml/);        if (ml)  return { API_BASE: parseFloat(ml[1]),          type: 'volume' };
    const num = n.match(/(\d+(?:\.\d+)?)/);              if (num) return { API_BASE: parseFloat(num[1]),         type: 'count'  };
    return null;
  };

  const calcRatio = (oldQty: string, newQty: string): number | 'incompatible' | null => {
    const old = parseQty(oldQty);
    const next = parseQty(newQty);
    if (!old || !next) return null;
    if (old.type !== next.type) return 'incompatible';
    if (old.API_BASE === 0) return null;
    return next.API_BASE / old.API_BASE;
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
      const oldType = parseQty(fav.quantity)?.type;
      const newType = parseQty(newQty)?.type;
      const typeLabel: Record<string, string> = { weight: 'peso (g/kg)', volume: 'volume (ml/l)', count: 'contagem' };
      setQtyError(`Unidades incompatíveis: "${fav.quantity}" é ${typeLabel[oldType!] ?? oldType} e "${newQty}" é ${typeLabel[newType!] ?? newType}. Use a mesma unidade.`);
      return;
    }
    setQtyError(null);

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
      await fetch(`${API_BASE}/api/favorites`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey }),
      });

      await fetch(`${API_BASE}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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
      const response = await fetch(`${API_BASE}/api/favorites`, {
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


  const handleNutrientSave = async (nutrients: Nutrient[], composition: string) => {
    const fav = favorites.find(f => composeKey(f) === selectedKey);
    if (!fav) return;
    await fetch(`${API_BASE}/api/favorites`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey, nutrients, composition: composition || undefined }),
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
      const res = await fetch(`${API_BASE}/api/favorites/propagate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey }),
      });
      const data = await res.json();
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
      const oldType = parseQty(fav.quantity)?.type;
      const newType = parseQty(newQty)?.type;
      const typeLabel: Record<string, string> = { weight: 'peso (g/kg)', volume: 'volume (ml/l)', count: 'contagem' };
      setQtyError(`Unidades incompatíveis: "${fav.quantity}" é ${typeLabel[oldType!] ?? oldType} e "${newQty}" é ${typeLabel[newType!] ?? newType}. Use a mesma unidade.`);
      return;
    }
    setQtyError(null);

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
      const saveRes = await fetch(`${API_BASE}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food: fav.food,
          foodKey: fav.foodKey,
          quantity: newQty,
          quantityKey: newQuantityKey,
          source: fav.source,
          category: fav.category,
          brand: fav.brand,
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
    setPhotoPhase('parse');

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const uploadRes = await fetch(`${API_BASE}/api/parse-nutrition-label`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, mimeType: file.type }),
      });

      if (!uploadRes.ok) throw new Error('Erro ao enviar imagem.');

      const { id } = await uploadRes.json();
      setPhotoPhase('result');

      // Poll until Claude Code submits the result (max 5min)
      const deadline = Date.now() + 300_000;
      const poll = async (): Promise<void> => {
        if (Date.now() > deadline) throw new Error('Tempo esgotado.');
        const r = await fetch(`${API_BASE}/api/parse-nutrition-label/${id}/result`);
        if (!r.ok) throw new Error('Erro ao buscar resultado.');
        const data = await r.json();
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

    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    try {
      await fetch(`${API_BASE}/api/favorites`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey, foodImage: base64 }),
      });
      const key = composeKey(fav);
      setFavorites(prev => prev.map(f => composeKey(f) === key ? { ...f, foodImage: base64 } : f));
    } catch {
      // silently fail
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
        <S.BtnLabel>{searchLoading ? 'Buscando...' : 'Buscar'}</S.BtnLabel>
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
        {photoPhase === 'parse' ? 'Aguardando o parse...' : photoPhase === 'result' ? 'Aguardando o resultado...' : '📷'}
      </S.PhotoButton>
    </NL.SearchForm>
  );

  const searchResults = (
    <>
      {searchError && <NL.Error>{searchError}</NL.Error>}

      {searchResult && (() => {
        const caloriesNutrient = getNutrient(searchResult, 'calories');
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

  const sections = categoryOrder
    .filter(cat => grouped.has(cat) && cat !== 'Refeições')
    .map(cat => ({ category: cat, items: grouped.get(cat)! }));

  for (const [cat, items] of grouped) {
    if (!categoryOrder.includes(cat) && cat !== 'Refeições') {
      sections.push({ category: cat, items });
    }
  }

  sections.sort((a, b) => b.items.length - a.items.length);

  const sidebarItems = loading
    ? categoryOrder.map(cat => ({ category: cat, items: [] as FavoriteEntry[] }))
    : sections;

  const allCategories = Array.from(new Set([
    ...CATEGORIES,
    ...Array.from(grouped.keys()).filter(cat => cat !== 'Refeições'),
  ])).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const filterTerm = normalize(tableFilter.trim());
  const filteredSections = filterTerm
    ? sections
        .map(s => ({ ...s, items: s.items.filter(f => normalize(f.food).includes(filterTerm)) }))
        .filter(s => s.items.length > 0)
    : sections;

  // Sem categoria escolhida, a lista abre nos últimos alimentos inseridos — antes
  // caía na maior categoria (Industrializado), que não mostra nada de novo.
  const effectiveCategory = selectedCategory && grouped.has(selectedCategory)
    ? selectedCategory
    : null;

  const recentItems = [...favorites].sort((a, b) =>
    (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
  );

  const displayItems = filterTerm
    ? filteredSections.flatMap(s => s.items)
    : effectiveCategory ? (grouped.get(effectiveCategory) ?? []) : recentItems;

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

  function renderSidebarContent() {
    const result: React.ReactNode[] = [];

    result.push(
      <S.SidebarItem
        key="recentes"
        $active={!filterTerm && effectiveCategory === null}
        $category="Recentes"
        onClick={() => { setSelectedCategory(null); setTableFilter(''); }}
      >
        <S.SidebarLabel>Recentes</S.SidebarLabel>
        {!loading && <S.SidebarCount>{favorites.length}</S.SidebarCount>}
      </S.SidebarItem>
    );

    for (const group of CATEGORY_GROUPS) {
      const groupItems = sidebarItems.filter(s => group.categories.includes(s.category));
      if (groupItems.length === 0) continue;
      result.push(
        <S.SidebarGroup key={`grp-${group.label}`} $groupLabel={group.label}>
          <S.SidebarGroupLabel $groupLabel={group.label}>{group.label}</S.SidebarGroupLabel>
          {groupItems.map(({ category, items }) => (
            <SortableCategoryWrapper key={category} id={category}>
              {(dragListeners) => (
                <S.SidebarItem
                  $active={!filterTerm && effectiveCategory === category}
                  $category={category}
                  onClick={() => { setSelectedCategory(category); setTableFilter(''); }}
                >
                  <S.SidebarDot $category={category} />
                  <S.SidebarLabel>{category}</S.SidebarLabel>
                  {!loading && <S.SidebarCount>{items.length}</S.SidebarCount>}
                  <S.SidebarDragHandle {...dragListeners} onClick={(e: React.MouseEvent) => e.stopPropagation()}>⠿</S.SidebarDragHandle>
                </S.SidebarItem>
              )}
            </SortableCategoryWrapper>
          ))}
        </S.SidebarGroup>
      );
    }

    const ungrouped = sidebarItems.filter(s => !allGroupedCats.has(s.category));
    for (const { category, items } of ungrouped) {
      result.push(
        <SortableCategoryWrapper key={category} id={category}>
          {(dragListeners) => (
            <S.SidebarItem
              $active={!filterTerm && effectiveCategory === category}
              $category={category}
              onClick={() => { setSelectedCategory(category); setTableFilter(''); }}
            >
              <S.SidebarDot $category={category} />
              <S.SidebarLabel>{category}</S.SidebarLabel>
              {!loading && <S.SidebarCount>{items.length}</S.SidebarCount>}
              <S.SidebarDragHandle {...dragListeners} onClick={(e: React.MouseEvent) => e.stopPropagation()}>⠿</S.SidebarDragHandle>
            </S.SidebarItem>
          )}
        </SortableCategoryWrapper>
      );
    }

    return result;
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
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sidebarItems.map(s => s.category)} strategy={verticalListSortingStrategy}>
              <S.Sidebar $collapsed={sidebarCollapsed}>
                <S.SidebarToggleBtn onClick={() => setSidebarCollapsed(c => !c)} title={sidebarCollapsed ? 'Expandir categorias' : 'Colapsar categorias'} $collapsed={sidebarCollapsed}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="1.5" y="1.5" width="15" height="15" rx="3" stroke="currentColor" strokeWidth="1.5"/>
                    <line x1="6" y1="1.5" x2="6" y2="16.5" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                </S.SidebarToggleBtn>
                {!sidebarCollapsed && renderSidebarContent()}
              </S.Sidebar>
            </SortableContext>
          </DndContext>
          <S.MasterList>
            <S.FilterGroup>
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
              {!filterTerm && (
                <S.MobileCategoryWrapper ref={mobileCatRef}>
                  <S.MobileCategoryButton $open={mobileCatOpen} onClick={() => setMobileCatOpen(o => !o)}>
                    <span>{effectiveCategory ?? 'Recentes'}</span>
                    <S.MobileCategoryChevron $open={mobileCatOpen}>▼</S.MobileCategoryChevron>
                  </S.MobileCategoryButton>
                  {mobileCatOpen && (
                    <S.MobileCategoryDropdown>
                      <S.MobileCategoryOption
                        $active={effectiveCategory === null}
                        onClick={() => { setSelectedCategory(null); setTableFilter(''); setMobileCatOpen(false); }}
                      >
                        Recentes ({favorites.length})
                      </S.MobileCategoryOption>
                      {sections.map(({ category, items }) => (
                        <S.MobileCategoryOption
                          key={category}
                          $active={category === effectiveCategory}
                          onClick={() => { setSelectedCategory(category); setTableFilter(''); setMobileCatOpen(false); }}
                        >
                          {category} ({items.length})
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
              <S.ListCard>
                {displayItems.map(fav => {
                  const key = composeKey(fav);
                  const isSelected = selectedKey === key;
                  const calories = fav.nutrients.find(n => n.key === 'calories');
                  const computed = fav.nutriScoreGrade !== undefined
                    ? { nutriScore: fav.nutriScore ?? 0, nutriScoreGrade: fav.nutriScoreGrade }
                    : calculateScore(fav.nutrients, fav.category, fav.quantity);
                  return (
                    <S.FavoriteRow key={key}>
                      <S.FavoriteHeader onClick={() => selectItem(fav)} $selected={isSelected}>
                        <S.FoodNameGroup>
                          {fav.foodImage && <S.FoodAvatarThumb src={fav.foodImage} alt="" />}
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
            )}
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
