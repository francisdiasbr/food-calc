import styled from 'styled-components';
import { bp, up } from '../app/styles/breakpoints';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
`;

export const ArticleGrid = styled.div`
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
`;

export const ArticleCard = styled.button`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
  text-align: left;
  transition: box-shadow 0.2s, border-color 0.2s, transform 0.15s;

  &:hover {
    border-color: var(--primary-border);
    box-shadow: 0 4px 20px rgba(192, 84, 112, 0.12);
    transform: translateY(-2px);
  }
`;

export const CardHeader = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 16px;
`;

export const CardIcon = styled.div`
  align-items: center;
  background: var(--primary-soft);
  border-radius: 14px;
  color: var(--primary);
  display: flex;
  flex-shrink: 0;
  font-size: 1.6rem;
  height: 52px;
  justify-content: center;
  width: 52px;
`;

export const CardMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const CardTitle = styled.h3`
  color: var(--text);
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.3;
  margin: 0;
`;

export const CardReadTime = styled.span`
  color: var(--text-faint);
  font-size: 0.75rem;
`;

export const CardDescription = styled.p`
  color: var(--text-soft);
  font-size: 0.85rem;
  line-height: 1.6;
  margin: 0;
`;

export const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
`;

export const Tag = styled.span<{ $color?: string }>`
  background: ${p => p.$color ?? '#EDE7F5'};
  border-radius: 20px;
  color: var(--text-soft);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 3px 10px;
  text-transform: uppercase;
`;

export const CardArrow = styled.span`
  align-self: flex-end;
  color: var(--primary);
  font-size: 0.85rem;
  font-weight: 600;
  margin-top: 4px;
`;

/* --- Article detail --- */

export const BackButton = styled.button`
  align-items: center;
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  display: inline-flex;
  font-size: 0.85rem;
  font-weight: 600;
  gap: 6px;
  padding: 0;
  transition: color 0.2s;

  &:hover {
    color: var(--primary-dark);
  }
`;

export const ArticleWrapper = styled.article`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  margin: 0 auto;
  max-width: 760px;
  padding: 24px 20px;

  ${up(bp.md)} {
    padding: 40px 48px;
  }
`;

export const ArticleTitle = styled.h1`
  color: var(--text);
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.25;
  margin: 0 0 8px;
`;

export const ArticleTagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 28px;
`;

export const Section = styled.section`
  margin-top: 28px;
`;

export const H2 = styled.h2`
  color: var(--text);
  font-size: 1.05rem;
  font-weight: 700;
  margin: 0 0 10px;
`;

export const P = styled.p`
  color: var(--text-soft);
  font-size: 0.9rem;
  line-height: 1.7;
  margin: 0 0 12px;
`;

export const Callout = styled.div<{ $color?: string }>`
  background: ${p => p.$color ?? '#FBF0F3'};
  border-left: 4px solid ${p => p.$color ? p.$color.replace('ee', '99') : '#EFBDCA'};
  border-radius: 0 10px 10px 0;
  color: #334155;
  font-size: 0.875rem;
  line-height: 1.6;
  margin: 16px 0;
  padding: 14px 16px;
`;

export const FormulaBox = styled.div`
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 12px;
  color: var(--text);
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  margin: 16px 0;
  padding: 16px 20px;
  text-align: center;
`;

export const Table = styled.table`
  border-collapse: collapse;
  font-size: 0.82rem;
  margin: 12px 0;
  width: 100%;

  th {
    background: var(--surface-alt);
    color: var(--text-soft);
    font-weight: 600;
    padding: 8px 12px;
    text-align: left;
  }

  td {
    border-top: 1px solid var(--surface-alt);
    color: #334155;
    padding: 8px 12px;
  }

  tr:hover td {
    background: #F4F0F9;
  }
`;

export const Divider = styled.hr`
  border: none;
  border-top: 1px solid var(--border);
  margin: 28px 0;
`;

/* --- Nutri-Score visual --- */

export const NutriScaleDemo = styled.div`
  align-items: flex-end;
  display: flex;
  gap: 6px;
  margin: 20px 0;
`;

export const NutriSegmentDemo = styled.div<{ $active?: boolean; $color: string; $light: string }>`
  align-items: center;
  background: ${p => p.$active ? p.$color : p.$light};
  border-radius: ${p => p.$active ? '10px' : '6px'};
  color: ${p => p.$active ? '#fff' : 'rgba(0,0,0,0.3)'};
  display: flex;
  flex-direction: column;
  font-weight: 900;
  font-size: ${p => p.$active ? '1.3rem' : '0.85rem'};
  height: ${p => p.$active ? '64px' : '44px'};
  justify-content: center;
  width: ${p => p.$active ? '56px' : '40px'};
`;

export const NutriSegmentLabel = styled.span`
  font-size: 0.55rem;
  font-weight: 500;
  letter-spacing: 0.5px;
  margin-top: 2px;
  opacity: 0.75;
  text-transform: uppercase;
`;

/* --- IND gauge --- */

export const IndGaugeRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 16px 0;
`;

export const IndGaugeItem = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
`;

export const IndGaugeLabel = styled.span`
  color: var(--text-soft);
  font-size: 0.8rem;
  min-width: 180px;
`;

export const IndGaugeBar = styled.div<{ $color: string; $width: number }>`
  background: ${p => p.$color};
  border-radius: 4px;
  height: 10px;
  width: ${p => p.$width}%;
`;

export const IndGaugeScore = styled.span`
  color: #334155;
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 60px;
`;

/* --- Vitamin structures article --- */

export const MoleculeWrap = styled.div`
  align-items: center;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  display: flex;
  justify-content: center;
  margin: 16px 0;
  overflow: hidden;
  padding: 12px;

  canvas {
    max-width: 100%;
  }
`;

export const MoleculePlaceholder = styled.div`
  align-items: center;
  background: #f8f9fa;
  border: 1px dashed #c7c5d0;
  border-radius: 14px;
  color: var(--text-muted);
  display: flex;
  font-size: 0.8rem;
  justify-content: center;
  line-height: 1.5;
  margin: 16px 0;
  min-height: 120px;
  padding: 20px 24px;
  text-align: center;
`;

export const FormulaRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
`;

export const FormulaChip = styled.code`
  background: var(--surface-alt);
  border-radius: 8px;
  color: var(--text);
  font-size: 0.88rem;
  font-weight: 600;
  padding: 3px 12px;
`;

export const MWChip = styled.span`
  color: var(--text-muted);
  font-size: 0.8rem;
`;

export const VitaminCard = styled.div`
  background: #fdfcff;
  border: 1px solid #ede9f6;
  border-radius: 16px;
  margin-top: 24px;
  padding: 24px;
`;
