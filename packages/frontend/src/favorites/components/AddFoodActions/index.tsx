import { useRef } from 'react';
import * as S from './styles';
import { ParsedLabel } from '../../types';
import { useLabelPhoto } from './useLabelPhoto';

interface Props {
  manualOpen: boolean;
  onError: (message: string) => void;
  onParsed: (values: ParsedLabel) => void;
  onToggleManual: () => void;
}

/** Botões extras do formulário de busca: cadastro manual e foto da tabela nutricional. */
export function AddFoodActions({ manualOpen, onError, onParsed, onToggleManual }: Props) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const { loading, phase, select } = useLabelPhoto({ onError, onParsed });

  return (
    <>
      <S.AddManualButton onClick={onToggleManual} type="button">
        <S.BtnLabel>{manualOpen ? '− Manual' : '+ Manual'}</S.BtnLabel>
        <S.BtnIcon>✍️</S.BtnIcon>
      </S.AddManualButton>
      <input
        ref={photoInputRef}
        accept="image/*"
        onChange={select}
        style={{ display: 'none' }}
        type="file"
      />
      <S.PhotoButton disabled={loading} onClick={() => !loading && photoInputRef.current?.click()} title={loading ? 'Aguardando Claude Code processar a foto...' : 'Inserir via foto de tabela nutricional'} type="button">
        {phase === 'parse' ? 'Aguardando o parse...' : phase === 'result' ? 'Aguardando o resultado...' : (
          <>
            <S.BtnLabel>+ Imagem</S.BtnLabel>
            <S.BtnIcon>📷</S.BtnIcon>
          </>
        )}
      </S.PhotoButton>
    </>
  );
}
