import { describe, expect, it } from 'vitest';
import { cycleStatus, phaseOf } from '../cycle';

const period = (start: string, end: string) => ({ _id: start, end, start });
const periods = [period('2026-10-29', '2026-11-02'), period('2026-11-25', '2026-11-28'), period('2026-12-22', '2026-12-26')];

describe('cycleStatus', () => {
  it('conta o dia do ciclo e prevê o próximo início', () => {
    expect(cycleStatus(periods, '2026-12-29')).toMatchObject({ cycleLength: 27, day: 8, nextStart: '2027-01-18', phase: 'follicular' });
  });

  it('ignora intervalos de mês sem registro e períodos futuros', () => {
    const gap = [period('2026-01-01', '2026-01-05'), period('2026-03-01', '2026-03-05'), period('2027-01-18', '2027-01-22')];
    expect(cycleStatus(gap, '2026-03-02')).toMatchObject({ cycleLength: 28, day: 2, phase: 'menstrual' });
  });

  it('sem períodos não há situação', () => {
    expect(cycleStatus([], '2026-12-29')).toBeNull();
  });
});

describe('phaseOf', () => {
  it('separa as fases de um ciclo de 28 dias', () => {
    expect([4, 5, 13, 15, 16].map(day => phaseOf(day, 28, 4))).toEqual(['menstrual', 'follicular', 'ovulation', 'ovulation', 'luteal']);
  });
});
