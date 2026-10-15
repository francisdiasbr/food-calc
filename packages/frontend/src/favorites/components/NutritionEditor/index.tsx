import { useState } from 'react';
import { FavoriteEntry } from '../../types';
import { Nutrient } from '../../../types';
import { NUTRIENT_DEFS, NUTRIENT_DEF_BY_KEY } from '../../../nutrition/nutrientDefs';
import * as S from './styles';
import * as NL from '../../../component/NutritionLookup/styles';
import { BOLD_KEYS, INDENT_KEYS, nutrientFromDef } from '../../../nutrition/nutrients';

interface NutritionEditorProps {
  fav: FavoriteEntry;
  onCancel: () => void;
  onSave: (nutrients: Nutrient[], composition: string) => Promise<void>;
}

// Calorias têm campo próprio no topo; água não é editada aqui
const isListedKey = (key: string) => key !== 'calories' && key !== 'water';

export function NutritionEditor({ fav, onCancel, onSave }: NutritionEditorProps) {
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

  // Linha visível = nutriente listável com valor no rascunho, na ordem de NUTRIENT_DEFS
  const isShown = (key: string) => isListedKey(key) && !!draft[key];
  const visibleNutrients = NUTRIENT_DEFS.filter(d => isShown(d.key));
  const availableToAdd = NUTRIENT_DEFS.filter(d => isListedKey(d.key) && !isShown(d.key));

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
        return nutrientFromDef(def, value);
      })
      .filter((n): n is Nutrient => n !== null);
    await onSave(nutrients, composition);
    setSaving(false);
  };

  const calDef = NUTRIENT_DEF_BY_KEY.get('calories')!;

  return (
    <>
      <S.NutrientEditCompositionGroup>
        <label htmlFor="edit-composition">Composição / Ingredientes</label>
        <textarea
          id="edit-composition"
          onChange={e => setComposition(e.target.value)}
          placeholder="Ex: Tomates 82%, cebola, sal, azeite..."
          rows={3}
          value={composition}
        />
      </S.NutrientEditCompositionGroup>
      <NL.Label style={{ padding: '4px 8px' }}>
        <S.NutrientLabelTitleRow>
          <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
          <div style={{ alignItems: 'center', display: 'flex', gap: 6 }}>
            <S.AltQtyCancelBtn onClick={onCancel} type="button">Cancelar</S.AltQtyCancelBtn>
            <S.FoodNameEditBtn disabled={saving} onClick={handleSave} type="button">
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
            min="0"
            onChange={e => setDraft(prev => ({ ...prev, [calDef.key]: e.target.value }))}
            placeholder="0"
            step="0.1"
            type="number"
            value={draft[calDef.key] ?? ''}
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
                    min="0"
                    onChange={e => setDraft(prev => ({ ...prev, [def.key]: e.target.value }))}
                    placeholder="0"
                    step="0.01"
                    type="number"
                    value={draft[def.key] ?? ''}
                  />
                  <S.NutrientEditUnit>{def.unit}</S.NutrientEditUnit>
                </S.NutrientInlineEdit>
              </NL.NutrientRow>
            </div>
          );
        })}

        {availableToAdd.length > 0 && (
          <S.AddNutrientRow>
            <select onChange={e => setAddKey(e.target.value)} value={addKey}>
              <option value="">+ Adicionar nutriente</option>
              {availableToAdd.map(d => (
                <option key={d.key} value={d.key}>{d.label} ({d.unit})</option>
              ))}
            </select>
            {addKey && (
              <S.FoodNameEditBtn onClick={handleAdd} type="button">+</S.FoodNameEditBtn>
            )}
          </S.AddNutrientRow>
        )}

        <NL.MediumDivider />
        <NL.Footer>*Valores Diários baseados em uma dieta de 2.000 kcal.</NL.Footer>
      </NL.Label>
    </>
  );
}
