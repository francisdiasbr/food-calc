import styled from 'styled-components';

// Compartilhados com o resto da feature
export { CancelButton, ManualActions, ManualInput, ManualLabel, ManualRow, SaveButton } from '../../styles';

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

export const ManualForm = styled.div`
  background: var(--primary-soft);
  border: 1.5px solid var(--primary-border);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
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

export const ManualItemRow = styled.div`
  align-items: center;
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr 90px 24px;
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

export const ManualTotal = styled.div`
  border-top: 1px solid var(--primary-border);
  color: var(--primary);
  font-size: 0.95rem;
  font-weight: 700;
  padding-top: 10px;
  text-align: right;
`;
