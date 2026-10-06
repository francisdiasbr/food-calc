import styled from 'styled-components';
import * as ui from '../../components/ui';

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

export const FieldHint = styled.small`
  align-items: center;
  color: var(--text-muted);
  display: flex;
  font-size: 0.78rem;
  gap: 4px;
`;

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

export const Computed = styled.div`
  background: #F6F2FA;
  border-radius: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding: 14px 16px;
`;

export const ComputedItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const ComputedLabel = styled.span`
  color: var(--text-muted);
  font-size: 0.72rem;
  text-transform: uppercase;
`;

export const ComputedValue = styled.span`
  color: var(--text);
  font-size: 1.05rem;
  font-weight: 700;
`;

export const NutrientGrid = styled.div`
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
`;

export const NutrientRow = styled.div<{ $overridden?: boolean }>`
  align-items: center;
  background: ${props => props.$overridden ? '#FBF0F3' : 'transparent'};
  border: 1px solid ${props => props.$overridden ? '#EFBDCA' : '#F1ECF7'};
  border-radius: 12px;
  display: flex;
  gap: 8px;
  padding: 6px 10px;
`;

export const NutrientLabel = styled.span`
  color: var(--text);
  flex: 1;
  font-size: 0.82rem;
  min-width: 0;
`;

export const NutrientInput = styled.input`
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.82rem;
  padding: 4px 8px;
  text-align: right;
  width: 76px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }
`;

export const NutrientUnit = styled.span`
  color: var(--text-faint);
  font-size: 0.72rem;
  min-width: 32px;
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
