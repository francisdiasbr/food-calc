import { useState } from 'react';
import { toggleInSet } from '../../../app/util/sets';
import { NUTRIENT_DEF_BY_KEY, NUTRIENT_SECTIONS } from '../../../nutrition/nutrientDefs';
import * as S from './styles';

interface Props {
  /** Seções abertas na montagem. */
  initialExpanded: Set<string>;
  onChange: (key: string, value: string) => void;
  values: Record<string, string>;
}

/** Campos de nutrientes agrupados em seções recolhíveis (Macronutrientes, Vitaminas, Minerais). */
export function NutrientSections({ initialExpanded, onChange, values }: Props) {
  const [expanded, setExpanded] = useState(initialExpanded);

  return (
    <>
      {NUTRIENT_SECTIONS.map(section => {
        const isOpen = expanded.has(section.title);
        return (
          <S.Section key={section.title}>
            <S.SectionHeader onClick={() => setExpanded(prev => toggleInSet(prev, section.title))} type="button">
              <S.SectionChevron $expanded={isOpen}>▼</S.SectionChevron>
              {section.title}
            </S.SectionHeader>
            <S.SectionContent $expanded={isOpen}>
              {section.keys.map(key => {
                const def = NUTRIENT_DEF_BY_KEY.get(key);
                if (!def) return null;
                return (
                  <S.NutrientField key={key}>
                    <label title={def.label}>{def.label}</label>
                    <input
                      min="0"
                      onChange={e => onChange(key, e.target.value)}
                      placeholder="0"
                      step="any"
                      type="number"
                      value={values[key] || ''}
                    />
                    <span>{def.unit}</span>
                  </S.NutrientField>
                );
              })}
            </S.SectionContent>
          </S.Section>
        );
      })}
    </>
  );
}
