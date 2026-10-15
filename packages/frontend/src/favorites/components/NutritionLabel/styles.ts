import styled from 'styled-components';
import { NUTRI_GRADE_FULL, NUTRI_GRADE_LIGHT } from '../../styles';

// Compartilhados com o resto da feature
export { CalorieAmount, CalorieLabel, CalorieRow, DvHeader, Footer, Label, LabelTitle, MediumDivider, NutrientLabelTitleRow, NutriScoreBadge, ServingInfo, ThickDivider, ThinDivider } from '../../styles';

export const NutrientEditPencil = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  flex-shrink: 0;
  font-size: 0.85rem;
  line-height: 1;
  padding: 2px 0 0 8px;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const NutrientPropagateBtn = styled.button<{ $loading?: boolean }>`
  background: none;
  border: none;
  color: ${props => props.$loading ? '#C05470' : '#94a3b8'};
  cursor: ${props => props.$loading ? 'default' : 'pointer'};
  flex-shrink: 0;
  font-size: 0.9rem;
  line-height: 1;
  padding: 2px 0 0 6px;
  transition: color 0.2s;

  &:hover:not(:disabled) {
    color: var(--primary);
  }
`;

export const NutriScoreScale = styled.span`
  align-items: flex-end;
  display: inline-flex;
  gap: 2px;
`;

export const NutriScoreValue = styled.span`
  color: var(--text-muted);
  font-size: 0.65rem;
  font-weight: 600;
  margin-left: 4px;
  white-space: nowrap;
`;

export const NutriSegment = styled.span<{ $active: boolean; $grade: string }>`
  align-items: center;
  background: ${p => p.$active
    ? (NUTRI_GRADE_FULL[p.$grade] ?? '#999')
    : (NUTRI_GRADE_LIGHT[p.$grade] ?? '#ddd')};
  border-radius: ${p => p.$active ? '5px' : '3px'};
  color: ${p => p.$active ? '#fff' : 'rgba(0,0,0,0.35)'};
  display: inline-flex;
  font-size: ${p => p.$active ? '0.78rem' : '0.6rem'};
  font-weight: 900;
  height: ${p => p.$active ? '24px' : '17px'};
  justify-content: center;
  letter-spacing: 0;
  width: ${p => p.$active ? '20px' : '14px'};
`;

export const Composition = styled.p`
  color: var(--text-soft);
  font-size: 0.78rem;
  line-height: 1.5;
  margin: 0 0 10px;
`;
