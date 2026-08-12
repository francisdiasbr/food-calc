import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FavoriteEntry, Ingredient, Meal, withCurrentDv } from '../../types';
import { useDvMap } from '../../dv/DvContext';
import { useClickOutside } from '../../hooks/useClickOutside';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../utils/quantity';
import { sumNutrients } from '../../utils/nutrients';
import QtySelect from '../../components/QtySelect/index.js';
import NutrientTable from '../../components/NutrientTable/index';
import * as S from './styles';
import { API_BASE } from '../../utils/apiBase';

function MealForm() {
  const dvMap = useDvMap();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [toastVisible, setToastVisible] = useState(false);

  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [editingQtyIndex, setEditingQtyIndex] = useState<number | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');
  const [qtyError, setQtyError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/meals`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data: Meal[] = await res.json();
        setMeals(data.map(m => ({ ...m, totalNutrients: withCurrentDv(m.totalNutrients || [], dvMap) })));
      } catch {
        setError('Erro ao carregar refeições.');
      } finally {
        setLoading(false);
      }
    };
    fetchMeals();
  }, [API_BASE]);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/favorites`);
        if (!res.ok) return;
        const data: FavoriteEntry[] = await res.json();
        setFavorites(data);
      } catch { /* ignore */ }
    };
    fetchFavorites();
  }, [API_BASE]);

  useClickOutside(dropdownRef, () => setShowDropdown(false), showDropdown);

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [showModal]);

  const closeModal = () => {
    setShowModal(false);
    setEditingMeal(null);
    setName('');
    setIngredients([]);
    setSearchQuery('');
    setEditingQtyIndex(null);
  };

  const openEditModal = (meal: Meal) => {
    setEditingMeal(meal);
    setName(meal.name);
    setIngredients(meal.ingredients.map(ing => ({
      food: ing.food,
      quantity: ing.quantity,
      calories: ing.calories ?? 0,
      nutrients: ing.nutrients ?? [],
    })));
    setShowModal(true);
  };

  const getFilteredFavorites = () => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [...favorites].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
    return favorites.filter(f => f.food.toLowerCase().includes(q));
  };

  const addFavorite = (fav: FavoriteEntry) => {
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

  const handleQtySubmit = (index: number, override?: string) => {
    const ing = ingredients[index];
    const newQty = override ?? editQtyValue;
    const ratio = calcRatio(ing.quantity, newQty);
    if (ratio === 'incompatible') {
      setQtyError(incompatibleQuantityMessage(ing.quantity, newQty));
      return;
    }
    setQtyError(null);
    if (ratio === null || ratio === 1) { setEditingQtyIndex(null); return; }
    setIngredients(prev => prev.map((item, i) => (
      i === index
        ? {
            ...item,
            quantity: newQty,
            calories: item.calories * ratio,
            nutrients: scaleNutrients(item.nutrients, ratio, dvMap),
          }
        : item
    )));
    setEditingQtyIndex(null);
  };

  const totalCalories = ingredients.reduce((sum, ing) => sum + ing.calories, 0);
  const totalNutrients = ingredients.length > 0
    ? sumNutrients(ingredients.map(ing => ing.nutrients), dvMap)
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || ingredients.length === 0) return;

    const payload = {
      name: name.trim(),
      ingredients: ingredients.map(ing => ({
        food: ing.food,
        quantity: ing.quantity,
        calories: Math.round(ing.calories),
        nutrients: ing.nutrients,
      })),
      totalCalories: Math.round(totalCalories),
      totalNutrients,
    };

    setSaving(true);
    try {
      if (editingMeal) {
        const res = await fetch(`${API_BASE}/api/meals/${editingMeal._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to save');
        const saved: Meal = await res.json();
        setMeals(prev => prev.map(m => m._id === saved._id ? saved : m));
      } else {
        const res = await fetch(`${API_BASE}/api/meals`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to save');
        const saved: Meal = await res.json();
        setMeals(prev => [saved, ...prev]);
      }
      closeModal();
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 2500);
    } catch {
      setError('Erro ao salvar refeição.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${API_BASE}/api/meals/${id}`, { method: 'DELETE' });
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

  const modal = showModal ? createPortal(
    <S.ModalOverlay onClick={closeModal}>
      <S.ModalBox onClick={(e) => e.stopPropagation()}>
        <S.ModalHeader>
          <S.ModalTitle>{editingMeal ? 'Editar Refeição' : 'Nova Refeição'}</S.ModalTitle>
          <S.ModalClose onClick={closeModal}>&times;</S.ModalClose>
        </S.ModalHeader>

        <S.Form onSubmit={handleSubmit}>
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

            {ingredients.map((ing, i) => (
              <S.SelectedItem key={i}>
                <S.SelectedItemInfo>
                  <S.SelectedItemName>{ing.food}</S.SelectedItemName>
                  {editingQtyIndex === i ? (
                    <QtySelect
                      quantity={ing.quantity}
                      onSelect={(qty) => handleQtySubmit(i, qty)}
                      onCancel={() => { setEditingQtyIndex(null); setQtyError(null); }}
                    />
                  ) : (
                    <S.SelectedItemQty onClick={() => { setEditingQtyIndex(i); setEditQtyValue(ing.quantity); setQtyError(null); }}>
                      {ing.quantity}
                    </S.SelectedItemQty>
                  )}
                  {editingQtyIndex === i && qtyError && <S.ErrorText>{qtyError}</S.ErrorText>}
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
                placeholder="Buscar alimento..."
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

          {totalNutrients.length > 0 && (
            <S.NutritionCard $highlight>
              <S.NutritionCardHeader>
                <S.NutritionCardTitle>Total da Refeição</S.NutritionCardTitle>
                <S.NutritionCardCalories>{Math.round(totalCalories)} kcal</S.NutritionCardCalories>
              </S.NutritionCardHeader>
              <S.NutritionCardBody>
                <NutrientTable nutrients={totalNutrients} />
              </S.NutritionCardBody>
            </S.NutritionCard>
          )}

          <S.SubmitButton type="submit" disabled={saving || ingredients.length === 0}>
            {saving ? 'Salvando...' : editingMeal ? 'Salvar Alterações' : 'Salvar Refeição'}
          </S.SubmitButton>
        </S.Form>
      </S.ModalBox>
    </S.ModalOverlay>,
    document.body
  ) : null;

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <S.NewMealButton onClick={() => setShowModal(true)}>
        + Nova Refeição
      </S.NewMealButton>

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
                <S.EditButton
                  onClick={(e) => { e.stopPropagation(); openEditModal(meal); }}
                  title="Editar refeição"
                >
                  ✎
                </S.EditButton>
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
                        <NutrientTable nutrients={meal.totalNutrients} />
                      </S.NutritionCardBody>
                    </S.NutritionCard>
                  )}
                  <div>
                    <S.SectionTitle>Alimentos</S.SectionTitle>
                    <S.IngredientList>
                      {meal.ingredients.map((ing, i) => (
                        <S.IngredientItem key={i}>
                          {ing.food} — <span>{ing.quantity}</span>
                          {ing.calories != null && ing.calories > 0 && (
                            <S.IngredientCalorieBadge>{ing.calories} kcal</S.IngredientCalorieBadge>
                          )}
                        </S.IngredientItem>
                      ))}
                    </S.IngredientList>
                  </div>
                </S.MealDetails>
              </S.ExpandedContent>
            </S.MealCard>
          );
        })
      )}

      {modal}
      {createPortal(
        <S.Toast $visible={toastVisible}>Refeição salva com sucesso!</S.Toast>,
        document.body
      )}
    </S.Container>
  );
}

export default MealForm;
