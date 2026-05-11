import { useState } from 'react';
import DailyTracker from '../DailyTracker/index';
import HistoryChart from '../HistoryChart/index';
import FavoritesList from '../FavoritesList/index';
import MealForm from '../MealForm/index';
import RecipeForm from '../RecipeForm/index';
import BodyTracker from '../BodyTracker/index';
import Articles from '../Articles/index';
import * as S from './styles';

const SEARCH_PORTAL_ID = 'topbar-search-portal';

export { SEARCH_PORTAL_ID };

function App() {
  const [activeTab, setActiveTab] = useState<'favorites' | 'daily' | 'history' | 'meals' | 'recipes' | 'corpo' | 'articles'>('daily');

  return (
    <S.AppContainer>
      <S.TopBar>
        <S.TopBarInner>
          <S.Title>food-calc</S.Title>
          <S.SearchPortal id={SEARCH_PORTAL_ID} />
          <S.TabBar>
            <S.Tab $active={activeTab === 'favorites'} onClick={() => setActiveTab('favorites')}>
              Alimentos
            </S.Tab>
            <S.Tab $active={activeTab === 'daily'} onClick={() => setActiveTab('daily')}>
              Diário
            </S.Tab>
            <S.Tab $active={activeTab === 'history'} onClick={() => setActiveTab('history')}>
              Histórico
            </S.Tab>
            <S.Tab $active={activeTab === 'recipes'} onClick={() => setActiveTab('recipes')}>
              Receitas
            </S.Tab>
            <S.Tab $active={activeTab === 'meals'} onClick={() => setActiveTab('meals')}>
              Refeições
            </S.Tab>
            <S.Tab $active={activeTab === 'corpo'} onClick={() => setActiveTab('corpo')}>
              Stats
            </S.Tab>
            <S.Tab $active={activeTab === 'articles'} onClick={() => setActiveTab('articles')}>
              Artigos
            </S.Tab>
          </S.TabBar>
        </S.TopBarInner>
      </S.TopBar>
      <S.ContentArea>
        {activeTab === 'daily' && <DailyTracker />}
        {activeTab === 'history' && <HistoryChart />}
        {activeTab === 'favorites' && <FavoritesList />}
        {activeTab === 'meals' && <MealForm />}
        {activeTab === 'recipes' && <RecipeForm />}
        {activeTab === 'corpo' && <BodyTracker />}
        {activeTab === 'articles' && <Articles />}
      </S.ContentArea>
    </S.AppContainer>
  );
}

export default App;
