import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const NewMealButton = styled.button`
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
  background: #FDFAF8;
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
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

  input {
    background: #FDFAF8;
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
`;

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

export const AutocompleteWrapper = styled.div`
  flex: 2;
  position: relative;

  input {
    width: 100%;
  }
`;

export const Dropdown = styled.ul`
  background: #FDFAF8;
  border: 1px solid #D4C8E0;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  left: 0;
  list-style: none;
  margin: 4px 0 0;
  max-height: 240px;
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
  justify-content: space-between;
  padding: 8px 14px;
  transition: background 0.15s;

  &:hover {
    background: #d6f5e8;
  }

  span:first-child {
    color: #1e293b;
    font-weight: 500;
  }

  span:last-child {
    color: #64748b;
    font-size: 0.8rem;
  }
`;

export const DropdownItemMeta = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;

  span {
    color: #64748b;
    font-size: 0.8rem;
  }
`;

export const DropdownEmpty = styled.li`
  color: #94a3b8;
  font-size: 0.85rem;
  padding: 10px 14px;
  text-align: center;
`;

export const RemoveButton = styled.button`
  background: none;
  border: 1px solid #e0c8c0;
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

export const MealCard = styled.div`
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;

export const MealHeader = styled.div`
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

export const MealName = styled.span`
  color: #1e293b;
  flex: 1;
  font-size: 1rem;
  font-weight: 600;
`;

export const MealMeta = styled.span`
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

export const MealDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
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
  padding: 0;
`;

export const IngredientItem = styled.li`
  align-items: center;
  color: #1e293b;
  display: flex;
  font-size: 0.9rem;
  gap: 8px;

  span {
    color: #64748b;
    font-style: italic;
  }
`;

export const IngredientCalorieBadge = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.7rem;
  font-style: normal !important;
  font-weight: 600;
  margin-left: 4px;
  padding: 1px 8px;
  white-space: nowrap;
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
  background: ${props => props.$highlight ? '#f0f7f0' : '#ffffff'};
  border: ${props => props.$highlight ? '2px solid #a7f3d0' : '1px solid #E0D8EC'};
  border-radius: 12px;
  margin: 6px 0 12px;
  overflow: hidden;
`;

export const NutritionCardHeader = styled.div`
  align-items: center;
  background: #f8f9fa;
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
  border-top: 1px solid #E0D8EC;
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


export const MealCalorieBadge = styled.span`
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
