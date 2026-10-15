import { useEffect, useState } from 'react';
import { toggleInSet } from '../../../app/util/sets';
import { formatBRL, formatMonth, latestCredit } from '../../helpers';
import { usePurchases } from '../../PurchasesContext';
import * as S from './styles';
import { buildTimeline, pastMonths } from '../../timeline';
import { CreditCard } from '../CreditCard';
import { ReceiptCard } from '../ReceiptCard';

/** Notas e créditos por mês e semana; meses passados começam recolhidos. */
export function MonthTimeline() {
  const { credits, loading, receipts } = usePurchases();
  const [collapsedMonths, setCollapsedMonths] = useState<Set<string>>(new Set());

  // Recolhe os meses passados quando a carga termina
  useEffect(() => {
    if (!loading) setCollapsedMonths(pastMonths(receipts, credits));
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const latestCreditId = latestCredit(credits)?._id ?? null;

  return (
    <>
      {buildTimeline(receipts, credits).map(({ month, weeks }) => {
        const isCollapsed = collapsedMonths.has(month);
        return (
          <S.MonthGroup key={month}>
            <S.MonthLabel onClick={() => setCollapsedMonths(prev => toggleInSet(prev, month))}>
              {formatMonth(month)}
              <S.MonthChevron $collapsed={isCollapsed}>▼</S.MonthChevron>
            </S.MonthLabel>
            {!isCollapsed && weeks.map(({ events, total, week }) => (
              <S.WeekGroup key={week}>
                <S.WeekLabel>Semana {week}</S.WeekLabel>
                {events.map(event => event.kind === 'credit'
                  ? <CreditCard key={event.credit._id} balance={event.balance} credit={event.credit} latest={event.credit._id === latestCreditId} />
                  : <ReceiptCard key={event.receipt._id} receipt={event.receipt} />
                )}
                {total > 0 && (
                  <S.WeekTotalRow>
                    <span>Total da semana</span>
                    <S.WeekTotalAmount>{formatBRL(total)}</S.WeekTotalAmount>
                  </S.WeekTotalRow>
                )}
              </S.WeekGroup>
            ))}
          </S.MonthGroup>
        );
      })}
    </>
  );
}
