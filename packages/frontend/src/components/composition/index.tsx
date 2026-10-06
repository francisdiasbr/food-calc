import { ReactNode, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FavoriteEntry, Ingredient, Nutrient } from '../../types';
import { useDvMap } from '../../dv/DvContext';
import { useFavorites } from '../../favorites/FavoritesContext';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../utils/quantity';
import { normalizeText } from '../../utils/text';
import QtySelect from '../QtySelect/index.js';
import NutrientTable from '../NutrientTable/index';
import * as S from './styles';

export { useComposition, toggleInSet } from './useComposition';
export type { Composition } from './useComposition';

/** Modal de criação/edição: cabeçalho, formulário rolável e botão de salvar. */
export function CompositionModal({ title, submitLabel, submitDisabled, onClose, onSubmit, children }: {
  title: string;
  submitLabel: string;
  submitDisabled: boolean;
  onClose: () => void;
  onSubmit: () => void;
  children: ReactNode;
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
          <S.SubmitButton type="submit" disabled={submitDisabled}>{submitLabel}</S.SubmitButton>
        </S.Form>
      </S.ModalBox>
    </S.ModalOverlay>,
    document.body
  );
}

/** Ingredientes escolhidos (quantidade editável) + busca de favoritos para adicionar. */
export function IngredientPicker({ label, placeholder, ingredients, onChange }: {
  label: string;
  placeholder: string;
  ingredients: Ingredient[];
  onChange: (update: (prev: Ingredient[]) => Ingredient[]) => void;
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
    const cal = fav.nutrients?.find(n => n.key === 'calories');
    onChange(prev => [...prev, {
      food: fav.food,
      quantity: fav.quantity,
      calories: cal?.value ?? 0,
      nutrients: fav.nutrients || [],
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
            quantity: newQty,
            calories: item.calories * ratio,
            nutrients: scaleNutrients(item.nutrients, ratio, dvMap),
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
                quantity={ing.quantity}
                onSelect={(qty) => handleQtySubmit(i, qty)}
                onCancel={() => { setEditingQtyIndex(null); setQtyError(null); }}
              />
            ) : (
              <S.SelectedItemQty onClick={() => { setEditingQtyIndex(i); setQtyError(null); }}>
                {ing.quantity}
              </S.SelectedItemQty>
            )}
            {editingQtyIndex === i && qtyError && <S.ErrorText>{qtyError}</S.ErrorText>}
            <S.IngredientCalorieBadge>{Math.round(ing.calories)} kcal</S.IngredientCalorieBadge>
          </S.SelectedItemInfo>
          <S.RemoveButton type="button" onClick={() => onChange(prev => prev.filter((_, j) => j !== i))} title="Remover">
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
          placeholder={placeholder}
          autoComplete="off"
        />
        {showDropdown && (filtered.length > 0 ? (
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
export function NutritionTotalCard({ title, calories, nutrients, children }: {
  title: string;
  calories: number;
  nutrients: Nutrient[];
  children?: ReactNode;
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
export function CompositionCard({ name, meta, calories, expanded, onToggle, onEdit, onDelete, kind, lead, badges, children }: {
  name: string;
  meta: string;
  calories?: number;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  /** "refeição" ou "receita", para os títulos dos botões */
  kind: string;
  lead?: ReactNode;
  badges?: ReactNode;
  children: ReactNode;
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

export function IngredientListView({ title, ingredients }: { title: string; ingredients: Ingredient[] }) {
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

export function SavedToast({ visible, children }: { visible: boolean; children: ReactNode }) {
  return createPortal(<S.Toast $visible={visible}>{children}</S.Toast>, document.body);
}

export { S as CompositionStyles };
