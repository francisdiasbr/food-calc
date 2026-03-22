import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const NewRecipeButton = styled.button`
  align-self: flex-start;
  background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 12px 24px;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.9;
  }
`;

export const ModalOverlay = styled.div`
  align-items: flex-start;
  background: rgba(15, 23, 42, 0.5);
  bottom: 0;
  display: flex;
  justify-content: center;
  left: 0;
  overflow-y: auto;
  padding: 40px 16px;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 200;
`;

export const ModalBox = styled.div`
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  gap: 0;
  max-width: 560px;
  padding: 0;
  width: 100%;
`;

export const ModalHeader = styled.div`
  align-items: center;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  padding: 20px 24px;
`;

export const ModalTitle = styled.h3`
  color: #1e293b;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
`;

export const ModalClose = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 1.4rem;
  line-height: 1;
  padding: 0 4px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
`;

export const FormTitle = styled.h3`
  color: #1e293b;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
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
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-family: inherit;
    font-size: 0.9rem;
    padding: 10px 14px;
    transition: border-color 0.2s;

    &:focus {
      border-color: #6366f1;
      outline: none;
    }
  }

  textarea {
    min-height: 120px;
    resize: vertical;
  }
`;

/* --- Selected Ingredients --- */

export const SelectedItem = styled.div`
  align-items: center;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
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
  color: #1e293b;
  font-size: 0.9rem;
  font-weight: 500;
`;

export const SelectedItemQty = styled.span`
  color: #64748b;
  cursor: pointer;
  font-size: 0.8rem;
  font-style: italic;

  &:hover {
    color: #6366f1;
    text-decoration: underline;
  }
`;

export const EditQtyInput = styled.input`
  border: 1px solid #6366f1;
  border-radius: 4px;
  font-family: inherit;
  font-size: 0.8rem;
  padding: 2px 6px;
  width: 80px;

  &:focus {
    outline: none;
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
  border-radius: 6px;
  color: #ef4444;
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
  background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 12px 28px;
  transition: opacity 0.2s;

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const RecipeCard = styled.div`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
`;

export const RecipeHeader = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 12px;
  padding: 16px 18px;
  transition: background 0.2s;

  &:hover {
    background: #f8fafc;
  }
`;

export const RecipeName = styled.span`
  color: #1e293b;
  flex: 1;
  font-size: 1rem;
  font-weight: 600;
`;

export const RecipeMeta = styled.span`
  color: #64748b;
  font-size: 0.8rem;
`;

export const EditButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #6366f1;
  }
`;

export const DeleteButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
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
  border-top: ${props => props.$expanded ? '1px solid #e2e8f0' : 'none'};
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

export const SectionTitle = styled.h4`
  border-bottom: 1px solid #e2e8f0;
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
  padding: 0;
`;

export const IngredientItem = styled.li`
  color: #1e293b;
  font-size: 0.9rem;

  span {
    color: #64748b;
    font-style: italic;
  }
`;

export const Instructions = styled.p`
  color: #1e293b;
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 0;
  white-space: pre-wrap;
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

export const NutritionCard = styled.div<{ $highlight?: boolean }>`
  background: ${props => props.$highlight ? '#ecfdf5' : '#f8fafc'};
  border: ${props => props.$highlight ? '2px solid #a7f3d0' : '1px solid #e2e8f0'};
  border-radius: 8px;
  margin: 6px 0 12px;
  overflow: hidden;
`;

export const NutritionCardHeader = styled.div`
  align-items: center;
  background: #f1f5f9;
  display: flex;
  justify-content: space-between;
  padding: 10px 14px;
`;

export const NutritionCardTitle = styled.span`
  color: #1e293b;
  font-size: 0.85rem;
  font-weight: 600;
`;

export const NutritionCardCalories = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  white-space: nowrap;
`;

export const NutritionCardBody = styled.div`
  display: flex;
  flex-direction: column;
  padding: 8px 14px;
`;

export const NutrientRow = styled.div<{ $indent?: boolean; $bold?: boolean }>`
  align-items: baseline;
  border-top: 1px solid #e2e8f0;
  color: #1e293b;
  display: flex;
  font-size: 0.8rem;
  font-weight: ${props => props.$bold ? '600' : '400'};
  justify-content: space-between;
  padding: 3px 0;
  padding-left: ${props => props.$indent ? '14px' : '0'};

  &:first-child {
    border-top: none;
  }

  span:last-child {
    color: #64748b;
    white-space: nowrap;
  }
`;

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
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.10);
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
    background: #f1f5f9;
  }
`;

export const DropdownItemMeta = styled.span`
  color: #64748b;
  display: flex;
  flex-shrink: 0;
  font-size: 0.8rem;
  gap: 8px;
`;

export const DropdownEmpty = styled.li`
  color: #94a3b8;
  font-size: 0.85rem;
  padding: 8px 14px;
`;

export const CategoryBadgeWrapper = styled.div`
  position: relative;
`;

export const CategoryBadge = styled.span<{ $hasCategory?: boolean }>`
  background: ${props => props.$hasCategory ? '#ede9fe' : '#f1f5f9'};
  border: 1px solid ${props => props.$hasCategory ? '#c4b5fd' : '#e2e8f0'};
  border-radius: 20px;
  color: ${props => props.$hasCategory ? '#5b21b6' : '#94a3b8'};
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 2px 10px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover {
    background: ${props => props.$hasCategory ? '#ddd6fe' : '#e2e8f0'};
  }
`;

export const CategoryDropdown = styled.div`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.10);
  left: 0;
  max-height: 220px;
  overflow-y: auto;
  padding: 4px 0;
  position: absolute;
  top: calc(100% + 4px);
  z-index: 50;
  min-width: 140px;
`;

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#ede9fe' : 'transparent'};
  color: ${props => props.$active ? '#5b21b6' : '#1e293b'};
  cursor: pointer;
  font-size: 0.82rem;
  padding: 7px 14px;
  transition: background 0.15s;

  &:hover {
    background: #f1f5f9;
  }
`;

export const RecipeCalorieBadge = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  white-space: nowrap;
`;
