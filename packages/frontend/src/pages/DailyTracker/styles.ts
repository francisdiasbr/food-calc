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
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  color: ${props => props.disabled ? '#D4C8E0' : '#1e293b'};
  cursor: ${props => props.disabled ? 'default' : 'pointer'};
  display: flex;
  font-size: 1.6rem;
  height: 44px;
  justify-content: center;
  line-height: 1;
  transition: all 0.15s;
  width: 44px;

  &:hover:not(:disabled) {
    background: #FBF0F3;
    border-color: #C05470;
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
  color: #C05470;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0;
  text-decoration: underline;
  transition: color 0.15s;

  &:hover {
    color: #A84560;
  }
`;

/* --- Week Strip --- */

export const WeekStrip = styled.div`
  display: flex;
  gap: 4px;
  justify-content: center;
  width: 100%;
`;

export const WeekDayBtn = styled.button<{ $active?: boolean; $today?: boolean; $future?: boolean }>`
  align-items: center;
  background: ${props => props.$active ? '#C05470' : 'transparent'};
  border: 1.5px solid ${props => props.$active ? '#C05470' : props.$today ? '#C05470' : '#E0D8EC'};
  border-radius: 12px;
  color: ${props => props.$active ? '#fff' : props.$future ? '#C8BDD8' : '#1e293b'};
  cursor: ${props => props.$future ? 'default' : 'pointer'};
  display: flex;
  flex: 1;
  flex-direction: column;
  font-family: inherit;
  font-size: 0.65rem;
  font-weight: ${props => props.$active ? '700' : '400'};
  gap: 2px;
  max-width: 52px;
  padding: 6px 4px;
  text-align: center;
  transition: background 0.15s, border-color 0.15s;

  &:hover:not(:disabled) {
    background: ${props => props.$active ? '#A84560' : '#FBF0F3'};
    border-color: ${props => props.$active ? '#A84560' : '#C05470'};
  }
`;

export const WeekDayName = styled.span`
  font-size: 0.6rem;
  letter-spacing: 0.3px;
  text-transform: uppercase;
`;

export const WeekDayNum = styled.span`
  font-size: 0.9rem;
  font-weight: 600;
`;

/* --- Day Summary --- */

export const DaySummary = styled.div`
  align-items: center;
  background: #C05470;
  border-radius: 20px;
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
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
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
  background: #ffffff;
  border: 1px solid #D4C8E0;
  border-radius: 12px;
  font-family: inherit;
  font-size: 0.9rem;
  padding: 10px 14px;
  transition: border-color 0.2s;
  width: 100%;

  &:focus {
    border-color: #C05470;
    outline: none;
    box-shadow: 0 0 0 3px rgba(192, 84, 112, 0.1);
  }
`;

export const PeriodEmpty = styled.div`
  color: #94a3b8;
  font-size: 0.85rem;
  padding: 4px 0;
`;

/* --- Top Foods Chips --- */

/* --- Autocomplete Dropdown --- */

export const AutocompleteWrapper = styled.div`
  position: relative;
`;

export const Dropdown = styled.ul<{ $wide?: boolean }>`
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  left: 0;
  list-style: none;
  margin: 4px 0 0;
  max-height: 280px;
  overflow-y: auto;
  padding: 4px 0;
  min-width: ${props => props.$wide ? '260px' : '0'};
  position: absolute;
  right: ${props => props.$wide ? 'auto' : '0'};
  top: 100%;
  z-index: 50;
`;

export const DropdownItem = styled.li<{ $highlighted?: boolean }>`
  align-items: center;
  background: ${props => props.$highlighted ? '#EDE7F5' : 'transparent'};
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  gap: 10px;
  justify-content: space-between;
  padding: 8px 14px;
  transition: background 0.15s;

  &:hover {
    background: #EDE7F5;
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

/* --- View Toggle --- */

export const ViewToggle = styled.div`
  background: #F3EFF8;
  border-radius: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
`;

export const ViewToggleOption = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? '#ffffff' : 'transparent'};
  border: none;
  border-radius: 10px;
  box-shadow: ${props => props.$active ? '0 1px 3px rgba(0, 0, 0, 0.08)' : 'none'};
  color: ${props => props.$active ? '#C05470' : '#64748b'};
  cursor: pointer;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: ${props => props.$active ? '700' : '500'};
  padding: 6px 16px;
  transition: all 0.15s;

  &:hover {
    color: #C05470;
  }
`;

/* --- Week Grid --- */

export const WeekGrid = styled.div`
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: grid;
  grid-template-columns: 76px repeat(7, minmax(0, 1fr));
  padding: 8px;
`;

export const GridCorner = styled.div``;

export const GridDayHeader = styled.button<{ $active?: boolean; $today?: boolean }>`
  align-items: center;
  background: ${props => props.$active ? '#FBF0F3' : 'transparent'};
  border: none;
  border-bottom: 2px solid ${props => props.$active || props.$today ? '#C05470' : 'transparent'};
  border-radius: 10px 10px 0 0;
  color: #1e293b;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-family: inherit;
  gap: 1px;
  padding: 8px 4px;
  transition: background 0.15s;

  &:hover {
    background: #FBF0F3;
  }
`;

export const GridDayName = styled.span`
  color: #64748b;
  font-size: 0.6rem;
  letter-spacing: 0.3px;
  text-transform: uppercase;
`;

export const GridDayNum = styled.span`
  font-size: 0.95rem;
  font-weight: 700;
`;

export const GridDayCalories = styled.span`
  color: #065f46;
  font-size: 0.65rem;
  font-weight: 600;
  min-height: 14px;
`;

export const GridPeriodLabel = styled.div`
  align-items: center;
  border-top: 1px solid #F1EAF6;
  color: #1e293b;
  display: flex;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 10px 8px;
`;

export const GridCell = styled.div<{ $active?: boolean; $dropTarget?: boolean }>`
  background: ${props => props.$dropTarget ? '#FBF0F3' : 'transparent'};
  border-left: 1px solid #F1EAF6;
  border-top: 1px solid #F1EAF6;
  box-shadow: ${props => props.$dropTarget ? 'inset 0 0 0 2px #C05470' : 'none'};
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 62px;
  padding: 6px;
  position: relative;
  transition: background 0.12s;
  z-index: ${props => props.$active ? '60' : 'auto'};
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

export const GridEntryName = styled.span`
  color: #1e293b;
  flex: 1;
  font-size: 0.72rem;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const GridEntryRow = styled.div`
  align-items: center;
  display: flex;
  gap: 4px;
`;

export const GridEntryQty = styled.span`
  color: #64748b;
  cursor: pointer;
  flex: 1;
  font-size: 0.65rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover {
    color: #C05470;
    text-decoration: underline;
  }
`;

export const GridEntryCalories = styled.span`
  color: #64748b;
  flex-shrink: 0;
  font-size: 0.65rem;
  font-weight: 600;
`;

export const GridEntryRemove = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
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
    color: #C05470;
  }
`;

export const GridAddButton = styled.button`
  background: none;
  border: 1px dashed #D4C8E0;
  border-radius: 8px;
  color: #94a3b8;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.75rem;
  padding: 3px 0;
  transition: all 0.15s;

  &:hover {
    background: #FBF0F3;
    border-color: #C05470;
    color: #C05470;
  }
`;

export const SelectionBar = styled.div`
  align-items: center;
  background: #EDE7F5;
  border: 1px solid #D4C8E0;
  border-radius: 12px;
  color: #6d28d9;
  display: flex;
  font-size: 0.8rem;
  gap: 12px;
  justify-content: space-between;
  padding: 8px 14px;
`;

export const SelectionHint = styled.span`
  color: #7c6a92;
  font-size: 0.75rem;
`;

export const SelectionClear = styled.button`
  background: none;
  border: none;
  color: #C05470;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0;
  text-decoration: underline;

  &:hover {
    color: #A84560;
  }
`;

/* --- Entry Card --- */

export const EntryCard = styled.div`
  background: #f1f5f9;
  border: 1px solid #E0D8EC;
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
    color: #C05470;
  }
`;

export const EntryQtyForm = styled.form`
  flex-shrink: 0;
`;

export const EntryQtyError = styled.span`
  color: #c62828;
  flex-basis: 100%;
  font-size: 12px;
  margin-top: 4px;
`;

export const EntryQtySelect = styled.select`
  background: white;
  border: 1px solid #EFBDCA;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.8rem;
  padding: 2px 4px;

  &:focus {
    border-color: #C05470;
    outline: none;
  }
`;

export const EntryQtyInput = styled.input`
  border: 1px solid #EFBDCA;
  border-radius: 6px;
  font-family: inherit;
  font-size: 0.8rem;
  padding: 2px 6px;
  width: 110px;

  &:focus {
    border-color: #C05470;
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
  border-top: ${props => props.$expanded ? '1px solid #E0D8EC' : 'none'};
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

export const NutrientRow = styled.div<{ $indent?: boolean; $bold?: boolean; $red?: boolean; $green?: boolean }>`
  align-items: baseline;
  border-top: 1px solid #EDE7F5;
  color: ${props => props.$red ? '#dc2626' : props.$green ? '#16a34a' : '#334155'};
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
    color: ${props => props.$red ? '#dc2626' : props.$green ? '#16a34a' : '#64748b'};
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
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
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
  background: #EDE7F5;
  border-radius: 10px;
  display: flex;
  gap: 2px;
  padding: 3px;
`;

export const ChartToggleOption = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? '#ffffff' : 'transparent'};
  border: none;
  border-radius: 8px;
  box-shadow: ${props => props.$active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none'};
  color: ${props => props.$active ? '#C05470' : '#64748b'};
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 5px 14px;
  transition: all 0.15s;
`;

/* --- History --- */

export const HistorySection = styled.section`
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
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
  background: #EDE7F5;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  color: #1e293b;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 500;
  padding: 8px 16px;
  transition: all 0.15s;

  &:hover {
    background: #FBF0F3;
    border-color: #C05470;
    color: #C05470;
  }
`;
