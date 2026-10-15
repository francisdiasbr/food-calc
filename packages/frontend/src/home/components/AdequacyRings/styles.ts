import styled from 'styled-components';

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

/* --- Lançamento rápido --- */

export const RingGrid = styled.div`
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
`;
