import styled from 'styled-components';
import * as ui from '../component/ui';

export const Container = ui.PageContainerCompact;

export const Header = styled.div`
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
`;

export const Title = ui.PageTitle;

export const AvgLabel = styled.span`
  color: var(--text-muted);
  font-size: 0.85rem;
`;

export const Section = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
`;

export const SectionTitle = ui.SectionTitle;

export const EmptyText = styled.div`
  color: var(--text-muted);
  font-size: 0.9rem;
  padding: 24px 0;
  text-align: center;
`;

export const ErrorText = ui.ErrorText;
