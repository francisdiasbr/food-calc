import { useMemo, useRef, useState } from 'react';
import { normalizeText as normalize } from '../../../app/util/text';
import CustomSelect from '../../../component/CustomSelect';
import { useFavorites } from '../../../favorites/FavoritesContext';
import { UNCATEGORIZED } from '../../../nutrition/categories';
import { CATEGORIES, OTHER_CATEGORY } from '../../constants';
import { findCategory } from '../../list';
import type { ShoppingDraft } from '../../service/ShoppingListService';
import * as S from './styles';
import { ShoppingItem } from '../../types';

interface Props {
  /** Grava e devolve o item salvo, ou null se falhou (a tela mostra o erro). */
  onAdd: (draft: ShoppingDraft) => Promise<ShoppingItem | null>;
}

/**
 * Inclusão de item: nome, quantidade e categoria. Enquanto o usuário não escolhe a categoria,
 * ela é sugerida pelo nome a partir dos favoritos.
 */
export function AddItemForm({ onAdd }: Props) {
  const { favorites } = useFavorites();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('');
  const [categoryManual, setCategoryManual] = useState(false);
  const [adding, setAdding] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const favMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of favorites) {
      if (f.category && f.category !== UNCATEGORIZED) map.set(normalize(f.food), f.category);
    }
    return map;
  }, [favorites]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!categoryManual) {
      const found = findCategory(value, favMap);
      if (found) setCategory(found);
      else if (!value.trim()) setCategory('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      const item = await onAdd({ category: category || OTHER_CATEGORY, name, quantity });
      if (!item) return;
      setName('');
      setQuantity('');
      setCategory('');
      setCategoryManual(false);
      inputRef.current?.focus();
    } finally {
      setAdding(false);
    }
  };

  return (
    <S.AddForm onSubmit={handleSubmit}>
      <S.AddInput
        ref={inputRef}
        disabled={adding}
        onChange={e => handleNameChange(e.target.value)}
        placeholder="Adicionar item..."
        value={name}
      />
      <S.QtyAddInput
        disabled={adding}
        onChange={e => setQuantity(e.target.value)}
        placeholder="qtd."
        value={quantity}
      />
      <S.CategoryWrap>
        <CustomSelect
          onChange={(value) => { setCategory(value); setCategoryManual(true); }}
          options={CATEGORIES.map(c => ({ label: c, value: c }))}
          placeholder="Categoria"
          value={category}
        />
      </S.CategoryWrap>
      <S.AddButton disabled={adding || !name.trim()} type="submit">
        +
      </S.AddButton>
    </S.AddForm>
  );
}
