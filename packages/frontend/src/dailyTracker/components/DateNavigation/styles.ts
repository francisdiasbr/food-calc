import styled from 'styled-components';

/* --- Date Navigation --- */

export const DateNav = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
`;

export const DateNavButton = styled.button<{ disabled?: boolean }>`
  align-items: center;
  background: var(--surface);
  border: 1px solid var(--border);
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
    background: var(--primary-soft);
    border-color: var(--primary);
  }
`;

export const DateNavCenter = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const DateNavLabel = styled.span`
  color: var(--text);
  font-size: 1.15rem;
  font-weight: 700;
`;

export const DateNavToday = styled.button`
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0;
  text-decoration: underline;
  transition: color 0.15s;

  &:hover {
    color: var(--primary-dark);
  }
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
    color: var(--primary);
  }
`;

export const WeekDayBtn = styled.button<{ $active?: boolean; $future?: boolean; $today?: boolean }>`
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

/* --- Week Strip --- */

export const WeekStrip = styled.div`
  display: flex;
  gap: 4px;
  justify-content: center;
  width: 100%;
`;
