import styled from 'styled-components';
import * as ui from '../../../component/ui';
import { EXPIRY_COLORS, ExpiryStatus, InlineInput } from '../../styles';

export const CategoryBadge = styled.span<{ $hasCategory?: boolean }>`
  background: ${props => props.$hasCategory ? '#FBF0F3' : '#EDE7F5'};
  border: 1px solid ${props => props.$hasCategory ? '#EFBDCA' : '#E0D8EC'};
  border-radius: 20px;
  color: ${props => props.$hasCategory ? '#8A3048' : '#94a3b8'};
  cursor: pointer;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 2px 9px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover {
    background: ${props => props.$hasCategory ? '#F5D0DA' : '#E0D8EC'};
  }
`;

export const CategoryBadgeWrapper = styled.div`
  position: relative;
`;

export const CategoryDropdown = styled.div`
  background: var(--surface-warm);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  left: 0;
  max-height: 220px;
  min-width: 150px;
  overflow-y: auto;
  padding: 4px 0;
  position: absolute;
  top: calc(100% + 4px);
  z-index: 50;
`;

export const CategoryOption = ui.CategoryOption;

export const DateBadge = styled.span`
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 20px;
  color: #0369a1;
  font-size: 0.72rem;
  font-weight: 500;
  padding: 2px 9px;
  white-space: nowrap;
`;

export const DeleteButton = ui.DeleteButton;

export const DragHandle = styled.span`
  color: #d1c8e0;
  cursor: grab;
  flex-shrink: 0;
  font-size: 1rem;
  line-height: 1;
  padding: 0 2px;
  user-select: none;

  &:active {
    cursor: grabbing;
  }

  &:hover {
    color: var(--text-faint);
  }
`;

export const EditButton = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 0.85rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const ExpiryBadge = styled.span<{ $status: ExpiryStatus | null }>`
  background: ${p => EXPIRY_COLORS[p.$status ?? 'ok'].bg};
  border: 1px solid ${p => EXPIRY_COLORS[p.$status ?? 'ok'].border};
  border-radius: 20px;
  color: ${p => EXPIRY_COLORS[p.$status ?? 'ok'].color};
  font-size: 0.72rem;
  font-weight: ${p => p.$status === 'expired' || p.$status === 'soon' ? '700' : '500'};
  padding: 2px 9px;
  white-space: nowrap;
`;

export const ItemName = styled.span`
  color: var(--text);
  flex: 2;
  font-size: 0.9rem;
  font-weight: 500;
  min-width: 0;
`;

export const ItemQty = styled.span`
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.85rem;
  font-style: italic;
  min-width: 60px;

  &:hover {
    color: var(--primary);
    text-decoration: underline;
  }
`;

export const NameInlineInput = styled(InlineInput)`
  flex: 2;
  min-width: 0;
  width: 100%;
`;

export const NotesText = styled.span`
  color: var(--text-faint);
  font-size: 0.78rem;
  font-style: italic;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 140px;
`;

export const QtyInlineInput = styled(InlineInput)`
  width: 100px;
`;

export const StockRow = styled.div<{ $dragging?: boolean }>`
  align-items: center;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  display: flex;
  gap: 10px;
  opacity: ${({ $dragging }) => ($dragging ? 0.35 : 1)};
  padding: 10px 14px;
  transition: background 0.15s, opacity 0.15s;

  &:hover {
    background: var(--surface-warm);
  }
`;
