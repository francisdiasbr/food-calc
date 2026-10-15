import { ReactNode } from 'react';
import * as S from './styles';

interface Props {
  category: string;
  children: ReactNode;
  collapsed: boolean;
  count: number;
  /** Um item está sendo arrastado por cima desta seção. */
  dragOver: boolean;
  onDragLeave: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onToggle: () => void;
}

/** Seção de uma categoria: título recolhível e área onde se solta um item arrastado. */
export function CategorySection({ category, children, collapsed, count, dragOver, onDragLeave, onDragOver, onDrop, onToggle }: Props) {
  return (
    <S.StockGroup $dragOver={dragOver} onDragLeave={onDragLeave} onDragOver={onDragOver} onDrop={onDrop}>
      <S.StockGroupLabel $dragOver={dragOver} onClick={onToggle}>
        <S.Chevron $collapsed={collapsed}>›</S.Chevron>
        {category} <S.Count>({count})</S.Count>
      </S.StockGroupLabel>
      {!collapsed && children}
    </S.StockGroup>
  );
}
