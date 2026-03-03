# food-calc

Aplicação para consulta de informações nutricionais de alimentos, com perfil personalizado de metas diárias.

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

### Backend

**Stack:** Express, TypeScript (tsx watch), MongoDB

```
src/
├── index.ts             → Express server, CORS, monta rotas
├── routes/
│   ├── calories.ts      → POST /api/calories (busca via Edamam)
│   ├── favorites.ts     → CRUD de favoritos
│   ├── dailyMeals.ts    → Controle diário de refeições
│   ├── parseMeals.ts    → Parsing local de texto livre
│   └── categorize.ts    → Categorização local por keywords
└── services/
    └── edamamApi.ts      → Client Edamam Nutrition Analysis API
```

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

**Stack:** React, TypeScript, Vite, styled-components

```
src/
├── main.tsx                → Monta <App> no DOM
├── types.ts                → Nutrient, NutritionResult
├── styles/global.ts        → Reset CSS global
└── components/
    ├── App/                → Shell: tabs de navegação
    ├── FavoritesList/      → Lista de favoritos com busca integrada
    └── DailyTracker/       → Diário alimentar
```

#### Abas

- **Favoritos** (aba inicial) — lista de favoritos agrupada por categoria, com busca de alimentos integrada via Edamam
- **O que comi hoje?** — diário alimentar com parsing de texto livre

## Integrações

### Edamam Nutrition Analysis API

O backend usa a [Edamam Nutrition Analysis API](https://developer.edamam.com/edamam-nutrition-api) como fonte de dados nutricionais.

- **Endpoint:** `GET https://api.edamam.com/api/nutrition-data`
- **Autenticação:** `app_id` + `app_key` via variáveis de ambiente
- **Formato:** Recebe texto livre do ingrediente em inglês (ex: `"1 banana"`), retorna ~35 nutrientes com quantidades e unidades

## Requisitos

- Node.js 18+
- MongoDB (local ou Atlas)
- Credenciais Edamam: `EDAMAM_APP_ID` e `EDAMAM_APP_KEY` no `.env`
