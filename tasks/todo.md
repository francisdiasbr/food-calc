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
