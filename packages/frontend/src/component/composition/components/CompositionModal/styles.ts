import styled from 'styled-components';
import * as ui from '../../../ui';

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  padding: 24px;
`;

export const ModalBox = styled.div`
  background: var(--surface);
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 48px);
  max-width: 560px;
  padding: 0;
  width: 100%;
`;

export const ModalClose = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 1.4rem;
  line-height: 1;
  padding: 0 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--danger);
  }
`;

export const ModalHeader = styled.div`
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  padding: 20px 24px;
`;

export const ModalOverlay = styled.div`
  align-items: center;
  background: rgba(15, 23, 42, 0.5);
  bottom: 0;
  display: flex;
  justify-content: center;
  left: 0;
  padding: 24px 16px;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 200;
`;

export const ModalTitle = ui.PanelTitle;

export const SubmitButton = styled.button`
  align-self: flex-start;
  background: var(--primary);
  border: none;
  border-radius: 24px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 12px 28px;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: var(--primary-dark);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;
