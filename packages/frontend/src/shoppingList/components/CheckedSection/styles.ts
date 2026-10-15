import styled from 'styled-components';

export const CheckedHeader = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;

  span {
    color: var(--text-faint);
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
`;

export const CheckedSection = styled.div`
  border-top: 1px solid #E5E7EB;
  margin-top: 24px;
  padding-top: 16px;
`;

export const ClearBtn = styled.button`
  background: none;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 0.75rem;
  padding: 4px 10px;
  transition: all 0.15s;

  &:hover {
    border-color: var(--primary);
    color: var(--primary);
  }
`;
