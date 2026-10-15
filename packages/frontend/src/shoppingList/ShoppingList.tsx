import { useCrudList } from '../app/hooks/useCrudList';
import { AddItemForm } from './components/AddItemForm';
import { CheckedSection } from './components/CheckedSection';
import { ShoppingRow } from './components/ShoppingRow';
import { groupByCategory } from './list';
import shoppingListService from './service/ShoppingListService';
import * as S from './styles';
import { ShoppingItem } from './types';

/** Aba Lista de compras: inclusão, itens a comprar por categoria e os já comprados. */
export default function ShoppingList() {
  const { add, error, items, loading, remove, setError, setItems, update } = useCrudList(shoppingListService, {
    loadError: 'Erro ao carregar a lista.',
  });

  const handleClearChecked = async () => {
    setError('');
    try {
      await shoppingListService.deleteChecked();
      setItems(prev => prev.filter(i => !i.checked));
    } catch {
      setError('Erro ao limpar os comprados.');
    }
  };

  const handleQuantity = async (item: ShoppingItem, quantity: string) => {
    const failMessage = 'Erro ao salvar a quantidade.';
    if (!(await update(item._id, { quantity }, failMessage))) return failMessage;
  };

  const renderRow = (item: ShoppingItem) => (
    <ShoppingRow
      key={item._id}
      item={item}
      onDelete={() => remove(item._id, 'Erro ao remover o item.')}
      onQuantity={(quantity) => handleQuantity(item, quantity)}
      onToggle={() => update(item._id, undefined, 'Erro ao marcar o item.')}
    />
  );

  const checked = items.filter(i => i.checked);

  return (
    <S.Container>
      <AddItemForm onAdd={(draft) => add(draft, 'Erro ao adicionar item.')} />

      {error && <S.EmptyMsg>{error}</S.EmptyMsg>}
      {loading && <S.EmptyMsg>Carregando...</S.EmptyMsg>}

      {!loading && items.length === 0 && (
        <S.EmptyMsg>Lista vazia. Adicione o primeiro item acima.</S.EmptyMsg>
      )}

      {groupByCategory(items.filter(i => !i.checked)).map(({ category, items: catItems }) => (
        <S.CategoryGroup key={category}>
          <S.CategoryLabel>{category}</S.CategoryLabel>
          {catItems.map(renderRow)}
        </S.CategoryGroup>
      ))}

      {checked.length > 0 && (
        <CheckedSection count={checked.length} onClear={handleClearChecked}>
          {checked.map(renderRow)}
        </CheckedSection>
      )}
    </S.Container>
  );
}
