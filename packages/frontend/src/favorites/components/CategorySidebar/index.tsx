import { useState } from 'react';
import * as S from './styles';
import { GroupSection } from '../../sections';

interface Props {
  /** Grupo destacado; null quando há busca ou nenhum escolhido. */
  activeLabel: string | null;
  groups: GroupSection[];
  loading: boolean;
  onSelect: (label: string) => void;
}

/** Menu lateral de grupos (desktop), com botão para recolher. */
export function CategorySidebar({ activeLabel, groups, loading, onSelect }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <S.Sidebar $collapsed={collapsed}>
      <S.SidebarToggleBtn $collapsed={collapsed} onClick={() => setCollapsed(c => !c)} title={collapsed ? 'Expandir categorias' : 'Colapsar categorias'}>
        <svg fill="none" height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
          <rect height="15" rx="3" stroke="currentColor" strokeWidth="1.5" width="15" x="1.5" y="1.5"/>
          <line stroke="currentColor" strokeWidth="1.5" x1="6" x2="6" y1="1.5" y2="16.5"/>
        </svg>
      </S.SidebarToggleBtn>
      {!collapsed && groups.map(({ items, label }) => (
        <S.SidebarGroupItem
          key={label}
          $active={activeLabel === label}
          $groupLabel={label}
          onClick={() => onSelect(label)}
        >
          <S.SidebarLabel>{label}</S.SidebarLabel>
          {!loading && <S.SidebarCount>{items.length}</S.SidebarCount>}
        </S.SidebarGroupItem>
      ))}
    </S.Sidebar>
  );
}
