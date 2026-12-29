import styled from 'styled-components';

export const ChartAvg = styled.span`
  color: var(--primary);
  font-size: 0.82rem;
  font-weight: 600;
`;

/* ─── Monthly expenses chart ─── */

export const ChartCard = styled.div`
  background: var(--surface);
  border: 1.5px solid var(--border-soft);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 16px 12px;

  .recharts-responsive-container,
  .recharts-wrapper,
  .recharts-surface {
    outline: none;
  }
`;

export const ChartHeader = styled.div`
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
`;

export const ChartSubtitle = styled.span`
  color: var(--text-faint);
  font-size: 0.78rem;
`;

export const ChartTitle = styled.h3`
  color: var(--text);
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0;
`;

export const ChartTooltip = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
`;

export const ChartTooltipLabel = styled.span`
  color: var(--text-muted);
  font-size: 0.75rem;
`;

export const ChartTooltipMeta = styled.span`
  color: var(--text-faint);
  font-size: 0.72rem;
`;

export const ChartTooltipRow = styled.div`
  color: var(--text-soft);
  display: flex;
  font-size: 0.75rem;
  gap: 16px;
  justify-content: space-between;
`;

export const ChartTooltipValue = styled.strong`
  color: var(--primary);
  font-size: 0.9rem;
`;
