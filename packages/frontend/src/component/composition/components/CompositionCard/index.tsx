import { ReactNode } from 'react';
import * as S from './styles';

/** Cartão expansível da lista; `lead` vem antes do nome e `badges` antes das calorias. */
export function CompositionCard({ badges, calories, children, expanded, kind, lead, meta, name, onDelete, onEdit, onToggle }: {
  badges?: ReactNode;
  calories?: number;
  children: ReactNode;
  expanded: boolean;
  /** "refeição" ou "receita", para os títulos dos botões */
  kind: string;
  lead?: ReactNode;
  meta: string;
  name: string;
  onDelete: () => void;
  onEdit: () => void;
  onToggle: () => void;
}) {
  return (
    <S.Card>
      <S.CardHeader onClick={onToggle}>
        {lead}
        <S.CardName>{name}</S.CardName>
        <S.CardMeta>{meta}</S.CardMeta>
        {badges}
        {calories != null && calories > 0 && <S.CalorieBadge>{calories} kcal</S.CalorieBadge>}
        <S.EditButton onClick={(e) => { e.stopPropagation(); onEdit(); }} title={`Editar ${kind}`}>
          ✎
        </S.EditButton>
        <S.DeleteButton onClick={(e) => { e.stopPropagation(); onDelete(); }} title={`Excluir ${kind}`}>
          &times;
        </S.DeleteButton>
        <S.ChevronIcon $expanded={expanded}>&#9660;</S.ChevronIcon>
      </S.CardHeader>
      <S.ExpandedContent $expanded={expanded}>
        <S.CardDetails>{children}</S.CardDetails>
      </S.ExpandedContent>
    </S.Card>
  );
}
