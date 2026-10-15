import { formatBRL, formatDateShort } from '../../helpers';
import { usePurchases } from '../../PurchasesContext';
import * as S from './styles';
import { CreditBalance, CreditEntry } from '../../types';

interface Props {
  balance: CreditBalance;
  credit: CreditEntry;
  /** O crédito mais recente mostra também o saldo do cartão. */
  latest: boolean;
}

/** Crédito do vale na linha do tempo: valor, quanto já foi gasto e barra de uso. */
export function CreditCard({ balance, credit, latest }: Props) {
  const { deleteCredit } = usePurchases();
  const pct = Math.min(100, (balance.used / credit.amount) * 100);
  const overdrawn = balance.remaining < 0;

  return (
    <S.ReceiptRow>
      <S.DateChip>{formatDateShort(credit.date)}</S.DateChip>
      <S.CreditCard>
        <S.CreditHeader>
          <S.CreditIcon>★</S.CreditIcon>
          <S.CreditInfo>
            <S.CreditDescription>{credit.description}</S.CreditDescription>
            <S.CreditBalanceText $overdrawn={overdrawn}>
              {overdrawn
                ? `Excedido ${formatBRL(Math.abs(balance.remaining))}`
                : `Saldo ${formatBRL(balance.remaining)}`
              }
              {' · '}gasto {formatBRL(balance.used)}
              {latest && (
                <> · cartão {formatBRL(balance.cardBalance)}</>
              )}
            </S.CreditBalanceText>
          </S.CreditInfo>
          <S.CreditAmount>+{formatBRL(credit.amount)}</S.CreditAmount>
        </S.CreditHeader>
        <S.CreditBarTrack>
          <S.CreditBarFill $overdrawn={overdrawn} $pct={pct} />
        </S.CreditBarTrack>
        <S.CreditFooter>
          <S.DeleteButton onClick={() => deleteCredit(credit._id)}>
            Remover ✕
          </S.DeleteButton>
        </S.CreditFooter>
      </S.CreditCard>
    </S.ReceiptRow>
  );
}
