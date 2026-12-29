import { FormEvent, useState } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import { todayISO } from '../app/util/date';
import { cycleStatus, history } from './cycle';
import { PHASES } from './phases';
import periodsService from './service/PeriodsService';
import * as S from './styles';
import { Period, PhaseKey } from './types';

const formatDay = (iso: string) => iso.split('-').reverse().join('/');

/** Aba Women's Health: dia do ciclo, efeitos de cada fase e histórico dos períodos. */
export default function WomensHealth() {
  const { data: periods, error, loading, setData, setError } = useLoadData<Period[]>({
    initial: [],
    loadData: () => periodsService.loadAll(),
    loadingErrorMessage: 'Erro ao carregar o histórico.',
  });
  const [start, setStart] = useState(todayISO());
  const [end, setEnd] = useState(todayISO());
  const [saving, setSaving] = useState(false);

  const status = cycleStatus(periods, todayISO());

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const saved = await periodsService.save(start, end);
      setData(prev => [...prev.filter(p => p._id !== saved._id), saved]);
    } catch {
      setError('Erro ao salvar o período.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(period: Period) {
    if (!window.confirm(`Remover o período de ${formatDay(period.start)}?`)) return;
    try {
      await periodsService.remove(period._id);
      setData(prev => prev.filter(p => p._id !== period._id));
    } catch {
      setError('Erro ao remover o período.');
    }
  }

  return (
    <S.Container>
      {error && <S.ErrorMsg>{error}</S.ErrorMsg>}

      {status && (
        <S.Card>
          <S.Label>Hoje</S.Label>
          <S.Day>Dia {status.day} do ciclo</S.Day>
          <S.Text>Fase {PHASES[status.phase].name.toLowerCase()}. {PHASES[status.phase].summary}</S.Text>
          <S.Text>
            {status.daysToNext >= 0
              ? `Próxima menstruação prevista para ${formatDay(status.nextStart)} (em ${status.daysToNext} dias).`
              : `Atraso de ${-status.daysToNext} dias (prevista para ${formatDay(status.nextStart)}).`}
          </S.Text>
          <S.Note>
            Estimativa pela média de {status.cycleLength} dias de ciclo e {status.periodLength} de menstruação.
            Não serve como método contraceptivo.
          </S.Note>
        </S.Card>
      )}

      <S.PhaseGrid>
        {(Object.keys(PHASES) as PhaseKey[]).map(key => (
          <S.PhaseCard key={key} $current={status?.phase === key}>
            <S.Title>{PHASES[key].name}{status?.phase === key && ' · você está aqui'}</S.Title>
            {PHASES[key].effects.map(({ label, text }) => (
              <S.Text key={label}><strong>{label}:</strong> {text}</S.Text>
            ))}
          </S.PhaseCard>
        ))}
      </S.PhaseGrid>

      <S.Card>
        <S.Title>Histórico</S.Title>
        <S.Form onSubmit={handleSave}>
          <S.Field>
            Início
            <S.Input onChange={e => setStart(e.target.value)} required type="date" value={start} />
          </S.Field>
          <S.Field>
            Fim
            <S.Input min={start} onChange={e => setEnd(e.target.value)} required type="date" value={end} />
          </S.Field>
          <S.SaveButton disabled={saving} type="submit">{saving ? 'Salvando...' : 'Registrar'}</S.SaveButton>
        </S.Form>

        {!loading && periods.length === 0 && <S.Note>Nenhum período registrado.</S.Note>}

        {history(periods).map(period => (
          <S.Row key={period._id}>
            <span>{formatDay(period.start)} a {formatDay(period.end)}</span>
            <S.Note>
              {period.length} dias{period.cycle !== null && ` · ciclo de ${period.cycle}`}
            </S.Note>
            <S.RemoveButton aria-label={`Remover período de ${formatDay(period.start)}`} onClick={() => handleRemove(period)} type="button">×</S.RemoveButton>
          </S.Row>
        ))}
      </S.Card>
    </S.Container>
  );
}
