import styled from 'styled-components';

const CATEGORY_COLORS: Record<string, { bg: string; text: string; accent: string }> = {
  Frutas: { bg: '#fef9c3', text: '#854d0e', accent: '#eab308' },
  Vegetais: { bg: '#dcfce7', text: '#166534', accent: '#22c55e' },
  Cereais: { bg: '#fef3c7', text: '#92400e', accent: '#f59e0b' },
  Refinados: { bg: '#f5f0e6', text: '#78350f', accent: '#d97706' },
  'Grãos': { bg: '#fefce8', text: '#713f12', accent: '#ca8a04' },
  'Proteínas': { bg: '#fee2e2', text: '#991b1b', accent: '#ef4444' },
  'Laticínios': { bg: '#dbeafe', text: '#1e40af', accent: '#3b82f6' },
  Industrializado: { bg: '#ede9fe', text: '#5b21b6', accent: '#8b5cf6' },
  'Fast Food': { bg: '#ffedd5', text: '#9a3412', accent: '#f97316' },
  Bebidas: { bg: '#cffafe', text: '#155e75', accent: '#06b6d4' },
  Doces: { bg: '#fce7f3', text: '#9d174d', accent: '#ec4899' },
  Gorduras: { bg: '#fef9c3', text: '#854d0e', accent: '#ca8a04' },
  Receitas: { bg: '#ffedd5', text: '#9a3412', accent: '#ea580c' },
  Outros: { bg: '#f1f5f9', text: '#475569', accent: '#94a3b8' },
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
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  font-weight: 600;
  gap: 8px;
  letter-spacing: 0.5px;
  margin: 0 0 8px;
  padding: 0 2px 6px;
  text-transform: uppercase;
  user-select: none;

  &:hover {
    opacity: 0.8;
  }

  &::before {
    background: ${props => getCategoryColor(props.$category).accent};
    border-radius: 50%;
    content: '';
    display: inline-block;
    height: 8px;
    width: 8px;
  }
`;

export const DragHandle = styled.span`
  color: #94a3b8;
  cursor: grab;
  font-size: 0.9rem;
  line-height: 1;
  padding: 0 2px;
  touch-action: none;
  user-select: none;
  transition: color 0.2s;

  &:hover {
    color: #6366f1;
  }

  &:active {
    cursor: grabbing;
  }
`;

export const CategoryChevron = styled.span<{ $collapsed?: boolean }>`
  color: inherit;
  display: inline-block;
  font-size: 0.55rem;
  transition: transform 0.2s ease;
  transform: rotate(${props => props.$collapsed ? '-90deg' : '0deg'});
`;

export const CategoryCount = styled.span`
  background: rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  font-size: 0.7rem;
  font-weight: 700;
  margin-left: auto;
  padding: 1px 8px;
`;

export const ListCard = styled.div<{ $category?: string }>`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  overflow: visible;
`;

export const FavoriteRow = styled.div`
  &:not(:last-child) {
    border-bottom: 1px solid #f1f5f9;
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

export const FavoriteHeader = styled.div<{ $foodImage?: string; $selected?: boolean }>`
  align-items: center;
  background: ${props => props.$selected ? '#eef2ff' : 'transparent'};
  border-left: 3px solid ${props => props.$selected ? '#6366f1' : 'transparent'};
  cursor: pointer;
  display: flex;
  gap: 10px;
  padding: 8px 18px;
  position: relative;
  overflow: hidden;
  transition: background 0.2s, border-color 0.2s;

  &:hover {
    background: ${props => props.$selected ? '#eef2ff' : '#f8fafc'};
  }

  ${props => props.$foodImage ? `
    &::before,
    &::after {
      content: '';
      position: absolute;
      top: -10%;
      width: 35%;
      height: 120%;
      background-image: url(${props.$foodImage});
      background-size: cover;
      background-position: center;
      opacity: 0;
      transition: opacity 0.35s ease;
      pointer-events: none;
      z-index: 0;
    }

    &::before {
      left: 0;
      mask-image: linear-gradient(to right, rgba(0,0,0,0.18) 0%, transparent 100%);
      -webkit-mask-image: linear-gradient(to right, rgba(0,0,0,0.18) 0%, transparent 100%);
    }

    &::after {
      right: 0;
      mask-image: linear-gradient(to left, rgba(0,0,0,0.18) 0%, transparent 100%);
      -webkit-mask-image: linear-gradient(to left, rgba(0,0,0,0.18) 0%, transparent 100%);
    }

    &:hover::before,
    &:hover::after {
      opacity: 1;
    }
  ` : ''}

  & > * {
    position: relative;
    z-index: 1;
  }
`;

export const ExpandedRow = styled.div`
  align-items: center;
  display: flex;
  gap: 24px;
`;

export const FoodImageCircle = styled.img`
  aspect-ratio: 1;
  border: 3px solid #e2e8f0;
  border-radius: 50%;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
  object-fit: cover;
  width: clamp(100px, 20vw, 180px);
`;

export const FoodName = styled.span`
  color: #1e293b;
  flex: 1;
  font-size: 0.9rem;
  font-weight: 500;
  letter-spacing: 0.2px;
  text-transform: lowercase;
`;

export const FoodNameEditForm = styled.form`
  align-items: center;
  display: inline-flex;
  flex: 1;
  gap: 4px;
`;

export const FoodNameInput = styled.input`
  border: 1px solid #818cf8;
  border-radius: 4px;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 3px 8px;
  width: 100%;

  &:focus {
    border-color: #6366f1;
    outline: none;
  }
`;

export const FoodNameEditBtn = styled.button`
  background: #4f46e5;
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
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.75rem;
  opacity: 0;
  padding: 0 2px;
  transition: color 0.2s, opacity 0.2s;

  ${() => FavoriteHeader}:hover & {
    opacity: 1;
  }

  &:hover {
    color: #6366f1;
  }
`;

export const Quantity = styled.span`
  color: #64748b;
  font-size: 0.8rem;
  font-style: italic;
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

// Nutri-Score official design
export const NUTRI_GRADE_FULL: Record<string, string> = {
  A: '#2e7d32',
  B: '#7cb342',
  C: '#f9a825',
  D: '#ef6c00',
  E: '#c62828',
};
export const NUTRI_GRADE_LIGHT: Record<string, string> = {
  A: '#c8e6c9',
  B: '#dcedc8',
  C: '#fff9c4',
  D: '#ffe0b2',
  E: '#ffcdd2',
};

export const NutriScoreScale = styled.span`
  align-items: flex-end;
  display: inline-flex;
  gap: 2px;
`;

export const NutriSegment = styled.span<{ $grade: string; $active: boolean }>`
  align-items: center;
  background: ${p => p.$active
    ? (NUTRI_GRADE_FULL[p.$grade] ?? '#999')
    : (NUTRI_GRADE_LIGHT[p.$grade] ?? '#ddd')};
  border-radius: ${p => p.$active ? '5px' : '3px'};
  color: ${p => p.$active ? '#fff' : 'rgba(0,0,0,0.35)'};
  display: inline-flex;
  font-size: ${p => p.$active ? '0.78rem' : '0.6rem'};
  font-weight: 900;
  height: ${p => p.$active ? '24px' : '17px'};
  justify-content: center;
  letter-spacing: 0;
  width: ${p => p.$active ? '20px' : '14px'};
`;

export const NutriScoreValue = styled.span`
  color: #64748b;
  font-size: 0.65rem;
  font-weight: 600;
  margin-left: 4px;
  white-space: nowrap;
`;

export const NutriScoreBadge = styled.span`
  background: #eef2ff;
  border: 1px solid #c7d2fe;
  border-radius: 20px;
  color: #3730a3;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 3px 10px;
  white-space: nowrap;
`;

export const SourceBadge = styled.span<{ $source?: string }>`
  border: 1px solid ${props => props.$source === 'edamam' ? '#93c5fd' : props.$source === 'manual' ? '#86efac' : '#cbd5e1'};
  border-radius: 3px;
  color: ${props => props.$source === 'edamam' ? '#1e40af' : props.$source === 'manual' ? '#166534' : '#475569'};
  display: inline-flex;
  align-items: center;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.8px;
  line-height: 1;
  padding: 2px 6px;
  text-transform: uppercase;
`;

export const CategoryTagWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  position: relative;
`;

export const CategoryTag = styled.span<{ $category: string }>`
  background: ${props => getCategoryColor(props.$category).bg};
  border: 1px solid ${props => getCategoryColor(props.$category).accent}44;
  border-radius: 3px;
  color: ${props => getCategoryColor(props.$category).text};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.8px;
  line-height: 1;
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
  border: 1px solid #e2e8f0;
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
  background: ${props => props.$active ? '#f1f5f9' : 'transparent'};
  color: #334155;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  letter-spacing: 0.3px;
  padding: 8px 14px;
  transition: background 0.1s;

  &:hover {
    background: #f1f5f9;
  }
`;

export const UnfavoriteButton = styled.button`
  background: none;
  border: none;
  color: #6366f1;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0 2px;
  transition: color 0.2s, transform 0.2s;

  &:hover:not(:disabled) {
    color: #ef4444;
    transform: scale(1.15);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const ChevronIcon = styled.span<{ $expanded?: boolean }>`
  color: #94a3b8;
  display: inline-block;
  font-size: 0.7rem;
  transition: transform 0.25s ease;
  transform: rotate(${props => props.$expanded ? '180deg' : '0deg'});
`;

export const ExpandedContent = styled.div<{ $expanded?: boolean }>`
  max-height: ${props => props.$expanded ? '2000px' : '0'};
  opacity: ${props => props.$expanded ? 1 : 0};
  overflow: ${props => props.$expanded ? 'visible' : 'hidden'};
  transition: max-height 0.3s ease, opacity 0.2s ease;
`;

export const ExpandedCategoryRow = styled.div`
  padding: 12px 18px 0;
`;

export const LabelWrapper = styled.div`
  padding: 0 18px 18px;
`;

export const LoadingText = styled.div`
  color: #64748b;
  padding: 20px 0;
  text-align: center;
`;

export const EmptyText = styled.div`
  color: #64748b;
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;

export const ErrorText = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #991b1b;
  padding: 12px;
  text-align: center;
`;

export const AddManualButton = styled.button`
  align-items: center;
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  display: inline-flex;
  font-size: 16px;
  font-weight: 600;
  justify-content: center;
  line-height: 1;
  padding: 12px 24px;
  transition: opacity 0.2s;
  white-space: nowrap;

  &:hover {
    opacity: 0.9;
  }
`;

export const PhotoButton = styled.button`
  align-items: center;
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  display: inline-flex;
  font-size: 16px;
  font-weight: 600;
  justify-content: center;
  line-height: 1;
  padding: 12px 16px;
  transition: opacity 0.2s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.8;
  }
`;

/* --- Master-Detail Layout --- */

export const MasterDetail = styled.div`
  display: flex;
  gap: 24px;
  align-items: flex-start;

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

export const MasterList = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 24px;
  min-width: 0;
`;

export const DetailPanel = styled.div<{ $visible?: boolean }>`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  flex-shrink: 0;
  max-height: calc(100vh - 140px);
  overflow-y: auto;
  padding: 24px;
  position: sticky;
  top: 140px;
  width: 420px;

  @media (max-width: 900px) {
    display: ${props => props.$visible ? 'block' : 'none'};
    position: static;
    width: 100%;
  }
`;

export const DetailEmpty = styled.div`
  color: #94a3b8;
  font-size: 0.9rem;
  font-style: italic;
  padding: 40px 0;
  text-align: center;
`;

export const DetailHeader = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
`;

export const DetailFoodImage = styled.img`
  border: 3px solid #e2e8f0;
  border-radius: 50%;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  height: 160px;
  object-fit: cover;
  width: 160px;
`;

export const DetailTitleRow = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: center;
`;

export const DetailTitle = styled.h3`
  color: #1e293b;
  cursor: pointer;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  text-align: center;
  text-transform: lowercase;
  transition: color 0.2s;

  &:hover {
    color: #6366f1;
  }
`;

export const DetailQuantity = styled.span`
  color: #64748b;
  cursor: pointer;
  font-size: 0.9rem;
  font-style: italic;
  transition: color 0.2s;

  &:hover {
    color: #6366f1;
  }
`;

export const DetailEditHint = styled.span`
  color: #94a3b8;
  font-size: 0.75rem;
  font-style: normal;
  margin-left: 6px;
  opacity: 0;
  transition: opacity 0.2s;

  ${() => DetailTitle}:hover &,
  ${() => DetailQuantity}:hover & {
    opacity: 1;
  }
`;

export const DetailNameInput = styled.input`
  border: 1px solid #818cf8;
  border-radius: 6px;
  font-size: 1.2rem;
  font-weight: 600;
  padding: 4px 10px;
  text-align: center;
  text-transform: lowercase;
  width: 100%;

  &:focus {
    border-color: #6366f1;
    outline: none;
  }
`;

export const DetailMeta = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
`;

export const AltQtyButton = styled.button`
  background: transparent;
  border: 1px dashed #cbd5e1;
  border-radius: 6px;
  color: #475569;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  padding: 6px 14px;
  transition: background 0.2s;

  &:hover {
    background: #eef2ff;
    border-color: #6366f1;
    color: #4f46e5;
  }
`;

export const AltQtyForm = styled.form`
  align-items: center;
  display: flex;
  gap: 6px;
`;

export const AltQtyCancelBtn = styled.button`
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  font-size: 0.75rem;

  &:hover {
    color: #ef4444;
  }
`;

export const FilterBar = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  position: relative;
`;

export const FilterInput = styled.input`
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  color: #1e293b;
  flex: 1;
  font-size: 0.85rem;
  outline: none;
  padding: 6px 32px 6px 10px;
  transition: border-color 0.15s;

  &:focus {
    border-color: #6366f1;
  }

  &::placeholder {
    color: #94a3b8;
  }
`;

export const FilterClear = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0;
  position: absolute;
  right: 8px;

  &:hover {
    color: #475569;
  }
`;

export const Toast = styled.div`
  align-items: center;
  background: #1e293b;
  border-radius: 8px;
  top: 32px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  color: white;
  display: flex;
  font-size: 0.9rem;
  font-weight: 500;
  gap: 12px;
  justify-content: space-between;
  left: 50%;
  padding: 12px 20px;
  position: fixed;
  transform: translateX(-50%);
  z-index: 1000;
`;

export const ToastClose = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0;

  &:hover {
    color: white;
  }
`;
