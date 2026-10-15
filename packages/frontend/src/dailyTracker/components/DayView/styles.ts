import styled from 'styled-components';
import * as ui from '../../../component/ui';
import { DateNav } from '../DateNavigation/styles';

// Compartilhados com o resto da feature
export { EmptyText, EntryQtyError, TypeBadge } from '../../styles';

export const ChevronIcon = styled.span<{ $expanded?: boolean }>`
  color: var(--text-faint);
  display: inline-block;
  flex-shrink: 0;
  font-size: 0.6rem;
  transition: transform 0.25s ease;
  transform: rotate(${props => props.$expanded ? '180deg' : '0deg'});
`;

/* --- Day Summary --- */

export const DaySummary = styled.div`
  align-items: center;
  background: var(--primary);
  border-radius: 20px;
  color: white;
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
`;

export const DaySummaryCalories = styled.span`
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 4px 14px;
`;

export const DaySummaryTitle = styled.span`
  font-size: 1rem;
  font-weight: 600;
`;

export const EntryCalories = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.7rem;
  font-weight: 600;
  flex-shrink: 0;
  padding: 2px 8px;
  white-space: nowrap;
`;

/* --- Entry Card --- */

export const EntryCard = styled.div`
  background: #f1f5f9;
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
`;

export const EntryHeader = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 10px;
  padding: 10px 14px;
  transition: background 0.2s;

  &:hover {
    background: #E5DFDA;
  }
`;

export const EntryName = styled.span`
  color: var(--text);
  flex: 1;
  font-size: 0.9rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const EntryQty = styled.span`
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.8rem;
  flex-shrink: 0;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const EntryQtyForm = styled.form`
  flex-shrink: 0;
`;

export const ExpandedContent = styled.div<{ $expanded?: boolean }>`
  border-top: ${props => props.$expanded ? '1px solid var(--border)' : 'none'};
  max-height: ${props => props.$expanded ? '1500px' : '0'};
  opacity: ${props => props.$expanded ? 1 : 0};
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.2s ease;
`;

export const NutritionCardBody = ui.NutritionCardBody;

export const PeriodCalories = ui.CalorieBadge;

export const PeriodEmpty = styled.div`
  color: var(--text-faint);
  font-size: 0.85rem;
  padding: 4px 0;
`;

export const PeriodHeader = DateNav;

/* --- Period Section --- */

export const PeriodSection = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
`;

export const PeriodTitle = ui.PanelTitle;

export const RemoveButton = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  flex-shrink: 0;
  font-size: 0.85rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--danger);
  }
`;
