import { useState } from 'react';
import { Toast, useToast } from '../../../app/toast';
import { errorMessage } from '../../../app/util/errors';
import CustomSelect from '../../../component/CustomSelect';
import { SELECTABLE_CATEGORIES as CATEGORIES } from '../../../nutrition/categories';
import favoritesService from '../../service/FavoritesService';
import { FavoriteEntry, ParsedLabel } from '../../types';
import { expandedSectionsFrom, fieldsFrom, ManualFields, nutrientValuesFrom, toNutrients } from './form';
import { NutrientSections } from './NutrientSections';
import * as S from './styles';

interface Props {
  /** Valores lidos da foto da tabela nutricional, quando o formulário abre por ela. */
  initialValues?: ParsedLabel;
  onCancel: () => void;
  onSaved: (entry: FavoriteEntry) => void;
}

const SAVED_MS = 1800;

/** Cadastro manual de alimento: dados, composição e nutrientes por seção. */
export default function ManualFoodForm({ initialValues, onCancel, onSaved }: Props) {
  const [fields, setFields] = useState<ManualFields>(() => fieldsFrom(initialValues));
  const [values, setValues] = useState(() => nutrientValuesFrom(initialValues));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast(SAVED_MS);

  const set = (key: keyof ManualFields) => (value: string) => setFields(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fields.food.trim() || !fields.quantity.trim()) return;

    setSaving(true);
    setError('');
    try {
      const saved = await favoritesService.saveManual({ ...fields, foodImage: initialValues?.foodImage, nutrients: toNutrients(values) });
      // O toast some e o formulário fecha juntos, depois de 1,8 s
      toast.show();
      setTimeout(() => onSaved(saved), SAVED_MS);
    } catch (err) {
      setError(errorMessage(err, 'Erro ao salvar alimento.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <S.FormCard>
      <Toast severity="success" visible={toast.visible}>✓ Alimento salvo com sucesso!</Toast>
      <S.FormTitle>Adicionar Alimento Manual</S.FormTitle>
      <form onSubmit={handleSubmit}>
        <S.MainFields>
          <S.FieldGroup>
            <label htmlFor="manual-food">Alimento *</label>
            <input
              id="manual-food"
              onChange={e => set('food')(e.target.value)}
              placeholder="Ex: Arroz integral"
              required
              type="text"
              value={fields.food}
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-brand">Marca</label>
            <input
              id="manual-brand"
              onChange={e => set('brand')(e.target.value)}
              placeholder="Ex: Quaker, Nestlé..."
              type="text"
              value={fields.brand}
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-qty">Quantidade *</label>
            <input
              id="manual-qty"
              onChange={e => set('quantity')(e.target.value)}
              placeholder="Ex: 100g"
              required
              type="text"
              value={fields.quantity}
            />
          </S.FieldGroup>
          <S.FieldGroup>
            <label htmlFor="manual-category">Categoria</label>
            <CustomSelect
              id="manual-category"
              onChange={set('category')}
              options={CATEGORIES.map(cat => ({ label: cat, value: cat }))}
              placeholder="Automática"
              value={fields.category}
            />
          </S.FieldGroup>
        </S.MainFields>

        <S.FieldGroup>
          <label htmlFor="manual-composition">Composição / Ingredientes</label>
          <textarea
            id="manual-composition"
            onChange={e => set('composition')(e.target.value)}
            placeholder="Ex: Tomates 82%, cebola, sal, azeite..."
            rows={3}
            value={fields.composition}
          />
        </S.FieldGroup>

        <NutrientSections
          initialExpanded={expandedSectionsFrom(initialValues)}
          onChange={(key, value) => setValues(prev => ({ ...prev, [key]: value }))}
          values={values}
        />

        {error && <S.ErrorText>{error}</S.ErrorText>}

        <S.Actions>
          <S.CancelButton onClick={onCancel} type="button">Cancelar</S.CancelButton>
          <S.SaveButton disabled={saving || !fields.food.trim() || !fields.quantity.trim()} type="submit">
            {saving ? 'Salvando...' : 'Salvar'}
          </S.SaveButton>
        </S.Actions>
      </form>
    </S.FormCard>
  );
}
