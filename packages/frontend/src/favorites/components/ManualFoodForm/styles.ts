import styled from 'styled-components';
import { bp, up } from '../../../app/styles/breakpoints';

export const FormCard = styled.div`
  background: #F7F3ED;
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  padding: 20px;
`;

export const FormTitle = styled.h3`
  color: var(--text);
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 16px;
`;

export const MainFields = styled.div`
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr;
  margin-bottom: 20px;

  ${up(bp.md)} {
    grid-template-columns: 1fr 1fr;
  }
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  label {
    color: var(--text-muted);
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  textarea {
    background: var(--surface-warm);
    border: 1px solid var(--border-strong);
    border-radius: 10px;
    font-family: inherit;
    font-size: 0.9rem;
    padding: 8px 10px;
    resize: vertical;

    &:focus {
      border-color: var(--primary);
      outline: none;
    }
  }

  input, select {
    background: var(--surface-warm);
    border: 1px solid var(--border-strong);
    border-radius: 10px;
    font-family: inherit;
    font-size: 0.9rem;
    padding: 8px 10px;

    &:focus {
      border-color: var(--primary);
      outline: none;
    }
  }

  select {
    cursor: pointer;
  }
`;

export const Section = styled.div`
  margin-bottom: 16px;
`;

export const SectionHeader = styled.button`
  align-items: center;
  background: none;
  border: none;
  color: var(--text-soft);
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  font-weight: 600;
  gap: 6px;
  letter-spacing: 0.5px;
  padding: 8px 0;
  width: 100%;

  &:hover {
    color: var(--text);
  }
`;

export const SectionChevron = styled.span<{ $expanded: boolean }>`
  color: var(--primary);
  display: inline-block;
  font-size: 0.65rem;
  transition: transform 0.2s ease;
  transform: rotate(${props => props.$expanded ? '180deg' : '0deg'});
`;

export const SectionContent = styled.div<{ $expanded: boolean }>`
  display: ${props => props.$expanded ? 'grid' : 'none'};
  gap: 8px 16px;
  grid-template-columns: 1fr;
  padding: 8px 0;

  ${up(bp.md)} {
    grid-template-columns: 1fr 1fr;
  }

  ${up(bp.md)} {
    grid-template-columns: 1fr 1fr 1fr;
  }
`;

export const NutrientField = styled.div`
  align-items: center;
  display: flex;
  gap: 6px;

  label {
    color: var(--text-muted);
    flex: 1;
    font-size: 0.75rem;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  input {
    background: var(--surface-warm);
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    font-family: inherit;
    font-size: 0.8rem;
    padding: 4px 6px;
    text-align: right;
    width: 70px;

    &:focus {
      border-color: var(--primary);
      outline: none;
    }
  }

  span {
    color: #999;
    font-size: 0.7rem;
    min-width: 28px;
  }
`;

export const Actions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 16px;
`;

export const SaveButton = styled.button`
  background: var(--primary);
  border: none;
  border-radius: 24px;
  color: white;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  padding: 10px 24px;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: var(--primary-dark);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const CancelButton = styled.button`
  background: transparent;
  border: 1px solid var(--border-strong);
  border-radius: 24px;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  padding: 10px 20px;
  transition: background 0.2s;

  &:hover {
    background: var(--surface-alt);
  }
`;

export const Toast = styled.div<{ $visible?: boolean }>`
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 14px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  color: #166534;
  font-size: 0.9rem;
  font-weight: 500;
  left: 50%;
  opacity: ${props => props.$visible ? 1 : 0};
  padding: 13px 22px;
  pointer-events: none;
  position: fixed;
  top: 32px;
  transform: ${props => props.$visible
    ? 'translateX(-50%) translateY(0)'
    : 'translateX(-50%) translateY(-10px)'};
  transition: opacity 0.25s ease, transform 0.25s ease;
  white-space: nowrap;
  z-index: 9999;
`;

export const ErrorText = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  color: #991b1b;
  font-size: 0.85rem;
  margin-top: 12px;
  padding: 10px 12px;
`;
