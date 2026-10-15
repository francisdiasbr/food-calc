import type { ReactNode } from 'react';
import * as NL from '../../../component/NutritionLookup/styles';
import * as S from './styles';
import { SearchResult } from './SearchResult';
import { useNutritionSearch } from './useNutritionSearch';

/**
 * Busca de alimento no Edamam: formulário, resultado com nome e quantidade editáveis
 * e o botão de favoritar. `children` entra no fim do formulário (botões Manual e Imagem).
 */
export function SearchPanel({ children }: { children?: ReactNode }) {
  const search = useNutritionSearch();

  return (
    <>
      {search.showToast && (
        <S.Toast>
          ✓ Adicionado aos favoritos
          <S.ToastClose onClick={search.closeToast}>×</S.ToastClose>
        </S.Toast>
      )}
      <S.SearchBar>
        <NL.SearchForm onSubmit={(e) => { e.preventDefault(); search.search(); }}>
          <NL.FormGroup>
            <NL.InputWrapper>
              <input
                id="search-food"
                onChange={(e) => search.setFood(e.target.value)}
                placeholder="Adicionar alimento"
                required
                type="text"
                value={search.food}
              />
              {search.food && (
                <NL.ClearButton aria-label="Limpar" onClick={() => search.setFood('')} type="button">
                  &times;
                </NL.ClearButton>
              )}
            </NL.InputWrapper>
          </NL.FormGroup>
          <NL.SearchButton disabled={search.loading} type="submit">
            <S.BtnLabel>{search.loading ? 'Buscando...' : 'Buscar no Edamam'}</S.BtnLabel>
            <S.BtnIcon>🔍</S.BtnIcon>
          </NL.SearchButton>
          {children}
        </NL.SearchForm>
      </S.SearchBar>
      {search.error && <NL.Error>{search.error}</NL.Error>}

      {search.result && (
        <SearchResult
          favoriting={search.favoriting}
          onQuantity={search.changeQuantity}
          onRename={search.rename}
          onToggleFavorite={search.toggleFavorite}
          result={search.result}
        />
      )}
    </>
  );
}
