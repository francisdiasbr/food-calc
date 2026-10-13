import { useMemo, useRef, useState } from 'react';
import CustomSelect from '../../components/CustomSelect/index.js';
import * as S from './styles';
import { UNCATEGORIZED } from '../../constants/categories';
import { ShoppingItem } from '../../types';
import { CATEGORIES, OTHER_CATEGORY } from './constants';
import { api } from '../../utils/api';
import { useCrudList } from '../../hooks/useCrudList';
import InlineEdit from '../../components/InlineEdit';
import { useFavorites } from '../../favorites/FavoritesContext';
import { normalizeText as normalize } from '../../utils/text';


function findCategory(name: string, favMap: Map<string, string>): string {
  const q = normalize(name);
  if (!q) return '';
  if (favMap.has(q)) return favMap.get(q)!;
  for (const [key, cat] of favMap) {
    if (key.includes(q) || q.includes(key)) return cat;
  }
  return '';
}

export default function ShoppingList() {
  const { add, error, items, loading, remove, setError, setItems, update } = useCrudList<ShoppingItem>('/api/shopping-list', {
    loadError: 'Erro ao carregar a lista.',
  });
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('');
  const [categoryManual, setCategoryManual] = useState(false);
  const [adding, setAdding] = useState(false);
  const { favorites } = useFavorites();
  const favMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of favorites) {
      if (f.category && f.category !== UNCATEGORIZED) {
        map.set(normalize(f.food), f.category);
      }
    }
    return map;
  }, [favorites]);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!categoryManual) {
      const found = findCategory(value, favMap);
      if (found) setCategory(found);
      else if (!value.trim()) setCategory('');
    }
  }

  function handleCategoryChange(value: string) {
    setCategory(value);
    setCategoryManual(true);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      const item = await add({
        category: category || OTHER_CATEGORY, name: name.trim(), quantity: quantity.trim(),
      }, 'Erro ao adicionar item.');
      if (!item) return;
      setName('');
      setQuantity('');
      setCategory('');
      setCategoryManual(false);
      inputRef.current?.focus();
    } finally {
      setAdding(false);
    }
  }

  const handleToggle = (id: string) => update(id, undefined, 'Erro ao marcar o item.');

  const handleDelete = (id: string) => remove(id, 'Erro ao remover o item.');

  async function handleClearChecked() {
    setError('');
    try {
      await api.delete('/api/shopping-list/checked');
      setItems(prev => prev.filter(i => !i.checked));
    } catch {
      setError('Erro ao limpar os comprados.');
    }
  }

  const handleQtySubmit = async (item: ShoppingItem, quantity: string) => {
    const failMessage = 'Erro ao salvar a quantidade.';
    if (!(await update(item._id, { quantity }, failMessage))) return failMessage;
  };

  const unchecked = items.filter(i => !i.checked);
  const checked = items.filter(i => i.checked);

  const grouped = unchecked.reduce<Record<string, ShoppingItem[]>>((acc, item) => {
    const cat = item.category || OTHER_CATEGORY;
    acc[cat] = [...(acc[cat] || []), item];
    return acc;
  }, {});
  const sortedCategories = Object.keys(grouped).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  function renderQty(item: ShoppingItem) {
    return (
      <InlineEdit
        allowEmpty
        Input={S.QtyInput}
        inputProps={{ onClick: (e) => e.stopPropagation(), onFocus: (e) => e.currentTarget.select(), placeholder: 'qtd.' }}
        onSubmit={(qty) => handleQtySubmit(item, qty)}
        value={item.quantity}
      >
        {(start) => (
          <S.QtyBadge
            $empty={!item.quantity}
            onClick={e => { e.stopPropagation(); start(); }}
            title="Clique para editar a quantidade"
          >
            {item.quantity || '—'}
          </S.QtyBadge>
        )}
      </InlineEdit>
    );
  }

  return (
    <S.Container>
      <S.AddForm onSubmit={handleAdd}>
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
            onChange={handleCategoryChange}
            options={CATEGORIES.map(c => ({ label: c, value: c }))}
            placeholder="Categoria"
            value={category}
          />
        </S.CategoryWrap>
        <S.AddButton disabled={adding || !name.trim()} type="submit">
          +
        </S.AddButton>
      </S.AddForm>

      {error && <S.EmptyMsg>{error}</S.EmptyMsg>}
      {loading && <S.EmptyMsg>Carregando...</S.EmptyMsg>}

      {!loading && items.length === 0 && (
        <S.EmptyMsg>Lista vazia. Adicione o primeiro item acima.</S.EmptyMsg>
      )}

      {sortedCategories.map(cat => (
        <S.CategoryGroup key={cat}>
          <S.CategoryLabel>{cat}</S.CategoryLabel>
          {grouped[cat].map(item => (
            <S.ItemRow key={item._id}>
              <S.Checkbox
                checked={false}
                onChange={() => handleToggle(item._id)}
                type="checkbox"
              />
              <S.ItemName>{item.name}</S.ItemName>
              {renderQty(item)}
              <S.DeleteBtn onClick={() => handleDelete(item._id)} title="Remover">×</S.DeleteBtn>
            </S.ItemRow>
          ))}
        </S.CategoryGroup>
      ))}

      {checked.length > 0 && (
        <S.CheckedSection>
          <S.CheckedHeader>
            <span>Comprados ({checked.length})</span>
            <S.ClearBtn onClick={handleClearChecked}>Limpar</S.ClearBtn>
          </S.CheckedHeader>
          {checked.map(item => (
            <S.ItemRow key={item._id} $checked>
              <S.Checkbox
                checked
                onChange={() => handleToggle(item._id)}
                type="checkbox"
              />
              <S.ItemName $checked>{item.name}</S.ItemName>
              {item.quantity && <S.QtyBadge $checked $empty={false}>{item.quantity}</S.QtyBadge>}
              <S.CategoryTag>{item.category}</S.CategoryTag>
              <S.DeleteBtn onClick={() => handleDelete(item._id)} title="Remover">×</S.DeleteBtn>
            </S.ItemRow>
          ))}
        </S.CheckedSection>
      )}
    </S.Container>
  );
}
