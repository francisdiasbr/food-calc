import { useState } from 'react';
import { FavoriteEntry, Nutrient } from '../../types';
import { NUTRIENT_DEFS, NUTRIENT_DEF_BY_KEY, NUTRIENT_SECTIONS } from '../../nutrientDefs';
import CustomSelect from '../CustomSelect/index.js';
import * as S from './styles';
import { SELECTABLE_CATEGORIES as CATEGORIES, UNCATEGORIZED } from '../../constants/categories';
import { api } from '../../utils/api';
import { toKey } from '../../utils/text';
import { nutrientFromDef } from '../../utils/nutrients';
import { useToast } from '../../hooks/useToast';
import { toggleInSet } from '../../utils/sets';

interface InitialValues {
  brand?: string;
  composition?: string;
  food?: string;
  foodImage?: string;
  nutrients?: Record<string, number>;
  quantity?: string;
}

interface Props {
  initialValues?: InitialValues;
  onCancel: () => void;
  onSaved: (entry: FavoriteEntry) => void;
}

export default function ManualFoodForm({ initialValues, onCancel, onSaved }: Props) {
  const [brand, setBrand] = useState(initialValues?.brand ?? '');
  const [food, setFood] = useState(initialValues?.food ?? '');
  const [quantity, setQuantity] = useState(initialValues?.quantity ?? '');
  const [category, setCategory] = useState(initialValues?.composition ? 'Industrializado' : '');
  const [composition, setComposition] = useState(initialValues?.composition ?? '');
  const [values, setValues] = useState<Record<string, string>>(
    initialValues?.nutrients
      ? Object.fromEntries(
          Object.entries(initialValues.nutrients)
            .filter(([, v]) => v > 0)
            .map(([k, v]) => [k, String(v)])
        )
      : {}
  );
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => {
    const defaultExpanded = new Set(['Macronutrientes']);
    if (initialValues?.nutrients) {
      for (const section of NUTRIENT_SECTIONS) {
        if (section.keys.some(k => (initialValues.nutrients![k] ?? 0) > 0)) {
          defaultExpanded.add(section.title);
        }
      }
    }
    return defaultExpanded;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast(1800);

  const toggleSection = (title: string) => setExpandedSections(prev => toggleInSet(prev, title));

  const handleValueChange = (key: string, val: string) => {
    setValues(prev => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!food.trim() || !quantity.trim()) return;

    setSaving(true);
    setError('');

    try {
      const nutrients: Nutrient[] = NUTRIENT_DEFS.map(def => {
        const raw = values[def.key];
        const value = raw ? parseFloat(raw.replace(',', '.')) || 0 : 0;
        return nutrientFromDef(def, value);
      });

      const foodKey = toKey(food);
      const quantityKey = toKey(quantity);

      const finalCategory = category || UNCATEGORIZED;

      const saved = await api.post<FavoriteEntry>('/api/favorites', {
        brand: brand.trim() || undefined,
        category: finalCategory,
        composition: composition.trim() || undefined,
        food: food.trim(),
        foodImage: initialValues?.foodImage || undefined,
        foodKey,
        nutrients,
        quantity: quantity.trim(),
        quantityKey,
        source: 'manual',
      });

      // O toast some e o formulário fecha juntos, depois de 1,8 s
      toast.show();
      setTimeout(() => onSaved(saved), 1800);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Erro ao salvar alimento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <S.FormCard>
      <S.Toast $visible={toast.visible}>✓ Alimento salvo com sucesso!</S.Toast>
      <S.FormTitle>Adicionar Alimento Manual</S.FormTitle>
      <form onSubmit={handleSubmit}>
        <S.MainFields>
          <S.FieldGroup>
            <label htmlFor="manual-food">Alimento *</label>
            <input
              id="manual-food"
              onChange={e => setFood(e.target.value)}
              placeholder="Ex: Arroz integral"
              required
              type="text"
              value={food}
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-brand">Marca</label>
            <input
              id="manual-brand"
              onChange={e => setBrand(e.target.value)}
              placeholder="Ex: Quaker, Nestlé..."
              type="text"
              value={brand}
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-qty">Quantidade *</label>
            <input
              id="manual-qty"
              onChange={e => setQuantity(e.target.value)}
              placeholder="Ex: 100g"
              required
              type="text"
              value={quantity}
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-category">Categoria</label>
            <CustomSelect
              id="manual-category"
              onChange={setCategory}
              options={CATEGORIES.map(cat => ({ label: cat, value: cat }))}
              placeholder="Automática"
              value={category}
            />
          </S.FieldGroup>
        </S.MainFields>

        <S.FieldGroup>
          <label htmlFor="manual-composition">Composição / Ingredientes</label>
          <textarea
            id="manual-composition"
            onChange={e => setComposition(e.target.value)}
            placeholder="Ex: Tomates 82%, cebola, sal, azeite..."
            rows={3}
            value={composition}
          />
        </S.FieldGroup>

        {NUTRIENT_SECTIONS.map(section => {
          const expanded = expandedSections.has(section.title);
          return (
            <S.Section key={section.title}>
              <S.SectionHeader onClick={() => toggleSection(section.title)} type="button">
                <S.SectionChevron $expanded={expanded}>▼</S.SectionChevron>
                {section.title}
              </S.SectionHeader>
              <S.SectionContent $expanded={expanded}>
                {section.keys.map(key => {
                  const def = NUTRIENT_DEF_BY_KEY.get(key);
                  if (!def) return null;
                  return (
                    <S.NutrientField key={key}>
                      <label title={def.label}>{def.label}</label>
                      <input
                        min="0"
                        onChange={e => handleValueChange(key, e.target.value)}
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

        {error && <S.ErrorText>{error}</S.ErrorText>}

        <S.Actions>
          <S.CancelButton onClick={onCancel} type="button">Cancelar</S.CancelButton>
          <S.SaveButton disabled={saving || !food.trim() || !quantity.trim()} type="submit">
            {saving ? 'Salvando...' : 'Salvar'}
          </S.SaveButton>
        </S.Actions>
      </form>
    </S.FormCard>
  );
}
