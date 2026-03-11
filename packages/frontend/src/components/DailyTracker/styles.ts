import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

/* --- Date Navigation --- */

export const DateNav = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
`;

export const DateNavButton = styled.button<{ disabled?: boolean }>`
  align-items: center;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  color: ${props => props.disabled ? '#cbd5e1' : '#1e293b'};
  cursor: ${props => props.disabled ? 'default' : 'pointer'};
  display: flex;
  font-size: 1.6rem;
  height: 44px;
  justify-content: center;
  line-height: 1;
  transition: all 0.15s;
  width: 44px;

  &:hover:not(:disabled) {
    background: #eef2ff;
    border-color: #6366f1;
  }
`;

export const DateNavCenter = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const DateNavLabel = styled.span`
  color: #1e293b;
  font-size: 1.15rem;
  font-weight: 700;
`;

export const DateNavSub = styled.span`
  color: #64748b;
  font-size: 0.75rem;
`;

export const DateNavToday = styled.button`
  background: none;
  border: none;
  color: #6366f1;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0;
  text-decoration: underline;
  transition: color 0.15s;

  &:hover {
    color: #4f46e5;
  }
`;

/* --- Day Summary --- */

export const DaySummary = styled.div`
  align-items: center;
  background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
  border-radius: 12px;
  color: white;
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
`;

export const DaySummaryTitle = styled.span`
  font-size: 1rem;
  font-weight: 600;
`;

export const DaySummaryCalories = styled.span`
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 4px 14px;
`;

/* --- Period Section --- */

export const PeriodSection = styled.section`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
`;

export const PeriodHeader = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
`;

export const PeriodTitle = styled.h3`
  color: #1e293b;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
`;

export const PeriodCalories = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  white-space: nowrap;
`;

export const PeriodInput = styled.input`
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.9rem;
  padding: 10px 14px;
  transition: border-color 0.2s;
  width: 100%;

  &:focus {
    border-color: #6366f1;
    outline: none;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
  }
`;

export const PeriodEmpty = styled.div`
  color: #94a3b8;
  font-size: 0.85rem;
  padding: 4px 0;
`;

/* --- Autocomplete Dropdown --- */

export const AutocompleteWrapper = styled.div`
  position: relative;
`;

export const Dropdown = styled.ul`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.10);
  left: 0;
  list-style: none;
  margin: 4px 0 0;
  max-height: 280px;
  overflow-y: auto;
  padding: 4px 0;
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 50;
`;

export const DropdownItem = styled.li`
  align-items: center;
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  gap: 10px;
  justify-content: space-between;
  padding: 8px 14px;
  transition: background 0.15s;

  &:hover {
    background: #f1f5f9;
  }
`;

export const DropdownItemLeft = styled.div`
  display: flex;
  flex: 1;
  gap: 8px;
  min-width: 0;
`;

export const DropdownItemName = styled.span`
  color: #1e293b;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const DropdownItemQty = styled.span`
  color: #64748b;
  flex-shrink: 0;
  font-size: 0.8rem;
`;

export const TypeBadge = styled.span<{ $type?: string }>`
  background: ${props =>
    props.$type === 'alimento' ? '#e0f2fe' :
    props.$type === 'refeição' ? '#fef3c7' :
    props.$type === 'receita' ? '#dcfce7' :
    '#f3f4f6'};
  border-radius: 4px;
  color: ${props =>
    props.$type === 'alimento' ? '#0369a1' :
    props.$type === 'refeição' ? '#92400e' :
    props.$type === 'receita' ? '#16a34a' :
    '#6b7280'};
  flex-shrink: 0;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 2px 6px;
  text-transform: uppercase;
`;

/* --- Entry Card --- */

export const EntryCard = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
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
    background: #f1f5f9;
  }
`;

export const EntryName = styled.span`
  color: #1e293b;
  flex: 1;
  font-size: 0.9rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const EntryQty = styled.span`
  color: #64748b;
  cursor: pointer;
  font-size: 0.8rem;
  flex-shrink: 0;
  transition: color 0.2s;

  &:hover {
    color: #6366f1;
  }
`;

export const EntryQtyForm = styled.form`
  flex-shrink: 0;
`;

export const EntryQtyInput = styled.input`
  border: 1px solid #818cf8;
  border-radius: 4px;
  font-family: inherit;
  font-size: 0.8rem;
  padding: 2px 6px;
  width: 110px;

  &:focus {
    border-color: #6366f1;
    outline: none;
  }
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

export const RemoveButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  flex-shrink: 0;
  font-size: 0.85rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

export const ChevronIcon = styled.span<{ $expanded?: boolean }>`
  color: #94a3b8;
  display: inline-block;
  flex-shrink: 0;
  font-size: 0.6rem;
  transition: transform 0.25s ease;
  transform: rotate(${props => props.$expanded ? '180deg' : '0deg'});
`;

export const ExpandedContent = styled.div<{ $expanded?: boolean }>`
  border-top: ${props => props.$expanded ? '1px solid #e2e8f0' : 'none'};
  max-height: ${props => props.$expanded ? '1500px' : '0'};
  opacity: ${props => props.$expanded ? 1 : 0};
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.2s ease;
`;

export const NutritionCardBody = styled.div`
  display: flex;
  flex-direction: column;
  padding: 8px 14px;
`;

export const NutrientRow = styled.div<{ $indent?: boolean; $bold?: boolean }>`
  align-items: baseline;
  border-top: 1px solid #f1f5f9;
  color: #334155;
  display: flex;
  font-size: 0.8rem;
  font-weight: ${props => props.$bold ? '600' : '400'};
  justify-content: space-between;
  padding: 3px 0;
  padding-left: ${props => props.$indent ? '14px' : '0'};

  &:first-child {
    border-top: none;
  }

  span:last-child {
    color: #64748b;
    white-space: nowrap;
  }
`;

export const EmptyText = styled.div`
  color: #64748b;
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;

/* --- Chart --- */

export const ChartSection = styled.section`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  padding: 20px;

  .recharts-responsive-container,
  .recharts-wrapper,
  .recharts-surface {
    outline: none;
  }
`;

export const ChartHeader = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
`;

export const ChartTitle = styled.h3`
  color: #1e293b;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
`;

export const ChartToggle = styled.div`
  background: #f1f5f9;
  border-radius: 8px;
  display: flex;
  gap: 2px;
  padding: 3px;
`;

export const ChartToggleOption = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? '#fff' : 'transparent'};
  border: none;
  border-radius: 6px;
  box-shadow: ${props => props.$active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none'};
  color: ${props => props.$active ? '#4f46e5' : '#64748b'};
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 5px 14px;
  transition: all 0.15s;
`;

/* --- History --- */

export const HistorySection = styled.section`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
`;

export const HistoryTitle = styled.h3`
  color: #1e293b;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
`;

export const HistoryAvg = styled.span`
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 500;
`;

export const MicroLegend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 8px;
`;

export const MicroLegendItem = styled.span<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 0.75rem;
  font-weight: 500;
`;

export const HistoryList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const HistoryItem = styled.button`
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #1e293b;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 500;
  padding: 8px 16px;
  transition: all 0.15s;

  &:hover {
    background: #eef2ff;
    border-color: #6366f1;
    color: #4f46e5;
  }
`;
