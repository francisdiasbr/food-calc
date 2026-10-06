# Tirar `foodImage` do load inicial de /api/favorites

## Diagnóstico (medido em 2026-09-07, 175 itens)

| | bytes | % |
|---|---|---|
| payload total | 110,4 MB | |
| `foodImage` | 109,7 MB | 99,4% |
| `nutrients` (35/item) | 630 KB | 0,6% |
| resto | ~25 KB | |

75 dos 166 itens com imagem guardam **base64 inline** (upload por arquivo em
`FavoritesList.handleFoodImageSelect`): mediana 1,1 MB, máximo 8 MB (PNG cru).

Obs.: um PNG de 8 MB vira ~10,7 MB em base64 e já **estoura o `express.json({ limit: '10mb' })`**
hoje — o upload falha em silêncio (`catch {}` vazio).

## Decisão

A imagem sai da listagem e passa a ser exibida **só no painel de detalhe**, carregada sob demanda
ao selecionar o item. O thumb de 28px do card deixa de existir. Sem coleção nova, sem migração,
sem mudança de formato no banco.

Ponto de atenção: editar quantidade e duplicar com outra quantidade fazem `DELETE`/`POST`
reenviando `fav.foodImage` (FavoritesList:571 e :662). Os dois só são acionados **de dentro do
detalhe**, então basta o detalhe mesclar a imagem carregada no estado do item (`setFavorites`)
antes de qualquer edição. Sem isso a imagem se perderia na troca de quantidade.

---

## Passo 1 — Imagem só no detalhe

### Backend (`routes/favorites.ts`)
- [x] Remover `foodImage` do `PROJECTION` da listagem (o cache em memória também deixa de segurar 110 MB)
- [x] `GET /image?foodKey=&quantityKey=` → `{ foodImage: string | null }`. 404 se o favorito não existir.
      Query string em vez de body, para casar com `api.get`.

### Frontend
- [x] `FavoritesList` — ao mudar `selectedKey`, se o item selecionado ainda não tem `foodImage`
      carregado, buscar `/api/favorites/image` e mesclar no item via `setFavorites`.
      Guardar um `Set` de chaves já buscadas para não repetir a chamada quando a imagem é `null`.
      Ignorar resposta se o `selectedKey` mudou no meio (ref ou flag de cancelamento).
- [x] Remover o `FoodAvatarThumb` do card (:1162) e o styled correspondente em `styles.ts`
- [x] Placeholder/estado de carregamento no `DetailFoodImage` enquanto a imagem não chega,
      para o botão "adicionar foto" não piscar antes de saber se existe imagem
- [x] `handleFoodImageSelect` já mescla `foodImage` no estado após o PATCH — manter

## Passo 2 — Comprimir no upload

- [x] `utils/compressImage.ts` **já existia** (1024px, q=0,8, usado pelo RecipeForm). Reaproveitado;
      só ganhou o fundo branco antes do `drawImage` (PNG com alpha → JPEG virava preto).
- [x] `FavoritesList.handleFoodImageSelect` — trocar o `FileReader` por `compressImage(file)`
- [x] Trocar o `catch {}` silencioso por feedback (mesmo padrão de erro já usado na tela)

## Verificação

- [x] `npm run build:backend` e `npm run build:frontend` limpos
- [x] `curl -s localhost:3001/api/favorites | wc -c` → **< 1 MB** (era 110 MB)
- [x] `curl -s 'localhost:3001/api/favorites/image?foodKey=..&quantityKey=..'` → `{ foodImage }`; chave inexistente → 404
- [x] Aba Alimentos: cards sem thumb; abrir um item com base64 e outro com URL Wikipedia → imagem aparece no detalhe
- [x] Abrir item sem imagem → placeholder "adicionar foto", sem request repetido ao reabrir
- [x] Upload de foto grande (> 3 MB) pelo detalhe → PATCH < 100 KB, imagem aparece
- [x] Editar quantidade de um item com imagem → novo item mantém a imagem
- [x] Duplicar com outra quantidade → idem
- [x] Atualizar `MEMORY.md` (rota nova) e rodar `/sync-readme`

---

## Revisão (2026-09-07)

- `GET /api/favorites`: **110,4 MB → 685 KB** (175 itens, 0 com `foodImage`).
- `GET /api/favorites/image`: 200 com base64, 200 com URL Wikipedia, 404 chave inexistente, 400 sem `foodKey`.
- Playwright contra favorito de teste criado/removido via API: card sem `<img>`; 1 request de imagem
  ao abrir o detalhe, 0 ao fechar/reabrir; editar 100g → 200g manteve a foto no item novo.
- Upload de PNG de 8,6 MB (ruído, pior caso para JPEG) → PATCH de 530 KB; foto real fica bem abaixo.
- Duplicar com outra quantidade (100g → 250g) manteve a foto; item Wikipedia e item sem foto renderizam certo.
- Erro de upload deixou de ser silencioso: usa o `photoError` já renderizado no topo da tela.
- Fora do escopo, ainda pendente se quiser: recomprimir os 75 legados (mediana 1,1 MB) num script.

---

## Auditoria nutricional USDA (em andamento — iniciada 2026-09-22)

Cruzamento dos favoritos contra o USDA FoodData Central, categoria por categoria.
Script: `packages/backend/src/scripts/fixProteinsUsda.ts` (declarativo e idempotente).

- [x] **Proteínas** (6 itens) — commit `0d178c5`. IND: frango assado 8,7→181,5 · gema 116,7→266,6 ·
      salmão 198,4→243,7 · frango cru 156→221,5 · ovo 341,7→281,4 · clara 94,4→177,9
- [x] **Carnes** (7 itens) — IND: Patinho cru 0→346 · Patinho moído 0→246,3 · carne 213,7→285,3 ·
      fígado 2418,3→3427,2 · Ossobuco 148,9→153,3 · sobrecoxa 62,5→108,6 · costela 58,5→74,9
- [x] **Laticínios** (10 itens) — IND: Leite Desnatado 31,9→279,8 · iogurte Sans Souci 31,9→257,4 ·
      Leite Semi 26→210,9 · Leite Integral 17,6→158,8 · iogurte integral 25,6→120,6 · Mussarela 19,4→93,1 ·
      Ricota 10→89,5 · Queijo Ralado 0→85 · Requeijão 0→39
- [x] **Todas as 28 categorias** — 195 alimentos auditados em 3 lotes (`auditFoods.ts` + `matchUsda.ts`).
      Cobertura do banco: **9,3 → 17,5 de 24 micronutrientes**.
      7 alimentos ficaram de fora por não terem análogo defensável (lanches montados, água,
      paçoca, psyllium) — listados no cabeçalho de `auditFoods.ts`.

### Propagação em lote — FEITA em 2026-09-22

O diário **não** se atualiza sozinho: `DailyMeal` guarda cópia dos nutrientes e casa só por `food`
(string), sem `foodKey`. Idem `Meal.ingredients` e `Recipe.ingredients`.

Script: `packages/backend/src/scripts/propagateFavorites.ts` (dry-run por padrão, `--apply` para gravar).
A escala vem da **quantidade**, não da razão de calorias: registros antigos do mesmo alimento tinham
kcal de versões diferentes do favorito (Leite Semi 200 ml aparecia com 78 e com 84 kcal) e escalar
pela porção reconcilia todos no valor atual. Foi também o único jeito correto para a sobrecoxa, que
mudou de crua para assada — os valores mudaram de natureza, não de escala.

- [x] 82 entradas de diário reescaladas (9 renomeadas de `Peito de frango assado` para minúsculo)
- [x] 12 receitas com ingredientes atualizados e `totalCalories` / `totalNutrients` recalculados
- [x] 6 entradas de diário com `source: 'receita'`, escaladas pelo nº de porções de cada uma
- [x] Verificado: 82 entradas e 20 receitas conferidas, 0 divergências, nenhum nome órfão

**Rodar de novo a cada nova categoria auditada** — o script é idempotente e cobre
Proteínas, Carnes e Laticínios (a constante `CATEGORIES` precisa crescer junto).

- [x] O aviso de mudança grande pegou um erro real: a receita "Milanesa de patinho" tinha o ovo como
      `1 unidade (100g)`, texto e gramagem se contradizendo. O usuário confirmou que era 1 unidade;
      quantidade corrigida para `1 unidade (50g)`, ingrediente 143 → 71,5 kcal e total 1195 → 1123 kcal.
      A propagação roda hoje sem nenhum aviso pendente.

**Fora de escopo por ora:** dar `foodKey` a `DailyMeal` e criar propagação automática favorito → diário
(análoga à que já existe em `routes/recipes.ts:99` — que, aliás, faz `$set` cego sem escalar pelo nº
de porções da entrada, e erraria entradas como "Massa Alfredo | 0,8").

### Efeito da auditoria completa no diário de 22 dias

| | antes | agora | |
|---|---|---|---|
| Manganês | 6% | **90%** | era artefato |
| Cobre | 16% | **70%** | era artefato |
| Selênio | 86% | **159%** | era artefato |
| Folato | 33% | **61%** | parcialmente artefato |
| B5 / B1 / B3 | 50/52/61% | **81/78/85%** | parcialmente artefato |
| **Ferro** | 29% | **40%** | **deficiência real** |
| **Cálcio** | 42% | **50%** | **real** |
| **Magnésio** | 37% | **47%** | **real** |
| **Potássio** | 38% | **49%** | **real** |
| **Vitamina C** | 26% | **33%** | **real** |
| **Vitamina E** | 12% | **20%** | **real** |
| **Vitamina K** | 11% | **16%** | **real** |
| **Vitamina D** | 8% | **11%** | **real** (ver decisão do leite) |

### Backfill do leite — FEITO e DESFEITO (2026-09-22 / 23)

O usuário apontou que toma 2 copos de leite por dia, mas o diário registrava 236 ml/dia — cerca
de um copo, com 19 dos 22 dias tendo um só registro e 3 nenhum.

`scripts/backfillLeite.ts` completou cada dia até 2 copos (22 entradas de 250 ml) e depois foi
**revertido a pedido do usuário** (`--revert`, que localiza pelo `createdAt`). O script fica no
repositório pelo registro do que foi feito.

Motivo da reversão: `Leite Integral` responde por **61% do cálcio, 47% da B12, 46% da B2 e 32%
do fósforo** do período. Dobrá-lo movia quase todo o painel — cálcio 50 → 75%, B2 110 → 148%,
B12 132 → 179% — e o diário vale mais distinguindo o que foi medido do que foi presumido.

**Conclusão prática:** os 2 copos devem ser lançados na rotina daqui pra frente, não retroagidos.

### ⚠️ Os %VD do app não são os Valores Diários genéricos

`frontend/src/utils/dvTargets.ts` calcula os alvos pelo **RDA de sexo e idade do perfil**
(mulher, 35 anos): magnésio 320 (não 400), potássio 2600 (não 3500), zinco 8 (não 11),
manganês 1,8 (não 2,3), fósforo 700 (não 1250), vitamina A 700 (não 900), B2 1,1 (não 1,3),
vitamina C 75 (não 90), vitamina K 90 (não 120), ferro 18 (mulher em idade fértil).

Qualquer análise por script tem que usar esses alvos, não o campo `dv` do `NUTRIENT_DEFS` —
usar o genérico subestima a adequação e produz falso alarme.

### Quadro real, só com o que foi lançado (22 dias, RDA do perfil)

🔴 vit. D 11% · vit. E 20% · vit. K 21% · biotina 35% · vit. C 40% · **ferro 40%** · fibra 45% · cálcio 50%
🟡 magnésio 59% · folato 61% · potássio 66% · calorias 70% · cobre 70% · vit. A 74%
✅ colina 76% · B5 81% · B1 85% · B6 90% · zinco 94% · B3 98% · B2 110% · manganês 115% · B12 132% · fósforo 136% · selênio 159%

Padrão: tudo de origem animal está adequado ou acima; o que falta vem de vegetal, fruta,
grão integral e oleaginosa — e vitamina D, que quase não vem de alimento no Brasil.

### Decisões em aberto

- [x] **Teto de %DV no IND** — resolvido: `MAX_PERCENT_PER_NUTRIENT = 100` em `utils/nutriScore.ts`.
      O fígado caiu de 3427 para 552; só 14 dos 132 alimentos mudaram de nota.
- [ ] **Amplificação de alimentos de pouquíssima caloria.** Com o teto, o topo virou folha verde:
      espinafre 1568, alface 1330, manjericão 1187 — a divisão por kcal infla qualquer coisa de ~15 kcal.
      É o comportamento esperado de um índice "por caloria", mas vale decidir se é o que se quer ver
      no ranking.
- [x] **Vitamina D dos laticínios fica baixa de propósito** — os registros USDA usados são os sem
      fortificação, porque leite brasileiro não leva vitamina D adicionada (4 UI por 200 ml, contra
      ~120 UI do americano). Confirmado com o usuário em 2026-09-22: não inflar. 88% da vitamina D
      dele vem de ovo. Só muda se o rótulo do produto disser "adicionado de vitaminas A e D".
- [ ] **Micros de itens de marca são estimativa.** Rótulo brasileiro não declara micronutriente, então
      leites/iogurtes/queijos recebem os micros de um análogo genérico do USDA. Não há campo de
      procedência por nutriente para sinalizar isso na UI.
- [ ] **`Ossobuco`** continua sendo um preparo composto (tem carboidrato e fibra), não um corte.
      Se a intenção era o corte, os valores estão errados; se é o prato, deveria estar em Receitas.
      Também é o único item sem colina — o registro USDA do músculo bovino não publica esse nutriente.
- [ ] **`carne`** segue com nome genérico, ao lado de `patinho`, `costela` e `ossobuco`.

### Causa raiz no formulário Manual

Salvar o ManualFoodForm com campos vazios grava `0`, e `0` é indistinguível de "medido como zero".
Foi o que produziu `Patinho cru`, `Patinho moído cru` e `Requeijão Aviação` com 42 campos zerados
(IND 0), e o fígado com colesterol/cobre/fósforo/selênio em 0 dentro de um registro USDA correto.
Enquanto o form gravar `0` em vez de omitir o campo, o problema se repete a cada alimento novo.

### Bug de dado, à parte

`chicken breast` tem `quantityKey: ""` mas o schema marca o campo como `required` → qualquer `.save()`
nesse doc falha na validação (precisei de `validateBeforeSave: false`).

---

# Levantamento de simplificações (2026-10-06)

Auditoria somente leitura sobre o `main` (53ee68b), ~21,6 mil linhas em `src`. Linhas removidas
são estimativas. Ordem: dados primeiro (Fases 0–3), UI depois (Fases 4–6).
Nada foi alterado ainda — aguardando aprovação.

## Fase 0 — Divergência a resolver antes de tudo

- [x] **"Receita não vira favorito" não está no código.** (reimplementado em 2026-10-06) `routes/recipes.ts:32-57, 94-96, 121`
      ainda faz upsert/delete de `FavoriteFood` na categoria "Receitas"; `utils/servings.ts` não
      existe em nenhum branch; o PATCH (`recipes.ts:99-102`) sobrescreve o diário sem escalar pela
      quantidade. Decidir: reimplementar a decisão de 12/09 ou corrigir a memória.

## Fase 1 — Dados: remoção de peso morto (risco baixo)

- [x] Apagar `components/NutritionLookup/index.tsx` (246 linhas, não importado); manter só os
      estilos ainda usados por `NutrientTable` e `FavoritesList`
- [x] Remover dependências sem uso: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`,
      `@types/styled-components`
- [x] Backend sem chamador: `routes/foodImage.ts` (49), `GET /daily-meals/dates`,
      POST/DELETE de `recipeCategories.ts`
- [x] Scripts de execução única: `fixProteinsUsda.ts`, `fixMeatsDairyUsda.ts`, `backfillLeite.ts`
      (473 linhas), `packages/backend/scripts/*.mjs` (62, dois já quebrados), `scripts/seed-favorites.sh`
- [ ] (adiado — a imagem da tabela é gravada mas nunca devolvida; decidir se volta a ser exibida) Campo legado `FavoriteFood.image`: o front lê em `FavoritesList:555, 1280` mas a API nunca devolve
- [x] `React.lazy` por rota em `App/index.tsx:3-13` (Articles tem 123 KB estáticos; recharts em 4 páginas)

## Fase 2 — Dados: fonte única por conceito

- [x] (parcial — `utils/keys.ts` cobre refeições e o `/propagate`; os favoritos gravados sem underscore pelo POST continuam como estão, unificar exige migração do banco) **Chaves:** três convenções de `foodKey`/`quantityKey` (com e sem underscore). Bug: `/propagate`
      (`favorites.ts:289, 322`) não casa nomes com mais de uma palavra. Criar `utils/keys.ts`
      (risco médio — dados existentes)
- [x] **Nutrient/Ingredient no backend:** shape declarado 16 vezes (7 sub-schemas + 9 interfaces).
      Um `models/shared.ts` (~110 linhas)
- [x] **Parser de quantidade:** 3 no backend (`parseGrams`, `parseQuantityGrams`, `parseAmount`) → 1 em `utils/`
- [x] **Tratamento de erro:** 39 blocos `try/catch → 500` → `asyncHandler` + middleware (~120 linhas)
- [x] **`/propagate`:** bloco de receitas e de refeições idênticos (`favorites.ts:270-332`) e script gêmeo
      (`propagateFavorites.ts`). Um helper compartilhado; escapar o nome no regex; `bulkWrite` no diário
- [x] **Front — utils ignorados:** `boldKeys`/`indentKeys`/`NUTRIENT_ORDER` em `FavoritesList:93-95`;
      `MACRO_KEYS`/`VITAMIN_KEYS`/`MINERAL_KEYS` em 3 arquivos de constantes; `perServing` em 2 lugares;
      normalizador de acentos em 2 (busca de Meal/Recipe é sensível a acento) (~70 linhas)
- [x] **Datas:** helpers copiados em Home, DailyTracker, Purchases, StockList → `utils/date.ts` (~35 linhas)
- [x] **Tipos:** `Recipe`, `DailyMealEntry`, `DaySummary` locais às páginas; `foodSuggestions.ts` redeclara
      `SavedMeal`/`SavedRecipe` → tudo em `types.ts`

Nota: `MINERAL_KEYS` do Histórico passou a usar as cores do Planner (as antigas repetiam ciano em sódio e zinco).
O `handle()` cobriu 31 handlers; `credits.ts`, `calories.ts` e os catches especiais de `receipts.ts` ficaram como estavam.

## Fase 3 — Dados: fluxo e carga

- [x] **`/api/favorites` buscado em 5 lugares** (App, MealForm, RecipeForm, ShoppingList, foodSuggestions),
      só o App normaliza o `dv`. Um `FavoritesContext` nos moldes de `dv/DvContext.tsx`
- [x] **Cache de favoritos fica velho:** `meals.ts` e `recipes.ts` gravam `FavoriteFood` sem invalidar o
      cache em memória de `favorites.ts`
- [x] **Payloads:** `GET /api/recipes` devolve base64 da imagem + nutrientes de cada ingrediente, sem
      `.lean()`/projeção; idem resumo do diário (`dailyMeals.ts:60`) e `calories.ts` (4 `findOne` em série)
- [ ] (descartado — depois da Fase 0 as duas rotas divergem: refeição espelha favorito, receita propaga porções) **Meal × Recipe no backend:** rotas quase iguais → fábrica `createIngredientCrudRouter` (~120 linhas)
- [ ] (movido para a Fase 5, junto com a tela única) **Meal × Recipe no front (lógica):** `MealForm:18-185` ≈ `RecipeForm:21-242` → hook
      `useIngredientForm` (~250 linhas)
- [x] **FavoritesList:** padrão PATCH-e-map 6 vezes, upsert-e-sort 3 vezes, derivação da lista sem
      `useMemo` (~120 linhas)
- [ ] (movido para a Fase 5) Hooks pequenos: `useApiList`, `useToast`, `useBodyScrollLock` (~60 linhas)
- [x] `routes/receipts.ts` (774): mover parsers NFe e scrapers para `services/` (legibilidade, não linhas)

Nota: `foodSuggestions.ts` (autocomplete do Planner) ainda busca `/api/favorites` por conta própria, com cache de módulo.
`GET /api/recipes` ganhou `.lean()` mas continua devolvendo a imagem — a lista de receitas exibe a capa.

## Fase 4 — UI: base

- [x] Estilos mortos (~250 linhas): Purchases `Compare*`/`PPU*`, DailyTracker `History*`/`EntryQty*`,
      FavoritesList `ExpandedRow`/`FoodImageCircle`/`EditIcon`, App `TitleEmoji`
- [x] (feito como variáveis CSS em `styles/global.ts`, 423 ocorrências) `styles/tokens.ts`: 1.239 hex literais, 198 distintos (`#c05470` ×135 em 17 arquivos), 21 raios,
      29 font-sizes. Pré-requisito das próximas
- [x] (15 primitivos, só cópias byte a byte) Primitivos em `components/ui`: `PageContainer` (×6), `SectionTitle` (×5), `StatusText`
      (ErrorText ×6, Empty ×15), `Badge` (×20), `Chevron` (×10), `Toast` (×4) (~350 linhas)
- [ ] (não feito — os 12 botões e 14 inputs divergem em raio, padding e fonte; unificar é redesenho visual e precisa de decisão) Controles: `Button` (12 primários + 8 ícone), `Input` (23), `Field` (~400 linhas)

Verificação: capturas das 11 páginas (desktop e celular) idênticas pixel a pixel antes e depois.

## Fase 5 — UI: componentes compostos

- [x] (feito em `components/composition`: `useComposition`, `CompositionModal`, `IngredientPicker`, `CompositionCard`, `NutritionTotalCard`; o modal de Refeições adotou o visual do de Receitas) **MealForm + RecipeForm = uma tela:** 28 de 44 styled idênticos, 272 de 350 linhas de JSX iguais →
      `FoodCompositionForm` + `CompositionCard` com slots para os extras de receita (~610 linhas)
- [ ] (não feito — os três dropdowns têm marcação e dados diferentes; ganho pequeno para o risco) `FoodAutocomplete` promovido a `components/` (Meal e Recipe refazem inline) + `CategoryPicker`
      (StockList, RecipeForm, FavoritesList) (~250 linhas)
- [ ] (não feito — mexe na ordem de blur/submit das edições de favoritos, que só dá para validar gravando no banco) `InlineEdit` e `EditableQty`: 5 edições inline em FavoritesList (41 `useState`), 2 em StockList,
      toggle do `QtySelect` 4 vezes (~200 linhas)
- [ ] (não feito) `ImageUploadButton` (2 em FavoritesList, 1 em RecipeForm); cromo de gráfico DailyTracker/HistoryChart

Também entraram aqui `hooks/useToast.ts` e `hooks/useBodyScrollLock.ts` (vindos da Fase 3).
Verificação: fluxo de modal de receita e de refeição exercitado no navegador (buscar sem acento, adicionar, remover, fechar) sem nenhuma escrita; lista de receitas igual à linha de base a menos de antialiasing de texto.

## Fase 6 — UI: arquivos grandes

- [x] `Articles/index.tsx` (2.074 → 181): um arquivo por artigo em `articles/`, cada um carregado sob demanda
- [x] (parcial — `NutritionLabel` e `NutritionEditor` saíram, index em 1.048; busca, detalhe e sidebar seguem juntos porque compartilham ~40 estados) `FavoritesList/index.tsx` (1.310): separar `NutritionEditor`, painel de busca, painel de detalhe, sidebar
- [x] (index em 674; `types.ts`, `helpers.ts`, `CompareSection.tsx`, `ExpensesChart.tsx`) `Purchases` (1.007 + 1.242 de estilos, 26 `useState`): extrair `CompareSection`, `ExpensesChart`, formatadores
- [ ] (não feito) `DailyTracker` (672): linha de entrada duplicada entre lista e grade

## Totais estimados

| Bloco | Linhas |
|---|---|
| Backend `src` (Fases 1–3) | ~600 |
| Scripts de execução única | ~535 |
| Front, dados (Fases 1–3) | ~850–950 |
| Front, UI (Fases 4–6) | ~2.300–2.500 |

Não verificado: sobreposição entre `NutritionEditor` (`FavoritesList:97-250`) e `ManualFoodForm`;
abas de Purchases/Articles contra as do App.

## Revisão (2026-10-06)

Feito no branch `simplificacoes`, um commit por fase (0 a 6). `src` foi de 21.657 para 19.383 linhas (-2.274).
Verificação: `tsc` limpo nos dois pacotes, `vite build` ok, 11 páginas + 10 artigos + modais de receita e
refeição + detalhe de alimento abertos no navegador sem erros e sem nenhuma escrita no banco.

Ficou em aberto:
- Unificar botões e inputs (decisão visual: qual raio, padding e fonte valem para todos)
- `InlineEdit`/`EditableQty` em FavoritesList e StockList; `CategoryPicker`; `ImageUploadButton`
- Chaves de favorito com e sem underscore (precisa de migração do banco)
- `FavoriteFood.image`: gravado, nunca devolvido pela API; editar quantidade o perde (`FavoritesList` reenvia `fav.image` vazio)
- Refeição ainda é espelhada como favorito ("Refeições") e aparece duas vezes no autocomplete do Planner — mesmo problema que as receitas tinham
- Aviso de `key` ausente em `ArticleDecocao` (já existia)
- Conferir no banco se sobrou favorito na categoria "Receitas" ou entrada de diário com quantidade "N ingredientes"


---

# Segunda rodada de simplificações (2026-10-06)

Auditoria somente leitura sobre o branch `simplificacoes` (887e543). Nada alterado — aguardando aprovação.
"Leitura" = dá para validar no navegador sem gravar no banco; "escrita" = só se valida gravando.

## Bugs encontrados no caminho

- [x] `HistoryChart/index.tsx:84` divide as calorias por `7` fixo e o resto por `n` — com menos de 7 dias
      registrados a média de kcal sai menor do que é
- [x] Editar a quantidade de um favorito faz DELETE e depois POST (`FavoritesList/index.tsx:303-315`): se o POST
      falhar o favorito some (catch vazio), e o POST não reenvia `composition` nem `foodEN`, que se perdem
- [x] `ManualFoodForm` não aceita vírgula decimal ("1,5" vira 1); o `NutritionEditor` aceita
- [ ] Mobile: `app/food/[id].tsx:66` lê `foodImage` da listagem, que não devolve mais — fotos quebradas
- [x] `ShoppingList` 94-122 sem try/catch; 8 catches vazios em FavoritesList

## Fase A — Front, validável por leitura

- [x] `utils/summary.ts`: `DaySummary`, `avgNutrient`, `avgPercent` para Home (73-94) e HistoryChart (84-93); corrige o `/7`
- [x] `useFoodSuggestions()` lendo favoritos do contexto (some o fetch próprio e o `suggestionsCache`)
- [x] DailyTracker: remover `editQtyValue` morto; tabela inline 513-528 → `<NutrientTable>`; gráfico 332-450 → `DayChart.tsx`
- [x] Categorias: tirar 'Receitas' de `FavoritesList/constants.ts`, constante `UNCATEGORIZED` (9 literais), unir com `ManualFoodForm/constants.ts`
- [x] `types.ts`: trazer `DailyMealEntry`, `StockItem`, `ShoppingItem`, `DaySummary`, `SuggestionItem`; mover `getNutrient`/`withCurrentDv` para `utils/nutrients.ts`
- [x] (feito o `SearchPanel.tsx`, index em 800 linhas; `useFavoriteSections` não) FavoritesList: `SearchPanel.tsx` (estado 57-66, handlers 117-190, JSX 484-643, ~260 linhas) e `useFavoriteSections` (sidebar e derivações)
- [x] (`toKey` feito; `draftToNutrients` não — os dois formulários têm regras diferentes para zero) `toKey()` no front (5 cópias de `toLowerCase().replace(/\s+/g, '_')`); `draftToNutrients()` comum a ManualFoodForm e NutritionEditor
- [x] (parcial: 1 estilo morto, 2 aliases, 6 variáveis novas; `ui.Section` e os botões de ícone não são cópias exatas) Estilos: 9 grupos idênticos restantes, `ui.Section` (cartão de 4 páginas), botões de ícone quase iguais (5),
      segunda leva de variáveis (`#475569`, `#a84560`, `#fdfaf8`, `#efbdca`, `#ddd5ea`, `#16a34a`)

## Fase B — Backend, sem mudança de comportamento

- [x] `/compare`: laço por produto vai para `priceCompare.ts` (`compareProduct`), Atacadão e Carrefour no mesmo formato; 9 `any` e 7 exports somem (~45 linhas)
- [x] `pickDefined(body, keys)` para os 4 "monta objeto de update" (meals, recipes, stock, favorites)
- [x] `syncMealFavorite()` em `meals.ts` (POST e PATCH repetem o espelho; PATCH faz dois finds)
- [x] `edamamApi.ts`: `lastFailReason` global mutável → retorno `{ ok, reason }`; blocos duplicados; `NUTRIENT_DEFS` sai para `utils/nutrients.ts`
- [x] `calories.ts`: usar `handle()`, um `toResponse()` para favorito e cache
- [x] (o "foodKey is required" ficou como estava: só 2 usos iguais) `dailyMeals.ts`: guardas de intervalo e de lote duplicadas; `favorites.ts`: tipos de body inline, 3× "foodKey is required", `/propagate` para `services/`
- [ ] (não feito — scripts que gravam no banco, sem como testar; ganho de ~30 linhas) Scripts: `scripts/_run.ts` (preâmbulo em 6 arquivos), unir `backfillNutriScore` + `recalcIND`, `GRAMS_BY_FOOD` para módulo de dados
- [x] (22 logs removidos nas rotas e 4 no Edamam; exports de `nutriScore.ts` fechados) ~30 `console.log` de sucesso que repetem o middleware de tempo; exports sem uso em `nutriScore.ts`

## Fase C — Front, só valida gravando

- [x] (`components/InlineEdit`: nome, marca e quantidade do favorito; quantidade da lista de compras. Despensa ficou como estava: a edição é disparada por botão externo) `InlineEdit` (nome, marca, quantidade em FavoritesList; StockList; ShoppingList) — tira 6 estados e o hack de `stopPropagation`
- [x] (`scaleTo()` + PATCH com `quantity`/`newQuantityKey`: troca no próprio registro, 409 se a quantidade já existe; o PATCH devolve a nota recalculada e o contexto a aplica) `buildScaledFavorite()` para `handleQuantitySubmit` e `handleAltQtySubmit`; trocar DELETE+POST por operação segura
- [ ] (não feito — o painel ainda usa ~15 estados da página; ganho seria só de linhas) `DetailPanel.tsx` em FavoritesList (depende do InlineEdit)
- [x] Purchases: `ManualReceiptForm.tsx` e `CreditForm.tsx` (~150 linhas, 10 estados a menos)
- [x] (`hooks/useCrudList`: Despensa e Lista de compras; Compras continua com as duas listas próprias) `useCrudList<T>(path)` para Stock, Shopping, recibos e créditos (~60 linhas)
- [x] (FavoritesList, SearchPanel, ShoppingList; o bug de não conseguir limpar a marca apareceu aqui e foi corrigido no backend) Erros visíveis no lugar dos catches vazios

## Decisões do usuário

- [x] (apagado em 2026-10-06; o celular passa a usar o PWA, reativado no mesmo commit) `packages/mobile` (1.449 linhas, último commit em 2026-05-11, fotos quebradas): apagar ou consertar?
- [ ] Escala visual: 29 tamanhos de fonte, 20 raios, 12 botões primários e 14 inputs divergentes — unificar muda a aparência
- [x] (mantido) `react-select` só no `QtySelect`: manter (recomendado) ou trocar por `<datalist>`

## Revisão da segunda rodada (2026-10-06)

Fases A (`898eeb4`) e B commitadas. Verificação: `tsc` limpo nos dois pacotes; 11 páginas, modais, detalhe de alimento,
painel de busca, autocomplete do Planner e Histórico abertos no navegador sem erros e sem escrita.
As rotas alteradas do backend só foram exercitadas em GET; POST/PATCH/DELETE e o `/compare` foram conferidos por leitura contra o HEAD.

Mudanças visíveis: média de kcal do Histórico corrigida; a tabela de nutrientes do item expandido no Planner agora é a
mesma das outras telas; detecção de limite da Edamam passou a olhar o status 429 em vez do texto do erro.
Fase C e as decisões (mobile, escala visual, react-select) seguem em aberto.

## Revisão da Fase C (2026-10-06)

Validada com registros de teste criados pela própria UI (prefixo "ZZ Teste Claude") e apagados por `_id` no fim:
favorito (renomear, marca, limpar marca, quantidade incompatível, troca 100g→200g no mesmo registro com composição
e tradução preservadas, outra quantidade, conflito 409), despensa (criar, editar nome), lista (criar, quantidade,
Escape), compras (nota manual, crédito). Nenhuma escrita fora dos registros de teste; nenhum sobrou.

## PWA offline (2026-10-06)

- [x] Cache de leitura em IndexedDB (`offline/kv.ts`) para favoritos, refeições, receitas, perfil, diário e categorias
- [x] Fila local para criar, editar quantidade e remover lançamentos do diário (`offline/index.ts`), reenviada ao voltar a rede com o app aberto
- [x] Indicador "Sem conexão · N pendentes" na barra e marca "pendente" no Planner; recarga do diário ao esvaziar a fila
- Fora de escopo, por decisão: cadastro de alimento e busca Edamam offline; mover lançamentos entre células (bulk) continua só online
- Verificação: no preview de produção (service worker ativo), com a rede desligada pelo Playwright: 2 lançamentos offline,
  remoção de um pendente, reload offline com app e dados do cache, religar → 1 lançamento no servidor e badge some;
  remoção offline de item já salvo sincronizada. Registros de teste apagados no fim.

