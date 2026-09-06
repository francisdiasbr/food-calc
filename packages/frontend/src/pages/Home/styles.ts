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
