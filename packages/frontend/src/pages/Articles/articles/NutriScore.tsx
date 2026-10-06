import * as S from '../styles';

const NUTRI_SEGMENTS = [
  { grade: 'A', color: '#2e7d32', light: '#c8e6c9', label: 'Ótimo' },
  { grade: 'B', color: '#7cb342', light: '#dcedc8', label: 'Bom' },
  { grade: 'C', color: '#f9a825', light: '#fff9c4', label: 'Médio' },
  { grade: 'D', color: '#ef6c00', light: '#ffe0b2', label: 'Ruim' },
  { grade: 'E', color: '#c62828', light: '#ffcdd2', label: 'Péssimo' },
];

export function ArticleNutriScore() {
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
