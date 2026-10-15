import * as ui from '../../../component/ui';
import styled from 'styled-components';

export const ChartHeader = ui.ChartHeader;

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
