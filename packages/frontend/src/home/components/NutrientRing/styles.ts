import styled from 'styled-components';

export const RingAmount = styled.span`
  color: var(--text-faint);
  font-size: 0.68rem;
  text-align: center;
`;

export const RingCard = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 2px;
`;

export const RingLabel = styled.span`
  color: var(--text);
  font-size: 0.78rem;
  font-weight: 600;
  margin-top: 6px;
  text-align: center;
`;

export const RingValue = styled.span`
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 700;
  position: absolute;
`;

export const RingWrapper = styled.div`
  align-items: center;
  display: flex;
  justify-content: center;
  position: relative;
`;
