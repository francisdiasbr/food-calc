import { DateNavigation } from './components/DateNavigation';
import { DayView } from './components/DayView';
import { WeekGrid } from './components/WeekGrid';
import { DailyTrackerProvider, useDailyTracker } from './DailyTrackerContext';
import * as S from './styles';

/** Aba Diário (Planner): navegação por data e a visão do dia ou a grade da semana. */
function DailyTrackerPage() {
  const { viewMode } = useDailyTracker();
  return (
    <S.Container>
      <DateNavigation />
      {viewMode === 'dia' ? <DayView /> : <WeekGrid />}
    </S.Container>
  );
}

function DailyTracker() {
  return (
    <DailyTrackerProvider>
      <DailyTrackerPage />
    </DailyTrackerProvider>
  );
}

export default DailyTracker;
