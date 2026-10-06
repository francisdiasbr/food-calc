import styled from 'styled-components';
import * as ui from '../../components/ui';

export const Container = ui.PageContainer;

export const Section = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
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

export const Title = ui.SectionTitle;

export const AvgLabel = styled.span`
  color: var(--text-muted);
  font-size: 0.85rem;
  font-weight: 500;
`;

export const ChartHeader = ui.ChartHeader;

export const ChartToggle = ui.ChartToggle;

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
  color: var(--text-muted);
  font-size: 0.9rem;
  padding: 40px 0;
  text-align: center;
`;

export const SuggestionsCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 4px;
  padding: 18px 20px;
`;

export const SuggestionsTitle = styled.h4`
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 700;
  margin: 0;
`;

export const SuggestionRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const SuggestionNutrient = styled.div<{ $color: string }>`
  align-items: center;
  color: ${props => props.$color};
  display: flex;
  font-size: 0.78rem;
  font-weight: 600;
  gap: 6px;

  span {
    color: var(--text-faint);
    font-size: 0.72rem;
    font-weight: 400;
  }
`;

export const SuggestionAltName = styled.span`
  color: var(--text-faint);
  font-size: 0.7rem;
  font-weight: 400;
  font-style: italic;
`;

export const FoodList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const FoodChip = styled.div`
  background: var(--bg);
  border: 1px solid var(--border-soft);
  border-radius: 20px;
  color: var(--text-soft);
  font-size: 0.72rem;
  padding: 3px 11px;

  strong {
    color: var(--text);
    font-weight: 600;
  }
`;
