import styled from 'styled-components';

// Compartilhados com o resto da feature
export { AltQtyCancelBtn, CalorieAmount, CalorieLabel, CalorieRow, DvHeader, FoodNameEditBtn, Footer, Label, LabelTitle, MediumDivider, NutrientLabelTitleRow, NutrientLeft, NutrientRow, ServingInfo, ThickDivider, ThinDivider } from '../../styles';

export const AddNutrientRow = styled.div`
  align-items: center;
  border-top: 1px solid #e2e8f0;
  display: flex;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;

  select {
    border: 1px solid var(--border-strong);
    border-radius: 4px;
    color: var(--text-soft);
    flex: 1;
    font-family: inherit;
    font-size: 0.75rem;
    padding: 4px 6px;

    &:focus {
      border-color: var(--primary);
      outline: none;
    }
  }
`;

export const CalorieEditInput = styled.input`
  background: transparent;
  border: none;
  border-bottom: 1.5px solid var(--border-strong);
  color: var(--text);
  flex-shrink: 1;
  font-size: 2.2rem;
  font-weight: 900;
  line-height: 1;
  min-width: 60px;
  text-align: right;
  width: 150px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    display: none;
  }
`;

export const NutrientEditCompositionGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;

  label {
    color: var(--text-soft);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }

  textarea {
    background: #f8f7fb;
    border: 1.5px solid #d1c4e9;
    border-radius: 7px;
    color: #2d2250;
    font-family: inherit;
    font-size: 0.82rem;
    line-height: 1.4;
    padding: 7px 10px;
    resize: vertical;
    width: 100%;

    &:focus {
      border-color: #7c3aed;
      outline: none;
    }
  }
`;

export const NutrientEditUnit = styled.span`
  color: var(--text-faint);
  font-size: 0.68rem;
  text-align: right;
  width: 26px;
`;

export const NutrientInlineEdit = styled.div`
  align-items: baseline;
  display: flex;
  gap: 3px;
`;

export const NutrientValueInput = styled.input`
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--border-strong);
  font-family: inherit;
  font-size: 0.85rem;
  text-align: right;
  width: 52px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    display: none;
  }
`;
