import styled from 'styled-components';

/** Aviso escuro, montado só enquanto visível (resultado de uma ação, com fechar opcional). */
export const Info = styled.div`
  align-items: center;
  background: var(--text);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  color: white;
  display: flex;
  font-size: 0.9rem;
  font-weight: 500;
  gap: 12px;
  justify-content: space-between;
  left: 50%;
  padding: 12px 20px;
  position: fixed;
  top: 32px;
  transform: translateX(-50%);
  z-index: 1000;
`;

export const Close = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0;

  &:hover {
    color: white;
  }
`;

/** Aviso verde de "salvo", sempre montado; aparece e some com transição. */
export const Success = styled.div<{ $visible?: boolean }>`
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 14px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  color: #166534;
  font-size: 0.9rem;
  font-weight: 500;
  left: 50%;
  opacity: ${props => props.$visible ? 1 : 0};
  padding: 13px 22px;
  pointer-events: none;
  position: fixed;
  top: 32px;
  transform: ${props => props.$visible
    ? 'translateX(-50%) translateY(0)'
    : 'translateX(-50%) translateY(-10px)'};
  transition: opacity 0.25s ease, transform 0.25s ease;
  white-space: nowrap;
  z-index: 9999;
`;

/** Aviso vermelho de falha; mesmo formato do de sucesso. */
export const ErrorBox = styled(Success)`
  background: #fef2f2;
  border-color: #fca5a5;
  color: #991b1b;
`;
