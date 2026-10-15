import { useState } from 'react';
import NutrientTable from '../../../component/NutrientTable';
import * as NL from '../../../component/NutritionLookup/styles';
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
    <NL.ResultContainer>
      <NL.ResultWithImage>
        {result.image && (
          <NL.ImagePreview alt="Tabela nutricional" src={result.image} />
        )}
        <NL.Label>
          <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
          <NL.ThinDivider />
          <NL.ServingInfo>
            <NL.FavoriteButton
              $active={!!result.favorited}
              disabled={favoriting}
              onClick={onToggleFavorite}
              title={result.favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            >
              {result.favorited ? '★' : '☆'}
            </NL.FavoriteButton>
            {' '}
            {editingName ? (
              <NL.QuantityEditForm onSubmit={submitName} style={{ display: 'inline-flex' }}>
                <NL.QuantityInput
                  autoFocus
                  onBlur={() => setEditingName(false)}
                  onChange={(e) => setCustomName(e.target.value)}
                  type="text"
                  value={customName}
                />
                <NL.QuantityEditBtn onMouseDown={(e) => e.preventDefault()} type="submit">OK</NL.QuantityEditBtn>
              </NL.QuantityEditForm>
            ) : (
              <NL.FoodNameLink onClick={() => { setCustomName(result.food); setEditingName(true); }}>
                {result.food}
              </NL.FoodNameLink>
            )}
            {' — '}
            {editingQty ? (
              <NL.QuantityEditForm onSubmit={submitQuantity}>
                <NL.QuantityInput
                  autoFocus
                  onBlur={() => setEditingQty(false)}
                  onChange={(e) => setCustomQty(e.target.value)}
                  type="text"
                  value={customQty}
                />
                <NL.QuantityEditBtn onMouseDown={(e) => e.preventDefault()} type="submit">OK</NL.QuantityEditBtn>
              </NL.QuantityEditForm>
            ) : (
              <NL.QuantityLink onClick={() => setEditingQty(true)}>
                {result.quantity}
              </NL.QuantityLink>
            )}
            {result.source && (
              <>
                {' '}
                <NL.SourceBadge $source={result.source}>
                  {sourceLabel(result.source)}
                </NL.SourceBadge>
              </>
            )}
          </NL.ServingInfo>
          <NL.ThickDivider />

          <NL.CalorieRow>
            <div>
              <NL.CalorieLabel>Por Porção</NL.CalorieLabel>
              <br />
              <NL.CalorieAmount>Calorias</NL.CalorieAmount>
            </div>
            <div style={{ textAlign: 'right' }}>
              <NL.CalorieAmount>{calories?.value ?? 0}</NL.CalorieAmount>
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
          </NL.CalorieRow>
          <NL.MediumDivider />

          <NL.DvHeader>% Valor Diário*</NL.DvHeader>
          <NL.ThinDivider />

          <NutrientTable nutrients={result.nutrients} />

          <NL.MediumDivider />
          <NL.Footer>
            *Valores Diários baseados em uma dieta de 2.000 kcal.
          </NL.Footer>
          <NL.QuantityHint>Quantidade aceita (formatos): 200g, 200ml, 1kg, 1L, 10un</NL.QuantityHint>
        </NL.Label>
      </NL.ResultWithImage>
    </NL.ResultContainer>
  );
}
