import styled from 'styled-components';

// Compartilhados com o resto da feature
export { EmptyText, EntryQtyError } from '../../styles';

export const GridAddButton = styled.button`
  background: none;
  border: 1px dashed var(--border-strong);
  border-radius: 8px;
  color: var(--text-faint);
  cursor: pointer;
  font-family: inherit;
  font-size: 0.75rem;
  padding: 3px 0;
  transition: all 0.15s;

  &:hover {
    background: var(--primary-soft);
    border-color: var(--primary);
    color: var(--primary);
  }
`;

export const GridCell = styled.div<{ $active?: boolean; $dropTarget?: boolean }>`
  background: ${props => props.$dropTarget ? '#FBF0F3' : 'transparent'};
  border-left: 1px solid #F1EAF6;
  border-top: 1px solid #F1EAF6;
  box-shadow: ${props => props.$dropTarget ? 'inset 0 0 0 2px var(--primary)' : 'none'};
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 62px;
  padding: 6px;
  position: relative;
  transition: background 0.12s;
  z-index: ${props => props.$active ? '60' : 'auto'};
`;

export const GridCorner = styled.div``;

export const GridDayCalories = styled.span`
  color: #065f46;
  font-size: 0.65rem;
  font-weight: 600;
  min-height: 14px;
`;

export const GridDayHeader = styled.button<{ $active?: boolean; $today?: boolean }>`
  align-items: center;
  background: ${props => props.$active ? '#FBF0F3' : 'transparent'};
  border: none;
  border-bottom: 2px solid ${props => props.$active || props.$today ? '#C05470' : 'transparent'};
  border-radius: 10px 10px 0 0;
  color: var(--text);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-family: inherit;
  gap: 1px;
  padding: 8px 4px;
  transition: background 0.15s;

  &:hover {
    background: var(--primary-soft);
  }
`;

export const GridDayName = styled.span`
  color: var(--text-muted);
  font-size: 0.6rem;
  letter-spacing: 0.3px;
  text-transform: uppercase;
`;

export const GridDayNum = styled.span`
  font-size: 0.95rem;
  font-weight: 700;
`;

export const GridEntry = styled.div<{ $selected?: boolean }>`
  background: ${props => props.$selected ? '#FBF0F3' : '#f1f5f9'};
  border: 1px solid ${props => props.$selected ? '#C05470' : 'transparent'};
  border-radius: 8px;
  cursor: grab;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 3px 5px;
  user-select: none;

  &:active {
    cursor: grabbing;
  }

  &:hover {
    background: ${props => props.$selected ? '#F6E3E8' : '#E5DFDA'};
  }
`;

export const GridEntryCalories = styled.span`
  color: var(--text-muted);
  flex-shrink: 0;
  font-size: 0.65rem;
  font-weight: 600;
`;

export const GridEntryName = styled.span`
  color: var(--text);
  flex: 1;
  font-size: 0.72rem;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const GridEntryQty = styled.span`
  color: var(--text-muted);
  cursor: pointer;
  flex: 1;
  font-size: 0.65rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover {
    color: var(--primary);
    text-decoration: underline;
  }
`;

export const GridEntryRemove = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  flex-shrink: 0;
  font-size: 0.9rem;
  line-height: 1;
  opacity: 0;
  padding: 0;
  transition: color 0.15s, opacity 0.15s;

  ${GridEntry}:hover & {
    opacity: 1;
  }

  &:hover {
    color: var(--primary);
  }
`;

export const GridEntryRow = styled.div`
  align-items: center;
  display: flex;
  gap: 4px;
`;

export const GridPeriodLabel = styled.div`
  align-items: center;
  border-top: 1px solid #F1EAF6;
  color: var(--text);
  display: flex;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 10px 8px;
`;

export const SelectionBar = styled.div`
  align-items: center;
  background: var(--surface-alt);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  color: #6d28d9;
  display: flex;
  font-size: 0.8rem;
  gap: 12px;
  justify-content: space-between;
  padding: 8px 14px;
`;

export const SelectionClear = styled.button`
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0;
  text-decoration: underline;

  &:hover {
    color: var(--primary-dark);
  }
`;

export const SelectionHint = styled.span`
  color: #7c6a92;
  font-size: 0.75rem;
`;

/* --- Week Grid --- */

export const WeekGrid = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: grid;
  grid-template-columns: 76px repeat(7, minmax(0, 1fr));
  padding: 8px;
`;
