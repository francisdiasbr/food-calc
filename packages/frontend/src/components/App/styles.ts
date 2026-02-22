import styled from 'styled-components';

export const AppContainer = styled.div`
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
  margin: 0 auto;
  max-width: 1200px;
  min-height: 100vh;
  padding: 40px 20px;

  h1 {
    color: white;
    font-size: 2rem;
    margin-bottom: 20px;
    text-align: center;
  }
`;

export const TabBar = styled.div`
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-bottom: 24px;
`;

export const Tab = styled.button<{ $active?: boolean }>`
  background: ${props => props.$active ? 'white' : 'rgba(255, 255, 255, 0.25)'};
  border: 2px solid ${props => props.$active ? '#22c55e' : 'transparent'};
  border-radius: 10px;
  color: ${props => props.$active ? '#16a34a' : 'white'};
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  padding: 10px 20px;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.$active ? 'white' : 'rgba(255, 255, 255, 0.4)'};
  }
`;
