import styled from 'styled-components';

// Compartilhados com o resto da feature
export { HelpText, ResetButton, Section, SectionTitle } from '../../styles';

export const NutrientGrid = styled.div`
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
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

export const NutrientLabel = styled.span`
  color: var(--text);
  flex: 1;
  font-size: 0.82rem;
  min-width: 0;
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

export const NutrientUnit = styled.span`
  color: var(--text-faint);
  font-size: 0.72rem;
  min-width: 32px;
`;
