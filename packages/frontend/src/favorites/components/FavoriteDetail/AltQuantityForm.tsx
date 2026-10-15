import { useState } from 'react';
import { useFavorites } from '../../FavoritesContext';
import favoritesService from '../../service/FavoritesService';
import * as S from './styles';
import { FavoriteEntry } from '../../types';
import { scaleTo } from './scaleTo';

interface Props {
  fav: FavoriteEntry;
  onError: (message: string) => void;
  onSaved: (saved: FavoriteEntry) => void;
}

/** "+ Salvar outra quantidade": cria outro favorito do mesmo alimento com os nutrientes reescalados. */
export function AltQuantityForm({ fav, onError, onSaved }: Props) {
  const { upsertLocal } = useFavorites();
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [qtyError, setQtyError] = useState<string | null>(null);

  const cancel = () => {
    setAdding(false);
    setValue('');
    setQtyError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newQty = value.trim();
    if (!newQty) return;

    const scaled = scaleTo(fav, newQty);
    if ('error' in scaled) {
      setQtyError(scaled.error);
      return;
    }
    setQtyError(null);

    setSaving(true);
    try {
      const saved = await favoritesService.saveWithQuantity(fav, newQty, scaled.nutrients);
      upsertLocal(saved);
      onSaved(saved);
    } catch {
      onError('Não foi possível salvar a quantidade.');
    } finally {
      setSaving(false);
      setAdding(false);
      setValue('');
    }
  };

  if (!adding) {
    return (
      <S.AltQtyButton onClick={() => { setAdding(true); setValue(''); }}>
        + Salvar outra quantidade
      </S.AltQtyButton>
    );
  }

  return (
    <>
      <S.AltQtyForm onSubmit={handleSubmit}>
        <S.FoodNameInput
          autoFocus
          onChange={(e) => { setValue(e.target.value); setQtyError(null); }}
          onKeyDown={(e) => { if (e.key === 'Escape') cancel(); }}
          placeholder="Ex: 30g"
          style={{ width: '120px' }}
          type="text"
          value={value}
        />
        <S.FoodNameEditBtn disabled={saving} onMouseDown={(e) => e.preventDefault()} type="submit">
          {saving ? '...' : 'Salvar'}
        </S.FoodNameEditBtn>
        <S.AltQtyCancelBtn onClick={cancel} type="button">
          Cancelar
        </S.AltQtyCancelBtn>
      </S.AltQtyForm>
      {qtyError && <S.QtyError>{qtyError}</S.QtyError>}
    </>
  );
}
