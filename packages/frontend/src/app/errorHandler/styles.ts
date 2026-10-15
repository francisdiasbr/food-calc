import styled from 'styled-components';

export const Box = styled.div`
  align-items: center;
  background: var(--surface, #fff);
  border: 1px solid var(--border, #e2e8f0);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 48px auto;
  max-width: 480px;
  padding: 32px 24px;
  text-align: center;
`;

export const Detail = styled.code`
  color: var(--text-faint, #94a3b8);
  font-size: 0.75rem;
  word-break: break-word;
`;

export const ReloadButton = styled.button`
  background: var(--primary, #C05470);
  border: none;
  border-radius: 10px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 10px 18px;
`;

export const Title = styled.h2`
  color: var(--text, #1e293b);
  font-size: 1.1rem;
  margin: 0;
`;
