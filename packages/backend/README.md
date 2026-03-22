# food-calc — Backend

API REST em Express + TypeScript para a calculadora de nutrientes.

## Desenvolvimento

```bash
npm run dev
```

### Processos em modo dev

O número de processos Node.js varia conforme o gerenciador de pacotes usado para rodar **frontend + backend** juntos:

| Gerenciador | Processos | Motivo |
|-------------|-----------|--------|
| **npm** | 3 | npm repassa o comando ao filho e sai |
| **yarn** | 5 | yarn mantém um processo pai vivo por workspace |

**Com npm (3 processos):**
- `tsx watch` — watcher do backend
- Node.js — servidor backend
- Vite — frontend

**Com yarn (5 processos):**
- yarn — supervisor do backend (fica vivo)
- `tsx watch` — watcher do backend
- Node.js — servidor backend
- yarn — supervisor do frontend (fica vivo)
- Vite — frontend

Os 2 processos extras do yarn são overhead de gerenciamento de workspaces — comportamento esperado.

`tsx watch` em si cria 2 processos: o watcher (pai) e o servidor (filho). Quando um arquivo é salvo, o pai mata o filho e sobe um novo automaticamente.

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia com hot-reload via `tsx watch` |
| `npm run build` | Compila TypeScript para `dist/` |
| `npm run start` | Executa build de produção |

## Variáveis de ambiente

| Variável | Descrição |
|----------|-----------|
| `PORT` | Porta do servidor (default: `3001`) |
| `MONGODB_URI` | URI de conexão com o MongoDB |
| `EDAMAM_APP_ID` | ID da API Edamam |
| `EDAMAM_APP_KEY` | Chave da API Edamam |
