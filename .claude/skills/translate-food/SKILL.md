---
name: translate-food
description: Traduz nomes de alimentos PT-BR para EN no MongoDB. O Claude Code lê documentos sem tradução, traduz, e salva o campo foodEN diretamente no banco.
---

# Tradução de Alimentos — food-calc

O Claude Code traduz nomes de alimentos de PT-BR para EN e salva no campo `foodEN` do MongoDB.

## Quando usar

- Periodicamente para traduzir novos favoritos/cache
- Quando um alimento não é encontrado na Edamam (pode faltar tradução)
- Quando pedir `/translate-food`

## Como funciona

O campo `foodEN` existe nos models `FavoriteFood` e `NutritionCache`. O `buildIngredientString` no `edamamApi.ts` usa `foodEN` (se existir) para montar a query EN para a Edamam.

## Passo 1 — Buscar documentos sem tradução

Conectar ao MongoDB e listar documentos que NÃO têm `foodEN` preenchido:

```bash
# Conectar ao MongoDB do projeto e listar alimentos sem tradução
node -e "
const mongoose = require('mongoose');
require('dotenv').config({ path: 'packages/backend/.env' });
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const favs = await mongoose.connection.db.collection('favoritefoods').find({ \$or: [{ foodEN: { \$exists: false } }, { foodEN: '' }, { foodEN: null }] }).project({ food: 1, _id: 1 }).toArray();
  const cache = await mongoose.connection.db.collection('nutritioncaches').find({ \$or: [{ foodEN: { \$exists: false } }, { foodEN: '' }, { foodEN: null }] }).project({ food: 1, _id: 1 }).toArray();
  console.log('=== Favoritos sem tradução ===');
  favs.forEach(f => console.log(f._id.toString(), '|', f.food));
  console.log('=== Cache sem tradução ===');
  cache.forEach(c => console.log(c._id.toString(), '|', c.food));
  console.log('Total:', favs.length + cache.length);
  await mongoose.disconnect();
});
"
```

## Passo 2 — Traduzir

Para cada alimento listado, o Claude Code deve traduzir o nome de PT-BR para EN.

Regras de tradução:
- Usar a tradução alimentar (ex: "manga" → "mango", não "sleeve")
- Manter forma singular
- Termos compostos devem ser traduzidos como expressão (ex: "peito de frango" → "chicken breast")
- Se o termo já está em inglês, manter como está
- Se o termo é um nome próprio/marca, manter como está

## Passo 3 — Salvar no MongoDB

Para cada tradução, executar o update no MongoDB:

```bash
# Exemplo: atualizar um favorito
node -e "
const mongoose = require('mongoose');
require('dotenv').config({ path: 'packages/backend/.env' });
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  // Favoritos
  await mongoose.connection.db.collection('favoritefoods').updateOne(
    { _id: new mongoose.Types.ObjectId('ID_AQUI') },
    { \$set: { foodEN: 'TRADUCAO_AQUI' } }
  );
  // Cache
  await mongoose.connection.db.collection('nutritioncaches').updateOne(
    { _id: new mongoose.Types.ObjectId('ID_AQUI') },
    { \$set: { foodEN: 'TRADUCAO_AQUI' } }
  );
  await mongoose.disconnect();
});
"
```

Para eficiência, agrupar múltiplos updates em um único script usando `bulkWrite`:

```bash
node -e "
const mongoose = require('mongoose');
require('dotenv').config({ path: 'packages/backend/.env' });
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const updates = [
    { id: 'ID1', foodEN: 'translation1' },
    { id: 'ID2', foodEN: 'translation2' },
    // ...
  ];

  for (const collection of ['favoritefoods', 'nutritioncaches']) {
    const ops = updates.map(u => ({
      updateMany: {
        filter: { food: { \$regex: new RegExp('^' + u.foodEN.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\\\$&') + '\$', 'i') } },
        update: { \$set: { foodEN: u.foodEN } }
      }
    }));
    // Ou por ID específico:
    const opsById = updates.map(u => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(u.id) },
        update: { \$set: { foodEN: u.foodEN } }
      }
    }));
    await mongoose.connection.db.collection(collection).bulkWrite(opsById);
  }

  console.log('Traduções salvas!');
  await mongoose.disconnect();
});
"
```

## Passo 4 — Verificar

Após salvar, listar novamente para confirmar que não há pendentes:

```bash
node -e "
const mongoose = require('mongoose');
require('dotenv').config({ path: 'packages/backend/.env' });
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const remaining = await mongoose.connection.db.collection('favoritefoods').countDocuments({ \$or: [{ foodEN: { \$exists: false } }, { foodEN: '' }, { foodEN: null }] });
  const remainingCache = await mongoose.connection.db.collection('nutritioncaches').countDocuments({ \$or: [{ foodEN: { \$exists: false } }, { foodEN: '' }, { foodEN: null }] });
  console.log('Favoritos pendentes:', remaining);
  console.log('Cache pendentes:', remainingCache);
  await mongoose.disconnect();
});
"
```

## Arquivos relevantes

- `packages/backend/src/models/FavoriteFood.ts` — campo `foodEN`
- `packages/backend/src/models/NutritionCache.ts` — campo `foodEN`
- `packages/backend/src/services/edamamApi.ts` — `buildIngredientString(food, quantity, foodEN?)` usa `foodEN` se disponível
- `packages/backend/src/routes/calories.ts` — busca `foodEN` do cache/favorito antes de chamar Edamam
