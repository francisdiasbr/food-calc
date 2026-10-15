import { normalizeText } from '../../../app/util/text';
import { favoriteKey } from '../../FavoritesContext';
import { GroupSection, ListSection } from '../../sections';
import * as S from './styles';
import { FavoriteEntry } from '../../types';
import { MobileCategoryMenu } from '../MobileCategoryMenu';
import { FavoriteRow } from './FavoriteRow';

interface Props {
  activeGroupLabel: string | null;
  filter: string;
  groups: GroupSection[];
  loading: boolean;
  onFilterChange: (value: string) => void;
  onGroupSelect: (label: string) => void;
  onSelect: (fav: FavoriteEntry) => void;
  sections: ListSection[];
  selectedKey: string | null;
}

/** Coluna central: busca, seletor de grupo no mobile e os blocos de favoritos. */
export function FavoriteList({ activeGroupLabel, filter, groups, loading, onFilterChange, onGroupSelect, onSelect, sections, selectedKey }: Props) {
  const isEmpty = sections.every(sec => sec.items.length === 0);

  return (
    <S.MasterList>
      <S.FilterGroup>
        <S.FilterBar>
          <S.FilterInput
            onChange={e => onFilterChange(e.target.value)}
            placeholder="Pesquisar favoritos"
            type="text"
            value={filter}
          />
          {filter && (
            <S.FilterClear aria-label="Limpar filtro" onClick={() => onFilterChange('')} type="button">
              &times;
            </S.FilterClear>
          )}
        </S.FilterBar>
        {!normalizeText(filter) && <MobileCategoryMenu activeLabel={activeGroupLabel} groups={groups} onSelect={onGroupSelect} />}
      </S.FilterGroup>
      {loading ? (
        <S.LoadingText>Carregando favoritos...</S.LoadingText>
      ) : isEmpty ? (
        <S.EmptyText>Nenhum resultado.</S.EmptyText>
      ) : (
        sections.map(section => (
          <S.ListSection key={section.title ?? 'all'}>
            {section.title && <S.ListSectionTitle $category={section.title}>{section.title}</S.ListSectionTitle>}
            <S.ListCard>
              {section.items.map(fav => (
                <FavoriteRow key={favoriteKey(fav)} fav={fav} onSelect={onSelect} selected={selectedKey === favoriteKey(fav)} />
              ))}
            </S.ListCard>
          </S.ListSection>
        ))
      )}
    </S.MasterList>
  );
}
