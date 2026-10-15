import styled from 'styled-components';

// Compartilhados com o resto da feature
export { IngredientCalorieBadge, SectionTitle } from '../../styles';

export const IngredientItem = styled.li`
  color: var(--text);
  font-size: 0.9rem;

  span {
    color: var(--text-muted);
    font-style: italic;
  }
`;

export const IngredientList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  margin-top: 8px;
  padding: 0;
`;
