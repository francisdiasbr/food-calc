import { useState } from 'react';
import { Nutrient } from '../../types';
import { NUTRIENT_DEFS, NUTRIENT_SECTIONS } from '../../nutrientDefs';
import CustomSelect from '../CustomSelect/index.js';
import * as S from './styles';

interface FavoriteEntry {
  _id: string;
  foodKey: string;
  quantityKey: string;
  food: string;
  quantity: string;
  source?: string;
  category?: string;
  image?: string;
  foodImage?: string;
  nutrients: Nutrient[];
}

const CATEGORIES = [
  'Bagas & Frutas Vermelhas', 'Bebidas', 'Carnes', 'Cereais', 'Condimentos', 'Crucíferas', 'Cucurbitáceas', 'Doces', 'Farinhas', 'Fast Food',
  'Frutas Cítricas', 'Frutas Subtropicais', 'Frutas Tropicais', 'Gorduras', 'Grãos', 'Industrializado', 'Laticínios', 'Legumes', 'Leguminosas',
  'Massas', 'Não categorizado', 'Oleaginosas', 'Proteínas', 'Rosáceas Drupas', 'Rosáceas Pomóideas', 'Pães', 'Suplementos', 'Tubérculos',
];

const defMap = new Map(NUTRIENT_DEFS.map(d => [d.key, d]));

interface InitialValues {
  brand?: string;
  composition?: string;
  food?: string;
  foodImage?: string;
  nutrients?: Record<string, number>;
  quantity?: string;
}

interface Props {
  onSaved: (entry: FavoriteEntry) => void;
  onCancel: () => void;
  initialValues?: InitialValues;
}

export default function ManualFoodForm({ onSaved, onCancel, initialValues }: Props) {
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
  const [toastVisible, setToastVisible] = useState(false);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const toggleSection = (title: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  };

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
        const value = raw ? parseFloat(raw) || 0 : 0;
        const percent = def.dv > 0 ? Math.round((value / def.dv) * 100) : 0;
        return { key: def.key, label: def.label, value, unit: def.unit, dv: def.dv, percent };
      });

      const foodKey = food.trim().toLowerCase().replace(/\s+/g, '_');
      const quantityKey = quantity.trim().toLowerCase().replace(/\s+/g, '_');

      const finalCategory = category || 'Não categorizado';

      const saveRes = await fetch(`${base}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food: food.trim(),
          quantity: quantity.trim(),
          source: 'manual',
          category: finalCategory,
          brand: brand.trim() || undefined,
          composition: composition.trim() || undefined,
          foodImage: initialValues?.foodImage || undefined,
          nutrients,
          foodKey,
          quantityKey,
        }),
      });

      if (!saveRes.ok) throw new Error('Erro ao salvar alimento.');

      const saved: FavoriteEntry = await saveRes.json();

      // Propaga silenciosamente para registros diários, receitas e refeições existentes
      fetch(`${base}/api/favorites/propagate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: saved.foodKey, quantityKey: saved.quantityKey }),
      }).catch(() => {});

      setToastVisible(true);
      setTimeout(() => {
        setToastVisible(false);
        onSaved(saved);
      }, 1800);
    } catch (err: any) {
      setError(err?.message || 'Erro ao salvar alimento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <S.FormCard>
      <S.Toast $visible={toastVisible}>✓ Alimento salvo com sucesso!</S.Toast>
      <S.FormTitle>Adicionar Alimento Manual</S.FormTitle>
      <form onSubmit={handleSubmit}>
        <S.MainFields>
          <S.FieldGroup>
            <label htmlFor="manual-food">Alimento *</label>
            <input
              id="manual-food"
              type="text"
              value={food}
              onChange={e => setFood(e.target.value)}
              placeholder="Ex: Arroz integral"
              required
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-brand">Marca</label>
            <input
              id="manual-brand"
              type="text"
              value={brand}
              onChange={e => setBrand(e.target.value)}
              placeholder="Ex: Quaker, Nestlé..."
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-qty">Quantidade *</label>
            <input
              id="manual-qty"
              type="text"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              placeholder="Ex: 100g"
              required
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-category">Categoria</label>
            <CustomSelect
              id="manual-category"
              value={category}
              onChange={setCategory}
              placeholder="Automática"
              options={CATEGORIES.map(cat => ({ value: cat, label: cat }))}
            />
          </S.FieldGroup>
        </S.MainFields>

        <S.FieldGroup>
          <label htmlFor="manual-composition">Composição / Ingredientes</label>
          <textarea
            id="manual-composition"
            value={composition}
            onChange={e => setComposition(e.target.value)}
            placeholder="Ex: Tomates 82%, cebola, sal, azeite..."
            rows={3}
          />
        </S.FieldGroup>

        {NUTRIENT_SECTIONS.map(section => {
          const expanded = expandedSections.has(section.title);
          return (
            <S.Section key={section.title}>
              <S.SectionHeader type="button" onClick={() => toggleSection(section.title)}>
                <S.SectionChevron $expanded={expanded}>▼</S.SectionChevron>
                {section.title}
              </S.SectionHeader>
              <S.SectionContent $expanded={expanded}>
                {section.keys.map(key => {
                  const def = defMap.get(key);
                  if (!def) return null;
                  return (
                    <S.NutrientField key={key}>
                      <label title={def.label}>{def.label}</label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={values[key] || ''}
                        onChange={e => handleValueChange(key, e.target.value)}
                        placeholder="0"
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
          <S.CancelButton type="button" onClick={onCancel}>Cancelar</S.CancelButton>
          <S.SaveButton type="submit" disabled={saving || !food.trim() || !quantity.trim()}>
            {saving ? 'Salvando...' : 'Salvar'}
          </S.SaveButton>
        </S.Actions>
      </form>
    </S.FormCard>
  );
}
