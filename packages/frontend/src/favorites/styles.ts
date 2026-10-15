import styled from 'styled-components';
import { bp, up } from '../app/styles/breakpoints';
import * as ui from '../component/ui';

const CATEGORY_COLORS: Record<string, { accent: string; bg: string; text: string }> = {
  'Frutas Tropicais':          { accent: '#f59e0b', bg: '#fef9c3', text: '#854d0e' },
  'Frutas Subtropicais':       { accent: '#10b981', bg: '#ecfdf5', text: '#065f46' },
  'Frutas Cítricas':           { accent: '#f97316', bg: '#fff7ed', text: '#7c2d12' },
  'Rosáceas Pomóideas':        { accent: '#f87171', bg: '#fef2f2', text: '#991b1b' },
  'Rosáceas Drupas':           { accent: '#fb7185', bg: '#fff1f2', text: '#9f1239' },
  'Bagas & Frutas Vermelhas':  { accent: '#db2777', bg: '#fdf2f8', text: '#831843' },
  Cucurbitáceas:               { accent: '#4ade80', bg: '#f0fdf4', text: '#14532d' },
  Legumes:          { accent: '#10b981', bg: '#d1fae5', text: '#065f46' },
  Crucíferas:       { accent: '#16a34a', bg: '#bbf7d0', text: '#14532d' },
  Carnes:           { accent: '#dc2626', bg: '#fee2e2', text: '#7f1d1d' },
  Proteínas:        { accent: '#ef4444', bg: '#fecaca', text: '#991b1b' },
  Oleaginosas:      { accent: '#b45309', bg: '#fef3c7', text: '#713f12' },
  Cereais:          { accent: '#d97706', bg: '#fef9c3', text: '#92400e' },
  Grãos:            { accent: '#ca8a04', bg: '#fefce8', text: '#713f12' },
  Farinhas:         { accent: '#d4a017', bg: '#fdf4e7', text: '#78350f' },
  Massas:           { accent: '#c2820a', bg: '#fdf4e7', text: '#78350f' },
  Pães:        { accent: '#a8742a', bg: '#f5f0e6', text: '#78350f' },
  Laticínios:       { accent: '#3b82f6', bg: '#dbeafe', text: '#1e40af' },
  Bebidas:          { accent: '#06b6d4', bg: '#cffafe', text: '#155e75' },
  Gorduras:         { accent: '#eab308', bg: '#fef08a', text: '#713f12' },
  Condimentos:      { accent: '#f97316', bg: '#fff7ed', text: '#7c2d12' },
  'Fast Food':      { accent: '#ea580c', bg: '#ffedd5', text: '#9a3412' },
  Industrializado:  { accent: '#C05470', bg: '#FBF0F3', text: '#8A3048' },
  Doces:            { accent: '#ec4899', bg: '#fce7f3', text: '#9d174d' },
  Leguminosas:      { accent: '#059669', bg: '#d9f5e8', text: '#14532d' },
  Suplementos:      { accent: '#7c3aed', bg: '#ede9fe', text: '#4c1d95' },
  Tubérculos:       { accent: '#c47c2a', bg: '#fef0db', text: '#7c3000' },
  Refeições:        { accent: '#f59e0b', bg: '#fef3c7', text: '#92400e' },
  'Não categorizado': { accent: '#94a3b8', bg: '#EDE7F5', text: '#475569' },
};

export function getCategoryColor(cat: string) {
  return CATEGORY_COLORS[cat] || CATEGORY_COLORS['Não categorizado'];
}

export const Container = ui.PageContainer;

export const SearchBar = styled.div`
  background: #F2FBDD;
  border: 1px solid #B9A6D6;
  border-radius: 20px;
  display: flex;
  padding: 20px;
  width: 100%;
`;

const GROUP_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  'Frutas':                   { bg: '#fefce8', border: '#fde68a', text: '#a16207' },
  'Vegetais':                 { bg: '#f0fdf4', border: '#bbf7d0', text: '#16a34a' },
  'Proteínas':                { bg: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
  'Processados':              { bg: '#fff7ed', border: '#fed7aa', text: '#c2410c' },
  'Grãos & Cereais':          { bg: '#fffbeb', border: '#fde68a', text: '#b45309' },
  'Laticínios & Oleaginosas': { bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
  'Outros':                   { bg: '#f8fafc', border: '#e2e8f0', text: '#64748b' },
};

export function getGroupColor(label: string) {
  return GROUP_COLORS[label] ?? GROUP_COLORS.Outros;
}

export const FoodNameEditBtn = styled.button`
  background: var(--primary);
  border: none;
  border-radius: 12px;
  color: white;
  cursor: pointer;
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  padding: 4px 8px;
  text-transform: uppercase;
  white-space: nowrap;
`;

// Nutri-Score official design
export const NUTRI_GRADE_FULL: Record<string, string> = {
  A: '#2e7d32',
  B: '#7cb342',
  C: '#f9a825',
  D: '#ef6c00',
  E: '#c62828',
};
export const NUTRI_GRADE_LIGHT: Record<string, string> = {
  A: '#c8e6c9',
  B: '#dcedc8',
  C: '#fff9c4',
  D: '#ffe0b2',
  E: '#ffcdd2',
};

export const NutriScoreScale = styled.span`
  align-items: flex-end;
  display: inline-flex;
  gap: 2px;
`;

export const NutriSegment = styled.span<{ $active: boolean; $grade: string }>`
  align-items: center;
  background: ${p => p.$active
    ? (NUTRI_GRADE_FULL[p.$grade] ?? '#999')
    : (NUTRI_GRADE_LIGHT[p.$grade] ?? '#ddd')};
  border-radius: ${p => p.$active ? '5px' : '3px'};
  color: ${p => p.$active ? '#fff' : 'rgba(0,0,0,0.35)'};
  display: inline-flex;
  font-size: ${p => p.$active ? '0.78rem' : '0.6rem'};
  font-weight: 900;
  height: ${p => p.$active ? '24px' : '17px'};
  justify-content: center;
  letter-spacing: 0;
  width: ${p => p.$active ? '20px' : '14px'};
`;

export const NutriScoreValue = styled.span`
  color: var(--text-muted);
  font-size: 0.65rem;
  font-weight: 600;
  margin-left: 4px;
  white-space: nowrap;
`;

export const NutriScoreBadge = styled.span`
  background: var(--primary-soft);
  border: 1px solid var(--primary-border);
  border-radius: 20px;
  color: #8A3048;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 3px 10px;
  white-space: nowrap;
`;

export const EmptyText = ui.EmptyText;

export const ErrorText = ui.ErrorText;

export const BtnLabel = styled.span`
  display: none;

  ${up(bp.lg)} {
    display: inline;
  }
`;

export const BtnIcon = styled.span`
  display: inline;
  font-size: 1.1rem;
  line-height: 1;

  ${up(bp.lg)} {
    display: none;
  }
`;

/* --- Master-Detail Layout --- */

export const MasterDetail = styled.div`
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 16px;

  ${up(bp.lg)} {
    flex-direction: row;
  }
`;

export const DetailPanel = styled.div<{ $visible?: boolean }>`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: ${props => props.$visible ? 'block' : 'none'};
  padding: 24px 16px;
  width: 100%;

  ${up(bp.lg)} {
    display: block;
    flex-shrink: 0;
    max-height: calc(100vh - 140px);
    overflow-y: auto;
    padding: 24px;
    position: sticky;
    top: 140px;
    width: 420px;
  }
`;

export const DetailEmpty = styled.div`
  color: var(--text-faint);
  font-size: 0.9rem;
  font-style: italic;
  padding: 40px 0;
  text-align: center;
`;

export const AltQtyCancelBtn = styled.button`
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.75rem;

  &:hover {
    color: var(--danger);
  }
`;

export const Toast = styled.div`
  align-items: center;
  background: var(--text);
  border-radius: 12px;
  top: 32px;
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
  transform: translateX(-50%);
  z-index: 1000;
`;

export const ToastClose = styled.button`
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

export const CalorieEditInput = styled.input`
  background: transparent;
  border: none;
  border-bottom: 1.5px solid var(--border-strong);
  color: var(--text);
  flex-shrink: 1;
  font-size: 2.2rem;
  font-weight: 900;
  line-height: 1;
  min-width: 60px;
  text-align: right;
  width: 150px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    display: none;
  }
`;

export const NutrientInlineEdit = styled.div`
  align-items: baseline;
  display: flex;
  gap: 3px;
`;

export const NutrientValueInput = styled.input`
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--border-strong);
  font-family: inherit;
  font-size: 0.85rem;
  text-align: right;
  width: 52px;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    display: none;
  }
`;

export const AddNutrientRow = styled.div`
  align-items: center;
  border-top: 1px solid #e2e8f0;
  display: flex;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;

  select {
    border: 1px solid var(--border-strong);
    border-radius: 4px;
    color: var(--text-soft);
    flex: 1;
    font-family: inherit;
    font-size: 0.75rem;
    padding: 4px 6px;

    &:focus {
      border-color: var(--primary);
      outline: none;
    }
  }
`;

export const NutrientLabelTitleRow = styled.div`
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
`;

export const NutrientEditPencil = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  flex-shrink: 0;
  font-size: 0.85rem;
  line-height: 1;
  padding: 2px 0 0 8px;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const NutrientPropagateBtn = styled.button<{ $loading?: boolean }>`
  background: none;
  border: none;
  color: ${props => props.$loading ? '#C05470' : '#94a3b8'};
  cursor: ${props => props.$loading ? 'default' : 'pointer'};
  flex-shrink: 0;
  font-size: 0.9rem;
  line-height: 1;
  padding: 2px 0 0 6px;
  transition: color 0.2s;

  &:hover:not(:disabled) {
    color: var(--primary);
  }
`;

export const NutrientEditUnit = styled.span`
  color: var(--text-faint);
  font-size: 0.68rem;
  text-align: right;
  width: 26px;
`;

export const NutrientEditCompositionGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;

  label {
    color: var(--text-soft);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }

  textarea {
    background: #f8f7fb;
    border: 1.5px solid #d1c4e9;
    border-radius: 7px;
    color: #2d2250;
    font-family: inherit;
    font-size: 0.82rem;
    line-height: 1.4;
    padding: 7px 10px;
    resize: vertical;
    width: 100%;

    &:focus {
      border-color: #7c3aed;
      outline: none;
    }
  }
`;
