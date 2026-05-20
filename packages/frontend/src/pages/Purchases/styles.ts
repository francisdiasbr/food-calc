import styled from 'styled-components';
import { up } from '../../styles/breakpoints';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 900px;
`;

/* ─── Add form ─── */

export const AddForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 10px;

  ${up('600px')} {
    flex-direction: row;
    align-items: center;
  }
`;

export const UrlInput = styled.input`
  background: #fff;
  border: 1.5px solid #DDD5EA;
  border-radius: 10px;
  color: #1a1a1a;
  flex: 1;
  font-size: 0.88rem;
  outline: none;
  padding: 10px 14px;
  transition: border-color 0.2s;

  &:focus {
    border-color: #C05470;
  }

  &::placeholder {
    color: #aaa;
  }
`;

export const FetchButton = styled.button`
  background: #C05470;
  border: none;
  border-radius: 10px;
  color: #fff;
  cursor: pointer;
  font-size: 0.88rem;
  font-weight: 600;
  padding: 10px 20px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: #A84560;
  }

  &:disabled {
    background: #E0C4CD;
    cursor: not-allowed;
  }
`;

/* ─── Error / empty ─── */

export const ErrorMsg = styled.p`
  background: #fff0f3;
  border: 1px solid #EFBDCA;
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

/* ─── Preview card ─── */

export const PreviewCard = styled.div`
  background: #FBF0F3;
  border: 1.5px solid #EFBDCA;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
`;

export const PreviewHeader = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: space-between;
`;

export const PreviewTitle = styled.h3`
  color: #1e293b;
  font-size: 1rem;
  font-weight: 700;
  margin: 0;
`;

export const PreviewMeta = styled.p`
  color: #64748b;
  font-size: 0.82rem;
  margin: 0;
`;

export const PreviewTotal = styled.span`
  color: #C05470;
  font-size: 1.1rem;
  font-weight: 700;
  white-space: nowrap;
`;

export const PreviewActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`;

export const CancelButton = styled.button`
  background: none;
  border: 1.5px solid #DDD5EA;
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
  background: #C05470;
  border: none;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 8px 18px;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #A84560;
  }

  &:disabled {
    background: #E0C4CD;
    cursor: not-allowed;
  }
`;

/* ─── Month groups ─── */

export const MonthGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const MonthLabel = styled.h2`
  color: #666;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  margin: 0;
  text-transform: uppercase;
`;

/* ─── Week groups ─── */

export const WeekGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const WeekLabel = styled.div`
  color: #b4a8cc;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.07em;
  margin-left: 46px;
  text-transform: uppercase;
`;

export const ReceiptRow = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 8px;
`;

export const DateChip = styled.div`
  color: #94a3b8;
  flex-shrink: 0;
  font-size: 0.72rem;
  font-weight: 500;
  min-width: 38px;
  padding-top: 15px;
  text-align: right;
`;

export const WeekTotalRow = styled.div`
  align-items: center;
  color: #94a3b8;
  display: flex;
  font-size: 0.78rem;
  gap: 10px;
  justify-content: flex-end;
  padding: 2px 0;
`;

export const WeekTotalAmount = styled.span`
  color: #C05470;
  font-size: 0.88rem;
  font-weight: 700;
`;

/* ─── Receipt rows ─── */

export const ReceiptCard = styled.div`
  background: #fff;
  border: 1.5px solid #DDD5EA;
  border-radius: 14px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  transition: border-color 0.2s;

  &:hover {
    border-color: #C05470;
  }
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
  background: #FBF0F3;
  border-radius: 10px;
  color: #C05470;
  display: flex;
  flex-shrink: 0;
  font-size: 1.2rem;
  height: 38px;
  justify-content: center;
  width: 38px;
`;

export const ReceiptInfo = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const ReceiptStore = styled.span`
  color: #1e293b;
  font-size: 0.9rem;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ReceiptMeta = styled.span`
  color: #64748b;
  font-size: 0.78rem;
`;

export const ReceiptRight = styled.div`
  align-items: flex-end;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 4px;
`;

export const ReceiptTotal = styled.span`
  color: #C05470;
  font-size: 0.95rem;
  font-weight: 700;
`;

export const ReceiptChevron = styled.span<{ $open: boolean }>`
  color: #aaa;
  display: inline-block;
  font-size: 0.75rem;
  transform: ${({ $open }) => ($open ? 'rotate(180deg)' : 'rotate(0deg)')};
  transition: transform 0.2s;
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
    color: #94a3b8;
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

export const ProductRow = styled.tr`
  &:hover {
    background: #FAF7FD;
  }

  td {
    color: #334155;
    padding: 7px 16px;
  }

  td:first-child {
    color: #1e293b;
    font-weight: 500;
    max-width: 180px;
    overflow: hidden;

    ${up('600px')} {
      max-width: 260px;
    }
  }

  td:nth-child(2) {
    color: #64748b;
    white-space: nowrap;
  }

  td:last-child {
    color: #C05470;
    font-weight: 600;
    white-space: nowrap;
  }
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

export const ProductQtySub = styled.span`
  color: #94a3b8;
  display: block;
  font-size: 0.72rem;
  font-weight: 400;
  margin-top: 1px;

  ${up('600px')} {
    display: none;
  }
`;


export const Totals = styled.div`
  border-top: 1px solid #EEE8F5;
  color: #475569;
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
    color: #C05470;
    font-size: 0.9rem;
    font-weight: 700;
    margin-top: 4px;
  }
`;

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
  border: 1.5px solid #DDD5EA;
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

export const CompareSection = styled.div`
  border-top: 1.5px solid #EEE8F5;
  padding: 0 0 8px;
`;

export const CompareHeader = styled.div`
  align-items: center;
  color: #64748b;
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

export const CompareTable = styled.table`
  border-collapse: collapse;
  font-size: 0.8rem;
  width: 100%;

  th {
    color: #94a3b8;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    padding: 4px 16px;
    text-align: left;
    text-transform: uppercase;
  }

  th:nth-child(2),
  th:nth-child(4),
  th:nth-child(5) {
    text-align: right;
  }

  th:nth-child(3),
  th:nth-child(4) {
    display: none;
  }

  ${up('640px')} {
    th:nth-child(3) {
      display: table-cell;
    }
  }

  ${up('860px')} {
    th:nth-child(4) {
      display: table-cell;
    }
  }
`;

export const CompareRow = styled.tr<{ $diff: number | null }>`
  background: ${({ $diff }) =>
    $diff == null ? 'transparent'
    : $diff > 0.01 ? '#FFF8F0'
    : $diff < -0.01 ? '#F0FFF4'
    : 'transparent'};

  td {
    color: #334155;
    padding: 6px 16px;
    vertical-align: middle;
  }

  td:first-child {
    color: #1e293b;
    font-weight: 500;
    word-break: break-word;
  }

  td:nth-child(2) {
    text-align: right;
    white-space: nowrap;
  }

  td:nth-child(3) {
    color: #7c5cbf;
    display: none;
    word-break: break-word;

    ${up('640px')} {
      display: table-cell;
    }

    a {
      color: #7c5cbf;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  td:nth-child(4) {
    display: none;
    text-align: right;
    white-space: nowrap;

    ${up('860px')} {
      display: table-cell;
    }
  }

  td:nth-child(5) {
    text-align: right;
    white-space: nowrap;
  }
`;

export const PPUCell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: right;
`;

export const PPURow = styled.div`
  align-items: baseline;
  display: flex;
  gap: 4px;
  justify-content: flex-end;

  span {
    color: #334155;
    font-size: 0.78rem;
    font-weight: 500;
  }
`;

export const PPULabel = styled.span`
  color: #94a3b8;
  font-size: 0.68rem;
  font-weight: 400;
  text-transform: uppercase;
`;

export const CompareDiff = styled.span<{ $sign: 'worse' | 'better' | 'neutral' }>`
  border-radius: 5px;
  color: ${({ $sign }) =>
    $sign === 'worse' ? '#c05830'
    : $sign === 'better' ? '#2e7d32'
    : '#94a3b8'};
  font-size: 0.78rem;
  font-weight: 700;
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
  color: #1e293b;
  font-size: 0.85rem;
  font-weight: 600;
  word-break: break-word;
`;

export const CompareCardPrice = styled.span`
  color: #C05470;
  flex-shrink: 0;
  font-size: 0.82rem;
  font-weight: 700;
  text-align: right;

  span {
    color: #94a3b8;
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
  color: #C05470;
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
`;

export const OptionPPU = styled.span`
  color: #94a3b8;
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
