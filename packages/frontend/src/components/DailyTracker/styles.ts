import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
`;

/* --- Search Card --- */

export const SearchCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  padding: 30px;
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

export const QuantityInputWrapper = styled.div`
  display: inline-block;
  width: 160px;

  input {
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    box-sizing: border-box;
    font-size: 16px;
    padding: 10px 12px;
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

export const Error = styled.div`
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
  color: #c00;
  margin-top: 16px;
  padding: 12px;
  text-align: center;
`;

/* --- Preview Card --- */

export const PreviewCard = styled.div`
  align-items: center;
  border-top: 1px solid #e5e7eb;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin-top: 20px;
  padding-top: 20px;
`;

export const PreviewInfo = styled.div`
  flex: 1;

  strong {
    color: #333;
    font-size: 1rem;
  }

  span {
    color: #666;
    font-size: 0.9rem;
  }
`;

export const SourceBadge = styled.span<{ $source?: string }>`
  background: ${props => props.$source === 'edamam' ? '#e0f2fe' : props.$source === 'manual' ? '#dcfce7' : '#fef3c7'};
  border-radius: 4px;
  color: ${props => props.$source === 'edamam' ? '#0369a1' : props.$source === 'manual' ? '#16a34a' : '#92400e'};
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-left: 8px;
  padding: 2px 6px;
  text-transform: uppercase;
`;

export const AddButton = styled.button`
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 20px;
  white-space: nowrap;

  &:hover:not(:disabled) {
    opacity: 0.85;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

/* --- Label cards (reuse Nutrition Facts layout) --- */

export const LabelCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  padding: 30px;
  width: 100%;
`;

export const RemoveButton = styled.button`
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
  padding: 0 2px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

export const LoadingText = styled.div`
  color: rgba(255, 255, 255, 0.8);
  padding: 20px 0;
  text-align: center;
`;

export const EmptyText = styled.div`
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;

/* --- Parse Meals --- */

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

export const TextAreaWrapper = styled.div`
  textarea {
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    box-sizing: border-box;
    font-family: inherit;
    font-size: 15px;
    min-height: 80px;
    padding: 12px;
    resize: vertical;
    transition: border-color 0.2s;
    width: 100%;

    &:focus {
      border-color: #8b5cf6;
      outline: none;
    }
  }
`;

export const ParseButton = styled.button`
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  margin-top: 10px;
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

export const ParsedList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
`;

export const ParsedItem = styled.div`
  align-items: center;
  background: #f5f3ff;
  border: 1px solid #e9e5ff;
  border-radius: 8px;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 10px 14px;

  span {
    color: #333;
    flex: 1;
    font-size: 0.95rem;
  }
`;

export const ParsedItemRemove = styled.button`
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
  padding: 0 4px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

export const AddAllButton = styled.button`
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  margin-top: 10px;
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

export const ProgressText = styled.div`
  color: #7c3aed;
  font-size: 0.9rem;
  margin-top: 10px;
  text-align: center;
`;
