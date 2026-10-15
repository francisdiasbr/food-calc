import styled from 'styled-components';

// Compartilhados com o resto da feature
export { TypeBadge } from '../../styles';

/* --- Top Foods Chips --- */

/* --- Autocomplete Dropdown --- */

export const AutocompleteWrapper = styled.div`
  position: relative;
`;

export const Dropdown = styled.ul<{ $wide?: boolean }>`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  left: 0;
  list-style: none;
  margin: 4px 0 0;
  max-height: 280px;
  overflow-y: auto;
  padding: 4px 0;
  min-width: ${props => props.$wide ? '260px' : '0'};
  position: absolute;
  right: ${props => props.$wide ? 'auto' : '0'};
  top: 100%;
  z-index: 50;
`;

export const DropdownItem = styled.li<{ $highlighted?: boolean }>`
  align-items: center;
  background: ${props => props.$highlighted ? '#EDE7F5' : 'transparent'};
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  gap: 10px;
  justify-content: space-between;
  padding: 8px 14px;
  transition: background 0.15s;

  &:hover {
    background: var(--surface-alt);
  }
`;

export const DropdownItemLeft = styled.div`
  display: flex;
  flex: 1;
  gap: 8px;
  min-width: 0;
`;

export const DropdownItemName = styled.span`
  color: var(--text);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const DropdownItemQty = styled.span`
  color: var(--text-muted);
  flex-shrink: 0;
  font-size: 0.8rem;
`;

export const PeriodInput = styled.input`
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  font-family: inherit;
  font-size: 0.9rem;
  padding: 10px 14px;
  transition: border-color 0.2s;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(192, 84, 112, 0.1);
  }
`;
