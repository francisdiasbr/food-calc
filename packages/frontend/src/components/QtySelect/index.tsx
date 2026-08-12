import { useRef } from 'react';
import CreatableSelect from 'react-select/creatable';
import type { StylesConfig, SingleValue } from 'react-select';

interface Option {
  value: string;
  label: string;
}

function getPresets(quantity: string): Option[] {
  const q = quantity.toLowerCase();
  if (q.includes('unidade')) {
    const gramsMatch = quantity.match(/\((\d+(?:\.\d+)?)g\)/i);
    const gramsPerUnit = gramsMatch ? parseFloat(gramsMatch[1]) : null;
    return Array.from({ length: 8 }, (_, i) => {
      const n = i + 1;
      const label = `${n} unidade${n > 1 ? 's' : ''}`;
      const v = gramsPerUnit ? `${label} (${Math.round(n * gramsPerUnit)}g)` : label;
      return { value: v, label: v };
    });
  }
  if (q.includes('ml')) {
    const opts: Option[] = [];
    for (let v = 20; v <= 500; v += 20) opts.push({ value: `${v}ml`, label: `${v}ml` });
    return opts;
  }
  const opts: Option[] = [];
  for (let g = 100; g <= 500; g += 50) opts.push({ value: `${g}g`, label: `${g}g` });
  return opts;
}

const selectStyles: StylesConfig<Option, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 'unset',
    height: 28,
    minWidth: 130,
    borderColor: state.isFocused ? '#C05470' : '#EFBDCA',
    borderRadius: 6,
    boxShadow: state.isFocused ? '0 0 0 2px rgba(192,84,112,0.12)' : 'none',
    fontSize: '0.8rem',
    cursor: 'pointer',
    '&:hover': { borderColor: '#C05470' },
  }),
  valueContainer: (base) => ({ ...base, padding: '0 6px' }),
  input: (base) => ({ ...base, margin: 0, padding: 0 }),
  indicatorsContainer: (base) => ({ ...base, height: 28 }),
  dropdownIndicator: (base) => ({ ...base, padding: '0 4px', color: '#94a3b8' }),
  indicatorSeparator: () => ({ display: 'none' }),
  menu: (base) => ({
    ...base,
    borderRadius: 10,
    border: '1px solid #E0D8EC',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
    fontSize: '0.82rem',
  }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? '#EDE7F5' : state.isFocused ? '#EDE7F5' : 'transparent',
    color: '#1e293b',
    fontWeight: state.isSelected ? 600 : 400,
    padding: '7px 12px',
    cursor: 'pointer',
  }),
  singleValue: (base) => ({ ...base, color: '#1e293b', fontSize: '0.8rem' }),
  noOptionsMessage: (base) => ({ ...base, fontSize: '0.8rem', color: '#94a3b8' }),
};

interface Props {
  quantity: string;
  onSelect: (qty: string) => void;
  onCancel: () => void;
}

export default function QtySelect({ quantity, onSelect, onCancel }: Props) {
  const options = getPresets(quantity);
  const current: Option = { value: quantity, label: quantity };
  const selectedRef = useRef(false);

  function handleChange(opt: SingleValue<Option>) {
    if (opt) { selectedRef.current = true; onSelect(opt.value); }
    else onCancel();
  }

  // O react-select emite onMenuClose ANTES de onChange, então selectedRef ainda
  // é false aqui quando o usuário escolheu uma opção. Adia a decisão para depois
  // do onChange do mesmo evento — senão todo cancelamento atropela a seleção.
  function handleMenuClose() {
    setTimeout(() => {
      if (!selectedRef.current) onCancel();
    }, 0);
  }

  return (
    <CreatableSelect<Option, false>
      autoFocus
      menuIsOpen
      defaultMenuIsOpen
      options={options}
      value={current}
      onChange={handleChange}
      onMenuClose={handleMenuClose}
      styles={selectStyles}
      formatCreateLabel={(input) => `Usar "${input}"`}
      noOptionsMessage={() => 'Digite uma quantidade'}
      placeholder={quantity}
      isClearable={false}
      menuPortalTarget={document.body}
      menuPosition="fixed"
    />
  );
}
