import React, { useState, useEffect } from 'react';
import { FavoriteEntry, NutritionResult } from '../../types';
import { getNutrient } from '../../utils/nutrients';
import NutrientTable from '../../components/NutrientTable/index';
import * as S from './styles';
import { UNCATEGORIZED } from '../../constants/categories';
import * as NL from '../../components/NutritionLookup/styles';
import { api } from '../../utils/api';
import { useFavorites } from '../../favorites/FavoritesContext';
import { toKey } from '../../utils/text';
import { NutriScoreWidget } from './NutritionLabel';
import type { ReactNode } from 'react';

/**
 * Busca de alimento no Edamam: formulário, resultado com nome e quantidade editáveis
 * e o botão de favoritar. `children` entra no fim do formulário (botões Manual e Imagem).
 */
export function SearchPanel({ children }: { children?: ReactNode }) {
  const { upsertLocal, removeLocal } = useFavorites();
  const [searchFood, setSearchFood] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchResult, setSearchResult] = useState<NutritionResult | null>(null);
  const [searchEditingQty, setSearchEditingQty] = useState(false);
  const [searchCustomQty, setSearchCustomQty] = useState('');
  const [searchEditingName, setSearchEditingName] = useState(false);
  const [searchCustomName, setSearchCustomName] = useState('');
  const [searchFavoriting, setSearchFavoriting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (!showToast) return;
    const timer = setTimeout(() => {
      setShowToast(false);
      setSearchResult(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [showToast]);

  const fetchNutrition = async (foodText: string, quantity?: string) => {
    setSearchLoading(true);
    setSearchError('');
    setSearchResult(null);
    setSearchEditingQty(false);
    setSearchEditingName(false);

    try {
      const body: Record<string, string> = { food: foodText };
      if (quantity) body.quantity = quantity;

      // O ApiError já carrega a mensagem do backend (404 de não encontrado,
      // 429 de rate limit da Edamam), exibida pelo catch abaixo.
      const data = await api.post<NutritionResult>('/api/calories', body);
      setSearchResult(data);
      setSearchCustomQty(data.quantity);
      setSearchCustomName(data.food);
    } catch (err: any) {
      setSearchError(err?.message || 'Erro ao buscar informações nutricionais.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchFood.trim()) return;
    await fetchNutrition(searchFood.trim());
  };

  const handleSearchQuantitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCustomQty.trim() || !searchFood.trim()) return;
    await fetchNutrition(searchFood.trim(), searchCustomQty.trim());
  };

  const handleSearchFoodNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newName = searchCustomName.trim();
    if (!newName || !searchResult) return;
    const newFoodKey = toKey(newName);
    setSearchResult({ ...searchResult, food: newName, foodKey: newFoodKey });
    setSearchEditingName(false);
  };

  const handleSearchToggleFavorite = async () => {
    if (!searchResult || searchFavoriting) return;
    setSearchFavoriting(true);

    try {
      if (searchResult.favorited) {
        // Unfavorite: delete and remove from list
        await api.delete('/api/favorites', { foodKey: searchResult.foodKey, quantityKey: searchResult.quantityKey });
        setSearchResult({ ...searchResult, favorited: false });
        removeLocal(`${searchResult.foodKey}::${searchResult.quantityKey}`);
      } else {
        const saved = await api.post<FavoriteEntry>('/api/favorites', {
          food: searchResult.food,
          quantity: searchResult.quantity,
          source: searchResult.source,
          category: UNCATEGORIZED,
          nutrients: searchResult.nutrients,
          foodKey: searchResult.foodKey,
          quantityKey: searchResult.quantityKey,
        });
        setSearchResult({ ...searchResult, favorited: true });
        setShowToast(true);
        upsertLocal(saved);
      }
    } catch {
      setSearchError('Não foi possível atualizar o favorito.');
    } finally {
      setSearchFavoriting(false);
    }
  };

  return (
    <>
      {showToast && (
        <S.Toast>
          ✓ Adicionado aos favoritos
          <S.ToastClose onClick={() => { setShowToast(false); setSearchResult(null); }}>×</S.ToastClose>
        </S.Toast>
      )}
      <S.SearchBar>
        <NL.SearchForm onSubmit={handleSearchSubmit}>
          <NL.FormGroup>
            <NL.InputWrapper>
              <input
                id="search-food"
                type="text"
                value={searchFood}
                onChange={(e) => setSearchFood(e.target.value)}
                placeholder="Adicionar alimento"
                required
              />
              {searchFood && (
                <NL.ClearButton type="button" onClick={() => setSearchFood('')} aria-label="Limpar">
                  &times;
                </NL.ClearButton>
              )}
            </NL.InputWrapper>
          </NL.FormGroup>
          <NL.SearchButton type="submit" disabled={searchLoading}>
            <S.BtnLabel>{searchLoading ? 'Buscando...' : 'Buscar no Edamam'}</S.BtnLabel>
            <S.BtnIcon>🔍</S.BtnIcon>
          </NL.SearchButton>
          {children}
        </NL.SearchForm>
      </S.SearchBar>
      {searchError && <NL.Error>{searchError}</NL.Error>}

      {searchResult && (() => {
        const caloriesNutrient = getNutrient(searchResult, 'calories');
        const searchComputed = {
          nutriScore: searchResult.nutriScore ?? 0,
          nutriScoreGrade: searchResult.nutriScoreGrade ?? null,
        };

        return (
          <NL.ResultContainer>
            <NL.ResultWithImage>
              {searchResult.image && (
                <NL.ImagePreview src={searchResult.image} alt="Tabela nutricional" />
              )}
              <NL.Label>
                <NL.LabelTitle>Informação Nutricional</NL.LabelTitle>
                <NL.ThinDivider />
                <NL.ServingInfo>
                  <NL.FavoriteButton
                    $active={!!searchResult.favorited}
                    disabled={searchFavoriting}
                    onClick={handleSearchToggleFavorite}
                    title={searchResult.favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                  >
                    {searchResult.favorited ? '★' : '☆'}
                  </NL.FavoriteButton>
                  {' '}
                  {searchEditingName ? (
                    <NL.QuantityEditForm onSubmit={handleSearchFoodNameSubmit} style={{ display: 'inline-flex' }}>
                      <NL.QuantityInput
                        type="text"
                        value={searchCustomName}
                        onChange={(e) => setSearchCustomName(e.target.value)}
                        autoFocus
                        onBlur={() => setSearchEditingName(false)}
                      />
                      <NL.QuantityEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</NL.QuantityEditBtn>
                    </NL.QuantityEditForm>
                  ) : (
                    <NL.FoodNameLink onClick={() => { setSearchCustomName(searchResult.food); setSearchEditingName(true); }}>
                      {searchResult.food}
                    </NL.FoodNameLink>
                  )}
                  {' — '}
                  {searchEditingQty ? (
                    <NL.QuantityEditForm onSubmit={handleSearchQuantitySubmit}>
                      <NL.QuantityInput
                        type="text"
                        value={searchCustomQty}
                        onChange={(e) => setSearchCustomQty(e.target.value)}
                        autoFocus
                        onBlur={() => setSearchEditingQty(false)}
                      />
                      <NL.QuantityEditBtn type="submit" onMouseDown={(e) => e.preventDefault()}>OK</NL.QuantityEditBtn>
                    </NL.QuantityEditForm>
                  ) : (
                    <NL.QuantityLink onClick={() => setSearchEditingQty(true)}>
                      {searchResult.quantity}
                    </NL.QuantityLink>
                  )}
                  {searchResult.source && (
                    <>
                      {' '}
                      <NL.SourceBadge $source={searchResult.source}>
                        {searchResult.source === 'edamam' ? 'Edamam' : searchResult.source === 'manual' ? 'Manual' : 'Claude'}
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
                    <NL.CalorieAmount>{caloriesNutrient?.value ?? 0}</NL.CalorieAmount>
                    {searchComputed.nutriScoreGrade ? (
                      <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                        <NutriScoreWidget grade={searchComputed.nutriScoreGrade} score={searchComputed.nutriScore} />
                      </div>
                    ) : searchComputed.nutriScore > 0 ? (
                      <div>
                        <S.NutriScoreBadge title="Índice de Densidade Nutricional">
                          IND {searchComputed.nutriScore}
                        </S.NutriScoreBadge>
                      </div>
                    ) : null}
                  </div>
                </NL.CalorieRow>
                <NL.MediumDivider />

                <NL.DvHeader>% Valor Diário*</NL.DvHeader>
                <NL.ThinDivider />

                <NutrientTable nutrients={searchResult.nutrients} />

                <NL.MediumDivider />
                <NL.Footer>
                  *Valores Diários baseados em uma dieta de 2.000 kcal.
                </NL.Footer>
                <NL.QuantityHint>Quantidade aceita (formatos): 200g, 200ml, 1kg, 1L, 10un</NL.QuantityHint>
              </NL.Label>
            </NL.ResultWithImage>
          </NL.ResultContainer>
        );
      })()}
    </>
  );
}
