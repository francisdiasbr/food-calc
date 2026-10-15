import { useEffect, useRef, useState } from 'react';
import { compressImage } from '../../../app/util/compressImage';
import InlineEdit from '../../../component/InlineEdit';
import * as NL from '../../../component/NutritionLookup/styles';
import { findNutrient } from '../../../nutrition/nutrients';
import { Nutrient } from '../../../types';
import { sourceLabel } from '../../constants';
import { favoriteKey, useFavorites } from '../../FavoritesContext';
import { allCategories, categoryOf } from '../../sections';
import favoritesService from '../../service/FavoritesService';
import * as S from './styles';
import { FavoriteEntry } from '../../types';
import { NutritionEditor } from '../NutritionEditor';
import { NutriScoreDisplay, NutritionLabel } from '../NutritionLabel';
import { AltQuantityForm } from './AltQuantityForm';
import { scaleTo } from './scaleTo';
import { useFavoriteImage } from './useFavoriteImage';

interface Props {
  fav: FavoriteEntry;
  onError: (message: string) => void;
  /** Aviso temporário no topo da tela (resultado de propagar). */
  onNotice: (message: string) => void;
  onRemoved: () => void;
  /** A chave mudou (outra quantidade): a tela passa a selecionar o novo registro. */
  onSelectKey: (key: string) => void;
}

// "1 receita" / "2 receitas"
const counted = (n: number, singular: string, plural: string) => `${n} ${n > 1 ? plural : singular}`;

/**
 * Painel de detalhe do favorito selecionado. A tela o monta com `key` = favorito, então
 * todo estado local (menu de categoria, editor, formulário de quantidade) zera ao trocar de item.
 */
export function FavoriteDetail({ fav, onError, onNotice, onRemoved, onSelectKey }: Props) {
  const { favorites, patchFavorite, removeLocal } = useFavorites();
  const [removing, setRemoving] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [editingNutrients, setEditingNutrients] = useState(false);
  const [propagating, setPropagating] = useState(false);
  const foodImageInputRef = useRef<HTMLInputElement>(null);
  const imageLoading = useFavoriteImage(fav);

  const key = favoriteKey(fav);
  const calories = findNutrient(fav.nutrients, 'calories');

  // Fecha o menu de categoria com qualquer clique fora dele
  useEffect(() => {
    if (!categoryMenuOpen) return;
    const close = () => setCategoryMenuOpen(false);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [categoryMenuOpen]);

  const handleRemove = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (removing) return;
    setRemoving(true);
    try {
      await favoritesService.deleteFavorite(fav);
      removeLocal(key);
      onRemoved();
    } catch {
      onError('Não foi possível remover o favorito.');
    } finally {
      setRemoving(false);
    }
  };

  // A troca acontece no próprio registro (PATCH), preservando foto, composição e tradução
  const handleQuantityChange = async (newQty: string) => {
    const scaled = scaleTo(fav, newQty);
    if ('error' in scaled) return scaled.error;
    const { nutrients, quantityKey } = scaled;
    await patchFavorite(fav, { newQuantityKey: quantityKey, nutrients, quantity: newQty }, { nutrients, quantity: newQty, quantityKey });
    onSelectKey(favoriteKey({ foodKey: fav.foodKey, quantityKey }));
  };

  const handleCategoryChange = async (newCategory: string) => {
    setCategoryMenuOpen(false);
    try {
      await patchFavorite(fav, { category: newCategory });
    } catch {
      onError('Não foi possível trocar a categoria.');
    }
  };

  const handleNutrientSave = async (nutrients: Nutrient[], composition: string) => {
    await patchFavorite(fav, { composition: composition || undefined, nutrients });
    setEditingNutrients(false);
  };

  const handlePropagate = async () => {
    setPropagating(true);
    try {
      const data = await favoritesService.propagate(fav);
      const parts = [];
      if (data.dailyMealsUpdated > 0) parts.push(`${counted(data.dailyMealsUpdated, 'entrada', 'entradas')} no histórico`);
      if (data.recipesUpdated > 0) parts.push(counted(data.recipesUpdated, 'receita', 'receitas'));
      if (data.mealsUpdated > 0) parts.push(counted(data.mealsUpdated, 'refeição', 'refeições'));
      onNotice(parts.length > 0 ? `Atualizado: ${parts.join(', ')}` : 'Nenhuma ocorrência encontrada');
    } catch {
      onError('Não foi possível propagar os nutrientes.');
    } finally {
      setPropagating(false);
    }
  };

  const handleFoodImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    onError('');
    try {
      const base64 = await compressImage(file);
      await patchFavorite(fav, { foodImage: base64 });
    } catch {
      onError('Não foi possível salvar a foto.');
    }
  };

  return (
    <>
      <S.DetailHeader>
        <input
          ref={foodImageInputRef}
          accept="image/*"
          onChange={handleFoodImageSelect}
          style={{ display: 'none' }}
          type="file"
        />
        <S.DetailFoodImageWrapper>
          {fav.foodImage ? (
            <>
              <S.DetailFoodImage alt={fav.food} src={fav.foodImage} />
              <S.DetailFoodImageEditBtn
                onClick={() => foodImageInputRef.current?.click()}
                title="Trocar foto"
                type="button"
              >
                ✎
              </S.DetailFoodImageEditBtn>
            </>
          ) : imageLoading ? (
            <S.DetailFoodImagePlaceholder $loading title="Carregando foto" />
          ) : (
            <S.DetailFoodImagePlaceholder
              onClick={() => foodImageInputRef.current?.click()}
              title="Adicionar foto"
            >
              📷
            </S.DetailFoodImagePlaceholder>
          )}
        </S.DetailFoodImageWrapper>
        <S.DetailTitleRow>
          <S.UnfavoriteButton
            disabled={removing}
            onClick={handleRemove}
            title="Remover dos favoritos"
          >
            ★
          </S.UnfavoriteButton>
          <InlineEdit
            Button={S.FoodNameEditBtn}
            ErrorText={S.QtyError}
            Form={S.FoodNameEditForm}
            Input={S.DetailNameInput}
            onSubmit={(name) => patchFavorite(fav, { food: name })}
            value={fav.food}
          >
            {(start) => (
              <S.DetailTitle onClick={start} title="Clique para renomear">
                {fav.food}
                <S.DetailEditHint>&#9998;</S.DetailEditHint>
              </S.DetailTitle>
            )}
          </InlineEdit>
        </S.DetailTitleRow>
        <InlineEdit
          allowEmpty
          Button={S.FoodNameEditBtn}
          ErrorText={S.QtyError}
          Form={S.FoodNameEditForm}
          Input={S.DetailBrandInput}
          inputProps={{ placeholder: 'Marca do produto' }}
          onSubmit={(brand) => patchFavorite(fav, { brand: brand || null }, { brand: brand || undefined })}
          value={fav.brand || ''}
        >
          {(start) => (
            <S.DetailBrand onClick={start} title="Clique para editar marca">
              {fav.brand || '+ marca'}
              <S.DetailEditHint>&#9998;</S.DetailEditHint>
            </S.DetailBrand>
          )}
        </InlineEdit>
        <S.DetailMeta>
          <NutriScoreDisplay nutriScore={fav.nutriScore} nutriScoreGrade={fav.nutriScoreGrade} />
          <InlineEdit
            Button={S.FoodNameEditBtn}
            ErrorText={S.QtyError}
            Form={S.FoodNameEditForm}
            Input={S.FoodNameInput}
            inputProps={{ style: { width: '140px' } }}
            onSubmit={handleQuantityChange}
            value={fav.quantity}
          >
            {(start) => (
              <S.DetailQuantity onClick={start} title="Clique para alterar quantidade">
                {fav.quantity}
                <S.DetailEditHint>&#9998;</S.DetailEditHint>
              </S.DetailQuantity>
            )}
          </InlineEdit>
          <S.SourceBadge $source={fav.source || 'edamam'}>
            {sourceLabel(fav.source)}
          </S.SourceBadge>
          <S.CategoryTagWrapper>
            <S.CategoryTag
              $category={categoryOf(fav)}
              onClick={(e) => { e.stopPropagation(); setCategoryMenuOpen(open => !open); }}
              title="Alterar categoria"
            >
              {categoryOf(fav)}
            </S.CategoryTag>
            {categoryMenuOpen && (
              <S.CategoryDropdown>
                {allCategories(favorites).map(cat => (
                  <S.CategoryOption
                    key={cat}
                    $active={cat === categoryOf(fav)}
                    onClick={() => handleCategoryChange(cat)}
                  >
                    {cat}
                  </S.CategoryOption>
                ))}
              </S.CategoryDropdown>
            )}
          </S.CategoryTagWrapper>
        </S.DetailMeta>
        <AltQuantityForm fav={fav} onError={onError} onSaved={(saved) => onSelectKey(favoriteKey(saved))} />
      </S.DetailHeader>
      {fav.image && <NL.ImagePreview alt="Tabela nutricional" src={fav.image} />}
      {editingNutrients ? (
        <NutritionEditor
          fav={fav}
          onCancel={() => setEditingNutrients(false)}
          onSave={handleNutrientSave}
        />
      ) : (
        <NutritionLabel
          calories={calories?.value ?? 0}
          composition={fav.composition}
          food={fav.food}
          nutrients={fav.nutrients}
          onEditClick={() => setEditingNutrients(true)}
          onPropagateClick={handlePropagate}
          propagating={propagating}
          quantity={fav.quantity}
        />
      )}
    </>
  );
}
