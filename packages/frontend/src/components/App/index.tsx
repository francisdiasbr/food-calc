import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Home from '../../pages/Home/index';
import DailyTracker from '../../pages/DailyTracker/index';
import HistoryChart from '../../pages/HistoryChart/index';
import FavoritesList from '../../pages/FavoritesList/index';
import MealForm from '../../pages/MealForm/index';
import RecipeForm from '../../pages/RecipeForm/index';
import StockList from '../../pages/StockList/index';
import Articles from '../../pages/Articles/index';
import Purchases from '../../pages/Purchases/index';
import ShoppingList from '../../pages/ShoppingList/index';
import { FavoriteEntry, withCurrentDv } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import * as S from './styles';
import { TABS } from './constants';
import { API_BASE } from '../../utils/apiBase';

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/favorites`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data: FavoriteEntry[]) => {
        const dvMap = Object.fromEntries(NUTRIENT_DEFS.map(d => [d.key, d.dv]));
        const fixed = data.map(f => ({ ...f, nutrients: withCurrentDv(f.nutrients, dvMap) }));
        fixed.sort((a, b) => a.food.localeCompare(b.food, 'pt-BR'));
        setFavorites(fixed);
      })
      .catch(() => setFavoritesError('Erro ao carregar favoritos.'))
      .finally(() => setFavoritesLoading(false));
  }, []);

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
            <S.Title onClick={() => handleNav('/')} style={{ cursor: 'pointer' }}>food-calc</S.Title>
            <S.TitleEmoji onClick={() => handleNav('/')}>🥗</S.TitleEmoji>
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
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/alimentos" element={
            <FavoritesList
              favorites={favorites}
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
          <Route path="/estoque"   element={<Navigate to="/despensa" replace />} />
          <Route path="*"          element={<Navigate to="/" replace />} />
        </Routes>
      </S.ContentArea>
    </S.AppContainer>
  );
}

export default App;
