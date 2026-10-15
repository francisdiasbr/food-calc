import styled from 'styled-components';

// Compartilhados com o resto da feature
export { DateChip, DeleteButton, ReceiptRow } from '../../styles';

export const CreditAmount = styled.span`
  color: var(--success);
  flex-shrink: 0;
  font-size: 1rem;
  font-weight: 700;
  white-space: nowrap;
`;

export const CreditBalanceText = styled.span<{ $overdrawn?: boolean }>`
  color: ${({ $overdrawn }) => ($overdrawn ? '#c05830' : '#166534')};
  font-size: 0.75rem;
`;

export const CreditBarFill = styled.div<{ $overdrawn?: boolean; $pct: number }>`
  background: ${({ $overdrawn }) => ($overdrawn ? '#dc2626' : '#16a34a')};
  border-radius: 2px;
  height: 100%;
  transition: width 0.3s;
  width: ${({ $pct }) => $pct}%;
`;

export const CreditBarTrack = styled.div`
  background: #dcfce7;
  height: 4px;
  margin: 0 16px 0;
  border-radius: 2px;
  overflow: hidden;
`;

/* ─── Credit card in timeline ─── */

export const CreditCard = styled.div`
  background: #f0fdf4;
  border: 1.5px solid #86efac;
  border-radius: 14px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
`;

export const CreditDescription = styled.span`
  color: #14532d;
  font-size: 0.88rem;
  font-weight: 600;
`;

export const CreditFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 6px 16px 8px;
`;

export const CreditHeader = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 12px 16px 10px;
`;

export const CreditIcon = styled.div`
  align-items: center;
  background: #dcfce7;
  border-radius: 10px;
  color: #f5a623;
  display: flex;
  flex-shrink: 0;
  font-size: 1.4rem;
  height: 38px;
  justify-content: center;
  width: 38px;
`;

export const CreditInfo = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;
