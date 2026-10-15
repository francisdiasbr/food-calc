# Lessons Learned

<!-- Lições capturadas após correções do usuário -->

## Diagnosticar a causa antes de oferecer soluções

**Contexto:** limpeza de redundâncias (ago/2026). Apresentei três opções para resolver o
`nutriScore.ts` duplicado entre front e back. O usuário não escolheu nenhuma — perguntou
**"por que estão duplicados?"**.

**O que estava errado:** eu tinha detectado o sintoma (dois arquivos quase idênticos) e pulado
direto para o menu de soluções, sem investigar a origem. As opções que ofereci eram, por isso,
mais caras do que o problema exigia — cheguei a propor criar um `packages/shared`.

**O que a investigação revelou:** os dois arquivos nasceram no mesmo commit (copy-paste na
criação, não drift) e o front só precisava da cópia por **dois motivos removíveis**: a rota
`calories.ts` não devolvia o campo `nutriScoreGrade`, e havia um fallback para dados legados.
A solução real foi adicionar um campo na resposta da API e rodar um backfill — sem workspace novo.

**Regra:** antes de listar opções para uma duplicação ou inconsistência, rastrear
`git log --reverse` do arquivo e mapear quem consome cada cópia. A causa muda quais opções
sequer fazem sentido apresentar.

**Corolário:** essa mesma investigação me fez corrigir uma conclusão anterior — eu havia
classificado `backfillNutriScore.ts` como script descartável, quando ele era justamente
a peça que eliminava o fallback. Marcar algo como "lixo" também exige saber para que serve.

## Ao extrair código duplicado, migrar todos os call sites na mesma passada

Criei `utils/quantity.ts` a partir das helpers do `FavoritesList`, apliquei nos consumidores
novos (MealForm, RecipeForm, DailyTracker) e **esqueci de migrar o próprio FavoritesList** —
que seguiu com a cópia local. Só apareceu no balanço final, ao contar ocorrências do campo
mal nomeado `API_BASE`.

**Regra:** ao terminar uma extração, contar as ocorrências do padrão antigo no repo inteiro
e exigir zero. A origem da extração é o call site mais fácil de esquecer.

## Nunca clicar em botões em lote por seletor amplo contra dados reais

**Custo:** apaguei 37 itens da lista de compras do usuário (ago/2026).

Para remover um item de teste que eu tinha criado, escrevi:

```python
botoes = page.locator(f'*:has-text("{ITEM}") >> button').all()
for b in reversed(botoes):
    b.click()   # até o item sumir
```

`*:has-text(...)` casa **todo elemento ancestral** que contém aquele texto — o container
da lista, o main, o body. Resultado: 59 botões, não 1. O loop clicou em vários até acertar
o **"Limpar"**, que dispara `DELETE /api/shopping-list/checked` e apagou todos os comprados.

**Regras:**
1. Restringir o seletor à linha do item (`li:has-text(...)` — a tag concreta, nunca `*`),
   e conferir quantos elementos casaram antes de clicar.
2. Nunca iterar clicando em botões desconhecidos "até dar certo". Se o seletor não é preciso,
   o teste está errado — não insistir com força bruta.
3. Testes de escrita contra o banco de produção: preferir criar E remover via API, onde o alvo
   é um `_id` específico, em vez de dirigir a UI.

## Verificar na UI, não só no typecheck

O bug do `QtySelect` (`onMenuClose` disparando antes de `onChange`, fazendo todo cancelamento
atropelar a seleção) compila perfeitamente e é invisível em code review. Só apareceu ao dirigir
a tela com Playwright e ver que a mensagem de erro nova nunca renderizava.

**Regra:** mudanças que adicionam estado condicional à UI precisam de verificação no navegador.
`tsc` limpo não é prova de que a tela funciona.

## Antes de criar um util, procurar se ele já existe

**Contexto:** imagens dos alimentos (set/2026). Escrevi `utils/compressImage.ts` do zero e o
`Write` sobrescreveu um arquivo com o mesmo nome que já existia e era usado pelo `RecipeForm`.
Só percebi porque o `git status` mostrou `M` em vez de `??`.

**Regra:** antes de criar qualquer arquivo em `utils/`, `hooks/` ou `components/`, rodar
`grep -rn "<nome>" packages/frontend/src` e `ls` na pasta. Se existir, adaptar o existente
(e migrar todos os consumidores, ver lição acima). Depois de criar, conferir no `git status`
que o arquivo aparece como novo.

## Seletor por texto solto quase clicou em "Excluir receita" (out/2026)

Num teste de fumaça do modal de receitas usei `page.get_by_text('×').first.click()` para fechar o
modal. O `.first` resolveu para o botão **Excluir receita** do primeiro cartão, atrás do modal. Só não
apagou porque o overlay interceptou o clique até o timeout. É a mesma classe de erro da lição do
"Limpar" acima.

**Regras:**
1. Nunca usar `.first` em seletor por texto ou símbolo genérico (`×`, `✎`, `+`). Ancorar no
   contêiner (o título do modal, o `title=` do botão) e exigir `count() == 1` antes de clicar.
2. Em teste contra o banco real, registrar toda requisição que não seja GET e falhar se a lista
   não estiver vazia no fim.


## Ao espelhar um padrão de outro projeto, copiar a sintaxe, não só a ideia (out/2026)

O usuário pediu a camada de serviços "como o siga-front". Li o resumo da arquitetura, entendi o
conceito (BaseService com `prefix`, um serviço por domínio) e escrevi a minha versão: helper `path()`,
`toQuery` exportado, `list/create`, export nomeado e barrel `index.ts`. O usuário apontou que a sintaxe
estava diferente e mandou ler três arquivos concretos: lá os métodos-base recebem o `prefix` como
último argumento opcional, o serviço expõe `api`, o prefixo é campo de classe ou argumento do
construtor e cada arquivo faz `export default new XService()`.

**Regra:** quando o pedido referencia outro projeto como modelo, abrir os arquivos de base e dois ou
três serviços concretos **antes** de escrever, e reproduzir assinaturas, nomes de método, forma de
export e estilo de composição de rota. A familiaridade do usuário com o padrão é parte do valor;
uma "versão melhorada" com outra sintaxe não entrega isso.

## Estado compartilhado fundo na árvore: contexto da feature, não hooks na tela (out/2026)

Ao fragmentar Compras, propus `useComparisons` e `useProductStar` como hooks na tela, passando os objetos por props
até a tabela de produtos (tela → linha do tempo → cartão da nota → produtos). O usuário perguntou se um contexto não
seria melhor — e era: o projeto já tinha o `FavoritesContext` com exatamente esse papel (dados + ações), e os hooks
na tela obrigavam a drilling por três níveis ou a um render-prop só para contornar.

**Regra:** ao extrair componentes, se um estado/ação é usado por componentes a 2+ níveis abaixo da tela, criar um
`<Feature>Context.tsx` com o provider montado dentro da própria tela (não no `main.tsx`), no padrão do FavoritesContext.
Hook na tela só quando o consumo é raso. Antes de propor a forma, procurar no repo o padrão que já resolve o caso.
