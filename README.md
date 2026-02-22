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

**Stack:** Express, TypeScript (tsx watch)

```
src/
├── index.ts             → Express server, CORS, monta rotas
├── routes/
│   └── calories.ts      → POST /api/calories (orquestrador: Edamam → OpenAI)
└── services/
    └── edamamApi.ts      → Client Edamam Nutrition Analysis API
```

#### Fluxo de `POST /api/calories`

A rota principal recebe `{ food, quantity? }` e busca dados nutricionais em cascata. O campo `quantity` é opcional — quando omitido, a Edamam usa 1 unidade padrão do alimento:

```
Usuário digita "banana"
        │
        ▼
  1. Edamam API  ───── encontrou? → retorna (source: "edamam")
        │ não
        ▼
  2. OpenAI      ───── gera estimativa via GPT-4o-mini (source: "openai")
```

Ambas as fontes retornam o mesmo formato flat `NutritionResult`:

```ts
interface NutritionResult {
  food: string;
  quantity: string;
  source: 'edamam' | 'openai';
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
├── types.ts                → Nutrient, NutritionResult, UserProfile
├── styles/global.ts        → Reset CSS global
└── components/
    ├── App/                → Shell: tabs de navegação (2 abas)
    ├── NutritionLookup/    → Consulta nutricional (label estilo FDA)
    └── UserProfileEditor/  → Edita perfil (idade, peso, metas diárias)
```

#### Abas

- **Info Nutricional** — busca um alimento e exibe label estilo FDA com todos os nutrientes, badge de fonte (Edamam azul / OpenAI âmbar), e % Valor Diário personalizado
- **Perfil** — edita dados pessoais e metas diárias de macros e micronutrientes, persistidos em localStorage

### Dados

- **localStorage** persiste o perfil do usuário (`UserProfile`)
- **`types.ts`** é o contrato compartilhado que define `NutritionResult` e `UserProfile`

## Integrações

### Edamam Nutrition Analysis API

O backend usa a [Edamam Nutrition Analysis API](https://developer.edamam.com/edamam-nutrition-api) como fonte primária de dados nutricionais.

- **Endpoint:** `GET https://api.edamam.com/api/nutrition-data`
- **Autenticação:** `app_id` + `app_key` via variáveis de ambiente
- **Formato:** Recebe texto livre do ingrediente (ex: `"1 banana"`), retorna ~35 nutrientes com quantidades e unidades

### OpenAI (Fallback)

Quando a Edamam não retorna resultados (alimento não reconhecido ou credenciais ausentes), o backend usa GPT-4o-mini para estimar valores nutricionais no mesmo formato flat `Nutrient[]`.

## Requisitos

- Node.js 18+
- Credenciais Edamam: `EDAMAM_APP_ID` e `EDAMAM_APP_KEY` no `.env`
- Chave OpenAI: `OPENAI_API_KEY` no `.env` (para fallback)
