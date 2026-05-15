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
  gap: 10px;
`;

export const MonthLabel = styled.h2`
  color: #666;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  margin: 0;
  text-transform: uppercase;
`;

/* ─── Receipt rows ─── */

export const ReceiptCard = styled.div`
  background: #fff;
  border: 1.5px solid #DDD5EA;
  border-radius: 14px;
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
    text-overflow: ellipsis;
    white-space: nowrap;

    ${up('600px')} {
      max-width: 260px;
      white-space: nowrap;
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
