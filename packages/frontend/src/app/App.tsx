import { useState, Suspense } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import * as S from './styles';
import { TABS } from './tabs';
import { ErrorHandler } from './errorHandler';
import { useOffline } from './hooks/useOffline';
// Cada feature exporta pelo index.ts a entrada da rota (lazy, exceto a Home), como no siga-front
import Articles from '../articles';
import DailyTracker from '../dailyTracker';
import FavoritesList from '../favorites';
import HistoryChart from '../historyChart';
import Home from '../home';
import MealForm from '../mealForm';
import Profile from '../profile';
import Purchases from '../purchases';
import RecipeForm from '../recipeForm';
import ShoppingList from '../shoppingList';
import StockList from '../stockList';

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { offline, pending } = useOffline();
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
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              onClick={() => setMobileMenuOpen(o => !o)}
            >
              <span />
              <span />
              <span />
            </S.HamburgerButton>
            {(offline || pending > 0) && (
              <S.OfflineBadge $offline={offline} title={offline ? 'Sem conexão: os lançamentos ficam guardados no aparelho' : 'Enviando lançamentos pendentes'}>
                {offline ? 'Sem conexão' : 'Sincronizando'}{pending > 0 && ` · ${pending} pendente${pending > 1 ? 's' : ''}`}
              </S.OfflineBadge>
            )}
          </S.TitleRow>
          <S.TabBar>
            {TABS.map(({ label, path }) => (
              <S.Tab key={path} $active={activeTab === path} onClick={() => handleNav(path)}>
                {label}
              </S.Tab>
            ))}
          </S.TabBar>
        </S.TopBarInner>
        <S.MobileMenu $open={mobileMenuOpen}>
          {TABS.map(({ label, path }) => (
            <S.MobileTab key={path} $active={activeTab === path} onClick={() => handleNav(path)}>
              {label}
            </S.MobileTab>
          ))}
        </S.MobileMenu>
      </S.TopBar>
      <S.ContentArea>
        <ErrorHandler key={pathname}>
        <Suspense fallback={null}>
        <Routes>
          <Route element={<Navigate replace to="/home" />} path="/" />
          <Route element={<Home />} path="/home" />
          <Route element={<FavoritesList />} path="/alimentos" />
          <Route element={<DailyTracker />} path="/diario" />
          <Route element={<HistoryChart />} path="/historico" />
          <Route element={<RecipeForm />} path="/receitas" />
          <Route element={<MealForm />} path="/refeicoes" />
          <Route element={<Articles />} path="/artigos" />
          <Route element={<Articles />} path="/artigos/:slug" />
          <Route element={<Purchases />} path="/compras" />
          <Route element={<ShoppingList />} path="/lista" />
          <Route element={<StockList />} path="/despensa" />
          <Route element={<Profile />} path="/perfil" />
          <Route element={<Navigate replace to="/despensa" />} path="/estoque" />
          <Route element={<Navigate replace to="/home" />} path="*" />
        </Routes>
        </Suspense>
        </ErrorHandler>
      </S.ContentArea>
    </S.AppContainer>
  );
}

export default App;
