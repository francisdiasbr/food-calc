---
name: populate-food-images
description: Busca e popula imagens de alimentos no MongoDB. O Claude Code busca imagens via web search seguindo regras visuais específicas e salva a URL no campo foodImage.
---

# Populate Food Images — food-calc

O Claude Code busca imagens representativas de alimentos e salva no campo `foodImage` dos favoritos no MongoDB.

## Quando usar

- Periodicamente para popular imagens de novos favoritos
- Quando pedir `/populate-food-images`
- Após adicionar novos alimentos aos favoritos

## Regras visuais para escolha da imagem

A imagem DEVE seguir estas regras obrigatoriamente:

1. **SOMENTE o alimento em questão** — a foto deve mostrar APENAS o alimento, sem acompanhamentos, guarnições, molhos, ervas decorativas ou outros elementos. Ex: "salsicha" deve ser uma foto de salsicha sozinha, não um prato de salsicha com chucrute e mostarda.
2. **Quantidade unitária** — se o alimento é contabilizado por unidade (ex: salsicha, pão, ovo, banana), a foto deve mostrar **uma única unidade** centralizada. Não mostrar várias unidades empilhadas ou espalhadas.
3. **Fundo neutro e limpo** — preferencialmente branco, madeira clara ou mármore. Sem pratos decorados, toalhas coloridas ou cenários complexos.
3. **Produtos com marca especificada** — se o nome indica fabricante/produto (ex: "Ricota Atilatte", "Granola Tutti Giorni", "Leite Parmalat"), buscar a **imagem da embalagem do produto real**. A embalagem é o identificador visual correto para produtos de marca.
4. **Alimento in natura** — para genéricos (sem marca), mostrar fora de embalagem, sem marca visível
5. **Frutas** — mostrar cortada/aberta (fatia de melancia, pêssego cortado ao meio, etc.)
6. **Grãos e farinhas** — mostrar o produto em bowl ou close-up
7. **Carnes** — mostrar o corte cru ou preparado sozinho, sem acompanhamentos
8. **Verduras/legumes** — frescos, com cores vivas, sobre fundo neutro
9. **Qualidade** — alta resolução, boa iluminação, foto profissional de alimento
10. **Sem texto/marca na imagem** — evitar logotipos ou texto sobreposto
11. **Formato** — preferir URLs diretas de imagem (jpg, png, webp)

## Passo 1 — Buscar favoritos sem imagem

Conectar ao MongoDB e listar favoritos sem `foodImage`:

```bash
node -e "
const mongoose = require('mongoose');
require('dotenv').config({ path: 'packages/backend/.env' });
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const favs = await mongoose.connection.db.collection('favoritefoods').find({
    \$or: [{ foodImage: { \$exists: false } }, { foodImage: '' }, { foodImage: null }]
  }).project({ food: 1, foodEN: 1, _id: 1 }).toArray();
  console.log('=== Favoritos sem imagem ===');
  favs.forEach(f => console.log(f._id.toString(), '|', f.food, '|', f.foodEN || '(sem EN)'));
  console.log('Total:', favs.length);
  await mongoose.disconnect();
});
"
```

## Passo 2 — Buscar imagens via web search

### Método preferido: Wikipedia API (mais confiável)

Usar a API do Wikipedia/Wikimedia para obter thumbnails de alta qualidade via `curl`:

```bash
# Busca por thumbnail de 500px do artigo Wikipedia
curl -s "https://en.wikipedia.org/w/api.php?action=query&titles=FOOD_NAME_EN&prop=pageimages&format=json&pithumbsize=500"
```

- Usar o nome em inglês (`foodEN`) como título do artigo Wikipedia
- A resposta JSON contém `thumbnail.source` com a URL direta da imagem
- Se o artigo principal retornar imagem inadequada (ex: campo de arroz ao invés de arroz cozido), buscar artigos mais específicos (ex: "Cooked_rice" ao invés de "Rice")

### Busca por arquivo específico no Wikimedia Commons

Se precisar de uma imagem específica:

```bash
# Busca por arquivo específico e obtém URL direta
curl -s "https://commons.wikimedia.org/w/api.php?action=query&titles=File:NOME_ARQUIVO.jpg&prop=imageinfo&iiprop=url&iiurlwidth=500&format=json"
```

### Busca por nome no Wikimedia Commons

```bash
# Busca por arquivos relacionados ao alimento
curl -s "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=FOOD_NAME+isolated+white+background&srnamespace=6&srlimit=5&format=json"
```

### Método alternativo: WebSearch

Se a API do Wikipedia não retornar resultado adequado:

1. Usar **WebSearch** com query focada em imagem isolada:
   - Sempre incluir "isolated" ou "white background" ou "single" na query
   - Para frutas: `"[fruit name] single isolated white background"`
   - Para carnes: `"[meat name] raw isolated white background"`
   - Para grãos: `"[grain name] isolated close up white background"`
   - Para verduras: `"[vegetable name] single fresh isolated white background"`
   - Genérico: `"[food name] single isolated food photography white background"`
2. Avaliar os resultados — REJEITAR imagens que mostrem o alimento acompanhado de outros elementos
3. Verificar se a URL é acessível (deve retornar imagem, não página HTML)

### Fallback: pngimg.com (imagens isoladas com fundo transparente)

Para alimentos unitários que precisam de foto isolada e não foram encontrados via Wikipedia:

1. Acessar `https://pngimg.com/images/food/[FOOD_NAME]` via **WebFetch**
2. As URLs seguem o padrão: `https://pngimg.com/uploads/[food]/small/[food]_PNG[ID].png`
3. Escolher a imagem com menor resolução que ainda tenha boa qualidade (preferir < 500kb)
4. Fundo transparente (PNG) funciona bem com o `FoodImageCircle` do frontend

### Fallback: Unsplash napi

Para busca programática no Unsplash:

```
WebFetch: https://unsplash.com/napi/search/photos?query=FOOD_NAME+isolated&per_page=5
```

Extrair `urls.small` ou `urls.regular` dos resultados JSON.

**IMPORTANTE**: Ao avaliar imagens, verificar se mostra SOMENTE o alimento. Artigos como "Frankfurter sausage" podem ter imagens de pratos completos. Nesse caso, usar fontes alternativas (pngimg.com, Unsplash, Wikimedia Commons).

**Dica**: Usar o nome em inglês (`foodEN`) tende a dar melhores resultados.

## Passo 3 — Salvar no MongoDB

Para cada imagem encontrada, atualizar o favorito:

```bash
node -e "
const mongoose = require('mongoose');
require('dotenv').config({ path: 'packages/backend/.env' });
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  await mongoose.connection.db.collection('favoritefoods').updateOne(
    { _id: new mongoose.Types.ObjectId('ID_AQUI') },
    { \$set: { foodImage: 'URL_DA_IMAGEM_AQUI' } }
  );
  console.log('Imagem salva!');
  await mongoose.disconnect();
});
"
```

Para eficiência, agrupar via `bulkWrite`:

```bash
node -e "
const mongoose = require('mongoose');
require('dotenv').config({ path: 'packages/backend/.env' });
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const updates = [
    { id: 'ID1', foodImage: 'URL1' },
    { id: 'ID2', foodImage: 'URL2' },
    // ...
  ];
  const ops = updates.map(u => ({
    updateOne: {
      filter: { _id: new mongoose.Types.ObjectId(u.id) },
      update: { \$set: { foodImage: u.foodImage } }
    }
  }));
  await mongoose.connection.db.collection('favoritefoods').bulkWrite(ops);
  console.log(updates.length, 'imagens salvas!');
  await mongoose.disconnect();
});
"
```

## Passo 4 — Verificar

Confirmar que não há pendentes:

```bash
node -e "
const mongoose = require('mongoose');
require('dotenv').config({ path: 'packages/backend/.env' });
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const remaining = await mongoose.connection.db.collection('favoritefoods').countDocuments({
    \$or: [{ foodImage: { \$exists: false } }, { foodImage: '' }, { foodImage: null }]
  });
  const total = await mongoose.connection.db.collection('favoritefoods').countDocuments();
  console.log('Com imagem:', total - remaining, '/', total);
  console.log('Sem imagem:', remaining);
  await mongoose.disconnect();
});
"
```

## Arquivos relevantes

- `packages/backend/src/models/FavoriteFood.ts` — campo `foodImage` (string, URL)
- `packages/backend/src/routes/favorites.ts` — PATCH aceita `foodImage` para update
- `packages/frontend/src/components/FavoritesList/index.tsx` — exibe `foodImage` em círculo ao expandir
- `packages/frontend/src/components/FavoritesList/styles.ts` — `FoodImageCircle` styling
