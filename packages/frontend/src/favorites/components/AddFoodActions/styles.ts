import styled from 'styled-components';

// Compartilhados com o resto da feature
export { BtnIcon, BtnLabel } from '../../styles';

export const AddManualButton = styled.button`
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

  &:hover {
    background: #8FD4A0;
  }
`;

export const PhotoButton = styled.button`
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
    cursor: wait;
    opacity: 0.8;
  }
`;
