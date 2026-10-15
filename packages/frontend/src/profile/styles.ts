import styled from 'styled-components';
import * as ui from '../component/ui';

export const Container = ui.PageContainerCompact;

export const Title = ui.PageTitle;

export const Section = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
`;

export const SectionTitle = ui.SectionTitle;

export const FieldGrid = styled.div`
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;

  span {
    color: #5a5750;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  input, select {
    background: var(--surface-warm);
    border: 1px solid var(--border-strong);
    border-radius: 12px;
    color: var(--text);
    font-family: inherit;
    font-size: 0.9rem;
    padding: 10px 14px;

    &:focus {
      border-color: var(--primary);
      outline: none;
    }
  }
`;

export const ResetButton = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 0.85rem;
  padding: 2px 4px;

  &:hover {
    color: var(--primary);
  }
`;

export const SaveBar = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
`;

export const SaveButton = styled.button`
  background: var(--primary);
  border: none;
  border-radius: 24px;
  color: var(--surface);
  cursor: pointer;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 12px 28px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:hover:not(:disabled) {
    background: var(--primary-dark);
  }
`;

export const SavedNote = styled.span`
  color: var(--success);
  font-size: 0.85rem;
  font-weight: 600;
`;

export const HelpText = styled.p`
  color: var(--text-muted);
  font-size: 0.82rem;
  line-height: 1.5;
  margin: 0;
`;

export const ErrorText = ui.ErrorText;
