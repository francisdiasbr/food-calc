import styled from 'styled-components';
import { up } from '../../../app/styles/breakpoints';
import { CreditInfo } from '../CreditCard/styles';
import { PaymentMethod } from '../../types';

// Compartilhados com o resto da feature
export { DateChip, DeleteButton, ReceiptRow } from '../../styles';

/* ─── Compare ─── */

export const CompareBar = styled.div`
  border-top: 1px solid #EEE8F5;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding: 10px 16px;
`;

export const CompareButton = styled.button`
  background: none;
  border: 1.5px solid var(--border-soft);
  border-radius: 8px;
  color: #7c5cbf;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 7px 14px;
  transition: border-color 0.2s, background 0.2s;

  &:hover:not(:disabled) {
    background: #F5F0FC;
    border-color: #7c5cbf;
  }

  &:disabled {
    color: #bbb;
    cursor: not-allowed;
  }
`;

export const NFeLink = styled.a`
  border-top: 1px solid #F3EEF8;
  color: #b4a8cc;
  display: block;
  font-size: 0.72rem;
  padding: 5px 16px 6px;
  text-decoration: none;
  transition: color 0.15s;

  &:hover {
    color: #7c5cbf;
    text-decoration: underline;
  }
`;

export const PaymentOption = styled.label<{ $active: boolean }>`
  align-items: center;
  color: ${({ $active }) => ($active ? '#C05470' : '#94a3b8')};
  cursor: pointer;
  display: flex;
  font-size: 0.72rem;
  font-weight: 700;
  gap: 4px;
  letter-spacing: 0.05em;
  transition: color 0.15s;

  input[type='radio'] {
    accent-color: var(--primary);
    cursor: pointer;
    height: 13px;
    width: 13px;
  }

  &:hover {
    color: var(--primary);
  }
`;

export const PaymentRow = styled.div`
  align-items: center;
  border-top: 1px solid #F3EEF8;
  display: flex;
  gap: 12px;
  padding: 6px 16px;
`;

export const ProductQtySub = styled.span`
  color: var(--text-faint);
  display: block;
  font-size: 0.72rem;
  font-weight: 400;
  margin-top: 1px;

  ${up('600px')} {
    display: none;
  }
`;

export const ProductRow = styled.tr`
  &:hover {
    background: #FAF7FD;
  }

  td {
    color: #334155;
    padding: 7px 16px;
  }

  td:first-child {
    color: var(--text);
    font-weight: 500;
    max-width: 180px;
    overflow: hidden;

    ${up('600px')} {
      max-width: 260px;
    }
  }

  td:nth-child(2) {
    color: var(--text-muted);
    white-space: nowrap;
  }

  td:last-child {
    color: var(--primary);
    font-weight: 600;
    white-space: nowrap;
  }
`;

/* ─── Products table ─── */

export const ProductsPanel = styled.div`
  border-top: 1px solid #EEE8F5;
  padding: 4px 0 8px;
`;

export const ProductsTable = styled.table`
  border-collapse: collapse;
  font-size: 0.82rem;
  width: 100%;

  th {
    color: var(--text-faint);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    padding: 8px 16px 4px;
    text-align: left;
    text-transform: uppercase;
  }

  th:last-child,
  td:last-child {
    text-align: right;
  }

  /* mobile: esconde colunas do meio */
  th:nth-child(2),
  th:nth-child(3),
  td:nth-child(2),
  td:nth-child(3) {
    display: none;
  }

  ${up('600px')} {
    th:nth-child(2),
    th:nth-child(3),
    td:nth-child(2),
    td:nth-child(3) {
      display: table-cell;
    }
  }
`;

/* ─── Receipt rows ─── */

/** Fundo e borda do cartão conforme quem pagou; sem forma de pagamento fica branco */
const PAYMENT_TINTS: Record<PaymentMethod, { background: string; border: string }> = {
  '': { background: 'var(--surface)', border: 'var(--border-soft)' },
  dinheiro: { background: '#eef8f0', border: '#cbe6d2' },
  fernando: { background: '#eef4fd', border: '#cbdcf5' },
  va: { background: '#fdefef', border: '#f3cfcf' },
};

export const ReceiptCard = styled.div<{ $method: PaymentMethod }>`
  background: ${({ $method }) => (PAYMENT_TINTS[$method] ?? PAYMENT_TINTS['']).background};
  border: 1.5px solid ${({ $method }) => (PAYMENT_TINTS[$method] ?? PAYMENT_TINTS['']).border};
  border-radius: 14px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  transition: background 0.2s, border-color 0.2s;

  &:hover {
    border-color: var(--primary);
  }
`;

export const ReceiptChevron = styled.span<{ $open: boolean }>`
  color: #aaa;
  display: inline-block;
  font-size: 0.75rem;
  transform: ${({ $open }) => ($open ? 'rotate(180deg)' : 'rotate(0deg)')};
  transition: transform 0.2s;
`;

export const ReceiptHeader = styled.button`
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  gap: 12px;
  padding: 14px 16px;
  text-align: left;
  width: 100%;
`;

export const ReceiptIcon = styled.div`
  align-items: center;
  background: var(--primary-soft);
  border-radius: 10px;
  color: var(--primary);
  display: flex;
  flex-shrink: 0;
  font-size: 1.2rem;
  height: 38px;
  justify-content: center;
  width: 38px;
`;

export const ReceiptInfo = CreditInfo;

export const ReceiptMeta = styled.span`
  color: var(--text-muted);
  font-size: 0.78rem;
`;

export const ReceiptRight = styled.div`
  align-items: flex-end;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 4px;
`;

export const ReceiptStore = styled.span`
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ReceiptTotal = styled.span`
  color: var(--primary);
  font-size: 0.95rem;
  font-weight: 700;
`;

export const StarButton = styled.button<{ $starred: boolean }>`
  background: none;
  border: none;
  color: ${({ $starred }) => ($starred ? '#f5a623' : '#ccc')};
  cursor: ${({ $starred }) => ($starred ? 'default' : 'pointer')};
  flex-shrink: 0;
  font-size: 0.85rem;
  line-height: 1;
  padding: 0 4px 0 0;
  transition: color 0.15s;
  vertical-align: middle;

  &:hover:not(:disabled):not([data-starred='true']) {
    color: #f5a623;
  }

  &:disabled {
    opacity: 0.5;
  }
`;

export const Totals = styled.div`
  border-top: 1px solid #EEE8F5;
  color: var(--text-soft);
  display: flex;
  flex-direction: column;
  font-size: 0.82rem;
  gap: 4px;
  padding: 10px 16px 12px;
`;

export const TotalsRow = styled.div`
  display: flex;
  justify-content: space-between;

  &:last-child {
    color: var(--primary);
    font-size: 0.9rem;
    font-weight: 700;
    margin-top: 4px;
  }
`;
