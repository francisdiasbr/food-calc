import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import DailyTracker from '../DailyTracker/index';
import HistoryChart from '../HistoryChart/index';
import FavoritesList from '../FavoritesList/index';
import MealForm from '../MealForm/index';
import RecipeForm from '../RecipeForm/index';
import Articles from '../Articles/index';
import Purchases from '../Purchases/index';
import ShoppingList from '../ShoppingList/index';
import { FavoriteEntry, withCurrentDv } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import * as S from './styles';

const SEARCH_PORTAL_ID = 'topbar-search-portal';
export { SEARCH_PORTAL_ID };

const TABS = [
  { path: '/alimentos', label: 'Alimentos' },
  { path: '/diario',    label: 'Diário' },
  { path: '/historico', label: 'Histórico' },
  { path: '/receitas',  label: 'Receitas' },
  { path: '/refeicoes', label: 'Refeições' },
  { path: '/artigos',   label: 'Artigos' },
  { path: '/compras',   label: 'Compras' },
  { path: '/lista',     label: 'Lista' },
];

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState('');

  useEffect(() => {
    fetch(`${BASE}/api/favorites`)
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

  const activeTab = TABS.find(t => pathname.startsWith(t.path))?.path ?? '/alimentos';

  return (
    <S.AppContainer>
      <S.TopBar>
        <S.TopBarInner>
          <S.TitleRow>
            <S.Title onClick={() => handleNav('/alimentos')} style={{ cursor: 'pointer' }}>food-calc</S.Title>
            <S.TitleEmoji onClick={() => handleNav('/alimentos')}>🥗</S.TitleEmoji>
            <S.HamburgerButton
              onClick={() => setMobileMenuOpen(o => !o)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              <span />
              <span />
              <span />
            </S.HamburgerButton>
          </S.TitleRow>
          <S.SearchPortal id={SEARCH_PORTAL_ID} />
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
          <Route path="/" element={<Navigate to="/alimentos" replace />} />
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
          <Route path="*"          element={<Navigate to="/alimentos" replace />} />
        </Routes>
      </S.ContentArea>
    </S.AppContainer>
  );
}

export default App;
