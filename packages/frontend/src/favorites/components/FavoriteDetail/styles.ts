import styled from 'styled-components';
import { getCategoryColor } from '../../styles';

// Compartilhados com o resto da feature
export { AltQtyCancelBtn, FoodNameEditBtn, ImagePreview } from '../../styles';

export const AltQtyButton = styled.button`
  background: transparent;
  border: 1px dashed var(--border-strong);
  border-radius: 10px;
  color: var(--text-soft);
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  padding: 6px 14px;
  transition: background 0.2s;

  &:hover {
    background: var(--primary-soft);
    border-color: var(--primary);
    color: var(--primary);
  }
`;

export const AltQtyForm = styled.form`
  align-items: center;
  display: flex;
  gap: 6px;
`;

export const CategoryDropdown = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  left: 0;
  max-height: 280px;
  max-width: 200px;
  min-width: 170px;
  overflow-y: auto;
  padding: 6px 0;
  position: absolute;
  top: calc(100% + 6px);
  z-index: 50;
`;

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#EDE7F5' : 'transparent'};
  color: #334155;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  letter-spacing: 0.3px;
  padding: 8px 14px;
  transition: background 0.1s;

  &:hover {
    background: var(--surface-alt);
  }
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

export const CategoryTagWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  position: relative;
`;

export const DetailBrand = styled.p`
  color: var(--text-faint);
  cursor: pointer;
  font-size: 0.78rem;
  font-style: italic;
  letter-spacing: 0.2px;
  margin: 0 0 6px 0;
  padding: 0 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const DetailBrandInput = styled.input`
  border: 1px solid var(--primary-border);
  border-radius: 10px;
  color: var(--text-faint);
  font-size: 0.78rem;
  font-style: italic;
  letter-spacing: 0.2px;
  padding: 3px 10px;
  text-align: center;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    color: var(--text);
    font-style: normal;
    outline: none;
  }

  &::placeholder {
    color: #cbd5e1;
  }
`;

export const DetailEditHint = styled.span`
  color: var(--text-faint);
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

export const DetailFoodImage = styled.img`
  border: 3px solid var(--border);
  border-radius: 50%;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: block;
  height: 160px;
  object-fit: cover;
  width: 160px;
`;

export const DetailFoodImageEditBtn = styled.button`
  align-items: center;
  background: rgba(255, 255, 255, 0.92);
  border: 1.5px solid var(--border);
  border-radius: 50%;
  bottom: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
  color: var(--primary);
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  height: 30px;
  justify-content: center;
  position: absolute;
  right: 6px;
  transition: background 0.15s, border-color 0.15s;
  width: 30px;

  &:hover {
    background: var(--primary-soft);
    border-color: var(--primary);
  }
`;

export const DetailFoodImagePlaceholder = styled.div<{ $loading?: boolean }>`
  align-items: center;
  border: 2px dashed var(--border-strong);
  border-radius: 50%;
  color: var(--text-faint);
  cursor: ${({ $loading }) => ($loading ? 'default' : 'pointer')};
  display: flex;
  font-size: 1.8rem;
  height: 160px;
  justify-content: center;
  transition: border-color 0.2s, background 0.2s;
  width: 160px;

  &:hover {
    background: ${({ $loading }) => ($loading ? 'transparent' : '#FBF0F3')};
    border-color: ${({ $loading }) => ($loading ? '#D4C8E0' : '#C05470')};
    color: ${({ $loading }) => ($loading ? '#94a3b8' : '#C05470')};
  }
`;

export const DetailFoodImageWrapper = styled.div`
  flex-shrink: 0;
  position: relative;
`;

export const DetailHeader = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
`;

export const DetailMeta = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
`;

export const DetailNameInput = styled.input`
  border: 1px solid var(--primary-border);
  border-radius: 10px;
  font-size: 1.2rem;
  font-weight: 600;
  padding: 4px 10px;
  text-align: center;
  text-transform: lowercase;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }
`;

export const DetailQuantity = styled.span`
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.9rem;
  font-style: italic;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const DetailTitle = styled.h3`
  color: var(--text);
  cursor: pointer;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  text-align: center;
  text-transform: lowercase;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const DetailTitleRow = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: center;
`;

export const FoodNameEditForm = styled.form`
  align-items: center;
  display: inline-flex;
  flex: 1;
  gap: 4px;
`;

export const FoodNameInput = styled.input`
  border: 1px solid var(--primary-border);
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 3px 8px;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }
`;

export const QtyError = styled.p`
  color: #dc2626;
  font-size: 0.72rem;
  margin: 4px 0 0;
`;

export const SourceBadge = styled.span<{ $source?: string }>`
  border: 1px solid ${props => props.$source === 'edamam' ? '#93c5fd' : props.$source === 'manual' ? '#86efac' : '#D4C8E0'};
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

export const UnfavoriteButton = styled.button`
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0 2px;
  transition: color 0.2s, transform 0.2s;

  &:hover:not(:disabled) {
    color: var(--danger);
    transform: scale(1.15);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;
