import { useState } from 'react';
import NutritionLookup from '../NutritionLookup/index';
import DailyTracker from '../DailyTracker/index';
import * as S from './styles';

function App() {
  const [activeTab, setActiveTab] = useState<'lookup' | 'daily'>('lookup');

  return (
    <S.AppContainer>
      <h1>Calculadora de Calorias</h1>
      <S.TabBar>
        <S.Tab $active={activeTab === 'lookup'} onClick={() => setActiveTab('lookup')}>
          Info Nutricional
        </S.Tab>
        <S.Tab $active={activeTab === 'daily'} onClick={() => setActiveTab('daily')}>
          O que comi hoje?
        </S.Tab>
      </S.TabBar>
      {activeTab === 'lookup' && <NutritionLookup />}
      {activeTab === 'daily' && <DailyTracker />}
    </S.AppContainer>
  );
}

export default App;
