import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';

const Wrapper = styled.div`
  position: relative;
`;

const Trigger = styled.button<{ $open?: boolean }>`
  align-items: center;
  background: white;
  border: 1px solid ${props => props.$open ? '#C05470' : '#EFBDCA'};
  border-radius: 6px;
  box-shadow: ${props => props.$open ? '0 0 0 2px rgba(192,84,112,0.12)' : 'none'};
  color: #1e293b;
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: 0.8rem;
  gap: 6px;
  padding: 2px 8px;
  white-space: nowrap;

  &:focus { outline: none; }
`;

const Chevron = styled.span<{ $open?: boolean }>`
  color: #94a3b8;
  display: inline-block;
  font-size: 0.6rem;
  transition: transform 0.15s;
  transform: rotate(${props => props.$open ? '180deg' : '0deg'});
`;

const Dropdown = styled.div<{ $top: number; $left: number }>`
  background: white;
  border: 1px solid #E0D8EC;
  border-radius: 10px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.1);
  left: ${props => props.$left}px;
  max-height: 240px;
  min-width: 120px;
  overflow-y: auto;
  padding: 4px 0;
  position: fixed;
  top: ${props => props.$top}px;
  z-index: 9999;
`;

const Option = styled.div<{ $active?: boolean; $special?: boolean }>`
  color: ${props => props.$special ? '#C05470' : '#1e293b'};
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 7px 12px;
  background: ${props => props.$active ? '#EDE7F5' : 'transparent'};
  transition: background 0.1s;

  &:hover { background: #EDE7F5; }
`;

const Input = styled.input`
  border: 1px solid #EFBDCA;
  border-radius: 6px;
  font-family: inherit;
  font-size: 0.8rem;
  padding: 2px 6px;
  width: 90px;

  &:focus { border-color: #C05470; outline: none; }
`;

function getPresets(quantity: string): string[] {
  const q = quantity.toLowerCase();
  if (q.includes('unidade')) {
    const gramsMatch = quantity.match(/\((\d+(?:\.\d+)?)g\)/i);
    const gramsPerUnit = gramsMatch ? parseFloat(gramsMatch[1]) : null;
    return Array.from({ length: 8 }, (_, i) => {
      const n = i + 1;
      const label = `${n} unidade${n > 1 ? 's' : ''}`;
      return gramsPerUnit ? `${label} (${Math.round(n * gramsPerUnit)}g)` : label;
    });
  }
  if (q.includes('ml')) {
    const presets: string[] = [];
    for (let v = 20; v <= 500; v += 20) presets.push(`${v}ml`);
    return presets;
  }
  const presets: string[] = [];
  for (let g = 100; g <= 500; g += 50) presets.push(`${g}g`);
  return presets;
}

interface Props {
  quantity: string;
  onSelect: (qty: string) => void;
  onCancel: () => void;
}

export default function QtySelect({ quantity, onSelect, onCancel }: Props) {
  const [open, setOpen] = useState(true);
  const [customMode, setCustomMode] = useState(false);
  const [customValue, setCustomValue] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!open) { onCancel(); return; }
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open, onCancel]);

  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setDropdownPos({ top: rect.bottom + 4, left: rect.left });
  }, [open]);

  if (customMode) {
    return (
      <Input
        autoFocus
        value={customValue}
        placeholder={quantity}
        onChange={(e) => setCustomValue(e.target.value)}
        onBlur={() => { if (customValue.trim()) onSelect(customValue.trim()); else onCancel(); }}
        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
          if (e.key === 'Enter' && customValue.trim()) { e.preventDefault(); onSelect(customValue.trim()); }
          if (e.key === 'Escape') onCancel();
        }}
      />
    );
  }

  return (
    <Wrapper ref={wrapperRef}>
      <Trigger ref={triggerRef} $open={open} onClick={() => setOpen(o => !o)}>
        {quantity}
        <Chevron $open={open}>▼</Chevron>
      </Trigger>
      {open && createPortal(
        <Dropdown $top={dropdownPos.top} $left={dropdownPos.left}>
          {getPresets(quantity).map(p => (
            <Option key={p} $active={p === quantity} onMouseDown={() => { setOpen(false); onSelect(p); }}>
              {p}
            </Option>
          ))}
          <Option $special onMouseDown={() => { setOpen(false); setCustomMode(true); }}>
            Outro...
          </Option>
        </Dropdown>,
        document.body
      )}
    </Wrapper>
  );
}
