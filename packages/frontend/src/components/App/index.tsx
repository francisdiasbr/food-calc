import { useState } from 'react';
import DailyTracker from '../DailyTracker/index';
import HistoryChart from '../HistoryChart/index';
import FavoritesList from '../FavoritesList/index';
import MealForm from '../MealForm/index';
import RecipeForm from '../RecipeForm/index';
import BodyTracker from '../BodyTracker/index';
import Articles from '../Articles/index';
import Purchases from '../Purchases/index';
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

function App() {
  const [activeTab, setActiveTab] = useState<Tab>(getInitialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
        {activeTab === 'daily' && <DailyTracker />}
        {activeTab === 'history' && <HistoryChart />}
        {activeTab === 'favorites' && <FavoritesList />}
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
