import styled from 'styled-components';

// Compartilhados com o resto da feature
export { BtnIcon, BtnLabel, NutriScoreBadge, Toast } from '../../styles';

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
