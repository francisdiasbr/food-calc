import { useState } from 'react';
import NutrientTable from '../../../component/NutrientTable';
import { findNutrient } from '../../../nutrition/nutrients';
import { sourceLabel } from '../../constants';
import * as S from './styles';
import { NutritionResult } from '../../types';
import { NutriScoreWidget } from '../NutritionLabel';

interface Props {
  favoriting: boolean;
  onQuantity: (quantity: string) => void;
  onRename: (name: string) => void;
  onToggleFavorite: () => void;
  result: NutritionResult;
}

/**
 * Rótulo nutricional do resultado da busca. Nome e quantidade viram campo ao clicar (OK grava,
 * sair do campo cancela); a tela desmonta este componente a cada busca, então os campos zeram.
 */
export function SearchResult({ favoriting, onQuantity, onRename, onToggleFavorite, result }: Props) {
  const [editingName, setEditingName] = useState(false);
  const [customName, setCustomName] = useState('');
  const [editingQty, setEditingQty] = useState(false);
  const [customQty, setCustomQty] = useState(result.quantity);

  const calories = findNutrient(result.nutrients, 'calories');
  const nutriScore = result.nutriScore ?? 0;
  const nutriScoreGrade = result.nutriScoreGrade ?? null;

  const submitName = (e: React.FormEvent) => {
    e.preventDefault();
    const name = customName.trim();
    if (!name) return;
    onRename(name);
    setEditingName(false);
  };

  const submitQuantity = (e: React.FormEvent) => {
    e.preventDefault();
    onQuantity(customQty);
  };

  return (
    <S.ResultContainer>
      <S.ResultWithImage>
        {result.image && (
          <S.ImagePreview alt="Tabela nutricional" src={result.image} />
        )}
        <S.Label>
          <S.LabelTitle>Informação Nutricional</S.LabelTitle>
          <S.ThinDivider />
          <S.ServingInfo>
            <S.FavoriteButton
              $active={!!result.favorited}
              disabled={favoriting}
              onClick={onToggleFavorite}
              title={result.favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            >
              {result.favorited ? '★' : '☆'}
            </S.FavoriteButton>
            {' '}
            {editingName ? (
              <S.QuantityEditForm onSubmit={submitName} style={{ display: 'inline-flex' }}>
                <S.QuantityInput
                  autoFocus
                  onBlur={() => setEditingName(false)}
                  onChange={(e) => setCustomName(e.target.value)}
                  type="text"
                  value={customName}
                />
                <S.QuantityEditBtn onMouseDown={(e) => e.preventDefault()} type="submit">OK</S.QuantityEditBtn>
              </S.QuantityEditForm>
            ) : (
              <S.FoodNameLink onClick={() => { setCustomName(result.food); setEditingName(true); }}>
                {result.food}
              </S.FoodNameLink>
            )}
            {' — '}
            {editingQty ? (
              <S.QuantityEditForm onSubmit={submitQuantity}>
                <S.QuantityInput
                  autoFocus
                  onBlur={() => setEditingQty(false)}
                  onChange={(e) => setCustomQty(e.target.value)}
                  type="text"
                  value={customQty}
                />
                <S.QuantityEditBtn onMouseDown={(e) => e.preventDefault()} type="submit">OK</S.QuantityEditBtn>
              </S.QuantityEditForm>
            ) : (
              <S.QuantityLink onClick={() => setEditingQty(true)}>
                {result.quantity}
              </S.QuantityLink>
            )}
            {result.source && (
              <>
                {' '}
                <S.SourceBadge $source={result.source}>
                  {sourceLabel(result.source)}
                </S.SourceBadge>
              </>
            )}
          </S.ServingInfo>
          <S.ThickDivider />

          <S.CalorieRow>
            <div>
              <S.CalorieLabel>Por Porção</S.CalorieLabel>
              <br />
              <S.CalorieAmount>Calorias</S.CalorieAmount>
            </div>
            <div style={{ textAlign: 'right' }}>
              <S.CalorieAmount>{calories?.value ?? 0}</S.CalorieAmount>
              {nutriScoreGrade ? (
                <div style={{ alignItems: 'center', display: 'flex', gap: 4, justifyContent: 'flex-end', marginTop: 4 }}>
                  <NutriScoreWidget grade={nutriScoreGrade} score={nutriScore} />
                </div>
              ) : nutriScore > 0 ? (
                <div>
                  <S.NutriScoreBadge title="Índice de Densidade Nutricional">
                    IND {nutriScore}
                  </S.NutriScoreBadge>
                </div>
              ) : null}
            </div>
          </S.CalorieRow>
          <S.MediumDivider />

          <S.DvHeader>% Valor Diário*</S.DvHeader>
          <S.ThinDivider />

          <NutrientTable nutrients={result.nutrients} />

          <S.MediumDivider />
          <S.Footer>
            *Valores Diários baseados em uma dieta de 2.000 kcal.
          </S.Footer>
          <S.QuantityHint>Quantidade aceita (formatos): 200g, 200ml, 1kg, 1L, 10un</S.QuantityHint>
        </S.Label>
      </S.ResultWithImage>
    </S.ResultContainer>
  );
}
