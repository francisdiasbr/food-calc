import styled from 'styled-components';

// Primitivos de estilo compartilhados entre as páginas. Cada styles.ts reexporta
// o que usa com o nome local (ex.: export const Container = ui.PageContainer).

export const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const PanelTitle = styled.h3`
  color: var(--text);
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
`;

export const CalorieBadge = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  white-space: nowrap;
`;

export const NutritionCardBody = styled.div`
  display: flex;
  flex-direction: column;
  padding: 8px 14px;
`;

export const EmptyText = styled.div`
  color: var(--text-muted);
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;

export const ChartHeader = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
`;

export const SectionTitle = styled.h3`
  color: var(--text);
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
`;

export const ChartToggle = styled.div`
  background: var(--surface-alt);
  border-radius: 10px;
  display: flex;
  gap: 2px;
  padding: 3px;
`;

export const ErrorText = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  color: #991b1b;
  padding: 12px;
  text-align: center;
`;

export const PageContainerCompact = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
`;

export const PageTitle = styled.h2`
  color: var(--text);
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
`;

export const EditButton = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 0.9rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const DeleteButton = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 0.85rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--danger);
  }
`;

export const ChevronIcon = styled.span<{ $expanded?: boolean }>`
  color: var(--text-faint);
  display: inline-block;
  font-size: 0.7rem;
  transition: transform 0.25s ease;
  transform: rotate(${props => props.$expanded ? '180deg' : '0deg'});
`;

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#FBF0F3' : 'transparent'};
  color: ${props => props.$active ? '#8A3048' : '#1e293b'};
  cursor: pointer;
  font-size: 0.82rem;
  padding: 7px 14px;
  transition: background 0.15s;

  &:hover {
    background: #d6f5e8;
  }
`;
