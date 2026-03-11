# Plano: Categorização de favoritos

## Contexto
Adicionar tag de categoria ao lado da estrela na lista de favoritos. Categorização híbrida: OpenAI sugere automaticamente ao salvar, usuário pode trocar clicando na tag (dropdown inline).

**Categorias (10):** Frutas, Vegetais, Grãos, Proteínas, Laticínios, Industrializado, Bebidas, Doces, Gorduras, Outros

## Arquivos a modificar

### 1. Constante compartilhada de categorias

**Novo arquivo: `packages/frontend/src/constants/categories.ts`**
```ts
export const FOOD_CATEGORIES = [
  'Frutas', 'Vegetais', 'Grãos', 'Proteínas', 'Laticínios',
  'Industrializado', 'Bebidas', 'Doces', 'Gorduras', 'Outros',
] as const;
export type FoodCategory = typeof FOOD_CATEGORIES[number];
```

Cores por categoria (para a tag):
- Frutas: rosa/magenta
- Vegetais: verde
- Grãos: âmbar/marrom
- Proteínas: vermelho
- Laticínios: azul claro
- Industrializado: cinza
- Bebidas: ciano
- Doces: rosa claro
- Gorduras: amarelo
- Outros: cinza neutro

### 2. Backend — Model (`packages/backend/src/models/FavoriteFood.ts`)
- Adicionar `category?: string` na interface `IFavoriteFood`
- Adicionar `category: { type: String }` no schema

### 3. Backend — Rota POST/PATCH (`packages/backend/src/routes/favorites.ts`)
- Adicionar `category?: string` no `FavoriteRequest`
- Incluir `category` no `findOneAndUpdate` do POST (upsert)
- Adicionar `category` ao PATCH (permitir atualizar categoria separadamente)

### 4. Backend — Rota de categorização automática (`packages/backend/src/routes/favorites.ts`)
- No POST, se `category` não for enviado, chamar OpenAI gpt-4o-mini para classificar o alimento
- Prompt simples: dado o nome do alimento, retornar uma das 10 categorias
- Se OpenAI falhar, usar `'Outros'` como fallback

### 5. Frontend — Types (`packages/frontend/src/types.ts`)
- Adicionar `category?: string` em `NutritionResult`

### 6. Frontend — FavoritesList interface (`packages/frontend/src/components/FavoritesList/index.tsx`)
- Adicionar `category?: string` em `FavoriteEntry`
- Estado `editingCategoryKey` + dropdown inline ao clicar na tag
- Tag exibida à esquerda, depois da estrela e antes do nome
- Ao selecionar categoria no dropdown, chamar PATCH para salvar
- Passar `category` em todos os POSTs existentes:
  - `handleQuantitySubmit` (delete+create)
  - `handleImageUpload`

### 7. Frontend — NutritionLookup (`packages/frontend/src/components/NutritionLookup/index.tsx`)
- No `handleToggleFavorite`, enviar `category` no POST (se existir no result)
- Não precisa de UI aqui — categoria é atribuída automaticamente pelo backend

### 8. Frontend — Styles (`packages/frontend/src/components/FavoritesList/styles.ts`)
- `CategoryTag` — tag colorida com cores por categoria, clicável
- `CategoryDropdown` — dropdown absoluto posicionado sobre a tag ao clicar

## Fluxo

1. Usuário favorita "Banana" na Info Nutricional
2. POST `/api/favorites` sem `category` → backend chama OpenAI → classifica como "Frutas" → salva
3. Na aba Favoritos, "Banana" aparece com tag **Frutas** (rosa) ao lado da estrela
4. Usuário clica na tag → dropdown com 10 opções → seleciona outra → PATCH salva

## Pontos de atenção
- A classificação via OpenAI é assíncrona mas acontece no mesmo request de save
- Se não houver OpenAI key, fallback para "Outros"
- Favoritos antigos sem categoria aparecem como "Outros" ou sem tag (graceful)

## Verificação
1. Favoritar um alimento → verificar que tag aparece automaticamente
2. Clicar na tag → dropdown aparece → selecionar outra categoria → persiste após reload
3. Favoritos antigos (sem category) → exibem "Outros" ou sem tag
4. Build check: `npx tsc --noEmit` em ambos os packages
