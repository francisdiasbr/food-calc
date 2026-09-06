import { useRef, useState } from 'react';
import { useClickOutside } from '../../hooks/useClickOutside';
import { SuggestionItem } from '../../utils/foodSuggestions';
import * as S from './styles';

const TYPE_LABELS: Record<string, string> = { alimento: 'Alimento', 'refeição': 'Refeição', receita: 'Receita' };

interface FoodAutocompleteProps {
  autoFocus?: boolean;
  onDismiss?: () => void;
  onSelect: (item: SuggestionItem) => void;
  placeholder?: string;
  suggestions: SuggestionItem[];
  wideDropdown?: boolean;
}

/**
 * Campo de busca com dropdown de favoritos, refeições e receitas.
 *
 * Cada instância guarda o próprio texto e o próprio estado de abertura, então
 * a visão diária mantém o que foi digitado em cada período e a semanal só
 * monta o campo da célula ativa.
 */
function FoodAutocomplete({
  autoFocus,
  onDismiss,
  onSelect,
  placeholder = 'Buscar alimento, refeição ou receita...',
  suggestions,
  wideDropdown,
}: FoodAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(Boolean(autoFocus));
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    setHighlightedIndex(-1);
    onDismiss?.();
  };

  useClickOutside(wrapperRef, close, open);

  const q = query.trim().toLowerCase();
  const filtered = (q ? suggestions.filter(s => s.name.toLowerCase().includes(q)) : suggestions).slice(0, 10);

  const handleSelect = (item: SuggestionItem) => {
    setQuery('');
    setOpen(false);
    setHighlightedIndex(-1);
    onSelect(item);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(i => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(i => (i <= 0 ? filtered.length - 1 : i - 1));
    } else if (e.key === 'Enter' && highlightedIndex >= 0 && highlightedIndex < filtered.length) {
      e.preventDefault();
      handleSelect(filtered[highlightedIndex]);
    } else if (e.key === 'Escape') {
      close();
    }
  };

  return (
    <S.AutocompleteWrapper ref={wrapperRef}>
      <S.PeriodInput
        autoComplete="off"
        autoFocus={autoFocus}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setHighlightedIndex(-1); }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        type="text"
        value={query}
      />
      {open && filtered.length > 0 && (
        <S.Dropdown $wide={wideDropdown}>
          {filtered.map((item, idx) => (
            <S.DropdownItem
              key={item.id}
              $highlighted={idx === highlightedIndex}
              onMouseDown={() => handleSelect(item)}
            >
              <S.DropdownItemLeft>
                <S.DropdownItemName>{item.name}</S.DropdownItemName>
                <S.DropdownItemQty>{item.quantity}</S.DropdownItemQty>
              </S.DropdownItemLeft>
              <S.TypeBadge $type={item.type}>{TYPE_LABELS[item.type]}</S.TypeBadge>
            </S.DropdownItem>
          ))}
        </S.Dropdown>
      )}
    </S.AutocompleteWrapper>
  );
}

export default FoodAutocomplete;
