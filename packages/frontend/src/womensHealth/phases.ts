import { PhaseKey } from './types';

export interface Phase {
  effects: { label: string; text: string }[];
  name: string;
  summary: string;
}

/** Efeitos comuns em cada fase; variam de pessoa para pessoa. Na ordem do ciclo. */
export const PHASES: Record<PhaseKey, Phase> = {
  menstrual: {
    effects: [
      { label: 'Energia', text: 'Mais baixa, com cansaço nos primeiros dias.' },
      { label: 'Humor', text: 'Mais introspectivo; a tensão pré-menstrual costuma aliviar.' },
      { label: 'Corpo', text: 'Cólicas, dor lombar, dor de cabeça e intestino mais solto.' },
      { label: 'Alimentação', text: 'Priorize ferro (feijão, carnes, folhas escuras) com vitamina C, e beba água.' },
      { label: 'Movimento', text: 'Caminhada e alongamento ajudam na cólica; reduza a carga se precisar.' },
    ],
    name: 'Menstrual',
    summary: 'Estrogênio e progesterona estão baixos e o útero elimina o endométrio.',
  },
  follicular: {
    effects: [
      { label: 'Energia', text: 'Em alta, com mais disposição e foco.' },
      { label: 'Humor', text: 'Tende a ficar mais animado e sociável.' },
      { label: 'Corpo', text: 'Menos inchaço; a pele costuma melhorar.' },
      { label: 'Alimentação', text: 'Boa fase para proteínas, fibras e refeições variadas.' },
      { label: 'Movimento', text: 'Treinos de força e intensidade costumam render mais.' },
    ],
    name: 'Folicular',
    summary: 'O estrogênio sobe enquanto um folículo amadurece no ovário.',
  },
  ovulation: {
    effects: [
      { label: 'Energia', text: 'No pico.' },
      { label: 'Humor', text: 'Mais confiança e libido.' },
      { label: 'Corpo', text: 'Muco transparente e elástico; algumas sentem uma pontada de um lado da pelve.' },
      { label: 'Alimentação', text: 'Frutas, verduras e água; o apetite pode diminuir.' },
      { label: 'Movimento', text: 'Bom momento para treinos intensos, com aquecimento caprichado.' },
    ],
    name: 'Ovulatória',
    summary: 'O óvulo é liberado. São os dias de maior fertilidade.',
  },
  luteal: {
    effects: [
      { label: 'Energia', text: 'Cai aos poucos, sobretudo na última semana.' },
      { label: 'Humor', text: 'Irritação, ansiedade ou choro fácil (TPM).' },
      { label: 'Corpo', text: 'Inchaço, seios sensíveis, acne e sono pior.' },
      { label: 'Alimentação', text: 'Mais fome e vontade de doce; magnésio, fibras e menos sal ajudam.' },
      { label: 'Movimento', text: 'Intensidade moderada; priorize o descanso.' },
    ],
    name: 'Lútea',
    summary: 'A progesterona sobe e depois cai, se não houver gravidez.',
  },
};
