import styled from 'styled-components';
import * as ui from '../../../ui';

// Compartilhados com o resto da feature
export { CalorieBadge } from '../../styles';

export const NutritionCard = styled.div<{ $highlight?: boolean }>`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  margin: 6px 0 12px;
  overflow: hidden;
`;

export const NutritionCardBody = ui.NutritionCardBody;

export const NutritionCardHeader = styled.div`
  align-items: center;
  background: #f8f9fa;
  display: flex;
  gap: 10px;
  justify-content: space-between;
  padding: 10px 14px;
`;

export const NutritionCardTitle = styled.span`
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 600;
`;
