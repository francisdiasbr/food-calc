import styled from 'styled-components';

export const AppContainer = styled.div`
  background: #f8fafc;
  min-height: 100vh;
`;

export const TopBar = styled.header`
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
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
  padding: 14px 20px 0;

  @media (max-width: 600px) {
    flex-direction: column;
    gap: 10px;
  }
`;

export const Title = styled.h1`
  color: #1e293b;
  font-size: 1.3rem;
  font-weight: 700;
  letter-spacing: -0.3px;
  margin: 0;
  white-space: nowrap;
`;

export const TabBar = styled.nav`
  display: flex;
  gap: 4px;
`;

export const Tab = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? '#f8fafc' : 'transparent'};
  border: 1px solid ${props => props.$active ? '#e2e8f0' : 'transparent'};
  border-bottom: ${props => props.$active ? '1px solid #f8fafc' : '1px solid transparent'};
  border-radius: 8px 8px 0 0;
  color: ${props => props.$active ? '#4f46e5' : '#64748b'};
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: ${props => props.$active ? '600' : '500'};
  padding: 8px 16px;
  transition: all 0.2s;

  &:hover {
    color: ${props => props.$active ? '#4f46e5' : '#334155'};
  }
`;

export const SearchPortal = styled.div`
  margin: 0 auto;
  max-width: 1200px;
  padding: 12px 20px 14px;
`;

export const ContentArea = styled.main`
  margin: 0 auto;
  max-width: 1200px;
  padding: 24px 20px 40px;
`;
