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
