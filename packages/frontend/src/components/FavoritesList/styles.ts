import styled from 'styled-components';

// Martha Stewart-inspired muted, warm palette
const CATEGORY_COLORS: Record<string, { bg: string; text: string; accent: string }> = {
  Frutas: { bg: '#fdf6e3', text: '#8b6914', accent: '#d4a843' },
  Vegetais: { bg: '#f0f5ec', text: '#4a6741', accent: '#7a9e6e' },
  'Grãos': { bg: '#f5f0e8', text: '#7a6340', accent: '#b39a6e' },
  'Proteínas': { bg: '#f5ece8', text: '#8b4a3a', accent: '#c47a68' },
  'Laticínios': { bg: '#eef3f7', text: '#4a6a80', accent: '#7a9ab0' },
  Industrializado: { bg: '#f0ecf5', text: '#6b5080', accent: '#9a80b3' },
  Bebidas: { bg: '#ecf3f3', text: '#3d6b6b', accent: '#6e9e9e' },
  Doces: { bg: '#f5ecf0', text: '#8b4a6a', accent: '#c47a9a' },
  Gorduras: { bg: '#f5f3e8', text: '#7a6b30', accent: '#b3a060' },
  Outros: { bg: '#f2f1ef', text: '#6b6860', accent: '#9e9a90' },
};

function getCategoryColor(cat: string) {
  return CATEGORY_COLORS[cat] || CATEGORY_COLORS.Outros;
}

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const CategoryHeader = styled.h3<{ $category: string }>`
  align-items: center;
  border-bottom: 2px solid ${props => getCategoryColor(props.$category).accent};
  color: ${props => getCategoryColor(props.$category).text};
  display: flex;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 0.9rem;
  font-weight: 600;
  gap: 8px;
  letter-spacing: 1.5px;
  margin: 0 0 8px;
  padding: 0 2px 6px;
  text-transform: uppercase;

  &::before {
    background: ${props => getCategoryColor(props.$category).accent};
    border-radius: 50%;
    content: '';
    display: inline-block;
    height: 8px;
    width: 8px;
  }
`;

export const ListCard = styled.div<{ $category?: string }>`
  background: #fff;
  border: 1px solid #e8e6e1;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: visible;
`;

export const FavoriteRow = styled.div`
  &:not(:last-child) {
    border-bottom: 1px solid #eae8e3;
  }

  &:first-child > div:first-child {
    border-radius: 12px 12px 0 0;
  }

  &:last-child > div:first-child {
    border-radius: 0 0 12px 12px;
  }

  &:only-child > div:first-child {
    border-radius: 12px;
  }
`;

export const FavoriteHeader = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 10px;
  padding: 14px 18px;
  transition: background 0.2s;

  &:hover {
    background: #faf9f7;
  }
`;

export const FoodThumb = styled.img`
  border: 1px solid #e8e6e1;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  height: 36px;
  object-fit: cover;
  width: 36px;
`;

export const FoodName = styled.span`
  color: #2c2c2c;
  flex: 1;
  font-size: 0.9rem;
  font-weight: 500;
  letter-spacing: 0.2px;
`;

export const FoodNameEditForm = styled.form`
  align-items: center;
  display: inline-flex;
  flex: 1;
  gap: 4px;
`;

export const FoodNameInput = styled.input`
  border: 1px solid #b3a060;
  border-radius: 4px;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 3px 8px;
  width: 100%;

  &:focus {
    border-color: #8b6914;
    outline: none;
  }
`;

export const FoodNameEditBtn = styled.button`
  background: #6b6860;
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  padding: 4px 8px;
  text-transform: uppercase;
  white-space: nowrap;
`;

export const EditIcon = styled.button`
  background: none;
  border: none;
  color: #c0bdb5;
  cursor: pointer;
  font-size: 0.75rem;
  opacity: 0;
  padding: 0 2px;
  transition: color 0.2s, opacity 0.2s;

  ${() => FavoriteHeader}:hover & {
    opacity: 1;
  }

  &:hover {
    color: #8b6914;
  }
`;

export const Quantity = styled.span`
  color: #8a8780;
  font-size: 0.8rem;
  font-style: italic;
`;

export const CalorieBadge = styled.span`
  background: transparent;
  border: 1px solid #d4d1c9;
  border-radius: 20px;
  color: #5a5750;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 3px 10px;
  white-space: nowrap;
`;

export const SourceBadge = styled.span<{ $source?: string }>`
  border: 1px solid ${props => props.$source === 'edamam' ? '#7a9ab0' : props.$source === 'manual' ? '#7a9e6e' : '#b3a060'};
  border-radius: 3px;
  color: ${props => props.$source === 'edamam' ? '#4a6a80' : props.$source === 'manual' ? '#4a6741' : '#7a6340'};
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.8px;
  padding: 1px 5px;
  text-transform: uppercase;
`;

export const CategoryTagWrapper = styled.div`
  position: relative;
`;

export const CategoryTag = styled.span<{ $category: string }>`
  background: ${props => getCategoryColor(props.$category).bg};
  border: 1px solid ${props => getCategoryColor(props.$category).accent};
  border-radius: 3px;
  color: ${props => getCategoryColor(props.$category).text};
  cursor: pointer;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.8px;
  padding: 2px 6px;
  text-transform: uppercase;
  transition: background 0.15s;
  white-space: nowrap;

  &:hover {
    background: ${props => getCategoryColor(props.$category).accent}22;
  }
`;

export const CategoryDropdown = styled.div`
  background: #fff;
  border: 1px solid #e8e6e1;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  left: 0;
  min-width: 170px;
  padding: 6px 0;
  position: absolute;
  top: calc(100% + 6px);
  z-index: 50;
`;

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#faf9f7' : 'transparent'};
  color: #3c3c3c;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  letter-spacing: 0.3px;
  padding: 8px 14px;
  transition: background 0.1s;

  &:hover {
    background: #f5f3ef;
  }
`;

export const CategorizeAllButton = styled.button`
  background: transparent;
  border: 1px solid #b3a060;
  border-radius: 6px;
  color: #7a6340;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  padding: 8px 18px;
  align-self: flex-start;
  transition: background 0.2s, color 0.2s;

  &:hover:not(:disabled) {
    background: #f5f0e8;
    color: #5a4a28;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const UnfavoriteButton = styled.button`
  background: none;
  border: none;
  color: #d4a843;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0 2px;
  transition: color 0.2s, transform 0.2s;

  &:hover:not(:disabled) {
    color: #c44;
    transform: scale(1.15);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const ChevronIcon = styled.span<{ $expanded?: boolean }>`
  color: #c0bdb5;
  display: inline-block;
  font-size: 0.7rem;
  transition: transform 0.25s ease;
  transform: rotate(${props => props.$expanded ? '180deg' : '0deg'});
`;

export const ExpandedContent = styled.div<{ $expanded?: boolean }>`
  max-height: ${props => props.$expanded ? '2000px' : '0'};
  opacity: ${props => props.$expanded ? 1 : 0};
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.2s ease;
`;

export const LabelWrapper = styled.div`
  padding: 0 18px 18px;
`;

export const LoadingText = styled.div`
  color: #8a8780;
  padding: 20px 0;
  text-align: center;
`;

export const EmptyText = styled.div`
  color: #8a8780;
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;

export const ErrorText = styled.div`
  background: #fdf2f0;
  border: 1px solid #e8c8c0;
  border-radius: 8px;
  color: #8b3a2a;
  padding: 12px;
  text-align: center;
`;

export const PhotoButtonRow = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 0 18px 14px;
`;

export const PhotoButton = styled.button`
  background: #6b6860;
  border: none;
  border-radius: 6px;
  color: white;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 8px 16px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: #5a5750;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const UploadingText = styled.span`
  color: #8a8780;
  font-size: 0.8rem;
  font-style: italic;
`;
