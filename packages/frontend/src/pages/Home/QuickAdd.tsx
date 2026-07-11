import { useState, useEffect, useRef } from 'react';
import { fetchFoodSuggestions, SuggestionItem } from '../../utils/foodSuggestions';
import * as S from './styles';

interface QuickAddProps {
  onSelect: (item: SuggestionItem) => void;
  saving: boolean;
}

function QuickAdd({ onSelect, saving }: QuickAddProps) {
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchFoodSuggestions().then(setSuggestions);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const filtered = (() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? suggestions.filter(item => item.name.toLowerCase().includes(q))
      : [...suggestions].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return list.slice(0, 30);
  })();

  const select = (item: SuggestionItem) => {
    setQuery('');
    setOpen(false);
    setHighlighted(-1);
    onSelect(item);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filtered[highlighted] ?? filtered[0];
      if (item) select(item);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setHighlighted(-1);
    }
  };

  return (
    <S.QuickAddWrapper ref={wrapperRef}>
      <S.QuickAddInput
        type="text"
        value={query}
        placeholder={saving ? 'Adicionando...' : 'O que você comeu? (o horário define o período)'}
        disabled={saving}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setHighlighted(-1); }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />
      {open && (
        <S.QuickAddDropdown>
          {filtered.length === 0 ? (
            <S.DropdownEmpty>Nenhum alimento, refeição ou receita encontrado.</S.DropdownEmpty>
          ) : (
            filtered.map((item, i) => (
              <S.DropdownItem
                key={item.id}
                $active={i === highlighted}
                onMouseEnter={() => setHighlighted(i)}
                onMouseDown={(e) => { e.preventDefault(); select(item); }}
              >
                <span>{item.name}</span>
                <S.DropdownMeta>
                  <S.TypeBadge>{item.type}</S.TypeBadge>
                  {item.quantity}
                </S.DropdownMeta>
              </S.DropdownItem>
            ))
          )}
        </S.QuickAddDropdown>
      )}
    </S.QuickAddWrapper>
  );
}

export default QuickAdd;
