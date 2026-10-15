import styled from 'styled-components';

export const CategoryBadge = styled.span<{ $hasCategory?: boolean }>`
  background: ${props => props.$hasCategory ? '#FBF0F3' : '#EDE7F5'};
  border: 1px solid ${props => props.$hasCategory ? '#EFBDCA' : '#E0D8EC'};
  border-radius: 20px;
  color: ${props => props.$hasCategory ? '#8A3048' : '#94a3b8'};
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 2px 10px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover {
    background: ${props => props.$hasCategory ? '#F5D0DA' : '#E0D8EC'};
  }
`;

export const CategoryBadgeWrapper = styled.div`
  position: relative;
`;

export const Instructions = styled.p`
  color: var(--text);
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 8px 0 0;
  white-space: pre-wrap;
`;

export const RecipeImage = styled.img`
  border: 1px solid var(--border);
  border-radius: 16px;
  display: block;
  max-height: 320px;
  object-fit: cover;
  width: 100%;
`;

export const RecipeLink = styled.a`
  align-items: center;
  background: #fff1f2;
  border: 1px solid #fecdd3;
  border-radius: 8px;
  color: #9f1239;
  display: inline-flex;
  font-size: 0.85rem;
  font-weight: 500;
  gap: 6px;
  padding: 7px 14px;
  text-decoration: none;
  transition: background 0.15s;

  &:hover {
    background: #ffe4e6;
  }
`;

export const RecipeThumb = styled.img`
  border: 1px solid var(--border);
  border-radius: 10px;
  flex-shrink: 0;
  height: 40px;
  object-fit: cover;
  width: 40px;
`;

export const RecipeThumbPlaceholder = styled.span`
  align-items: center;
  background: #EDE8DF;
  border: 1px solid var(--border);
  border-radius: 10px;
  color: #A89F92;
  display: flex;
  flex-shrink: 0;
  font-size: 1rem;
  height: 40px;
  justify-content: center;
  width: 40px;
`;

export const ServingToggle = styled.div`
  background: var(--border);
  border-radius: 20px;
  display: flex;
  flex-shrink: 0;
  padding: 2px;
`;

export const ServingToggleBtn = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? '#ffffff' : 'transparent'};
  border: none;
  border-radius: 16px;
  box-shadow: ${props => props.$active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'};
  color: ${props => props.$active ? '#1e293b' : '#64748b'};
  cursor: pointer;
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 3px 10px;
  transition: all 0.15s;
  white-space: nowrap;
`;
