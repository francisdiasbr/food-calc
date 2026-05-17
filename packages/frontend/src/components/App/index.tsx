import { useState, useEffect } from 'react';
import DailyTracker from '../DailyTracker/index';
import HistoryChart from '../HistoryChart/index';
import FavoritesList from '../FavoritesList/index';
import MealForm from '../MealForm/index';
import RecipeForm from '../RecipeForm/index';
import BodyTracker from '../BodyTracker/index';
import Articles from '../Articles/index';
import Purchases from '../Purchases/index';
import { FavoriteEntry, withCurrentDv } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import * as S from './styles';

const SEARCH_PORTAL_ID = 'topbar-search-portal';
const STORAGE_KEY = 'food-calc-active-tab';

type Tab = 'favorites' | 'daily' | 'history' | 'meals' | 'recipes' | 'corpo' | 'articles' | 'purchases';
const VALID_TABS: Tab[] = ['favorites', 'daily', 'history', 'meals', 'recipes', 'corpo', 'articles', 'purchases'];

const TAB_LABELS: { id: Tab; label: string }[] = [
  { id: 'favorites', label: 'Alimentos' },
  { id: 'daily', label: 'Diário' },
  { id: 'history', label: 'Histórico' },
  { id: 'recipes', label: 'Receitas' },
  { id: 'meals', label: 'Refeições' },
  { id: 'articles', label: 'Artigos' },
  { id: 'purchases', label: 'Compras' },
];

function getInitialTab(): Tab {
  const stored = localStorage.getItem(STORAGE_KEY) as Tab | null;
  return stored && VALID_TABS.includes(stored) ? stored : 'favorites';
}

export { SEARCH_PORTAL_ID };

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>(getInitialTab);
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

  function handleTabChange(tab: Tab) {
    setActiveTab(tab);
    localStorage.setItem(STORAGE_KEY, tab);
    setMobileMenuOpen(false);
  }

  return (
    <S.AppContainer>
      <S.TopBar>
        <S.TopBarInner>
          <S.TitleRow>
            <S.Title onClick={() => handleTabChange('favorites')} style={{ cursor: 'pointer' }}>food-calc</S.Title>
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
            {TAB_LABELS.map(({ id, label }) => (
              <S.Tab key={id} $active={activeTab === id} onClick={() => handleTabChange(id)}>
                {label}
              </S.Tab>
            ))}
          </S.TabBar>
        </S.TopBarInner>
        <S.MobileMenu $open={mobileMenuOpen}>
          {TAB_LABELS.map(({ id, label }) => (
            <S.MobileTab key={id} $active={activeTab === id} onClick={() => handleTabChange(id)}>
              {label}
            </S.MobileTab>
          ))}
        </S.MobileMenu>
      </S.TopBar>
      <S.ContentArea>
        {activeTab === 'favorites' && (
          <FavoritesList
            favorites={favorites}
            loading={favoritesLoading}
            error={favoritesError}
            setFavorites={setFavorites}
          />
        )}
        {activeTab === 'daily' && <DailyTracker />}
        {activeTab === 'history' && <HistoryChart />}
        {activeTab === 'meals' && <MealForm />}
        {activeTab === 'recipes' && <RecipeForm />}
        {activeTab === 'corpo' && <BodyTracker />}
        {activeTab === 'articles' && <Articles />}
        {activeTab === 'purchases' && <Purchases />}
      </S.ContentArea>
    </S.AppContainer>
  );
}

export default App;
