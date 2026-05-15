import styled from 'styled-components';
import { bp, up } from '../../styles/breakpoints';

export const Container = styled.div`
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  padding: 24px;
  width: 100%;
`;

export const SearchForm = styled.form`
  align-items: center;
  display: flex;
  flex-direction: row;
  gap: 8px;
  justify-content: center;
  width: 100%;

  ${up(bp.sm)} {
    align-items: flex-end;
    width: auto;
  }
`;

export const FormGroup = styled.div`
  flex: 1;
  min-width: 0;

  label {
    color: #1e293b;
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

  ${up(bp.sm)} {
    margin-left: -80px;
    width: 360px;
  }

  input {
    background: #fff;
    border: 1.5px solid #D4C8E0;
    border-radius: 24px;
    box-sizing: border-box;
    font-size: 0.9rem;
    padding: 10px 36px 10px 16px;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;

    &:focus {
      border-color: #C05470;
      box-shadow: 0 0 0 3px rgba(192, 84, 112, 0.1);
      outline: none;
    }
  }
`;

export const ClearButton = styled.button`
  align-items: center;
  background: none;
  border: none;
  color: #94a3b8;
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

export const SearchButton = styled.button`
  align-items: center;
  background: #ADEBB3;
  border: none;
  border-radius: 12px;
  color: #A84560;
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

export const ResultContainer = styled.div`
  background: #ffffff;
  border: 1px solid #E0D8EC;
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

  ${up(bp.sm)} {
    align-items: flex-start;
    flex-direction: row;
  }
`;

export const ImagePreview = styled.img`
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  max-height: 500px;
  max-width: 100%;
  object-fit: contain;

  ${up(bp.sm)} {
    max-width: 280px;
  }
`;


export const Error = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  color: #991b1b;
  margin-top: 16px;
  padding: 12px;
  text-align: center;
`;

/* --- Nutrition Facts Label --- */

export const Label = styled.div`
  border: 2px solid #1e293b;
  font-family: Helvetica, Arial, sans-serif;
  margin: 24px auto 0;
  max-width: 400px;
  padding: 4px;
`;

export const LabelTitle = styled.h2`
  color: #1e293b;
  font-size: 2.2rem;
  font-weight: 900;
  letter-spacing: -1px;
  line-height: 1;
  margin: 0 0 2px;
`;

export const ThickDivider = styled.hr`
  background: #1e293b;
  border: none;
  height: 8px;
  margin: 2px 0;
`;

export const MediumDivider = styled.hr`
  background: #1e293b;
  border: none;
  height: 4px;
  margin: 2px 0;
`;

export const ThinDivider = styled.hr`
  background: #1e293b;
  border: none;
  height: 1px;
  margin: 0;
`;

export const ServingInfo = styled.div`
  color: #334155;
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
  color: #1e293b;
  font-size: 0.85rem;
  font-weight: 700;
`;

export const CalorieAmount = styled.span`
  color: #1e293b;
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
  border-top: 1px solid #1e293b;
  display: flex;
  font-size: 0.85rem;
  justify-content: space-between;
  padding: 3px 0;
  padding-left: ${props => props.$indent ? '16px' : '0'};
`;

export const NutrientLeft = styled.span<{ $bold?: boolean; $green?: boolean; $red?: boolean }>`
  color: ${props => props.$red ? '#dc2626' : props.$green ? '#16a34a' : '#1e293b'};
  font-weight: ${props => props.$bold ? '700' : '400'};
`;

export const NutrientDv = styled.span<{ $bold?: boolean; $green?: boolean; $red?: boolean }>`
  color: ${props => props.$red ? '#dc2626' : props.$green ? '#16a34a' : '#1e293b'};
  font-weight: ${props => props.$bold ? '700' : '400'};
  text-align: right;
  white-space: nowrap;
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

export const QuantityLink = styled.span`
  border-bottom: 1px dashed #64748b;
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: #C05470;
    border-bottom-color: #C05470;
  }
`;

export const FoodNameLink = styled.strong`
  border-bottom: 1px dashed #64748b;
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: #C05470;
    border-bottom-color: #C05470;
  }
`;

export const QuantityEditForm = styled.form`
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

export const QuantityInput = styled.input`
  border: 1px solid #D4C8E0;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 2px 4px;
  width: 100px;

  &:focus {
    border-color: #C05470;
    outline: none;
  }
`;

export const QuantityEditBtn = styled.button`
  background: #C05470;
  border: none;
  border-radius: 12px;
  color: white;
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 8px;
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

export const Composition = styled.p`
  color: #475569;
  font-size: 0.78rem;
  line-height: 1.5;
  margin: 0 0 10px;
`;

export const QuantityHint = styled.div`
  border-top: 1px solid #1e293b;
  color: #64748b;
  font-size: 0.7rem;
  padding: 6px 0 2px;
`;

export const Footer = styled.p`
  border-top: 1px solid #1e293b;
  color: #475569;
  font-size: 0.7rem;
  margin: 0;
  padding: 6px 0 2px;
`;
