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
- [ ] demais categorias

### Pendente até o fim da auditoria — propagação em lote (decisão do usuário, 2026-09-22)

O diário **não** se atualiza sozinho: `DailyMeal` guarda cópia dos nutrientes e casa só por `food` (string),
sem `foodKey`. Idem `Meal.ingredients` e `Recipe.ingredients`. Corrigir o favorito não toca no histórico.

Quando a auditoria terminar, rodar **uma única** propagação cobrindo tudo que foi corrigido:

- [ ] Reescalar os nutrientes novos em cada `DailyMeal` afetada pelo fator `kcal_da_entrada ÷ kcal_antigo_do_favorito`
- [ ] Atualizar os ingredientes das receitas afetadas e recalcular `totalCalories` / `totalNutrients`
- [ ] Alinhar nomes renomeados nas entradas antigas (ex.: `Peito de frango assado` → minúsculo, 9 entradas)

Pendências mapeadas até aqui — **82 entradas de diário e 14 receitas**:

- **Proteínas (30):** 18 `ovo`, 9 `Peito de frango assado`, 2 `peito de frango (cru)`, 1 `salmão`.
  Receitas: Brownie, Bolo sem glúten, Milanesa de patinho, Lasanha de frango, Green curry, Carbonara.
- **Carnes (17):** 7 `carne`, 6 `sobrecoxa de frango assada`, 2 `costela`, 1 `Patinho cru`, 1 `Patinho moído cru`.
  Receitas: Milanesa de patinho, Bife de patinho, Kibe de forno, Massa à bolonhesa, Sopa de legumes.
- **Laticínios (35):** 18 `Leite Integral`, 6 `Leite Semi Desnatado`, 4 `iogurte integral`,
  4 `Requeijão Aviação`, 3 `iogurte`. Receitas: molho branco, Carbonara, Massa Alfredo.

⚠️ `sobrecoxa de frango assada` mudou de crua para assada (kcal 221→232, proteína 16,5→23,3), então
as 6 entradas não podem ser só reescaladas — os valores mudaram de natureza, não de escala.

**Fora de escopo por ora:** dar `foodKey` a `DailyMeal` e criar propagação automática favorito → diário
(análoga à que já existe em `routes/recipes.ts:99`).

### Decisões em aberto

- [ ] **Teto de %DV no IND?** Sem teto, o fígado sai com IND 3427 (cobre = 1428% DV, B12 = 2941%,
      vit. A = 1049%) e achata a escala de todo o resto. Limitar cada nutriente a 100% mudaria a nota
      de todos os alimentos do app — decidir antes de auditar as categorias restantes.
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
