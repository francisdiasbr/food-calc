# Revisão pasta a pasta — backend/src/models (2026-10-13)

Regras: revisar interfaces, deduplicar redundâncias, props em ordem alfabética.

- [x] `shared.ts`: adicionar `Timestamps`, `FoodRecord`/`FoodRecordFields` (FavoriteFood + NutritionCache) e `Composition`/`CompositionFields` (Meal + Recipe)
- [x] Enums duplicados entre type e schema → array `as const` (DailyMeal, Profile, RecipeCategory), padrão já usado em Receipt
- [x] `ShoppingItem`: ganhar interface tipada e `timestamps`
- [x] `Receipt`: extrair `ReceiptProductSchema` e `ReceiptStore`
- [x] Ordenar props alfabeticamente em todos os arquivos
- [x] `tsc --noEmit` limpo

## Revisão
Feito.

# backend/src/routes (2026-10-13)

- [x] `utils/dates.ts` (`toISODate`, `toMonth`) substitui 3 cópias de formatação de data (credits, receipts, dailyMeals)
- [x] `ReceiptProduct`/`ReceiptStore` exportados do model; `services/nfeFetch.ts` e `priceCompare.ts` importam de lá (interface duplicada removida)
- [x] `dailyMeals` usa `MEAL_PERIODS` do model em vez de `PERIODS` local
- [x] `credits`, `shoppingList` e `receipts` (/compare, PATCH) passam pelo wrapper `handle`
- [x] `calories`: `toResponse` tipado com `Pick<FoodRecord, ...>`
- [x] Interfaces, PROJECTION, destructurings, `create()` e listas do `pickDefined` em ordem alfabética
- [x] `tsc --noEmit` limpo; todos os routers carregam

Feito.

# backend/src/services (2026-10-13)

- [x] `shared.ts` ganha `FoodNutrition` (food + quantity + nutrients) — usado por edamamApi, propagate e calories
- [x] `MEAL_CATEGORY` sai de `routes/meals.ts` para `models/Meal.ts`; propagate deixa de repetir o literal
- [x] nfeFetch: `toIssuedAt` e `isValidProduct` substituem código duplicado nos dois parsers
- [x] priceCompare: `getPricePerUnit` reusa `calcMatchedPPU` via `ppuLabel`; `BROWSER_HEADERS` único; `CompareResult` vazio montado uma vez
- [x] propagate: `PropagatedFavorite`/`Composition` locais viram `FoodNutrition`/`CompositionDoc` derivados de shared
- [x] Interfaces e literais em ordem alfabética (exceto `MEASURE_PT`, cuja ordem define o match parcial, e `NFE_ABBR`, agrupada por categoria)
- [x] `tsc --noEmit` limpo; equivalência de `getPricePerUnit` verificada em 63 casos

Feito.

# backend/src/utils (2026-10-13)

- [x] `nutrients.ts` ganha `findNutrient`, `nutrientValue` e `percentOfDv`; 13 cópias do `find(n => n.key === ...)` e do cálculo de %DV migradas (utils, services e scripts)
- [x] `NutrientDef` e as 42 definições de `NUTRIENT_DEFS` com props alfabéticas (ordem do array mantida — é a ordem de exibição)
- [x] `ChaveInfo` e `parseChave` em ordem alfabética
- [x] `tsc --noEmit` limpo; `scaleNutrients`, `sumNutrients`, `calculateScore`, `parseChave` e `extractChave` comparados com a versão do HEAD, saída idêntica

Feito.

# backend/src/scripts (2026-10-13)

- [x] `scripts/lib.ts` concentra o boilerplate: `.env`, `connectDb`/`disconnectDb`, `run(main)`, `APPLY` e a projeção `WITHOUT_IMAGES` (4 cópias de cada removidas)
- [x] `round()` duplicado em propagateFavorites e usdaFetch → `roundByMagnitude` em `utils/nutrients.ts`
- [x] matchUsda: `MACRO_SCALE` única, `Candidate` tipado, `describe()` no lugar dos dois console.log iguais
- [x] usdaApply: `export type { Nutrient }` sem consumidor removido; `ApplyOptions` extraída
- [x] `GRAMS_BY_FOOD` deixa de ser exportado (só `resolveAmount` é usado fora)
- [x] Interfaces e literais alfabéticos; tabela `ITEMS` (141 itens) reordenada por coluna e conferida idêntica à do HEAD
- [x] **Achado:** `tsconfig.json` exclui `src/scripts` — o `tsc` nunca checou os scripts. Corrigido um erro de tipo em matchUsda introduzido na passada de utils. Checagem feita com tsconfig temporário incluindo scripts.
- [x] `usda:propagate` em dry-run rodou contra o banco: 344 entradas, 20 receitas, 12 entradas de receita

Backend concluído e commitado (041b0f5).

# frontend/src raiz (2026-10-13)

- [x] `types.ts`: bases `FoodNutrition`, `NutriScoreFields` e `Composition` (espelho do backend); `Meal = Composition`, `Recipe extends Composition`
- [x] `PERIODS` como array `as const` em `types.ts`, `Period` derivado; cópia em `DailyTracker/constants.ts` removida
- [x] `nutrientDefs.ts`: `NutrientSection` tipada, `NUTRIENT_DEF_BY_KEY` substitui 4 buscas (`find`/`defMap`) em Home, Profile, NutritionEditor e ManualFoodForm; comentário apontava para arquivo do backend que não existe mais
- [x] Props alfabéticas em todas as interfaces, nas 42 definições e em `smiles-drawer.d.ts`
- [x] `tsc -b` (cobre todo o `src`, com `noUnusedLocals`) e `vite build` ok

Anotado para as próximas pastas:
- FavoritesList e SearchPanel traduzem `source` para rótulo com regras diferentes (o default de um é "Edamam", do outro "Claude")
- `TYPE_LABELS` de sugestão duplicado em DailyTracker/index e FoodAutocomplete
- ~~NutritionEditor calcula o %DV inline~~ resolvido na passada de utils

# frontend/src/utils (2026-10-13)

- [x] `utils/nutrients.ts` ganha `findNutrient`, `nutrientValue`, `percentOfDv` e `nutrientFromDef`; `getNutrient` substituído
- [x] Migrados 9 cálculos de %VD e 8 buscas de calorias em composition, DailyTracker, FavoritesList, SearchPanel, Home, HistoryChart, ManualFoodForm e NutritionEditor (só o acumulado sem arredondamento do DayChart fica de fora, de propósito)
- [x] `sumNutrients` sem os dois ramos quase iguais
- [x] adequacy: cor e trilho vivem em `ADEQUACY_LEVELS`; `levelOf` substitui os dois if-chains
- [x] api: `entryId(path)` no lugar de 4 `path.slice(...)`
- [x] dvTargets: `ACTIVITY_LEVELS`/`GOALS` como arrays `as const` (ordem dos selects), tipos derivados; `MacroSplit` tipada; `Object.assign(dvMap, macroTargets(...))` no lugar de 5 atribuições; Profile itera os arrays em vez de `Object.entries`
- [x] Props, Sets e literais em ordem alfabética
- [x] `tsc -b` e `vite build` ok; 512 comparações com a versão do HEAD (sum, withCurrentDv, scale, parseQuantity, calcRatio, computeDvMap em 48 perfis, adequação de -5% a 150%) idênticas

# frontend/src/hooks (2026-10-13)

- [x] useCrudList: `attempt()` concentra o limpa-erro/try/catch repetido em add, update e remove; o load reusa `place` em vez de repetir o sort
- [x] useToast aceita mensagem opcional (`show(text)`, `message`); FavoritesList troca o toast manual com `setTimeout` pelo hook
- [x] Options, retornos e literais de SuggestionItem em ordem alfabética
- [x] RecipeForm tem um listener de mousedown próprio, mas fecha em qualquer clique/scroll/resize — semântica diferente de `useClickOutside`, mantido
- [x] `tsc -b` ok; smoke test só leitura no dev server: /lista, /despensa (12 itens = API), /diario, /perfil (selects na ordem certa), /home, /alimentos, sem erro no console

# frontend: restante em uma rodada (2026-10-13)

Pastas pequenas feitas direto; `components` e `pages` divididos entre 6 agentes paralelos com escopos disjuntos.

- [x] constants: "Pães" fora da ordem alfabética; `SELECTABLE_CATEGORIES` ordenada por `localeCompare` em vez do índice fixo 20
- [x] chartNutrients, FavoritesContext, offline: chaves em ordem alfabética
- [x] Imports: desfeitas duas reordenações das passadas anteriores (a skill react-props-review proíbe)
- [x] components: `Composition` local → tipo de types.ts; ManualFoodForm usa `useToast`; ~100 props reordenadas
- [x] FavoritesList: `sourceLabel` unificado (default do SearchPanel passou de "Claude" para "Edamam"); `NutriScoreDisplay`; `selectedFav` calculado uma vez; `categoryOf`, `cancelAltQty`, `endPhoto`
- [x] DailyTracker/HistoryChart/Home: `TYPE_LABELS` único; `CHART_MODES`; `renderMicros` substitui blocos idênticos de vitaminas e minerais; `percentOfDv` no %VD que tinha escapado
- [x] Purchases: `STORES`/`PAYMENT_METHODS` `as const`; `parseDecimal`, `productKey`, `latestCredit`, `EMPTY_ITEM`, `InlineFormProps`
- [x] Articles: `ArticleTags`, `VitaminSection`, `SynergyTable`, `HowToReadCallout`, `ArticleLink`; registro carrega o componente (sai o switch); Fragment sem key corrigido; SSR idêntico ao HEAD nos 11 casos
- [x] Recipe/Meal/Stock/Shopping/Profile: `fillRecipeFields`; categorias da lista derivadas de `FOOD_CATEGORIES`; `ExpiryStatus`; `MACRO_ORDER`
- [x] Consolidação: `toggleInSet` (3 cópias, uma criada por agente) → `utils/sets.ts`; `GROUP_COLORS` fallback reusa "Outros"
- [x] Convenção única no JSX: props transientes ordenadas pelo nome, ignorando o `$`. Auditoria por AST: 0 fora de ordem em 1992 elementos JSX e 188 interfaces
- [x] `tsc -b` e `vite build` ok; 11 rotas + 10 artigos abertos com requisições não-GET bloqueadas, sem erro/aviso no console

## Pendências para decidir (não aplicadas)
- **Bug:** "+ Adicionar nutriente" no NutritionEditor não faz nada visível (grava `''`, a linha só aparece com valor truthy)
- **Bug potencial:** `useComposition` carrega com deps `[]` e normaliza pelo dvMap da hora — se o perfil chegar depois, totais ficam no VD padrão
- **Bug potencial:** troca de categoria no RecipeForm é otimista e engole o erro sem desfazer
- `key={i}` em listas com remoção (IngredientPicker, itens manuais de Purchases)
- Elementos clicáveis sem `role` (CustomSelect.Option, ArticleLink, ArticleCard)
- Helpers compartilhados sugeridos: linha "dd/mm" de %VD por dia (Home + HistoryChart), data curta "dd/mm", `readAsDataUrl` exportável
- `$future` do `WeekDayBtn` nunca é passado (CSS morto); `subtitle` dos artigos nunca exibido

Revisão pasta a pasta concluída (backend + frontend).

# Camada de serviços no frontend (2026-10-14)

Modelo: `siga-front` (BaseApi → BaseService com `prefix` → um serviço por domínio, singleton). No food-calc o
cliente HTTP (`utils/api.ts`) já existe; falta a camada do meio. Sem Redux/actions/cancelamento por `uniqueParams`.

- [x] 1. `services/BaseService.ts` (sintaxe do siga: `prefix` como último arg opcional, `api` exposto, `export default new`), `FavoritesService`,
      `NutritionService`; migrar FavoritesContext, FavoritesList, SearchPanel, ManualFoodForm, Purchases (star)
- [x] 2. `DailyMealsService` + tirar o conhecimento de domínio do `api.ts`: opções por chamada (`cache`, `queue`)
      declaradas pelo serviço; `CACHED_GETS`/`isDailyEntry` saem do cliente e do `offline/index.ts`
- [x] 3. `useCrudList` e `useComposition` recebem um serviço em vez de um path (Meals, Recipes, Stock, ShoppingList)
- [x] 4. Demais domínios: Profile, Receipts, Credits, RecipeCategories, Summary
- [x] 5. `utils/errors.ts` → `getErrorMessage(err, fallback)` preferindo a mensagem do `ApiError`; aplicar nos catches
- [x] 6. Tipos de request/response junto do serviço; `types.ts` fica com entidades
- [x] Zero `'/api/` fora de `services/`; `tsc -b` limpo; fumaça na UI (favoritos, planner offline)

## Etapa 1 — revisão
Novos: `services/{BaseService,FavoritesService,NutritionService,index}.ts`; `FavoriteRef` e `ParsedLabel` em `types.ts`
(o `InitialValues` do ManualFoodForm e o `PhotoValues`/`ParseResult`/`PropagateResult` do FavoritesList saíram das páginas).
Migrados: FavoritesContext, FavoritesList, SearchPanel, ManualFoodForm, Purchases (estrela). `tsc -b` limpo.
Fumaça no navegador (Playwright, só leituras): lista carrega, abrir item chama `/api/favorites/image` com a mesma
query de antes, busca "banana" renderiza a tabela. Zero erros de console.

## Etapa 2 — revisão
`utils/api.ts` perdeu `DAILY`/`isDailyEntry`/`entryId`; ganhou `RequestOptions { cache, fallback }` repassado por todos os
verbos. `offline/index.ts` perdeu `CACHED_GETS`/`isCacheable`/`cacheKey`/`readCached`; `overlayQueue` virou export e o
`flushQueue` usa os verbos crus do `DailyMealsService` (import dinâmico, mesma quebra de ciclo de antes).
`DailyMealsService`: `load` (cache + overlay da fila), `loadSummary`, `loadLastDays`, `create`/`patchEntry`/`removeEntry`
(fila via `fallback`, id local direto na fila), `createMany`, `moveMany`. Migrados DailyTracker, Home, HistoryChart.
GETs ainda fora de serviço (meals, recipes, profile, recipe-categories) passam `{ cache: true }` até as etapas 3 e 4.
Bug latente corrigido: offline, `patchEntry` devolve só os campos; o DailyTracker substituía a entrada inteira por eles.
Verificação (Playwright, API abortada por `page.route`, zero escritas reais): criar offline gera id `local-`, patch
reflete, `load` sobrepõe a fila, remover id local limpa; Home renderiza o resumo do cache. `tsc -b` limpo.

## Etapas 3 a 6 — revisão
- Serviços: Meals, Recipes, Stock, ShoppingList (`loadAll`, `clearChecked`), Profile (`load`/`save` via `put`),
  RecipeCategories (tipos `CustomCategory`/`CategoryGroup` saíram do hook), Receipts (`fetchNfe`, `compare`,
  `setPaymentMethod`, `save`), Credits. `BaseService` ganhou `put(body, prefix)` sem id, como o backend expõe `/profile`.
- `useCrudList` e `useComposition` recebem `CrudService<T>` (`loadAll`/`post`/`patch`/`remove`) em vez de path.
- `utils/errors.ts` → `errorMessage(err, fallback)` nos 4 catches que já liam a mensagem do backend (ManualFoodForm,
  InlineEdit, Purchases, SearchPanel — este perdeu o `catch (err: any)`).
- O `/api/` desceu para `utils/api.ts` (`request` monta `/api/${resource}`), como o `${this.url}/${url}` do BaseApi do
  siga. `BaseService` perdeu `url()`; `api.ts` só é importado por `BaseService`. Chaves do cache no IndexedDB inalteradas.
- Verificação: `tsc -b` limpo; 10 rotas abertas sem erro de tela, de console ou 4xx/5xx; fila offline do Planner e
  imagem do favorito reconferidas; round-trip real create→patch→remove de 1 item da lista de compras pelo `_id`.

Camada de serviços concluída.

# Segunda rodada do siga-front nos serviços (2026-10-14)

- [x] 1. Corpo da requisição montado no serviço (ManualFoodForm, DailyTracker, CreditForm, ManualReceiptForm, useComposition, SearchPanel, FavoritesList alt-qty, Purchases estrela)
- [x] 2. Parsers puros no nível do módulo, acima da classe (ordenação dos favoritos, `SuggestionItem` de refeições/receitas)
- [x] 3. `CompositionService` intermediário (classe, não singleton) com `save(payload, id?)`; Meals e Recipes estendem; some o `CrudService`
- [x] 4. Prefixos derivados como campos (`summaryPrefix`, `bulkPrefix`...)
- [x] 5. Nomes no padrão do siga: `load*`, `save*`, `update*`; sem sombrear métodos da base
- [x] 6. Tipos de compras de `pages/Purchases/types.ts` para `types.ts`
- [x] `tsc -b` limpo; fumaça em todas as rotas; fila offline; zero escritas reais além de round-trip controlado

## Segunda rodada — revisão
- Corpo montado no serviço: `saveManual`, `saveFromSearch`, `saveFromProduct`, `saveWithQuantity` (favoritos);
  `saveSuggestion`, `saveCopies` (diário); `saveManual`, `saveNfe` (notas); `save(amount, date, description)` (créditos);
  `save(draft)` em Stock e ShoppingList (o `useCrudList.add` passou a receber o rascunho); `CompositionService.save`.
- Parsers no módulo: `parseSuggestion` em Meals/Recipes (o `useFoodSuggestions` só junta), `parseImage`, `toCopy`,
  `toProduct`, `toBody`. A ordenação dos favoritos ficou no contexto: é estado (também reordena no upsert), não resposta.
- `CompositionService<T>` exporta a classe; Meals e Recipes estendem. `CrudService` removido.
- Prefixos derivados só onde há reuso: `bulkPrefix`/`summaryPrefix` (diário), `labelPrefix` (foto). Uso único fica inline.
- Renomeados: `load` (busca nutricional), `loadNfe`, `loadComparison`, `sendLabelPhoto`, `updateFields`, `updateEntry`,
  `updatePaymentMethod`, `updateCategory`, `deleteFavorite`, `deleteEntry`, `deleteChecked`. Nada sombreia a base.
- Tipos de API de compras em `types.ts`; rótulos, `CreditBalance`, `ManualItem`, `InlineFormProps` ficam na página.
- Verificação: corpos de 26 chamadas de escrita capturados com a API interceptada, idênticos aos do código antigo;
  10 rotas sem erro; fila offline; imagem do favorito; sugestões por porção (683,6 / 4 = 170,9). `tsc -b` limpo.
- Saldo: serviços +235 −68, páginas e hooks +64 −165, tipos +73 −68.

# useLoadData (2026-10-14)

Núcleo do `useLoadData` do siga (`app/filters/useLoadData.tsx`): dados, loading, erro e `retry`, recarregando quando
as dependências mudam. Sem paginação, ordenação nem filtro global, que aqui não existem.

- [x] `hooks/useLoadData.ts`: `{ deps, initial, loadData, loadingErrorMessage }` → `{ data, error, loading, retry, setData, setError }`; descarta resposta de carga obsoleta
- [x] Migrar: FavoritesContext, DvContext, useRecipeCategories, useFoodSuggestions, useCrudList, useComposition, Home, HistoryChart, DailyTracker, Purchases
- [x] `tsc -b`; fumaça; troca de semana no Planner; troca de intervalo na Home sem piscar a tela inteira

## useLoadData — revisão
- 10 pontos migrados; o hook (40 linhas) substitui `useState` × 3 + `useEffect` + try/catch/finally em cada um.
  Saldo: +114 −135 (−61 fora do hook). Descarta respostas obsoletas (troca rápida de semana), o que antes não existia.
- `setData`/`setError` expostos: Purchases, useCrudList e useComposition seguem com um único estado de erro para carga e ações.
- Home valida o intervalo fora da carga (sem requisição quando inválido) e só troca a tela por "Carregando..." antes da
  primeira resposta. DailyTracker recarrega a semana com `retry` quando a fila offline esvazia; `refresh` dos favoritos
  virou o `retry` do hook (agora `() => void`).
- Diferença deliberada: falha na carga da semana mantém a lista anterior em vez de zerá-la (as entradas são filtradas
  pela data, então nada da semana antiga aparece na nova).
- Verificação: `tsc -b`; 10 rotas sem erro nem warning; Home 30 dias sem piscar; intervalo inválido sem requisição;
  duas semanas para trás e volta; fila offline esvaziando (POST interceptado) dispara 1 GET novo da semana.

# Pastas por feature, no molde do siga-front (2026-10-14)

Raiz de `src/` com features autocontidas (`<feature>/{Feature.tsx, index.ts, styles.ts, types.ts, components/, service/}`)
mais `app/` (infra), `component/` (UI compartilhada), `service/` (só a base + `api/`) e `nutrition/` (regras do domínio).

- [x] Mover com `git mv` e reescrever imports por script (resolve cada import pelo caminho antigo, recalcula pelo novo)
- [x] `index.ts` por feature como entrada sob demanda; componente com nome próprio (`DailyTracker.tsx`)
- [x] Repartir `types.ts`: núcleo fica; tipos de cada domínio vão para `<feature>/types.ts` (compras volta a juntar API + tela)
- [x] Atualizar skills, memória e README que citam caminhos antigos
- [x] `tsc -b`, `vite build` (chunks por feature), fumaça nas 10 rotas, fila offline, imagem do favorito

## Pastas por feature — revisão
- 107 arquivos movidos com `git mv` por mapa explícito; imports reescritos por script a partir do grafo antigo
  (76 arquivos), sem ajuste manual — `tsc -b` limpo logo após o movimento.
- 11 `index.ts` de entrada (10 com `lazy`, Home eager); App importa cada tela pelo `index.ts` da feature.
- `types.ts` repartido: núcleo (Nutrient, FoodNutrition, NutriScoreFields, Ingredient, Composition) fica; favorites,
  dailyTracker, mealForm, recipeForm, stockList, shoppingList ganharam `types.ts`; compras voltou a juntar API e tela.
  Imports redistribuídos por nome em 32 arquivos.
- Comentários com caminho antigo corrigidos; README, skills `populate-food-images` e `review` e memória atualizados.
- Verificação: `vite build` com um chunk por tela (entry 600 KB em disco, era 596 KB; chunk `app` com o mesmo hash);
  10 rotas sem erro nem warning; Home sem piscar e intervalo inválido sem requisição; troca de semana; fila offline
  e `retry` após o flush; imagem do favorito; sugestões por porção; 26 corpos de escrita idênticos à rodada anterior.

# Fragmentar as telas grandes em components/ (2026-10-14) — aprovado e concluído

Molde: `siga-front/src/customerFlow/components/<Nome>/{index.tsx, styles.ts}`. Cada componente extraído leva os
styled-components que só ele usa para o próprio `styles.ts` (o `styles.ts` da feature fica com o que é compartilhado).

Regras do corte:
- Estado por item desce para o componente do item: `Set<string>` de ids na tela vira `boolean` local
  (`removingIds`, `perServingIds`, `expandedIds`, `compareData` por recibo).
- Estado de um bloco desce para o bloco (formulário de quantidade, upload, filtro da lista).
- A tela fica com a seleção, os dados carregados e as ações que mais de um bloco usa.
- Lógica sem JSX vira hook ao lado da tela (`useLabelPhoto`, `useFavoriteImage`).

Ponto de partida (linhas / useState): FavoritesList 672/20, Purchases 493/14, DailyTracker 487/9,
StockList 343/15, RecipeForm 316/8. styles.ts: favorites 1149, purchases 1101, dailyTracker 637.

## 1. favorites/FavoritesList.tsx (672 linhas, 20 useState) → tela com ~5 estados
- [x] `useLabelPhoto.ts`: envio da foto + polling (photoLoading, photoPhase, photoInputRef)
- [x] `components/AddFoodActions/`: botões "+ Manual" e "+ Imagem" passados ao SearchPanel
- [x] `components/CategorySidebar/`: grupos de categoria, colapsar, menu mobile (sidebarCollapsed, mobileCatOpen, mobileCatRef)
- [x] `components/FavoriteList/` + `FavoriteRow`: filtro da tabela (tableFilter), seções, linha com `removing` local (substitui removingIds)
- [x] `components/FavoriteDetail/`: cabeçalho, InlineEdits, foto, propagar (propagating + toast), editor de nutrientes (editingNutrients), menu de categoria (categoryDropdownKey)
- [x] `components/FavoriteDetail/AltQuantityForm`: addingAltQty, altQtyValue, altQtySaving, qtyError
- [x] `useFavoriteImage.ts`: carga sob demanda da foto (imageLoadingKey, fetchedImageKeys)
- Fica na tela: selectedKey, selectedGroup, showManualForm, photoInitialValues, actionError

- Resultado: 672 → 124 linhas e 20 → 6 useState na tela; `styles.ts` 1149 → 397 (o resto foi para os 5
  `components/*/styles.ts`, gerados por script com o parser do TypeScript). Agrupamento puro em `sections.ts`.
- Verificação: 11 telas idênticas pixel a pixel; 8 escritas (categoria, nome, marca, quantidade, outra quantidade,
  nutrientes, propagar, remover) com corpos idênticos aos da versão anterior, e fotos de cada passo idênticas.
- Mudanças deliberadas: o detalhe é montado com `key` do favorito, então o formulário "outra quantidade" fecha ao trocar
  de item (antes ficava aberto no item seguinte); fotos já buscadas ficam registradas para a sessão, não só enquanto a
  aba está aberta; a busca da foto reaproveita a requisição em andamento (o StrictMode duplicava em dev).

## 2. purchases/Purchases.tsx (493 / 14) → ~3 estados — com PurchasesContext (decidido em 2026-10-14)
Estrela (vale por produto em todas as notas), comparação (bloqueia todos os botões enquanto busca; sobrevive a recolher
o mês) e os dados são compartilhados por componentes três níveis abaixo: vão para um contexto da feature, no padrão
do FavoritesContext, com o provider dentro da tela (não no main.tsx).
- [x] `PurchasesContext.tsx`: recibos/créditos (useLoadData), salvar/remover/forma de pagamento, comparação, estrela, erro
- [x] `timeline.ts`: eventos por mês e semana, saldos (puro)
- [x] `components/NfeImport/`: formulário e prévia da NF-e (url, preview, fetching, saving)
- [x] `components/MonthTimeline/` (meses recolhidos), `components/CreditCard/`, `components/ReceiptCard/` (+ produtos e barra de comparação)
- Fica na tela: showManual, showCredit, expandedId
- Resultado: tela 493 → 81 linhas e 14 → 2 estados; `PurchasesContext` (211 linhas) guarda os 10 estados compartilhados
  e as ações; `styles.ts` 1101 → 563. Linha do tempo pura em `timeline.ts`.
- Verificação: 18 telas idênticas (inclui comparação, estrela repetida no mesmo produto, mês recolhido e reaberto com a
  comparação preservada, NF-e, compra manual, crédito, remoções, mobile) e 9 escritas idênticas byte a byte.

## 3. stockList/StockList.tsx (343 / 15) → ~4 estados
- [x] Edição inline de nome/quantidade sai da tela para `StockRow`, com estado local por linha
      (saem editingId, editingField, editValue). **Não** virou `InlineEdit`: o ✎ do nome fica no fim da linha, longe
      do texto, e o render-prop do InlineEdit só abre a edição de dentro do próprio texto — exigiria mover o botão
- [x] `components/AddStockForm/`: addName, addQty, addCategory, addPurchaseDate, addExpiryDate, adding
- [x] `components/CategorySection/` + `StockRow`: seção recolhível, menu de categoria, arrastar entre categorias
- Fica na tela: search, collapsedCats, draggingId/dragOverCat (o arraste cruza seções)
- Resultado: tela 343 → 81 linhas e 15 → 2 estados (search, collapsedCats); arraste em `useStockDrag.ts`,
  funções puras em `stock.ts`; `styles.ts` 337 → 69.
- Verificação: 15 telas idênticas e 6 escritas idênticas (quantidade com Enter, nome ao sair do campo, Escape sem
  escrita, menu de categoria, arrastar para outra categoria, inclusão completa, remoção).

## 4. dailyTracker/DailyTracker.tsx (487 / 9) → 0 estados — com DailyTrackerContext
- [x] `DailyTrackerContext.tsx`: semana carregada, data e visão, sugestões, lançar/remover/copiar/mover e a edição de
      quantidade (um lançamento por vez nas duas visões); recarga quando a fila offline esvazia
- [x] `week.ts`: janela da semana, rótulos de data, calorias de uma lista (puro)
- [x] `components/DateNavigation/`: Semana/Dia, setas, "Ir para hoje", faixa da semana
- [x] `components/DayView/` + `DayEntry`: resumo, gráfico, períodos; expandidos locais
- [x] `components/WeekGrid/` + `GridEntry`: grade, célula ativa, seleção e arraste locais
- Resultado: tela 487 → 26 linhas e 9 → 0 estados; contexto com 4 estados; `styles.ts` 637 → 151.
- Verificação: 17 telas idênticas e 7 escritas idênticas (copiar arrastando, mover com Shift, quantidade na grade e no
  dia, quantidade incompatível sem escrita, lançar na grade e no dia, remover); fila offline e recarga após o flush ok.
- Mudança deliberada: seleção da grade e itens expandidos do dia passam a zerar ao trocar de visão (antes sobreviviam).

## 5. recipeForm/RecipeForm.tsx (316 / 8) → ~1 estado
- [x] `useRecipeFields.ts`: category, instructions, url, image, servings + preencher/limpar + o `extra` do save
- [x] `components/RecipeCard/`: toggle "por porção" local (substitui perServingIds)
- [x] `components/CategoryMenu/`: o menu em portal (categoryDropdown)
- [x] `components/RecipeModal/`: o formulário do modal (o maior bloco de JSX da tela), com a foto
- Resultado: tela 316 → 105 linhas e 8 → 1 estado (o menu de categoria aberto); `styles.ts` 181 → 9.
- Verificação: 11 telas idênticas e 3 escritas idênticas (categoria pelo menu em portal, edição completa, exclusão).

## 6. Segunda leva (2026-10-15): SearchPanel, ManualFoodForm, Profile
- [x] `favorites/components/SearchPanel/` (era arquivo solto, 253 linhas / 10 estados): `index.tsx` 61 linhas e 0
      estados; `useNutritionSearch.ts` (busca, resultado, favoritar, aviso — 6); `SearchResult.tsx` (rótulo, com edição
      de nome e quantidade local — 4; cada busca desmonta o resultado, então os campos zeram como antes)
- [x] `ManualFoodForm` (188 / 9 → 127 / 4): os 5 campos de texto viram um objeto `fields`; seções de nutrientes em
      `NutrientSections.tsx` (aberta/fechada local); inicialização pela foto e conversão em `form.ts` (puro)
- Verificação: 15 telas idênticas e 9 escritas idênticas (busca, renomear, refazer com outra quantidade, favoritar e
  aviso, desfavoritar, erro 404, nome cancelado no blur, limpar; formulário manual completo, toast e fechamento, foto
  da tabela → formulário pré-preenchido); as 11 telas da FavoritesList seguem idênticas.
- [x] `profile/Profile.tsx` (252 / 4 → 33 / 0): lógica em `useProfileForm.ts` (form, salvar, overrides, dvMap);
      `PersonalDataFields`, `CalorieTargets` (basal, calorias, macros, resumo) e `NutrientTargets` (alvos por seção);
      `styles.ts` 189 → 109. Verificação: 10 telas idênticas e o PUT do perfil idêntico (dados, basal de volta ao
      calculado, calorias sobrescritas, soma de macros errada bloqueando o salvar, override de nutriente, reset).
- `split_styles.cjs` passou a contar reexportações em `components/*/styles.ts` como uso (BtnLabel/BtnIcon tinham ido
  só para a busca e foram devolvidos ao `styles.ts` da feature).

## Verificação por feature (um commit cada)
- `tsc -b` limpo; contagem de linhas e useState antes/depois
- Screenshots antes/depois das mesmas telas e estados (lista, detalhe aberto, menu mobile, semana/dia, nota expandida)
  comparados pixel a pixel — refatoração pura não pode mudar a tela
- Interações dirigidas no navegador com escritas interceptadas (corpos comparados com a captura atual)
- Estilos novos seguindo a skill `styled-components` (ordem alfabética, `$` em props transitórias)

# Concluir a refatoração nos moldes do siga-front (2026-10-15)

- [x] A. Os 10 componentes soltos viram `components/<Nome>/{index.tsx, styles.ts}` (CompareSection, CreditForm,
      ManualReceiptForm, ExpensesChart, NutritionEditor, NutritionLabel, DayChart, FoodAutocomplete, NutrientRing, ArticleTags)
      → styles.ts: compras 562 → 191, alimentos 374 → 198, planner 151 → 36, home 143 → 107; 13 roteiros idênticos
- [x] B. `component/composition/index.tsx` (6 componentes num arquivo) vira uma pasta por componente
      → `components/<Nome>/` com styles próprios; `styles.ts` 391 → 84 (o que as telas usam via `CompositionStyles`)
- [x] C. `component/NutritionLookup/styles.ts` (nome de componente extinto) ganha nome do que é e/ou vai para quem usa
      → removido: linhas da tabela em `component/NutrientTable/styles.ts`, rótulo em `favorites/styles.ts`, busca no SearchPanel
- [x] D. Home e ShoppingList fragmentadas (referência de fotos/escritas antes)
      → Home 245 → 76 linhas (summary.ts, RangeBar, MacroChart, AdequacyRings); Lista 206 → 68 linhas e 5 → 0 estados
        (list.ts, AddItemForm, ShoppingRow, CheckedSection); styles.ts 107 → 41 e 246 → 28
- [x] E. `app/errorHandler` (error boundary) e `app/toast` (um componente + hook no lugar de 3 Toasts)
      → `Toast severity="info|success"` em portal + `useToast`; boundary com key = rota em volta do Suspense das telas;
        telas com aviso idênticas; erro forçado em Receitas mostra a mensagem, mantém o menu e some ao trocar de aba
- [x] F. vitest + happy-dom: testes em `__test__/` para os arquivos puros e para os serviços (espiando a base, como o siga)
      → 12 arquivos, 51 testes (7 módulos puros; BaseService, cliente HTTP com cache/fallback, DailyMeals, Favorites,
        Receipts); `npm run test:frontend`; quebrar a sub-rota de resumo ou o default de categoria derruba o teste certo
- [x] G. @playwright/test: e2e com a API toda simulada por fixtures sintéticas e relógio fixo; fluxos de escrita
      conferindo os corpos das requisições
      → 27 testes em e2e/ (11 rotas abrem sem erro; favoritos, planner com copiar/mover/quantidade/offline, compras,
        despensa, lista, receitas, perfil, error boundary); 81/81 em 3 repetições; `npm run test:e2e`; desligar o
        Shift+arrastar derruba o teste certo. Backend não precisa estar no ar.
- Verificação final: vitest 51/51, e2e 27/27, `tsc -b` e `vite build` limpos.
- Verificação de A–E: mesmas fotos e escritas da referência gravada no HEAD cd17185 (exceto E, se o aviso mudar de cara)

# Passada de código deprecado (2026-10-15)

Levantamento: TypeScript (`getSuggestionDiagnostics`, `reportsDeprecated`) nos dois pacotes incluindo scripts; registro do
npm para os 702 pacotes do lockfile; console do navegador nas 13 telas; log do backend; build; padrões de Express,
Mongoose e Node; marcas de legado no código; contagens somente leitura no MongoDB.

- [x] `Cell` do recharts (deprecado, sai no v4) → prop `shape` com `Rectangle` no Histórico; barras idênticas nas fotos
- [x] `sourceLabel` sem o ramo `claude`/`openai` (0 favoritos com essas origens; o backend só grava edamam/manual)
- [x] `subtitle` dos artigos removido (definido em todos, nunca exibido); abas comentadas viram nota em `app/tabs.ts`
- [x] Base do browserslist atualizada (caniuse-lite, baseline-browser-mapping); `npm prune` tirou 329 pacotes órfãos do
      app mobile apagado (só local; lockfile inalterado)
- [x] Node do deploy 20 (fim de vida em abr/2026) → 22 em `render.yaml`; `engines` >= 22
- [x] README: árvore do backend e tabela de rotas atualizadas (sem `/api/categorize`, que não existe mais; receita não
      vira favorito); memória sem a rota
- [x] Dados (backup em JSON antes, no scratchpad da sessão): 5 favoritos na categoria extinta "Receitas" apagados;
      3 lançamentos de receita com "N ingredientes" reetiquetados sem mexer nos nutrientes (Arroz → "1 porção",
      Homus → "4 porções" porque guardava a receita inteira, Ovo frito x2 → "1 porção", receita não existe mais);
      coleções órfãs `userprofile` (perfil antigo) e `bodymeasurements` (vazia) removidas
- Fica: `glob@11` (dev, via workbox-build — a versão mais nova do workbox ainda depende dele); 73 favoritos com chave
  antiga (`utils/keys.ts` pede script); 3 favoritos com a foto antiga da tabela (ainda exibida)
- Verificação: 0 usos deprecados; `tsc` dos dois pacotes; vitest 51/51; e2e 27/27; `vite build` sem aviso

# Remoção de Lista de compras e Despensa (2026-10-15)

Não eram mais usadas (já estavam fora do menu). Removido de ponta a ponta:
- [x] Frontend: `shoppingList/`, `stockList/`, `app/hooks/useCrudList.ts` (só elas usavam), rotas `/lista`, `/despensa`
      e o redirecionamento `/estoque` (agora caem na Home pela rota `*`), nota em `app/tabs.ts`
- [x] Backend: rotas `/api/shopping-list` e `/api/stock`, models `ShoppingItem` e `StockItem`
- [x] Testes: 9 unitários (`stock.test`, `list.test`), 2 e2e e as 2 rotas da navegação; fixtures e simulação da API
- [x] Banco: coleções `shoppingitems` (0 docs) e `stockitems` (12 docs) removidas, com backup em JSON no scratchpad
- [x] README e memória sem as duas telas; nenhum export ficou sem uso
- Verificação: `tsc` dos dois pacotes, vitest 42/42, e2e 23/23, `vite build`

# Contextos nos moldes do siga-front (2026-10-15) — aprovado e concluído

Siga tem 6 contextos: `app/context/NavbarContext` (topo configurável pelas telas), `app/filters/v2/FilterContext` +
`FilterWrapper` (carrega opções e entrega ao provider) + `Filter.tsx` (`useFilter` que lança fora do provider),
`FilterPanelContext` (rascunho do painel, aplica no global), `analytics/AnalyticsContext`, `schedule/ScheduleContext`
(dados + ações da tela: salvar, validar, resetar) e `salesDashboard-v2/context/ChartReadinessContext` (valor estável com
useCallback/useMemo/refs + contexto de escopo aninhado). Erros dos contextos viram aviso global (`showError` do `toast/`).

O que vale trazer:
- Contexto pequeno e focado para estado que muda rápido, aninhado no maior (FilterPanelContext, ChartScopeContext)
- Ações de domínio dentro do contexto, não setters expostos (ScheduleContext: handleSave, handleReset...)
- Aviso global chamado de qualquer lugar (toast/ do siga), para falhas que hoje são engolidas
- Valor estável quando o contexto é consumido por muitos componentes (ChartReadinessContext)

O que não trazer: valor recriado a cada render sem necessidade (Filter, Schedule, Analytics), Redux para o toast,
contextos com 40+ setters (FilterPanel), `configure` do Navbar (o topo do food-calc não varia por tela), propTypes,
`<Ctx value>`/`use()` do React 19 (o food-calc está no React 18; atualizar é outra decisão).

Medição (render contado com console.count, revertido): digitar 23 caracteres na URL da NF-e re-renderiza a linha do
tempo e cada cartão de nota 46 vezes — a URL é estado do PurchasesContext inteiro.

- [x] 1. `purchases/NfeContext.tsx` aninhado no PurchasesProvider: url, prévia, buscando, salvando, buscar/salvar.
      Só NfeForm e NfePreview consomem. Meta medida: 0 renders de cartão ao digitar.
      → feito: 46 → 0 renders de cartão e da linha do tempo ao digitar 23 caracteres; `EmptyState` lê os dois
        contextos para a tela não consumir o da NF-e; 25 fotos e escritas idênticas à referência; e2e 23/23
- [x] 2. Aviso global `app/toast`: `ToastProvider` no main + `useToast()` com `info`, `success` e `error` (fila de um
      aviso, duração e onClose), no lugar dos 4 `<Toast>` renderizados por tela. Falhas hoje silenciosas passam a
      avisar: lançar/remover/copiar/mover/quantidade no Planner, categoria da receita, forma de pagamento e estrela em
      Compras. (Muda a tela: aviso vermelho novo para erro; info e success mantêm a aparência.)
      → feito: `ToastProvider` com valor estável; info/success idênticos nas 25 fotos; forma de pagamento e
        categoria da receita voltam ao valor anterior se o servidor recusar; excluir refeição/receita também avisa;
        3 e2e novos com falha simulada (`failWrites` na API simulada); e2e 26/26
- [x] 3. FavoritesContext com ações de domínio (`save*`, `remove`, `update`, `mergeImage`) no lugar de
      `patchLocal`/`upsertLocal`/`removeLocal`; componentes param de chamar serviço + setter em pares (SearchPanel,
      FavoriteDetail, AltQuantityForm, ManualFoodForm, useFavoriteImage).
      → feito: `remove`, `saveFromSearch`, `saveManual`, `saveWithQuantity`, `update`, `mergeImage`; setters viraram
        internos; ações num useMemo estável. No cadastro manual o item entra na lista ao salvar (antes, ao fechar o
        formulário 1,8 s depois). Fotos e escritas idênticas; e2e 26/26
- [x] 4. `profile/DvContext.tsx` → `ProfileContext.tsx` (`ProfileProvider`, `useProfile`, `useDvMap`), lançando fora do
      provider como os outros, com `dvMap` memoizado por perfil.
      → feito; 11 imports atualizados; fotos e escritas idênticas; e2e 26/26
- [x] 5. Convenção registrada na memória: `<Feature>Context.tsx` na feature, `<Feature>Provider` + `use<Feature>()` que
      lança fora do provider, contexto aninhado para estado que muda a cada tecla, ações no contexto.
- Verificação por item: vitest, e2e (ajustados onde o aviso muda), contagem de renders (item 1), fotos das telas
  afetadas com a API simulada (o backend real está fora do ar), um commit por item.

# Recarga mensal automática do VA (2026-12-20)

- [x] `services/monthlyCredits.ts`: `dueMonthEnds` (puro) + `ensureMonthlyCredits` (cria R$ 682 em cada fim de mês já passado sem crédito; chamadas simultâneas compartilham a mesma execução)
- [x] `GET /api/credits` chama `ensureMonthlyCredits` antes de listar
- [x] Dados: 30/07 → 31/07, 28/08 → 31/08, 01/10 → 30/09; gerados 31/10 e 30/11
- [x] `dueMonthEnds` testado em UTC e America/Sao_Paulo (inclusive virada de ano); `tsc --noEmit` limpo; duas chamadas paralelas + uma sequencial criaram só 2 créditos

## Revisão
Feito. Frontend inalterado.

# Conciliação do VA com o extrato iFood (2026-12-29)

- [x] Incluída a compra de 06/10 (Zaffari Cabral, R$ 144,93), que não tinha nota
- [x] Compra de 07/12 (R$ 32,70) continua no VA, com o estorno do extrato lançado como nota de -R$ 32,70
- [x] Saldo do cartão volta a acumular a sobra entre recargas; banco fecha em R$ 3,06
- Backup anterior ao ajuste: `~/www/food-calc-backup-va-2026-12-29.json`

# Aba Women's Health (2026-12-29)

Decisão do usuário: histórico no banco, sem senha (API aberta); março de 2026 fica de fora.

- [x] Backend: modelo `Period` e rotas `/api/periods`
- [x] Frontend: feature `womensHealth/` (dia do ciclo, efeitos por fase, histórico e registro)
- [x] Histórico de abril a dezembro gravado no banco

# Fotos das refeições no Diário (2026-12-29)

- [x] Modelo `MealPhoto` e rotas `/api/meal-photos`
- [x] Botão de foto por período no Diário, com miniatura, ampliação e remoção (alimentos seguem escolhidos à mão)
