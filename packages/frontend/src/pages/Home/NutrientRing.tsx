import * as S from './styles';
import { getAdequacyColor, getAdequacyTrack } from '../../utils/adequacy';

interface NutrientRingProps {
  avgValue: number;
  label: string;
  percent: number;
  title: string;
  unit: string;
}

const SIZE = 72;
const STROKE = 7;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function NutrientRing({ avgValue, label, percent, title, unit }: NutrientRingProps) {
  const filled = Math.min(percent, 100) / 100;
  const color = getAdequacyColor(percent);

  return (
    <S.RingCard title={`${title} — ${percent}% do VD (${avgValue} ${unit}/dia)`}>
      <S.RingWrapper>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={getAdequacyTrack(percent)}
            strokeWidth={STROKE}
          />
          {filled > 0 && (
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={color}
              strokeWidth={STROKE}
              strokeDasharray={`${CIRCUMFERENCE * filled} ${CIRCUMFERENCE}`}
              strokeLinecap="round"
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
            />
          )}
        </svg>
        <S.RingValue>{percent}%</S.RingValue>
      </S.RingWrapper>
      <S.RingLabel>{label}</S.RingLabel>
      <S.RingAmount>{avgValue} {unit}/dia</S.RingAmount>
    </S.RingCard>
  );
}

export default NutrientRing;
