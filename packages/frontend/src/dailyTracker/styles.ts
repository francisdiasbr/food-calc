import styled from 'styled-components';
import * as ui from '../component/ui';

export const Container = ui.PageContainer;

export const PeriodInput = styled.input`
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  font-family: inherit;
  font-size: 0.9rem;
  padding: 10px 14px;
  transition: border-color 0.2s;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(192, 84, 112, 0.1);
  }
`;

/* --- Top Foods Chips --- */

/* --- Autocomplete Dropdown --- */

export const AutocompleteWrapper = styled.div`
  position: relative;
`;

export const Dropdown = styled.ul<{ $wide?: boolean }>`
  background: var(--surface);
  border: 1px solid var(--border);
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
    background: var(--surface-alt);
  }
`;

export const DropdownItemLeft = styled.div`
  display: flex;
  flex: 1;
  gap: 8px;
  min-width: 0;
`;

export const DropdownItemName = styled.span`
  color: var(--text);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const DropdownItemQty = styled.span`
  color: var(--text-muted);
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

export const EntryQtyError = styled.span`
  color: #c62828;
  flex-basis: 100%;
  font-size: 12px;
  margin-top: 4px;
`;

export const EmptyText = ui.EmptyText;

/* --- Chart --- */

export const ChartSection = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  padding: 20px;

  .recharts-responsive-container,
  .recharts-wrapper,
  .recharts-surface {
    outline: none;
  }
`;

export const ChartHeader = ui.ChartHeader;

export const ChartTitle = ui.SectionTitle;

export const ChartToggle = ui.ChartToggle;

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

