import styled from 'styled-components';

export const Container = styled.div`
  margin: 0 auto;
  max-width: 600px;
  padding: 24px 16px;
`;

export const EmptyMsg = styled.p`
  color: var(--text-faint);
  font-size: 0.9rem;
  padding: 32px 0;
  text-align: center;
`;

export const CategoryGroup = styled.div`
  margin-bottom: 20px;
`;

export const CategoryLabel = styled.div`
  color: var(--primary);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.8px;
  margin-bottom: 6px;
  text-transform: uppercase;
`;
