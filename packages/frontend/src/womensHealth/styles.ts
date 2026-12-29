import styled from 'styled-components';
import { up } from '../app/styles/breakpoints';

export const Card = styled.section`
  background: var(--surface);
  border: 1.5px solid var(--border-soft);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 16px;
`;

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  max-width: 760px;
  padding: 16px;
`;

export const Day = styled.strong`
  color: var(--primary);
  font-size: 1.6rem;
`;

export const ErrorMsg = styled.p`
  color: var(--danger);
  font-size: 0.85rem;
`;

export const Field = styled.label`
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  font-size: 0.75rem;
  gap: 4px;
`;

export const Form = styled.form`
  align-items: flex-end;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

export const Input = styled.input`
  border: 1.5px solid var(--border-soft);
  border-radius: 8px;
  color: var(--text);
  font: inherit;
  padding: 6px 10px;
`;

export const Label = styled.span`
  color: var(--text-faint);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
`;

export const Note = styled.span`
  color: var(--text-faint);
  font-size: 0.78rem;
`;

export const PhaseCard = styled(Card)<{ $current: boolean }>`
  background: ${({ $current }) => ($current ? 'var(--primary-soft)' : 'var(--surface)')};
  border-color: ${({ $current }) => ($current ? 'var(--primary)' : 'var(--border-soft)')};
`;

export const PhaseGrid = styled.div`
  display: grid;
  gap: 12px;

  ${up('600px')} {
    grid-template-columns: 1fr 1fr;
  }
`;

export const RemoveButton = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 1rem;
  margin-left: auto;

  &:hover {
    color: var(--danger);
  }
`;

export const Row = styled.div`
  align-items: center;
  border-top: 1px solid var(--border-soft);
  color: var(--text);
  display: flex;
  flex-wrap: wrap;
  font-size: 0.85rem;
  gap: 10px;
  padding-top: 8px;
`;

export const SaveButton = styled.button`
  background: var(--primary);
  border: none;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  font-weight: 600;
  padding: 8px 16px;

  &:disabled {
    opacity: 0.5;
  }
`;

export const Text = styled.p`
  color: var(--text-soft);
  font-size: 0.85rem;
  line-height: 1.4;
`;

export const Title = styled.h3`
  color: var(--text);
  font-size: 0.95rem;
  font-weight: 600;
`;
