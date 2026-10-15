import styled from 'styled-components';
import { bp, up } from '../../../app/styles/breakpoints';

// Compartilhados com o resto da feature
export { BtnIcon, BtnLabel, CalorieAmount, CalorieLabel, CalorieRow, DvHeader, Error, Footer, ImagePreview, Label, LabelTitle, MediumDivider, NutriScoreBadge, ServingInfo, ThickDivider, ThinDivider, Toast } from '../../styles';

export const SearchBar = styled.div`
  background: #F2FBDD;
  border: 1px solid #B9A6D6;
  border-radius: 20px;
  display: flex;
  padding: 20px;
  width: 100%;
`;

export const ToastClose = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0;

  &:hover {
    color: white;
  }
`;

export const ClearButton = styled.button`
  align-items: center;
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  display: flex;
  font-size: 24px;
  justify-content: center;
  padding: 0;
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  transition: color 0.2s;

  &:hover {
    color: #334155;
  }
`;

export const FavoriteButton = styled.button<{ $active?: boolean }>`
  background: none;
  border: none;
  color: ${props => props.$active ? '#C05470' : '#D4C8E0'};
  cursor: pointer;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0;
  transition: transform 0.2s, color 0.2s;

  &:hover:not(:disabled) {
    transform: scale(1.2);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const FoodNameLink = styled.strong`
  border-bottom: 1px dashed var(--text-muted);
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
    border-bottom-color: var(--primary);
  }
`;

export const FormGroup = styled.div`
  flex: 1;
  min-width: 0;

  label {
    color: var(--text);
    display: block;
    font-weight: 600;
    font-size: 0.85rem;
    margin-bottom: 6px;
    text-align: center;
  }
`;

export const InputWrapper = styled.div`
  display: inline-block;
  margin-left: 0;
  position: relative;
  width: 100%;

  ${up(bp.lg)} {
    width: 360px;
  }

  input {
    background: var(--surface);
    border: 1.5px solid var(--border-strong);
    border-radius: 24px;
    box-sizing: border-box;
    font-size: 0.9rem;
    padding: 10px 36px 10px 16px;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;

    &:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(192, 84, 112, 0.1);
      outline: none;
    }
  }
`;

export const QuantityEditBtn = styled.button`
  background: var(--primary);
  border: none;
  border-radius: 12px;
  color: white;
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 8px;
`;

export const QuantityEditForm = styled.form`
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

export const QuantityHint = styled.div`
  border-top: 1px solid var(--text);
  color: var(--text-muted);
  font-size: 0.7rem;
  padding: 6px 0 2px;
`;

export const QuantityInput = styled.input`
  border: 1px solid var(--border-strong);
  font-family: inherit;
  font-size: 0.85rem;
  padding: 2px 4px;
  width: 100px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }
`;

export const QuantityLink = styled.span`
  border-bottom: 1px dashed var(--text-muted);
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
    border-bottom-color: var(--primary);
  }
`;

export const ResultContainer = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  margin-top: 20px;
  padding: 24px;
  width: 100%;
`;

export const ResultWithImage = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 20px;
  justify-content: center;

  ${up(bp.md)} {
    align-items: flex-start;
    flex-direction: row;
  }
`;

export const SearchButton = styled.button`
  align-items: center;
  background: #ADEBB3;
  border: none;
  border-radius: 12px;
  color: var(--primary-dark);
  cursor: pointer;
  display: inline-flex;
  font-size: 16px;
  font-weight: 600;
  justify-content: center;
  line-height: 1;
  padding: 12px 16px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: #8FD4A0;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const SearchForm = styled.form`
  align-items: center;
  display: flex;
  flex-direction: row;
  gap: 8px;
  justify-content: center;
  width: 100%;

  ${up(bp.lg)} {
    align-items: flex-end;
    width: auto;
  }
`;

export const SourceBadge = styled.span<{ $source?: string }>`
  background: ${props => props.$source === 'edamam' ? '#dbeafe' : props.$source === 'manual' ? '#dcfce7' : '#fef3c7'};
  border-radius: 4px;
  color: ${props => props.$source === 'edamam' ? '#1e40af' : props.$source === 'manual' ? '#166534' : '#92400e'};
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-top: 2px;
  padding: 2px 6px;
  text-transform: uppercase;
`;
