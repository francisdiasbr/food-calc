import styled from 'styled-components';

export const Container = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  padding: 30px;
  width: 100%;
`;

export const SearchForm = styled.form`
  align-items: flex-end;
  display: flex;
  gap: 8px;
  justify-content: center;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: center;
  }
`;

export const FormGroup = styled.div`
  label {
    color: #333;
    display: block;
    font-weight: 600;
    margin-bottom: 8px;
    text-align: center;
  }
`;

export const InputWrapper = styled.div`
  display: inline-block;
  position: relative;
  width: 300px;

  input {
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    box-sizing: border-box;
    font-size: 16px;
    padding: 10px 36px 10px 12px;
    transition: border-color 0.2s;
    width: 100%;

    &:focus {
      border-color: #22c55e;
      outline: none;
    }
  }
`;

export const ClearButton = styled.button`
  align-items: center;
  background: none;
  border: none;
  color: #999;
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
    color: #333;
  }
`;

export const SearchButton = styled.button`
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  padding: 12px 24px;
  white-space: nowrap;

  &:hover:not(:disabled) {
    opacity: 0.85;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

export const ResultContainer = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  margin-top: 20px;
  padding: 30px;
  width: 100%;
`;

export const ResultWithImage = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 20px;
  justify-content: center;

  @media (max-width: 700px) {
    flex-direction: column;
    align-items: center;
  }
`;

export const ImagePreview = styled.img`
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  max-height: 500px;
  max-width: 280px;
  object-fit: contain;

  @media (max-width: 700px) {
    max-width: 100%;
  }
`;

export const Divider = styled.div`
  align-items: center;
  color: #999;
  display: flex;
  font-size: 0.85rem;
  gap: 12px;
  margin: 20px 0;

  &::before,
  &::after {
    border-top: 1px solid #e0e0e0;
    content: '';
    flex: 1;
  }
`;

export const PhotoButton = styled.button`
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  padding: 12px 24px;
  width: 100%;

  &:hover:not(:disabled) {
    opacity: 0.85;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

export const Error = styled.div`
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
  color: #c00;
  margin-top: 16px;
  padding: 12px;
  text-align: center;
`;

/* --- Nutrition Facts Label --- */

export const Label = styled.div`
  border: 2px solid #000;
  font-family: Helvetica, Arial, sans-serif;
  margin: 24px auto 0;
  max-width: 400px;
  padding: 4px;
`;

export const LabelTitle = styled.h2`
  font-size: 2.2rem;
  font-weight: 900;
  letter-spacing: -1px;
  line-height: 1;
  margin: 0 0 2px;
`;

export const ThickDivider = styled.hr`
  background: #000;
  border: none;
  height: 8px;
  margin: 2px 0;
`;

export const MediumDivider = styled.hr`
  background: #000;
  border: none;
  height: 4px;
  margin: 2px 0;
`;

export const ThinDivider = styled.hr`
  background: #000;
  border: none;
  height: 1px;
  margin: 0;
`;

export const ServingInfo = styled.div`
  font-size: 0.85rem;
  padding: 4px 0 2px;
`;

export const CalorieRow = styled.div`
  align-items: flex-end;
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
`;

export const CalorieLabel = styled.span`
  font-size: 0.85rem;
  font-weight: 700;
`;

export const CalorieAmount = styled.span`
  font-size: 2.2rem;
  font-weight: 900;
  line-height: 1;
`;

export const DvHeader = styled.div`
  font-size: 0.75rem;
  font-weight: 700;
  padding: 2px 0;
  text-align: right;
`;

export const NutrientRow = styled.div<{ $indent?: boolean }>`
  align-items: baseline;
  border-top: 1px solid #000;
  display: flex;
  font-size: 0.85rem;
  justify-content: space-between;
  padding: 3px 0;
  padding-left: ${props => props.$indent ? '16px' : '0'};
`;

export const NutrientLeft = styled.span<{ $bold?: boolean }>`
  font-weight: ${props => props.$bold ? '700' : '400'};
`;

export const NutrientDv = styled.span<{ $bold?: boolean }>`
  font-weight: ${props => props.$bold ? '700' : '400'};
  text-align: right;
  white-space: nowrap;
`;

export const SourceBadge = styled.span<{ $source?: string }>`
  background: ${props => props.$source === 'edamam' ? '#e0f2fe' : props.$source === 'manual' ? '#dcfce7' : '#fef3c7'};
  border-radius: 4px;
  color: ${props => props.$source === 'edamam' ? '#0369a1' : props.$source === 'manual' ? '#16a34a' : '#92400e'};
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-top: 2px;
  padding: 2px 6px;
  text-transform: uppercase;
`;

export const QuantityLink = styled.span`
  border-bottom: 1px dashed #666;
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: #22c55e;
    border-bottom-color: #22c55e;
  }
`;

export const QuantityEditForm = styled.form`
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

export const QuantityInput = styled.input`
  border: 1px solid #000;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 2px 4px;
  width: 100px;
`;

export const QuantityEditBtn = styled.button`
  background: #000;
  border: none;
  border-radius: 2px;
  color: white;
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 6px;
`;

export const FavoriteButton = styled.button<{ $active?: boolean }>`
  background: none;
  border: none;
  color: ${props => props.$active ? '#f59e0b' : '#d1d5db'};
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

export const Footer = styled.p`
  border-top: 1px solid #000;
  font-size: 0.7rem;
  margin: 0;
  padding: 6px 0 2px;
`;
