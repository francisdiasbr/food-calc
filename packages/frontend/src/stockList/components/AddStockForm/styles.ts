import styled from 'styled-components';
import { AddInput } from '../../styles';

export const AddButton = styled.button`
  background: var(--primary);
  border: none;
  border-radius: 10px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 9px 20px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: var(--primary-dark);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const AddForm = styled.form`
  align-items: flex-end;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px;
`;

export const DateField = styled.label`
  display: flex;
  flex-direction: column;
  font-size: 0.72rem;
  font-weight: 600;
  color: #5a5750;
  gap: 4px;
  letter-spacing: 0.4px;
  text-transform: uppercase;
`;

export const DateInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  color: #5a5750;
  font-family: inherit;
  font-size: 0.82rem;
  padding: 9px 10px;
  transition: border-color 0.2s;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }
`;

export const NameInput = styled(AddInput)`
  flex: 2;
  min-width: 160px;
`;

export const QtyInput = styled(AddInput)`
  flex: 1;
  min-width: 100px;
`;
