import { formatBRL, formatQty } from '../../helpers';
import { usePurchases } from '../../PurchasesContext';
import * as S from './styles';
import { Receipt } from '../../types';

/** Tabela de produtos da nota aberta, com a estrela de favorito e os totais. */
export function ReceiptProducts({ receipt }: { receipt: Receipt }) {
  const { star } = usePurchases();

  return (
    <>
      <S.ProductsTable>
        <thead>
          <tr>
            <th>Produto</th>
            <th>Qtde.</th>
            <th>V. Unit.</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {receipt.products.map((p, i) => {
            const isStarred = star.isStarred(p);
            return (
              <S.ProductRow key={i}>
                <td title={p.name}>
                  <S.StarButton
                    disabled={star.isStarring(p)}
                    onClick={e => { e.stopPropagation(); star.run(p); }}
                    $starred={isStarred}
                    title={isStarred ? 'Já favoritado' : 'Salvar como favorito'}
                  >
                    {isStarred ? '★' : '☆'}
                  </S.StarButton>
                  {p.name}
                  <S.ProductQtySub>{formatQty(p.quantity, p.unit)}</S.ProductQtySub>
                </td>
                <td>{formatQty(p.quantity, p.unit)}</td>
                <td>{formatBRL(p.unitPrice)}</td>
                <td>{formatBRL(p.total)}</td>
              </S.ProductRow>
            );
          })}
        </tbody>
      </S.ProductsTable>
      <S.Totals>
        {receipt.discount > 0 && (
          <S.TotalsRow>
            <span>Descontos</span>
            <span>− {formatBRL(receipt.discount)}</span>
          </S.TotalsRow>
        )}
        <S.TotalsRow>
          <span>Total pago</span>
          <span>{formatBRL(receipt.total)}</span>
        </S.TotalsRow>
      </S.Totals>
    </>
  );
}
