import styled from 'styled-components';
import { bp, up } from '../../../app/styles/breakpoints';

export const MobileCategoryButton = styled.button<{ $open?: boolean }>`
  align-items: center;
  background: var(--surface);
  border: 1.5px solid ${props => props.$open ? '#C05470' : '#D4C8E0'};
  border-radius: 24px;
  box-shadow: ${props => props.$open ? '0 0 0 3px rgba(192, 84, 112, 0.1)' : 'none'};
  color: var(--text);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: 0.9rem;
  justify-content: space-between;
  outline: none;
  padding: 10px 16px;
  transition: border-color 0.2s, box-shadow 0.2s;
  width: 100%;
`;

export const MobileCategoryChevron = styled.span<{ $open?: boolean }>`
  color: var(--text-faint);
  display: inline-block;
  font-size: 0.65rem;
  margin-left: 8px;
  transition: transform 0.2s;
  transform: rotate(${props => props.$open ? '180deg' : '0deg'});
`;

export const MobileCategoryDropdown = styled.div`
  background: var(--surface);
  border: 1.5px solid var(--border-strong);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  left: 0;
  max-height: 260px;
  overflow-y: auto;
  padding: 6px 0;
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 100;
`;

export const MobileCategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#EDE7F5' : 'transparent'};
  color: var(--text);
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 10px 16px;
  transition: background 0.1s;

  &:hover {
    background: var(--surface-alt);
  }
`;

export const MobileCategoryWrapper = styled.div`
  position: relative;
  width: 100%;

  ${up(bp.lg)} {
    display: none;
  }
`;
