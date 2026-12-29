import { formatBRL, formatDateShort } from '../../helpers';
import { usePurchases } from '../../PurchasesContext';
import * as S from './styles';
import { PAYMENT_LABELS, PAYMENT_METHODS, Receipt } from '../../types';
import { ReceiptComparisons } from './ReceiptComparisons';
import { ReceiptProducts } from './ReceiptProducts';

/** Nota fiscal na linha do tempo: cabeçalho, forma de pagamento e, aberta, produtos e comparação. */
export function ReceiptCard({ receipt }: { receipt: Receipt }) {
  const { deleteReceipt, expandedId, setPaymentMethod, toggleExpanded } = usePurchases();
  const isOpen = expandedId === receipt._id;

  return (
    <S.ReceiptRow>
      <S.DateChip>{formatDateShort(receipt.issuedAt)}</S.DateChip>
      <S.ReceiptCard $method={receipt.paymentMethod}>
        <S.ReceiptHeader onClick={() => toggleExpanded(receipt._id)}>
          <S.ReceiptIcon>🧾</S.ReceiptIcon>
          <S.ReceiptInfo>
            <S.ReceiptStore>{receipt.store.name}</S.ReceiptStore>
            <S.ReceiptMeta>{receipt.products.length} itens</S.ReceiptMeta>
          </S.ReceiptInfo>
          <S.ReceiptRight>
            <S.ReceiptTotal>{formatBRL(receipt.total)}</S.ReceiptTotal>
            <S.ReceiptChevron $open={isOpen}>▼</S.ReceiptChevron>
          </S.ReceiptRight>
        </S.ReceiptHeader>

        <S.PaymentRow onClick={e => e.stopPropagation()}>
          {PAYMENT_METHODS.map(method => (
            <S.PaymentOption key={method} $active={receipt.paymentMethod === method}>
              <input
                checked={receipt.paymentMethod === method}
                name={`pay-${receipt._id}`}
                onChange={() => {}}
                onClick={() => setPaymentMethod(receipt._id, receipt.paymentMethod === method ? '' : method)}
                type="radio"
              />
              {PAYMENT_LABELS[method]}
            </S.PaymentOption>
          ))}
        </S.PaymentRow>

        {receipt.url && (
          <S.NFeLink href={receipt.url} rel="noopener noreferrer" target="_blank">
            Ver NF-e ↗
          </S.NFeLink>
        )}

        {isOpen && (
          <S.ProductsPanel>
            <ReceiptProducts receipt={receipt} />
            <ReceiptComparisons receipt={receipt} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 16px 12px' }}>
              <S.DeleteButton
                onClick={() => deleteReceipt(receipt._id)}
                title="Remover esta nota"
              >
                Remover nota ✕
              </S.DeleteButton>
            </div>
          </S.ProductsPanel>
        )}
      </S.ReceiptCard>
    </S.ReceiptRow>
  );
}
