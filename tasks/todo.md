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

Backend concluído. Próxima: `packages/frontend` (começar por `src/types` ou equivalente).
