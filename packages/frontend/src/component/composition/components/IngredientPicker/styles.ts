import styled from 'styled-components';

// Compartilhados com o resto da feature
export { ErrorText, FormGroup, IngredientCalorieBadge } from '../../styles';

export const AutocompleteWrapper = styled.div`
  position: relative;
  width: 100%;

  input {
    box-sizing: border-box;
    width: 100%;
  }
`;

export const Dropdown = styled.ul`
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
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 50;
`;

export const DropdownEmpty = styled.li`
  color: var(--text-faint);
  font-size: 0.85rem;
  padding: 8px 14px;
`;

export const DropdownItem = styled.li`
  align-items: center;
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  gap: 10px;
  justify-content: space-between;
  padding: 8px 14px;
  transition: background 0.15s;

  &:hover {
    background: #d6f5e8;
  }
`;

export const DropdownItemMeta = styled.span`
  color: var(--text-muted);
  display: flex;
  flex-shrink: 0;
  font-size: 0.8rem;
  gap: 8px;
`;

export const RemoveButton = styled.button`
  background: none;
  border: 1px solid #fecaca;
  border-radius: 10px;
  color: var(--danger);
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 6px 10px;
  transition: background 0.2s;

  &:hover {
    background: #fef2f2;
  }
`;

export const SelectedItem = styled.div`
  align-items: center;
  background: #EDE8DF;
  border: 1px solid var(--border);
  border-radius: 12px;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 8px 12px;
`;

export const SelectedItemInfo = styled.div`
  align-items: center;
  display: flex;
  flex: 1;
  gap: 10px;
  min-width: 0;
`;

export const SelectedItemName = styled.span`
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 500;
`;

export const SelectedItemQty = styled.span`
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.8rem;
  font-style: italic;

  &:hover {
    color: var(--primary);
    text-decoration: underline;
  }
`;
