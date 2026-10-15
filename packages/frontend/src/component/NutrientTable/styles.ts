import styled from 'styled-components';

// Linhas do rótulo nutricional (estilo FDA); também usadas pelo editor de nutrientes dos favoritos
export const NutrientDv = styled.span<{ $bold?: boolean; $green?: boolean; $red?: boolean }>`
  color: ${props => props.$red ? '#dc2626' : props.$green ? '#16a34a' : '#1e293b'};
  font-weight: ${props => props.$bold ? '700' : '400'};
  text-align: right;
  white-space: nowrap;
`;

export const NutrientLeft = styled.span<{ $bold?: boolean; $green?: boolean; $red?: boolean }>`
  color: ${props => props.$red ? '#dc2626' : props.$green ? '#16a34a' : '#1e293b'};
  font-weight: ${props => props.$bold ? '700' : '400'};
`;

export const NutrientRow = styled.div<{ $indent?: boolean }>`
  align-items: baseline;
  border-top: 1px solid var(--text);
  display: flex;
  font-size: 0.85rem;
  justify-content: space-between;
  padding: 3px 0;
  padding-left: ${props => props.$indent ? '16px' : '0'};
`;

export const ThickDivider = styled.hr`
  background: var(--text);
  border: none;
  height: 8px;
  margin: 2px 0;
`;
