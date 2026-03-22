import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const Section = styled.section`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
`;

export const SectionTitle = styled.h3`
  color: #1e293b;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
`;

/* --- Latest Measurement Card --- */

export const LatestCard = styled.div`
  align-items: center;
  background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
  border-radius: 12px;
  color: white;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
  padding: 16px 20px;
`;

export const LatestLabel = styled.span`
  font-size: 0.85rem;
  font-weight: 500;
  opacity: 0.85;
`;

export const LatestValue = styled.span`
  font-size: 1.3rem;
  font-weight: 700;
`;

export const LatestItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

/* --- Data Grid (read-only details) --- */

export const DataGrid = styled.div`
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
`;

export const DataItem = styled.div`
  align-items: baseline;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid #f1f5f9;
`;

export const DataLabel = styled.span`
  color: #64748b;
  font-size: 0.85rem;
`;

export const DataValue = styled.span`
  color: #1e293b;
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
`;

/* --- Balance Row (RMR vs Calories) --- */

export const BalanceRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 12px;
`;

export const BalanceItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const BalanceLabel = styled.span`
  color: #64748b;
  font-size: 0.75rem;
  font-weight: 500;
`;

export const BalanceValue = styled.span<{ $color?: string }>`
  color: ${props => props.$color || '#1e293b'};
  font-size: 1rem;
  font-weight: 700;
`;

/* --- Charts --- */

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
  margin-bottom: 12px;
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

/* --- Footer --- */

export const MeasurementDate = styled.div`
  color: #94a3b8;
  font-size: 0.8rem;
  text-align: center;
`;

export const EmptyText = styled.div`
  color: #64748b;
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;
