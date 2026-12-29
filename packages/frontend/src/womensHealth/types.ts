// Espelho de models/Period.ts do backend
export interface Period {
  _id: string;
  end: string;
  start: string;
}

export type PhaseKey = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';
