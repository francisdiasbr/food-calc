import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
`;

export const Title = styled.h2`
  color: #1e293b;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
`;

export const Section = styled.section`
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
`;

export const SectionTitle = styled.h3`
  color: #1e293b;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
`;

export const FieldHint = styled.small`
  align-items: center;
  color: #64748b;
  display: flex;
  font-size: 0.78rem;
  gap: 4px;
`;

export const FieldGrid = styled.div`
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;

  span {
    color: #5a5750;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  input, select {
    background: #FDFAF8;
    border: 1px solid #D4C8E0;
    border-radius: 12px;
    color: #1e293b;
    font-family: inherit;
    font-size: 0.9rem;
    padding: 10px 14px;

    &:focus {
      border-color: #C05470;
      outline: none;
    }
  }
`;

export const Computed = styled.div`
  background: #F6F2FA;
  border-radius: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding: 14px 16px;
`;

export const ComputedItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const ComputedLabel = styled.span`
  color: #64748b;
  font-size: 0.72rem;
  text-transform: uppercase;
`;

export const ComputedValue = styled.span`
  color: #1e293b;
  font-size: 1.05rem;
  font-weight: 700;
`;

export const NutrientGrid = styled.div`
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
`;

export const NutrientRow = styled.div<{ $overridden?: boolean }>`
  align-items: center;
  background: ${props => props.$overridden ? '#FBF0F3' : 'transparent'};
  border: 1px solid ${props => props.$overridden ? '#EFBDCA' : '#F1ECF7'};
  border-radius: 12px;
  display: flex;
  gap: 8px;
  padding: 6px 10px;
`;

export const NutrientLabel = styled.span`
  color: #1e293b;
  flex: 1;
  font-size: 0.82rem;
  min-width: 0;
`;

export const NutrientInput = styled.input`
  background: #fff;
  border: 1px solid #D4C8E0;
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.82rem;
  padding: 4px 8px;
  text-align: right;
  width: 76px;

  &:focus {
    border-color: #C05470;
    outline: none;
  }
`;

export const NutrientUnit = styled.span`
  color: #94a3b8;
  font-size: 0.72rem;
  min-width: 32px;
`;

export const ResetButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 2px 4px;

  &:hover {
    color: #C05470;
  }
`;

export const SaveBar = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
`;

export const SaveButton = styled.button`
  background: #C05470;
  border: none;
  border-radius: 24px;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 12px 28px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:hover:not(:disabled) {
    background: #A84560;
  }
`;

export const SavedNote = styled.span`
  color: #16a34a;
  font-size: 0.85rem;
  font-weight: 600;
`;

export const HelpText = styled.p`
  color: #64748b;
  font-size: 0.82rem;
  line-height: 1.5;
  margin: 0;
`;

export const ErrorText = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  color: #991b1b;
  padding: 12px;
  text-align: center;
`;
