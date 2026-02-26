import { useState } from 'react';
import NutritionLookup from '../NutritionLookup/index';
import DailyTracker from '../DailyTracker/index';
import FavoritesList from '../FavoritesList/index';
import * as S from './styles';

function App() {
  const [activeTab, setActiveTab] = useState<'lookup' | 'daily' | 'favorites'>('favorites');

  return (
    <S.AppContainer>
      <h1>Calculadora de Nutrientes</h1>
      <S.TabBar>
        <S.Tab $active={activeTab === 'favorites'} onClick={() => setActiveTab('favorites')}>
          Favoritos
        </S.Tab>
        <S.Tab $active={activeTab === 'lookup'} onClick={() => setActiveTab('lookup')}>
          Info Nutricional
        </S.Tab>
        <S.Tab $active={activeTab === 'daily'} onClick={() => setActiveTab('daily')}>
          O que comi hoje?
        </S.Tab>
      </S.TabBar>
      {activeTab === 'lookup' && <NutritionLookup />}
      {activeTab === 'daily' && <DailyTracker />}
      {activeTab === 'favorites' && <FavoritesList />}
    </S.AppContainer>
  );
}

export default App;
