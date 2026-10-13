import React, { useState, useEffect, useRef } from 'react';
import type { ComponentProps } from 'react';
import { compressImage } from '../../utils/compressImage';
import { FavoriteEntry, Nutrient } from '../../types';
import ManualFoodForm from '../../components/ManualFoodForm';
import * as S from './styles';
import { UNCATEGORIZED } from '../../constants/categories';
import * as NL from '../../components/NutritionLookup/styles';
import { CATEGORIES, CATEGORY_GROUPS, sourceLabel } from './constants';
import { api } from '../../utils/api';
import { useFavorites, favoriteKey as composeKey } from '../../favorites/FavoritesContext';
import { normalizeText, toKey } from '../../utils/text';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useToast } from '../../hooks/useToast';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../utils/quantity';
import { NutriScoreDisplay, NutritionLabel } from './NutritionLabel';
import { NutritionEditor } from './NutritionEditor';
import { SearchPanel } from './SearchPanel';
import InlineEdit from '../../components/InlineEdit';
import { findNutrient } from '../../utils/nutrients';

// Toda subcategoria fora dos grupos conhecidos cai em "Outros" no menu
const GROUP_OF_CATEGORY = new Map(CATEGORY_GROUPS.flatMap(g => g.categories.map(c => [c, g.label] as const)));
const groupOf = (category: string) => GROUP_OF_CATEGORY.get(category) ?? 'Outros';

const categoryOf = (fav: FavoriteEntry) => fav.category || UNCATEGORIZED;

// "1 receita" / "2 receitas"
const counted = (n: number, singular: string, plural: string) => `${n} ${n > 1 ? plural : singular}`;

/** Valores que a foto da tabela nutricional pré-preenche no formulário manual */
type PhotoValues = NonNullable<ComponentProps<typeof ManualFoodForm>['initialValues']>;

type ParseResult = { status: 'pending' } | (PhotoValues & { status: 'done' });

interface PropagateResult {
  dailyMealsUpdated: number;
  mealsUpdated: number;
  recipesUpdated: number;
}

function FavoritesList() {
  const { error, favorites, loading, patchFavorite, patchLocal, removeLocal, upsertLocal } = useFavorites();
  // --- UI state ---
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [categoryDropdownKey, setCategoryDropdownKey] = useState<string | null>(null);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const mobileCatRef = useRef<HTMLDivElement>(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoPhase, setPhotoPhase] = useState<'parse' | 'result' | null>(null);
  const [actionError, setActionError] = useState('');
  const [photoInitialValues, setPhotoInitialValues] = useState<PhotoValues | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const foodImageInputRef = useRef<HTMLInputElement>(null);
  // A listagem não traz foodImage (base64 pesado); busca ao abrir o detalhe.
  const fetchedImageKeys = useRef<Set<string>>(new Set());
  const [imageLoadingKey, setImageLoadingKey] = useState<string | null>(null);
  const [addingAltQty, setAddingAltQty] = useState(false);
  const [altQtyValue, setAltQtyValue] = useState('');
  const [altQtySaving, setAltQtySaving] = useState(false);
  const [editingNutrients, setEditingNutrients] = useState(false);
  const [propagating, setPropagating] = useState(false);
  const propagateToast = useToast(4000);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [tableFilter, setTableFilter] = useState('');

  const selectedFav = selectedKey ? favorites.find(f => composeKey(f) === selectedKey) ?? null : null;

  // Reset nutrient edit mode when selection changes
  useEffect(() => { setEditingNutrients(false); }, [selectedKey]);

  // Close category dropdown on outside click
  useEffect(() => {
    if (!categoryDropdownKey) return;
    const handleClick = () => setCategoryDropdownKey(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [categoryDropdownKey]);

  useClickOutside(mobileCatRef, () => setMobileCatOpen(false), mobileCatOpen);

  // Carrega a imagem do item selecionado sob demanda e mescla no estado, para que
  // editar/duplicar quantidade (que reenviam fav.foodImage) preservem a foto.
  useEffect(() => {
    const fav = selectedFav;
    if (!selectedKey || !fav || fav.foodImage || fetchedImageKeys.current.has(selectedKey)) return;

    let cancelled = false;
    setImageLoadingKey(selectedKey);
    api.get<{ foodImage: string | null }>(
      `/api/favorites/image?foodKey=${encodeURIComponent(fav.foodKey)}&quantityKey=${encodeURIComponent(fav.quantityKey)}`
    )
      .then(({ foodImage }) => {
        fetchedImageKeys.current.add(selectedKey);
        if (cancelled || !foodImage) return;
        patchLocal(selectedKey, { foodImage });
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setImageLoadingKey(null); });

    return () => { cancelled = true; };
  }, [selectedKey]);

  // =============================================
  // Favorites list functions
  // =============================================

  const selectItem = (fav: FavoriteEntry) => {
    const key = composeKey(fav);
    setSelectedKey(prev => prev === key ? null : key);
  };

  const handleRemove = async (e: React.MouseEvent, fav: FavoriteEntry) => {
    e.stopPropagation();
    const key = composeKey(fav);
    if (removingIds.has(key)) return;

    setRemovingIds(prev => new Set(prev).add(key));

    try {
      await api.delete('/api/favorites', { foodKey: fav.foodKey, quantityKey: fav.quantityKey });
      removeLocal(key);
      if (selectedKey === key) setSelectedKey(null);
    } catch {
      setActionError('Não foi possível remover o favorito.');
    } finally {
      setRemovingIds(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  // Reescala os nutrientes para outra quantidade; devolve a mensagem quando as unidades não batem
  const scaleTo = (fav: FavoriteEntry, newQty: string): { error: string } | { nutrients: Nutrient[]; quantityKey: string } => {
    const ratio = calcRatio(fav.quantity, newQty);
    if (ratio === 'incompatible') return { error: incompatibleQuantityMessage(fav.quantity, newQty) };
    return { nutrients: ratio ? scaleNutrients(fav.nutrients, ratio) : fav.nutrients, quantityKey: toKey(newQty) };
  };

  // A troca acontece no próprio registro (PATCH), preservando foto, composição e tradução
  const handleQuantityChange = async (fav: FavoriteEntry, newQty: string) => {
    const scaled = scaleTo(fav, newQty);
    if ('error' in scaled) return scaled.error;
    const { nutrients, quantityKey } = scaled;
    const wasSelected = selectedKey === composeKey(fav);
    await patchFavorite(fav, { newQuantityKey: quantityKey, nutrients, quantity: newQty }, { nutrients, quantity: newQty, quantityKey });
    if (wasSelected) setSelectedKey(composeKey({ foodKey: fav.foodKey, quantityKey }));
  };

  const handleCategoryChange = async (fav: FavoriteEntry, newCategory: string) => {
    setCategoryDropdownKey(null);

    try {
      await patchFavorite(fav, { category: newCategory });
    } catch {
      setActionError('Não foi possível trocar a categoria.');
    }
  };

  const handleNutrientSave = async (nutrients: Nutrient[], composition: string) => {
    const fav = selectedFav;
    if (!fav) return;
    await patchFavorite(fav, { composition: composition || undefined, nutrients });
    setEditingNutrients(false);
  };

  const handlePropagate = async () => {
    const fav = selectedFav;
    if (!fav) return;
    setPropagating(true);
    try {
      const data = await api.post<PropagateResult>(
        '/api/favorites/propagate',
        { foodKey: fav.foodKey, quantityKey: fav.quantityKey },
      );
      const parts = [];
      if (data.dailyMealsUpdated > 0) parts.push(`${counted(data.dailyMealsUpdated, 'entrada', 'entradas')} no histórico`);
      if (data.recipesUpdated > 0) parts.push(counted(data.recipesUpdated, 'receita', 'receitas'));
      if (data.mealsUpdated > 0) parts.push(counted(data.mealsUpdated, 'refeição', 'refeições'));
      propagateToast.show(parts.length > 0 ? `Atualizado: ${parts.join(', ')}` : 'Nenhuma ocorrência encontrada');
    } catch {
      setActionError('Não foi possível propagar os nutrientes.');
    } finally {
      setPropagating(false);
    }
  };

  const cancelAltQty = () => {
    setAddingAltQty(false);
    setAltQtyValue('');
    setQtyError(null);
  };

  const handleAltQtySubmit = async (e: React.FormEvent, fav: FavoriteEntry) => {
    e.preventDefault();
    const newQty = altQtyValue.trim();
    if (!newQty) return;

    const scaled = scaleTo(fav, newQty);
    if ('error' in scaled) {
      setQtyError(scaled.error);
      return;
    }
    setQtyError(null);

    setAltQtySaving(true);
    try {
      const saved = await api.post<FavoriteEntry>('/api/favorites', {
        brand: fav.brand,
        category: fav.category,
        composition: fav.composition,
        food: fav.food,
        foodEN: fav.foodEN,
        foodImage: fav.foodImage,
        foodKey: fav.foodKey,
        nutrients: scaled.nutrients,
        quantity: newQty,
        quantityKey: scaled.quantityKey,
        source: fav.source,
      });
      upsertLocal(saved);
      setSelectedKey(composeKey(saved));
    } catch {
      setActionError('Não foi possível salvar a quantidade.');
    } finally {
      setAltQtySaving(false);
      setAddingAltQty(false);
      setAltQtyValue('');
    }
  };

  // =============================================
  // Photo: parse nutritional label
  // =============================================

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const endPhoto = () => {
      setPhotoLoading(false);
      setPhotoPhase(null);
    };

    setActionError('');
    setPhotoLoading(true);
    setPhotoPhase('parse');

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const { id } = await api.post<{ id: string }>('/api/parse-nutrition-label', {
        image: base64, mimeType: file.type,
      });
      setPhotoPhase('result');

      // Poll until Claude Code submits the result (max 5min)
      const deadline = Date.now() + 300_000;
      const poll = async (): Promise<void> => {
        if (Date.now() > deadline) throw new Error('Tempo esgotado.');
        const data = await api.get<ParseResult>(`/api/parse-nutrition-label/${id}/result`);
        if (data.status === 'pending') {
          await new Promise(resolve => setTimeout(resolve, 2000));
          return poll();
        }
        setPhotoInitialValues({ composition: data.composition, food: data.food, foodImage: data.foodImage, nutrients: data.nutrients, quantity: data.quantity });
        setShowManualForm(true);
        endPhoto();
      };

      poll().catch(() => {
        setActionError('Não foi possível processar a foto. Tente novamente.');
        endPhoto();
      });
    } catch {
      setActionError('Não foi possível enviar a imagem.');
      endPhoto();
    }
  };

  // =============================================
  // Food image upload
  // =============================================

  const handleFoodImageSelect = async (e: React.ChangeEvent<HTMLInputElement>, fav: FavoriteEntry) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setActionError('');
    try {
      const base64 = await compressImage(file);
      await patchFavorite(fav, { foodImage: base64 });
    } catch {
      setActionError('Não foi possível salvar a foto.');
    }
  };

  // Botões extras do formulário de busca: cadastro manual e foto da tabela nutricional
  const searchActions = (
    <>
      <S.AddManualButton onClick={() => { setPhotoInitialValues(null); setShowManualForm(prev => !prev); }} type="button">
        <S.BtnLabel>{showManualForm ? '− Manual' : '+ Manual'}</S.BtnLabel>
        <S.BtnIcon>✍️</S.BtnIcon>
      </S.AddManualButton>
      <input
        ref={photoInputRef}
        accept="image/*"
        onChange={handlePhotoSelect}
        style={{ display: 'none' }}
        type="file"
      />
      <S.PhotoButton disabled={photoLoading} onClick={() => !photoLoading && photoInputRef.current?.click()} title={photoLoading ? 'Aguardando Claude Code processar a foto...' : 'Inserir via foto de tabela nutricional'} type="button">
        {photoPhase === 'parse' ? 'Aguardando o parse...' : photoPhase === 'result' ? 'Aguardando o resultado...' : (
          <>
            <S.BtnLabel>+ Imagem</S.BtnLabel>
            <S.BtnIcon>📷</S.BtnIcon>
          </>
        )}
      </S.PhotoButton>
    </>
  );

  // =============================================
  // Render: Favorites list
  // =============================================

  if (error) return (
    <S.Container>
      <SearchPanel>{searchActions}</SearchPanel>
      <S.ErrorText>{error}</S.ErrorText>
    </S.Container>
  );

  // Group by category
  const grouped = new Map<string, FavoriteEntry[]>();
  for (const fav of favorites) {
    const cat = categoryOf(fav);
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(fav);
  }

  // O menu lista os grupos (Frutas, Vegetais...), cada um somando as suas subcategorias
  const listable = favorites.filter(f => categoryOf(f) !== 'Refeições');
  const groupSections = CATEGORY_GROUPS
    .map(g => ({ items: listable.filter(f => groupOf(categoryOf(f)) === g.label), label: g.label }))
    .filter(g => loading || g.items.length > 0);

  const allCategories = Array.from(new Set([
    ...CATEGORIES,
    ...Array.from(grouped.keys()).filter(cat => cat !== 'Refeições'),
  ])).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const filterTerm = normalizeText(tableFilter);
  const filteredItems = filterTerm ? listable.filter(f => normalizeText(f.food).includes(filterTerm)) : listable;

  // Sem grupo escolhido, a lista abre nos últimos alimentos inseridos — antes
  // caía na maior categoria (Industrializado), que não mostra nada de novo.
  const effectiveGroup = groupSections.find(g => g.label === selectedGroup) ?? null;

  const recentItems = [...favorites].sort((a, b) =>
    (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
  );

  // Com um grupo escolhido, a lista se divide em blocos por subcategoria, na
  // ordem em que elas aparecem no grupo; busca e recentes ficam num bloco só
  const displaySections: { items: FavoriteEntry[]; title: string | null }[] = filterTerm
    ? [{ items: filteredItems, title: null }]
    : effectiveGroup
      ? Array.from(new Set([
          ...(CATEGORY_GROUPS.find(g => g.label === effectiveGroup.label)?.categories ?? []),
          ...effectiveGroup.items.map(categoryOf),
        ]))
          .map(cat => ({ items: effectiveGroup.items.filter(f => categoryOf(f) === cat), title: cat }))
          .filter(sec => sec.items.length > 0)
      : [{ items: recentItems, title: null }];
  const displayItems = displaySections.flatMap(sec => sec.items);

  const handleManualSaved = (saved: FavoriteEntry) => {
    upsertLocal(saved);
    setShowManualForm(false);
  };

  function renderSidebarContent() {
    return groupSections.map(({ items, label }) => (
      <S.SidebarGroupItem
        key={label}
        $active={!filterTerm && effectiveGroup?.label === label}
        $groupLabel={label}
        onClick={() => { setSelectedGroup(label); setTableFilter(''); }}
      >
        <S.SidebarLabel>{label}</S.SidebarLabel>
        {!loading && <S.SidebarCount>{items.length}</S.SidebarCount>}
      </S.SidebarGroupItem>
    ));
  }

  return (
    <>
      {propagateToast.visible && (
        <S.Toast>
          ↺ {propagateToast.message}
        </S.Toast>
      )}
    <S.Container>
      <SearchPanel>{searchActions}</SearchPanel>
      {actionError && <NL.Error>{actionError}</NL.Error>}
      {showManualForm && (
        <ManualFoodForm
          initialValues={photoInitialValues ?? undefined}
          onCancel={() => { setPhotoInitialValues(null); setShowManualForm(false); }}
          onSaved={(entry) => { setPhotoInitialValues(null); handleManualSaved(entry); }}
        />
      )}
      {(!loading && favorites.length === 0) ? (
        <S.EmptyText>Nenhum favorito salvo.</S.EmptyText>
      ) : (
        <S.MasterDetail>
          <S.Sidebar $collapsed={sidebarCollapsed}>
            <S.SidebarToggleBtn $collapsed={sidebarCollapsed} onClick={() => setSidebarCollapsed(c => !c)} title={sidebarCollapsed ? 'Expandir categorias' : 'Colapsar categorias'}>
              <svg fill="none" height="18" viewBox="0 0 18 18" width="18" xmlns="http://www.w3.org/2000/svg">
                <rect height="15" rx="3" stroke="currentColor" strokeWidth="1.5" width="15" x="1.5" y="1.5"/>
                <line stroke="currentColor" strokeWidth="1.5" x1="6" x2="6" y1="1.5" y2="16.5"/>
              </svg>
            </S.SidebarToggleBtn>
            {!sidebarCollapsed && renderSidebarContent()}
          </S.Sidebar>
          <S.MasterList>
            <S.FilterGroup>
              <S.FilterBar>
                <S.FilterInput
                  onChange={e => setTableFilter(e.target.value)}
                  placeholder="Pesquisar favoritos"
                  type="text"
                  value={tableFilter}
                />
                {tableFilter && (
                  <S.FilterClear aria-label="Limpar filtro" onClick={() => setTableFilter('')} type="button">
                    &times;
                  </S.FilterClear>
                )}
              </S.FilterBar>
              {!filterTerm && (
                <S.MobileCategoryWrapper ref={mobileCatRef}>
                  <S.MobileCategoryButton onClick={() => setMobileCatOpen(o => !o)} $open={mobileCatOpen}>
                    <span>{effectiveGroup?.label ?? 'Recentes'}</span>
                    <S.MobileCategoryChevron $open={mobileCatOpen}>▼</S.MobileCategoryChevron>
                  </S.MobileCategoryButton>
                  {mobileCatOpen && (
                    <S.MobileCategoryDropdown>
                      {groupSections.map(({ items, label }) => (
                        <S.MobileCategoryOption
                          key={label}
                          $active={label === effectiveGroup?.label}
                          onClick={() => { setSelectedGroup(label); setTableFilter(''); setMobileCatOpen(false); }}
                        >
                          {label} ({items.length})
                        </S.MobileCategoryOption>
                      ))}
                    </S.MobileCategoryDropdown>
                  )}
                </S.MobileCategoryWrapper>
              )}
            </S.FilterGroup>
            {loading ? (
              <S.LoadingText>Carregando favoritos...</S.LoadingText>
            ) : displayItems.length === 0 ? (
              <S.EmptyText>Nenhum resultado.</S.EmptyText>
            ) : (
              displaySections.map(section => (
                <S.ListSection key={section.title ?? 'all'}>
                  {section.title && <S.ListSectionTitle $category={section.title}>{section.title}</S.ListSectionTitle>}
                  <S.ListCard>
                    {section.items.map(fav => {
                      const key = composeKey(fav);
                      const isSelected = selectedKey === key;
                      const calories = findNutrient(fav.nutrients, 'calories');
                      return (
                        <S.FavoriteRow key={key}>
                          <S.FavoriteHeader onClick={() => selectItem(fav)} $selected={isSelected}>
                            <S.FoodNameGroup>
                              <S.FoodNameTexts>
                                <S.FoodName>{fav.food}</S.FoodName>
                                {fav.brand && <S.BrandTag>{fav.brand}</S.BrandTag>}
                              </S.FoodNameTexts>
                            </S.FoodNameGroup>
                            <S.FoodMeta>
                              <S.Quantity>{fav.quantity}</S.Quantity>
                              <S.CalorieBadge>
                                {calories ? Math.round(calories.value) : 0} kcal
                              </S.CalorieBadge>
                              <S.FoodMetaRight>
                                <NutriScoreDisplay nutriScore={fav.nutriScore} nutriScoreGrade={fav.nutriScoreGrade} />
                              </S.FoodMetaRight>
                            </S.FoodMeta>
                          </S.FavoriteHeader>
                        </S.FavoriteRow>
                      );
                    })}
                  </S.ListCard>
                </S.ListSection>
              ))
            )}
          </S.MasterList>

          <S.DetailPanel $visible={!!selectedKey}>
            {(() => {
              if (!selectedFav) return <S.DetailEmpty>Selecione um alimento para ver detalhes</S.DetailEmpty>;

              const key = composeKey(selectedFav);
              const calories = findNutrient(selectedFav.nutrients, 'calories');

              return (
                <>
                  <S.DetailHeader>
                    <input
                      ref={foodImageInputRef}
                      accept="image/*"
                      onChange={e => handleFoodImageSelect(e, selectedFav)}
                      style={{ display: 'none' }}
                      type="file"
                    />
                    <S.DetailFoodImageWrapper>
                      {selectedFav.foodImage ? (
                        <>
                          <S.DetailFoodImage alt={selectedFav.food} src={selectedFav.foodImage} />
                          <S.DetailFoodImageEditBtn
                            onClick={() => foodImageInputRef.current?.click()}
                            title="Trocar foto"
                            type="button"
                          >
                            ✎
                          </S.DetailFoodImageEditBtn>
                        </>
                      ) : imageLoadingKey === key ? (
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
                        disabled={removingIds.has(key)}
                        onClick={(e) => handleRemove(e, selectedFav)}
                        title="Remover dos favoritos"
                      >
                        ★
                      </S.UnfavoriteButton>
                    <InlineEdit
                      Button={S.FoodNameEditBtn}
                      ErrorText={S.QtyError}
                      Form={S.FoodNameEditForm}
                      Input={S.DetailNameInput}
                      onSubmit={(name) => patchFavorite(selectedFav, { food: name })}
                      value={selectedFav.food}
                    >
                      {(start) => (
                        <S.DetailTitle onClick={start} title="Clique para renomear">
                          {selectedFav.food}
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
                      onSubmit={(brand) => patchFavorite(selectedFav, { brand: brand || null }, { brand: brand || undefined })}
                      value={selectedFav.brand || ''}
                    >
                      {(start) => (
                        <S.DetailBrand onClick={start} title="Clique para editar marca">
                          {selectedFav.brand || '+ marca'}
                          <S.DetailEditHint>&#9998;</S.DetailEditHint>
                        </S.DetailBrand>
                      )}
                    </InlineEdit>
                    <S.DetailMeta>
                      <NutriScoreDisplay nutriScore={selectedFav.nutriScore} nutriScoreGrade={selectedFav.nutriScoreGrade} />
                      <InlineEdit
                        Button={S.FoodNameEditBtn}
                        ErrorText={S.QtyError}
                        Form={S.FoodNameEditForm}
                        Input={S.FoodNameInput}
                        inputProps={{ style: { width: '140px' } }}
                        onSubmit={(qty) => handleQuantityChange(selectedFav, qty)}
                        value={selectedFav.quantity}
                      >
                        {(start) => (
                          <S.DetailQuantity onClick={start} title="Clique para alterar quantidade">
                            {selectedFav.quantity}
                            <S.DetailEditHint>&#9998;</S.DetailEditHint>
                          </S.DetailQuantity>
                        )}
                      </InlineEdit>
                      <S.SourceBadge $source={selectedFav.source || 'edamam'}>
                        {sourceLabel(selectedFav.source)}
                      </S.SourceBadge>
                      <S.CategoryTagWrapper>
                        <S.CategoryTag
                          $category={categoryOf(selectedFav)}
                          onClick={(e) => { e.stopPropagation(); setCategoryDropdownKey(categoryDropdownKey === key ? null : key); }}
                          title="Alterar categoria"
                        >
                          {categoryOf(selectedFav)}
                        </S.CategoryTag>
                        {categoryDropdownKey === key && (
                          <S.CategoryDropdown>
                            {allCategories.map(cat => (
                              <S.CategoryOption
                                key={cat}
                                $active={cat === categoryOf(selectedFav)}
                                onClick={() => handleCategoryChange(selectedFav, cat)}
                              >
                                {cat}
                              </S.CategoryOption>
                            ))}
                          </S.CategoryDropdown>
                        )}
                      </S.CategoryTagWrapper>
                    </S.DetailMeta>
                    {addingAltQty ? (
                      <>
                      <S.AltQtyForm onSubmit={(e) => handleAltQtySubmit(e, selectedFav)}>
                        <S.FoodNameInput
                          autoFocus
                          onChange={(e) => { setAltQtyValue(e.target.value); setQtyError(null); }}
                          onKeyDown={(e) => { if (e.key === 'Escape') cancelAltQty(); }}
                          placeholder="Ex: 30g"
                          style={{ width: '120px' }}
                          type="text"
                          value={altQtyValue}
                        />
                        <S.FoodNameEditBtn disabled={altQtySaving} onMouseDown={(e) => e.preventDefault()} type="submit">
                          {altQtySaving ? '...' : 'Salvar'}
                        </S.FoodNameEditBtn>
                        <S.AltQtyCancelBtn onClick={cancelAltQty} type="button">
                          Cancelar
                        </S.AltQtyCancelBtn>
                      </S.AltQtyForm>
                      {qtyError && <S.QtyError>{qtyError}</S.QtyError>}
                      </>
                    ) : (
                      <S.AltQtyButton onClick={() => { setAddingAltQty(true); setAltQtyValue(''); }}>
                        + Salvar outra quantidade
                      </S.AltQtyButton>
                    )}
                  </S.DetailHeader>
                  {selectedFav.image && <NL.ImagePreview alt="Tabela nutricional" src={selectedFav.image} />}
                  {editingNutrients ? (
                    <NutritionEditor
                      fav={selectedFav}
                      onCancel={() => setEditingNutrients(false)}
                      onSave={handleNutrientSave}
                    />
                  ) : (
                    <NutritionLabel
                      calories={calories?.value ?? 0}
                      composition={selectedFav.composition}
                      food={selectedFav.food}
                      nutrients={selectedFav.nutrients}
                      onEditClick={() => setEditingNutrients(true)}
                      onPropagateClick={handlePropagate}
                      propagating={propagating}
                      quantity={selectedFav.quantity}
                    />
                  )}
                </>
              );
            })()}
          </S.DetailPanel>
        </S.MasterDetail>
      )}
    </S.Container>
    </>
  );
}

export default FavoritesList;
