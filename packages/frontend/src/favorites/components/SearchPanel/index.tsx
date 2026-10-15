import type { ReactNode } from 'react';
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
        <S.SearchForm onSubmit={(e) => { e.preventDefault(); search.search(); }}>
          <S.FormGroup>
            <S.InputWrapper>
              <input
                id="search-food"
                onChange={(e) => search.setFood(e.target.value)}
                placeholder="Adicionar alimento"
                required
                type="text"
                value={search.food}
              />
              {search.food && (
                <S.ClearButton aria-label="Limpar" onClick={() => search.setFood('')} type="button">
                  &times;
                </S.ClearButton>
              )}
            </S.InputWrapper>
          </S.FormGroup>
          <S.SearchButton disabled={search.loading} type="submit">
            <S.BtnLabel>{search.loading ? 'Buscando...' : 'Buscar no Edamam'}</S.BtnLabel>
            <S.BtnIcon>🔍</S.BtnIcon>
          </S.SearchButton>
          {children}
        </S.SearchForm>
      </S.SearchBar>
      {search.error && <S.Error>{search.error}</S.Error>}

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
