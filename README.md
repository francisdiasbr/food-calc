# food-calc — Calculadora de Nutrientes

Aplicação para consulta de informações nutricionais, registro de refeições e acompanhamento da dieta diária.

---

## Abas

### Diário
Registro do que foi consumido no dia, organizado por período (Manhã, Tarde, Noite). Aceita alimentos avulsos, refeições e receitas salvas. Mostra o total de calorias e macros do dia.

### Histórico
Gráfico de evolução calórica ao longo dos dias registrados.

### Alimentos
Busca nutricional via Edamam e lista de alimentos favoritos, agrupados por categoria (Proteínas, Frutas, Vegetais, etc.).

**Como buscar:** Digite o nome do alimento em português ou inglês e clique em Buscar. Após obter o resultado, clique na quantidade exibida para editá-la e recalcular os nutrientes.

**Unidades de medida aceitas no campo quantidade:**

| Formato | Exemplo | Comportamento |
|---------|---------|---------------|
| Gramas | `200g` ou `200 gram` | Calcula para 200g do alimento |
| Quilogramas | `1kg` | Convertido para 1000g |
| Mililitros | `200ml` | Calcula para 200ml |
| Litros | `1l` | Convertido para 1000ml |
| Unidades | `10un` ou `10unidade` | Calcula para 10 unidades inteiras |
| Número puro | `200` | Interpretado como 200 unidades pela Edamam |
| Medidas culinárias | `1 cup`, `2 tbsp` | Repassado diretamente à Edamam |
| Vazio | *(sem valor)* | Usa 100g como padrão |

> As medidas culinárias (cup, tbsp, tsp, etc.) são aceitas em inglês e interpretadas pela Edamam conforme o alimento. Nem todo alimento tem essas medidas mapeadas — nesses casos, use gramas ou mililitros.

**Quais unidades funcionam para cada alimento?** Não há como saber de antemão — depende do que a Edamam tem mapeado internamente. A quantidade exibida na tabela após a busca (ex: `200 gram (200g)`) mostra exatamente o que a API interpretou. Como regra geral:

- **Gramas e kg** funcionam para quase tudo (a Edamam usa peso como base)
- **ml e litros** funcionam para líquidos (vinho, leite, suco) — a Edamam conhece a densidade
- **Unidades** funcionam para alimentos contáveis (ovo, banana, fatia de pão)
- **cup, tbsp** dependem de a Edamam ter essa medida cadastrada para o alimento específico

Alimentos encontrados podem ser salvos como favoritos (★) e ficam disponíveis nas demais abas via autocomplete.

### Refeições
Criação de refeições compostas por múltiplos alimentos com quantidades. Salvas automaticamente nos favoritos (categoria "Refeições") e disponíveis no Diário e Receitas.

### Receitas
Semelhante a Refeições, com campo adicional para modo de preparo. Salvas automaticamente nos favoritos (categoria "Receitas").

### Corpo
Registro de medidas corporais para acompanhamento ao longo do tempo.

---

## Execução

```bash
npm run dev:frontend   # http://localhost:5173
npm run dev:backend    # http://localhost:3001
```

**Requisitos:** Node.js 18+, MongoDB, credenciais Edamam (`EDAMAM_APP_ID`, `EDAMAM_APP_KEY`) no `.env` do backend.

---

## Arquitetura

Monorepo com npm workspaces, dois pacotes:

```
food-calc/
├── packages/
│   ├── backend/    → API Express + Node.js (porta 3001)
│   └── frontend/   → React SPA com Vite (porta 5173)
├── package.json    → Workspaces root
└── README.md
```

- Scripts root: `npm run dev:frontend`, `npm run dev:backend`
- Idioma da UI: **Português (BR)**

### Backend

**Stack:** Express, TypeScript (ES2022, NodeNext), MongoDB via Mongoose

- Dev: `tsx watch` | Build: `tsc` → `dist/`
- Porta padrão: 3001
- **API externa:** Edamam (tradução PT→EN via campo `foodEN` no MongoDB)
- **Sem dependência de LLM no runtime** — tradução é feita offline
- Env vars: `EDAMAM_APP_ID`, `EDAMAM_APP_KEY`, `MONGODB_URI`, `PORT`
- Middleware de timing logger em todas as requisições

```
src/
├── index.ts             → Express server, CORS, logger de tempo, monta as rotas
├── routes/              → calories, favorites, dailyMeals, meals, recipes, recipeCategories, parseNutritionLabel,
│                          receipts, credits, shoppingList, stock, profile
├── models/              → FavoriteFood, NutritionCache, DailyMeal, Meal, Recipe, RecipeCategory, Profile,
│                          Receipt, CreditEntry, ShoppingItem, StockItem (+ shared.ts)
├── services/            → edamamApi (Edamam), nfeFetch (NF-e da SEFAZ-RS), priceCompare (Atacadão/Carrefour),
│                          propagate (nutrientes de um favorito para refeições, receitas e diário)
├── utils/               → nutrients, nutriScore, quantity, servings, keys, dates, handle, pick, nfeKey
└── scripts/             → Scripts utilitários (auditoria USDA, propagação, backfills)
```

#### Rotas

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/calories` | Busca nutricional (cache → Edamam). Retorna 404 se não encontrar |
| `GET` | `/api/favorites` | Lista favoritos sem o campo `foodImage` (carregado sob demanda) |
| `GET` | `/api/favorites/image?foodKey=&quantityKey=` | Devolve `{ foodImage }` de um favorito, usado ao abrir o detalhe |
| `POST` | `/api/favorites` | Salva favorito (upsert por foodKey+quantityKey), aceita campo `image` |
| `PATCH` | `/api/favorites` | Renomeia favorito (atualiza campo `food`) |
| `DELETE` | `/api/favorites` | Remove favorito |
| `GET/POST/DELETE` | `/api/daily-meals` | Controle diário de refeições |
| `GET/POST/DELETE` | `/api/meals` | CRUD de refeições (POST também salva como favorito na categoria "Refeições") |
| `GET/POST/PATCH/DELETE` | `/api/recipes` | CRUD de receitas (não vira favorito; o PATCH propaga os nutrientes por porção ao diário) |
| `GET/POST/DELETE` | `/api/recipe-categories` | Categorias de receita criadas pelo usuário |
| `POST`, `GET /:id/result` | `/api/parse-nutrition-label` | Foto da tabela nutricional, lida offline pelo Claude Code |
| `GET/PUT` | `/api/profile` | Perfil (sexo, idade, medidas, metas) que define os alvos de %VD |
| `GET/POST/PATCH/DELETE` | `/api/receipts` | Notas fiscais (`/fetch` lê a NF-e, `/compare` compara preços) |
| `GET/POST/DELETE` | `/api/credits` | Créditos do vale-alimentação |
| `GET/POST/PATCH/DELETE` | `/api/shopping-list`, `/api/stock` | Lista de compras e despensa |

#### Fluxo de `POST /api/calories`

A rota principal recebe `{ food, quantity? }` e busca dados nutricionais. O campo `quantity` é opcional — quando omitido, a Edamam usa 1 unidade padrão do alimento:

```
Usuário digita "banana"
        │
        ▼
  1. Cache (favorito ou NutritionCache) ── encontrou? → retorna
        │ não
        ▼
  2. Edamam API ── encontrou? → retorna (source: "edamam")
        │ não
        ▼
  3. Retorna 404
```

#### Models

- **FavoriteFood** — `foodKey`, `quantityKey` (índice unique), `food`, `foodEN`, `quantity`, `source`, `image` (base64), `foodImage` (URL ou base64, fora da listagem), `nutrients[]`
- **NutritionCache** — cache de buscas nutricionais (também tem `foodEN`)
- **Meal** — `name`, `ingredients[]` (food, quantity, calories, nutrients), `totalCalories`, `totalNutrients[]`
- **Recipe** — `name`, `ingredients[]` (food, quantity, calories, nutrients), `instructions`, `totalCalories`, `totalNutrients[]`

#### Nutrientes

Formato de retorno `NutritionResult`:

```ts
interface NutritionResult {
  food: string;
  quantity: string;
  source: 'edamam' | 'manual';
  nutrients: Nutrient[];  // array flat com ~35 nutrientes
}

interface Nutrient {
  key: string;      // ex: "protein", "vitaminA"
  label: string;    // ex: "Proteína", "Vitamina A"
  value: number;
  unit: string;     // "g", "mg", "mcg", "kcal"
  dv: number;       // daily value de referência
  percent: number;  // % do DV
}
```

O `edamamApi.ts` define `NUTRIENT_DEFS` — array único que serve como fonte de verdade para chaves, labels, unidades e DVs dos 35 nutrientes mapeados.

### Frontend

**Stack:** React 18, TypeScript, Vite, styled-components v6

- Porta dev: 5173
- Env: `VITE_API_URL` (default `http://localhost:3001`)

Organização por feature, no molde do siga-front: cada feature tem a tela com nome próprio, um `index.ts` que é a
entrada da rota (carregada sob demanda), `styles.ts`, `types.ts`, `components/` e `service/`.

```
src/
├── main.tsx                → Monta <App> com os providers
├── types.ts                → Núcleo: Nutrient, FoodNutrition, Ingredient, Composition
├── app/                    → Infraestrutura: App (rotas e abas), errorHandler/, toast/, hooks/, offline/, styles/, util/
├── service/                → BaseService, CompositionService e api/ (cliente HTTP)
├── component/              → UI compartilhada: ui, NutrientTable, QtySelect, CustomSelect, InlineEdit, composition
├── nutrition/              → Regras do domínio: nutrientDefs, nutrientes, quantidades, adequação, categorias
├── favorites/              → Alimentos: FavoritesList, FavoritesContext, busca, formulário manual
├── dailyTracker/           → Planner diário, autocomplete e fila offline do diário (service/DailyMealsService)
├── home/  historyChart/    → Resumo nutricional e histórico
├── mealForm/  recipeForm/  → Refeições e receitas
├── purchases/              → Notas fiscais e créditos
├── shoppingList/  stockList/  profile/  articles/
```

#### Abas (ordem)

1. **Alimentos** (aba inicial) — lista alfabética colapsável com busca integrada, agrupada por categorias
2. **Refeições** — criação de refeições empilhando alimentos com quantidades (similar a receitas, sem modo de preparo), dropdown de favoritos no campo alimento
3. **Receitas** — formulário com ingredientes (busca Edamam por ingrediente), modo de preparo, total nutricional
4. **Planner** — diário alimentar com seções Manhã/Tarde/Noite, autocomplete com alimentos, refeições e receitas

#### NutritionLookup (Info Nutricional)

- Busca por texto (Edamam apenas)
- Quantidade editável inline (click → input)
- Botão favorito (estrela ★/☆) com toggle via API
- `SourceBadge`: Edamam (azul), Manual (verde)

#### FavoritesList (Alimentos)

- Lista ordenada alfabeticamente (localeCompare pt-BR), agrupada por categorias
- Cada item: estrela (remover), categoria tag, nome, lápis (renomear), quantidade, lápis (editar qty), source badge, kcal, chevron
- Edição inline de nome (PATCH /api/favorites)
- Edição inline de quantidade com recálculo proporcional de todos nutrientes (delete + create)
- "Salvar outra quantidade" — permite salvar múltiplas quantidades do mesmo alimento com recálculo proporcional
- Imagem da tabela exibida ao expandir (persistida como base64 no MongoDB, dados legados)
- Foto do alimento só no painel de detalhe (sem thumb no card); upload passa por `app/util/compressImage.ts`

## Integrações

### Edamam Nutrition Analysis API

O backend usa a [Edamam Nutrition Analysis API](https://developer.edamam.com/edamam-nutrition-api) como fonte de dados nutricionais.

- **Endpoint:** `GET https://api.edamam.com/api/nutrition-data`
- **Autenticação:** `app_id` + `app_key` via variáveis de ambiente
- **Formato:** Recebe texto livre do ingrediente em inglês (ex: `"1 banana"`), retorna ~35 nutrientes com quantidades e unidades

## Convenções

- Imports com extensão `.js` no backend (NodeNext)
- styled-components usam `$` prefix para transient props (ex: `$active`, `$bold`)
- Testes do frontend: unitários com vitest em `src/**/__test__/` (`npm run test:frontend`) e e2e com Playwright em `packages/frontend/e2e/`, com a API simulada e o relógio fixo (`npm run test:e2e`)

## Requisitos

- Node.js 18+
- MongoDB (local ou Atlas)
- Credenciais Edamam: `EDAMAM_APP_ID` e `EDAMAM_APP_KEY` no `.env` do backend
