import styled from 'styled-components';

export const DateInput = styled.input`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  color: #5a5750;
  font-family: inherit;
  font-size: 0.8rem;
  padding: 5px 12px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }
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
    border-color: var(--primary);
  }
`;

/* --- Filtro de período --- */

export const RangeBar = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const RangeSeparator = styled.span`
  color: var(--text-faint);
  font-size: 0.8rem;
`;
