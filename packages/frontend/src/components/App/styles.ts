import styled from 'styled-components';
import { bp, up } from '../../styles/breakpoints';

const PRIMARY = '#C05470';
const PRIMARY_DARK = '#A84560';

// Em telas largas o conteúdo para de esticar e centraliza — linhas muito longas
// (tabelas, listas, gráficos) ficam ilegíveis quando ocupam 2000px de largura.
const CONTENT_MAX_WIDTH = '1440px';

export const AppContainer = styled.div`
  background: #F0ECF8;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

export const TopBar = styled.header`
  background: #F6F1F8;
  border-bottom: 1px solid #DDD5EA;
  position: sticky;
  top: 0;
  z-index: 100;
`;

export const TopBarInner = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0 auto;
  max-width: ${CONTENT_MAX_WIDTH};
  padding: 10px 16px;
  width: 100%;

  ${up(bp.lg)} {
    align-items: center;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    padding: 12px 20px;
  }
`;

export const TitleRow = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
`;

export const Title = styled.h1`
  color: ${PRIMARY_DARK};
  font-family: "SF Pro Text", system-ui, sans-serif;
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: -0.5px;
  margin: 0;
  text-transform: lowercase;
  white-space: nowrap;
  display: none;

  ${up(bp.xl)} {
    display: block;
  }
`;

export const TitleEmoji = styled.span`
  cursor: pointer;
  font-size: 1.4rem;
  line-height: 1;

  ${up(bp.xl)} {
    display: none;
  }
`;

export const HamburgerButton = styled.button`
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 4px;

  span {
    background: ${PRIMARY};
    border-radius: 2px;
    display: block;
    height: 2px;
    transition: all 0.2s;
    width: 22px;
  }

  ${up(bp.lg)} {
    display: none;
  }
`;

export const TabBar = styled.nav`
  display: none;
  gap: 2px;
  justify-content: center;
  justify-self: end;

  ${up(bp.lg)} {
    display: flex;
    flex-wrap: nowrap;
  }
`;

export const Tab = styled.button<{ $active?: boolean }>`
  background: transparent;
  border: none;
  border-bottom: 2px solid ${props => props.$active ? PRIMARY : 'transparent'};
  flex-shrink: 0;
  color: ${props => props.$active ? '#1a1a1a' : '#999'};
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  letter-spacing: 0.3px;
  padding: 8px 14px 10px;
  text-transform: lowercase;
  transition: all 0.2s;

  &:hover {
    color: ${props => props.$active ? '#1a1a1a' : '#555'};
  }
`;

export const MobileMenu = styled.div<{ $open: boolean }>`
  border-top: 1px solid #DDD5EA;
  display: ${props => props.$open ? 'flex' : 'none'};
  flex-direction: column;

  ${up(bp.lg)} {
    display: none;
  }
`;

export const MobileTab = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? '#FBF0F3' : 'transparent'};
  border: none;
  border-bottom: 1px solid #EDE7F5;
  color: ${props => props.$active ? PRIMARY : '#475569'};
  cursor: pointer;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 14px 20px;
  text-align: left;
  text-transform: lowercase;
  transition: background 0.15s;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #EDE7F5;
    color: ${props => props.$active ? PRIMARY : '#334155'};
  }
`;

export const ContentArea = styled.main`
  margin: 0 auto;
  max-width: ${CONTENT_MAX_WIDTH};
  padding: 16px 16px 32px;
  width: 100%;

  ${up(bp.lg)} {
    padding: 24px 20px 40px;
  }
`;
