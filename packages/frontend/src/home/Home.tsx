import { useState } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import { todayISO } from '../app/util/date';
import dailyMealsService from '../dailyTracker/service/DailyMealsService';
import { DaySummary } from '../dailyTracker/types';
import { NUTRIENT_SECTIONS } from '../nutrition/nutrientDefs';
import { avgNutrient } from '../nutrition/summary';
import { useDvMap } from '../profile/ProfileContext';
import { AdequacyRings } from './components/AdequacyRings';
import { MacroChart } from './components/MacroChart';
import { RangeBar } from './components/RangeBar';
import { RANGE_PRESETS, SUMMARY_DAYS } from './constants';
import * as S from './styles';
import { avgPercents, daysAgoISO, formatBR, macroPerDay } from './summary';

/** Aba Home: resumo nutricional do período (macros por dia e adequação média de vitaminas e minerais). */
function Home() {
  const dvMap = useDvMap();
  const [from, setFrom] = useState(() => daysAgoISO(SUMMARY_DAYS));
  const [to, setTo] = useState(todayISO);
  const invalidRange = from > to;

  const { data: summary, error: loadError, loading } = useLoadData({
    deps: [from, to],
    initial: [] as DaySummary[],
    loadData: () => (invalidRange ? Promise.resolve([]) : dailyMealsService.loadSummary(from, to)),
    loadingErrorMessage: 'Erro ao carregar o resumo nutricional.',
  });
  const error = invalidRange ? 'A data inicial não pode ser depois da final.' : loadError;

  if (loading && summary.length === 0) return <S.Container><S.EmptyText>Carregando...</S.EmptyText></S.Container>;

  // Presets são "os últimos N dias até hoje" — só ficam ativos se o intervalo bater exatamente
  const activePreset = RANGE_PRESETS.find(p => from === daysAgoISO(p.days) && to === todayISO())?.days;
  const days = summary.length;

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <S.Header>
        <S.Title>Resumo nutricional</S.Title>
        <RangeBar
          activePreset={activePreset}
          from={from}
          onFromChange={setFrom}
          onPreset={(n) => { setFrom(daysAgoISO(n)); setTo(todayISO()); }}
          onToChange={setTo}
          to={to}
        />
      </S.Header>

      {days === 0 ? (
        <S.EmptyText>
          Nenhuma refeição registrada entre {formatBR(from)} e {formatBR(to)}.
        </S.EmptyText>
      ) : (
        <>
          <S.AvgLabel>
            {formatBR(from)} a {formatBR(to)} · {days} dia{days !== 1 ? 's' : ''} com registro · média de {Math.round(avgNutrient(summary, 'calories'))} kcal/dia
          </S.AvgLabel>
          {NUTRIENT_SECTIONS.map(section => (
            <S.Section key={section.title}>
              <S.SectionTitle>{section.title}</S.SectionTitle>
              {section.title === 'Macronutrientes'
                ? <MacroChart calorieTarget={dvMap.calories || 0} data={macroPerDay(summary, dvMap)} />
                : <AdequacyRings nutrients={avgPercents(summary, section.keys, dvMap)} />}
            </S.Section>
          ))}
        </>
      )}
    </S.Container>
  );
}

export default Home;
