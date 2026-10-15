import styled from 'styled-components';
import { bp, up } from '../app/styles/breakpoints';

export const Container = styled.div`
  margin: 0 auto;
  max-width: 600px;
  padding: 24px 16px;
`;

export const AddForm = styled.form`
  align-items: center;
  background: #F7F3ED;
  border: 1px solid var(--border);
  border-radius: 16px;
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  padding: 12px;

  ${up(bp.md)} {
    gap: 12px;
    padding: 14px 16px;
  }
`;

export const AddInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  flex: 1;
  font-family: inherit;
  font-size: 0.95rem;
  min-width: 0;
  padding: 9px 12px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::placeholder {
    color: #aaa;
  }
`;

export const CategoryWrap = styled.div`
  flex-shrink: 0;
  width: 130px;

  ${up(bp.md)} {
    width: 150px;
  }
`;

export const QtyAddInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  flex-shrink: 0;
  font-family: inherit;
  font-size: 0.9rem;
  padding: 9px 10px;
  text-align: center;
  width: 72px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::placeholder {
    color: #bbb;
  }
`;

export const AddButton = styled.button`
  align-items: center;
  background: var(--primary);
  border: none;
  border-radius: 10px;
  color: white;
  cursor: pointer;
  flex-shrink: 0;
  font-size: 1.4rem;
  font-weight: 400;
  height: 38px;
  justify-content: center;
  line-height: 1;
  transition: background 0.2s;
  width: 38px;

  &:hover:not(:disabled) {
    background: var(--primary-dark);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

export const EmptyMsg = styled.p`
  color: var(--text-faint);
  font-size: 0.9rem;
  padding: 32px 0;
  text-align: center;
`;

export const CategoryGroup = styled.div`
  margin-bottom: 20px;
`;

export const CategoryLabel = styled.div`
  color: var(--primary);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.8px;
  margin-bottom: 6px;
  text-transform: uppercase;
`;

export const ItemRow = styled.div<{ $checked?: boolean }>`
  align-items: center;
  background: ${props => props.$checked ? 'transparent' : '#FDFAF8'};
  border: 1px solid ${props => props.$checked ? '#E5E7EB' : '#E0D8EC'};
  border-radius: 10px;
  display: flex;
  gap: 10px;
  margin-bottom: 6px;
  opacity: ${props => props.$checked ? 0.6 : 1};
  padding: 10px 12px;
  transition: opacity 0.15s;
`;

export const Checkbox = styled.input`
  accent-color: var(--primary);
  cursor: pointer;
  flex-shrink: 0;
  height: 17px;
  width: 17px;
`;

export const QtyBadge = styled.span<{ $checked?: boolean; $empty?: boolean }>`
  background: ${props => props.$empty ? 'transparent' : '#F1ECF9'};
  border: 1px solid ${props => props.$empty ? '#E0D8EC' : '#D4C8E0'};
  border-radius: 6px;
  color: ${props => props.$checked ? '#94a3b8' : props.$empty ? '#ccc' : '#7c5cbf'};
  cursor: ${props => props.$checked ? 'default' : 'pointer'};
  flex-shrink: 0;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 2px 8px;
  transition: border-color 0.15s;
  white-space: nowrap;

  &:hover {
    border-color: ${props => props.$checked ? 'transparent' : '#C05470'};
  }
`;

export const QtyInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--primary);
  border-radius: 6px;
  flex-shrink: 0;
  font-family: inherit;
  font-size: 0.75rem;
  outline: none;
  padding: 2px 7px;
  text-align: center;
  width: 70px;
`;

export const ItemName = styled.span<{ $checked?: boolean }>`
  color: ${props => props.$checked ? '#94a3b8' : '#1e293b'};
  flex: 1;
  font-size: 0.9rem;
  min-width: 0;
  overflow: hidden;
  text-decoration: ${props => props.$checked ? 'line-through' : 'none'};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const CategoryTag = styled.span`
  background: #F1ECF9;
  border-radius: 6px;
  color: #7c5cbf;
  flex-shrink: 0;
  font-size: 0.7rem;
  font-weight: 500;
  padding: 2px 7px;
`;

export const DeleteBtn = styled.button`
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  flex-shrink: 0;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0;
  transition: color 0.15s;

  &:hover {
    color: var(--primary);
  }
`;

export const CheckedSection = styled.div`
  border-top: 1px solid #E5E7EB;
  margin-top: 24px;
  padding-top: 16px;
`;

export const CheckedHeader = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;

  span {
    color: var(--text-faint);
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
`;

export const ClearBtn = styled.button`
  background: none;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 0.75rem;
  padding: 4px 10px;
  transition: all 0.15s;

  &:hover {
    border-color: var(--primary);
    color: var(--primary);
  }
`;
