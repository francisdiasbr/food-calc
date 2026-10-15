import styled from 'styled-components';
import * as ui from '../component/ui';

export const Container = ui.PageContainer;

export const TypeBadge = styled.span<{ $type?: string }>`
  background: ${props =>
    props.$type === 'alimento' ? '#e0f2fe' :
    props.$type === 'refeição' ? '#fef3c7' :
    props.$type === 'receita' ? '#dcfce7' :
    '#f3f4f6'};
  border-radius: 4px;
  color: ${props =>
    props.$type === 'alimento' ? '#0369a1' :
    props.$type === 'refeição' ? '#92400e' :
    props.$type === 'receita' ? '#16a34a' :
    '#6b7280'};
  flex-shrink: 0;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 2px 6px;
  text-transform: uppercase;
`;

export const EntryQtyError = styled.span`
  color: #c62828;
  flex-basis: 100%;
  font-size: 12px;
  margin-top: 4px;
`;

export const EmptyText = ui.EmptyText;

/* --- History --- */

