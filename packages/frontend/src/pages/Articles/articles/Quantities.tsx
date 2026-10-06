import * as S from '../styles';

export function ArticleQuantities() {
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
