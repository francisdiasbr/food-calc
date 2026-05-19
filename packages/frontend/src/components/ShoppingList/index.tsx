import { useEffect, useRef, useState } from 'react';
import CustomSelect from '../CustomSelect/index.js';
import * as S from './styles';

const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const CATEGORIES = [
  'Bagas & Frutas Vermelhas', 'Bebidas', 'Carnes', 'Cereais', 'Condimentos', 'Crucíferas', 'Cucurbitáceas', 'Doces',
  'Farinhas', 'Fast Food', 'Frutas Cítricas', 'Frutas Subtropicais', 'Frutas Tropicais', 'Gorduras', 'Grãos', 'Industrializado',
  'Laticínios', 'Legumes', 'Leguminosas', 'Massas', 'Oleaginosas', 'Outros', 'Pães',
  'Proteínas', 'Rosáceas Drupas', 'Rosáceas Pomóideas', 'Suplementos', 'Tubérculos',
];

interface ShoppingItem {
  _id: string;
  name: string;
  quantity: string;
  category: string;
  checked: boolean;
  createdAt: string;
}

interface FavoriteEntry {
  food: string;
  category?: string;
}

function normalize(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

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
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('');
  const [categoryManual, setCategoryManual] = useState(false);
  const [adding, setAdding] = useState(false);
  const [favMap, setFavMap] = useState<Map<string, string>>(new Map());
  const [editingQtyId, setEditingQtyId] = useState<string | null>(null);
  const [editingQtyValue, setEditingQtyValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const qtyEditRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`${base}/api/shopping-list`)
      .then(r => r.json())
      .then(setItems)
      .finally(() => setLoading(false));

    fetch(`${base}/api/favorites`)
      .then(r => r.json())
      .then((data: FavoriteEntry[]) => {
        const map = new Map<string, string>();
        for (const f of data) {
          if (f.category && f.category !== 'Não categorizado') {
            map.set(normalize(f.food), f.category);
          }
        }
        setFavMap(map);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (editingQtyId) qtyEditRef.current?.select();
  }, [editingQtyId]);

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
      const res = await fetch(`${base}/api/shopping-list`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), quantity: quantity.trim(), category: category || 'Outros' }),
      });
      const item: ShoppingItem = await res.json();
      setItems(prev => [...prev, item]);
      setName('');
      setQuantity('');
      setCategory('');
      setCategoryManual(false);
      inputRef.current?.focus();
    } finally {
      setAdding(false);
    }
  }

  async function handleToggle(id: string) {
    const res = await fetch(`${base}/api/shopping-list/${id}`, { method: 'PATCH' });
    const updated: ShoppingItem = await res.json();
    setItems(prev => prev.map(i => i._id === id ? updated : i));
  }

  async function handleDelete(id: string) {
    await fetch(`${base}/api/shopping-list/${id}`, { method: 'DELETE' });
    setItems(prev => prev.filter(i => i._id !== id));
  }

  async function handleClearChecked() {
    await fetch(`${base}/api/shopping-list/checked`, { method: 'DELETE' });
    setItems(prev => prev.filter(i => !i.checked));
  }

  function startEditQty(item: ShoppingItem) {
    setEditingQtyId(item._id);
    setEditingQtyValue(item.quantity);
  }

  async function commitEditQty(id: string) {
    setEditingQtyId(null);
    const item = items.find(i => i._id === id);
    if (!item || editingQtyValue === item.quantity) return;
    const res = await fetch(`${base}/api/shopping-list/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: editingQtyValue }),
    });
    const updated: ShoppingItem = await res.json();
    setItems(prev => prev.map(i => i._id === id ? updated : i));
  }

  const unchecked = items.filter(i => !i.checked);
  const checked = items.filter(i => i.checked);

  const grouped = unchecked.reduce<Record<string, ShoppingItem[]>>((acc, item) => {
    const cat = item.category || 'Outros';
    acc[cat] = [...(acc[cat] || []), item];
    return acc;
  }, {});
  const sortedCategories = Object.keys(grouped).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  function renderQty(item: ShoppingItem) {
    if (editingQtyId === item._id) {
      return (
        <S.QtyInput
          ref={qtyEditRef}
          value={editingQtyValue}
          onChange={e => setEditingQtyValue(e.target.value)}
          onBlur={() => commitEditQty(item._id)}
          onKeyDown={e => {
            if (e.key === 'Enter') commitEditQty(item._id);
            if (e.key === 'Escape') setEditingQtyId(null);
          }}
          placeholder="qtd."
          onClick={e => e.stopPropagation()}
        />
      );
    }
    return (
      <S.QtyBadge
        onClick={e => { e.stopPropagation(); startEditQty(item); }}
        $empty={!item.quantity}
        title="Clique para editar a quantidade"
      >
        {item.quantity || '—'}
      </S.QtyBadge>
    );
  }

  return (
    <S.Container>
      <S.AddForm onSubmit={handleAdd}>
        <S.AddInput
          ref={inputRef}
          value={name}
          onChange={e => handleNameChange(e.target.value)}
          placeholder="Adicionar item..."
          disabled={adding}
        />
        <S.QtyAddInput
          value={quantity}
          onChange={e => setQuantity(e.target.value)}
          placeholder="qtd."
          disabled={adding}
        />
        <S.CategoryWrap>
          <CustomSelect
            value={category}
            onChange={handleCategoryChange}
            placeholder="Categoria"
            options={CATEGORIES.map(c => ({ value: c, label: c }))}
          />
        </S.CategoryWrap>
        <S.AddButton type="submit" disabled={adding || !name.trim()}>
          +
        </S.AddButton>
      </S.AddForm>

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
                type="checkbox"
                checked={false}
                onChange={() => handleToggle(item._id)}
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
                type="checkbox"
                checked
                onChange={() => handleToggle(item._id)}
              />
              <S.ItemName $checked>{item.name}</S.ItemName>
              {item.quantity && <S.QtyBadge $empty={false} $checked>{item.quantity}</S.QtyBadge>}
              <S.CategoryTag>{item.category}</S.CategoryTag>
              <S.DeleteBtn onClick={() => handleDelete(item._id)} title="Remover">×</S.DeleteBtn>
            </S.ItemRow>
          ))}
        </S.CheckedSection>
      )}
    </S.Container>
  );
}
