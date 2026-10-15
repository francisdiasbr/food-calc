import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import * as S from './styles';

interface Props {
  activeCategory?: string;
  categories: string[];
  left: number;
  onClose: () => void;
  onSelect: (category: string) => void;
  top: number;
}

/**
 * Menu de categoria do cartão, em portal no body (o cartão corta o que transborda).
 * Fecha com clique fora, rolagem ou redimensionamento, porque a posição é fixa.
 */
export function CategoryMenu({ activeCategory, categories, left, onClose, onSelect, top }: Props) {
  useEffect(() => {
    document.addEventListener('mousedown', onClose);
    window.addEventListener('scroll', onClose, true);
    window.addEventListener('resize', onClose);
    return () => {
      document.removeEventListener('mousedown', onClose);
      window.removeEventListener('scroll', onClose, true);
      window.removeEventListener('resize', onClose);
    };
  }, [onClose]);

  return createPortal(
    <S.CategoryDropdown style={{ left, top }}>
      {categories.map(cat => (
        <S.CategoryOption
          key={cat}
          $active={activeCategory === cat}
          onMouseDown={(e) => { e.stopPropagation(); onSelect(cat); }}
        >
          {cat}
        </S.CategoryOption>
      ))}
    </S.CategoryDropdown>,
    document.body
  );
}
