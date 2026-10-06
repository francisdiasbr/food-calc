import styled from 'styled-components';
import { bp, up } from '../../styles/breakpoints';
import * as ui from '../../components/ui';

const CATEGORY_COLORS: Record<string, { bg: string; text: string; accent: string }> = {
  'Frutas Tropicais':          { bg: '#fef9c3', text: '#854d0e', accent: '#f59e0b' },
  'Frutas Subtropicais':       { bg: '#ecfdf5', text: '#065f46', accent: '#10b981' },
  'Frutas Cítricas':           { bg: '#fff7ed', text: '#7c2d12', accent: '#f97316' },
  'Rosáceas Pomóideas':        { bg: '#fef2f2', text: '#991b1b', accent: '#f87171' },
  'Rosáceas Drupas':           { bg: '#fff1f2', text: '#9f1239', accent: '#fb7185' },
  'Bagas & Frutas Vermelhas':  { bg: '#fdf2f8', text: '#831843', accent: '#db2777' },
  Cucurbitáceas:               { bg: '#f0fdf4', text: '#14532d', accent: '#4ade80' },
  Legumes:          { bg: '#d1fae5', text: '#065f46', accent: '#10b981' },
  Crucíferas:       { bg: '#bbf7d0', text: '#14532d', accent: '#16a34a' },
  Carnes:           { bg: '#fee2e2', text: '#7f1d1d', accent: '#dc2626' },
  Proteínas:        { bg: '#fecaca', text: '#991b1b', accent: '#ef4444' },
  Oleaginosas:      { bg: '#fef3c7', text: '#713f12', accent: '#b45309' },
  Cereais:          { bg: '#fef9c3', text: '#92400e', accent: '#d97706' },
  Grãos:            { bg: '#fefce8', text: '#713f12', accent: '#ca8a04' },
  Farinhas:         { bg: '#fdf4e7', text: '#78350f', accent: '#d4a017' },
  Massas:           { bg: '#fdf4e7', text: '#78350f', accent: '#c2820a' },
  Pães:        { bg: '#f5f0e6', text: '#78350f', accent: '#a8742a' },
  Laticínios:       { bg: '#dbeafe', text: '#1e40af', accent: '#3b82f6' },
  Bebidas:          { bg: '#cffafe', text: '#155e75', accent: '#06b6d4' },
  Gorduras:         { bg: '#fef08a', text: '#713f12', accent: '#eab308' },
  Condimentos:      { bg: '#fff7ed', text: '#7c2d12', accent: '#f97316' },
  'Fast Food':      { bg: '#ffedd5', text: '#9a3412', accent: '#ea580c' },
  Industrializado:  { bg: '#FBF0F3', text: '#8A3048', accent: '#C05470' },
  Doces:            { bg: '#fce7f3', text: '#9d174d', accent: '#ec4899' },
  Leguminosas:      { bg: '#d9f5e8', text: '#14532d', accent: '#059669' },
  Suplementos:      { bg: '#ede9fe', text: '#4c1d95', accent: '#7c3aed' },
  Tubérculos:       { bg: '#fef0db', text: '#7c3000', accent: '#c47c2a' },
  Refeições:        { bg: '#fef3c7', text: '#92400e', accent: '#f59e0b' },
  'Não categorizado': { bg: '#EDE7F5', text: '#475569', accent: '#94a3b8' },
};

function getCategoryColor(cat: string) {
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

export const Sidebar = styled.nav<{ $collapsed?: boolean }>`
  background: #E8E1F4;
  border-radius: 20px;
  display: none;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1px;
  padding: 8px;
  width: 100%;

  ${up(bp.lg)} {
    display: flex;
  }

  ${up(bp.lg)} {
    align-self: stretch;
    flex-direction: column;
    flex-shrink: 0;
    flex-wrap: nowrap;
    min-height: calc(100vh - 160px);
    overflow: hidden;
    position: sticky;
    top: 80px;
    transition: width 0.22s ease;
    width: ${props => props.$collapsed ? '44px' : '250px'};
  }
`;

export const SidebarToggleBtn = styled.button<{ $collapsed?: boolean }>`
  align-items: center;
  align-self: ${props => props.$collapsed ? 'center' : 'flex-end'};
  background: none;
  border: none;
  border-radius: 8px;
  color: var(--text-faint);
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  justify-content: center;
  margin-bottom: ${props => props.$collapsed ? '0' : '4px'};
  padding: 5px;
  transition: color 0.18s, background 0.18s;

  &:hover {
    background: rgba(192, 84, 112, 0.08);
    color: var(--primary);
  }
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

function getGroupColor(label: string) {
  return GROUP_COLORS[label] ?? { bg: '#f8fafc', border: '#e2e8f0', text: '#64748b' };
}

export const SidebarGroupItem = styled.button<{ $active?: boolean; $groupLabel: string }>`
  align-items: center;
  background: ${props => getGroupColor(props.$groupLabel).bg};
  border: 1.5px solid ${props => props.$active ? getGroupColor(props.$groupLabel).text : getGroupColor(props.$groupLabel).border};
  border-radius: 10px;
  color: ${props => getGroupColor(props.$groupLabel).text};
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: 0.7rem;
  font-weight: 700;
  gap: 7px;
  letter-spacing: 0.08em;
  margin-top: 6px;
  padding: 9px 10px;
  text-align: left;
  text-transform: uppercase;
  transition: border-color 0.15s, box-shadow 0.15s;
  width: 100%;

  &:first-of-type {
    margin-top: 0;
  }

  &:hover {
    box-shadow: 0 0 0 2px ${props => getGroupColor(props.$groupLabel).border};
  }
`;

export const SidebarLabel = styled.span`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const SidebarCount = styled.span`
  background: rgba(0, 0, 0, 0.07);
  border-radius: 8px;
  flex-shrink: 0;
  font-size: 0.65rem;
  font-weight: 600;
  padding: 1px 6px;
`;

export const ListSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ListSectionTitle = styled.h3<{ $category: string }>`
  align-items: center;
  color: ${props => getCategoryColor(props.$category).text};
  display: flex;
  font-size: 0.7rem;
  font-weight: 700;
  gap: 8px;
  letter-spacing: 0.08em;
  margin: 0;
  padding: 0 4px;
  text-transform: uppercase;

  &::before {
    background: ${props => getCategoryColor(props.$category).accent};
    border-radius: 50%;
    content: '';
    height: 7px;
    width: 7px;
  }
`;

export const ListCard = styled.div<{ $category?: string }>`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  overflow: visible;
`;

export const FavoriteRow = styled.div`
  &:not(:last-child) {
    border-bottom: 1px solid #EDE8DF;
  }

  &:first-child > div:first-child {
    border-radius: 20px 20px 0 0;
  }

  &:last-child > div:first-child {
    border-radius: 0 0 20px 20px;
  }

  &:only-child > div:first-child {
    border-radius: 20px;
  }
`;

export const FavoriteHeader = styled.div<{ $selected?: boolean }>`
  align-items: flex-start;
  background: ${props => props.$selected ? '#FBF0F3' : 'transparent'};
  border-left: 3px solid ${props => props.$selected ? '#C05470' : 'transparent'};
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 18px;
  transition: background 0.2s, border-color 0.2s;

  ${up(bp.lg)} {
    flex-direction: row;
    gap: 10px;
  }

  &:hover {
    background: ${props => props.$selected ? '#FBF0F3' : '#fefce8'};
  }

  & > * {
    position: relative;
    z-index: 1;
  }
`;

export const FoodNameGroup = styled.div`
  align-items: center;
  display: flex;
  flex: 1;
  flex-direction: row;
  gap: 8px;
  min-width: 0;
`;

export const FoodNameTexts = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
`;

export const FoodMeta = styled.div`
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  width: 100%;

  ${up(bp.lg)} {
    width: auto;
  }
`;

export const FoodMetaRight = styled.div`
  align-items: center;
  display: flex;
  gap: 4px;
  margin-left: auto;
`;

export const FoodName = styled.span`
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 500;
  letter-spacing: 0.2px;
  text-transform: lowercase;
`;

export const FoodNameEditForm = styled.form`
  align-items: center;
  display: inline-flex;
  flex: 1;
  gap: 4px;
`;

export const FoodNameInput = styled.input`
  border: 1px solid var(--primary-border);
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 3px 8px;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }
`;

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

export const BrandTag = styled.span`
  align-self: flex-start;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  color: var(--text-muted);
  font-size: 0.65rem;
  font-weight: 500;
  letter-spacing: 0.3px;
  padding: 1px 7px;
  pointer-events: none;
  white-space: nowrap;
`;

export const DetailBrand = styled.p`
  color: var(--text-faint);
  cursor: pointer;
  font-size: 0.78rem;
  font-style: italic;
  letter-spacing: 0.2px;
  margin: 0 0 6px 0;
  padding: 0 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const DetailBrandInput = styled.input`
  border: 1px solid var(--primary-border);
  border-radius: 10px;
  color: var(--text-faint);
  font-size: 0.78rem;
  font-style: italic;
  letter-spacing: 0.2px;
  padding: 3px 10px;
  text-align: center;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    color: var(--text);
    font-style: normal;
    outline: none;
  }

  &::placeholder {
    color: #cbd5e1;
  }
`;

export const Quantity = styled.span`
  color: var(--text-muted);
  font-size: 0.8rem;
  font-style: italic;
`;

export const CalorieBadge = styled.span`
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  color: #065f46;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 3px 10px;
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

export const NutriSegment = styled.span<{ $grade: string; $active: boolean }>`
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

export const SourceBadge = styled.span<{ $source?: string }>`
  border: 1px solid ${props => props.$source === 'edamam' ? '#93c5fd' : props.$source === 'manual' ? '#86efac' : '#D4C8E0'};
  border-radius: 3px;
  color: ${props => props.$source === 'edamam' ? '#1e40af' : props.$source === 'manual' ? '#166534' : '#475569'};
  display: inline-flex;
  align-items: center;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.8px;
  line-height: 1;
  padding: 2px 6px;
  text-transform: uppercase;
`;

export const CategoryTagWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  position: relative;
`;

export const CategoryTag = styled.span<{ $category: string }>`
  background: ${props => getCategoryColor(props.$category).bg};
  border: 1px solid ${props => getCategoryColor(props.$category).accent}44;
  border-radius: 3px;
  color: ${props => getCategoryColor(props.$category).text};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.8px;
  line-height: 1;
  padding: 2px 6px;
  text-transform: uppercase;
  transition: background 0.15s;
  white-space: nowrap;

  &:hover {
    background: ${props => getCategoryColor(props.$category).accent}22;
  }
`;

export const CategoryDropdown = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  left: 0;
  max-height: 280px;
  max-width: 200px;
  min-width: 170px;
  overflow-y: auto;
  padding: 6px 0;
  position: absolute;
  top: calc(100% + 6px);
  z-index: 50;
`;

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#EDE7F5' : 'transparent'};
  color: #334155;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  letter-spacing: 0.3px;
  padding: 8px 14px;
  transition: background 0.1s;

  &:hover {
    background: var(--surface-alt);
  }
`;

export const UnfavoriteButton = styled.button`
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0 2px;
  transition: color 0.2s, transform 0.2s;

  &:hover:not(:disabled) {
    color: var(--danger);
    transform: scale(1.15);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const LoadingText = styled.div`
  color: var(--text-muted);
  padding: 20px 0;
  text-align: center;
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

export const AddManualButton = styled.button`
  align-items: center;
  background: #ADEBB3;
  border: none;
  border-radius: 12px;
  color: var(--primary-dark);
  cursor: pointer;
  display: inline-flex;
  font-size: 16px;
  font-weight: 600;
  justify-content: center;
  line-height: 1;
  padding: 12px 16px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover {
    background: #8FD4A0;
  }
`;

export const PhotoButton = styled.button`
  align-items: center;
  background: #ADEBB3;
  border: none;
  border-radius: 12px;
  color: var(--primary-dark);
  cursor: pointer;
  display: inline-flex;
  font-size: 16px;
  font-weight: 600;
  justify-content: center;
  line-height: 1;
  padding: 12px 16px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: #8FD4A0;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.8;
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

export const MasterList = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 24px;
  min-width: 0;
  width: 100%;

  ${up(bp.lg)} {
    width: auto;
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

export const DetailHeader = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
`;

export const DetailFoodImageWrapper = styled.div`
  flex-shrink: 0;
  position: relative;
`;

export const DetailFoodImage = styled.img`
  border: 3px solid var(--border);
  border-radius: 50%;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: block;
  height: 160px;
  object-fit: cover;
  width: 160px;
`;

export const DetailFoodImagePlaceholder = styled.div<{ $loading?: boolean }>`
  align-items: center;
  border: 2px dashed var(--border-strong);
  border-radius: 50%;
  color: var(--text-faint);
  cursor: ${({ $loading }) => ($loading ? 'default' : 'pointer')};
  display: flex;
  font-size: 1.8rem;
  height: 160px;
  justify-content: center;
  transition: border-color 0.2s, background 0.2s;
  width: 160px;

  &:hover {
    background: ${({ $loading }) => ($loading ? 'transparent' : '#FBF0F3')};
    border-color: ${({ $loading }) => ($loading ? '#D4C8E0' : '#C05470')};
    color: ${({ $loading }) => ($loading ? '#94a3b8' : '#C05470')};
  }
`;

export const DetailFoodImageEditBtn = styled.button`
  align-items: center;
  background: rgba(255, 255, 255, 0.92);
  border: 1.5px solid var(--border);
  border-radius: 50%;
  bottom: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
  color: var(--primary);
  cursor: pointer;
  display: flex;
  font-size: 0.85rem;
  height: 30px;
  justify-content: center;
  position: absolute;
  right: 6px;
  transition: background 0.15s, border-color 0.15s;
  width: 30px;

  &:hover {
    background: var(--primary-soft);
    border-color: var(--primary);
  }
`;

export const DetailTitleRow = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: center;
`;

export const DetailTitle = styled.h3`
  color: var(--text);
  cursor: pointer;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  text-align: center;
  text-transform: lowercase;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const DetailQuantity = styled.span`
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.9rem;
  font-style: italic;
  transition: color 0.2s;

  &:hover {
    color: var(--primary);
  }
`;

export const DetailEditHint = styled.span`
  color: var(--text-faint);
  font-size: 0.75rem;
  font-style: normal;
  margin-left: 6px;
  opacity: 0;
  transition: opacity 0.2s;

  ${() => DetailTitle}:hover &,
  ${() => DetailQuantity}:hover & {
    opacity: 1;
  }
`;

export const DetailNameInput = styled.input`
  border: 1px solid var(--primary-border);
  border-radius: 10px;
  font-size: 1.2rem;
  font-weight: 600;
  padding: 4px 10px;
  text-align: center;
  text-transform: lowercase;
  width: 100%;

  &:focus {
    border-color: var(--primary);
    outline: none;
  }
`;

export const DetailMeta = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
`;

export const AltQtyButton = styled.button`
  background: transparent;
  border: 1px dashed var(--border-strong);
  border-radius: 10px;
  color: var(--text-soft);
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  padding: 6px 14px;
  transition: background 0.2s;

  &:hover {
    background: var(--primary-soft);
    border-color: var(--primary);
    color: var(--primary);
  }
`;

export const AltQtyForm = styled.form`
  align-items: center;
  display: flex;
  gap: 6px;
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

export const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

export const FilterBar = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  position: relative;
`;

export const FilterInput = styled.input`
  background: var(--surface);
  border: 1.5px solid var(--border-strong);
  border-radius: 24px;
  color: var(--text);
  flex: 1;
  font-size: 0.9rem;
  outline: none;
  padding: 10px 36px 10px 16px;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(192, 84, 112, 0.1);
  }

  &::placeholder {
    color: var(--text-faint);
  }
`;

export const FilterClear = styled.button`
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0;
  position: absolute;
  right: 8px;

  &:hover {
    color: var(--text-soft);
  }
`;

export const MobileCategoryWrapper = styled.div`
  position: relative;
  width: 100%;

  ${up(bp.lg)} {
    display: none;
  }
`;

export const MobileCategoryButton = styled.button<{ $open?: boolean }>`
  align-items: center;
  background: var(--surface);
  border: 1.5px solid ${props => props.$open ? '#C05470' : '#D4C8E0'};
  border-radius: 24px;
  box-shadow: ${props => props.$open ? '0 0 0 3px rgba(192, 84, 112, 0.1)' : 'none'};
  color: var(--text);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: 0.9rem;
  justify-content: space-between;
  outline: none;
  padding: 10px 16px;
  transition: border-color 0.2s, box-shadow 0.2s;
  width: 100%;
`;

export const MobileCategoryChevron = styled.span<{ $open?: boolean }>`
  color: var(--text-faint);
  display: inline-block;
  font-size: 0.65rem;
  margin-left: 8px;
  transition: transform 0.2s;
  transform: rotate(${props => props.$open ? '180deg' : '0deg'});
`;

export const MobileCategoryDropdown = styled.div`
  background: var(--surface);
  border: 1.5px solid var(--border-strong);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  left: 0;
  max-height: 260px;
  overflow-y: auto;
  padding: 6px 0;
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 100;
`;

export const MobileCategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#EDE7F5' : 'transparent'};
  color: var(--text);
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: ${props => props.$active ? '600' : '400'};
  padding: 10px 16px;
  transition: background 0.1s;

  &:hover {
    background: var(--surface-alt);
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

export const QtyError = styled.p`
  color: #dc2626;
  font-size: 0.72rem;
  margin: 4px 0 0;
`;
