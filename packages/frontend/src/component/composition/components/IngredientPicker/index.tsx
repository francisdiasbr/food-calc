import { useRef, useState } from 'react';
import { useClickOutside } from '../../../../app/hooks/useClickOutside';
import { normalizeText } from '../../../../app/util/text';
import { useFavorites } from '../../../../favorites/FavoritesContext';
import { FavoriteEntry } from '../../../../favorites/types';
import { findNutrient, nutrientValue } from '../../../../nutrition/nutrients';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../../../nutrition/quantity';
import { useDvMap } from '../../../../profile/ProfileContext';
import { Ingredient } from '../../../../types';
import QtySelect from '../../../QtySelect';
import * as S from './styles';

/** Ingredientes escolhidos (quantidade editável) + busca de favoritos para adicionar. */
export function IngredientPicker({ ingredients, label, onChange, placeholder }: {
  ingredients: Ingredient[];
  label: string;
  onChange: (update: (prev: Ingredient[]) => Ingredient[]) => void;
  placeholder: string;
}) {
  const dvMap = useDvMap();
  const { favorites } = useFavorites();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [editingQtyIndex, setEditingQtyIndex] = useState<number | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useClickOutside(dropdownRef, () => setShowDropdown(false), showDropdown);

  const query = normalizeText(searchQuery);
  const filtered = query
    ? favorites.filter(f => normalizeText(f.food).includes(query))
    : favorites;

  const addFavorite = (fav: FavoriteEntry) => {
    onChange(prev => [...prev, {
      calories: nutrientValue(fav.nutrients, 'calories'),
      food: fav.food,
      nutrients: fav.nutrients || [],
      quantity: fav.quantity,
    }]);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const handleQtySubmit = (index: number, newQty: string) => {
    const ratio = calcRatio(ingredients[index].quantity, newQty);
    if (ratio === 'incompatible') {
      setQtyError(incompatibleQuantityMessage(ingredients[index].quantity, newQty));
      return;
    }
    setQtyError(null);
    setEditingQtyIndex(null);
    if (ratio === null || ratio === 1) return;
    onChange(prev => prev.map((item, i) => (
      i === index
        ? {
            ...item,
            calories: item.calories * ratio,
            nutrients: scaleNutrients(item.nutrients, ratio, dvMap),
            quantity: newQty,
          }
        : item
    )));
  };

  return (
    <S.FormGroup>
      <label>{label}</label>

      {ingredients.map((ing, i) => (
        <S.SelectedItem key={i}>
          <S.SelectedItemInfo>
            <S.SelectedItemName>{ing.food}</S.SelectedItemName>
            {editingQtyIndex === i ? (
              <QtySelect
                onCancel={() => { setEditingQtyIndex(null); setQtyError(null); }}
                onSelect={(qty) => handleQtySubmit(i, qty)}
                quantity={ing.quantity}
              />
            ) : (
              <S.SelectedItemQty onClick={() => { setEditingQtyIndex(i); setQtyError(null); }}>
                {ing.quantity}
              </S.SelectedItemQty>
            )}
            {editingQtyIndex === i && qtyError && <S.ErrorText>{qtyError}</S.ErrorText>}
            <S.IngredientCalorieBadge>{Math.round(ing.calories)} kcal</S.IngredientCalorieBadge>
          </S.SelectedItemInfo>
          <S.RemoveButton onClick={() => onChange(prev => prev.filter((_, j) => j !== i))} title="Remover" type="button">
            &times;
          </S.RemoveButton>
        </S.SelectedItem>
      ))}

      <S.AutocompleteWrapper ref={dropdownRef}>
        <input
          autoComplete="off"
          onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }}
          onFocus={() => setShowDropdown(true)}
          placeholder={placeholder}
          type="text"
          value={searchQuery}
        />
        {showDropdown && (filtered.length > 0 ? (
          <S.Dropdown>
            {filtered.map(fav => {
              const cal = findNutrient(fav.nutrients, 'calories');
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
        ) : query ? (
          <S.Dropdown>
            <S.DropdownEmpty>Nenhum favorito encontrado</S.DropdownEmpty>
          </S.Dropdown>
        ) : null)}
      </S.AutocompleteWrapper>
    </S.FormGroup>
  );
}
