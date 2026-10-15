import { usePurchases } from '../../PurchasesContext';
import * as S from './styles';
import { Receipt, STORE_LABELS, STORES } from '../../types';
import { CompareSection } from '../CompareSection';

/** Resultados de comparação abertos e os botões das lojas ainda não comparadas. */
export function ReceiptComparisons({ receipt }: { receipt: Receipt }) {
  const { compare } = usePurchases();
  const pending = STORES.filter(store => !compare.results(receipt._id, store));

  return (
    <>
      {STORES.map(store => {
        const data = compare.results(receipt._id, store);
        return data ? (
          <CompareSection
            key={store}
            onClose={() => compare.clear(receipt._id, store)}
            onSelect={(pi, oi) => compare.select(receipt._id, store, pi, oi)}
            results={data}
            selections={compare.selections(receipt._id, store)}
            store={store}
          />
        ) : null;
      })}
      {pending.length > 0 && (
        <S.CompareBar>
          {pending.map(store => (
            <S.CompareButton
              key={store}
              disabled={!!compare.comparing}
              onClick={() => compare.run(receipt, store)}
            >
              {compare.isComparing(receipt._id, store)
                ? `Buscando ${receipt.products.length} produtos…`
                : `Comparar com ${STORE_LABELS[store]}`}
            </S.CompareButton>
          ))}
        </S.CompareBar>
      )}
    </>
  );
}
