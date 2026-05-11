# food-calc Mobile — Arquitetura e Opções para App Store

## Situação atual

O app mobile faz **4 chamadas de API** para um backend Express local:

| Chamada | Tipo | Frequência |
|---------|------|-----------|
| `GET /api/favorites` | Leitura | Ao abrir cada aba |
| `GET /api/daily-meals?date=` | Leitura | Ao trocar de data |
| `POST /api/daily-meals` | Escrita | Ao adicionar alimento |
| `DELETE /api/daily-meals/:id` | Escrita | Ao remover alimento |

**Problemas para publicar:**
- URL da API hardcoded para IP local (`192.168.15.16:3001`)
- Backend roda só na máquina do desenvolvedor
- Sem autenticação (único usuário, uso pessoal)

---

## Objetivo

App pessoal para registro de diário alimentar. Alimentos são **somente leitura** no mobile — cadastrados via web, consumidos no mobile.

---

## Opções de arquitetura

---

### Opção A — Offline total (sem backend)

```
┌─────────────────────────────┐
│        iPhone               │
│                             │
│  ┌──────────┐  ┌─────────┐  │
│  │ Alimentos│  │  Diário │  │
│  │ (JSON    │  │ (SQLite │  │
│  │  bundled)│  │  local) │  │
│  └──────────┘  └─────────┘  │
└─────────────────────────────┘
```

**Como funciona:**
- Alimentos exportados do MongoDB como `foods.json` e embutidos no app
- Diário salvo localmente com `expo-sqlite`
- Zero dependência de rede

**Prós:**
- ✅ Custo zero
- ✅ Funciona offline
- ✅ App Store: aprovação simples (sem auth, sem rede)
- ✅ Menor estrutura possível

**Contras:**
- ❌ Diário fica só no celular (sem backup na nuvem)
- ❌ Para atualizar a lista de alimentos: novo build do app
- ❌ Sem sincronização com o app web

**Stack necessária:** `expo-sqlite`, script de exportação do MongoDB

---

### Opção B — Backend mínimo na nuvem (menor mudança)

```
┌───────────┐     HTTPS      ┌──────────────────────┐
│  iPhone   │ ─────────────► │  Railway / Render     │
│           │                │  Express + MongoDB     │
│  food-calc│ ◄───────────── │  Atlas (free tier)    │
└───────────┘                └──────────────────────┘
```

**Como funciona:**
- Backend Express atual deployado no Railway ou Render (~$5/mês ou free tier)
- MongoDB Atlas free tier (512 MB — suficiente)
- `app.json` atualizado com URL de produção
- Sem autenticação (app pessoal, URL não divulgada)

**Prós:**
- ✅ Menor mudança de código — só deploy
- ✅ Diário salvo na nuvem (acessível do web também)
- ✅ Adicionar alimentos via web → aparece no mobile
- ✅ Railway tem deploy via GitHub em 5 minutos

**Contras:**
- ❌ Custo: ~$5/mês (Railway) ou limites do free tier (Render hiberna após 15min)
- ❌ Sem auth = URL precisa ser secreta (aceitável para uso pessoal)
- ❌ Dependência de rede

**Stack necessária:** conta Railway/Render, MongoDB Atlas, variáveis de ambiente no Expo

---

### Opção C — Supabase (BaaS moderno)

```
┌───────────┐     HTTPS      ┌──────────────────────┐
│  iPhone   │ ─────────────► │  Supabase             │
│           │                │  PostgreSQL + Auth     │
│  food-calc│ ◄───────────── │  (free tier: 500 MB)  │
└───────────┘                └──────────────────────┘
```

**Como funciona:**
- Supabase substitui completamente o backend Express + MongoDB
- Tabelas: `favorite_foods`, `daily_meals`
- Auth com Apple Sign-In (exigido pelo App Store se usar login social)
- SDK Supabase direto no React Native (sem backend próprio)

**Prós:**
- ✅ Free tier generoso (500 MB, sem hibernação)
- ✅ Auth pronto (Apple Sign-In, Google)
- ✅ Sem servidor para manter
- ✅ Painel web para gerenciar dados

**Contras:**
- ❌ Migração de MongoDB → PostgreSQL
- ❌ Reescrever camada de API no mobile
- ❌ Web app precisaria ser migrado também (ou manter dois backends)

**Stack necessária:** conta Supabase, `@supabase/supabase-js`, migração de dados

---

## Comparativo

| | A — Offline | B — Cloud mínimo | C — Supabase |
|---|---|---|---|
| **Custo mensal** | $0 | ~$0–5 | $0 (free tier) |
| **Esforço de implementação** | Médio | Baixo | Alto |
| **Diário na nuvem** | ❌ | ✅ | ✅ |
| **Funciona offline** | ✅ | ❌ | ❌ |
| **Atualizar alimentos** | Novo build | Automático | Manual via painel |
| **Auth necessária** | ❌ | ❌ | Opcional |
| **Manutenção** | Zero | Baixa | Zero |
| **Sync com web app** | ❌ | ✅ | Requer migração |

---

## Recomendação para o seu caso

**Se o objetivo é publicar rápido e o diário é só no celular → Opção A.**

**Se quer manter o histórico na nuvem e sync com o web → Opção B.**

A Opção B é a de menor atrito: o backend já existe, Railway faz deploy direto do repositório GitHub em ~5 minutos, e o único código que muda no mobile é a URL em `app.json`.

---

## Passos para publicar na App Store (qualquer opção)

1. **Conta Apple Developer** — $99/ano (obrigatório)
2. **EAS Build** — `npx eas build --platform ios --profile production`
3. **EAS Submit** — `npx eas submit --platform ios`
4. **`app.json`** — preencher `bundleIdentifier`, `buildNumber`, ícones finais
5. **Privacy Policy** — URL obrigatória (mesmo app pessoal)
6. **App Store Connect** — criar o app, preencher descrição, screenshots

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Configurar o projeto
cd packages/mobile && eas build:configure

# Build de produção
eas build --platform ios --profile production
```
