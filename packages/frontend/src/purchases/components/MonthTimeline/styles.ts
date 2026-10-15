import styled from 'styled-components';

export const MonthChevron = styled.span<{ $collapsed: boolean }>`
  color: #aaa;
  display: inline-block;
  font-size: 0.65rem;
  transform: ${({ $collapsed }) => ($collapsed ? 'rotate(-90deg)' : 'rotate(0deg)')};
  transition: transform 0.2s ease;
`;

/* ─── Month groups ─── */

export const MonthGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const MonthLabel = styled.h2`
  align-items: center;
  color: #666;
  cursor: pointer;
  display: flex;
  font-size: 0.78rem;
  font-weight: 600;
  gap: 6px;
  letter-spacing: 0.08em;
  margin: 0;
  text-transform: uppercase;
  user-select: none;

  &:hover {
    color: #444;
  }
`;

/* ─── Week groups ─── */

export const WeekGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const WeekLabel = styled.div`
  color: #b4a8cc;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.07em;
  margin-left: 46px;
  text-transform: uppercase;
`;

export const WeekTotalAmount = styled.span`
  color: var(--primary);
  font-size: 0.88rem;
  font-weight: 700;
`;

export const WeekTotalRow = styled.div`
  align-items: center;
  color: var(--text-faint);
  display: flex;
  font-size: 0.78rem;
  gap: 10px;
  justify-content: flex-end;
  padding: 2px 0;
`;
