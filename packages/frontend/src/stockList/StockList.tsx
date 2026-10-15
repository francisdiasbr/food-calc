import { useState } from 'react';
import { useCrudList } from '../app/hooks/useCrudList';
import { toggleInSet } from '../app/util/sets';
import { AddStockForm } from './components/AddStockForm';
import { CategorySection } from './components/CategorySection';
import { StockRow } from './components/StockRow';
import stockService from './service/StockService';
import { byCategoryAndName, categoryOf, groupByCategory } from './stock';
import * as S from './styles';
import { StockItem } from './types';
import { useStockDrag } from './useStockDrag';

/** Aba Despensa: inclusão, busca e itens por categoria (recolhíveis, com arrastar entre elas). */
function StockList() {
  const { add, error, items, loading, remove, update } = useCrudList(stockService, {
    loadError: 'Erro ao carregar a despensa.',
    onLoaded: (data) => setCollapsedCats(new Set(data.map(categoryOf))),
    sort: byCategoryAndName,
  });
  const [search, setSearch] = useState('');
  const [collapsedCats, setCollapsedCats] = useState<Set<string>>(new Set());

  const patchItem = (id: string, fields: Partial<StockItem>) => update(id, fields, 'Erro ao atualizar item.');

  // Soltar em outra categoria troca a categoria do item e abre a seção de destino
  const drag = useStockDrag(items, (item, category) => {
    patchItem(item._id, { category });
    setCollapsedCats(prev => { const n = new Set(prev); n.delete(category); return n; });
  });

  const sections = groupByCategory(items, search);

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <AddStockForm onAdd={(draft) => add(draft, 'Erro ao adicionar item.')} />

      <S.SearchInput
        onChange={e => setSearch(e.target.value)}
        placeholder="Buscar na despensa..."
        type="text"
        value={search}
      />

      {loading ? (
        <S.EmptyText>Carregando despensa...</S.EmptyText>
      ) : sections.length === 0 ? (
        <S.EmptyText>{search ? 'Nenhum item encontrado.' : 'Despensa vazia. Adicione itens acima.'}</S.EmptyText>
      ) : (
        sections.map(({ category, items: catItems }) => (
          <CategorySection
            key={category}
            category={category}
            collapsed={collapsedCats.has(category)}
            count={catItems.length}
            dragOver={drag.dragOverCat === category}
            onDragLeave={drag.leave}
            onDragOver={e => drag.over(e, category)}
            onDrop={e => drag.drop(e, category)}
            onToggle={() => setCollapsedCats(prev => toggleInSet(prev, category))}
          >
            {catItems.map(item => (
              <StockRow
                key={item._id}
                dragging={drag.draggingId === item._id}
                item={item}
                onDelete={() => remove(item._id, 'Erro ao remover item.')}
                onDragEnd={drag.end}
                onDragStart={e => drag.start(e, item._id)}
                onPatch={(fields) => patchItem(item._id, fields)}
              />
            ))}
          </CategorySection>
        ))
      )}
    </S.Container>
  );
}

export default StockList;
