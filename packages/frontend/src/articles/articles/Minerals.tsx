import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import * as S from '../styles';
import { ArticleTags } from '../components/ArticleTags';

/* ============================================================
   Minerals Article
   ============================================================ */

interface MineralSource {
  amount: string;
  food: string;
  note?: string;
  toIDR: string;
}

interface MineralEntry {
  deficiency: string;
  idr: string;
  name: string;
  sources: MineralSource[];
  tip?: string;
  ul: string;
}

const MACROMINERALS: MineralEntry[] = [
  {
    deficiency: 'Osteoporose, câimbras musculares, tetania, fraturas por baixa densidade óssea',
    idr: '1.000 mg (adultos); 1.200 mg (mulheres 51+)',
    name: 'Cálcio (Ca)',
    sources: [
      { amount: '1.184 mg', food: 'Queijo parmesão', toIDR: '17 g (~1 col. sopa cheia)' },
      { amount: '1.300 mg', food: 'Leite em pó desnatado', toIDR: '15 g (~1½ col. sopa)' },
      { amount: '975 mg', food: 'Gergelim torrado', toIDR: '21 g (~1½ col. sopa)' },
      { amount: '505 mg', food: 'Mozzarella', toIDR: '40 g (~2 fatias)' },
      { amount: '382 mg', food: 'Sardinha em conserva (com osso)', toIDR: '52 g (~⅓ lata)' },
      { amount: '~350 mg', food: 'Tofu firme', toIDR: '57 g (~¼ porção)' },
      { amount: '264 mg', food: 'Amêndoa', toIDR: '76 g (~½ xícara)' },
      { amount: '115 mg', food: 'Coalhada', toIDR: '174 g (~¾ xícara)' },
      { amount: '120 mg', food: 'Iogurte natural integral', toIDR: '167 g (~1 pote)' },
      { amount: '113 mg', food: 'Leite integral', toIDR: '177 g (~¾ copo)' },
    ],
    tip: 'A absorção intestinal de cálcio depende de vitamina D — sem ela o intestino aproveita apenas 10–15% do cálcio ingerido. O corpo absorve no máximo ~500 mg por refeição: fracione em duas refeições para doses maiores. Espinafre e acelga contêm oxalato, que bloqueia a absorção do próprio cálcio desses vegetais.',
    ul: '2.500 mg',
  },
  {
    deficiency: 'Raro: fraqueza muscular, dor óssea, confusão mental. Quase exclusivo em prematuros ou uso crônico de antiácidos.',
    idr: '700 mg',
    name: 'Fósforo (P)',
    sources: [
      { amount: '1.233 mg', food: 'Semente de abóbora (sem casca)', toIDR: '11 g (~1 col. sopa)' },
      { amount: '1.013 mg', food: 'Farelo de trigo', toIDR: '14 g (~1½ col. sopa)' },
      { amount: '694 mg', food: 'Queijo parmesão', toIDR: '20 g (~1 col. sopa)' },
      { amount: '660 mg', food: 'Semente de girassol', toIDR: '21 g (~1½ col. sopa)' },
      { amount: '481 mg', food: 'Amêndoa', toIDR: '29 g (~¼ xícara)' },
      { amount: '371 mg', food: 'Salmão grelhado', toIDR: '38 g (~¼ filé)' },
      { amount: '301 mg', food: 'Atum enlatado em água', toIDR: '47 g (~¼ lata)' },
      { amount: '220 mg', food: 'Frango cozido', toIDR: '64 g (~½ peito pequeno)' },
      { amount: '180 mg', food: 'Lentilha cozida', toIDR: '78 g (~½ xícara)' },
      { amount: '172 mg', food: 'Ovo cozido (inteiro)', toIDR: '81 g (~1½ ovo)' },
    ],
    tip: 'Fósforo está em todo alimento proteico — deficiência é raríssima em adultos. O problema moderno é o excesso: aditivos fosfatados de ultraprocessados (refrigerantes de cola, embutidos, queijos fundidos) elevam o consumo acima do UL, prejudicando a saúde vascular e renal.',
    ul: '4.000 mg',
  },
  {
    deficiency: 'Câimbras, arritmia, insônia, resistência à insulina, enxaqueca, ansiedade',
    idr: '420 mg (homens); 320 mg (mulheres)',
    name: 'Magnésio (Mg)',
    sources: [
      { amount: '611 mg', food: 'Farelo de trigo', toIDR: '13 g (~1½ col. sopa)' },
      { amount: '592 mg', food: 'Semente de abóbora (sem casca)', toIDR: '14 g (~1 col. sopa)' },
      { amount: '335 mg', food: 'Semente de chia', toIDR: '24 g (~2 col. sopa)' },
      { amount: '325 mg', food: 'Semente de girassol', toIDR: '25 g (~2 col. sopa)' },
      { amount: '292 mg', food: 'Castanha de caju', toIDR: '27 g (~¼ xícara)' },
      { amount: '270 mg', food: 'Amêndoa', toIDR: '30 g (~¼ xícara)' },
      { amount: '228 mg', food: 'Chocolate amargo (70%+)', toIDR: '35 g (~3 quadradinhos)' },
      { amount: '177 mg', food: 'Aveia em flocos', toIDR: '45 g (~½ xícara)' },
      { amount: '87 mg', food: 'Espinafre cozido', toIDR: '92 g (~½ xícara)' },
      { amount: '70 mg', food: 'Feijão preto cozido', toIDR: '114 g (~¾ xícara)' },
    ],
    tip: 'O mineral deficiente mais subestimado. Solo moderno tem menor concentração do que há 50 anos, então vegetais contêm menos magnésio do que as tabelas antigas indicam. Café, álcool e estresse elevam a excreção urinária de magnésio. Cozinhar em excesso de água solubiliza e descarta o mineral.',
    ul: '350 mg via suplementos (sem UL para alimentação)',
  },
  {
    deficiency: 'Hipocalemia: câimbras severas, arritmia, fraqueza muscular, hipertensão, constipação',
    idr: '3.400 mg (homens); 2.600 mg (mulheres) — Ingestão Adequada (IA)',
    name: 'Potássio (K)',
    sources: [
      { amount: '561 mg', food: 'Feijão branco cozido', toIDR: '107 g (~⅔ xícara)' },
      { amount: '558 mg', food: 'Espinafre cozido', toIDR: '108 g (~⅔ xícara)' },
      { amount: '535 mg', food: 'Batata cozida (com casca)', toIDR: '112 g (~1 batata média)' },
      { amount: '490 mg', food: 'Salmão grelhado', toIDR: '122 g (~1 filé pequeno)' },
      { amount: '485 mg', food: 'Abacate', toIDR: '124 g (~½ abacate médio)' },
      { amount: '475 mg', food: 'Batata-doce cozida', toIDR: '126 g (~1 batata média)' },
      { amount: '447 mg', food: 'Couve-folha cozida', toIDR: '134 g (~1 xícara)' },
      { amount: '369 mg', food: 'Lentilha cozida', toIDR: '163 g (~1 xícara)' },
      { amount: '358 mg', food: 'Banana', toIDR: '168 g (~2 bananas médias)' },
      { amount: '355 mg', food: 'Feijão preto cozido', toIDR: '169 g (~1 xícara)' },
    ],
    tip: 'Atingir a IA de potássio exige comer muitos vegetais e leguminosas — é impossível com frutas sozinhas. Dietas ocidentais típicas fornecem apenas 2.000–2.500 mg/dia, metade da IA. Potássio é o antídoto natural ao sódio: dieta rica em potássio atenua diretamente o efeito hipertensor do sal.',
    ul: 'Sem UL para fontes alimentares; suplementos > 3,5 g/dose: risco de hipercalemia',
  },
  {
    deficiency: 'Rara: hiponatremia — câimbras, fraqueza muscular, confusão mental. O problema real nas dietas ocidentais é excesso, não deficiência.',
    idr: '1.500 mg — Ingestão Adequada (IA)',
    name: 'Sódio (Na)',
    sources: [
      { amount: '39.337 mg', food: 'Sal de cozinha', note: 'Meta real: não exceder 2.300 mg/dia (UL)', toIDR: '0,8 g (~uma pitada)' },
      { amount: '5.700 mg', food: 'Molho shoyu', toIDR: '5 g (~1 col. chá)' },
      { amount: '1.717 mg', food: 'Bacon', toIDR: '17 g (~1 fatia)' },
      { amount: '1.602 mg', food: 'Queijo parmesão', toIDR: '19 g (~1 col. sopa rasa)' },
      { amount: '1.200 mg', food: 'Presunto cozido', toIDR: '25 g (~1 fatia)' },
      { amount: '735 mg', food: 'Azeitona em conserva', toIDR: '41 g (~5-6 unidades)' },
      { amount: '505 mg', food: 'Sardinha em conserva', toIDR: '59 g (~½ lata pequena)' },
      { amount: '490 mg', food: 'Pão de forma', toIDR: '61 g (~2 fatias)' },
      { amount: '373 mg', food: 'Queijo mussarela', toIDR: '80 g (~3 fatias)' },
      { amount: '~700 mg', food: 'Biscoito cream cracker', toIDR: '43 g (~6 biscoitos)' },
    ],
    tip: 'Sódio é o único macromineral cujo risco real é excesso, não deficiência. Dietas ocidentais fornecem 3.400–4.000 mg/dia — bem acima do UL de 2.300 mg. Hiponatremia por baixo consumo de sal é raríssima e quase exclusiva em atletas de endurance com hidratação excessiva. Para reduzir: ervas, limão e especiarias substituem o sal sem perda de sabor.',
    ul: '2.300 mg',
  },
];

const MICROMINERALS: MineralEntry[] = [
  {
    deficiency: 'Anemia ferropriva: fadiga crônica, palidez, queda de cabelo, dificuldade de concentração, unhas quebradiças',
    idr: '8 mg (homens e mulheres pós-menopausa); 18 mg (mulheres 19–50)',
    name: 'Ferro (Fe)',
    sources: [
      { amount: '11,9 mg', food: 'Chocolate amargo (70%+)', toIDR: '30 g mulheres; 13 g homens' },
      { amount: '8,8 mg', food: 'Semente de abóbora (sem casca)', toIDR: '41 g mulheres (~3 col. sopa); 18 g homens' },
      { amount: '6,5 mg', food: 'Fígado bovino', note: 'Ferro heme: absorção ~15–35%', toIDR: '55 g mulheres (~½ porção); 25 g homens' },
      { amount: '5,4 mg', food: 'Tofu firme', note: 'Ferro não-heme; vitamina C eleva absorção', toIDR: '67 g mulheres (~¼ porção); 30 g homens' },
      { amount: '5,2 mg', food: 'Feijão-fradinho cozido', note: 'Ferro não-heme: absorção ~5–10%', toIDR: '69 g mulheres (~½ xícara); 31 g homens' },
      { amount: '3,3 mg', food: 'Lentilha cozida', note: 'Ferro não-heme: absorção ~5–10%', toIDR: '109 g mulheres (~¾ xícara); 48 g homens' },
      { amount: '2,7 mg', food: 'Espinafre cru', note: 'Oxalatos inibem fortemente a absorção: biodisponibilidade < 2%', toIDR: '133 g mulheres (~1 xícara)' },
      { amount: '2,7 mg', food: 'Carne bovina (patinho)', note: 'Ferro heme: absorção ~15–35%', toIDR: '133 g mulheres (~1 bife); 59 g homens' },
      { amount: '2,9 mg', food: 'Grão-de-bico cozido', note: 'Ferro não-heme; deixar de molho 12h reduz fitatos', toIDR: '124 g mulheres (~¾ xícara); 55 g homens' },
      { amount: '2,4 mg', food: 'Feijão preto cozido', note: 'Ferro não-heme: absorção ~5–10%', toIDR: '150 g mulheres (~1 xícara); 67 g homens' },
    ],
    tip: 'Ferro heme (carnes) é absorvido em 15–35%; ferro não-heme (plantas) em apenas 2–10%. Vitamina C triplica a absorção do ferro vegetal — coma feijão com limão ou laranja. Chá, café, laticínios e cálcio inibem a absorção quando consumidos junto à refeição. Deixe para tomar café 1h após.',
    ul: '45 mg',
  },
  {
    deficiency: 'Imunidade comprometida, queda de cabelo, perda de paladar e olfato, cicatrização lenta, baixa produção de testosterona',
    idr: '11 mg (homens); 8 mg (mulheres)',
    name: 'Zinco (Zn)',
    sources: [
      { amount: '78 mg', food: 'Ostra cozida', toIDR: '3 g (~1 ostra pequena)' },
      { amount: '7,7 mg', food: 'Semente de abóbora (sem casca)', toIDR: '29 g (~2 col. sopa)' },
      { amount: '5,6 mg', food: 'Castanha de caju', toIDR: '39 g (~¼ xícara)' },
      { amount: '4,6 mg', food: 'Semente de gergelim', toIDR: '48 g (~3 col. sopa)' },
      { amount: '4,3 mg', food: 'Carne bovina (patinho)', toIDR: '51 g (~½ bife)' },
      { amount: '3,3 mg', food: 'Amendoim torrado', toIDR: '67 g (~½ xícara)' },
      { amount: '3,1 mg', food: 'Amêndoa', toIDR: '71 g (~½ xícara)' },
      { amount: '2,9 mg', food: 'Carne de porco (lombo)', toIDR: '76 g (~½ bife)' },
      { amount: '1,8 mg', food: 'Frango cozido', toIDR: '122 g (~1 peito pequeno)' },
      { amount: '1,5 mg', food: 'Grão-de-bico cozido', note: 'Fitatos reduzem absorção: deixar de molho 12h ajuda', toIDR: '147 g (~1 xícara)' },
    ],
    tip: 'Vegetarianos e veganos têm necessidade de zinco 50% maior, pois fitatos de grãos e leguminosas bloqueiam a absorção. Deixar grãos e leguminosas de molho por 12h antes de cozinhar reduz os fitatos em até 50%. Excesso de zinco (suplementos > 50 mg/dia) bloqueia a absorção de cobre.',
    ul: '40 mg',
  },
  {
    deficiency: 'Doença de Keshan (cardiomiopatia endêmica), hipotireoidismo, imunidade baixa',
    idr: '55 mcg',
    name: 'Selênio (Se)',
    sources: [
      { amount: '~1.917 mcg', food: 'Castanha-do-Pará', note: 'ATENÇÃO: teor varia muito por colheita. 1 castanha grande (~5g) pode fornecer até 96 mcg', toIDR: '0,6 g (~¼ castanha)' },
      { amount: '90 mcg', food: 'Atum enlatado', toIDR: '12 g (~1 col. sopa)' },
      { amount: '52 mcg', food: 'Sardinha em conserva', toIDR: '21 g (~¼ lata pequena)' },
      { amount: '39 mcg', food: 'Camarão cozido', toIDR: '28 g (~4-5 camarões médios)' },
      { amount: '28 mcg', food: 'Carne bovina magra', toIDR: '39 g (~½ bife pequeno)' },
      { amount: '27 mcg', food: 'Frango cozido', toIDR: '41 g (~½ peito pequeno)' },
      { amount: '27 mcg', food: 'Pão integral', toIDR: '41 g (~2 fatias)' },
      { amount: '15 mcg', food: 'Ovo cozido', toIDR: '73 g (~1 ovo)' },
      { amount: '13 mcg', food: 'Queijo cottage', toIDR: '85 g (~½ xícara)' },
      { amount: '9,8 mcg', food: 'Arroz integral cozido', toIDR: '112 g (~¾ xícara)' },
    ],
    tip: 'Castanha-do-Pará é a única fonte com risco real de toxicidade: 4 castanhas grandes podem atingir o UL (400 mcg). 1–2 castanhas/dia é suficiente para atingir a IDR com segurança. O selênio é cofator das selenoproteínas antioxidantes (GPx) e da conversão T4→T3 da tireoide.',
    ul: '400 mcg',
  },
  {
    deficiency: 'Hipotireoidismo, bócio, fadiga, ganho de peso. Deficiência fetal causa cretinismo (déficit neurológico irreversível).',
    idr: '150 mcg',
    name: 'Iodo (I)',
    sources: [
      { amount: '~3.000 mcg', food: 'Alga nori seca', note: 'Teor varia muito conforme espécie e origem', toIDR: '1 g (~1 folha pequena)' },
      { amount: '~45 mcg/g', food: 'Sal iodado', toIDR: '0,7 g (~⅛ col. chá)' },
      { amount: '~160 mcg', food: 'Ostra cozida', toIDR: '19 g (~2 ostras)' },
      { amount: '99 mcg', food: 'Bacalhau assado', toIDR: '30 g (~¼ filé pequeno)' },
      { amount: '58 mcg', food: 'Iogurte natural', toIDR: '52 g (~4 col. sopa)' },
      { amount: '50 mcg', food: 'Leite integral', toIDR: '60 g (~¼ copo)' },
      { amount: '40 mcg', food: 'Queijo cheddar', toIDR: '75 g (~3 fatias)' },
      { amount: '35 mcg', food: 'Atum enlatado em água', toIDR: '86 g (~½ lata)' },
      { amount: '35 mcg', food: 'Camarão', toIDR: '86 g (~¾ xícara)' },
      { amount: '24 mcg', food: 'Ovo cozido', toIDR: '125 g (~2½ ovos)' },
    ],
    tip: 'No Brasil, o sal de cozinha é iodado por lei desde 1953 — é a principal fonte para a maioria da população. Quem evita sal (dieta hipossódica) sem substituir por frutos do mar ou laticínios corre risco real de deficiência. Gestantes precisam de 220 mcg/dia e lactantes de 290 mcg/dia.',
    ul: '1.100 mcg',
  },
  {
    deficiency: 'Anemia refratária ao ferro, neutropenia (queda de neutrófilos), fragilidade óssea, disfunção neurológica',
    idr: '900 mcg (0,9 mg)',
    name: 'Cobre (Cu)',
    sources: [
      { amount: '9,8 mg', food: 'Fígado bovino', note: 'Rico também em vitamina A — consuma com moderação', toIDR: '1,8 g (~¼ col. chá rasa)' },
      { amount: '4,5 mg', food: 'Ostra cozida', toIDR: '4 g (~¼ ostra)' },
      { amount: '4,1 mg', food: 'Semente de gergelim', toIDR: '4,4 g (~½ col. chá)' },
      { amount: '2,2 mg', food: 'Castanha de caju', toIDR: '8 g (~5–6 castanhas)' },
      { amount: '1,8 mg', food: 'Chocolate amargo (70%+)', toIDR: '10 g (~2 quadradinhos)' },
      { amount: '1,8 mg', food: 'Castanha-do-Pará', toIDR: '10 g (~2 castanhas)' },
      { amount: '1,8 mg', food: 'Semente de girassol', toIDR: '10 g (~1 col. sopa rasa)' },
      { amount: '1,4 mg', food: 'Semente de abóbora (sem casca)', toIDR: '13 g (~1 col. sopa)' },
      { amount: '1,0 mg', food: 'Amendoim torrado', toIDR: '18 g (~2 col. sopa)' },
      { amount: '0,35 mg', food: 'Feijão preto cozido', toIDR: '51 g (~⅓ xícara)' },
    ],
    tip: 'A anemia por deficiência de cobre é clinicamente indistinguível da anemia ferropriva: ambas causam fadiga e palidez, mas não respondem ao ferro. Suplementar zinco acima de 50 mg/dia sem cobre é a causa mais comum de deficiência de cobre iatrogênica.',
    ul: '10 mg',
  },
  {
    deficiency: 'Raro: comprometimento ósseo, glicemia instável, fragilidade de ligamentos, infertilidade',
    idr: '2,3 mg (homens); 1,8 mg (mulheres) — Ingestão Adequada (IA)',
    name: 'Manganês (Mn)',
    sources: [
      { amount: '5,6 mg', food: 'Farelo de aveia', toIDR: '8 g (~1 col. sopa)' },
      { amount: '4,3 mg', food: 'Macadâmia', toIDR: '11 g (~3-4 unidades)' },
      { amount: '3,6 mg', food: 'Aveia em flocos', toIDR: '13 g (~2 col. sopa)' },
      { amount: '2,7 mg', food: 'Semente de chia', toIDR: '17 g (~1½ col. sopa)' },
      { amount: '2,5 mg', food: 'Semente de gergelim', toIDR: '18 g (~1½ col. sopa)' },
      { amount: '2,3 mg', food: 'Amêndoa', toIDR: '20 g (~2 col. sopa)' },
      { amount: '1,1 mg', food: 'Arroz integral cozido', toIDR: '42 g (~¼ xícara)' },
      { amount: '1,0 mg', food: 'Feijão-fradinho cozido', toIDR: '46 g (~⅓ xícara)' },
      { amount: '0,9 mg', food: 'Espinafre cozido', toIDR: '51 g (~⅓ xícara)' },
      { amount: '0,9 mg', food: 'Abacaxi', toIDR: '51 g (~1 fatia)' },
    ],
    tip: 'Deficiência de manganês é raríssima em adultos — presente abundantemente em grãos integrais, nozes e vegetais. O risco vai no sentido oposto: exposição ocupacional (soldagem, mineração de manganês) causa manganismo, síndrome semelhante ao Parkinson.',
    ul: '11 mg',
  },
];

interface Synergy {
  combination: string;
  effect: string;
  practice: string;
}

// Linhas presentes nos dois artigos
const VITAMIN_D_CALCIUM: Synergy = { combination: 'Vitamina D + Cálcio', effect: 'Sinergia: vitamina D é indispensável para absorção intestinal de cálcio', practice: 'Garanta exposição solar ou suplementação de D antes de focar em cálcio' };
const CALCIUM_IRON: Synergy = { combination: 'Cálcio + Ferro', effect: 'Antagonismo: cálcio inibe absorção de ferro na mesma refeição', practice: 'Não tome leite ou iogurte junto a refeições ricas em ferro' };
const POTASSIUM_SODIUM: Synergy = { combination: 'Potássio + Sódio', effect: 'Antagonismo: potássio atenua o efeito hipertensor do sódio', practice: 'Aumentar vegetais e leguminosas é mais eficiente do que só reduzir sal' };

const MACRO_SYNERGIES: Synergy[] = [
  VITAMIN_D_CALCIUM,
  CALCIUM_IRON,
  POTASSIUM_SODIUM,
  { combination: 'Fitatos + Cálcio', effect: 'Antagonismo: fitatos de grãos e leguminosas quelam o cálcio', practice: 'Deixar feijão e grãos de molho por 12h antes de cozinhar' },
];

const MICRO_SYNERGIES: Synergy[] = [
  { combination: 'Vitamina C + Ferro não-heme', effect: 'Sinergia: vitamina C triplica a absorção do ferro vegetal', practice: 'Tempere feijão com limão; coma frutas cítricas junto às leguminosas' },
  VITAMIN_D_CALCIUM,
  CALCIUM_IRON,
  { combination: 'Zinco em excesso + Cobre', effect: 'Antagonismo: zinco acima de 50 mg/dia bloqueia absorção de cobre', practice: 'Não suplementar zinco sem incluir cobre se a dose for alta' },
  POTASSIUM_SODIUM,
  { combination: 'Fitatos + Zinco/Ferro/Cálcio', effect: 'Antagonismo: fitatos de grãos e leguminosas quelam minerais', practice: 'Deixar feijão, grão-de-bico e sementes de molho por 12h antes de cozinhar' },
];

function MineralSection({ mineral }: { mineral: MineralEntry }) {
  return (
    <S.Section>
      <S.H2>{mineral.name}</S.H2>
      <S.Table>
        <tbody>
          <tr><td><strong>IDR</strong></td><td>{mineral.idr}</td></tr>
          <tr><td><strong>Limite superior (UL)</strong></td><td>{mineral.ul}</td></tr>
          <tr><td><strong>Deficiência causa</strong></td><td>{mineral.deficiency}</td></tr>
        </tbody>
      </S.Table>
      <S.Table>
        <thead>
          <tr>
            <th>Alimento</th>
            <th>Por 100 g</th>
            <th>Para 20% da IDR</th>
          </tr>
        </thead>
        <tbody>
          {mineral.sources.map(s => (
            <tr key={s.food}>
              <td>
                {s.food}
                {s.note && <><br /><em style={{ color: '#888', fontSize: '0.8em' }}>{s.note}</em></>}
              </td>
              <td><strong>{s.amount}</strong></td>
              <td>{s.toIDR}</td>
            </tr>
          ))}
        </tbody>
      </S.Table>
      {mineral.tip && <S.Callout $color="#e8f5e9">{mineral.tip}</S.Callout>}
    </S.Section>
  );
}

function SynergyTable({ rows }: { rows: Synergy[] }) {
  return (
    <S.Table>
      <thead>
        <tr>
          <th>Combinação</th>
          <th>Efeito</th>
          <th>Aplicação prática</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.combination}>
            <td>{r.combination}</td>
            <td>{r.effect}</td>
            <td>{r.practice}</td>
          </tr>
        ))}
      </tbody>
    </S.Table>
  );
}

function HowToReadCallout() {
  return (
    <S.Callout>
      <strong>Como ler as tabelas abaixo:</strong> a coluna "Para 20% da IDR" mostra quanto do alimento você precisa comer para obter 20% da necessidade diária — uma meta realista para uma única refeição. A IDR completa vem de várias fontes ao longo do dia.
    </S.Callout>
  );
}

/** Link para outro artigo, no estilo de texto sublinhado */
function ArticleLink({ children, to }: { children: ReactNode; to: string }) {
  const navigate = useNavigate();
  return (
    <span
      onClick={() => navigate(to)}
      style={{ color: '#c2185b', cursor: 'pointer', textDecoration: 'underline' }}
    >
      {children}
    </span>
  );
}

export function ArticleMacrominerais() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Macrominerais: Fontes e Quantidades</S.ArticleTitle>
      <ArticleTags tags={['Macrominerais', 'IDR', 'Cálcio', 'Magnésio', 'Potássio', 'Fósforo']} />

      <S.Section>
        <S.H2>O que são macrominerais?</S.H2>
        <S.P>
          Macrominerais são minerais que o corpo humano precisa em quantidade <strong>acima de 100 mg/dia</strong>. São 7 no total: Cálcio, Fósforo, Magnésio, Potássio, Sódio, Enxofre e Cloro. A distinção com microminerais é de quantidade necessária — não de importância.
        </S.P>
        <HowToReadCallout />
      </S.Section>

      <S.Divider />

      {MACROMINERALS.map(m => <MineralSection key={m.name} mineral={m} />)}

      <S.Divider />

      <S.Section>
        <S.H2>Sinergias e antagonismos</S.H2>
        <SynergyTable rows={MACRO_SYNERGIES} />
        <S.Callout $color="#fff9c4">
          Para interações com Ferro, Zinco e Selênio, veja o artigo de{' '}
          <ArticleLink to="/artigos/microminerais">Microminerais</ArticleLink>.
        </S.Callout>
      </S.Section>
    </S.ArticleWrapper>
  );
}

export function ArticleMicrominerais() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Microminerais (Oligoelementos): Fontes e Quantidades</S.ArticleTitle>
      <ArticleTags tags={['Microminerais', 'IDR', 'Ferro', 'Zinco', 'Selênio', 'Iodo']} />

      <S.Section>
        <S.H2>O que são microminerais?</S.H2>
        <S.P>
          Microminerais (ou oligoelementos) são minerais que o corpo humano precisa em quantidade <strong>abaixo de 100 mg/dia</strong>. São 9 principais: Ferro, Zinco, Selênio, Iodo, Cobre, Manganês, Flúor, Cromo e Molibdênio. A distinção com macrominerais é de quantidade necessária — não de importância.
        </S.P>
        <HowToReadCallout />
      </S.Section>

      <S.Divider />

      {MICROMINERALS.map(m => <MineralSection key={m.name} mineral={m} />)}

      <S.Divider />

      <S.Section>
        <S.H2>Sinergias e antagonismos essenciais</S.H2>
        <SynergyTable rows={MICRO_SYNERGIES} />
        <S.Callout $color="#fff9c4">
          <strong>Regra de ouro:</strong> a biodisponibilidade importa tanto quanto a quantidade. 100 mg de cálcio de couve são absorvidos quase tão bem quanto de leite. Mas 3 mg de ferro de espinafre (oxalatos) equivalem nutricionalmente a menos de 0,1 mg de ferro heme de carne. Variedade alimentar resolve a maioria dessas interferências automaticamente.
        </S.Callout>
        <S.Callout $color="#e3f2fd" style={{ marginTop: 12 }}>
          Para interações com Cálcio, Magnésio e Potássio, veja o artigo de{' '}
          <ArticleLink to="/artigos/macrominerais">Macrominerais</ArticleLink>.
        </S.Callout>
      </S.Section>
    </S.ArticleWrapper>
  );
}
