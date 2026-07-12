import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const NewRecipeButton = styled.button`
  align-self: flex-start;
  background: #C05470;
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
  background: #ffffff;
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
  border-bottom: 1px solid #E0D8EC;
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
  overflow-y: auto;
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
    background: #ffffff;
    border: 1px solid #D4C8E0;
    border-radius: 12px;
    font-family: inherit;
    font-size: 0.9rem;
    padding: 10px 14px;
    transition: border-color 0.2s;

    &:focus {
      border-color: #C05470;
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
  background: #ffffff;
  border: 1px dashed #D4C8E0;
  border-radius: 12px;
  color: #5a5750;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 10px 18px;
  transition: border-color 0.2s, color 0.2s;

  &:hover {
    border-color: #C05470;
    color: #C05470;
  }
`;

export const ImagePreview = styled.div`
  align-self: flex-start;
  position: relative;
`;

export const ImagePreviewImage = styled.img`
  border: 1px solid #E0D8EC;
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
  color: #ef4444;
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
  border: 1px solid #E0D8EC;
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
    color: #C05470;
    text-decoration: underline;
  }
`;

export const EditQtyInput = styled.input`
  border: 1px solid #C05470;
  border-radius: 6px;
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
  border-radius: 10px;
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
  background: #C05470;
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

/* --- Category Grid --- */

export const CategoryToolbar = styled.div`
  display: flex;
`;

export const AddCategoryButton = styled.button`
  background: none;
  border: 1px dashed #C05470;
  border-radius: 20px;
  color: #C05470;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 7px 16px;
  transition: background 0.2s;

  &:hover {
    background: #FBF0F3;
  }
`;

export const NewCategoryForm = styled.form`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const NewCategoryInput = styled.input`
  background: #fff;
  border: 1px solid #D4C8E0;
  border-radius: 20px;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 7px 14px;

  &:focus {
    border-color: #C05470;
    outline: none;
  }
`;

export const NewCategorySelect = styled.select`
  background: #fff;
  border: 1px solid #D4C8E0;
  border-radius: 20px;
  color: #5a5750;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 7px 12px;

  &:focus {
    border-color: #C05470;
    outline: none;
  }
`;

export const NewCategoryButton = styled.button`
  background: #C05470;
  border: none;
  border-radius: 20px;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 8px 18px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const CancelButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.82rem;
  padding: 8px 6px;

  &:hover {
    color: #C05470;
  }
`;

export const CategoryDelete = styled.button`
  background: none;
  border: none;
  color: #cbd5e1;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 2px 6px;
  position: absolute;
  right: 8px;
  top: 8px;

  &:hover {
    color: #ef4444;
  }
`;

export const CategoryGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const CategoryGroupLabel = styled.h3`
  border-left: 2px solid #C05470;
  color: #8A3048;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  margin: 0;
  padding: 0 0 0 8px;
  text-transform: uppercase;
`;

export const CategoryGrid = styled.div`
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
`;

export const CategoryCard = styled.button`
  align-items: flex-start;
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-family: inherit;
  gap: 6px;
  padding: 18px;
  position: relative;
  text-align: left;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;

  &:hover {
    border-color: #EFBDCA;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }
`;

export const CategoryCardName = styled.span`
  color: #1e293b;
  font-size: 1rem;
  font-weight: 600;
`;

export const CategoryCardCount = styled.span`
  color: #64748b;
  font-size: 0.8rem;
`;

/* --- Category Detail Header --- */

export const CategoryHeader = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
`;

export const BackButton = styled.button`
  background: none;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  color: #5a5750;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 6px 14px;
  transition: background 0.2s, color 0.2s;

  &:hover {
    background: #EDE7F5;
    color: #C05470;
  }
`;

export const CategoryTitle = styled.h2`
  color: #1e293b;
  font-size: 1.15rem;
  font-weight: 600;
  margin: 0;
`;

export const RecipeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const RecipeCard = styled.div`
  background: #ffffff;
  border: 1px solid #E0D8EC;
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
  border: 1px solid #E0D8EC;
  border-radius: 10px;
  flex-shrink: 0;
  height: 40px;
  object-fit: cover;
  width: 40px;
`;

export const RecipeThumbPlaceholder = styled.span`
  align-items: center;
  background: #EDE8DF;
  border: 1px solid #E0D8EC;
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
    color: #C05470;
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
  border-top: ${props => props.$expanded ? '1px solid #E0D8EC' : 'none'};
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
  border: 1px solid #E0D8EC;
  border-radius: 16px;
  display: block;
  max-height: 320px;
  object-fit: cover;
  width: 100%;
`;

export const SectionTitle = styled.h4`
  border-bottom: 1px solid #E0D8EC;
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
  margin: 8px 0 0;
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
  border-radius: 12px;
  color: #991b1b;
  padding: 12px;
  text-align: center;
`;

export const NutritionCard = styled.div<{ $highlight?: boolean }>`
  background: #ffffff;
  border: 1px solid #E0D8EC;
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
  background: #E0D8EC;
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

export const NutrientRow = styled.div<{ $indent?: boolean; $bold?: boolean; $green?: boolean; $red?: boolean }>`
  align-items: baseline;
  border-top: 1px solid #E0D8EC;
  color: ${props => props.$red ? '#dc2626' : props.$green ? '#16a34a' : '#1e293b'};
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
    color: ${props => props.$red ? '#dc2626' : props.$green ? '#16a34a' : '#64748b'};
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
  background: #ffffff;
  border: 1px solid #E0D8EC;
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
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  max-height: 220px;
  min-width: 140px;
  overflow-y: auto;
  padding: 4px 0;
  position: fixed;
  z-index: 300;
`;

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#FBF0F3' : 'transparent'};
  color: ${props => props.$active ? '#8A3048' : '#1e293b'};
  cursor: pointer;
  font-size: 0.82rem;
  padding: 7px 14px;
  transition: background 0.15s;

  &:hover {
    background: #d6f5e8;
  }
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
