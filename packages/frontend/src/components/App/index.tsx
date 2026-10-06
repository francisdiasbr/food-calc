import { useState, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Home from '../../pages/Home/index';
import * as S from './styles';
import { TABS } from './constants';
import { useOffline } from '../../hooks/useOffline';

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
              onClick={() => setMobileMenuOpen(o => !o)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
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
          <Route path="/alimentos" element={<FavoritesList />} />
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
