import styled from 'styled-components';
import { bp, up } from '../../../app/styles/breakpoints';
import { getGroupColor } from '../../styles';

export const Sidebar = styled.nav<{ $collapsed?: boolean }>`
  background: #E8E1F4;
  border-radius: 20px;
  display: none;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1px;
  padding: 8px;
  width: 100%;

  ${up(bp.lg)} {
    display: flex;
  }

  ${up(bp.lg)} {
    align-self: stretch;
    flex-direction: column;
    flex-shrink: 0;
    flex-wrap: nowrap;
    min-height: calc(100vh - 160px);
    overflow: hidden;
    position: sticky;
    top: 80px;
    transition: width 0.22s ease;
    width: ${props => props.$collapsed ? '44px' : '250px'};
  }
`;

export const SidebarCount = styled.span`
  background: rgba(0, 0, 0, 0.07);
  border-radius: 8px;
  flex-shrink: 0;
  font-size: 0.65rem;
  font-weight: 600;
  padding: 1px 6px;
`;

export const SidebarGroupItem = styled.button<{ $active?: boolean; $groupLabel: string }>`
  align-items: center;
  background: ${props => getGroupColor(props.$groupLabel).bg};
  border: 1.5px solid ${props => props.$active ? getGroupColor(props.$groupLabel).text : getGroupColor(props.$groupLabel).border};
  border-radius: 10px;
  color: ${props => getGroupColor(props.$groupLabel).text};
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: 0.7rem;
  font-weight: 700;
  gap: 7px;
  letter-spacing: 0.08em;
  margin-top: 6px;
  padding: 9px 10px;
  text-align: left;
  text-transform: uppercase;
  transition: border-color 0.15s, box-shadow 0.15s;
  width: 100%;

  &:first-of-type {
    margin-top: 0;
  }

  &:hover {
    box-shadow: 0 0 0 2px ${props => getGroupColor(props.$groupLabel).border};
  }
`;

export const SidebarLabel = styled.span`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const SidebarToggleBtn = styled.button<{ $collapsed?: boolean }>`
  align-items: center;
  align-self: ${props => props.$collapsed ? 'center' : 'flex-end'};
  background: none;
  border: none;
  border-radius: 8px;
  color: var(--text-faint);
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  justify-content: center;
  margin-bottom: ${props => props.$collapsed ? '0' : '4px'};
  padding: 5px;
  transition: color 0.18s, background 0.18s;

  &:hover {
    background: rgba(192, 84, 112, 0.08);
    color: var(--primary);
  }
`;
