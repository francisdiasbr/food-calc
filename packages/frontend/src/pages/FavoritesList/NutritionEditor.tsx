import { useState } from 'react';
import { FavoriteEntry, Nutrient } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import * as S from './styles';
import * as NL from '../../components/NutritionLookup/styles';
import { BOLD_KEYS, INDENT_KEYS, NUTRIENT_ORDER } from '../../utils/nutrients';

export function NutritionEditor({ fav, onSave, onCancel }: {
  fav: FavoriteEntry;
  onSave: (nutrients: Nutrient[], composition: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const n of fav.nutrients) {
      if (n.value > 0) init[n.key] = String(n.value);
    }
    return init;
  });
  const [composition, setComposition] = useState(fav.composition ?? '');
  const [saving, setSaving] = useState(false);
  const [addKey, setAddKey] = useState('');

  const shownKeys = new Set(
    NUTRIENT_DEFS
      .filter(d => d.key !== 'calories' && d.key !== 'water' && draft[d.key])
      .map(d => d.key)
  );

  const availableToAdd = NUTRIENT_DEFS.filter(
    d => d.key !== 'calories' && d.key !== 'water' && !shownKeys.has(d.key)
  );

  const handleAdd = () => {
    if (!addKey) return;
    setDraft(prev => ({ ...prev, [addKey]: '' }));
    setAddKey('');
  };

  const handleSave = async () => {
    setSaving(true);
    const nutrients: Nutrient[] = NUTRIENT_DEFS
      .map(def => {
        const raw = draft[def.key];
        const value = raw ? parseFloat(raw.replace(',', '.')) : 0;
        if (!value || isNaN(value)) return null;
        const percent = def.dv > 0 ? Math.round((value / def.dv) * 100) : 0;
        return { key: def.key, label: def.label, value, unit: def.unit, dv: def.dv, percent };
      })
      .filter((n): n is Nutrient => n !== null);
    await onSave(nutrients, composition);
    setSaving(false);
  };

  const visibleNutrients = NUTRIENT_DEFS
    .filter(d => d.key !== 'calories' && d.key !== 'water' && shownKeys.has(d.key))
    .sort((a, b) => (NUTRIENT_ORDER.get(a.key) ?? 999) - (NUTRIENT_ORDER.get(b.key) ?? 999));

  const calDef = NUTRIENT_DEFS.find(d => d.key === 'calories')!;

  return (
    <>
      <S.NutrientEditCompositionGroup>
        <label htmlFor="edit-composition">Composição / Ingredientes</label>
        <textarea
          id="edit-composition"
          value={composition}
          onChange={e => setComposition(e.target.value)}
          placeholder="Ex: Tomates 82%, cebola, sal, azeite..."
          rows={3}
        />
      </S.NutrientEditCompositionGroup>
      <NL.Label style={{ padding: '4px 8px' }}>
        <S.NutrientLabelTitleRow>
          <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <S.AltQtyCancelBtn type="button" onClick={onCancel}>Cancelar</S.AltQtyCancelBtn>
            <S.FoodNameEditBtn type="button" onClick={handleSave} disabled={saving}>
              {saving ? '...' : 'OK'}
            </S.FoodNameEditBtn>
          </div>
        </S.NutrientLabelTitleRow>
        <NL.ThinDivider />
        <NL.ServingInfo>
          <strong>{fav.food} — {fav.quantity}</strong>
        </NL.ServingInfo>
        <NL.ThickDivider />

        <NL.CalorieRow>
          <div>
            <NL.CalorieLabel>Total</NL.CalorieLabel>
            <br />
            <NL.CalorieAmount>Calorias</NL.CalorieAmount>
          </div>
          <S.CalorieEditInput
            type="number"
            min="0"
            step="0.1"
            value={draft[calDef.key] ?? ''}
            onChange={e => setDraft(prev => ({ ...prev, [calDef.key]: e.target.value }))}
            placeholder="0"
          />
        </NL.CalorieRow>
        <NL.MediumDivider />

        <NL.DvHeader>% Valor Diário*</NL.DvHeader>
        <NL.ThinDivider />

        {visibleNutrients.map(def => {
          const isBold = BOLD_KEYS.has(def.key);
          const isIndent = INDENT_KEYS.has(def.key);
          const isFirstMicro = def.key === 'vitaminA';
          return (
            <div key={def.key}>
              {isFirstMicro && <NL.ThickDivider />}
              <NL.NutrientRow $indent={isIndent}>
                <NL.NutrientLeft $bold={isBold}>{def.label}</NL.NutrientLeft>
                <S.NutrientInlineEdit>
                  <S.NutrientValueInput
                    type="number"
                    min="0"
                    step="0.01"
                    value={draft[def.key] ?? ''}
                    onChange={e => setDraft(prev => ({ ...prev, [def.key]: e.target.value }))}
                    placeholder="0"
                  />
                  <S.NutrientEditUnit>{def.unit}</S.NutrientEditUnit>
                </S.NutrientInlineEdit>
              </NL.NutrientRow>
            </div>
          );
        })}

        {availableToAdd.length > 0 && (
          <S.AddNutrientRow>
            <select value={addKey} onChange={e => setAddKey(e.target.value)}>
              <option value="">+ Adicionar nutriente</option>
              {availableToAdd.map(d => (
                <option key={d.key} value={d.key}>{d.label} ({d.unit})</option>
              ))}
            </select>
            {addKey && (
              <S.FoodNameEditBtn type="button" onClick={handleAdd}>+</S.FoodNameEditBtn>
            )}
          </S.AddNutrientRow>
        )}

        <NL.MediumDivider />
        <NL.Footer>*Valores Diários baseados em uma dieta de 2.000 kcal.</NL.Footer>
      </NL.Label>
    </>
  );
}
