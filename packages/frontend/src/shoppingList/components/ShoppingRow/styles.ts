import styled from 'styled-components';

export const CategoryTag = styled.span`
  background: #F1ECF9;
  border-radius: 6px;
  color: #7c5cbf;
  flex-shrink: 0;
  font-size: 0.7rem;
  font-weight: 500;
  padding: 2px 7px;
`;

export const Checkbox = styled.input`
  accent-color: var(--primary);
  cursor: pointer;
  flex-shrink: 0;
  height: 17px;
  width: 17px;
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
