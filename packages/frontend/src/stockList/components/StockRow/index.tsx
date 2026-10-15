import { useRef, useState } from 'react';
import { useClickOutside } from '../../../app/hooks/useClickOutside';
import { expiryStatus, formatDate, STOCK_CATEGORIES } from '../../stock';
import * as S from './styles';
import { StockItem } from '../../types';

type EditingField = 'name' | 'qty' | null;

interface Props {
  dragging: boolean;
  item: StockItem;
  onDelete: () => void;
  onDragEnd: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onPatch: (fields: Partial<StockItem>) => void;
}

/**
 * Item da despensa. Nome (pelo ✎) e quantidade (clicando nela) viram campo: Enter ou sair
 * do campo gravam, Escape cancela. O lápis do nome fica no fim da linha, longe do texto,
 * por isso a edição é local em vez do InlineEdit compartilhado.
 */
export function StockRow({ dragging, item, onDelete, onDragEnd, onDragStart, onPatch }: Props) {
  const [editingField, setEditingField] = useState<EditingField>(null);
  const [draft, setDraft] = useState('');
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const categoryRef = useRef<HTMLDivElement>(null);
  useClickOutside(categoryRef, () => setCategoryMenuOpen(false), categoryMenuOpen);

  const startEdit = (field: EditingField) => {
    setEditingField(field);
    setDraft(field === 'name' ? item.name : item.quantity);
  };

  const cancelEdit = () => {
    setEditingField(null);
    setDraft('');
  };

  const commitEdit = () => {
    if (!draft.trim()) { cancelEdit(); return; }
    onPatch(editingField === 'name' ? { name: draft.trim() } : { quantity: draft.trim() });
    cancelEdit();
  };

  const editKeys = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') cancelEdit();
  };

  const status = expiryStatus(item.expiryDate);

  return (
    <S.StockRow draggable $dragging={dragging} onDragEnd={onDragEnd} onDragStart={onDragStart}>
      <S.DragHandle title="Arrastar para outra categoria">⠿</S.DragHandle>

      {editingField === 'name' ? (
        <S.NameInlineInput autoFocus onBlur={commitEdit} onChange={e => setDraft(e.target.value)} onKeyDown={editKeys} value={draft} />
      ) : (
        <S.ItemName>{item.name}</S.ItemName>
      )}

      {editingField === 'qty' ? (
        <S.QtyInlineInput autoFocus onBlur={commitEdit} onChange={e => setDraft(e.target.value)} onKeyDown={editKeys} value={draft} />
      ) : (
        <S.ItemQty onClick={() => startEdit('qty')} title="Clique para editar">
          {item.quantity}
        </S.ItemQty>
      )}

      <S.CategoryBadgeWrapper ref={categoryMenuOpen ? categoryRef : null}>
        <S.CategoryBadge $hasCategory={!!item.category} onClick={() => setCategoryMenuOpen(open => !open)}>
          {item.category || 'Categoria'}
        </S.CategoryBadge>
        {categoryMenuOpen && (
          <S.CategoryDropdown>
            {STOCK_CATEGORIES.map(cat => (
              <S.CategoryOption
                key={cat}
                $active={item.category === cat}
                onMouseDown={() => { onPatch({ category: cat }); setCategoryMenuOpen(false); }}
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
      {item.expiryDate && (
        <S.ExpiryBadge $status={status} title="Validade">
          {status === 'expired' ? '⚠ Vencido' : `val. ${formatDate(item.expiryDate)}`}
        </S.ExpiryBadge>
      )}
      {item.notes && <S.NotesText title={item.notes}>{item.notes}</S.NotesText>}

      <S.EditButton onClick={() => startEdit('name')} title="Editar nome">
        ✎
      </S.EditButton>
      <S.DeleteButton onClick={onDelete} title="Remover">
        &times;
      </S.DeleteButton>
    </S.StockRow>
  );
}
