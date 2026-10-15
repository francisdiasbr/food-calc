import InlineEdit from '../../../component/InlineEdit';
import * as S from './styles';
import { ShoppingItem } from '../../types';

interface Props {
  item: ShoppingItem;
  onDelete: () => void;
  /** Grava a quantidade; devolve a mensagem de erro, se falhar. */
  onQuantity: (quantity: string) => Promise<string | void>;
  onToggle: () => void;
}

/**
 * Item da lista. A comprar: quantidade editável. Comprado: riscado, com a categoria ao lado.
 */
export function ShoppingRow({ item, onDelete, onQuantity, onToggle }: Props) {
  if (item.checked) {
    return (
      <S.ItemRow $checked>
        <S.Checkbox checked onChange={onToggle} type="checkbox" />
        <S.ItemName $checked>{item.name}</S.ItemName>
        {item.quantity && <S.QtyBadge $checked $empty={false}>{item.quantity}</S.QtyBadge>}
        <S.CategoryTag>{item.category}</S.CategoryTag>
        <S.DeleteBtn onClick={onDelete} title="Remover">×</S.DeleteBtn>
      </S.ItemRow>
    );
  }

  return (
    <S.ItemRow>
      <S.Checkbox checked={false} onChange={onToggle} type="checkbox" />
      <S.ItemName>{item.name}</S.ItemName>
      <InlineEdit
        allowEmpty
        Input={S.QtyInput}
        inputProps={{ onClick: (e) => e.stopPropagation(), onFocus: (e) => e.currentTarget.select(), placeholder: 'qtd.' }}
        onSubmit={onQuantity}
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
      <S.DeleteBtn onClick={onDelete} title="Remover">×</S.DeleteBtn>
    </S.ItemRow>
  );
}
