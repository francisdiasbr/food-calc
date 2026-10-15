import { ReactNode, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FavoriteEntry } from '../../favorites/types';
import { Ingredient, Nutrient } from '../../types';
import { useDvMap } from '../../profile/DvContext';
import { useFavorites } from '../../favorites/FavoritesContext';
import { useClickOutside } from '../../app/hooks/useClickOutside';
import { useBodyScrollLock } from '../../app/hooks/useBodyScrollLock';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../nutrition/quantity';
import { normalizeText } from '../../app/util/text';
import QtySelect from '../QtySelect';
import NutrientTable from '../NutrientTable';
import * as S from './styles';
import { findNutrient, nutrientValue } from '../../nutrition/nutrients';

export { useComposition } from './useComposition';
export type { Composition } from './useComposition';

/** Modal de criação/edição: cabeçalho, formulário rolável e botão de salvar. */
export function CompositionModal({ children, onClose, onSubmit, submitDisabled, submitLabel, title }: {
  children: ReactNode;
  onClose: () => void;
  onSubmit: () => void;
  submitDisabled: boolean;
  submitLabel: string;
  title: string;
}) {
  useBodyScrollLock(true);
  return createPortal(
    <S.ModalOverlay onClick={onClose}>
      <S.ModalBox onClick={(e) => e.stopPropagation()}>
        <S.ModalHeader>
          <S.ModalTitle>{title}</S.ModalTitle>
          <S.ModalClose onClick={onClose}>&times;</S.ModalClose>
        </S.ModalHeader>
        <S.Form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
          {children}
          <S.SubmitButton disabled={submitDisabled} type="submit">{submitLabel}</S.SubmitButton>
        </S.Form>
      </S.ModalBox>
    </S.ModalOverlay>,
    document.body
  );
}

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

/** Cartão com o total nutricional; `children` entra no cabeçalho (ex.: alternador por porção). */
export function NutritionTotalCard({ calories, children, nutrients, title }: {
  calories: number;
  children?: ReactNode;
  nutrients: Nutrient[];
  title: string;
}) {
  return (
    <S.NutritionCard>
      <S.NutritionCardHeader>
        <S.NutritionCardTitle>{title}</S.NutritionCardTitle>
        {children}
        <S.CalorieBadge>{calories} kcal</S.CalorieBadge>
      </S.NutritionCardHeader>
      <S.NutritionCardBody>
        <NutrientTable nutrients={nutrients} />
      </S.NutritionCardBody>
    </S.NutritionCard>
  );
}

/** Cartão expansível da lista; `lead` vem antes do nome e `badges` antes das calorias. */
export function CompositionCard({ badges, calories, children, expanded, kind, lead, meta, name, onDelete, onEdit, onToggle }: {
  badges?: ReactNode;
  calories?: number;
  children: ReactNode;
  expanded: boolean;
  /** "refeição" ou "receita", para os títulos dos botões */
  kind: string;
  lead?: ReactNode;
  meta: string;
  name: string;
  onDelete: () => void;
  onEdit: () => void;
  onToggle: () => void;
}) {
  return (
    <S.Card>
      <S.CardHeader onClick={onToggle}>
        {lead}
        <S.CardName>{name}</S.CardName>
        <S.CardMeta>{meta}</S.CardMeta>
        {badges}
        {calories != null && calories > 0 && <S.CalorieBadge>{calories} kcal</S.CalorieBadge>}
        <S.EditButton onClick={(e) => { e.stopPropagation(); onEdit(); }} title={`Editar ${kind}`}>
          ✎
        </S.EditButton>
        <S.DeleteButton onClick={(e) => { e.stopPropagation(); onDelete(); }} title={`Excluir ${kind}`}>
          &times;
        </S.DeleteButton>
        <S.ChevronIcon $expanded={expanded}>&#9660;</S.ChevronIcon>
      </S.CardHeader>
      <S.ExpandedContent $expanded={expanded}>
        <S.CardDetails>{children}</S.CardDetails>
      </S.ExpandedContent>
    </S.Card>
  );
}

export function IngredientListView({ ingredients, title }: { ingredients: Ingredient[]; title: string }) {
  return (
    <div>
      <S.SectionTitle>{title}</S.SectionTitle>
      <S.IngredientList>
        {ingredients.map((ing, i) => (
          <S.IngredientItem key={i}>
            {ing.food} — <span>{ing.quantity}</span>
            {ing.calories != null && ing.calories > 0 && (
              <S.IngredientCalorieBadge>{ing.calories} kcal</S.IngredientCalorieBadge>
            )}
          </S.IngredientItem>
        ))}
      </S.IngredientList>
    </div>
  );
}

export function SavedToast({ children, visible }: { children: ReactNode; visible: boolean }) {
  return createPortal(<S.Toast $visible={visible}>{children}</S.Toast>, document.body);
}

export { S as CompositionStyles };
