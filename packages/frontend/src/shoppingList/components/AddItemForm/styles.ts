import styled from 'styled-components';
import { bp, up } from '../../../app/styles/breakpoints';

export const AddButton = styled.button`
  align-items: center;
  background: var(--primary);
  border: none;
  border-radius: 10px;
  color: white;
  cursor: pointer;
  flex-shrink: 0;
  font-size: 1.4rem;
  font-weight: 400;
  height: 38px;
  justify-content: center;
  line-height: 1;
  transition: background 0.2s;
  width: 38px;

  &:hover:not(:disabled) {
    background: var(--primary-dark);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

export const AddForm = styled.form`
  align-items: center;
  background: #F7F3ED;
  border: 1px solid var(--border);
  border-radius: 16px;
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  padding: 12px;

  ${up(bp.md)} {
    gap: 12px;
    padding: 14px 16px;
  }
`;

export const AddInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  flex: 1;
  font-family: inherit;
  font-size: 0.95rem;
  min-width: 0;
  padding: 9px 12px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::placeholder {
    color: #aaa;
  }
`;

export const CategoryWrap = styled.div`
  flex-shrink: 0;
  width: 130px;

  ${up(bp.md)} {
    width: 150px;
  }
`;

export const QtyAddInput = styled.input`
  background: var(--surface-warm);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  flex-shrink: 0;
  font-family: inherit;
  font-size: 0.9rem;
  padding: 9px 10px;
  text-align: center;
  width: 72px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::placeholder {
    color: #bbb;
  }
`;
