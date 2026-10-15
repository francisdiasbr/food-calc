import styled from 'styled-components';

export const Chevron = styled.span<{ $collapsed: boolean }>`
  display: inline-block;
  font-size: 0.8rem;
  line-height: 1;
  transform: rotate(${p => p.$collapsed ? '0deg' : '90deg'});
  transition: transform 0.18s ease;
`;

export const Count = styled.span`
  color: var(--text-faint);
  font-size: 0.78rem;
`;

export const StockGroup = styled.div<{ $dragOver?: boolean }>`
  border: 1.5px dashed ${({ $dragOver }) => ($dragOver ? '#22c55e' : 'transparent')};
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: ${({ $dragOver }) => ($dragOver ? '6px' : '0')};
  transition: border-color 0.15s, padding 0.12s;
`;

export const StockGroupLabel = styled.h3<{ $dragOver?: boolean }>`
  align-items: center;
  border-left: 2px solid ${({ $dragOver }) => ($dragOver ? '#16a34a' : '#22c55e')};
  border-radius: ${({ $dragOver }) => ($dragOver ? '0 6px 6px 0' : '0')};
  background: ${({ $dragOver }) => ($dragOver ? '#f0fdf4' : 'transparent')};
  color: ${({ $dragOver }) => ($dragOver ? '#15803d' : '#16a34a')};
  cursor: pointer;
  display: flex;
  font-size: 0.65rem;
  font-weight: 700;
  gap: 4px;
  letter-spacing: 0.09em;
  margin: 0 0 4px;
  padding: ${({ $dragOver }) => ($dragOver ? '4px 8px' : '0 0 0 8px')};
  text-transform: uppercase;
  transition: background 0.15s, color 0.15s, padding 0.1s;
  user-select: none;

  &:hover {
    color: #15803d;
  }
`;
