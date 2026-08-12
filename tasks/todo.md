# Limpeza do projeto — remoção de redundâncias

Decisões tomadas com o usuário:
- `packages/mobile`: **manter congelado**, não tocar nesta rodada
- `nutriScore`: **backend vira fonte única**
- `NUTRIENT_DEFS`: **deixar duplicado**, é estável
- Escopo: lixo + duplicação + bug do ratio (sem cliente de API, sem fatiar arquivos gigantes)

---

## Fase 1 — Lixo (risco zero)

- [ ] `.gitignore`: adicionar `*.tsbuildinfo`
- [ ] `git rm --cached packages/frontend/tsconfig.tsbuildinfo` (artefato de build versionado)
- [ ] Deletar `.claude/plans/cryptic-sniffing-pumpkin.md` e `hidden-crafting-sparrow.md` (planos concluídos)
- [ ] Deletar `packages/backend/src/scripts/migrateB9.ts` (folate→vitaminB9, one-off já aplicado)
- [ ] Deletar `packages/backend/src/scripts/migrate-vitamind-to-ui.ts` (mcg→UI, one-off já aplicado)
- [ ] **Manter** `backfillNutriScore.ts` e `recalcIND.ts` — são re-executáveis e voltam a ser úteis
      quando as regras de score mudarem. Expor como scripts npm no backend para ficarem descobríveis.

## Fase 2 — nutriScore: backend como fonte única

Causa raiz da duplicação: `calories.ts` devolve `nutriScore` mas não `nutriScoreGrade`,
então o front recalcula tudo só para obter a letra A–E.

- [ ] `routes/calories.ts`: trocar `calculateNutriScore` por `calculateScore` nos 3 returns,
      devolvendo `nutriScore` **e** `nutriScoreGrade`
- [ ] Rodar `backfillNutriScore` para preencher `nutriScoreGrade` no legado
- [ ] `types.ts`: `NutritionResult` ganha `nutriScoreGrade`
- [ ] `FavoritesList:935`: ler o grade da resposta em vez de recalcular
- [ ] `FavoritesList:1281`: remover o fallback ternário (legado já preenchido)
- [ ] **Deletar** `packages/frontend/src/utils/nutriScore.ts` (116 linhas)

## Fase 3 — Duplicação interna do frontend

- [ ] `src/utils/nutrients.ts` — `sumNutrients` unificado
      (3 cópias idênticas: DailyTracker:35, MealForm:34, RecipeForm:17)
- [ ] `src/utils/quantity.ts` — `parseQty` + `calcRatio` + `scaleNutrients`,
      extraídos de FavoritesList, **renomeando o campo `API_BASE` → `value`**
      (find-and-replace global corrompeu o nome do campo local em `parseQty`)
- [ ] **Corrige bug:** aplicar `calcRatio` em MealForm:174, RecipeForm:137 e DailyTracker:257.
      Hoje usam regex ingênua `/(\d+(?:\.\d+)?)/`: mudar `100g` → `0,5kg` casa só o `"0"`,
      ratio vira 0 e **zera todos os nutrientes** do ingrediente
- [ ] `src/hooks/useClickOutside.ts` — 7 arquivos repetem o mesmo `useEffect` de `mousedown`
      (CustomSelect, QuickAdd, DailyTracker, FavoritesList, RecipeForm, StockList, MealForm)
- [ ] Tipos locais → `types.ts`: `Ingredient`/`Favorite`/`Meal` (MealForm),
      `FavoriteEntry` (ShoppingList, ManualFoodForm), `Favorite` (foodSuggestions)

## Fase 4 — Verificação

- [ ] `npm run build:backend` (tsc) e `npm run build:frontend` (tsc -b) limpos
- [ ] Editar quantidade de ingrediente em Receitas trocando unidade (`100g` → `0,5kg`) → ratio 5×
- [ ] Buscar alimento novo → nutriScore + letra vindos da API
- [ ] Lista de Alimentos → grades corretos após o backfill
- [ ] Dropdowns (click-outside) seguem fechando nas 7 telas

---

## Revisão

**Saldo:** 29 arquivos, +225 / −702 linhas. Backend e frontend compilam limpos.

### O que saiu
- `frontend/src/utils/nutriScore.ts` (116 linhas) — backend virou fonte única
- `migrateB9.ts` + `migrate-vitamind-to-ui.ts` — migrações one-off já aplicadas
- `tsconfig.tsbuildinfo` do versionamento + 2 planos concluídos
- `sumNutrients` 3 cópias → 1; `calcRatio`/`parseQty` 2 cópias → 1;
  click-outside 7 arquivos → 2 justificados; tipos locais `Ingredient`/`Favorite`/`Meal`/`FavoriteEntry` → `types.ts`

### O que entrou
- `utils/nutrients.ts`, `utils/quantity.ts`, `hooks/useClickOutside.ts`
- `calories.ts` devolve `nutriScoreGrade`; `NutritionResult` passou a declarar os dois campos
- Scripts `backfill:nutriscore` e `recalc:ind` no package.json (com dotenv resolvido por `__dirname`,
  antes só funcionavam se rodados da raiz)

### Bugs corrigidos no caminho
1. **Ratio de quantidade** em Receitas/Refeições/Diário: a regex `/(\d+(?:\.\d+)?)/` ignorava a unidade.
   `120g → 0,5kg` zerava os nutrientes; `100g → 1kg` dividia por 100 em vez de multiplicar por 10;
   `100g → 200ml` passava batido com ratio 2. Agora usa `calcRatio` com normalização de unidade.
2. **`QtySelect` cancelava toda seleção**: o `react-select` emite `onMenuClose` **antes** de `onChange`,
   então o guarda `selectedRef` nunca estava setado a tempo e o `onCancel` atropelava o `onSelect`.
   Ficava invisível porque nada era renderizado após cancelar. Corrigido adiando a decisão do
   `handleMenuClose` para depois do `onChange` do mesmo evento.
3. **Campo `API_BASE` dentro de `parseQty`**: find-and-replace global corrompeu o nome do campo local
   (`{ API_BASE: number, type }`). Renomeado para `value` ao extrair para `utils/quantity.ts`.

### Verificação executada
- Backfill: 168 favoritos atualizados, **0 sem `nutriScoreGrade`**
- API: `Maionese 12g` → `nutriScore 14, grade D`; `tomate` → `nutriScore 372.6, grade null` ✓
- UI (Playwright): lista de Alimentos exibe IND e escala A–E batendo com o banco;
  `120g → 0,5kg` = **667 kcal** (antes 0); `0,5kg → 200ml` mostra erro e preserva o valor;
  dropdowns de QuickAdd e CustomSelect fecham ao clicar fora; Diário, Despensa e Refeições sem erro de runtime

---

## Rodada 2 — cliente de API (feita na sequência)

`utils/api.ts` com `api.get/post/patch/put/delete`: monta a URL, serializa o corpo,
checa o `res.ok` e devolve o payload tipado. Falhas viram `ApiError` com a mensagem
que o backend mandou em `{ error }`. Os 73 `fetch()` de 15 arquivos migrados — saldo −222 linhas.

Ganho de comportamento: a busca só exibia a mensagem do servidor no 404 e engolia o resto
como `'Failed to fetch'`. O **429 de rate limit da Edamam** agora chega na tela.

**Incidente:** o teste de escrita apagou os 37 itens comprados da lista de compras.
O seletor `*:has-text("ITEM") >> button` casa todo ancestral que contém o texto (59 botões),
e o clique em lote acertou o "Limpar", que dispara `DELETE /api/shopping-list/checked`.
Decisão do usuário: não restaurar. **Nunca clicar em botões em lote por seletor amplo
contra dados reais** — ver `lessons.md`.

### Não feito (fora do escopo acordado)
- `packages/mobile` — congelado por decisão; segue divergente na taxonomia de categorias
- `NUTRIENT_DEFS` duplicado front/back — mantido, é estável
- `Articles/index.tsx` (2074 linhas) e `FavoritesList/index.tsx` (1521) sem fatiar
- `MealForm` e `RecipeForm` seguem sendo quase o mesmo componente
