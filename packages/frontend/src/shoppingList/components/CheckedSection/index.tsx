import { ReactNode } from 'react';
import * as S from './styles';

/** Bloco dos itens já comprados, com a contagem e o botão de limpar todos. */
export function CheckedSection({ children, count, onClear }: { children: ReactNode; count: number; onClear: () => void }) {
  return (
    <S.CheckedSection>
      <S.CheckedHeader>
        <span>Comprados ({count})</span>
        <S.ClearBtn onClick={onClear}>Limpar</S.ClearBtn>
      </S.CheckedHeader>
      {children}
    </S.CheckedSection>
  );
}
