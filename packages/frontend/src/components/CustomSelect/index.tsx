import { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  position: relative;
  width: 100%;
`;

const Trigger = styled.button<{ $open?: boolean }>`
  align-items: center;
  background: white;
  border: 1px solid ${props => props.$open ? '#C05470' : '#cbd5e1'};
  border-radius: 8px;
  box-shadow: ${props => props.$open ? '0 0 0 3px rgba(192,84,112,0.1)' : 'none'};
  color: #1e293b;
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: 0.9rem;
  justify-content: space-between;
  outline: none;
  padding: 10px 14px;
  text-align: left;
  transition: border-color 0.2s, box-shadow 0.2s;
  width: 100%;
`;

const Chevron = styled.span<{ $open?: boolean }>`
  color: #94a3b8;
  flex-shrink: 0;
  font-size: 0.65rem;
  margin-left: 8px;
  transition: transform 0.15s;
  transform: rotate(${props => props.$open ? '180deg' : '0deg'});
`;

const Dropdown = styled.div`
  background: white;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  left: 0;
  max-height: 260px;
  overflow-y: auto;
  padding: 4px 0;
  position: absolute;
  right: 0;
  top: calc(100% + 4px);
  z-index: 300;
`;

const Option = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#EDE7F5' : 'transparent'};
  color: #1e293b;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 9px 14px;
  transition: background 0.1s;

  &:hover { background: #EDE7F5; }
`;

interface Props {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  id?: string;
}

export default function CustomSelect({ value, onChange, options, placeholder = 'Selecionar', id }: Props) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const selectedLabel = options.find(o => o.value === value)?.label ?? placeholder;

  return (
    <Wrapper ref={wrapperRef} id={id}>
      <Trigger $open={open} onClick={() => setOpen(o => !o)} type="button">
        <span style={{ color: value ? '#1e293b' : '#94a3b8' }}>{selectedLabel}</span>
        <Chevron $open={open}>▼</Chevron>
      </Trigger>
      {open && (
        <Dropdown>
          <Option $active={value === ''} onMouseDown={() => { onChange(''); setOpen(false); }}>
            {placeholder}
          </Option>
          {options.map(opt => (
            <Option
              key={opt.value}
              $active={opt.value === value}
              onMouseDown={() => { onChange(opt.value); setOpen(false); }}
            >
              {opt.label}
            </Option>
          ))}
        </Dropdown>
      )}
    </Wrapper>
  );
}
