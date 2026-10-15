import styled from 'styled-components';
import * as ui from '../component/ui';

export const Container = ui.PageContainer;

export const AddInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.9rem;
  padding: 9px 13px;
  transition: border-color 0.2s;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::placeholder {
    color: #b0a8c0;
  }
`;

export const SearchInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 8px 13px;
  transition: border-color 0.2s;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::placeholder {
    color: #b0a8c0;
  }
`;

export const InlineInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--primary);
  border-radius: 6px;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 3px 8px;

  &:focus {
    outline: none;
  }
`;

export const EmptyText = ui.EmptyText;

export const ErrorText = ui.ErrorText;

export const EXPIRY_COLORS = {
  expired:  { bg: '#fef2f2', border: '#fecaca', color: '#dc2626' },
  soon:     { bg: '#fff7ed', border: '#fed7aa', color: '#c2410c' },
  upcoming: { bg: '#fefce8', border: '#fde68a', color: '#a16207' },
  ok:       { bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d' },
};

export type ExpiryStatus = 'expired' | 'ok' | 'soon' | 'upcoming';
