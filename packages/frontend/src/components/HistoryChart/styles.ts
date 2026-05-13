import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const Section = styled.section`
  background: #F7F3ED;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;

  .recharts-responsive-container,
  .recharts-wrapper,
  .recharts-surface {
    outline: none;
  }
`;

export const Title = styled.h3`
  color: #1e293b;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
`;

export const AvgLabel = styled.span`
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 500;
`;

export const ChartHeader = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
`;

export const ChartToggle = styled.div`
  background: #EDE7F5;
  border-radius: 10px;
  display: flex;
  gap: 2px;
  padding: 3px;
`;

export const ChartToggleOption = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? '#F7F3ED' : 'transparent'};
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

export const EmptyText = styled.div`
  color: #64748b;
  font-size: 0.9rem;
  padding: 40px 0;
  text-align: center;
`;
