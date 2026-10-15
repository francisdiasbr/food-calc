import * as S from '../styles';
import { ArticleTags } from '../components/ArticleTags';

interface VitaminInfo {
  /** Só hidrossolúveis: aproveitamento conforme a dose */
  absorption?: string;
  excess: string;
  idr: string;
  name: string;
  /** Só lipossolúveis: observação em destaque */
  note?: string;
  sources: string;
  ul: string;
}

const FAT_VITAMINS: VitaminInfo[] = [
  {
    excess: 'Acumula no fígado → toxicidade hepática, dor de cabeça, descamação de pele',
    idr: '700–900 mcg',
    name: 'A (Retinol)',
    note: 'UL vale só para suplementos. Beta-caroteno de alimentos não tem UL.',
    sources: 'Fígado bovino, batata-doce, cenoura, espinafre, manga',
    ul: '3.000 mcg',
  },
  {
    excess: 'Hipercalcemia: fraqueza, náusea, cálculo renal, arritmia',
    idr: '600–800 UI (15–20 mcg)',
    name: 'D (Calciferol)',
    note: 'A produção cutânea via sol não causa toxicidade — o risco é dos suplementos.',
    sources: 'Salmão, atum, sardinha, gema de ovo, leite e cereais fortif.',
    ul: '4.000 UI (100 mcg)',
  },
  {
    excess: 'Inibe coagulação, eleva risco de sangramento em altas doses',
    idr: '15 mg',
    name: 'E (Tocoferol)',
    note: 'Toxicidade rara por alimentação; risco vem de suplementos acima do UL.',
    sources: 'Semente de girassol, amêndoa, avelã, abacate, espinafre',
    ul: '1.000 mg',
  },
  {
    excess: 'Excesso alimentar sem toxicidade conhecida; interfere com anticoagulantes',
    idr: '90–120 mcg',
    name: 'K (Filoquinona)',
    note: 'Pacientes com warfarina devem manter ingestão constante de vitamina K.',
    sources: 'Couve, espinafre, brócolis, natto, soja',
    ul: 'Sem UL estabelecido',
  },
];

const WATER_VITAMINS: VitaminInfo[] = [
  {
    absorption: 'Quase 100% até ~200 mg; cai para ~50% em 1.250 mg',
    excess: 'Acima do UL: cálculo renal, diarreia osmótica',
    idr: '75–90 mg',
    name: 'C (Ácido ascórbico)',
    sources: 'Pimentão vermelho, goiaba, kiwi, laranja, morango, brócolis',
    ul: '2.000 mg',
  },
  {
    absorption: 'Alta em doses baixas (~100%), reduz em doses elevadas (> 5 mg)',
    excess: 'Excesso excretado na urina; toxicidade não documentada por alimentos',
    idr: '1,1–1,2 mg',
    name: 'B1 (Tiamina)',
    sources: 'Grãos integrais, carne de porco, leguminosas, nozes',
    ul: 'Sem UL estabelecido',
  },
  {
    absorption: 'Limitada a ~27 mg por dose; excesso excretado (urina amarela)',
    excess: 'Toxicidade não documentada',
    idr: '1,1–1,3 mg',
    name: 'B2 (Riboflavina)',
    sources: 'Fígado, leite, iogurte, ovo, amêndoa',
    ul: 'Sem UL estabelecido',
  },
  {
    absorption: 'Quase completa; altas doses de ácido nicotínico causam flush',
    excess: 'Acima do UL: rubor cutâneo, lesão hepática (forma ácido nicotínico)',
    idr: '14–16 mg NE',
    name: 'B3 (Niacina)',
    sources: 'Frango, atum, peru, amendoim, cogumelo',
    ul: '35 mg (suplementos)',
  },
  {
    absorption: 'Alta (~50% como pantotenato de cálcio); excesso excretado',
    excess: 'Toxicidade não documentada',
    idr: '5 mg',
    name: 'B5 (Ácido pantotênico)',
    sources: 'Fígado, semente de girassol, cogumelo, abacate, batata-doce',
    ul: 'Sem UL estabelecido',
  },
  {
    absorption: 'Alta em doses fisiológicas; saturação em doses acima de 50 mg',
    excess: 'Neuropatia periférica (formigamento, perda sensorial) com uso crônico > UL',
    idr: '1,3–1,7 mg',
    name: 'B6 (Piridoxina)',
    sources: 'Salmão, atum, frango, banana, batata',
    ul: '100 mg',
  },
  {
    absorption: 'Alta; excesso excretado sem toxicidade conhecida',
    excess: 'Sem toxicidade documentada; interfere em exames laboratoriais (troponina)',
    idr: '30 mcg',
    name: 'B7 (Biotina)',
    sources: 'Ovo cozido, fígado, salmão, abacate, nozes',
    ul: 'Sem UL estabelecido',
  },
  {
    absorption: 'Ácido fólico sintético: ~85%; folato de alimentos: ~50%',
    excess: 'Mascara deficiência de B12; acima do UL: dano neurológico potencial em idosos',
    idr: '400 mcg DFE (600 na gravidez)',
    name: 'B9 (Folato / Ácido fólico)',
    sources: 'Edamame, aspargo, espinafre, feijão-fradinho, lentilha, abacate',
    ul: '1.000 mcg (suplementos)',
  },
  {
    absorption: 'Baixa em doses altas (~1%); alta em doses fisiológicas via fator intrínseco',
    excess: 'Excretada; sem toxicidade conhecida',
    idr: '2,4 mcg',
    name: 'B12 (Cobalamina)',
    sources: 'Mariscos, fígado, atum, salmão, carne bovina, laticínios, ovos',
    ul: 'Sem UL estabelecido',
  },
];

function VitaminSection({ vitamin }: { vitamin: VitaminInfo }) {
  return (
    <S.Section>
      <S.H2>{vitamin.name}</S.H2>
      <S.Table>
        <tbody>
          <tr><td><strong>IDR</strong></td><td>{vitamin.idr}</td></tr>
          <tr><td><strong>Limite superior (UL)</strong></td><td>{vitamin.ul}</td></tr>
          {vitamin.absorption && <tr><td><strong>Absorção</strong></td><td>{vitamin.absorption}</td></tr>}
          <tr><td><strong>Excesso causa</strong></td><td>{vitamin.excess}</td></tr>
          <tr><td><strong>Melhores fontes</strong></td><td>{vitamin.sources}</td></tr>
        </tbody>
      </S.Table>
      {vitamin.note && <S.Callout $color="#fff9c4">{vitamin.note}</S.Callout>}
    </S.Section>
  );
}

export function ArticleVitamins() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Vitaminas: IDR, dose máxima e melhores fontes</S.ArticleTitle>
      <ArticleTags tags={['Vitaminas', 'Suplementos', 'Micronutrientes', 'IDR']} />

      <S.Section>
        <S.H2>Vitaminas lipossolúveis vs. hidrossolúveis</S.H2>
        <S.P>
          As 13 vitaminas essenciais se dividem em dois grupos com comportamentos opostos no organismo.
        </S.P>
        <S.Table>
          <thead>
            <tr>
              <th>Característica</th>
              <th>Lipossolúveis (A, D, E, K)</th>
              <th>Hidrossolúveis (C + B complex)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Dissolve em</td><td>Gordura</td><td>Água</td></tr>
            <tr><td>Onde é armazenada</td><td>Fígado e tecido adiposo</td><td>Tecidos em quantidade mínima; excesso na urina</td></tr>
            <tr><td>Risco de toxicidade</td><td>Maior — acumula</td><td>Menor — excretada (mas não zero)</td></tr>
            <tr><td>Frequência necessária</td><td>Pode ser ingerida sem rigidez diária</td><td>Ingestão diária recomendada</td></tr>
          </tbody>
        </S.Table>
        <S.Callout>
          <strong>Regra prática:</strong> vitaminas lipossolúveis acumulam no corpo. Doses elevadas de suplementos de A e D são as mais associadas a toxicidade. Hidrossolúveis são mais seguras, mas B6 e ácido fólico (B9) têm limites superiores definidos pela ciência.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Vitaminas lipossolúveis — A, D, E, K</S.H2>
        <S.P>
          Ingestão Diária Recomendada (IDR) para adultos saudáveis. O Limite Superior Tolerável (UL) é a quantidade máxima diária considerada segura sem risco de efeitos adversos.
        </S.P>
        {FAT_VITAMINS.map(v => <VitaminSection key={v.name} vitamin={v} />)}
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Vitaminas hidrossolúveis — C e complexo B</S.H2>
        <S.P>
          O corpo absorve vitaminas hidrossolúveis com eficiência variável conforme a dose. Abaixo, as IDRs, limites de segurança e a faixa de melhor aproveitamento para cada vitamina.
        </S.P>
        {WATER_VITAMINS.map(v => <VitaminSection key={v.name} vitamin={v} />)}
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Como a absorção cai com a dose</S.H2>
        <S.P>
          Para vitaminas hidrossolúveis, o intestino tem transportadores com capacidade limitada. Quanto maior a dose, menor a fração absorvida — e o excesso vai para a urina.
        </S.P>
        <S.Table>
          <thead>
            <tr><th>Vitamina</th><th>Dose baixa</th><th>Dose alta</th><th>Conclusão prática</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>C</td>
              <td>200 mg → ~100% absorvida</td>
              <td>1.250 mg → ~46% absorvida</td>
              <td>Dividir em 2–3 doses menores aumenta o aproveitamento total</td>
            </tr>
            <tr>
              <td>B12</td>
              <td>2,4 mcg → ~56% via fator intrínseco</td>
              <td>1.000 mcg → ~1% via difusão passiva</td>
              <td>Suplementos de alta dose compensam a absorção baixa por difusão</td>
            </tr>
            <tr>
              <td>Folato (B9)</td>
              <td>Ácido fólico sintético: 85%</td>
              <td>Folato de alimentos: ~50%</td>
              <td>1 mcg de ácido fólico equivale a ~1,7 mcg DFE de folato natural</td>
            </tr>
            <tr>
              <td>B2</td>
              <td>Alta até ~27 mg por refeição</td>
              <td>Acima disso: excretada</td>
              <td>Urina amarelo-intensa após suplemento é normal e inofensiva</td>
            </tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#e8f5e9">
          <strong>Regra de ouro:</strong> alimentos entregam vitaminas em doses fisiológicas, com cofatores naturais que otimizam a absorção. Suplementos em doses acima da IDR raramente trazem benefício extra — e as lipossolúveis acumulam, podendo causar dano.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>As fontes com maior concentração por 100 g</S.H2>
        <S.Table>
          <thead>
            <tr><th>Vitamina</th><th>Campeão alimentar</th><th>Quantidade por 100 g</th></tr>
          </thead>
          <tbody>
            <tr><td>A</td><td>Fígado bovino</td><td>~9.442 mcg RAE (10× a IDR)</td></tr>
            <tr><td>D</td><td>Óleo de fígado de bacalhau</td><td>~250 mcg (12× a IDR)</td></tr>
            <tr><td>E</td><td>Germe de trigo</td><td>~19 mg ({'>'}1× a IDR)</td></tr>
            <tr><td>K</td><td>Couve crua</td><td>~817 mcg ({'>'}6× a IDR)</td></tr>
            <tr><td>C</td><td>Pimentão amarelo</td><td>~183 mg ({'>'}2× a IDR)</td></tr>
            <tr><td>B1</td><td>Farelo de trigo</td><td>~2,3 mg (2× a IDR)</td></tr>
            <tr><td>B2</td><td>Fígado bovino</td><td>~2,8 mg (2× a IDR)</td></tr>
            <tr><td>B3</td><td>Atum (enlatado)</td><td>~14 mg (~1× a IDR)</td></tr>
            <tr><td>B6</td><td>Atum (fresco)</td><td>~0,9 mg (~70% da IDR)</td></tr>
            <tr><td>B9</td><td>Edamame cozido</td><td>~311 mcg DFE (~78% da IDR)</td></tr>
            <tr><td>B12</td><td>Mariscos cozidos</td><td>~98 mcg (40× a IDR)</td></tr>
          </tbody>
        </S.Table>
        <S.Callout>
          <strong>Atenção com o fígado:</strong> é o alimento mais denso em vitaminas A e B12, mas também concentra retinol acima do UL em porções grandes. Consuma com moderação — 1–2× por semana é suficiente e seguro para adultos saudáveis.
        </S.Callout>
      </S.Section>
    </S.ArticleWrapper>
  );
}
