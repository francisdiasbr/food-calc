import { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '../../../../app/hooks/useBodyScrollLock';
import * as S from './styles';

/** Modal de criação/edição: cabeçalho, formulário rolável e botão de salvar. */
export function CompositionModal({ children, onClose, onSubmit, submitDisabled, submitLabel, title }: {
  children: ReactNode;
  onClose: () => void;
  onSubmit: () => void;
  submitDisabled: boolean;
  submitLabel: string;
  title: string;
}) {
  useBodyScrollLock(true);
  return createPortal(
    <S.ModalOverlay onClick={onClose}>
      <S.ModalBox onClick={(e) => e.stopPropagation()}>
        <S.ModalHeader>
          <S.ModalTitle>{title}</S.ModalTitle>
          <S.ModalClose onClick={onClose}>&times;</S.ModalClose>
        </S.ModalHeader>
        <S.Form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
          {children}
          <S.SubmitButton disabled={submitDisabled} type="submit">{submitLabel}</S.SubmitButton>
        </S.Form>
      </S.ModalBox>
    </S.ModalOverlay>,
    document.body
  );
}
