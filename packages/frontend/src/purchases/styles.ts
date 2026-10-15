import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 900px;
`;

/* ─── Manual entry ─── */

export const TogglesRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
`;

export const ManualToggle = styled.button`
  background: none;
  border: none;
  color: #7c5cbf;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0;
  transition: color 0.2s;

  &:hover {
    color: #5a3fa0;
  }
`;

export const CreditToggle = styled.button`
  background: none;
  border: none;
  color: #2e7d32;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0;
  transition: color 0.2s;

  &:hover {
    color: #1b5e20;
  }
`;

export const ManualRow = styled.div`
  align-items: center;
  display: flex;
  gap: 10px;
`;

export const ManualLabel = styled.label`
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 600;
  min-width: 40px;
`;

export const ManualInput = styled.input`
  background: var(--surface);
  border: 1.5px solid var(--border-soft);
  border-radius: 8px;
  color: #1a1a1a;
  flex: 1;
  font-size: 0.85rem;
  outline: none;
  padding: 8px 12px;
  transition: border-color 0.2s;

  &:focus {
    border-color: var(--primary);
  }
`;

export const ManualActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`;

/* ─── Saldo do cartão VA ─── */

export const CardBalance = styled.div<{ $negative?: boolean }>`
  align-items: center;
  background: ${({ $negative }) => ($negative ? '#fef2f2' : '#f0fdf4')};
  border: 1.5px solid ${({ $negative }) => ($negative ? '#fca5a5' : '#86efac')};
  border-radius: 12px;
  color: ${({ $negative }) => ($negative ? '#b91c1c' : '#14532d')};
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 10px 16px;
`;

export const CardBalanceLabel = styled.span`
  font-size: 0.85rem;
  font-weight: 600;
`;

export const CardBalanceValue = styled.span`
  font-size: 1.05rem;
  font-weight: 700;
`;

/* ─── Error / empty ─── */

export const ErrorMsg = styled.p`
  background: #fff0f3;
  border: 1px solid var(--primary-border);
  border-radius: 10px;
  color: #c0192e;
  font-size: 0.85rem;
  margin: 0;
  padding: 12px 16px;
`;

export const EmptyMsg = styled.p`
  color: #999;
  font-size: 0.9rem;
  margin: 32px 0 0;
  text-align: center;
`;

export const CancelButton = styled.button`
  background: none;
  border: 1.5px solid var(--border-soft);
  border-radius: 8px;
  color: #666;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 8px 16px;
  transition: border-color 0.2s;

  &:hover {
    border-color: #999;
  }
`;

export const SaveButton = styled.button`
  background: var(--primary);
  border: none;
  border-radius: 8px;
  color: var(--surface);
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 8px 18px;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: var(--primary-dark);
  }

  &:disabled {
    background: #E0C4CD;
    cursor: not-allowed;
  }
`;

export const ReceiptRow = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 8px;
`;

export const DateChip = styled.div`
  color: var(--text-faint);
  flex-shrink: 0;
  font-size: 0.72rem;
  font-weight: 500;
  min-width: 38px;
  padding-top: 15px;
  text-align: right;
`;

export const DeleteButton = styled.button`
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #c0192e;
  }
`;
