import styled from 'styled-components';
import * as ui from '../ui';

// Estilos da tela de composição (lista de cartões + modal com ingredientes),
// usada por Refeições e Receitas.

export const Container = ui.PageContainer;
export const EmptyText = ui.EmptyText;
export const ErrorText = ui.ErrorText;
export const CalorieBadge = ui.CalorieBadge;

export const NewButton = styled.button`
  align-self: flex-start;
  background: var(--primary);
  border: none;
  border-radius: 24px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 12px 24px;
  transition: background 0.2s;

  &:hover {
    background: var(--primary-dark);
  }
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    color: #5a5750;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  input, textarea {
    background: var(--surface);
    border: 1px solid var(--border-strong);
    border-radius: 12px;
    font-family: inherit;
    font-size: 0.9rem;
    padding: 10px 14px;
    transition: border-color 0.2s;

    &:focus {
      border-color: var(--primary);
      outline: none;
    }
  }

  textarea {
    min-height: 120px;
    resize: vertical;
  }
`;

export const SectionTitle = styled.h4`
  border-bottom: 1px solid var(--border);
  color: #5a5750;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1px;
  margin: 0;
  padding-bottom: 6px;
  text-transform: uppercase;
`;

export const IngredientCalorieBadge = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 2px 8px;
  white-space: nowrap;
`;
