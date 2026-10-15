import styled from 'styled-components';
import * as ui from '../../../ui';

// Compartilhados com o resto da feature
export { CalorieBadge } from '../../styles';

export const Card = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;

export const CardDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
`;

export const CardHeader = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 12px;
  padding: 16px 18px;
  transition: background 0.2s;

  &:hover {
    background: #d6f5e8;
  }
`;

export const CardMeta = styled.span`
  color: var(--text-muted);
  font-size: 0.8rem;
`;

export const CardName = styled.span`
  color: var(--text);
  flex: 1;
  font-size: 1rem;
  font-weight: 600;
`;

export const ChevronIcon = ui.ChevronIcon;

export const DeleteButton = ui.DeleteButton;

export const EditButton = ui.EditButton;

export const ExpandedContent = styled.div<{ $expanded?: boolean }>`
  border-top: ${props => props.$expanded ? '1px solid var(--border)' : 'none'};
  max-height: ${props => props.$expanded ? '2000px' : '0'};
  opacity: ${props => props.$expanded ? 1 : 0};
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.2s ease;
`;
