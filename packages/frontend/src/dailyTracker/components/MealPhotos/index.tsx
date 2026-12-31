import { ChangeEvent, useState } from 'react';
import { MealPhoto } from '../../service/MealPhotosService';
import * as S from './styles';

interface Props {
  /** Enquanto a lista carrega, enviar uma foto faria a resposta apagá-la da tela. */
  disabled: boolean;
  onAdd: (file: File) => Promise<void>;
  onRemove: (id: string) => void;
  photos: MealPhoto[];
}

/** Fotos de uma refeição: miniaturas, ampliação e o botão que abre a câmera ou a galeria. */
export function MealPhotos({ disabled, onAdd, onRemove, photos }: Props) {
  const [saving, setSaving] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = photos.find(p => p._id === openId);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setSaving(true);
    await onAdd(file);
    setSaving(false);
    input.value = ''; // permite escolher o mesmo arquivo de novo
  }

  return (
    <>
      <S.Strip>
        {photos.map(photo => (
          <S.Item key={photo._id}>
            <S.Thumb aria-label="Ampliar foto" onClick={() => setOpenId(photo._id)} type="button">
              <img alt="Foto da refeição" src={photo.image} />
            </S.Thumb>
            <S.Remove aria-label="Remover foto" onClick={() => onRemove(photo._id)} type="button">×</S.Remove>
          </S.Item>
        ))}
        <S.AddButton>
          {saving ? 'Salvando...' : '📷 Foto'}
          <input accept="image/*" disabled={disabled || saving} hidden onChange={handleFile} type="file" />
        </S.AddButton>
      </S.Strip>
      {open && (
        <S.Overlay onClick={() => setOpenId(null)}>
          <img alt="Foto da refeição" src={open.image} />
        </S.Overlay>
      )}
    </>
  );
}
