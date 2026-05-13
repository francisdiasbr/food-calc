import styled from 'styled-components';

const PRIMARY = '#C05470';
const PRIMARY_DARK = '#A84560';

export const AppContainer = styled.div`
  background: #EAE5F2;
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
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin: 0 auto;
  max-width: 1200px;
  padding: 12px 20px 12px;

  @media (max-width: 600px) {
    flex-direction: column;
    gap: 8px;
  }
`;

export const Title = styled.h1`
  color: ${PRIMARY_DARK};
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: -0.5px;
  margin: 0;
  text-transform: lowercase;
  white-space: nowrap;
`;

export const TabBar = styled.nav`
  display: flex;
  gap: 2px;
`;

export const Tab = styled.button<{ $active?: boolean }>`
  background: transparent;
  border: none;
  border-bottom: 2px solid ${props => props.$active ? PRIMARY : 'transparent'};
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

export const SearchPortal = styled.div`
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  padding: 0 16px 2px;
`;

export const ContentArea = styled.main`
  margin: 0 auto;
  max-width: 1200px;
  padding: 24px 20px 40px;
`;
