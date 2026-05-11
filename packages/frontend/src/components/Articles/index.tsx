import { useState } from 'react';
import * as S from './styles';

type ArticleId = 'nutriscore' | 'ind';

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
        {['Industrializado', 'Fast Food', 'Doces', 'Bebidas', 'Refinados'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

      <S.Section>
        <S.H2>O que é o Nutri-Score?</S.H2>
        <S.P>
          O Nutri-Score é um sistema de rotulagem nutricional frontal desenvolvido na Europa que classifica alimentos de <strong>A</strong> (mais saudável) a <strong>E</strong> (menos saudável). Ele foi criado para ajudar consumidores a comparar rapidamente o valor nutricional de produtos industrializados no ponto de venda.
        </S.P>
        <S.P>
          No food-calc, o Nutri-Score é aplicado automaticamente a alimentos das categorias <strong>Industrializado, Fast Food, Doces, Bebidas</strong> e <strong>Refinados</strong>.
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
          IND = ( Σ %IDR dos nutrientes-chave ÷ kcal ) × 100
        </S.FormulaBox>
        <S.P>
          Os percentuais da Ingestão Diária Recomendada (IDR) são calculados a partir dos valores brutos de cada nutriente — não dos valores arredondados do rótulo — garantindo que porções diferentes do mesmo alimento resultem no mesmo score.
        </S.P>
      </S.Section>

      <S.Section>
        <S.H2>Nutrientes utilizados (7 no total)</S.H2>
        <S.Table>
          <thead>
            <tr><th>Nutriente</th><th>IDR de referência</th><th>Por quê?</th></tr>
          </thead>
          <tbody>
            <tr><td>Vitamina A</td><td>900 mcg</td><td>Visão, imunidade, crescimento celular</td></tr>
            <tr><td>Vitamina C</td><td>90 mg</td><td>Antioxidante, colágeno, absorção de ferro</td></tr>
            <tr><td>Cálcio</td><td>1000 mg</td><td>Saúde óssea, contração muscular</td></tr>
            <tr><td>Ferro</td><td>18 mg</td><td>Transporte de oxigênio, prevenção de anemia</td></tr>
            <tr><td>Magnésio</td><td>400 mg</td><td>Função muscular, sistema nervoso, energia</td></tr>
            <tr><td>Fibra Alimentar</td><td>25 g</td><td>Saúde intestinal, saciedade, glicemia</td></tr>
            <tr><td>Potássio</td><td>3500 mg</td><td>Pressão arterial, função cardíaca</td></tr>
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

const ARTICLES = [
  {
    id: 'nutriscore' as ArticleId,
    icon: '🏷️',
    title: 'Nutri-Score',
    subtitle: 'Como classificar alimentos industrializados',
    description: 'Entenda o sistema europeu de pontuação nutricional A–E e como ele é calculado a partir de energia, gorduras saturadas, açúcares, sódio, fibras e proteínas.',
    tags: ['Industrializado', 'Fast Food', 'Doces', 'Bebidas'],
    readTime: '4 min',
  },
  {
    id: 'ind' as ArticleId,
    icon: '🥦',
    title: 'IND — Índice de Densidade Nutricional',
    subtitle: 'Como comparar alimentos in natura',
    description: 'Descubra como medir a concentração de vitaminas e minerais por caloria — o método ideal para diferenciar brócolis de banana ou espinafre de alface.',
    tags: ['In Natura', 'Frutas', 'Vegetais', 'Cereais'],
    readTime: '3 min',
  },
];

function Articles() {
  const [selected, setSelected] = useState<ArticleId | null>(null);

  if (selected) {
    return (
      <div>
        <S.BackButton onClick={() => setSelected(null)}>
          ← Todos os artigos
        </S.BackButton>
        <div style={{ marginTop: 20 }}>
          {selected === 'nutriscore' ? <ArticleNutriScore /> : <ArticleIND />}
        </div>
      </div>
    );
  }

  return (
    <S.Container>
      <S.ArticleGrid>
        {ARTICLES.map(a => (
          <S.ArticleCard key={a.id} onClick={() => setSelected(a.id)}>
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
