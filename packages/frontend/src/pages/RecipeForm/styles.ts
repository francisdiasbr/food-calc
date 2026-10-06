import styled from 'styled-components';
import * as ui from '../../components/ui';

// Só o que é exclusivo de Receitas; o restante vem de components/composition.

export const CategoryOption = ui.CategoryOption;

export const ImagePickerButton = styled.button`
  align-self: flex-start;
  background: var(--surface);
  border: 1px dashed var(--border-strong);
  border-radius: 12px;
  color: #5a5750;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 10px 18px;
  transition: border-color 0.2s, color 0.2s;

  &:hover {
    border-color: var(--primary);
    color: var(--primary);
  }
`;

export const ImagePreview = styled.div`
  align-self: flex-start;
  position: relative;
`;

export const ImagePreviewImage = styled.img`
  border: 1px solid var(--border);
  border-radius: 12px;
  display: block;
  height: 140px;
  object-fit: cover;
  width: 200px;
`;

export const ImagePreviewRemoveButton = styled.button`
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #fecaca;
  border-radius: 50%;
  color: var(--danger);
  cursor: pointer;
  font-size: 1rem;
  height: 26px;
  line-height: 1;
  position: absolute;
  right: -8px;
  top: -8px;
  transition: background 0.2s;
  width: 26px;

  &:hover {
    background: #fef2f2;
  }
`;

export const RecipeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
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

export const RecipeImage = styled.img`
  border: 1px solid var(--border);
  border-radius: 16px;
  display: block;
  max-height: 320px;
  object-fit: cover;
  width: 100%;
`;

export const Instructions = styled.p`
  color: var(--text);
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 8px 0 0;
  white-space: pre-wrap;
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

export const CategoryBadgeWrapper = styled.div`
  position: relative;
`;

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

export const CategoryDropdown = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  max-height: 220px;
  min-width: 140px;
  overflow-y: auto;
  padding: 4px 0;
  position: fixed;
  z-index: 300;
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
