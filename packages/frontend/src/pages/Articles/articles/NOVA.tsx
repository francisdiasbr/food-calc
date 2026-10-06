import * as S from '../styles';

export function ArticleNOVA() {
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
