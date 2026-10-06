import * as S from '../styles';

const IND_EXAMPLES = [
  { label: 'Folhas verdes (couve, espinafre)', score: 665, max: 1000, color: '#2e7d32' },
  { label: 'Legumes (brócolis, cenoura)', score: 355, max: 1000, color: '#7cb342' },
  { label: 'Frutas cítricas (laranja, morango)', score: 215, max: 1000, color: '#f9a825' },
  { label: 'Frutas calóricas (banana, abacate)', score: 42, max: 1000, color: '#ef6c00' },
  { label: 'Processados (pão, arroz)', score: 12, max: 1000, color: '#c62828' },
];

export function ArticleIND() {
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
