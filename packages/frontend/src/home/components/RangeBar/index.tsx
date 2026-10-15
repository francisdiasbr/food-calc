import { todayISO } from '../../../app/util/date';
import { RANGE_PRESETS } from '../../constants';
import * as S from './styles';

interface Props {
  /** Preset que bate exatamente com o intervalo (últimos N dias até hoje), se houver. */
  activePreset?: number;
  from: string;
  onFromChange: (date: string) => void;
  onPreset: (days: number) => void;
  onToChange: (date: string) => void;
  to: string;
}

/** Atalhos de período (3, 7, 30, 90 dias) e o intervalo de datas livre. */
export function RangeBar({ activePreset, from, onFromChange, onPreset, onToChange, to }: Props) {
  return (
    <S.RangeBar>
      {RANGE_PRESETS.map(preset => (
        <S.PresetButton
          key={preset.days}
          $active={activePreset === preset.days}
          onClick={() => onPreset(preset.days)}
        >
          {preset.label}
        </S.PresetButton>
      ))}
      <S.DateInput max={to} onChange={(e) => onFromChange(e.target.value)} type="date" value={from} />
      <S.RangeSeparator>até</S.RangeSeparator>
      <S.DateInput max={todayISO()} min={from} onChange={(e) => onToChange(e.target.value)} type="date" value={to} />
    </S.RangeBar>
  );
}
