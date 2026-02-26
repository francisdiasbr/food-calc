import styled from 'styled-components';

export const AppContainer = styled.div`
  background: #faf9f7;
  margin: 0 auto;
  max-width: 1200px;
  min-height: 100vh;
  padding: 40px 20px;

  h1 {
    color: #2c2c2c;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 1.8rem;
    font-weight: 600;
    letter-spacing: -0.5px;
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
  background: ${props => props.$active ? '#fff' : 'transparent'};
  border: 1px solid ${props => props.$active ? '#d4d1c9' : '#c0bdb5'};
  border-radius: 8px;
  box-shadow: ${props => props.$active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none'};
  color: ${props => props.$active ? '#2c2c2c' : '#8a8780'};
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: ${props => props.$active ? '600' : '500'};
  padding: 10px 20px;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.$active ? '#fff' : '#f5f3ef'};
    color: ${props => props.$active ? '#2c2c2c' : '#5a5750'};
  }
`;
