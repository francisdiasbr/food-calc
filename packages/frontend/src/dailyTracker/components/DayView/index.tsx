import { useEffect, useMemo, useState } from 'react';
import { toggleInSet } from '../../../app/util/sets';
import { nutrientValue, sumNutrients } from '../../../nutrition/nutrients';
import { useDvMap } from '../../../profile/ProfileContext';
import { PERIOD_LABELS } from '../../constants';
import { useDailyTracker } from '../../DailyTrackerContext';
import * as S from './styles';
import { PERIODS } from '../../types';
import { caloriesOf } from '../../week';
import { DayChart } from '../DayChart';
import FoodAutocomplete from '../FoodAutocomplete';
import { DayEntry } from './DayEntry';
import { MealPhotos } from '../MealPhotos';
import { useMealPhotos } from '../../useMealPhotos';

/** Visão do dia: resumo e gráfico, e os lançamentos por período com o autocomplete de cada um. */
export function DayView() {
  const dvMap = useDvMap();
  const { add, entries, loading, selectedDate, suggestions, weekEnd, weekStart } = useDailyTracker();
  const mealPhotos = useMealPhotos(selectedDate);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  useEffect(() => { setExpandedIds(new Set()); }, [weekStart, weekEnd]);

  const dayEntries = useMemo(() => entries.filter(e => e.date === selectedDate), [entries, selectedDate]);
  const allNutrients = dayEntries.filter(e => e.nutrients.length > 0).map(e => e.nutrients);
  const dayTotals = allNutrients.length > 0 ? sumNutrients(allNutrients, dvMap) : [];

  return (
    <>
      {dayTotals.length > 0 && (
        <>
          <S.DaySummary>
            <S.DaySummaryTitle>Resumo do Dia</S.DaySummaryTitle>
            <S.DaySummaryCalories>{Math.round(nutrientValue(dayTotals, 'calories'))} kcal</S.DaySummaryCalories>
          </S.DaySummary>

          {dayEntries.length > 0 && <DayChart dayEntries={dayEntries} dvMap={dvMap} />}
        </>
      )}

      {loading && <S.EmptyText>Carregando...</S.EmptyText>}
      {mealPhotos.error && <S.EntryQtyError>{mealPhotos.error}</S.EntryQtyError>}

      {PERIODS.map(period => {
        const periodEntries = dayEntries.filter(e => e.period === period);
        const pCal = caloriesOf(periodEntries, dvMap);

        return (
          <S.PeriodSection key={period}>
            <S.PeriodHeader>
              <S.PeriodTitle>{PERIOD_LABELS[period]}</S.PeriodTitle>
              {pCal > 0 && <S.PeriodCalories>{Math.round(pCal)} kcal</S.PeriodCalories>}
            </S.PeriodHeader>

            <MealPhotos
              disabled={mealPhotos.loading}
              onAdd={file => mealPhotos.add(period, file)}
              onRemove={mealPhotos.remove}
              photos={mealPhotos.photos.filter(p => p.period === period)}
            />

            <FoodAutocomplete onSelect={(item) => add(selectedDate, period, item)} suggestions={suggestions} />

            {periodEntries.length === 0 ? (
              <S.PeriodEmpty>Nenhum item adicionado.</S.PeriodEmpty>
            ) : (
              periodEntries.map(entry => (
                <DayEntry
                  key={entry._id}
                  entry={entry}
                  expanded={expandedIds.has(entry._id)}
                  onToggle={() => setExpandedIds(prev => toggleInSet(prev, entry._id))}
                />
              ))
            )}
          </S.PeriodSection>
        );
      })}
    </>
  );
}
