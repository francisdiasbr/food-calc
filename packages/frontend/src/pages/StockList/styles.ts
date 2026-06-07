import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const AddForm = styled.form`
  align-items: flex-end;
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px;
`;

export const AddInput = styled.input`
  background: #FDFAF8;
  border: 1px solid #D4C8E0;
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.9rem;
  padding: 9px 13px;
  transition: border-color 0.2s;

  &:focus {
    border-color: #C05470;
    outline: none;
  }

  &::placeholder {
    color: #b0a8c0;
  }
`;

export const NameInput = styled(AddInput)`
  flex: 2;
  min-width: 160px;
`;

export const QtyInput = styled(AddInput)`
  flex: 1;
  min-width: 100px;
`;

export const AddButton = styled.button`
  background: #C05470;
  border: none;
  border-radius: 10px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 9px 20px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: #A84560;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const SearchInput = styled.input`
  background: #FDFAF8;
  border: 1px solid #D4C8E0;
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 8px 13px;
  transition: border-color 0.2s;
  width: 100%;

  &:focus {
    border-color: #C05470;
    outline: none;
  }

  &::placeholder {
    color: #b0a8c0;
  }
`;

export const StockGroup = styled.div<{ $dragOver?: boolean }>`
  border: 1.5px dashed ${({ $dragOver }) => ($dragOver ? '#22c55e' : 'transparent')};
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: ${({ $dragOver }) => ($dragOver ? '6px' : '0')};
  transition: border-color 0.15s, padding 0.12s;
`;

export const StockGroupLabel = styled.h3<{ $dragOver?: boolean }>`
  align-items: center;
  border-left: 2px solid ${({ $dragOver }) => ($dragOver ? '#16a34a' : '#22c55e')};
  border-radius: ${({ $dragOver }) => ($dragOver ? '0 6px 6px 0' : '0')};
  background: ${({ $dragOver }) => ($dragOver ? '#f0fdf4' : 'transparent')};
  color: ${({ $dragOver }) => ($dragOver ? '#15803d' : '#16a34a')};
  cursor: pointer;
  display: flex;
  font-size: 0.65rem;
  font-weight: 700;
  gap: 4px;
  letter-spacing: 0.09em;
  margin: 0 0 4px;
  padding: ${({ $dragOver }) => ($dragOver ? '4px 8px' : '0 0 0 8px')};
  text-transform: uppercase;
  transition: background 0.15s, color 0.15s, padding 0.1s;
  user-select: none;

  &:hover {
    color: #15803d;
  }
`;

export const Chevron = styled.span<{ $collapsed: boolean }>`
  display: inline-block;
  font-size: 0.8rem;
  line-height: 1;
  transform: rotate(${p => p.$collapsed ? '0deg' : '90deg'});
  transition: transform 0.18s ease;
`;

export const StockRow = styled.div<{ $dragging?: boolean }>`
  align-items: center;
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  display: flex;
  gap: 10px;
  opacity: ${({ $dragging }) => ($dragging ? 0.35 : 1)};
  padding: 10px 14px;
  transition: background 0.15s, opacity 0.15s;

  &:hover {
    background: #FDFAF8;
  }
`;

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
    color: #94a3b8;
  }
`;

export const ItemName = styled.span`
  color: #1e293b;
  flex: 2;
  font-size: 0.9rem;
  font-weight: 500;
  min-width: 0;
`;

export const ItemQty = styled.span`
  color: #64748b;
  cursor: pointer;
  font-size: 0.85rem;
  font-style: italic;
  min-width: 60px;

  &:hover {
    color: #C05470;
    text-decoration: underline;
  }
`;

export const InlineInput = styled.input`
  background: #FDFAF8;
  border: 1px solid #C05470;
  border-radius: 6px;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 3px 8px;

  &:focus {
    outline: none;
  }
`;

export const NameInlineInput = styled(InlineInput)`
  flex: 2;
  min-width: 0;
  width: 100%;
`;

export const QtyInlineInput = styled(InlineInput)`
  width: 100px;
`;

export const CategoryBadgeWrapper = styled.div`
  position: relative;
`;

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

export const CategoryDropdown = styled.div`
  background: #FDFAF8;
  border: 1px solid #E0D8EC;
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

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#FBF0F3' : 'transparent'};
  color: ${props => props.$active ? '#8A3048' : '#1e293b'};
  cursor: pointer;
  font-size: 0.82rem;
  padding: 7px 14px;
  transition: background 0.15s;

  &:hover {
    background: #d6f5e8;
  }
`;

export const NotesText = styled.span`
  color: #94a3b8;
  font-size: 0.78rem;
  font-style: italic;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 140px;
`;

export const EditButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #C05470;
  }
`;

export const DeleteButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

export const EmptyText = styled.div`
  color: #64748b;
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;

export const ErrorText = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  color: #991b1b;
  padding: 12px;
  text-align: center;
`;

export const Count = styled.span`
  color: #94a3b8;
  font-size: 0.78rem;
`;

export const DateField = styled.label`
  display: flex;
  flex-direction: column;
  font-size: 0.72rem;
  font-weight: 600;
  color: #5a5750;
  gap: 4px;
  letter-spacing: 0.4px;
  text-transform: uppercase;
`;

export const DateInput = styled.input`
  background: #FDFAF8;
  border: 1px solid #D4C8E0;
  border-radius: 10px;
  color: #5a5750;
  font-family: inherit;
  font-size: 0.82rem;
  padding: 9px 10px;
  transition: border-color 0.2s;

  &:focus {
    border-color: #C05470;
    outline: none;
  }
`;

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

const EXPIRY_COLORS = {
  expired:  { bg: '#fef2f2', border: '#fecaca', color: '#dc2626' },
  soon:     { bg: '#fff7ed', border: '#fed7aa', color: '#c2410c' },
  upcoming: { bg: '#fefce8', border: '#fde68a', color: '#a16207' },
  ok:       { bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d' },
};

export const ExpiryBadge = styled.span<{ $status: 'expired' | 'soon' | 'upcoming' | 'ok' | null }>`
  background: ${p => EXPIRY_COLORS[p.$status ?? 'ok'].bg};
  border: 1px solid ${p => EXPIRY_COLORS[p.$status ?? 'ok'].border};
  border-radius: 20px;
  color: ${p => EXPIRY_COLORS[p.$status ?? 'ok'].color};
  font-size: 0.72rem;
  font-weight: ${p => p.$status === 'expired' || p.$status === 'soon' ? '700' : '500'};
  padding: 2px 9px;
  white-space: nowrap;
`;
