import styled from 'styled-components';

// Compartilhados com o resto da feature
export { CancelButton, ManualActions, ManualInput, ManualLabel, ManualRow } from '../../styles';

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
