import { useRef, useState } from 'react';
import { useClickOutside } from '../../../app/hooks/useClickOutside';
import * as S from './styles';
import { GroupSection } from '../../sections';

interface Props {
  /** Grupo escolhido; null mostra "Recentes". */
  activeLabel: string | null;
  groups: GroupSection[];
  onSelect: (label: string) => void;
}

/** Seletor de grupo no lugar do menu lateral, em telas estreitas. */
export function MobileCategoryMenu({ activeLabel, groups, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open);

  return (
    <S.MobileCategoryWrapper ref={ref}>
      <S.MobileCategoryButton onClick={() => setOpen(o => !o)} $open={open}>
        <span>{activeLabel ?? 'Recentes'}</span>
        <S.MobileCategoryChevron $open={open}>▼</S.MobileCategoryChevron>
      </S.MobileCategoryButton>
      {open && (
        <S.MobileCategoryDropdown>
          {groups.map(({ items, label }) => (
            <S.MobileCategoryOption
              key={label}
              $active={label === activeLabel}
              onClick={() => { onSelect(label); setOpen(false); }}
            >
              {label} ({items.length})
            </S.MobileCategoryOption>
          ))}
        </S.MobileCategoryDropdown>
      )}
    </S.MobileCategoryWrapper>
  );
}
