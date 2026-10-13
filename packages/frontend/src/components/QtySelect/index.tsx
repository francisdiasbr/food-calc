import { useRef } from 'react';
import CreatableSelect from 'react-select/creatable';
import type { StylesConfig, SingleValue } from 'react-select';

interface Option {
  label: string;
  value: string;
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
      return { label: v, value: v };
    });
  }
  if (q.includes('ml')) {
    const opts: Option[] = [];
    for (let v = 20; v <= 500; v += 20) opts.push({ label: `${v}ml`, value: `${v}ml` });
    return opts;
  }
  const opts: Option[] = [];
  for (let g = 100; g <= 500; g += 50) opts.push({ label: `${g}g`, value: `${g}g` });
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
  dropdownIndicator: (base) => ({ ...base, padding: '0 4px', color: '#94a3b8' }),
  indicatorsContainer: (base) => ({ ...base, height: 28 }),
  indicatorSeparator: () => ({ display: 'none' }),
  input: (base) => ({ ...base, margin: 0, padding: 0 }),
  menu: (base) => ({
    ...base,
    borderRadius: 10,
    border: '1px solid #E0D8EC',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
    fontSize: '0.82rem',
  }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  noOptionsMessage: (base) => ({ ...base, fontSize: '0.8rem', color: '#94a3b8' }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? '#EDE7F5' : state.isFocused ? '#EDE7F5' : 'transparent',
    color: '#1e293b',
    fontWeight: state.isSelected ? 600 : 400,
    padding: '7px 12px',
    cursor: 'pointer',
  }),
  singleValue: (base) => ({ ...base, color: '#1e293b', fontSize: '0.8rem' }),
  valueContainer: (base) => ({ ...base, padding: '0 6px' }),
};

interface Props {
  onCancel: () => void;
  onSelect: (qty: string) => void;
  quantity: string;
}

export default function QtySelect({ onCancel, onSelect, quantity }: Props) {
  const options = getPresets(quantity);
  const current: Option = { label: quantity, value: quantity };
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
      defaultMenuIsOpen
      formatCreateLabel={(input) => `Usar "${input}"`}
      isClearable={false}
      menuIsOpen
      menuPortalTarget={document.body}
      menuPosition="fixed"
      noOptionsMessage={() => 'Digite uma quantidade'}
      onChange={handleChange}
      onMenuClose={handleMenuClose}
      options={options}
      placeholder={quantity}
      styles={selectStyles}
      value={current}
    />
  );
}
