import { useNavigate } from 'react-router-dom';
import * as S from '../styles';

/* ============================================================
   Minerals Article
   ============================================================ */

interface MineralSource {
  food: string;
  amount: string;
  toIDR: string;
  note?: string;
}

interface MineralEntry {
  name: string;
  idr: string;
  ul: string;
  deficiency: string;
  sources: MineralSource[];
  tip?: string;
}

const MACROMINERALS: MineralEntry[] = [
  {
    name: 'Cálcio (Ca)',
    idr: '1.000 mg (adultos); 1.200 mg (mulheres 51+)',
    ul: '2.500 mg',
    deficiency: 'Osteoporose, câimbras musculares, tetania, fraturas por baixa densidade óssea',
    sources: [
      { food: 'Queijo parmesão', amount: '1.184 mg', toIDR: '17 g (~1 col. sopa cheia)' },
      { food: 'Leite em pó desnatado', amount: '1.300 mg', toIDR: '15 g (~1½ col. sopa)' },
      { food: 'Gergelim torrado', amount: '975 mg', toIDR: '21 g (~1½ col. sopa)' },
      { food: 'Mozzarella', amount: '505 mg', toIDR: '40 g (~2 fatias)' },
      { food: 'Sardinha em conserva (com osso)', amount: '382 mg', toIDR: '52 g (~⅓ lata)' },
      { food: 'Tofu firme', amount: '~350 mg', toIDR: '57 g (~¼ porção)' },
      { food: 'Amêndoa', amount: '264 mg', toIDR: '76 g (~½ xícara)' },
      { food: 'Coalhada', amount: '115 mg', toIDR: '174 g (~¾ xícara)' },
      { food: 'Iogurte natural integral', amount: '120 mg', toIDR: '167 g (~1 pote)' },
      { food: 'Leite integral', amount: '113 mg', toIDR: '177 g (~¾ copo)' },
    ],
    tip: 'A absorção intestinal de cálcio depende de vitamina D — sem ela o intestino aproveita apenas 10–15% do cálcio ingerido. O corpo absorve no máximo ~500 mg por refeição: fracione em duas refeições para doses maiores. Espinafre e acelga contêm oxalato, que bloqueia a absorção do próprio cálcio desses vegetais.',
  },
  {
    name: 'Fósforo (P)',
    idr: '700 mg',
    ul: '4.000 mg',
    deficiency: 'Raro: fraqueza muscular, dor óssea, confusão mental. Quase exclusivo em prematuros ou uso crônico de antiácidos.',
    sources: [
      { food: 'Semente de abóbora (sem casca)', amount: '1.233 mg', toIDR: '11 g (~1 col. sopa)' },
      { food: 'Farelo de trigo', amount: '1.013 mg', toIDR: '14 g (~1½ col. sopa)' },
      { food: 'Queijo parmesão', amount: '694 mg', toIDR: '20 g (~1 col. sopa)' },
      { food: 'Semente de girassol', amount: '660 mg', toIDR: '21 g (~1½ col. sopa)' },
      { food: 'Amêndoa', amount: '481 mg', toIDR: '29 g (~¼ xícara)' },
      { food: 'Salmão grelhado', amount: '371 mg', toIDR: '38 g (~¼ filé)' },
      { food: 'Atum enlatado em água', amount: '301 mg', toIDR: '47 g (~¼ lata)' },
      { food: 'Frango cozido', amount: '220 mg', toIDR: '64 g (~½ peito pequeno)' },
      { food: 'Lentilha cozida', amount: '180 mg', toIDR: '78 g (~½ xícara)' },
      { food: 'Ovo cozido (inteiro)', amount: '172 mg', toIDR: '81 g (~1½ ovo)' },
    ],
    tip: 'Fósforo está em todo alimento proteico — deficiência é raríssima em adultos. O problema moderno é o excesso: aditivos fosfatados de ultraprocessados (refrigerantes de cola, embutidos, queijos fundidos) elevam o consumo acima do UL, prejudicando a saúde vascular e renal.',
  },
  {
    name: 'Magnésio (Mg)',
    idr: '420 mg (homens); 320 mg (mulheres)',
    ul: '350 mg via suplementos (sem UL para alimentação)',
    deficiency: 'Câimbras, arritmia, insônia, resistência à insulina, enxaqueca, ansiedade',
    sources: [
      { food: 'Farelo de trigo', amount: '611 mg', toIDR: '13 g (~1½ col. sopa)' },
      { food: 'Semente de abóbora (sem casca)', amount: '592 mg', toIDR: '14 g (~1 col. sopa)' },
      { food: 'Semente de chia', amount: '335 mg', toIDR: '24 g (~2 col. sopa)' },
      { food: 'Semente de girassol', amount: '325 mg', toIDR: '25 g (~2 col. sopa)' },
      { food: 'Castanha de caju', amount: '292 mg', toIDR: '27 g (~¼ xícara)' },
      { food: 'Amêndoa', amount: '270 mg', toIDR: '30 g (~¼ xícara)' },
      { food: 'Chocolate amargo (70%+)', amount: '228 mg', toIDR: '35 g (~3 quadradinhos)' },
      { food: 'Aveia em flocos', amount: '177 mg', toIDR: '45 g (~½ xícara)' },
      { food: 'Espinafre cozido', amount: '87 mg', toIDR: '92 g (~½ xícara)' },
      { food: 'Feijão preto cozido', amount: '70 mg', toIDR: '114 g (~¾ xícara)' },
    ],
    tip: 'O mineral deficiente mais subestimado. Solo moderno tem menor concentração do que há 50 anos, então vegetais contêm menos magnésio do que as tabelas antigas indicam. Café, álcool e estresse elevam a excreção urinária de magnésio. Cozinhar em excesso de água solubiliza e descarta o mineral.',
  },
  {
    name: 'Potássio (K)',
    idr: '3.400 mg (homens); 2.600 mg (mulheres) — Ingestão Adequada (IA)',
    ul: 'Sem UL para fontes alimentares; suplementos > 3,5 g/dose: risco de hipercalemia',
    deficiency: 'Hipocalemia: câimbras severas, arritmia, fraqueza muscular, hipertensão, constipação',
    sources: [
      { food: 'Feijão branco cozido', amount: '561 mg', toIDR: '107 g (~⅔ xícara)' },
      { food: 'Espinafre cozido', amount: '558 mg', toIDR: '108 g (~⅔ xícara)' },
      { food: 'Batata cozida (com casca)', amount: '535 mg', toIDR: '112 g (~1 batata média)' },
      { food: 'Salmão grelhado', amount: '490 mg', toIDR: '122 g (~1 filé pequeno)' },
      { food: 'Abacate', amount: '485 mg', toIDR: '124 g (~½ abacate médio)' },
      { food: 'Batata-doce cozida', amount: '475 mg', toIDR: '126 g (~1 batata média)' },
      { food: 'Couve-folha cozida', amount: '447 mg', toIDR: '134 g (~1 xícara)' },
      { food: 'Lentilha cozida', amount: '369 mg', toIDR: '163 g (~1 xícara)' },
      { food: 'Banana', amount: '358 mg', toIDR: '168 g (~2 bananas médias)' },
      { food: 'Feijão preto cozido', amount: '355 mg', toIDR: '169 g (~1 xícara)' },
    ],
    tip: 'Atingir a IA de potássio exige comer muitos vegetais e leguminosas — é impossível com frutas sozinhas. Dietas ocidentais típicas fornecem apenas 2.000–2.500 mg/dia, metade da IA. Potássio é o antídoto natural ao sódio: dieta rica em potássio atenua diretamente o efeito hipertensor do sal.',
  },
  {
    name: 'Sódio (Na)',
    idr: '1.500 mg — Ingestão Adequada (IA)',
    ul: '2.300 mg',
    deficiency: 'Rara: hiponatremia — câimbras, fraqueza muscular, confusão mental. O problema real nas dietas ocidentais é excesso, não deficiência.',
    sources: [
      { food: 'Sal de cozinha', amount: '39.337 mg', toIDR: '0,8 g (~uma pitada)', note: 'Meta real: não exceder 2.300 mg/dia (UL)' },
      { food: 'Molho shoyu', amount: '5.700 mg', toIDR: '5 g (~1 col. chá)' },
      { food: 'Bacon', amount: '1.717 mg', toIDR: '17 g (~1 fatia)' },
      { food: 'Queijo parmesão', amount: '1.602 mg', toIDR: '19 g (~1 col. sopa rasa)' },
      { food: 'Presunto cozido', amount: '1.200 mg', toIDR: '25 g (~1 fatia)' },
      { food: 'Azeitona em conserva', amount: '735 mg', toIDR: '41 g (~5-6 unidades)' },
      { food: 'Sardinha em conserva', amount: '505 mg', toIDR: '59 g (~½ lata pequena)' },
      { food: 'Pão de forma', amount: '490 mg', toIDR: '61 g (~2 fatias)' },
      { food: 'Queijo mussarela', amount: '373 mg', toIDR: '80 g (~3 fatias)' },
      { food: 'Biscoito cream cracker', amount: '~700 mg', toIDR: '43 g (~6 biscoitos)' },
    ],
    tip: 'Sódio é o único macromineral cujo risco real é excesso, não deficiência. Dietas ocidentais fornecem 3.400–4.000 mg/dia — bem acima do UL de 2.300 mg. Hiponatremia por baixo consumo de sal é raríssima e quase exclusiva em atletas de endurance com hidratação excessiva. Para reduzir: ervas, limão e especiarias substituem o sal sem perda de sabor.',
  },
];

const MICROMINERALS: MineralEntry[] = [
  {
    name: 'Ferro (Fe)',
    idr: '8 mg (homens e mulheres pós-menopausa); 18 mg (mulheres 19–50)',
    ul: '45 mg',
    deficiency: 'Anemia ferropriva: fadiga crônica, palidez, queda de cabelo, dificuldade de concentração, unhas quebradiças',
    sources: [
      { food: 'Chocolate amargo (70%+)', amount: '11,9 mg', toIDR: '30 g mulheres; 13 g homens' },
      { food: 'Semente de abóbora (sem casca)', amount: '8,8 mg', toIDR: '41 g mulheres (~3 col. sopa); 18 g homens' },
      { food: 'Fígado bovino', amount: '6,5 mg', toIDR: '55 g mulheres (~½ porção); 25 g homens', note: 'Ferro heme: absorção ~15–35%' },
      { food: 'Tofu firme', amount: '5,4 mg', toIDR: '67 g mulheres (~¼ porção); 30 g homens', note: 'Ferro não-heme; vitamina C eleva absorção' },
      { food: 'Feijão-fradinho cozido', amount: '5,2 mg', toIDR: '69 g mulheres (~½ xícara); 31 g homens', note: 'Ferro não-heme: absorção ~5–10%' },
      { food: 'Lentilha cozida', amount: '3,3 mg', toIDR: '109 g mulheres (~¾ xícara); 48 g homens', note: 'Ferro não-heme: absorção ~5–10%' },
      { food: 'Espinafre cru', amount: '2,7 mg', toIDR: '133 g mulheres (~1 xícara)', note: 'Oxalatos inibem fortemente a absorção: biodisponibilidade < 2%' },
      { food: 'Carne bovina (patinho)', amount: '2,7 mg', toIDR: '133 g mulheres (~1 bife); 59 g homens', note: 'Ferro heme: absorção ~15–35%' },
      { food: 'Grão-de-bico cozido', amount: '2,9 mg', toIDR: '124 g mulheres (~¾ xícara); 55 g homens', note: 'Ferro não-heme; deixar de molho 12h reduz fitatos' },
      { food: 'Feijão preto cozido', amount: '2,4 mg', toIDR: '150 g mulheres (~1 xícara); 67 g homens', note: 'Ferro não-heme: absorção ~5–10%' },
    ],
    tip: 'Ferro heme (carnes) é absorvido em 15–35%; ferro não-heme (plantas) em apenas 2–10%. Vitamina C triplica a absorção do ferro vegetal — coma feijão com limão ou laranja. Chá, café, laticínios e cálcio inibem a absorção quando consumidos junto à refeição. Deixe para tomar café 1h após.',
  },
  {
    name: 'Zinco (Zn)',
    idr: '11 mg (homens); 8 mg (mulheres)',
    ul: '40 mg',
    deficiency: 'Imunidade comprometida, queda de cabelo, perda de paladar e olfato, cicatrização lenta, baixa produção de testosterona',
    sources: [
      { food: 'Ostra cozida', amount: '78 mg', toIDR: '3 g (~1 ostra pequena)' },
      { food: 'Semente de abóbora (sem casca)', amount: '7,7 mg', toIDR: '29 g (~2 col. sopa)' },
      { food: 'Castanha de caju', amount: '5,6 mg', toIDR: '39 g (~¼ xícara)' },
      { food: 'Semente de gergelim', amount: '4,6 mg', toIDR: '48 g (~3 col. sopa)' },
      { food: 'Carne bovina (patinho)', amount: '4,3 mg', toIDR: '51 g (~½ bife)' },
      { food: 'Amendoim torrado', amount: '3,3 mg', toIDR: '67 g (~½ xícara)' },
      { food: 'Amêndoa', amount: '3,1 mg', toIDR: '71 g (~½ xícara)' },
      { food: 'Carne de porco (lombo)', amount: '2,9 mg', toIDR: '76 g (~½ bife)' },
      { food: 'Frango cozido', amount: '1,8 mg', toIDR: '122 g (~1 peito pequeno)' },
      { food: 'Grão-de-bico cozido', amount: '1,5 mg', toIDR: '147 g (~1 xícara)', note: 'Fitatos reduzem absorção: deixar de molho 12h ajuda' },
    ],
    tip: 'Vegetarianos e veganos têm necessidade de zinco 50% maior, pois fitatos de grãos e leguminosas bloqueiam a absorção. Deixar grãos e leguminosas de molho por 12h antes de cozinhar reduz os fitatos em até 50%. Excesso de zinco (suplementos > 50 mg/dia) bloqueia a absorção de cobre.',
  },
  {
    name: 'Selênio (Se)',
    idr: '55 mcg',
    ul: '400 mcg',
    deficiency: 'Doença de Keshan (cardiomiopatia endêmica), hipotireoidismo, imunidade baixa',
    sources: [
      { food: 'Castanha-do-Pará', amount: '~1.917 mcg', toIDR: '0,6 g (~¼ castanha)', note: 'ATENÇÃO: teor varia muito por colheita. 1 castanha grande (~5g) pode fornecer até 96 mcg' },
      { food: 'Atum enlatado', amount: '90 mcg', toIDR: '12 g (~1 col. sopa)' },
      { food: 'Sardinha em conserva', amount: '52 mcg', toIDR: '21 g (~¼ lata pequena)' },
      { food: 'Camarão cozido', amount: '39 mcg', toIDR: '28 g (~4-5 camarões médios)' },
      { food: 'Carne bovina magra', amount: '28 mcg', toIDR: '39 g (~½ bife pequeno)' },
      { food: 'Frango cozido', amount: '27 mcg', toIDR: '41 g (~½ peito pequeno)' },
      { food: 'Pão integral', amount: '27 mcg', toIDR: '41 g (~2 fatias)' },
      { food: 'Ovo cozido', amount: '15 mcg', toIDR: '73 g (~1 ovo)' },
      { food: 'Queijo cottage', amount: '13 mcg', toIDR: '85 g (~½ xícara)' },
      { food: 'Arroz integral cozido', amount: '9,8 mcg', toIDR: '112 g (~¾ xícara)' },
    ],
    tip: 'Castanha-do-Pará é a única fonte com risco real de toxicidade: 4 castanhas grandes podem atingir o UL (400 mcg). 1–2 castanhas/dia é suficiente para atingir a IDR com segurança. O selênio é cofator das selenoproteínas antioxidantes (GPx) e da conversão T4→T3 da tireoide.',
  },
  {
    name: 'Iodo (I)',
    idr: '150 mcg',
    ul: '1.100 mcg',
    deficiency: 'Hipotireoidismo, bócio, fadiga, ganho de peso. Deficiência fetal causa cretinismo (déficit neurológico irreversível).',
    sources: [
      { food: 'Alga nori seca', amount: '~3.000 mcg', toIDR: '1 g (~1 folha pequena)', note: 'Teor varia muito conforme espécie e origem' },
      { food: 'Sal iodado', amount: '~45 mcg/g', toIDR: '0,7 g (~⅛ col. chá)' },
      { food: 'Ostra cozida', amount: '~160 mcg', toIDR: '19 g (~2 ostras)' },
      { food: 'Bacalhau assado', amount: '99 mcg', toIDR: '30 g (~¼ filé pequeno)' },
      { food: 'Iogurte natural', amount: '58 mcg', toIDR: '52 g (~4 col. sopa)' },
      { food: 'Leite integral', amount: '50 mcg', toIDR: '60 g (~¼ copo)' },
      { food: 'Queijo cheddar', amount: '40 mcg', toIDR: '75 g (~3 fatias)' },
      { food: 'Atum enlatado em água', amount: '35 mcg', toIDR: '86 g (~½ lata)' },
      { food: 'Camarão', amount: '35 mcg', toIDR: '86 g (~¾ xícara)' },
      { food: 'Ovo cozido', amount: '24 mcg', toIDR: '125 g (~2½ ovos)' },
    ],
    tip: 'No Brasil, o sal de cozinha é iodado por lei desde 1953 — é a principal fonte para a maioria da população. Quem evita sal (dieta hipossódica) sem substituir por frutos do mar ou laticínios corre risco real de deficiência. Gestantes precisam de 220 mcg/dia e lactantes de 290 mcg/dia.',
  },
  {
    name: 'Cobre (Cu)',
    idr: '900 mcg (0,9 mg)',
    ul: '10 mg',
    deficiency: 'Anemia refratária ao ferro, neutropenia (queda de neutrófilos), fragilidade óssea, disfunção neurológica',
    sources: [
      { food: 'Fígado bovino', amount: '9,8 mg', toIDR: '1,8 g (~¼ col. chá rasa)', note: 'Rico também em vitamina A — consuma com moderação' },
      { food: 'Ostra cozida', amount: '4,5 mg', toIDR: '4 g (~¼ ostra)' },
      { food: 'Semente de gergelim', amount: '4,1 mg', toIDR: '4,4 g (~½ col. chá)' },
      { food: 'Castanha de caju', amount: '2,2 mg', toIDR: '8 g (~5–6 castanhas)' },
      { food: 'Chocolate amargo (70%+)', amount: '1,8 mg', toIDR: '10 g (~2 quadradinhos)' },
      { food: 'Castanha-do-Pará', amount: '1,8 mg', toIDR: '10 g (~2 castanhas)' },
      { food: 'Semente de girassol', amount: '1,8 mg', toIDR: '10 g (~1 col. sopa rasa)' },
      { food: 'Semente de abóbora (sem casca)', amount: '1,4 mg', toIDR: '13 g (~1 col. sopa)' },
      { food: 'Amendoim torrado', amount: '1,0 mg', toIDR: '18 g (~2 col. sopa)' },
      { food: 'Feijão preto cozido', amount: '0,35 mg', toIDR: '51 g (~⅓ xícara)' },
    ],
    tip: 'A anemia por deficiência de cobre é clinicamente indistinguível da anemia ferropriva: ambas causam fadiga e palidez, mas não respondem ao ferro. Suplementar zinco acima de 50 mg/dia sem cobre é a causa mais comum de deficiência de cobre iatrogênica.',
  },
  {
    name: 'Manganês (Mn)',
    idr: '2,3 mg (homens); 1,8 mg (mulheres) — Ingestão Adequada (IA)',
    ul: '11 mg',
    deficiency: 'Raro: comprometimento ósseo, glicemia instável, fragilidade de ligamentos, infertilidade',
    sources: [
      { food: 'Farelo de aveia', amount: '5,6 mg', toIDR: '8 g (~1 col. sopa)' },
      { food: 'Macadâmia', amount: '4,3 mg', toIDR: '11 g (~3-4 unidades)' },
      { food: 'Aveia em flocos', amount: '3,6 mg', toIDR: '13 g (~2 col. sopa)' },
      { food: 'Semente de chia', amount: '2,7 mg', toIDR: '17 g (~1½ col. sopa)' },
      { food: 'Semente de gergelim', amount: '2,5 mg', toIDR: '18 g (~1½ col. sopa)' },
      { food: 'Amêndoa', amount: '2,3 mg', toIDR: '20 g (~2 col. sopa)' },
      { food: 'Arroz integral cozido', amount: '1,1 mg', toIDR: '42 g (~¼ xícara)' },
      { food: 'Feijão-fradinho cozido', amount: '1,0 mg', toIDR: '46 g (~⅓ xícara)' },
      { food: 'Espinafre cozido', amount: '0,9 mg', toIDR: '51 g (~⅓ xícara)' },
      { food: 'Abacaxi', amount: '0,9 mg', toIDR: '51 g (~1 fatia)' },
    ],
    tip: 'Deficiência de manganês é raríssima em adultos — presente abundantemente em grãos integrais, nozes e vegetais. O risco vai no sentido oposto: exposição ocupacional (soldagem, mineração de manganês) causa manganismo, síndrome semelhante ao Parkinson.',
  },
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
                {s.note && <><br /><em style={{ fontSize: '0.8em', color: '#888' }}>{s.note}</em></>}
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

export function ArticleMacrominerais() {
  const navigate = useNavigate();
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Macrominerais: Fontes e Quantidades</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Macrominerais', 'IDR', 'Cálcio', 'Magnésio', 'Potássio', 'Fósforo'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>O que são macrominerais?</S.H2>
        <S.P>
          Macrominerais são minerais que o corpo humano precisa em quantidade <strong>acima de 100 mg/dia</strong>. São 7 no total: Cálcio, Fósforo, Magnésio, Potássio, Sódio, Enxofre e Cloro. A distinção com microminerais é de quantidade necessária — não de importância.
        </S.P>
        <S.Callout>
          <strong>Como ler as tabelas abaixo:</strong> a coluna "Para 20% da IDR" mostra quanto do alimento você precisa comer para obter 20% da necessidade diária — uma meta realista para uma única refeição. A IDR completa vem de várias fontes ao longo do dia.
        </S.Callout>
      </S.Section>

      <S.Divider />

      {MACROMINERALS.map(m => <MineralSection key={m.name} mineral={m} />)}

      <S.Divider />

      <S.Section>
        <S.H2>Sinergias e antagonismos</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Combinação</th>
              <th>Efeito</th>
              <th>Aplicação prática</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Vitamina D + Cálcio</td>
              <td>Sinergia: vitamina D é indispensável para absorção intestinal de cálcio</td>
              <td>Garanta exposição solar ou suplementação de D antes de focar em cálcio</td>
            </tr>
            <tr>
              <td>Cálcio + Ferro</td>
              <td>Antagonismo: cálcio inibe absorção de ferro na mesma refeição</td>
              <td>Não tome leite ou iogurte junto a refeições ricas em ferro</td>
            </tr>
            <tr>
              <td>Potássio + Sódio</td>
              <td>Antagonismo: potássio atenua o efeito hipertensor do sódio</td>
              <td>Aumentar vegetais e leguminosas é mais eficiente do que só reduzir sal</td>
            </tr>
            <tr>
              <td>Fitatos + Cálcio</td>
              <td>Antagonismo: fitatos de grãos e leguminosas quelam o cálcio</td>
              <td>Deixar feijão e grãos de molho por 12h antes de cozinhar</td>
            </tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#fff9c4">
          Para interações com Ferro, Zinco e Selênio, veja o artigo de{' '}
          <span
            style={{ color: '#c2185b', cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => navigate('/artigos/microminerais')}
          >
            Microminerais
          </span>.
        </S.Callout>
      </S.Section>
    </S.ArticleWrapper>
  );
}

export function ArticleMicrominerais() {
  const navigate = useNavigate();
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Microminerais (Oligoelementos): Fontes e Quantidades</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Microminerais', 'IDR', 'Ferro', 'Zinco', 'Selênio', 'Iodo'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>O que são microminerais?</S.H2>
        <S.P>
          Microminerais (ou oligoelementos) são minerais que o corpo humano precisa em quantidade <strong>abaixo de 100 mg/dia</strong>. São 9 principais: Ferro, Zinco, Selênio, Iodo, Cobre, Manganês, Flúor, Cromo e Molibdênio. A distinção com macrominerais é de quantidade necessária — não de importância.
        </S.P>
        <S.Callout>
          <strong>Como ler as tabelas abaixo:</strong> a coluna "Para 20% da IDR" mostra quanto do alimento você precisa comer para obter 20% da necessidade diária — uma meta realista para uma única refeição. A IDR completa vem de várias fontes ao longo do dia.
        </S.Callout>
      </S.Section>

      <S.Divider />

      {MICROMINERALS.map(m => <MineralSection key={m.name} mineral={m} />)}

      <S.Divider />

      <S.Section>
        <S.H2>Sinergias e antagonismos essenciais</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Combinação</th>
              <th>Efeito</th>
              <th>Aplicação prática</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Vitamina C + Ferro não-heme</td>
              <td>Sinergia: vitamina C triplica a absorção do ferro vegetal</td>
              <td>Tempere feijão com limão; coma frutas cítricas junto às leguminosas</td>
            </tr>
            <tr>
              <td>Vitamina D + Cálcio</td>
              <td>Sinergia: vitamina D é indispensável para absorção intestinal de cálcio</td>
              <td>Garanta exposição solar ou suplementação de D antes de focar em cálcio</td>
            </tr>
            <tr>
              <td>Cálcio + Ferro</td>
              <td>Antagonismo: cálcio inibe absorção de ferro na mesma refeição</td>
              <td>Não tome leite ou iogurte junto a refeições ricas em ferro</td>
            </tr>
            <tr>
              <td>Zinco em excesso + Cobre</td>
              <td>Antagonismo: zinco acima de 50 mg/dia bloqueia absorção de cobre</td>
              <td>Não suplementar zinco sem incluir cobre se a dose for alta</td>
            </tr>
            <tr>
              <td>Potássio + Sódio</td>
              <td>Antagonismo: potássio atenua o efeito hipertensor do sódio</td>
              <td>Aumentar vegetais e leguminosas é mais eficiente do que só reduzir sal</td>
            </tr>
            <tr>
              <td>Fitatos + Zinco/Ferro/Cálcio</td>
              <td>Antagonismo: fitatos de grãos e leguminosas quelam minerais</td>
              <td>Deixar feijão, grão-de-bico e sementes de molho por 12h antes de cozinhar</td>
            </tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#fff9c4">
          <strong>Regra de ouro:</strong> a biodisponibilidade importa tanto quanto a quantidade. 100 mg de cálcio de couve são absorvidos quase tão bem quanto de leite. Mas 3 mg de ferro de espinafre (oxalatos) equivalem nutricionalmente a menos de 0,1 mg de ferro heme de carne. Variedade alimentar resolve a maioria dessas interferências automaticamente.
        </S.Callout>
        <S.Callout $color="#e3f2fd" style={{ marginTop: 12 }}>
          Para interações com Cálcio, Magnésio e Potássio, veja o artigo de{' '}
          <span
            style={{ color: '#c2185b', cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => navigate('/artigos/macrominerais')}
          >
            Macrominerais
          </span>.
        </S.Callout>
      </S.Section>
    </S.ArticleWrapper>
  );
}
