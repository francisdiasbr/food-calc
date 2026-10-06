import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Home from '../../pages/Home/index';
import { FavoriteEntry, withCurrentDv } from '../../types';
import { useDvMap } from '../../dv/DvContext';
import * as S from './styles';
import { TABS } from './constants';
import { api } from '../../utils/api';

// Cada página vira um chunk próprio; só a Home entra no bundle inicial.
const Profile = lazy(() => import('../../pages/Profile/index'));
const DailyTracker = lazy(() => import('../../pages/DailyTracker/index'));
const HistoryChart = lazy(() => import('../../pages/HistoryChart/index'));
const FavoritesList = lazy(() => import('../../pages/FavoritesList/index'));
const MealForm = lazy(() => import('../../pages/MealForm/index'));
const RecipeForm = lazy(() => import('../../pages/RecipeForm/index'));
const StockList = lazy(() => import('../../pages/StockList/index'));
const Articles = lazy(() => import('../../pages/Articles/index'));
const Purchases = lazy(() => import('../../pages/Purchases/index'));
const ShoppingList = lazy(() => import('../../pages/ShoppingList/index'));

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dvMap = useDvMap();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState('');

  useEffect(() => {
    api.get<FavoriteEntry[]>('/api/favorites')
      .then((data) => {
        const sorted = [...data].sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
        setFavorites(sorted);
      })
      .catch(() => setFavoritesError('Erro ao carregar favoritos.'))
      .finally(() => setFavoritesLoading(false));
  }, []);

  // Os nutrientes salvos carregam o dv de quando foram gravados — re-normaliza
  // na leitura, para que mudar o perfil repinte os percentuais na hora.
  const favoritesWithDv = useMemo(
    () => favorites.map(f => ({ ...f, nutrients: withCurrentDv(f.nutrients, dvMap) })),
    [favorites, dvMap]
  );

  const handleNav = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const activeTab = TABS.find(t => pathname.startsWith(t.path))?.path ?? null;

  return (
    <S.AppContainer>
      <S.TopBar>
        <S.TopBarInner>
          <S.TitleRow>
            <S.HamburgerButton
              onClick={() => setMobileMenuOpen(o => !o)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              <span />
              <span />
              <span />
            </S.HamburgerButton>
          </S.TitleRow>
          <S.TabBar>
            {TABS.map(({ path, label }) => (
              <S.Tab key={path} $active={activeTab === path} onClick={() => handleNav(path)}>
                {label}
              </S.Tab>
            ))}
          </S.TabBar>
        </S.TopBarInner>
        <S.MobileMenu $open={mobileMenuOpen}>
          {TABS.map(({ path, label }) => (
            <S.MobileTab key={path} $active={activeTab === path} onClick={() => handleNav(path)}>
              {label}
            </S.MobileTab>
          ))}
        </S.MobileMenu>
      </S.TopBar>
      <S.ContentArea>
        <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/alimentos" element={
            <FavoritesList
              favorites={favoritesWithDv}
              loading={favoritesLoading}
              error={favoritesError}
              setFavorites={setFavorites}
            />
          } />
          <Route path="/diario"    element={<DailyTracker />} />
          <Route path="/historico" element={<HistoryChart />} />
          <Route path="/receitas"  element={<RecipeForm />} />
          <Route path="/refeicoes" element={<MealForm />} />
          <Route path="/artigos"        element={<Articles />} />
          <Route path="/artigos/:slug"  element={<Articles />} />
          <Route path="/compras"   element={<Purchases />} />
          <Route path="/lista"     element={<ShoppingList />} />
          <Route path="/despensa"  element={<StockList />} />
          <Route path="/perfil"    element={<Profile />} />
          <Route path="/estoque"   element={<Navigate to="/despensa" replace />} />
          <Route path="*"          element={<Navigate to="/home" replace />} />
        </Routes>
        </Suspense>
      </S.ContentArea>
    </S.AppContainer>
  );
}

export default App;
