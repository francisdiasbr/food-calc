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
