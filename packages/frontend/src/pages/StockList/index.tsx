import { useState, useEffect, useRef } from 'react';
import CustomSelect from '../../components/CustomSelect/index.js';
import * as S from './styles';
import { API_BASE } from '../../utils/apiBase';

const STOCK_CATEGORIES = [
  'Especiarias', 'Grãos/Cereais', 'Proteínas',
  'Laticínios', 'Frutas', 'Legumes/Verduras', 'Bebidas',
  'Congelados', 'Enlatados', 'Outros',
];

interface StockItem {
  _id: string;
  name: string;
  quantity: string;
  category?: string;
  notes?: string;
  purchaseDate?: string;
  expiryDate?: string;
}

type EditingField = 'name' | 'qty' | null;

function formatDate(iso?: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function expiryStatus(iso?: string): 'expired' | 'soon' | 'upcoming' | 'ok' | null {
  if (!iso) return null;
  const diff = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
  if (diff < 0) return 'expired';
  if (diff <= 7) return 'soon';
  if (diff <= 30) return 'upcoming';
  return 'ok';
}

function StockList() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [collapsedCats, setCollapsedCats] = useState<Set<string>>(new Set());
  const [categoryDropdownId, setCategoryDropdownId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Add form state
  const [addName, setAddName] = useState('');
  const [addQty, setAddQty] = useState('');
  const [addCategory, setAddCategory] = useState('');
  const [addPurchaseDate, setAddPurchaseDate] = useState('');
  const [addExpiryDate, setAddExpiryDate] = useState('');
  const [adding, setAdding] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<EditingField>(null);
  const [editValue, setEditValue] = useState('');

  // Drag state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCat, setDragOverCat] = useState<string | null>(null);


  useEffect(() => {
    fetch(`${API_BASE}/api/stock`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data: StockItem[]) => {
        setItems(data);
        setCollapsedCats(new Set(data.map(i => i.category || 'Outros')));
      })
      .catch(() => setError('Erro ao carregar a despensa.'))
      .finally(() => setLoading(false));
  }, [API_BASE]);

  useEffect(() => {
    if (!categoryDropdownId) return;
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoryDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [categoryDropdownId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addQty.trim()) return;
    setAdding(true);
    try {
      const res = await fetch(`${API_BASE}/api/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: addName.trim(),
          quantity: addQty.trim(),
          category: addCategory || undefined,
          purchaseDate: addPurchaseDate || undefined,
          expiryDate: addExpiryDate || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      const saved: StockItem = await res.json();
      setItems(prev => [...prev, saved].sort((a, b) => {
        const catCmp = (a.category || 'Outros').localeCompare(b.category || 'Outros', 'pt-BR');
        return catCmp !== 0 ? catCmp : a.name.localeCompare(b.name, 'pt-BR');
      }));
      setAddName('');
      setAddQty('');
      setAddCategory('');
      setAddPurchaseDate('');
      setAddExpiryDate('');
    } catch {
      setError('Erro ao adicionar item.');
    } finally {
      setAdding(false);
    }
  };

  const patchItem = async (id: string, update: Partial<StockItem>) => {
    try {
      const res = await fetch(`${API_BASE}/api/stock/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(update),
      });
      if (!res.ok) throw new Error();
      const saved: StockItem = await res.json();
      setItems(prev => prev.map(i => i._id === id ? saved : i).sort((a, b) => {
        const catCmp = (a.category || 'Outros').localeCompare(b.category || 'Outros', 'pt-BR');
        return catCmp !== 0 ? catCmp : a.name.localeCompare(b.name, 'pt-BR');
      }));
    } catch {
      setError('Erro ao atualizar item.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${API_BASE}/api/stock/${id}`, { method: 'DELETE' });
      setItems(prev => prev.filter(i => i._id !== id));
    } catch {
      setError('Erro ao remover item.');
    }
  };

  const startEdit = (item: StockItem, field: EditingField) => {
    setEditingId(item._id);
    setEditingField(field);
    setEditValue(field === 'name' ? item.name : item.quantity);
  };

  const commitEdit = (item: StockItem) => {
    if (!editValue.trim()) { cancelEdit(); return; }
    const update = editingField === 'name' ? { name: editValue.trim() } : { quantity: editValue.trim() };
    patchItem(item._id, update);
    cancelEdit();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingField(null);
    setEditValue('');
  };

  const toggleCat = (cat: string) => {
    setCollapsedCats(prev => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  };

  const handleCategoryChange = (id: string, category: string) => {
    patchItem(id, { category });
    setCategoryDropdownId(null);
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggingId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverCat(null);
  };

  const handleDragOverCat = (e: React.DragEvent, cat: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCat(cat);
  };

  const handleDropOnCat = (e: React.DragEvent, cat: string) => {
    e.preventDefault();
    if (!draggingId) return;
    const item = items.find(i => i._id === draggingId);
    if (item && item.category !== cat) {
      patchItem(draggingId, { category: cat });
      setCollapsedCats(prev => { const n = new Set(prev); n.delete(cat); return n; });
    }
    setDraggingId(null);
    setDragOverCat(null);
  };

  const filtered = search.trim()
    ? items.filter(i => i.name.toLowerCase().includes(search.trim().toLowerCase()))
    : items;

  const grouped = new Map<string, StockItem[]>();
  for (const item of filtered) {
    const cat = item.category || 'Outros';
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(item);
  }
  const sortedCats = [...grouped.keys()].sort((a, b) => {
    if (a === 'Outros') return 1;
    if (b === 'Outros') return -1;
    return a.localeCompare(b, 'pt-BR');
  });

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <S.AddForm onSubmit={handleAdd}>
        <S.NameInput
          type="text"
          value={addName}
          onChange={e => setAddName(e.target.value)}
          placeholder="Nome do item"
          required
        />
        <S.QtyInput
          type="text"
          value={addQty}
          onChange={e => setAddQty(e.target.value)}
          placeholder="Quantidade"
          required
        />
        <CustomSelect
          value={addCategory}
          onChange={setAddCategory}
          placeholder="Categoria"
          options={STOCK_CATEGORIES.map(c => ({ value: c, label: c }))}
        />
        <S.DateField>
          Compra
          <S.DateInput
            type="date"
            value={addPurchaseDate}
            onChange={e => setAddPurchaseDate(e.target.value)}
          />
        </S.DateField>
        <S.DateField>
          Validade
          <S.DateInput
            type="date"
            value={addExpiryDate}
            onChange={e => setAddExpiryDate(e.target.value)}
          />
        </S.DateField>
        <S.AddButton type="submit" disabled={adding || !addName.trim() || !addQty.trim()}>
          + Adicionar
        </S.AddButton>
      </S.AddForm>

      <S.SearchInput
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Buscar na despensa..."
      />

      {loading ? (
        <S.EmptyText>Carregando despensa...</S.EmptyText>
      ) : filtered.length === 0 ? (
        <S.EmptyText>{search ? 'Nenhum item encontrado.' : 'Despensa vazia. Adicione itens acima.'}</S.EmptyText>
      ) : (
        sortedCats.map(cat => (
          <S.StockGroup
            key={cat}
            $dragOver={dragOverCat === cat}
            onDragOver={e => handleDragOverCat(e, cat)}
            onDragLeave={e => {
              if ((e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) return;
              setDragOverCat(null);
            }}
            onDrop={e => handleDropOnCat(e, cat)}
          >
            <S.StockGroupLabel
              onClick={() => toggleCat(cat)}
              $dragOver={dragOverCat === cat}
            >
              <S.Chevron $collapsed={collapsedCats.has(cat)}>›</S.Chevron>
              {cat} <S.Count>({grouped.get(cat)!.length})</S.Count>
            </S.StockGroupLabel>
            {!collapsedCats.has(cat) && grouped.get(cat)!.map(item => (
              <S.StockRow
                key={item._id}
                draggable
                onDragStart={e => handleDragStart(e, item._id)}
                onDragEnd={handleDragEnd}
                $dragging={draggingId === item._id}
              >
                <S.DragHandle title="Arrastar para outra categoria">⠿</S.DragHandle>

                {editingId === item._id && editingField === 'name' ? (
                  <S.NameInlineInput
                    autoFocus
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    onBlur={() => commitEdit(item)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') commitEdit(item);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                  />
                ) : (
                  <S.ItemName>{item.name}</S.ItemName>
                )}

                {editingId === item._id && editingField === 'qty' ? (
                  <S.QtyInlineInput
                    autoFocus
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    onBlur={() => commitEdit(item)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') commitEdit(item);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                  />
                ) : (
                  <S.ItemQty onClick={() => startEdit(item, 'qty')} title="Clique para editar">
                    {item.quantity}
                  </S.ItemQty>
                )}

                <S.CategoryBadgeWrapper ref={categoryDropdownId === item._id ? dropdownRef : null}>
                  <S.CategoryBadge
                    $hasCategory={!!item.category}
                    onClick={() => setCategoryDropdownId(categoryDropdownId === item._id ? null : item._id)}
                  >
                    {item.category || 'Categoria'}
                  </S.CategoryBadge>
                  {categoryDropdownId === item._id && (
                    <S.CategoryDropdown>
                      {STOCK_CATEGORIES.map(cat => (
                        <S.CategoryOption
                          key={cat}
                          $active={item.category === cat}
                          onMouseDown={() => handleCategoryChange(item._id, cat)}
                        >
                          {cat}
                        </S.CategoryOption>
                      ))}
                    </S.CategoryDropdown>
                  )}
                </S.CategoryBadgeWrapper>

                {item.purchaseDate && (
                  <S.DateBadge title="Data de compra">
                    🛒 {formatDate(item.purchaseDate)}
                  </S.DateBadge>
                )}
                {item.expiryDate && (() => {
                  const status = expiryStatus(item.expiryDate);
                  return (
                    <S.ExpiryBadge $status={status} title="Validade">
                      {status === 'expired' ? '⚠ Vencido' : `val. ${formatDate(item.expiryDate)}`}
                    </S.ExpiryBadge>
                  );
                })()}
                {item.notes && <S.NotesText title={item.notes}>{item.notes}</S.NotesText>}

                <S.EditButton
                  onClick={() => startEdit(item, 'name')}
                  title="Editar nome"
                >
                  ✎
                </S.EditButton>
                <S.DeleteButton onClick={() => handleDelete(item._id)} title="Remover">
                  &times;
                </S.DeleteButton>
              </S.StockRow>
            ))}
          </S.StockGroup>
        ))
      )}
    </S.Container>
  );
}

export default StockList;
