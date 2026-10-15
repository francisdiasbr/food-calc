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

export const ManualForm = styled.div`
  background: var(--primary-soft);
  border: 1.5px solid var(--primary-border);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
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

export const ManualItemsHeader = styled.div`
  color: var(--text-faint);
  display: grid;
  font-size: 0.7rem;
  font-weight: 600;
  gap: 8px;
  grid-template-columns: 1fr 90px 24px;
  letter-spacing: 0.04em;
  margin-top: 4px;
  padding: 0 0 2px;
  text-transform: uppercase;
`;

export const ManualItemRow = styled.div`
  align-items: center;
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr 90px 24px;
`;

export const ManualItemName = styled.input`
  background: var(--surface);
  border: 1.5px solid var(--border-soft);
  border-radius: 8px;
  color: #1a1a1a;
  font-size: 0.85rem;
  outline: none;
  padding: 7px 10px;
  transition: border-color 0.2s;

  &:focus {
    border-color: var(--primary);
  }

  &::placeholder {
    color: #bbb;
  }
`;

export const ManualItemPrice = styled.input`
  background: var(--surface);
  border: 1.5px solid var(--border-soft);
  border-radius: 8px;
  color: var(--primary);
  font-size: 0.88rem;
  font-weight: 600;
  outline: none;
  padding: 7px 10px;
  text-align: right;
  transition: border-color 0.2s;
  width: 100%;

  &:focus {
    border-color: var(--primary);
  }

  &::placeholder {
    color: #ccc;
    font-weight: 400;
  }
`;

export const ManualRemove = styled.button`
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0;
  transition: color 0.15s;

  &:hover {
    color: #c0192e;
  }
`;

export const ManualAddItem = styled.button`
  align-self: flex-start;
  background: none;
  border: none;
  color: #7c5cbf;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0;
  transition: color 0.2s;

  &:hover {
    color: #5a3fa0;
  }
`;

export const ManualTotal = styled.div`
  border-top: 1px solid var(--primary-border);
  color: var(--primary);
  font-size: 0.95rem;
  font-weight: 700;
  padding-top: 10px;
  text-align: right;
`;

export const ManualActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`;

export const CreditForm = styled.div`
  background: #f0fdf4;
  border: 1.5px solid #a7f3d0;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
`;

export const CreditSaveButton = styled.button`
  background: #2e7d32;
  border: none;
  border-radius: 8px;
  color: var(--surface);
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 8px 18px;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #1b5e20;
  }

  &:disabled {
    background: #a5d6a7;
    cursor: not-allowed;
  }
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

export const CompareSection = styled.div`
  border-top: 1.5px solid #EEE8F5;
  padding: 0 0 8px;
`;

export const CompareHeader = styled.div`
  align-items: center;
  color: var(--text-muted);
  display: flex;
  font-size: 0.75rem;
  font-weight: 600;
  justify-content: space-between;
  letter-spacing: 0.04em;
  padding: 10px 16px 6px;
  text-transform: uppercase;
`;

export const CompareClear = styled.button`
  background: none;
  border: none;
  color: #bbb;
  cursor: pointer;
  font-size: 0.78rem;
  padding: 0;
  transition: color 0.2s;

  &:hover {
    color: #888;
  }
`;

export const CompareSummary = styled.div<{ $positive?: boolean }>`
  border-top: 1px solid #EEE8F5;
  color: ${({ $positive }) => ($positive ? '#2e7d32' : '#c05830')};
  font-size: 0.8rem;
  margin-top: 2px;
  padding: 8px 16px 4px;
`;

/* ─── Compare card layout ─── */

export const CompareCard = styled.div`
  border-bottom: 1px solid #EEE8F5;
  padding: 12px 16px;

  &:last-of-type {
    border-bottom: none;
  }
`;

export const CompareCardHeader = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  margin-bottom: 8px;
`;

export const CompareCardProduct = styled.span`
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 600;
  word-break: break-word;
`;

export const CompareCardPrice = styled.span`
  color: var(--primary);
  flex-shrink: 0;
  font-size: 0.82rem;
  font-weight: 700;
  text-align: right;

  span {
    color: var(--text-faint);
    font-weight: 400;
  }
`;

export const OptionsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const OptionRow = styled.label<{ $selected: boolean }>`
  align-items: center;
  background: ${({ $selected }) => ($selected ? '#F5F0FC' : 'transparent')};
  border: 1.5px solid ${({ $selected }) => ($selected ? '#7c5cbf' : '#EEE8F5')};
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  gap: 8px;
  padding: 7px 10px;
  transition: border-color 0.15s, background 0.15s;

  &:hover {
    background: #F5F0FC;
    border-color: #7c5cbf;
  }

  input[type='radio'] {
    accent-color: #7c5cbf;
    flex-shrink: 0;
  }
`;

export const OptionLabel = styled.span`
  color: #334155;
  flex: 1;
  font-size: 0.82rem;
  min-width: 0;
  word-break: break-word;

  a {
    color: #7c5cbf;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

export const OptionPriceGroup = styled.div`
  align-items: flex-end;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 1px;
`;

export const OptionPrice = styled.span`
  color: var(--primary);
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
`;

export const OptionPPU = styled.span`
  color: var(--text-faint);
  font-size: 0.72rem;
  white-space: nowrap;
`;

export const OptionEmpty = styled.div`
  color: #bbb;
  font-size: 0.82rem;
  padding: 4px 0;
`;

export const CompareDiffRow = styled.div<{ $positive?: boolean }>`
  color: ${({ $positive }) => ($positive ? '#2e7d32' : '#c05830')};
  font-size: 0.8rem;
  font-weight: 600;
  margin-top: 8px;
  text-align: right;
`;

/* ─── Monthly expenses chart ─── */

export const ChartCard = styled.div`
  background: var(--surface);
  border: 1.5px solid var(--border-soft);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 16px 12px;

  .recharts-responsive-container,
  .recharts-wrapper,
  .recharts-surface {
    outline: none;
  }
`;

export const ChartHeader = styled.div`
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
`;

export const ChartTitle = styled.h3`
  color: var(--text);
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0;
`;

export const ChartSubtitle = styled.span`
  color: var(--text-faint);
  font-size: 0.78rem;
`;

export const ChartAvg = styled.span`
  color: var(--primary);
  font-size: 0.82rem;
  font-weight: 600;
`;

export const ChartTooltip = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
`;

export const ChartTooltipLabel = styled.span`
  color: var(--text-muted);
  font-size: 0.75rem;
`;

export const ChartTooltipValue = styled.strong`
  color: var(--primary);
  font-size: 0.9rem;
`;

export const ChartTooltipMeta = styled.span`
  color: var(--text-faint);
  font-size: 0.72rem;
`;
