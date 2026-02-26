import styled from 'styled-components';

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Frutas: { bg: '#fef3c7', text: '#92400e' },
  Vegetais: { bg: '#dcfce7', text: '#16a34a' },
  'Grãos': { bg: '#fef3c7', text: '#78350f' },
  'Proteínas': { bg: '#fee2e2', text: '#991b1b' },
  'Laticínios': { bg: '#e0f2fe', text: '#0369a1' },
  Industrializado: { bg: '#f3e8ff', text: '#7c3aed' },
  Bebidas: { bg: '#cffafe', text: '#0e7490' },
  Doces: { bg: '#fce7f3', text: '#9d174d' },
  Gorduras: { bg: '#fef9c3', text: '#854d0e' },
  Outros: { bg: '#f3f4f6', text: '#374151' },
};

function getCategoryColor(cat: string) {
  return CATEGORY_COLORS[cat] || CATEGORY_COLORS.Outros;
}

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`;

export const CategoryHeader = styled.h3<{ $category: string }>`
  color: ${props => getCategoryColor(props.$category).text};
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin: 0;
  padding: 4px 4px 0;
  text-transform: uppercase;
`;

export const ListCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  overflow: visible;
`;

export const FavoriteRow = styled.div`
  &:not(:last-child) {
    border-bottom: 1px solid #e5e7eb;
  }

  &:first-child > div:first-child {
    border-radius: 16px 16px 0 0;
  }

  &:last-child > div:first-child {
    border-radius: 0 0 16px 16px;
  }

  &:only-child > div:first-child {
    border-radius: 16px;
  }
`;

export const FavoriteHeader = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  transition: background 0.15s;

  &:hover {
    background: #f9fafb;
  }
`;

export const FoodName = styled.span`
  color: #333;
  flex: 1;
  font-weight: 600;
  font-size: 0.95rem;
`;

export const FoodNameEditForm = styled.form`
  align-items: center;
  display: inline-flex;
  flex: 1;
  gap: 4px;
`;

export const FoodNameInput = styled.input`
  border: 1px solid #8b5cf6;
  border-radius: 4px;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  padding: 2px 6px;
  width: 100%;
`;

export const FoodNameEditBtn = styled.button`
  background: #8b5cf6;
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 4px 8px;
  white-space: nowrap;
`;

export const EditIcon = styled.button`
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 0 2px;
  transition: color 0.2s;

  &:hover {
    color: #8b5cf6;
  }
`;

export const Quantity = styled.span`
  color: #666;
  font-size: 0.85rem;
`;

export const CalorieBadge = styled.span`
  background: #dcfce7;
  border-radius: 12px;
  color: #16a34a;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 4px 10px;
  white-space: nowrap;
`;

export const SourceBadge = styled.span<{ $source?: string }>`
  background: ${props => props.$source === 'edamam' ? '#e0f2fe' : props.$source === 'manual' ? '#dcfce7' : '#fef3c7'};
  border-radius: 4px;
  color: ${props => props.$source === 'edamam' ? '#0369a1' : props.$source === 'manual' ? '#16a34a' : '#92400e'};
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 2px 6px;
  text-transform: uppercase;
`;

export const CategoryTagWrapper = styled.div`
  position: relative;
`;

export const CategoryTag = styled.span<{ $category: string }>`
  background: ${props => getCategoryColor(props.$category).bg};
  border-radius: 4px;
  color: ${props => getCategoryColor(props.$category).text};
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 2px 6px;
  text-transform: uppercase;
  transition: opacity 0.15s;
  white-space: nowrap;

  &:hover {
    opacity: 0.75;
  }
`;

export const CategoryDropdown = styled.div`
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  left: 0;
  min-width: 160px;
  padding: 4px 0;
  position: absolute;
  top: calc(100% + 4px);
  z-index: 50;
`;

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#f3f4f6' : 'transparent'};
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 8px 12px;

  &:hover {
    background: #f3f4f6;
  }
`;

export const CategorizeAllButton = styled.button`
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 10px 20px;
  align-self: flex-start;

  &:hover:not(:disabled) {
    opacity: 0.85;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

export const UnfavoriteButton = styled.button`
  background: none;
  border: none;
  color: #f59e0b;
  cursor: pointer;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0 4px;
  transition: color 0.2s, transform 0.2s;

  &:hover:not(:disabled) {
    color: #ef4444;
    transform: scale(1.2);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const ChevronIcon = styled.span<{ $expanded?: boolean }>`
  color: #999;
  display: inline-block;
  font-size: 0.8rem;
  transition: transform 0.2s;
  transform: rotate(${props => props.$expanded ? '180deg' : '0deg'});
`;

export const ExpandedContent = styled.div<{ $expanded?: boolean }>`
  max-height: ${props => props.$expanded ? '2000px' : '0'};
  opacity: ${props => props.$expanded ? 1 : 0};
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.2s ease;
`;

export const LabelWrapper = styled.div`
  padding: 0 20px 20px;
`;

export const LoadingText = styled.div`
  color: rgba(255, 255, 255, 0.8);
  padding: 20px 0;
  text-align: center;
`;

export const EmptyText = styled.div`
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;

export const ErrorText = styled.div`
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
  color: #c00;
  padding: 12px;
  text-align: center;
`;

export const PhotoButtonRow = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 0 20px 16px;
`;

export const PhotoButton = styled.button`
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 8px 16px;
  white-space: nowrap;

  &:hover:not(:disabled) {
    opacity: 0.85;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

export const UploadingText = styled.span`
  color: #7c3aed;
  font-size: 0.85rem;
`;
