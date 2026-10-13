import { useState, useRef } from 'react';
import CustomSelect from '../../components/CustomSelect/index.js';
import * as S from './styles';
import { StockItem } from '../../types';
import { useCrudList } from '../../hooks/useCrudList';
import { useClickOutside } from '../../hooks/useClickOutside';
import { toggleInSet } from '../../utils/sets';

const STOCK_CATEGORIES = [
  'Especiarias', 'Grãos/Cereais', 'Proteínas',
  'Laticínios', 'Frutas', 'Legumes/Verduras', 'Bebidas',
  'Congelados', 'Enlatados', 'Outros',
];

type EditingField = 'name' | 'qty' | null;

/** Grupo de quem não tem categoria; vai para o fim da lista */
const OTHER_CATEGORY = 'Outros';

const categoryOf = (item: StockItem) => item.category || OTHER_CATEGORY;

const byCategoryAndName = (a: StockItem, b: StockItem) => {
  const catCmp = categoryOf(a).localeCompare(categoryOf(b), 'pt-BR');
  return catCmp !== 0 ? catCmp : a.name.localeCompare(b.name, 'pt-BR');
};

function formatDate(iso?: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function expiryStatus(iso?: string): S.ExpiryStatus | null {
  if (!iso) return null;
  const diff = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
  if (diff < 0) return 'expired';
  if (diff <= 7) return 'soon';
  if (diff <= 30) return 'upcoming';
  return 'ok';
}

function StockList() {
  const { add, error, items, loading, remove, update } = useCrudList<StockItem>('/api/stock', {
    loadError: 'Erro ao carregar a despensa.',
    onLoaded: (data) => setCollapsedCats(new Set(data.map(categoryOf))),
    sort: byCategoryAndName,
  });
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


  useClickOutside(dropdownRef, () => setCategoryDropdownId(null), categoryDropdownId !== null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addQty.trim()) return;
    setAdding(true);
    try {
      const saved = await add({
        category: addCategory || undefined,
        expiryDate: addExpiryDate || undefined,
        name: addName.trim(),
        purchaseDate: addPurchaseDate || undefined,
        quantity: addQty.trim(),
      }, 'Erro ao adicionar item.');
      if (!saved) return;
      setAddName('');
      setAddQty('');
      setAddCategory('');
      setAddPurchaseDate('');
      setAddExpiryDate('');
    } finally {
      setAdding(false);
    }
  };

  const patchItem = (id: string, fields: Partial<StockItem>) => update(id, fields, 'Erro ao atualizar item.');

  const handleDelete = (id: string) => remove(id, 'Erro ao remover item.');

  const startEdit = (item: StockItem, field: EditingField) => {
    setEditingId(item._id);
    setEditingField(field);
    setEditValue(field === 'name' ? item.name : item.quantity);
  };

  const commitEdit = (item: StockItem) => {
    if (!editValue.trim()) { cancelEdit(); return; }
    const fields = editingField === 'name' ? { name: editValue.trim() } : { quantity: editValue.trim() };
    patchItem(item._id, fields);
    cancelEdit();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingField(null);
    setEditValue('');
  };

  const toggleCat = (cat: string) => setCollapsedCats(prev => toggleInSet(prev, cat));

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
    const cat = categoryOf(item);
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(item);
  }
  const sortedCats = [...grouped.keys()].sort((a, b) => {
    if (a === OTHER_CATEGORY) return 1;
    if (b === OTHER_CATEGORY) return -1;
    return a.localeCompare(b, 'pt-BR');
  });

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <S.AddForm onSubmit={handleAdd}>
        <S.NameInput
          onChange={e => setAddName(e.target.value)}
          placeholder="Nome do item"
          required
          type="text"
          value={addName}
        />
        <S.QtyInput
          onChange={e => setAddQty(e.target.value)}
          placeholder="Quantidade"
          required
          type="text"
          value={addQty}
        />
        <CustomSelect
          onChange={setAddCategory}
          options={STOCK_CATEGORIES.map(c => ({ label: c, value: c }))}
          placeholder="Categoria"
          value={addCategory}
        />
        <S.DateField>
          Compra
          <S.DateInput
            onChange={e => setAddPurchaseDate(e.target.value)}
            type="date"
            value={addPurchaseDate}
          />
        </S.DateField>
        <S.DateField>
          Validade
          <S.DateInput
            onChange={e => setAddExpiryDate(e.target.value)}
            type="date"
            value={addExpiryDate}
          />
        </S.DateField>
        <S.AddButton disabled={adding || !addName.trim() || !addQty.trim()} type="submit">
          + Adicionar
        </S.AddButton>
      </S.AddForm>

      <S.SearchInput
        onChange={e => setSearch(e.target.value)}
        placeholder="Buscar na despensa..."
        type="text"
        value={search}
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
            onDragLeave={e => {
              if ((e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) return;
              setDragOverCat(null);
            }}
            onDragOver={e => handleDragOverCat(e, cat)}
            onDrop={e => handleDropOnCat(e, cat)}
          >
            <S.StockGroupLabel
              $dragOver={dragOverCat === cat}
              onClick={() => toggleCat(cat)}
            >
              <S.Chevron $collapsed={collapsedCats.has(cat)}>›</S.Chevron>
              {cat} <S.Count>({grouped.get(cat)!.length})</S.Count>
            </S.StockGroupLabel>
            {!collapsedCats.has(cat) && grouped.get(cat)!.map(item => (
              <S.StockRow
                key={item._id}
                draggable
                $dragging={draggingId === item._id}
                onDragEnd={handleDragEnd}
                onDragStart={e => handleDragStart(e, item._id)}
              >
                <S.DragHandle title="Arrastar para outra categoria">⠿</S.DragHandle>

                {editingId === item._id && editingField === 'name' ? (
                  <S.NameInlineInput
                    autoFocus
                    onBlur={() => commitEdit(item)}
                    onChange={e => setEditValue(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') commitEdit(item);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    value={editValue}
                  />
                ) : (
                  <S.ItemName>{item.name}</S.ItemName>
                )}

                {editingId === item._id && editingField === 'qty' ? (
                  <S.QtyInlineInput
                    autoFocus
                    onBlur={() => commitEdit(item)}
                    onChange={e => setEditValue(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') commitEdit(item);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    value={editValue}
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
