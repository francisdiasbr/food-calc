import { shiftDays, todayISO } from '../../../app/util/date';
import { useDailyTracker } from '../../DailyTrackerContext';
import * as S from './styles';
import { formatDateLabel, shortDate } from '../../week';

/** Alternância Semana/Dia, setas de navegação e, na visão do dia, a faixa com os dias da semana. */
export function DateNavigation() {
  const { selectedDate, setSelectedDate, setViewMode, today, viewMode, weekDays, weekEnd, weekStart } = useDailyTracker();

  // Na visão semanal as setas andam de semana em semana
  const step = viewMode === 'dia' ? 1 : 7;
  const atLatest = viewMode === 'dia' ? selectedDate === today : weekEnd >= today;
  const navLabel = viewMode === 'dia'
    ? formatDateLabel(selectedDate)
    : `${shortDate(weekStart)} – ${shortDate(weekEnd)}`;

  return (
    <>
      <S.ViewToggle>
        <S.ViewToggleOption $active={viewMode === 'semana'} onClick={() => setViewMode('semana')}>
          Semana
        </S.ViewToggleOption>
        <S.ViewToggleOption $active={viewMode === 'dia'} onClick={() => setViewMode('dia')}>
          Dia
        </S.ViewToggleOption>
      </S.ViewToggle>

      <S.DateNav>
        <S.DateNavButton onClick={() => setSelectedDate(shiftDays(selectedDate, -step))} title={viewMode === 'dia' ? 'Dia anterior' : 'Semana anterior'}>
          &#8249;
        </S.DateNavButton>
        <S.DateNavCenter>
          <S.DateNavLabel>{navLabel}</S.DateNavLabel>
          {!atLatest && (
            <S.DateNavToday onClick={() => setSelectedDate(todayISO())}>
              Ir para hoje
            </S.DateNavToday>
          )}
        </S.DateNavCenter>
        <S.DateNavButton
          disabled={atLatest}
          onClick={() => { if (!atLatest) setSelectedDate(shiftDays(selectedDate, step)); }}
          title={viewMode === 'dia' ? 'Próximo dia' : 'Próxima semana'}
        >
          &#8250;
        </S.DateNavButton>
      </S.DateNav>

      {viewMode === 'dia' && (
        <S.WeekStrip>
          {weekDays.map(({ dateStr, name, num }) => (
            <S.WeekDayBtn
              key={dateStr}
              $active={dateStr === selectedDate}
              onClick={() => setSelectedDate(dateStr)}
              title={dateStr}
              $today={dateStr === today}
            >
              <S.WeekDayName>{name}</S.WeekDayName>
              <S.WeekDayNum>{num}</S.WeekDayNum>
            </S.WeekDayBtn>
          ))}
        </S.WeekStrip>
      )}
    </>
  );
}
