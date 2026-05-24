import { useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as S from './styles';

type ArticleId = 'nutriscore' | 'ind' | 'nova' | 'vitamins' | 'vitamin-structures' | 'macrominerais' | 'microminerais' | 'manga' | 'quantities' | 'decocao';

const NUTRI_SEGMENTS = [
  { grade: 'A', color: '#2e7d32', light: '#c8e6c9', label: 'Ótimo' },
  { grade: 'B', color: '#7cb342', light: '#dcedc8', label: 'Bom' },
  { grade: 'C', color: '#f9a825', light: '#fff9c4', label: 'Médio' },
  { grade: 'D', color: '#ef6c00', light: '#ffe0b2', label: 'Ruim' },
  { grade: 'E', color: '#c62828', light: '#ffcdd2', label: 'Péssimo' },
];

const IND_EXAMPLES = [
  { label: 'Folhas verdes (couve, espinafre)', score: 665, max: 1000, color: '#2e7d32' },
  { label: 'Legumes (brócolis, cenoura)', score: 355, max: 1000, color: '#7cb342' },
  { label: 'Frutas cítricas (laranja, morango)', score: 215, max: 1000, color: '#f9a825' },
  { label: 'Frutas calóricas (banana, abacate)', score: 42, max: 1000, color: '#ef6c00' },
  { label: 'Processados (pão, arroz)', score: 12, max: 1000, color: '#c62828' },
];

function ArticleNutriScore() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Nutri-Score: como classificar alimentos industrializados</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Industrializado', 'Fast Food', 'Doces', 'Bebidas', 'Pães'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>O que é o Nutri-Score?</S.H2>
        <S.P>
          O Nutri-Score é um sistema de rotulagem nutricional frontal desenvolvido na Europa que classifica alimentos de <strong>A</strong> (mais saudável) a <strong>E</strong> (menos saudável). Ele foi criado para ajudar consumidores a comparar rapidamente o valor nutricional de produtos industrializados no ponto de venda.
        </S.P>
        <S.P>
          No food-calc, o Nutri-Score é aplicado automaticamente a alimentos das categorias <strong>Industrializado, Fast Food, Doces, Bebidas</strong> e <strong>Pães</strong>.
        </S.P>
      </S.Section>

      <S.Section>
        <S.H2>A escala A–E</S.H2>
        <S.NutriScaleDemo>
          {NUTRI_SEGMENTS.map((s, i) => (
            <S.NutriSegmentDemo key={s.grade} $color={s.color} $light={s.light} $active={i === 0}>
              {s.grade}
              <S.NutriSegmentLabel>{s.label}</S.NutriSegmentLabel>
            </S.NutriSegmentDemo>
          ))}
        </S.NutriScaleDemo>
        <S.Callout>
          Cada letra representa uma faixa de pontuação: <strong>A ≤ −1</strong>, <strong>B de 0 a 2</strong>, <strong>C de 3 a 10</strong>, <strong>D de 11 a 18</strong>, <strong>E ≥ 19</strong>.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Como o score é calculado?</S.H2>
        <S.P>
          O algoritmo soma <strong>pontos negativos (N)</strong> — nutrientes a limitar — e subtrai <strong>pontos positivos (P)</strong> — nutrientes benéficos. Tudo calculado por 100g do produto.
        </S.P>
        <S.FormulaBox>Score = N − P</S.FormulaBox>
      </S.Section>

      <S.Section>
        <S.H2>Pontos negativos (N) — máx. 40</S.H2>
        <S.Table>
          <thead>
            <tr><th>Nutriente</th><th>Máx. pontos</th><th>Quanto penaliza</th></tr>
          </thead>
          <tbody>
            <tr><td>Energia (kcal)</td><td>10</td><td>Cada 80 kcal adicionais = +1 ponto</td></tr>
            <tr><td>Gordura Saturada (g)</td><td>10</td><td>Cada 1g adicionais = +1 ponto</td></tr>
            <tr><td>Açúcares Totais (g)</td><td>10</td><td>Cada ~4,5g adicionais = +1 ponto</td></tr>
            <tr><td>Sódio (mg)</td><td>10</td><td>Cada 90mg adicionais = +1 ponto</td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Section>
        <S.H2>Pontos positivos (P) — máx. 15</S.H2>
        <S.Table>
          <thead>
            <tr><th>Nutriente</th><th>Máx. pontos</th><th>Quanto bonifica</th></tr>
          </thead>
          <tbody>
            <tr><td>Fibra Alimentar (g)</td><td>5</td><td>Acima de 0,9g por 100g</td></tr>
            <tr><td>Proteína (g)</td><td>5</td><td>Acima de 1,6g por 100g</td></tr>
            <tr><td>Frutas / Vegetais (%)</td><td>5</td><td>Acima de 40% do peso (0 para a maioria dos industrializados)</td></tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#fff9c4">
          <strong>Regra especial:</strong> se N ≥ 11 e o teor de frutas/vegetais for baixo, os pontos de proteína <em>não</em> são contabilizados. Isso impede que hambúrgueres e embutidos ricos em proteína recebam nota indevida.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Exemplos práticos</S.H2>
        <S.Table>
          <thead>
            <tr><th>Alimento</th><th>Score</th><th>Nota</th></tr>
          </thead>
          <tbody>
            <tr><td>Massa de trigo integral</td><td>−4</td><td>🟢 A</td></tr>
            <tr><td>Iogurte natural</td><td>0</td><td>🟢 B</td></tr>
            <tr><td>Pão de hambúrguer</td><td>9</td><td>🟡 C</td></tr>
            <tr><td>Salsicha / Presunto</td><td>14–16</td><td>🟠 D</td></tr>
            <tr><td>Bacon / Cheddar processado</td><td>22–23</td><td>🔴 E</td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Section>
        <S.H2>O número ao lado da escala</S.H2>
        <S.P>
          Além da letra, o food-calc exibe o <strong>score numérico bruto</strong> (ex: D <em>14</em>). Ele indica a margem dentro da categoria — um D com score 11 está mais próximo de C do que um D com score 18. Útil para comparar produtos dentro de uma mesma letra.
        </S.P>
      </S.Section>
    </S.ArticleWrapper>
  );
}

function ArticleIND() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>IND: Índice de Densidade Nutricional</S.ArticleTitle>
      <S.ArticleTagRow>
        {['In Natura', 'Frutas', 'Vegetais', 'Proteínas', 'Cereais'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>O que é o IND?</S.H2>
        <S.P>
          O IND (Índice de Densidade Nutricional) mede a <strong>concentração de vitaminas e minerais em relação às calorias</strong> de um alimento. Quanto maior o score, mais nutritivo o alimento é por caloria consumida.
        </S.P>
        <S.P>
          O modelo é inspirado no <strong>ANDI</strong> (Aggregate Nutrient Density Index) e no <strong>NuVal</strong> — sistemas usados em pesquisas nutricionais para comparar alimentos in natura que, pelo Nutri-Score europeu, receberiam todos nota A e não seriam diferenciados entre si.
        </S.P>
        <S.Callout>
          O IND é aplicado no food-calc a alimentos das categorias <strong>Frutas, Vegetais, Cereais, Proteínas, Laticínios, Grãos, Gorduras, Condimentos</strong> e demais categorias não-industrializadas.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>A fórmula</S.H2>
        <S.FormulaBox>
          IND = ( Σ %IDR de todos os micronutrientes ÷ kcal ) × 100
        </S.FormulaBox>
        <S.P>
          Os percentuais da Ingestão Diária Recomendada (IDR) são calculados a partir dos valores brutos de cada nutriente — não dos valores arredondados do rótulo — garantindo que porções diferentes do mesmo alimento resultem no mesmo score. Apenas nutrientes com IDR definida entram no somatório; nutrientes sem IDR (como água e colesterol) são ignorados.
        </S.P>
      </S.Section>

      <S.Section>
        <S.H2>Nutrientes utilizados (24 no total)</S.H2>
        <S.Table>
          <thead>
            <tr><th>Nutriente</th><th>IDR de referência</th><th>Por quê?</th></tr>
          </thead>
          <tbody>
            <tr><td colSpan={3}><strong>Vitaminas (14)</strong></td></tr>
            <tr><td>Vitamina A (Retinol)</td><td>900 mcg</td><td>Visão, imunidade, crescimento celular</td></tr>
            <tr><td>Vitamina B1 (Tiamina)</td><td>1,2 mg</td><td>Metabolismo energético, função nervosa</td></tr>
            <tr><td>Vitamina B2 (Riboflavina)</td><td>1,3 mg</td><td>Produção de energia, saúde da pele</td></tr>
            <tr><td>Vitamina B3 (Niacina)</td><td>16 mg</td><td>Metabolismo celular, reparo do DNA</td></tr>
            <tr><td>Vitamina B5 (Ác. Pantotênico)</td><td>5 mg</td><td>Síntese de hormônios, metabolismo de gorduras</td></tr>
            <tr><td>Vitamina B6 (Piridoxina)</td><td>1,7 mg</td><td>Síntese de neurotransmissores, imunidade</td></tr>
            <tr><td>Vitamina B7 (Biotina)</td><td>30 mcg</td><td>Metabolismo de carboidratos, gorduras e proteínas</td></tr>
            <tr><td>Vitamina B8 (Colina)</td><td>550 mg</td><td>Função hepática, memória, estrutura celular</td></tr>
            <tr><td>Vitamina B9 (Folato)</td><td>400 mcg</td><td>Síntese de DNA, prevenção de defeitos no tubo neural</td></tr>
            <tr><td>Vitamina B12 (Cobalamina)</td><td>2,4 mcg</td><td>Formação de glóbulos vermelhos, função neurológica</td></tr>
            <tr><td>Vitamina C (Ác. Ascórbico)</td><td>90 mg</td><td>Antioxidante, colágeno, absorção de ferro</td></tr>
            <tr><td>Vitamina D (Calciferol)</td><td>20 mcg</td><td>Absorção de cálcio, imunidade, saúde óssea</td></tr>
            <tr><td>Vitamina E (Tocoferol)</td><td>15 mg</td><td>Proteção celular contra oxidação</td></tr>
            <tr><td>Vitamina K (Filoquinona)</td><td>120 mcg</td><td>Coagulação sanguínea, saúde óssea</td></tr>
            <tr><td colSpan={3}><strong>Macrominerais (4)</strong></td></tr>
            <tr><td>Cálcio</td><td>1000 mg</td><td>Saúde óssea, contração muscular</td></tr>
            <tr><td>Fósforo</td><td>1250 mg</td><td>Saúde óssea, metabolismo energético (ATP)</td></tr>
            <tr><td>Magnésio</td><td>400 mg</td><td>Função muscular, sistema nervoso, energia</td></tr>
            <tr><td>Potássio</td><td>3500 mg</td><td>Pressão arterial, função cardíaca</td></tr>
            <tr><td colSpan={3}><strong>Microminerais (5)</strong></td></tr>
            <tr><td>Ferro</td><td>18 mg</td><td>Transporte de oxigênio, prevenção de anemia</td></tr>
            <tr><td>Zinco</td><td>11 mg</td><td>Imunidade, cicatrização, síntese de proteínas</td></tr>
            <tr><td>Cobre</td><td>0,9 mg</td><td>Formação de hemoglobina, função antioxidante</td></tr>
            <tr><td>Manganês</td><td>2,3 mg</td><td>Metabolismo ósseo e energético</td></tr>
            <tr><td>Selênio</td><td>55 mcg</td><td>Proteção antioxidante, função da tireoide</td></tr>
            <tr><td colSpan={3}><strong>Fibra (1)</strong></td></tr>
            <tr><td>Fibra Alimentar</td><td>25 g</td><td>Saúde intestinal, saciedade, controle glicêmico</td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Escala de referência</S.H2>
        <S.P>O score não tem limite superior — folhas verdes com pouquíssimas calorias e alta densidade de micronutrientes podem ultrapassar 600.</S.P>
        <S.IndGaugeRow>
          {IND_EXAMPLES.map(e => (
            <S.IndGaugeItem key={e.label}>
              <S.IndGaugeLabel>{e.label}</S.IndGaugeLabel>
              <S.IndGaugeBar $width={Math.round(e.score / e.max * 100)} $color={e.color} />
              <S.IndGaugeScore>~{e.score}</S.IndGaugeScore>
            </S.IndGaugeItem>
          ))}
        </S.IndGaugeRow>
      </S.Section>

      <S.Section>
        <S.H2>Invariância de porção</S.H2>
        <S.P>
          O IND é <strong>independente da quantidade registrada</strong>. Como numerador (%IDR) e denominador (kcal) escalam proporcionalmente com o peso, 15g de chia e 100g de chia produzem o mesmo score. Isso garante comparações justas mesmo quando os alimentos estão cadastrados em porções diferentes.
        </S.P>
      </S.Section>

      <S.Section>
        <S.H2>IND vs. Nutri-Score</S.H2>
        <S.Table>
          <thead>
            <tr><th>Critério</th><th>IND</th><th>Nutri-Score</th></tr>
          </thead>
          <tbody>
            <tr><td>Melhor para</td><td>In natura, frescos</td><td>Industrializados, embalados</td></tr>
            <tr><td>Resultado</td><td>Número (0 – 1000+)</td><td>Letra A–E + número</td></tr>
            <tr><td>Penaliza</td><td>—</td><td>Gordura sat., açúcar, sódio</td></tr>
            <tr><td>Bonifica</td><td>Vitaminas e minerais</td><td>Fibra, proteína, frutas/veg</td></tr>
            <tr><td>Base de cálculo</td><td>Scale-invariant</td><td>Por 100g (normalizado)</td></tr>
          </tbody>
        </S.Table>
      </S.Section>
    </S.ArticleWrapper>
  );
}

const FAT_VITAMINS = [
  {
    name: 'A (Retinol)',
    idr: '700–900 mcg',
    ul: '3.000 mcg',
    excess: 'Acumula no fígado → toxicidade hepática, dor de cabeça, descamação de pele',
    note: 'UL vale só para suplementos. Beta-caroteno de alimentos não tem UL.',
    sources: 'Fígado bovino, batata-doce, cenoura, espinafre, manga',
  },
  {
    name: 'D (Calciferol)',
    idr: '600–800 UI (15–20 mcg)',
    ul: '4.000 UI (100 mcg)',
    excess: 'Hipercalcemia: fraqueza, náusea, cálculo renal, arritmia',
    note: 'A produção cutânea via sol não causa toxicidade — o risco é dos suplementos.',
    sources: 'Salmão, atum, sardinha, gema de ovo, leite e cereais fortif.',
  },
  {
    name: 'E (Tocoferol)',
    idr: '15 mg',
    ul: '1.000 mg',
    excess: 'Inibe coagulação, eleva risco de sangramento em altas doses',
    note: 'Toxicidade rara por alimentação; risco vem de suplementos acima do UL.',
    sources: 'Semente de girassol, amêndoa, avelã, abacate, espinafre',
  },
  {
    name: 'K (Filoquinona)',
    idr: '90–120 mcg',
    ul: 'Sem UL estabelecido',
    excess: 'Excesso alimentar sem toxicidade conhecida; interfere com anticoagulantes',
    note: 'Pacientes com warfarina devem manter ingestão constante de vitamina K.',
    sources: 'Couve, espinafre, brócolis, natto, soja',
  },
];

const WATER_VITAMINS = [
  {
    name: 'C (Ácido ascórbico)',
    idr: '75–90 mg',
    ul: '2.000 mg',
    absorption: 'Quase 100% até ~200 mg; cai para ~50% em 1.250 mg',
    excess: 'Acima do UL: cálculo renal, diarreia osmótica',
    sources: 'Pimentão vermelho, goiaba, kiwi, laranja, morango, brócolis',
  },
  {
    name: 'B1 (Tiamina)',
    idr: '1,1–1,2 mg',
    ul: 'Sem UL estabelecido',
    absorption: 'Alta em doses baixas (~100%), reduz em doses elevadas (> 5 mg)',
    excess: 'Excesso excretado na urina; toxicidade não documentada por alimentos',
    sources: 'Grãos integrais, carne de porco, leguminosas, nozes',
  },
  {
    name: 'B2 (Riboflavina)',
    idr: '1,1–1,3 mg',
    ul: 'Sem UL estabelecido',
    absorption: 'Limitada a ~27 mg por dose; excesso excretado (urina amarela)',
    excess: 'Toxicidade não documentada',
    sources: 'Fígado, leite, iogurte, ovo, amêndoa',
  },
  {
    name: 'B3 (Niacina)',
    idr: '14–16 mg NE',
    ul: '35 mg (suplementos)',
    absorption: 'Quase completa; altas doses de ácido nicotínico causam flush',
    excess: 'Acima do UL: rubor cutâneo, lesão hepática (forma ácido nicotínico)',
    sources: 'Frango, atum, peru, amendoim, cogumelo',
  },
  {
    name: 'B5 (Ácido pantotênico)',
    idr: '5 mg',
    ul: 'Sem UL estabelecido',
    absorption: 'Alta (~50% como pantotenato de cálcio); excesso excretado',
    excess: 'Toxicidade não documentada',
    sources: 'Fígado, semente de girassol, cogumelo, abacate, batata-doce',
  },
  {
    name: 'B6 (Piridoxina)',
    idr: '1,3–1,7 mg',
    ul: '100 mg',
    absorption: 'Alta em doses fisiológicas; saturação em doses acima de 50 mg',
    excess: 'Neuropatia periférica (formigamento, perda sensorial) com uso crônico > UL',
    sources: 'Salmão, atum, frango, banana, batata',
  },
  {
    name: 'B7 (Biotina)',
    idr: '30 mcg',
    ul: 'Sem UL estabelecido',
    absorption: 'Alta; excesso excretado sem toxicidade conhecida',
    excess: 'Sem toxicidade documentada; interfere em exames laboratoriais (troponina)',
    sources: 'Ovo cozido, fígado, salmão, abacate, nozes',
  },
  {
    name: 'B9 (Folato / Ácido fólico)',
    idr: '400 mcg DFE (600 na gravidez)',
    ul: '1.000 mcg (suplementos)',
    absorption: 'Ácido fólico sintético: ~85%; folato de alimentos: ~50%',
    excess: 'Mascara deficiência de B12; acima do UL: dano neurológico potencial em idosos',
    sources: 'Edamame, aspargo, espinafre, feijão-fradinho, lentilha, abacate',
  },
  {
    name: 'B12 (Cobalamina)',
    idr: '2,4 mcg',
    ul: 'Sem UL estabelecido',
    absorption: 'Baixa em doses altas (~1%); alta em doses fisiológicas via fator intrínseco',
    excess: 'Excretada; sem toxicidade conhecida',
    sources: 'Mariscos, fígado, atum, salmão, carne bovina, laticínios, ovos',
  },
];

function ArticleVitamins() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Vitaminas: IDR, dose máxima e melhores fontes</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Vitaminas', 'Suplementos', 'Micronutrientes', 'IDR'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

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
        {FAT_VITAMINS.map(v => (
          <S.Section key={v.name}>
            <S.H2>{v.name}</S.H2>
            <S.Table>
              <tbody>
                <tr><td><strong>IDR</strong></td><td>{v.idr}</td></tr>
                <tr><td><strong>Limite superior (UL)</strong></td><td>{v.ul}</td></tr>
                <tr><td><strong>Excesso causa</strong></td><td>{v.excess}</td></tr>
                <tr><td><strong>Melhores fontes</strong></td><td>{v.sources}</td></tr>
              </tbody>
            </S.Table>
            <S.Callout $color="#fff9c4">{v.note}</S.Callout>
          </S.Section>
        ))}
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Vitaminas hidrossolúveis — C e complexo B</S.H2>
        <S.P>
          O corpo absorve vitaminas hidrossolúveis com eficiência variável conforme a dose. Abaixo, as IDRs, limites de segurança e a faixa de melhor aproveitamento para cada vitamina.
        </S.P>
        {WATER_VITAMINS.map(v => (
          <S.Section key={v.name}>
            <S.H2>{v.name}</S.H2>
            <S.Table>
              <tbody>
                <tr><td><strong>IDR</strong></td><td>{v.idr}</td></tr>
                <tr><td><strong>Limite superior (UL)</strong></td><td>{v.ul}</td></tr>
                <tr><td><strong>Absorção</strong></td><td>{v.absorption}</td></tr>
                <tr><td><strong>Excesso causa</strong></td><td>{v.excess}</td></tr>
                <tr><td><strong>Melhores fontes</strong></td><td>{v.sources}</td></tr>
              </tbody>
            </S.Table>
          </S.Section>
        ))}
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

/* ============================================================
   Vitamin Structures Article
   ============================================================ */

function MoleculeCanvas({ smiles, width = 400, height = 260 }: { smiles: string; width?: number; height?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let live = true;
    import('smiles-drawer').then((mod) => {
      if (!live || !canvasRef.current) return;
      const SD = mod.default;
      const drawer = new SD.Drawer({ width, height, compactDrawing: false });
      SD.parse(smiles, (tree) => {
        if (live && canvasRef.current) drawer.draw(tree, canvasRef.current, 'light', false);
      }, () => {});
    });
    return () => { live = false; };
  }, [smiles, width, height]);

  return (
    <S.MoleculeWrap>
      <canvas ref={canvasRef} width={width} height={height} />
    </S.MoleculeWrap>
  );
}

interface VitaminChem {
  id: string;
  name: string;
  formula: string;
  mw: string;
  smiles: string | null;
  smilesNote?: string;
  canvasHeight?: number;
  feature: string;
  bioSynth: string;
  indSynth: string;
  curiosity?: string;
}

interface VitaminGroup {
  group: string;
  vitamins: VitaminChem[];
}

const VITAMIN_CHEM: VitaminGroup[] = [
  {
    group: 'Lipossolúveis',
    vitamins: [
      {
        id: 'A',
        name: 'Vitamina A — Retinol',
        formula: 'C₂₀H₃₀O',
        mw: '286,45 g/mol',
        smiles: 'OCC=C(C)C=CC=C(C)C=CC1=C(C)CCCC1(C)C',
        feature: 'Anel ciclo-hexeno com dois grupos metila + cadeia polienóica com 4 duplas conjugadas (cromóforo). A conjugação permite a isomerização 11-cis → all-trans que dispara o impulso nervoso na visão.',
        bioSynth: 'Humanos NÃO sintetizam de novo. Rota animal: retinol direto (fígado, gema). Rota vegetal: a enzima BCO1 (β-caroteno-15,15′-dioxigenase) cliva o β-caroteno oxidativamente no enterócito → 2 retinal → retinol + esterificação → ésteres de retinila (armazenamento hepático).',
        indSynth: 'Síntese total de Roche/BASF a partir de β-ionona (C₁₃) + unidades C₅ isopreno via condensação aldólica + reação de Wittig. Rendimento industrial acima de 80 %. Produção mundial: ~5.000 t/ano.',
        curiosity: 'Primeira vitamina isolada e cristalizada (1937). Sob deficiência, o 11-cis-retinal não é regenerado → cegueira noturna. Excesso de suplemento de retinol causa hipertensão intracraniana — o β-caroteno de vegetais não tem esse risco.',
      },
      {
        id: 'D3',
        name: 'Vitamina D₃ — Colecalciferol',
        formula: 'C₂₇H₄₄O',
        mw: '384,64 g/mol',
        smiles: 'C[C@H](CCCC(C)C)[C@H]1CCC2=CC(=C/C=C3\\C[C@@H](O)CCC3=C)[C@@]2(C)C1',
        smilesNote: 'Secosteróide: anel B do esqueleto esteroidal aberto por fotólise UV. Abaixo: anel A com OH (C-3) e metileno exo (C-10=CH₂); triene conjugado; anéis C+D intactos; cadeia lateral isopropílica.',
        feature: 'Único nutriente sintetizado pelo próprio corpo via luz solar. É um secosteróide: o anel B do 7-desidrocolesterol é clivado por UV (290–315 nm), gerando uma triene aberta. A forma ativa, calcitriol [1,25(OH)₂D₃], tem dois OH adicionais nos carbonos C-1α e C-25.',
        bioSynth: '7-desidrocolesterol (pele) —UV→ pré-D₃ —calor→ colecalciferol → fígado: 25-hidroxilação (CYP2R1) → 25(OH)D₃ → rim: 1α-hidroxilação (CYP27B1) → calcitriol. Cada etapa é regulada hormonalmente (PTH, FGF23, Ca²⁺).',
        indSynth: 'Irradiação UV de 7-desidrocolesterol extraído de lanolina de lã. D₃ vegana: extrato de líquen Cladonia rangiferina ou ergosterol de levedura irradiado (gera D₂/ergocalciferol). GMOs de Saccharomyces cerevisiae produtores de 7-DHC são pesquisados.',
        curiosity: 'Tecnicamente é um hormônio, não uma vitamina: sintetizado endogenamente e age via receptores nucleares (VDR) em >30 tecidos. Deficiência é epidêmica em populações de baixa exposição solar e está associada a raquitismo, osteoporose, imunossupressão e risco cardiovascular.',
      },
      {
        id: 'E',
        name: 'Vitamina E — α-Tocoferol',
        formula: 'C₂₉H₅₀O₂',
        mw: '430,71 g/mol',
        smiles: 'Cc1c(C)c2c(c(C)c1O)CCC(C)(CCCC(C)CCCC(C)CCCC(C)C)O2',
        feature: 'Anel cromanol (benzeno + diidranopirano com OH fenólico) + cadeia fitila saturada de 16 C. O H do OH fenólico é o doador de elétron ao radical peroxila de lipídios de membrana — mecanismo da antioxidação. Produz radical tocoferoxila estável, regenerado pela vitamina C.',
        bioSynth: 'EXCLUSIVAMENTE sintetizada por plantas e algas em cloroplastos. Via: tirosina → ácido homogentísico (HGA) + fitil-PP (via MEP, de plastídio) → MPBQ → tocoferol (tocoferol ciclase VTE1 fecha o anel). Animais carecem dessa via.',
        indSynth: 'Condensação de trimetil-hidroquinona (TMHQ) com isofitol → α-tocoferol racêmico (all-rac). O produto natural RRR-α é 1,36× mais potente que o sintético. Fermentação com GMOs de levedura é pesquisada para produção de RRR.',
        curiosity: 'Um α-tocoferol pode neutralizar até 1.000 radicais peroxila de lipídios antes de ser oxidado — e é então regenerado pela vitamina C (ácido ascórbico reduz o radical tocoferoxila de volta a tocoferol). Esse ciclo redox vitamina E ↔ C explica a sinergia entre as duas vitaminas.',
      },
      {
        id: 'K',
        name: 'Vitamina K₁ — Filoquinona',
        formula: 'C₃₁H₄₆O₂',
        mw: '450,70 g/mol',
        smiles: 'CC1=CC(=O)c2ccccc2C1=O',
        smilesNote: 'Exibindo o núcleo naftoquinona (menadiona/K₃) — a K₁ completa tem cadeia fitil C₂₀ saturada na posição C-3.',
        feature: 'Núcleo 2-metil-1,4-naftoquinona (menadiona) + cadeia fitil em C-3. O grupo quinona passa por ciclo redox: quinona → hidroquinona (KH₂) → epóxido de vitamina K → quinona novamente. Esse ciclo, acoplado à carboxilase GGCX, γ-carboxila resíduos de Glu em fatores II, VII, IX e X da coagulação.',
        bioSynth: 'K₁ em plantas: cadeia fitil via mevalonato + núcleo naftoquinona via o-succinilbenzoato (metabolismo do corismato). K₂ (menaquinona-n): bactérias intestinais (Bacteroides, Bifidobacterium) sintetizam via cadeia poli-isoprenil-PP. Humanos convertem K₁→MK-4 (K₂) em tecidos via geranil-geranil-PP.',
        indSynth: 'K₁: condensação de menadiol com fitol (acilação de Friedel-Crafts). MK-4: síntese a partir de menadiona + álcool geranil-geraniol. MK-7: fermentação com Bacillus subtilis natto (≥1 mg/g natto seco). Produção global: ~150 t/ano.',
        curiosity: 'Warfarina (rodenticida/anticoagulante) bloqueia a VKOR (vitamina K epóxido redutase), travando o ciclo. Por isso pacientes em warfarina devem manter ingestão de K₁ estável — não zero, mas constante — para estabilizar o INR.',
      },
    ],
  },
  {
    group: 'Hidrossolúveis',
    vitamins: [
      {
        id: 'C',
        name: 'Vitamina C — Ácido Ascórbico',
        formula: 'C₆H₈O₆',
        mw: '176,12 g/mol',
        smiles: 'OCC(O)C1OC(=O)C(O)=C1O',
        feature: 'γ-Butirolactona com sistema enediol em C-2/C-3 (pKa₁ = 4,17). O enediol ioniza em pH fisiológico → ascorbato. A oxidação de dois elétrons gera desidroascorbato (reversível). Cofator das 8 prolil/lisil-hidroxilases que estabilizam o colágeno, da dopamina β-hidroxilase, e de três dioxigenases mitocondriais.',
        bioSynth: 'Maioria dos mamíferos: glucose-6-P → D-glucuronato → L-gulonato → L-gulonolactona → L-ascorbato (L-gulonolactona oxidase, GULO). HUMANOS, primatas e cobaias têm o gene GULO como pseudogene (mutação ~61 Ma, Eoceno médio). Cabras produzem 13 g/dia; humanos precisam de 75–90 mg/dia via dieta.',
        indSynth: 'Processo Reichstein (1933 — ainda dominante): glucose → sorbitol (hidrogenação Ni) → L-sorbose (Gluconobacter oxydans, fermentação) → diacetona-sorbose (acetona/H₂SO₄) → ácido 2-ceto-L-gulônico → L-ascorbato (lactonização ácida). Processo moderno de 2 fermentações (Ketogulonicigenium + Bacillus megaterium) reduz etapas químicas.',
        curiosity: 'James Lind demonstrou em 1747 que cítricos curavam escorbuto — sem saber que era vitamina C. A vitamina C é necessária para hidroxilar as prolinase lisinas do pró-colágeno; sem ela, o colágeno é instável → vasos, gengivas e feridas colapsam.',
      },
      {
        id: 'B1',
        name: 'Vitamina B1 — Tiamina',
        formula: 'C₁₂H₁₇N₄OS⁺',
        mw: '265,35 g/mol',
        smiles: 'Cc1ncc(C[n+]2csc(N)c2C)c(N)n1',
        feature: 'Dois heterociclos unidos por CH₂: pirimidina (aminada em C-4) + tiazólio (N⁺ quaternário com S). O C-2 do tiazólio (pKa ≈ 18) forma o ílion tiamínico que ataca grupos carbonila. Forma ativa: TPP (tiamina pirofosfato), coenzima de piruvato desidrogenase, α-cetoglutarato desidrogenase e transcetolase.',
        bioSynth: 'Plantas, fungos e bactérias sintetizam; animais não. Em bactérias (E. coli): HMP-PP (derivado de AIR, intermediário das purinas, via ThiC) + HET-P (de gliceraldeído-3-P + piruvato, via DXP/ThiGH) → tiamina monofosfato (ThiE) → tiamina (fosfatase ThiD). Fungos e plantas têm vias homólogas divergentes.',
        indSynth: 'Síntese química total: cianoguanidina + acetilacetona → pirimidinamina (anel esquerdo); bromopentanona + tioformamida → tiazol (anel direito); acoplamento Maillard + HBr → cloreto de tiamina (5–6 etapas). Produção: ~5.000 t/ano; China responde por >90 %.',
        curiosity: 'Deficiência severa = beribéri (paralisia periférica + insuficiência cardíaca) ou síndrome de Wernicke-Korsakoff em alcóolicos (encefalopatia aguda + amnésia crônica). O álcool inibe a absorção intestinal de B₁ e a ativação hepática de tiamina → TPP.',
      },
      {
        id: 'B2',
        name: 'Vitamina B2 — Riboflavina',
        formula: 'C₁₇H₂₀N₄O₆',
        mw: '376,36 g/mol',
        smiles: 'Cc1cc2nc3c(=O)[nH]c(=O)nc3n(CC(O)CO)c2cc1C',
        feature: 'Sistema tricíclico isoaloxazínico: xileno + pirazina + pirimidinadiona. N-1 e N-5 formam o par redox FAD/FADH₂ e FMN/FMNH₂ — transportadores de 2e⁻ essenciais na cadeia respiratória mitocondrial. O ribitol (N-10) ancora a molécula ao sítio ativo das flavoproteínas.',
        bioSynth: 'Plantas, fungos e bactérias via GTP: GTP-cicloidrolase II abre o anel guanosídico → DHBP + formiamida → DMRL → araboflanosil-PP → ribitol → riboflavina. O N-1 do anel pteridínico provém do N-1 do GTP — insight mecanístico fundamental.',
        indSynth: 'Fermentação industrial: Ashbya gossypii (fungo ascomiceto superprodutor natural, >25 g/L), Bacillus subtilis GMO (>20 g/L) e Candida famata. Substituiu a síntese química quase completamente desde os anos 1990. Riboflavina = corante alimentar E101 (amarelo natural).',
        curiosity: 'Urina amarelo-intenso após suplemento de B₂ é riboflavina livre excretada — completamente inofensivo. O intestino absorve no máximo ~27 mg por dose via transportador saturável; doses maiores vão para a urina sem aproveitamento.',
      },
      {
        id: 'B3',
        name: 'Vitamina B3 — Niacina / Ácido Nicotínico',
        formula: 'C₆H₅NO₂',
        mw: '123,11 g/mol',
        smiles: 'OC(=O)c1cccnc1',
        feature: 'Anel piridínico com grupo carboxila em C-3 — a vitamina com menor massa molecular. A nicotinamida (amida da niacina) forma o grupo funcional redox de NAD⁺ e NADP⁺: o N do anel piridínico aceita H⁻ (íon hidreto) em >400 reações redox celulares (glicólise, β-oxidação, ciclo de Krebs).',
        bioSynth: 'Humanos convertem triptofano → quinurenina → ácido 3-OH-antranílico → ácido quinolínico → NAMN → NAD⁺ (taxa: 60 mg Trp ≈ 1 mg niacina equivalente). Bactérias sintetizam de novo via aspartato + DHAP → ácido quinolínico (via diferente). Dependência alimentar persiste pois a conversão humana é ineficiente.',
        indSynth: 'Oxidação catalítica de 3-metilpiridina (β-picoline) com V₂O₅/H₂SO₄ a 300 °C. Processo Lonza: hidrólise alcalina de 3-cianopiriridina (obtida de propileno + NH₃). Produção: >35.000 t/ano — a vitamina de maior produção industrial.',
        curiosity: 'Deficiência provoca pelagra (4D: Dermatite, Diarreia, Demência, Morte) — endêmica em populações dependentes de milho sem nixtamalização. O milho tem niacitina (niacina ligada a polissacarídeos), biologicamente insolúvel; a cal (Ca(OH)₂) da nixtamalização hidrolisa esse vínculo e libera a vitamina.',
      },
      {
        id: 'B5',
        name: 'Vitamina B5 — Ácido Pantotênico',
        formula: 'C₉H₁₇NO₅',
        mw: '219,23 g/mol',
        smiles: 'CC(C)(CO)C(O)C(=O)NCCC(=O)O',
        feature: 'Dois fragmentos unidos por amida: ácido pantoico (β-hidroxiácido com diol geminado terciário) + β-alanina. É a cadeia lateral do Coenzima A: pantotenato → 4-fosfopanteteína → CoA. O –SH terminal do CoA esterifica acil-grupos em toda a biossíntese de ácidos graxos, esteróides, acetil-CoA e isoprenóides.',
        bioSynth: 'Plantas e microorganismos: cetoisovalerato (de valina) → ácido pantoico (pantoato metiltransferase) + β-alanina (aspartato α-descarboxilase de aspartato) → pantotenato (PanC). Animais não sintetizam — "panto" (πάντος, grego: em todo lugar) reflete a ubiquidade nos alimentos.',
        indSynth: 'Síntese química (processo dominante): isobutiraldeído + formaldeído + HCN → pantolactona racêmica → resolução óptica enzimática (lactonase ou aminoácido quiral) → D-pantotenato de cálcio + β-alanina → pantotenato de cálcio. Fermentação com E. coli GMO é alternativa crescente (>65 g/L).',
        curiosity: 'É o nutriente mais difícil de deficientar em humanos — presente em praticamente todos os alimentos. O nome "pantotênico" foi dado por Roger J. Williams (1933, mesmo Williams que cunhou "nutrição individual"). Deficiência isolada documentada apenas em experimentos com antagonistas (ácido hopantenóico).',
      },
      {
        id: 'B6',
        name: 'Vitamina B6 — Piridoxina',
        formula: 'C₈H₁₁NO₃',
        mw: '169,18 g/mol',
        smiles: 'Cc1ncc(CO)c(CO)c1O',
        feature: 'Anel piridínico 2-metil com três substituintes oxigenados: OH em C-3, CH₂OH em C-4 e C-5. A forma ativa PLP (piridoxal-5-fosfato) tem aldeído em C-4 que forma base de Schiff com grupos ε-amino de lisinas de enzimas ou com α-amino de substratos. Mecanismo usado em >140 reações: transaminações, descarboxilações, racemizações, eliminações de aminoácidos.',
        bioSynth: 'Plantas e microorganismos via DXP: 1-desoxi-D-xilulose-5-P + D-eritrose-4-P → PLP (enzima PdxST bifuncional em bactérias — sintetase de PLP). Em E. coli: via alternativa DXP-independente (Pdx1/Pdx2 em B. subtilis, plantas). Animais interconvertem PN, PL, PM via quinase (PNK) + oxidase (PNPOx), mas não sintetizam de novo.',
        indSynth: 'Método Coor (síntese química): oxazola + acrilato → intermediário bicíclico → abertura → piridoxina (4–5 etapas a partir de acetilacetona + aminoácido). Produção: ~7.000 t/ano; China >85 %. Fermentação com E. coli GMO está em desenvolvimento.',
        curiosity: 'PLP é cofator na síntese de serotonina, dopamina, GABA, histamina e heme. Deficiência causa neuropatia e depressão. Paradoxo: doses >100 mg/dia (suplemento) causam neuropatia periférica sensorial reversível — "vitamina que trata e causa neuropatia dependendo da dose".',
      },
      {
        id: 'B7',
        name: 'Vitamina B7 — Biotina',
        formula: 'C₁₀H₁₆N₂O₃S',
        mw: '244,31 g/mol',
        smiles: 'O=C1NC(=O)[C@@H]2CS[C@@H](CCCCC(=O)O)[C@H]12',
        feature: 'Sistema bicíclico: anel imidazolidona (C=O, dois NH carbamilas) fundido com tetraidrotiofénico (S) + cadeia valerila em C-2 do tiofano. O N-1 do imidazolidona é o sítio de carboxilação: forma carboxibiotina (CO₂ fixado como carbamate N-CO₂⁻) transferido aos substratos das 4 carboxilases dependentes de biotina (acetil-CoA, piruvato, propionil-CoA carboxilases + β-metilcrotil-CoA).',
        bioSynth: '7 enzimas (genes bioB-H em E. coli): pimeloil-CoA/ACP → 7-ceto-8-aminopelargonato (BioF) → 7,8-diaminopelargonato (BioA) → detiobiotina (BioD) → biotina (BioB — insere enxofre via radical SAM, usando um cluster [2Fe-2S] como doador de S; etapa mais complexa e estudada). Bactérias intestinais produzem biotina absorvida pelo cólon.',
        indSynth: 'Síntese química total (8+ etapas, complexa): fumaronitrila → ácido meso-diaminossuccínico (resolução enzimática com acilase ou D-aminoácido oxidase) → anel tiofano → imidazolidona → biotina. Fermentação com Serratia marcescens GMO ou E. coli GMO (~300 mg/L) é alternativa. Produção: ~100 t/ano (nicho premium).',
        curiosity: 'Avidina (clara de ovo crua) liga biotina com Kd ~10⁻¹⁵ M — a mais forte interação não covalente da biologia. Ovos crus frequentes → deficiência de biotina (avidina inibe absorção intestinal). Cozinhar desnatura a avidina e resolve o problema. Streptavidina (Streptomyces avidinii) tem afinidade similar e é usada extensivamente em biotecnologia (ELISA, bead pull-down).',
      },
      {
        id: 'B9',
        name: 'Vitamina B9 — Folato / Ácido Fólico',
        formula: 'C₁₉H₁₉N₇O₆',
        mw: '441,40 g/mol',
        smiles: 'Nc1nc2ncc(CNc3ccc(cc3)C(=O)NC(CCC(=O)O)C(=O)O)nc2c(=O)[nH]1',
        feature: 'Três fragmentos ligados: pteridina bicíclica (análoga a purinas, N-2-aminada) + PABA (ácido p-aminobenzóico, ponte metileno) + L-glutamato. A forma ativa THF (tetrahidrofolato) carrega fragmentos C₁ (formil, metileno, metil) nos N-5 e/ou N-10. Essencial para síntese de purinas (C-2 e C-8), timidilato (CH₂-THF → dTMP) e metionina (CH₃-THF → homocisteína → Met).',
        bioSynth: 'Plantas e microorganismos sintetizam de novo: GTP-cicloidrolase I → diidropteridina-PP + PABA (via corismato/shikimato → 4-amino-4-deoxicorismato → PABA) → diidropteroato (DHPS, alvo de sulfonamidas) + glutamato → diidrofolato (DHFS) → THF (DHFR). Humanos NÃO possuem DHPS — por isso antibióticos sulfonamidas matam bactérias sem afetar células humanas (mecanismo de seletividade histórico).',
        indSynth: 'Síntese química: 2,4,5-triaminopirimidina + glyoxaldeído → 2,4-diamino-6-formilpteridina; condensação com PABA + glutamato via cloração (cloreto de fosforila) + acilação → ácido fólico. Produção: >10.000 t/ano. Fermentação com Lactococcus lactis GMO é estudada para aplicações de alimentos funcionais.',
        curiosity: 'Deficiência nas primeiras semanas de gestação (antes mesmo do diagnóstico da gravidez) causa defeitos do tubo neural (espinha bífida, anencefalia) — a suplementação periconcepcional de 400 mcg/dia reduz o risco em ~70 %. Muitos países fortif. farinha com ácido fólico desde os anos 1990; Brasil desde 2004.',
      },
      {
        id: 'B12',
        name: 'Vitamina B12 — Cianocobalamina',
        formula: 'C₆₃H₈₈CoN₁₄O₁₄P',
        mw: '1.355,38 g/mol',
        smiles: 'CC1=CC2=C(C=C1C)N(C=N2)[C@@H]3[C@@H]([C@@H]([C@H](O3)CO)OP(=O)([O-])O[C@H](C)CNC(=O)CC[C@@]4([C@H]([C@@H]5[C@]6([C@@]([C@@H](/C(=C(/C7=N/C(=C\\C8=N/C(=C(\\C4=N5)/C)/[C@H](C8(C)C)CCC(=O)N)/[C@H]([C@]7(C)CC(=O)N)CCC(=O)N)\\C)/[N-]6)CCC(=O)N)(C)CC(=O)N)C)CC(=O)N)C)O.[C-]#N.[Co+3]',
        smilesNote: 'Macrociclo corrínico com Co³⁺ central + ligante CN⁻ + nucleotídeo benzimidazólico. Os N⁻ do anel corrínico e o Co³⁺ aparecem como fragmentos iônicos no SMILES — a representação 2D não captura os ligantes axiais acima/abaixo do plano do Co.',
        canvasHeight: 380,
        feature: 'Macrociclo corrínico (porfirina com um anel a menos) com Co(III) central e dois ligantes axiais: superior = CN⁻ (cianocobalamina), CH₃ (metilcobalamina) ou 5′-adenosil (adenosilcobalamina); inferior = dimetilbenzimidazol nucleotídeo ancorado ao anel D. São necessárias >30 enzimas e >20 intermediários para sua biossíntese.',
        bioSynth: 'APENAS bactérias e archeas sintetizam B₁₂ de novo — nenhuma planta, fungo ou animal. Via aeróbica (Pseudomonas denitrificans): uroporfirinogênio III → siroema → cobyrinato a,c-diamida (19 enzimas, inserção de Co aeróbica por CobNST) → cobinamida → cobalamina. Via anaeróbica (Propionibacterium, Salmonella): inserção de Co precoce (CbiK), antes da síntese do anel completo, sem O₂.',
        indSynth: 'Fermentação industrial: Propionibacterium freudenreichii (via anaeróbica, ~150 mg/L de caldo) e Pseudomonas denitrificans GMO (via aeróbica, ~300 mg/L). A síntese química total de Woodward/Eschenmoser foi demonstrada em 1972 mas é economicamente inviável (91 etapas, Prêmio Nobel de Química de 1965 e 1975 foram parcialmente motivados por esse trabalho).',
        curiosity: 'Única vitamina com metal de transição (cobalto). Único nutriente essencial ausente de qualquer alimento vegetal não enriquecido — veganos estritos devem suplementar. Deficiência causa anemia megaloblástica e neuropatia desmielinizante (subaguda combinada da medula) irreversível se não tratada.',
      },
    ],
  },
];

function ArticleVitaminStructures() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Estrutura Química das Vitaminas</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Química', 'Moléculas', 'Síntese', 'Bioquímica'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>Como ler uma fórmula estrutural</S.H2>
        <S.P>
          As moléculas abaixo são exibidas em <strong>fórmula esquelética</strong> (skeletal formula): cada vértice e extremidade de segmento representa um átomo de carbono; H's ligados a C são omitidos; heteroátomos (N, O, S) aparecem explicitamente. Duplas ligações são traços paralelos; anéis aromáticos são hexágonos com círculo interno.
        </S.P>
        <S.Table>
          <thead>
            <tr><th>Símbolo na estrutura</th><th>Significado</th></tr>
          </thead>
          <tbody>
            <tr><td>Vértice / extremidade de segmento</td><td>Carbono (+ H's implícitos para completar valência = 4)</td></tr>
            <tr><td>N, O, S, P explícitos</td><td>Heteroátomos — mostrados sempre</td></tr>
            <tr><td>Traço duplo (=)</td><td>Dupla ligação</td></tr>
            <tr><td>Traçado tracejado (- - -) / cunha</td><td>Estereoquímica (abaixo/acima do plano)</td></tr>
            <tr><td>n+ entre colchetes ([n+])</td><td>Átomo carregado positivamente</td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      {VITAMIN_CHEM.map(grp => (
        <S.Section key={grp.group}>
          <S.H2>Vitaminas {grp.group}</S.H2>

          {grp.vitamins.map(v => (
            <S.VitaminCard key={v.id}>
              <S.H2>{v.name}</S.H2>

              <S.FormulaRow>
                <S.FormulaChip>{v.formula}</S.FormulaChip>
                <S.MWChip>{v.mw}</S.MWChip>
              </S.FormulaRow>

              {v.smiles
                ? <MoleculeCanvas smiles={v.smiles} height={v.canvasHeight} />
                : (
                  <S.MoleculePlaceholder>
                    {v.smilesNote}
                  </S.MoleculePlaceholder>
                )
              }

              {v.smilesNote && v.smiles && (
                <S.Callout $color="#fff9c4">
                  <strong>Nota:</strong> {v.smilesNote}
                </S.Callout>
              )}

              <S.P><strong>Característica estrutural:</strong> {v.feature}</S.P>

              <S.Callout $color="#e8f5e9">
                <strong>Síntese biológica:</strong> {v.bioSynth}
              </S.Callout>

              <S.Callout $color="#e3f2fd">
                <strong>Produção industrial:</strong> {v.indSynth}
              </S.Callout>

              {v.curiosity && (
                <S.Callout $color="#fff9c4">
                  <strong>Curiosidade:</strong> {v.curiosity}
                </S.Callout>
              )}
            </S.VitaminCard>
          ))}

          <S.Divider />
        </S.Section>
      ))}
    </S.ArticleWrapper>
  );
}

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

function ArticleMacrominerais() {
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

function ArticleMicrominerais() {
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

const ARTICLES = [
  {
    id: 'nutriscore' as ArticleId,
    slug: 'nutriscore',
    icon: '🏷️',
    title: 'Nutri-Score',
    subtitle: 'Como classificar alimentos industrializados',
    description: 'Entenda o sistema europeu de pontuação nutricional A–E e como ele é calculado a partir de energia, gorduras saturadas, açúcares, sódio, fibras e proteínas.',
    tags: ['Industrializado', 'Fast Food', 'Doces', 'Bebidas'],
    readTime: '4 min',
  },
  {
    id: 'ind' as ArticleId,
    slug: 'ind',
    icon: '🥦',
    title: 'IND — Índice de Densidade Nutricional',
    subtitle: 'Como comparar alimentos in natura',
    description: 'Descubra como medir a concentração de vitaminas e minerais por caloria — o método ideal para diferenciar brócolis de banana ou espinafre de alface.',
    tags: ['In Natura', 'Frutas', 'Vegetais', 'Cereais'],
    readTime: '3 min',
  },
  {
    id: 'nova' as ArticleId,
    slug: 'nova',
    icon: '🔍',
    title: 'Nutri-Score ou IND?',
    subtitle: 'Como escolher a categoria certa',
    description: 'Ricota é industrializada mas não ultraprocessada. Saiba como a classificação NOVA define qual score usar — e a regra rápida para decidir olhando a lista de ingredientes.',
    tags: ['NOVA', 'Categorização', 'Laticínios', 'Industrializado'],
    readTime: '2 min',
  },
  {
    id: 'vitamins' as ArticleId,
    slug: 'vitaminas',
    icon: '💊',
    title: 'Vitaminas',
    subtitle: 'IDR, dose máxima e melhores fontes',
    description: 'Guia completo das 13 vitaminas essenciais: quanto seu corpo precisa por dia, quanto consegue aproveitar — e quais alimentos entregam mais por porção.',
    tags: ['Vitaminas', 'Suplementos', 'Micronutrientes', 'IDR'],
    readTime: '6 min',
  },
  {
    id: 'vitamin-structures' as ArticleId,
    slug: 'estrutura-quimica-vitaminas',
    icon: '⚗️',
    title: 'Estrutura Química das Vitaminas',
    subtitle: 'Moléculas, síntese biológica e industrial',
    description: 'As 13 vitaminas essenciais desenhadas como fórmulas esqueléticas 2D — com a explicação do que cada grupo funcional faz e como cada molécula é sintetizada pela natureza e pela indústria.',
    tags: ['Química', 'Moléculas', 'Síntese', 'Bioquímica'],
    readTime: '12 min',
  },
  {
    id: 'macrominerais' as ArticleId,
    slug: 'macrominerais',
    icon: '🦴',
    title: 'Macrominerais',
    subtitle: 'Cálcio, Fósforo, Magnésio e Potássio',
    description: 'Guia prático dos 4 macrominerais essenciais: cálcio, fósforo, magnésio e potássio — com as melhores fontes alimentares, IDR, limite superior e como maximizar a absorção.',
    tags: ['Macrominerais', 'Cálcio', 'Magnésio', 'IDR'],
    readTime: '5 min',
  },
  {
    id: 'microminerais' as ArticleId,
    slug: 'microminerais',
    icon: '🔬',
    title: 'Microminerais',
    subtitle: 'Ferro, Zinco, Selênio, Iodo, Cobre e Manganês',
    description: 'Guia prático dos principais oligoelementos: ferro, zinco, selênio, iodo, cobre e manganês — com as melhores fontes, IDR, sinergias e antagonismos essenciais.',
    tags: ['Microminerais', 'Ferro', 'Zinco', 'IDR'],
    readTime: '5 min',
  },
  {
    id: 'manga' as ArticleId,
    slug: 'manga',
    icon: '🥭',
    title: 'Variedades de Manga',
    subtitle: 'Macros e vitaminas por 200 g',
    description: 'Tommy Atkins, Palmer, Haden ou Kent? Compare macronutrientes e vitaminas das quatro variedades mais populares no Brasil e saiba qual escolher conforme seu objetivo.',
    tags: ['Frutas', 'Manga', 'Vitaminas', 'Comparativo'],
    readTime: '4 min',
  },
  {
    id: 'quantities' as ArticleId,
    slug: 'quantidades',
    icon: '⚖️',
    title: 'Como funciona a alteração de quantidade',
    subtitle: 'Regras de escalonamento proporcional de nutrientes',
    description: 'Entenda como o food-calc recalcula nutrientes ao alterar a quantidade de um favorito — e por que misturar unidades (g com "1 unidade") produz resultados incorretos.',
    tags: ['Quantidades', 'Nutrientes', 'Escalonamento'],
    readTime: '2 min',
  },
  {
    id: 'decocao' as ArticleId,
    slug: 'decocao',
    icon: '🫖',
    title: 'Decocção',
    subtitle: 'Raízes, cascas, sementes e cogumelos medicinais',
    description: 'Guia completo dos elementos usados em decocção: raízes, cascas, sementes, rizomas, frutos secos, madeiras e cogumelos medicinais — com tempo de preparo, benefícios e combinações clássicas.',
    tags: ['Chás', 'Fitoterapia', 'Raízes', 'Adaptógenos'],
    readTime: '8 min',
  },
];

function ArticleNOVA() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Nutri-Score ou IND? Como escolher a categoria certa</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Categorização', 'NOVA', 'Ricota', 'Laticínios'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>A regra simples</S.H2>
        <S.P>
          No food-calc, o score exibido depende exclusivamente da <strong>categoria</strong> que você atribui ao alimento:
        </S.P>
        <S.Table>
          <thead>
            <tr><th>Categoria</th><th>Score usado</th></tr>
          </thead>
          <tbody>
            <tr><td>Industrializado, Fast Food, Doces, Bebidas, Pães</td><td>Nutri-Score (A–E)</td></tr>
            <tr><td>Qualquer outra categoria</td><td>IND</td></tr>
          </tbody>
        </S.Table>
        <S.Callout>
          Ser produzido em fábrica <strong>não significa</strong> ser categorizado como "Industrializado". O que define a categoria é o <strong>grau de processamento</strong>, não o local de fabricação.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Guia NOVA: qual grupo é o alimento?</S.H2>
        <S.P>
          <strong>NOVA</strong> é uma classificação criada por pesquisadores da USP (Universidade de São Paulo) e adotada pela OPS/OMS que agrupa alimentos pelo <strong>grau de processamento industrial</strong> — não pelo perfil de nutrientes. É a base do <em>Guia Alimentar para a População Brasileira</em> e do conceito de ultraprocessados.
        </S.P>
        <S.P>
          A classificação divide os alimentos em quatro grupos. Use essa referência para escolher a categoria no app:
        </S.P>
        <S.Table>
          <thead>
            <tr><th>Grupo NOVA</th><th>Características</th><th>Exemplos</th><th>Categoria no app</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1 — In natura</strong></td>
              <td>Sem alteração ou mínima (lavado, cortado, congelado)</td>
              <td>Frango, ovo, fruta, verdura, carne bovina</td>
              <td>Proteínas, Frutas, Vegetais...</td>
            </tr>
            <tr>
              <td><strong>2 — Ingredientes culinários</strong></td>
              <td>Extraídos de alimentos do grupo 1, usados para cozinhar</td>
              <td>Azeite, manteiga, sal, açúcar, farinha</td>
              <td>Gorduras, Condimentos...</td>
            </tr>
            <tr>
              <td><strong>3 — Processados</strong></td>
              <td>Poucos ingredientes, sem aditivos artificiais. Lista curta.</td>
              <td>Ricota, queijo, iogurte natural, conservas, pão artesanal</td>
              <td>Laticínios, Proteínas...</td>
            </tr>
            <tr>
              <td><strong>4 — Ultraprocessados</strong></td>
              <td>Muitos ingredientes, aditivos artificiais (emulsificantes, aromatizantes, corantes)</td>
              <td>Salgadinho, biscoito recheado, embutido, refrigerante, nugget</td>
              <td><strong>Industrializado</strong>, Fast Food, Doces, Bebidas</td>
            </tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Regra rápida: olhe a lista de ingredientes</S.H2>
        <S.Table>
          <thead>
            <tr><th>Lista de ingredientes</th><th>Categoria sugerida</th></tr>
          </thead>
          <tbody>
            <tr><td>1–3 ingredientes, sem aditivos (ex: "soro de leite, sal")</td><td>Laticínios / Proteínas → <strong>IND</strong></td></tr>
            <tr><td>Ingredientes com nomes técnicos: emulsificante, aromatizante, corante, estabilizante...</td><td>Industrializado → <strong>Nutri-Score</strong></td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Section>
        <S.H2>Exemplos concretos</S.H2>
        <S.Table>
          <thead>
            <tr><th>Alimento</th><th>NOVA</th><th>Categoria no app</th><th>Score</th></tr>
          </thead>
          <tbody>
            <tr><td>Ricota Atilatte</td><td>3</td><td>Laticínios</td><td>IND</td></tr>
            <tr><td>Queijo minas frescal</td><td>3</td><td>Laticínios</td><td>IND</td></tr>
            <tr><td>Iogurte natural integral</td><td>3</td><td>Laticínios</td><td>IND</td></tr>
            <tr><td>Presunto cozido</td><td>4</td><td>Industrializado</td><td>Nutri-Score</td></tr>
            <tr><td>Doritos Queijo Nacho</td><td>4</td><td>Industrializado</td><td>Nutri-Score</td></tr>
            <tr><td>Pão de forma tradicional</td><td>4</td><td>Industrializado</td><td>Nutri-Score</td></tr>
            <tr><td>Macarrão integral (apenas sêmola)</td><td>3</td><td>Cereais</td><td>IND</td></tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#e8f5e9">
          <strong>Dica:</strong> na dúvida, leia o rótulo. Se aparecer qualquer palavra como <em>emulsificante, aromatizante, corante, estabilizante, conservante, acidulante</em> ou similares, é ultraprocessado — use a categoria <strong>Industrializado</strong>.
        </S.Callout>
      </S.Section>
    </S.ArticleWrapper>
  );
}

function ArticleManga() {
  const varieties = ['Tommy Atkins', 'Palmer', 'Haden', 'Kent'];

  const macros = [
    { nutriente: 'Energia (kcal)',   values: [130,  122,  126,  120],  mode: null  },
    { nutriente: 'Carboidratos (g)', values: [34.0, 31.8, 32.8, 31.2], mode: null  },
    { nutriente: 'Açúcares (g)',     values: [29.6, 27.4, 29.0, 28.0], mode: 'min' },
    { nutriente: 'Fibras (g)',       values: [3.6,  1.8,  2.8,  1.6],  mode: 'max' },
    { nutriente: 'Proteínas (g)',    values: [1.0,  1.2,  1.0,  0.8],  mode: 'max' },
    { nutriente: 'Gorduras (g)',     values: [0.5,  0.8,  0.5,  0.4],  mode: null  },
  ];

  const vitamins = [
    { vitamina: 'Vitamina C (mg)',    values: [73,   64,   86,   78],   idr: '75–90'  },
    { vitamina: 'Vitamina A (µg RE)', values: [108,  96,   118,  88],   idr: '700–900'},
    { vitamina: 'Vitamina E (mg)',    values: [1.8,  1.6,  2.0,  1.6],  idr: '15'     },
    { vitamina: 'Vitamina K (µg)',    values: [8.4,  6.0,  6.4,  5.6],  idr: '90–120' },
    { vitamina: 'Folato — B9 (µg)',   values: [28,   24,   30,   22],   idr: '400'    },
    { vitamina: 'Vitamina B6 (mg)',   values: [0.24, 0.20, 0.22, 0.18], idr: '1,3'    },
  ];

  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Variedades de Manga: comparativo nutricional por 200 g</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Frutas', 'Manga', 'Vitaminas', 'Comparativo'].map(t => <S.Tag key={t}>{t}</S.Tag>)}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>Por que o tipo de manga importa?</S.H2>
        <S.P>
          As variedades modernas de manga não surgiram por acaso — foram criadas por <strong>seleção e hibridização</strong> ao longo do século XX para atender às exigências do mercado: casca resistente ao transporte, aparência atraente e sabor mais adocicado. O resultado prático é que as variedades comerciais foram ficando cada vez mais doces e com <strong>menos fibras</strong> do que as variedades ancestrais. A Haden (1910) foi a primeira cultivar florida de grande impacto; a Tommy Atkins cresceu de uma de suas sementes e foi selecionada não pelo sabor, mas pela dureza e longa vida de prateleira; a Kent e a Palmer vieram depois, com menos fibras e polpa mais cremosa — exatamente o que o mercado pedia.
        </S.P>
        <S.P>
          O Brasil é um dos maiores produtores mundiais de manga, mas a fruta que chega ao prato raramente é identificada pela variedade. Tommy Atkins, Palmer, Haden e Kent têm perfis nutricionais distintos — diferenças que vão de fibras a vitamina C — e entender essas diferenças ajuda a escolher melhor.
        </S.P>
        <S.P>
          Os valores abaixo correspondem a <strong>200 g de polpa</strong> (aproximadamente meia manga grande), com base em dados do USDA e TACO.
        </S.P>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Perfil das variedades</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Variedade</th>
              <th>Origem</th>
              <th>Destaque</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Tommy Atkins</strong></td>
              <td>EUA (Flórida, anos 1940)</td>
              <td>A mais comercializada do mundo — resistente ao transporte, polpa fibrosa</td>
            </tr>
            <tr>
              <td><strong>Palmer</strong></td>
              <td>EUA, cultivada no Brasil</td>
              <td>A favorita dos brasileiros: cremosa, menos fibras, longa vida útil</td>
            </tr>
            <tr>
              <td><strong>Haden</strong></td>
              <td>EUA (Flórida, 1910)</td>
              <td>Mãe da Tommy Atkins — aroma intenso e maior vitamina C entre as quatro</td>
            </tr>
            <tr>
              <td><strong>Kent</strong></td>
              <td>EUA (Flórida, anos 1940)</td>
              <td>A menos fibrosa de todas — muito suculenta, ideal para sucos e smoothies</td>
            </tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Macronutrientes — 200 g de polpa</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Nutriente</th>
              {varieties.map(v => <th key={v}>{v}</th>)}
            </tr>
          </thead>
          <tbody>
            {macros.map(row => {
              const best = row.mode === 'max' ? Math.max(...row.values)
                         : row.mode === 'min' ? Math.min(...row.values)
                         : null;
              return (
                <tr key={row.nutriente}>
                  <td>{row.nutriente}</td>
                  {row.values.map((v, i) => (
                    <td key={i} style={best !== null && v === best ? { fontWeight: 700, color: '#2e7d32' } : undefined}>
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </S.Table>
        <S.Callout>
          Os valores em <strong style={{ color: '#2e7d32' }}>verde</strong> indicam o melhor resultado para cada nutriente: máximo para fibras e proteínas, mínimo para açúcares. Tommy Atkins lidera em fibras (3,6 g) — boa para saciedade. Kent e Palmer, com menos fibras, são mais fáceis de digerir.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Vitaminas — 200 g de polpa</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Vitamina</th>
              {varieties.map(v => <th key={v}>{v}</th>)}
              <th>IDR adulto</th>
            </tr>
          </thead>
          <tbody>
            {vitamins.map(row => {
              const best = Math.max(...row.values);
              return (
                <tr key={row.vitamina}>
                  <td>{row.vitamina}</td>
                  {row.values.map((v, i) => (
                    <td key={i} style={v === best ? { fontWeight: 700, color: '#2e7d32' } : undefined}>
                      {v}
                    </td>
                  ))}
                  <td style={{ color: '#888' }}>{row.idr}</td>
                </tr>
              );
            })}
          </tbody>
        </S.Table>
        <S.Callout $color="#e8f5e9">
          <strong>Vitamina C:</strong> Haden lidera com 86 mg por 200 g — cobre 100% da IDR feminina (75 mg) e 95% da masculina (90 mg). Kent (78 mg) e Tommy (73 mg) ficam próximas. Palmer, com 64 mg, é a mais baixa entre as quatro.
        </S.Callout>
        <S.Callout $color="#e3f2fd">
          <strong>Vitamina A:</strong> Haden lidera com 118 µg RE (13–17% da IDR), seguida de Tommy com 108 µg. O betacaroteno responsável pela cor laranja da polpa atua como antioxidante e pró-vitamina A — quanto mais intensa a cor, maior a concentração disponível.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Qual variedade escolher?</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Objetivo</th>
              <th>Melhor escolha</th>
              <th>Por quê</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Maior dose de vitamina C</td>
              <td><strong>Haden</strong></td>
              <td>86 mg por 200 g — cobre praticamente toda a IDR diária</td>
            </tr>
            <tr>
              <td>Mais fibras e saciedade</td>
              <td><strong>Tommy Atkins</strong></td>
              <td>3,6 g de fibras, maior entre as quatro</td>
            </tr>
            <tr>
              <td>Digestão fácil</td>
              <td><strong>Kent</strong></td>
              <td>Menos fibras e sem fios na polpa</td>
            </tr>
            <tr>
              <td>Sabor equilibrado e disponibilidade</td>
              <td><strong>Palmer</strong></td>
              <td>A mais vendida no Brasil, safra de novembro a março</td>
            </tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#fff9c4">
          Na prática, todas as variedades são excelentes fontes de vitamina C, betacaroteno e potássio — com diferenças de 10–20% entre si. O fator que mais impacta o valor nutricional não é a variedade, mas o <strong>ponto de maturação</strong>: mangas mais maduras têm mais açúcar e mais betacaroteno biodisponível.
        </S.Callout>
      </S.Section>
    </S.ArticleWrapper>
  );
}

/* ============================================================
   Decocção Article
   ============================================================ */

interface DecocElement {
  name: string;
  latin: string;
  part: string;
  benefits: string;
  time: string;
  note?: string;
}

interface DecocCategory {
  category: string;
  icon: string;
  description: string;
  elements: DecocElement[];
}

const DECOC_CATEGORIES: DecocCategory[] = [
  {
    category: 'Raízes',
    icon: '🌿',
    description: 'A parte mais dura da planta — exige fervura prolongada para liberar os compostos ativos. Proporção típica: 1–2 col. sopa por 500 ml, 20–40 min.',
    elements: [
      { name: 'Gengibre', latin: 'Zingiber officinale', part: 'Rizoma fresco ou seco', benefits: 'Anti-inflamatório, digestivo, antiemético, termogênico', time: '10–15 min', note: 'Cortar em rodelas finas acelera a extração. Combina bem com canela e cúrcuma.' },
      { name: 'Cúrcuma', latin: 'Curcuma longa', part: 'Rizoma fresco ou em pó', benefits: 'Anti-inflamatório (curcumina), antioxidante, hepatoprotetor', time: '15–20 min', note: 'Adicionar pimenta-preta aumenta a biodisponibilidade da curcumina em ~2.000%.' },
      { name: 'Alcaçuz', latin: 'Glycyrrhiza glabra', part: 'Raiz seca', benefits: 'Expectorante, anti-inflamatório, gastroprotetor, adoçante natural', time: '15–20 min', note: 'Contraindicado em hipertensão — a glicirrizina retém sódio. Limite: 3–5 g/dia.' },
      { name: 'Valeriana', latin: 'Valeriana officinalis', part: 'Raiz e rizoma secos', benefits: 'Sedativo suave, ansiolítico, melhora a qualidade do sono', time: '15 min', note: 'Eficácia acumulativa — efeito pleno após 2–4 semanas de uso regular.' },
      { name: 'Equinácea', latin: 'Echinacea purpurea / angustifolia', part: 'Raiz seca', benefits: 'Imunoestimulante, antiviral, reduz duração de resfriados', time: '20–25 min', note: 'Usar no início dos sintomas por no máximo 10 dias. Evitar em doenças autoimunes.' },
      { name: 'Astragalus', latin: 'Astragalus membranaceus', part: 'Raiz seca em fatias', benefits: 'Adaptógeno, imunomodulador, antienvelhecimento (telômeros)', time: '30–40 min', note: 'Raiz muito dura — fervura longa é essencial. Popular na medicina chinesa como Huang Qi.' },
      { name: 'Garra-do-diabo', latin: 'Harpagophytum procumbens', part: 'Raiz secundária seca', benefits: 'Anti-inflamatório articular, analgésico, reduz dor lombar', time: '20–30 min', note: 'Contraindicado em úlceras gástricas (estimula secreção ácida). Origem: sul da África.' },
      { name: 'Bardana', latin: 'Arctium lappa', part: 'Raiz fresca ou seca', benefits: 'Depurativo, diurético, antimicrobiano, melhora acne e psoríase', time: '20 min', note: 'Muito comum na fitoterapia brasileira para "purificar o sangue". Também consumida como alimento no Japão (gobo).' },
      { name: 'Angélica', latin: 'Angelica archangelica', part: 'Raiz seca', benefits: 'Carminativa, digestiva, espasmolítica, expectorante', time: '15–20 min', note: 'Fotossensibilizante — evitar exposição solar após uso prolongado. Contraindicada na gravidez.' },
      { name: 'Eleutero', latin: 'Eleutherococcus senticosus', part: 'Raiz seca', benefits: 'Adaptógeno, reduz fadiga, melhora performance cognitiva e física', time: '25–30 min', note: 'Chamado de "ginseng siberiano" (sem ser ginseng verdadeiro). Não usar por mais de 3 meses sem pausa.' },
      { name: 'Dente-de-leão', latin: 'Taraxacum officinale', part: 'Raiz torrada ou seca', benefits: 'Colerético, diurético, depurativo hepático, prebiótico (inulina)', time: '15–20 min', note: 'A raiz torrada faz um chá com aroma similar ao café — usada como substituto sem cafeína.' },
      { name: 'Marapuama', latin: 'Ptychopetalum olacoides', part: 'Raiz e casca', benefits: 'Tônico nervoso, afrodisíaco, estimulante cognitivo, anti-fadiga', time: '30–40 min', note: 'Planta nativa da Amazônia, usada há séculos por povos indígenas. Também chamada de "potency wood".' },
    ],
  },
  {
    category: 'Cascas',
    icon: '🪵',
    description: 'Cascas de tronco e galhos contêm taninos, alcaloides e óleos essenciais em concentração alta. Proporção: 1–2 col. sopa por 500 ml, 20–35 min.',
    elements: [
      { name: 'Canela-do-ceilão', latin: 'Cinnamomum verum', part: 'Casca em pau ou em raspas', benefits: 'Hipoglicemiante, digestiva, antimicrobiana, carminativa, termogênica', time: '15–20 min', note: 'Preferir canela-do-ceilão (C. verum) à canela-da-china (C. cassia) — a cassia tem mais cumarina, hepatotóxica em doses altas.' },
      { name: 'Pau-d\'arco / Ipê-roxo', latin: 'Tabebuia impetiginosa', part: 'Casca interna (alburno)', benefits: 'Antifúngico, antimicrobiano, imunoestimulante, anti-inflamatório', time: '20–30 min', note: 'Planta nativa da América do Sul. A casca interna (alburno) é a parte medicinal — evitar a externa.' },
      { name: 'Salgueiro-branco', latin: 'Salix alba', part: 'Casca seca', benefits: 'Analgésico (salicina = precursor da aspirina), anti-inflamatório, antipirético', time: '20–30 min', note: 'Contraindicado em alergia à aspirina e em crianças (risco de síndrome de Reye). A salicina tem efeito mais suave e prolongado que o ácido acetilsalicílico.' },
      { name: 'Angico', latin: 'Anadenanthera colubrina', part: 'Casca do tronco', benefits: 'Expectorante, anti-inflamatório, cicatrizante, balsâmico', time: '15–20 min', note: 'Muito usado na medicina popular do Nordeste brasileiro. Rico em taninos.' },
      { name: 'Catuaba', latin: 'Trichilia catigua / Erythroxylum catuaba', part: 'Casca', benefits: 'Estimulante do sistema nervoso, afrodisíaco, antidepressivo leve', time: '20–30 min', note: 'Existem várias espécies vendidas como "catuaba" no Brasil. A Trichilia catigua é a espécie com mais evidências científicas.' },
      { name: 'Espinheiro-branco', latin: 'Crataegus monogyna / laevigata', part: 'Casca e galhos jovens', benefits: 'Cardiotônico, reduz pressão arterial, antiarrítmico leve, ansiolítico', time: '20–25 min', note: 'Uso cardiovascular bem documentado na medicina europeia. Não suspender medicamentos cardíacos sem orientação médica.' },
      { name: 'Olmo-escorregadio', latin: 'Ulmus rubra', part: 'Casca interna em pó', benefits: 'Demulcente, gastroprotetor, anti-inflamatório gastrointestinal, tosse seca', time: '10–15 min', note: 'A mucilagem se libera com temperatura moderada — não ferver excessivamente. Muito usado para gastrite e refluxo.' },
      { name: 'Uncaria (Unha-de-gato)', latin: 'Uncaria tomentosa', part: 'Casca', benefits: 'Anti-inflamatório, imunomodulador, antiviral, antiartrítico', time: '30–40 min', note: 'Planta da Amazônia peruana. Rica em alcaloides oxindólicos. Contraindicada na gravidez e durante transplantes.' },
    ],
  },
  {
    category: 'Sementes',
    icon: '🌱',
    description: 'Sementes duras precisam de fervura para liberar óleos voláteis e compostos fenólicos. Macerar ou levemente amassar antes de decoctar acelera a extração.',
    elements: [
      { name: 'Cardamomo', latin: 'Elettaria cardamomum', part: 'Cápsulas e sementes', benefits: 'Carminativo, digestivo, antioxidante, antimicrobiano, afrodisíaco', time: '10–12 min', note: 'Amassar levemente as cápsulas antes de adicionar à água para abrir o aroma. Uma das especiarias mais caras do mundo.' },
      { name: 'Feno-grego', latin: 'Trigonella foenum-graecum', part: 'Sementes inteiras ou trituradas', benefits: 'Hipoglicemiante, galactagogo (aumenta leite materno), anti-inflamatório, hipolipemiante', time: '15–20 min', note: 'Pode causar odor característico no suor e urina (solatona). Evitar em gravidez por estimular contrações.' },
      { name: 'Erva-doce (sementes)', latin: 'Pimpinella anisum', part: 'Sementes', benefits: 'Carminativa, antiespasmódica, expectorante, galactagoga', time: '10–15 min', note: 'Diferente do funcho (Foeniculum vulgare) — similar em sabor, mas plantas distintas. Ambas servem para decocção.' },
      { name: 'Cominho', latin: 'Cuminum cyminum', part: 'Sementes', benefits: 'Digestivo, carminativo, antidiabético, antimicrobiano, anti-flatulência', time: '10–12 min', note: 'Torrar levemente as sementes antes da decocção intensifica o sabor e a extração dos terpenos.' },
      { name: 'Coentro (sementes)', latin: 'Coriandrum sativum', part: 'Sementes', benefits: 'Carminativo, digestivo, hipoglicemiante, ansiolítico leve, antioxidante', time: '10–15 min', note: 'As sementes têm perfil fitoquímico muito diferente das folhas frescas. Levemente amadeirado e cítrico.' },
      { name: 'Pimenta-preta', latin: 'Piper nigrum', part: 'Grãos inteiros ou quebrados', benefits: 'Digestiva, termogênica, aumenta biodisponibilidade de curcumina, antimicrobiana', time: '10–15 min', note: 'A piperina inibe enzimas hepáticas (CYP3A4) — pode elevar concentração de alguns medicamentos. Sempre combinar com cúrcuma.' },
      { name: 'Anis-estrelado', latin: 'Illicium verum', part: 'Estrelas secas com sementes', benefits: 'Expectorante, antiviral (shikimato → oseltamivir), carminativo, antimicrobiano', time: '15 min', note: 'Fonte original do ácido shikímico usado na síntese do Tamiflu. Não confundir com anis-estrelado japonês (Illicium anisatum), tóxico.' },
      { name: 'Guaraná', latin: 'Paullinia cupana', part: 'Semente em pó ou bastão', benefits: 'Estimulante (cafeína + teobromina), melhora foco, reduz fadiga, antioxidante', time: '10–15 min', note: 'Tem 2–3× mais cafeína que o café em peso. Contraindicado em hipertensão, arritmia e insônia.' },
    ],
  },
  {
    category: 'Rizomas e Bulbos',
    icon: '🧅',
    description: 'Estruturas subterrâneas ricas em óleos essenciais, amidos medicinais e alcaloides. Cortar em fatias finas antes da decocção.',
    elements: [
      { name: 'Galangal', latin: 'Alpinia galanga', part: 'Rizoma fresco ou seco', benefits: 'Digestivo, anti-inflamatório, antimicrobiano, antiemético, carminativo', time: '15–20 min', note: 'Prima do gengibre, muito usada na culinária e medicina do Sudeste Asiático. Sabor mais picante e amadeirado que o gengibre.' },
      { name: 'Cálamo-aromático', latin: 'Acorus calamus', part: 'Rizoma seco', benefits: 'Digestivo, calmante, anticonvulsivante leve, expectorante', time: '15–20 min', note: 'A variedade com 4 cromossomos (tetraploide, típica da Índia) contém β-asarona, potencialmente carcinogênica. Usar com cautela e por períodos curtos.' },
      { name: 'Açafrão-da-terra (Cúrcuma)', latin: 'Curcuma longa', part: 'Rizoma (ver também em Raízes)', benefits: 'Anti-inflamatório (curcumina), antioxidante, hepatoprotetor', time: '15–20 min', note: 'Classificado tanto como raiz quanto como rizoma. O rizoma fresco é mais aromático que o pó seco.' },
    ],
  },
  {
    category: 'Frutas e Cálices Secos',
    icon: '🍒',
    description: 'Cálices, bagas e frutos secos liberam antocianinas, vitamina C e ácidos orgânicos com fervura curta a moderada. Temperatura alta demais destrói alguns compostos.',
    elements: [
      { name: 'Hibisco', latin: 'Hibiscus sabdariffa', part: 'Cálices secos', benefits: 'Anti-hipertensivo, diurético, hepatoprotetor, rico em antocianinas e vitamina C', time: '10–15 min', note: 'Estudos clínicos mostram redução de 7–10 mmHg na pressão sistólica. Pode interagir com hidroxicloroquina.' },
      { name: 'Sabugueiro (frutos)', latin: 'Sambucus nigra', part: 'Bagas maduras frescas ou secas', benefits: 'Antiviral, imunoestimulante, anti-inflamatório, rico em antocianinas', time: '15–20 min', note: 'NUNCA usar bagas cruas ou ramos — contêm sambunigrina (cianogênica). Fervura destrói a toxina. Sementes devem ser coadas.' },
      { name: 'Espinheiro (frutos)', latin: 'Crataegus monogyna', part: 'Frutos (maçãs vermelhas) secos', benefits: 'Cardiotônico, vasodilatador coronariano, ansiolítico, antioxidante', time: '20–25 min', note: 'Os frutos e as flores têm ação complementar. Uso cardíaco bem documentado na Europa.' },
      { name: 'Rosa-mosqueta', latin: 'Rosa canina', part: 'Quadris (pseudo-frutos) secos', benefits: 'Rico em vitamina C (20× a laranja), anti-inflamatório, antioxidante, imunoestimulante', time: '15–20 min', note: 'Coar bem — as sementes têm pelos irritantes. A vitamina C é parcialmente destruída acima de 90°C.' },
      { name: 'Amora-preta', latin: 'Morus nigra', part: 'Frutos e galhos', benefits: 'Antipirética, antidiabética, hipolipemiante, antioxidante', time: '15–20 min', note: 'As folhas da amoreira também são usadas para diabetes tipo 2 (inibição da α-glucosidase).' },
      { name: 'Schisandra', latin: 'Schisandra chinensis', part: 'Bagas secas', benefits: 'Adaptógeno, hepatoprotetor, melhora performance cognitiva, antifadiga', time: '20–25 min', note: 'Chamada "baya de los cinco sabores" — apresenta simultaneamente azedo, amargo, doce, picante e salgado. Muito usada na MTC.' },
    ],
  },
  {
    category: 'Madeiras e Paus',
    icon: '🪨',
    description: 'Fragmentos de madeira, galhos e nós de plantas medicinais. Exigem o maior tempo de fervura — entre 30 e 60 minutos.',
    elements: [
      { name: 'Lapacho / Pau-d\'arco', latin: 'Tabebuia impetiginosa', part: 'Cavacos da madeira interna', benefits: 'Antifúngico (lapachol, β-lapachona), antimicrobiano, imunoestimulante', time: '30–45 min', note: 'O cavacos (chips) de madeira são mais potentes que a casca em pó. Evitar em gravidez — pode ser abortivo em doses altas.' },
      { name: 'Sândalo', latin: 'Santalum album', part: 'Raspas e fragmentos', benefits: 'Anti-inflamatório urinário, antimicrobiano (cistite), calmante, antisséptico', time: '20–30 min', note: 'O sândalo branco indiano é protegido por lei — verificar procedência sustentável.' },
      { name: 'Guayaco', latin: 'Guaiacum officinale', part: 'Resina e madeira', benefits: 'Anti-inflamatório articular, diurético, depurativo, antirreumático', time: '30–40 min', note: 'Usado há séculos para artrite e gota na medicina europeia e indígena. Risco de hepatotoxicidade em uso crônico.' },
    ],
  },
  {
    category: 'Algas e Cogumelos Medicinais',
    icon: '🍄',
    description: 'Cogumelos medicinais são resistentes e exigem fervura prolongada para liberar beta-glucanos e polissacarídeos ativos.',
    elements: [
      { name: 'Reishi', latin: 'Ganoderma lucidum', part: 'Corpo de frutificação seco fatiado', benefits: 'Imunomodulador, adaptógeno, hepatoprotetor, anti-inflamatório, ansiolítico', time: '45–60 min', note: 'Sabor muito amargo. A decocção dupla (duas fervuras do mesmo material) é recomendada para máxima extração de triterpenóides.' },
      { name: 'Chaga', latin: 'Inonotus obliquus', part: 'Esclerótico seco fragmentado', benefits: 'Antioxidante (ORAC altíssimo), imunomodulador, adaptógeno, anti-inflamatório', time: '30–60 min', note: 'Parasita de bétulas — não é um cogumelo convencional. Pode interferir com anticoagulantes (rico em beta-glucanos).' },
      { name: 'Shiitake', latin: 'Lentinula edodes', part: 'Cogumelo seco inteiro ou em fatias', benefits: 'Imunomodulador (lentinana), hipolipemiante, antiviral, vitamina D2', time: '20–30 min', note: 'Os talos são mais ricos em polissacarídeos que os chapéus — incluir na decocção.' },
      { name: 'Juba-de-leão', latin: 'Hericium erinaceus', part: 'Corpo de frutificação seco', benefits: 'Neuroprotetor (NGF), melhora memória e foco, anti-inflamatório intestinal', time: '20–30 min', note: 'Uma das poucas substâncias naturais que estimula o fator de crescimento nervoso (NGF). Pesquisado para Alzheimer e neuropatia.' },
    ],
  },
];

function ArticleDecocao() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Decocção: elementos, técnica e usos</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Chás', 'Fitoterapia', 'Raízes', 'Cascas', 'Cogumelos', 'Adaptógenos'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>O que é decocção?</S.H2>
        <S.P>
          Decocção é o método de preparo em que as partes <strong>duras</strong> de uma planta — raízes, cascas, sementes, rizomas e madeiras — são <strong>fervidas em água</strong> por tempo prolongado para extrair compostos ativos que não se solubilizam com o simples contato com água quente.
        </S.P>
        <S.P>
          É a técnica indicada quando a matéria-prima é resistente o suficiente para suportar a fervura sem destruir seus princípios medicinais. Folhas, flores e ervas delicadas — que perdem os compostos voláteis com o calor excessivo — são mais bem preparadas por <strong>infusão</strong> (água quente sem fervura).
        </S.P>
        <S.Table>
          <thead>
            <tr><th>Critério</th><th>Decocção</th><th>Infusão</th></tr>
          </thead>
          <tbody>
            <tr><td>Temperatura</td><td>90–100 °C (fervura)</td><td>70–90 °C (água quente)</td></tr>
            <tr><td>Tempo</td><td>10–60 minutos</td><td>3–10 minutos</td></tr>
            <tr><td>Partes da planta</td><td>Raízes, cascas, sementes, rizomas, madeiras, cogumelos</td><td>Folhas, flores, partes aéreas</td></tr>
            <tr><td>Por quê</td><td>Partes duras exigem mais energia para liberar compostos</td><td>Compostos voláteis evaporam com fervura</td></tr>
            <tr><td>Exemplos</td><td>Gengibre, canela, bardana, reishi</td><td>Camomila, hortelã, melissa, lavanda</td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Como fazer uma decocção</S.H2>
        <S.Table>
          <thead>
            <tr><th>Passo</th><th>O que fazer</th><th>Por quê</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>1. Preparar</strong></td><td>Cortar raízes em fatias, esmagar sementes, quebrar cascas em pedaços</td><td>Aumenta a superfície de contato com a água</td></tr>
            <tr><td><strong>2. Proporção</strong></td><td>1–2 colheres de sopa (5–10 g) por 500 ml de água fria</td><td>Concentração padrão para uso medicinal diário</td></tr>
            <tr><td><strong>3. Partir do frio</strong></td><td>Adicionar o material à água fria e levar ao fogo junto</td><td>Extrai mais compostos do que adicionar à água quente</td></tr>
            <tr><td><strong>4. Ferver</strong></td><td>Levar à fervura e reduzir para fogo baixo</td><td>Fervura suave evita evaporação excessiva</td></tr>
            <tr><td><strong>5. Tempo</strong></td><td>Manter por 15–45 minutos conforme o material (ver tabelas abaixo)</td><td>Cada material tem um tempo ideal de extração</td></tr>
            <tr><td><strong>6. Coar</strong></td><td>Coar ainda quente e armazenar em vidro por até 24h</td><td>Evita fermentação e contaminação</td></tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#e8f5e9">
          <strong>Decocção dupla (dupla extração):</strong> usada para cogumelos medicinais como reishi e chaga. Ferve-se o material duas vezes — a primeira extração libera polissacarídeos hidrossolúveis; a segunda, com álcool ou fervura mais longa, libera triterpenóides lipossolúveis. As duas extrações são combinadas ao final.
        </S.Callout>
      </S.Section>

      <S.Divider />

      {DECOC_CATEGORIES.map(cat => (
        <S.Section key={cat.category}>
          <S.H2>{cat.icon} {cat.category}</S.H2>
          <S.P>{cat.description}</S.P>
          <S.Table>
            <thead>
              <tr>
                <th>Elemento</th>
                <th>Nome científico</th>
                <th>Parte usada</th>
                <th>Benefícios principais</th>
                <th>Tempo de decocção</th>
              </tr>
            </thead>
            <tbody>
              {cat.elements.map(el => (
                <>
                  <tr key={el.name}>
                    <td><strong>{el.name}</strong></td>
                    <td><em>{el.latin}</em></td>
                    <td>{el.part}</td>
                    <td>{el.benefits}</td>
                    <td>{el.time}</td>
                  </tr>
                  {el.note && (
                    <tr key={el.name + '-note'}>
                      <td colSpan={5} style={{ fontSize: '0.82em', color: '#666', background: '#fafafa', fontStyle: 'italic' }}>
                        ↳ {el.note}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </S.Table>
          <S.Divider />
        </S.Section>
      ))}

      <S.Section>
        <S.H2>Combinações clássicas</S.H2>
        <S.Table>
          <thead>
            <tr><th>Combinação</th><th>Elementos</th><th>Indicação</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Anti-inflamatória dourada</strong></td>
              <td>Cúrcuma + Gengibre + Pimenta-preta + Canela</td>
              <td>Dores articulares, inflamação crônica, recuperação pós-treino</td>
            </tr>
            <tr>
              <td><strong>Imunidade amazônica</strong></td>
              <td>Pau-d'arco + Equinácea + Astragalus</td>
              <td>Prevenção de infecções virais, pós-gripe, imunoestimulação</td>
            </tr>
            <tr>
              <td><strong>Sono e relaxamento</strong></td>
              <td>Valeriana + Espinheiro + Alcaçuz</td>
              <td>Insônia, ansiedade leve, tensão nervosa</td>
            </tr>
            <tr>
              <td><strong>Digestiva completa</strong></td>
              <td>Gengibre + Cardamomo + Erva-doce + Cominho</td>
              <td>Dispepsia, flatulência, digestão lenta, náusea</td>
            </tr>
            <tr>
              <td><strong>Adaptogênica andina</strong></td>
              <td>Astragalus + Eleutero + Schisandra</td>
              <td>Fadiga crônica, estresse, performance cognitiva e física</td>
            </tr>
            <tr>
              <td><strong>Cogumelos da longevidade</strong></td>
              <td>Reishi + Chaga + Juba-de-leão</td>
              <td>Imunomodulação, proteção neurológica, adaptação ao estresse</td>
            </tr>
            <tr>
              <td><strong>Cardiovascular</strong></td>
              <td>Espinheiro (frutos + casca) + Hibisco + Salgueiro</td>
              <td>Hipertensão leve, circulação, proteção cardíaca</td>
            </tr>
            <tr>
              <td><strong>Depurativa hepática</strong></td>
              <td>Dente-de-leão + Bardana + Alcaçuz</td>
              <td>Suporte hepático, pele, depuração</td>
            </tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Cuidados gerais</S.H2>
        <S.Callout $color="#ffcdd2">
          <strong>Plantas medicinais são biologicamente ativas.</strong> Consulte um profissional de saúde antes de usar decocções para condições médicas específicas, especialmente se você:
          <ul style={{ marginTop: 8, paddingLeft: 20 }}>
            <li>Usa medicamentos de uso contínuo (risco de interações)</li>
            <li>Está grávida ou amamentando</li>
            <li>Tem doenças hepáticas, renais ou autoimunes</li>
            <li>Pretende usar por mais de 3–4 semanas consecutivas</li>
          </ul>
        </S.Callout>
        <S.Table>
          <thead>
            <tr><th>Interação importante</th><th>Planta</th><th>Medicamento</th></tr>
          </thead>
          <tbody>
            <tr><td>Potencializa anticoagulação</td><td>Chaga, espinheiro, salgueiro</td><td>Warfarina, aspirina, heparinas</td></tr>
            <tr><td>Retém sódio / eleva pressão</td><td>Alcaçuz (dose alta)</td><td>Anti-hipertensivos</td></tr>
            <tr><td>Reduz glicemia (cautela com insulina)</td><td>Feno-grego, canela, amora</td><td>Insulina, hipoglicemiantes orais</td></tr>
            <tr><td>Estimula sistema imune (cuidado em autoimunes)</td><td>Equinácea, astragalus</td><td>Imunossupressores (transplantados, lúpus)</td></tr>
            <tr><td>Inibe CYP3A4 (eleva nível de fármacos)</td><td>Pimenta-preta (piperina)</td><td>Estatinas, antifúngicos, antirretrovirais</td></tr>
          </tbody>
        </S.Table>
      </S.Section>
    </S.ArticleWrapper>
  );
}

function ArticleQuantities() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Como funciona a alteração de quantidade</S.ArticleTitle>
      <S.P><em>Regras de escalonamento proporcional de nutrientes</em></S.P>

      <S.Section>
        <S.H2>A lógica por trás do cálculo</S.H2>
        <S.P>
          Quando você altera a quantidade de um favorito, o food-calc <strong>recalcula todos os nutrientes proporcionalmente</strong>. A fórmula é simples:
        </S.P>
        <S.FormulaBox>
          ratio = novo número ÷ número original{'\n'}
          nutriente novo = nutriente original × ratio
        </S.FormulaBox>
        <S.P>
          O sistema extrai o número da string de quantidade e usa a unidade para garantir que a conversão seja válida. Se as unidades forem incompatíveis, o cálculo é bloqueado e uma mensagem de erro é exibida.
        </S.P>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Unidades reconhecidas e conversões automáticas</S.H2>
        <S.Table>
          <thead>
            <tr><th>Tipo</th><th>Unidades aceitas</th><th>Base interna</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Peso</strong></td><td>g, grama, gramas, kg, mg</td><td>gramas (g)</td></tr>
            <tr><td><strong>Volume</strong></td><td>ml, l, litro, litros, cl</td><td>mililitros (ml)</td></tr>
            <tr><td><strong>Contagem</strong></td><td>número puro, "1 unidade", "2 fatias", etc.</td><td>o número extraído</td></tr>
          </tbody>
        </S.Table>
        <S.P>
          Conversões dentro do mesmo tipo funcionam automaticamente: <code>100g → 200g</code> dobra os nutrientes; <code>0,5kg → 1kg</code> também.
        </S.P>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>O que funciona e o que não funciona</S.H2>
        <S.Table>
          <thead>
            <tr><th>Original</th><th>Novo</th><th>Resultado</th></tr>
          </thead>
          <tbody>
            <tr><td>100g</td><td>200g</td><td>✅ ratio 2× — correto</td></tr>
            <tr><td>100g</td><td>0,5kg</td><td>✅ ratio 5× — correto (500g ÷ 100g)</td></tr>
            <tr><td>200ml</td><td>1l</td><td>✅ ratio 5× — correto (1000ml ÷ 200ml)</td></tr>
            <tr><td>1</td><td>0,5</td><td>✅ ratio 0,5× — correto</td></tr>
            <tr><td>1</td><td>200g</td><td>❌ tipos incompatíveis — bloqueado</td></tr>
            <tr><td>100g</td><td>1</td><td>❌ tipos incompatíveis — bloqueado</td></tr>
            <tr><td>200ml</td><td>100g</td><td>❌ tipos incompatíveis — bloqueado</td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Como lidar com alimentos salvos por "unidade"</S.H2>
        <S.P>
          Alimentos buscados no Edamam frequentemente chegam com quantidade <strong>"1"</strong> (1 unidade inteira — ex: 1 abacaxi, 1 banana). Para esses alimentos, use sempre contagem como referência:
        </S.P>
        <S.Callout>
          Se o abacaxi está salvo como <strong>"1"</strong> (≈ 453 kcal por abacaxi inteiro), para registrar meio abacaxi use <strong>"0,5"</strong> — não "200g", pois isso seria interpretado como 200 abacaxis.
        </S.Callout>
        <S.P>
          A forma correta de registrar por peso é salvar uma nova quantidade com a mesma unidade: busque o alimento na aba <strong>Info Nutricional</strong> e favorite-o com a quantidade em gramas (ex: "100g").
        </S.P>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Invariância de unidade dentro do mesmo tipo</S.H2>
        <S.P>
          Qualquer alteração dentro do mesmo tipo de unidade é segura. O sistema normaliza internamente — você pode mudar de <code>g</code> para <code>kg</code> sem perda de precisão, pois ambos são convertidos para gramas antes de calcular o ratio.
        </S.P>
      </S.Section>
    </S.ArticleWrapper>
  );
}

function renderArticleBySlug(slug: string) {
  switch (slug) {
    case 'nutriscore': return <ArticleNutriScore />;
    case 'ind': return <ArticleIND />;
    case 'nova': return <ArticleNOVA />;
    case 'vitaminas': return <ArticleVitamins />;
    case 'estrutura-quimica-vitaminas': return <ArticleVitaminStructures />;
    case 'macrominerais': return <ArticleMacrominerais />;
    case 'microminerais': return <ArticleMicrominerais />;
    case 'manga': return <ArticleManga />;
    case 'quantidades': return <ArticleQuantities />;
    case 'decocao': return <ArticleDecocao />;
    default: return null;
  }
}

function Articles() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const articleContent = slug ? renderArticleBySlug(slug) : null;

  if (articleContent) {
    return (
      <div>
        <S.BackButton onClick={() => navigate('/artigos')}>
          ← Todos os artigos
        </S.BackButton>
        <div style={{ marginTop: 20 }}>
          {articleContent}
        </div>
      </div>
    );
  }

  return (
    <S.Container>
      <S.ArticleGrid>
        {ARTICLES.map(a => (
          <S.ArticleCard key={a.id} onClick={() => navigate(`/artigos/${a.slug}`)}>
            <S.CardHeader>
              <S.CardIcon>{a.icon}</S.CardIcon>
              <S.CardMeta>
                <S.CardTitle>{a.title}</S.CardTitle>
                <S.CardReadTime>{a.readTime} de leitura</S.CardReadTime>
              </S.CardMeta>
            </S.CardHeader>
            <S.CardDescription>{a.description}</S.CardDescription>
            <S.TagRow>
              {a.tags.map(t => <S.Tag key={t}>{t}</S.Tag>)}
            </S.TagRow>
            <S.CardArrow>Ler artigo →</S.CardArrow>
          </S.ArticleCard>
        ))}
      </S.ArticleGrid>
    </S.Container>
  );
}

export default Articles;
