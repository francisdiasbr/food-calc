import styled from 'styled-components';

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

export const CompareCardProduct = styled.span`
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 600;
  word-break: break-word;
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

export const CompareDiffRow = styled.div<{ $positive?: boolean }>`
  color: ${({ $positive }) => ($positive ? '#2e7d32' : '#c05830')};
  font-size: 0.8rem;
  font-weight: 600;
  margin-top: 8px;
  text-align: right;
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

export const CompareSection = styled.div`
  border-top: 1.5px solid #EEE8F5;
  padding: 0 0 8px;
`;

export const CompareSummary = styled.div<{ $positive?: boolean }>`
  border-top: 1px solid #EEE8F5;
  color: ${({ $positive }) => ($positive ? '#2e7d32' : '#c05830')};
  font-size: 0.8rem;
  margin-top: 2px;
  padding: 8px 16px 4px;
`;

export const OptionEmpty = styled.div`
  color: #bbb;
  font-size: 0.82rem;
  padding: 4px 0;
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

export const OptionPPU = styled.span`
  color: var(--text-faint);
  font-size: 0.72rem;
  white-space: nowrap;
`;

export const OptionPrice = styled.span`
  color: var(--primary);
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
`;

export const OptionPriceGroup = styled.div`
  align-items: flex-end;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 1px;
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

export const OptionsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
