import styled from 'styled-components';
import { up } from '../../../app/styles/breakpoints';

// Compartilhados com o resto da feature
export { CancelButton, SaveButton } from '../../styles';

/* ─── Add form ─── */

export const AddForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 10px;

  ${up('600px')} {
    flex-direction: row;
    align-items: center;
  }
`;

export const FetchButton = styled.button`
  background: var(--primary);
  border: none;
  border-radius: 10px;
  color: var(--surface);
  cursor: pointer;
  font-size: 0.88rem;
  font-weight: 600;
  padding: 10px 20px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: var(--primary-dark);
  }

  &:disabled {
    background: #E0C4CD;
    cursor: not-allowed;
  }
`;

export const PreviewActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`;

/* ─── Preview card ─── */

export const PreviewCard = styled.div`
  background: var(--primary-soft);
  border: 1.5px solid var(--primary-border);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
`;

export const PreviewHeader = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: space-between;
`;

export const PreviewMeta = styled.p`
  color: var(--text-muted);
  font-size: 0.82rem;
  margin: 0;
`;

export const PreviewTitle = styled.h3`
  color: var(--text);
  font-size: 1rem;
  font-weight: 700;
  margin: 0;
`;

export const PreviewTotal = styled.span`
  color: var(--primary);
  font-size: 1.1rem;
  font-weight: 700;
  white-space: nowrap;
`;

export const UrlInput = styled.input`
  background: var(--surface);
  border: 1.5px solid var(--border-soft);
  border-radius: 10px;
  color: #1a1a1a;
  flex: 1;
  font-size: 0.88rem;
  outline: none;
  padding: 10px 14px;
  transition: border-color 0.2s;

  &:focus {
    border-color: var(--primary);
  }

  &::placeholder {
    color: #aaa;
  }
`;
