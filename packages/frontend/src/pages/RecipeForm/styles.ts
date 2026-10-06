import styled from 'styled-components';
import * as ui from '../../components/ui';

export const Container = ui.PageContainer;

export const NewRecipeButton = styled.button`
  align-self: flex-start;
  background: var(--primary);
  border: none;
  border-radius: 24px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 12px 24px;
  transition: background 0.2s;

  &:hover {
    background: #A84560;
  }
`;

export const ModalOverlay = styled.div`
  align-items: center;
  background: rgba(15, 23, 42, 0.5);
  bottom: 0;
  display: flex;
  justify-content: center;
  left: 0;
  padding: 24px 16px;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 200;
`;

export const ModalBox = styled.div`
  background: var(--surface);
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 48px);
  max-width: 560px;
  padding: 0;
  width: 100%;
`;

export const ModalHeader = styled.div`
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  padding: 20px 24px;
`;

export const ModalTitle = ui.PanelTitle;

export const ModalClose = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 1.4rem;
  line-height: 1;
  padding: 0 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--danger);
  }
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  padding: 24px;
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    color: #5a5750;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  input, textarea {
    background: var(--surface);
    border: 1px solid var(--border-strong);
    border-radius: 12px;
    font-family: inherit;
    font-size: 0.9rem;
    padding: 10px 14px;
    transition: border-color 0.2s;

    &:focus {
      border-color: var(--primary);
      outline: none;
    }
  }

  textarea {
    min-height: 120px;
    resize: vertical;
  }
`;

/* --- Recipe Image (form) --- */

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

/* --- Selected Ingredients --- */

export const SelectedItem = styled.div`
  align-items: center;
  background: #EDE8DF;
  border: 1px solid var(--border);
  border-radius: 12px;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 8px 12px;
`;

export const SelectedItemInfo = styled.div`
  align-items: center;
  display: flex;
  flex: 1;
  gap: 10px;
  min-width: 0;
`;

export const SelectedItemName = styled.span`
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 500;
`;

export const SelectedItemQty = styled.span`
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.8rem;
  font-style: italic;

  &:hover {
    color: var(--primary);
    text-decoration: underline;
  }
`;

export const IngredientCalorieBadge = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 2px 8px;
  white-space: nowrap;
`;

export const RemoveButton = styled.button`
  background: none;
  border: 1px solid #fecaca;
  border-radius: 10px;
  color: var(--danger);
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 6px 10px;
  transition: background 0.2s;

  &:hover {
    background: #fef2f2;
  }
`;

export const SubmitButton = styled.button`
  align-self: flex-start;
  background: var(--primary);
  border: none;
  border-radius: 24px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 12px 28px;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #A84560;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const RecipeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const RecipeCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;

export const RecipeHeader = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 12px;
  padding: 16px 18px;
  transition: background 0.2s;

  &:hover {
    background: #d6f5e8;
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

export const RecipeName = styled.span`
  color: var(--text);
  flex: 1;
  font-size: 1rem;
  font-weight: 600;
`;

export const RecipeMeta = styled.span`
  color: var(--text-muted);
  font-size: 0.8rem;
`;

export const EditButton = ui.EditButton;

export const DeleteButton = ui.DeleteButton;

export const ChevronIcon = ui.ChevronIcon;

export const ExpandedContent = styled.div<{ $expanded?: boolean }>`
  border-top: ${props => props.$expanded ? '1px solid var(--border)' : 'none'};
  max-height: ${props => props.$expanded ? '2000px' : '0'};
  opacity: ${props => props.$expanded ? 1 : 0};
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.2s ease;
`;

export const RecipeDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
`;

export const RecipeImage = styled.img`
  border: 1px solid var(--border);
  border-radius: 16px;
  display: block;
  max-height: 320px;
  object-fit: cover;
  width: 100%;
`;

export const SectionTitle = styled.h4`
  border-bottom: 1px solid var(--border);
  color: #5a5750;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1px;
  margin: 0;
  padding-bottom: 6px;
  text-transform: uppercase;
`;

export const IngredientList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  margin-top: 8px;
  padding: 0;
`;

export const IngredientItem = styled.li`
  color: var(--text);
  font-size: 0.9rem;

  span {
    color: var(--text-muted);
    font-style: italic;
  }
`;

export const Instructions = styled.p`
  color: var(--text);
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 8px 0 0;
  white-space: pre-wrap;
`;

export const EmptyText = ui.EmptyText;

export const ErrorText = ui.ErrorText;

export const NutritionCard = styled.div<{ $highlight?: boolean }>`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  margin: 6px 0 12px;
  overflow: hidden;
`;

export const NutritionCardHeader = styled.div`
  align-items: center;
  background: #f8f9fa;
  display: flex;
  gap: 10px;
  justify-content: space-between;
  padding: 10px 14px;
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

export const NutritionCardTitle = styled.span`
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 600;
`;

export const NutritionCardCalories = ui.CalorieBadge;

export const NutritionCardBody = ui.NutritionCardBody;

/* --- Autocomplete Dropdown --- */

export const AutocompleteWrapper = styled.div`
  position: relative;
  width: 100%;

  input {
    box-sizing: border-box;
    width: 100%;
  }
`;

export const Dropdown = styled.ul`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  left: 0;
  list-style: none;
  margin: 4px 0 0;
  max-height: 280px;
  overflow-y: auto;
  padding: 4px 0;
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 50;
`;

export const DropdownItem = styled.li`
  align-items: center;
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  gap: 10px;
  justify-content: space-between;
  padding: 8px 14px;
  transition: background 0.15s;

  &:hover {
    background: #d6f5e8;
  }
`;

export const DropdownItemMeta = styled.span`
  color: var(--text-muted);
  display: flex;
  flex-shrink: 0;
  font-size: 0.8rem;
  gap: 8px;
`;

export const DropdownEmpty = styled.li`
  color: var(--text-faint);
  font-size: 0.85rem;
  padding: 8px 14px;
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

export const CategoryOption = ui.CategoryOption;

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

export const RecipeCalorieBadge = ui.CalorieBadge;

export const Toast = styled.div<{ $visible?: boolean }>`
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 14px;
  top: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  color: #166534;
  font-size: 0.9rem;
  font-weight: 500;
  left: 50%;
  opacity: ${props => props.$visible ? 1 : 0};
  padding: 13px 22px;
  pointer-events: none;
  position: fixed;
  transform: ${props => props.$visible
    ? 'translateX(-50%) translateY(0)'
    : 'translateX(-50%) translateY(-10px)'};
  transition: opacity 0.25s ease, transform 0.25s ease;
  white-space: nowrap;
  z-index: 9999;
`;
