import styled from 'styled-components';

// Compartilhados com o resto da feature
export { Field, FieldGrid, HelpText, ResetButton, SectionTitle } from '../../styles';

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

export const FieldHint = styled.small`
  align-items: center;
  color: var(--text-muted);
  display: flex;
  font-size: 0.78rem;
  gap: 4px;
`;
