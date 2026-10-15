import styled from 'styled-components';
import { bp, up } from '../../../app/styles/breakpoints';
import { getCategoryColor } from '../../styles';

// Compartilhados com o resto da feature
export { EmptyText } from '../../styles';

export const BrandTag = styled.span`
  align-self: flex-start;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  color: var(--text-muted);
  font-size: 0.65rem;
  font-weight: 500;
  letter-spacing: 0.3px;
  padding: 1px 7px;
  pointer-events: none;
  white-space: nowrap;
`;

export const CalorieBadge = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 3px 10px;
  white-space: nowrap;
`;

export const FavoriteHeader = styled.div<{ $selected?: boolean }>`
  align-items: flex-start;
  background: ${props => props.$selected ? '#FBF0F3' : 'transparent'};
  border-left: 3px solid ${props => props.$selected ? '#C05470' : 'transparent'};
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 18px;
  transition: background 0.2s, border-color 0.2s;

  ${up(bp.lg)} {
    flex-direction: row;
    gap: 10px;
  }

  &:hover {
    background: ${props => props.$selected ? '#FBF0F3' : '#fefce8'};
  }

  & > * {
    position: relative;
    z-index: 1;
  }
`;

export const FavoriteRow = styled.div`
  &:not(:last-child) {
    border-bottom: 1px solid #EDE8DF;
  }

  &:first-child > div:first-child {
    border-radius: 20px 20px 0 0;
  }

  &:last-child > div:first-child {
    border-radius: 0 0 20px 20px;
  }

  &:only-child > div:first-child {
    border-radius: 20px;
  }
`;

export const FilterBar = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  position: relative;
`;

export const FilterClear = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0;
  position: absolute;
  right: 8px;

  &:hover {
    color: var(--text-soft);
  }
`;

export const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

export const FilterInput = styled.input`
  background: var(--surface);
  border: 1.5px solid var(--border-strong);
  border-radius: 24px;
  color: var(--text);
  flex: 1;
  font-size: 0.9rem;
  outline: none;
  padding: 10px 36px 10px 16px;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(192, 84, 112, 0.1);
  }

  &::placeholder {
    color: var(--text-faint);
  }
`;

export const FoodMeta = styled.div`
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  width: 100%;

  ${up(bp.lg)} {
    width: auto;
  }
`;

export const FoodMetaRight = styled.div`
  align-items: center;
  display: flex;
  gap: 4px;
  margin-left: auto;
`;

export const FoodName = styled.span`
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 500;
  letter-spacing: 0.2px;
  text-transform: lowercase;
`;

export const FoodNameGroup = styled.div`
  align-items: center;
  display: flex;
  flex: 1;
  flex-direction: row;
  gap: 8px;
  min-width: 0;
`;

export const FoodNameTexts = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
`;

export const ListCard = styled.div<{ $category?: string }>`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  overflow: visible;
`;

export const ListSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ListSectionTitle = styled.h3<{ $category: string }>`
  align-items: center;
  color: ${props => getCategoryColor(props.$category).text};
  display: flex;
  font-size: 0.7rem;
  font-weight: 700;
  gap: 8px;
  letter-spacing: 0.08em;
  margin: 0;
  padding: 0 4px;
  text-transform: uppercase;

  &::before {
    background: ${props => getCategoryColor(props.$category).accent};
    border-radius: 50%;
    content: '';
    height: 7px;
    width: 7px;
  }
`;

export const LoadingText = styled.div`
  color: var(--text-muted);
  padding: 20px 0;
  text-align: center;
`;

export const MasterList = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 24px;
  min-width: 0;
  width: 100%;

  ${up(bp.lg)} {
    width: auto;
  }
`;

export const Quantity = styled.span`
  color: var(--text-muted);
  font-size: 0.8rem;
  font-style: italic;
`;
