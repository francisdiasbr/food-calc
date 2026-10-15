import { useState } from 'react';
import { useToast } from '../app/hooks/useToast';
import { normalizeText } from '../app/util/text';
import * as NL from '../component/NutritionLookup/styles';
import { AddFoodActions } from './components/AddFoodActions';
import { CategorySidebar } from './components/CategorySidebar';
import { FavoriteDetail } from './components/FavoriteDetail';
import { FavoriteList } from './components/FavoriteList';
import ManualFoodForm from './components/ManualFoodForm';
import { SearchPanel } from './components/SearchPanel';
import { favoriteKey, useFavorites } from './FavoritesContext';
import { buildGroupSections, buildListSections } from './sections';
import * as S from './styles';
import { FavoriteEntry, ParsedLabel } from './types';

/** Aba Alimentos: busca e cadastro no topo; grupos, lista e detalhe do favorito abaixo. */
function FavoritesList() {
  const { error, favorites, loading, upsertLocal } = useFavorites();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [tableFilter, setTableFilter] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);
  // Valores lidos da foto da tabela nutricional, que abrem o formulário manual preenchido
  const [photoValues, setPhotoValues] = useState<ParsedLabel | null>(null);
  const [actionError, setActionError] = useState('');
  const propagateToast = useToast(4000);

  const searchActions = (
    <AddFoodActions
      manualOpen={showManualForm}
      onError={setActionError}
      onParsed={(values) => { setPhotoValues(values); setShowManualForm(true); }}
      onToggleManual={() => { setPhotoValues(null); setShowManualForm(open => !open); }}
    />
  );

  if (error) return (
    <S.Container>
      <SearchPanel>{searchActions}</SearchPanel>
      <S.ErrorText>{error}</S.ErrorText>
    </S.Container>
  );

  const groups = buildGroupSections(favorites, loading);
  const filterTerm = normalizeText(tableFilter);
  const activeGroup = groups.find(g => g.label === selectedGroup) ?? null;
  const sections = buildListSections(favorites, activeGroup, filterTerm);
  const selectedFav = selectedKey ? favorites.find(f => favoriteKey(f) === selectedKey) ?? null : null;

  const selectGroup = (label: string) => {
    setSelectedGroup(label);
    setTableFilter('');
  };

  const toggleItem = (fav: FavoriteEntry) => {
    const key = favoriteKey(fav);
    setSelectedKey(prev => prev === key ? null : key);
  };

  const closeManualForm = () => {
    setPhotoValues(null);
    setShowManualForm(false);
  };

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
            initialValues={photoValues ?? undefined}
            onCancel={closeManualForm}
            onSaved={(entry) => { upsertLocal(entry); closeManualForm(); }}
          />
        )}
        {(!loading && favorites.length === 0) ? (
          <S.EmptyText>Nenhum favorito salvo.</S.EmptyText>
        ) : (
          <S.MasterDetail>
            <CategorySidebar
              activeLabel={filterTerm ? null : activeGroup?.label ?? null}
              groups={groups}
              loading={loading}
              onSelect={selectGroup}
            />
            <FavoriteList
              activeGroupLabel={activeGroup?.label ?? null}
              filter={tableFilter}
              groups={groups}
              loading={loading}
              onFilterChange={setTableFilter}
              onGroupSelect={selectGroup}
              onSelect={toggleItem}
              sections={sections}
              selectedKey={selectedKey}
            />
            <S.DetailPanel $visible={!!selectedKey}>
              {selectedFav ? (
                <FavoriteDetail
                  key={selectedKey}
                  fav={selectedFav}
                  onError={setActionError}
                  onNotice={propagateToast.show}
                  onRemoved={() => setSelectedKey(null)}
                  onSelectKey={setSelectedKey}
                />
              ) : (
                <S.DetailEmpty>Selecione um alimento para ver detalhes</S.DetailEmpty>
              )}
            </S.DetailPanel>
          </S.MasterDetail>
        )}
      </S.Container>
    </>
  );
}

export default FavoritesList;
