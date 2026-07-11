import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
`;

export const Header = styled.div`
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
`;

export const Title = styled.h2`
  color: #1e293b;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
`;

export const AvgLabel = styled.span`
  color: #64748b;
  font-size: 0.85rem;
`;

export const Section = styled.section`
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
`;

export const SectionTitle = styled.h3`
  color: #1e293b;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
`;

export const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
`;

export const LegendItem = styled.span<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 0.72rem;
  font-weight: 600;
`;

/* --- Filtro de período --- */

export const RangeBar = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const PresetButton = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? '#C05470' : '#fff'};
  border: 1px solid ${props => props.$active ? '#C05470' : '#E0D8EC'};
  border-radius: 20px;
  color: ${props => props.$active ? '#fff' : '#5a5750'};
  cursor: pointer;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 6px 14px;
  transition: background 0.2s, border-color 0.2s, color 0.2s;

  &:hover {
    border-color: #C05470;
  }
`;

export const DateInput = styled.input`
  background: #fff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  color: #5a5750;
  font-family: inherit;
  font-size: 0.8rem;
  padding: 5px 12px;

  &:focus {
    border-color: #C05470;
    outline: none;
  }
`;

export const RangeSeparator = styled.span`
  color: #94a3b8;
  font-size: 0.8rem;
`;

/* --- Lançamento rápido --- */

export const QuickAddWrapper = styled.div`
  position: relative;
  width: 100%;
`;

export const QuickAddInput = styled.input`
  background: #fff;
  border: 1.5px solid #D4C8E0;
  border-radius: 24px;
  box-sizing: border-box;
  font-family: inherit;
  font-size: 0.95rem;
  padding: 13px 20px;
  transition: border-color 0.2s, box-shadow 0.2s;
  width: 100%;

  &:disabled {
    opacity: 0.6;
  }

  &:focus {
    border-color: #C05470;
    box-shadow: 0 0 0 3px rgba(192, 84, 112, 0.1);
    outline: none;
  }
`;

export const QuickAddDropdown = styled.ul`
  background: #FDFAF8;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  left: 0;
  list-style: none;
  margin: 4px 0 0;
  max-height: 300px;
  overflow-y: auto;
  padding: 4px 0;
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 50;
`;

export const DropdownItem = styled.li<{ $active?: boolean }>`
  align-items: center;
  background: ${props => props.$active ? '#d6f5e8' : 'transparent'};
  cursor: pointer;
  display: flex;
  font-size: 0.88rem;
  gap: 10px;
  justify-content: space-between;
  padding: 9px 16px;
`;

export const DropdownMeta = styled.span`
  align-items: center;
  color: #64748b;
  display: flex;
  flex-shrink: 0;
  font-size: 0.78rem;
  gap: 8px;
`;

export const DropdownEmpty = styled.li`
  color: #94a3b8;
  font-size: 0.85rem;
  padding: 9px 16px;
`;

export const TypeBadge = styled.span`
  background: #EDE7F5;
  border-radius: 20px;
  color: #6b5f7d;
  font-size: 0.68rem;
  font-weight: 600;
  padding: 2px 8px;
`;

/* --- Consumido hoje --- */

export const TodayList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const TodayItem = styled.li`
  align-items: center;
  border-bottom: 1px solid #F1ECF7;
  display: flex;
  gap: 10px;
  padding: 8px 2px;

  &:last-child {
    border-bottom: none;
  }
`;

export const TodayName = styled.span`
  color: #1e293b;
  flex: 1;
  font-size: 0.92rem;
  font-weight: 500;
  min-width: 0;
`;

export const TodayQty = styled.span`
  color: #64748b;
  font-size: 0.8rem;
  font-style: italic;
`;

export const PeriodBadge = styled.span`
  background: #FBF0F3;
  border: 1px solid #EFBDCA;
  border-radius: 20px;
  color: #8A3048;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 2px 10px;
  white-space: nowrap;
`;

export const CalorieBadge = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 10px;
  white-space: nowrap;
`;

export const DeleteButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.95rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

export const RingGrid = styled.div`
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
`;

export const RingCard = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 2px;
`;

export const RingWrapper = styled.div`
  align-items: center;
  display: flex;
  justify-content: center;
  position: relative;
`;

export const RingValue = styled.span`
  color: #1e293b;
  font-size: 0.85rem;
  font-weight: 700;
  position: absolute;
`;

export const RingLabel = styled.span`
  color: #1e293b;
  font-size: 0.78rem;
  font-weight: 600;
  margin-top: 6px;
  text-align: center;
`;

export const RingAmount = styled.span`
  color: #94a3b8;
  font-size: 0.68rem;
  text-align: center;
`;

export const EmptyText = styled.div`
  color: #64748b;
  font-size: 0.9rem;
  padding: 24px 0;
  text-align: center;
`;

export const ErrorText = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  color: #991b1b;
  padding: 12px;
  text-align: center;
`;
