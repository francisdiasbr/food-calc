---
name: pre-pr-review
description: Review pré-PR customizado para o food-calc. Use antes de abrir PRs ou após implementar features para revisar qualidade, segurança e consistência.
---

# Review Pré-PR — food-calc

Review automatizado adaptado ao stack e convenções do projeto.

## Fonte de verdade

Aplique as instruções do auto-memory (`MEMORY.md`) como padrão autoritativo do projeto.
Se existir um `CLAUDE.md` na raiz, ele também deve ser considerado.
Não repita essas regras. Se detectar contradições entre o diff e as instruções, aponte e proponha correções.

## Quando usar

- Antes de abrir um PR
- Após implementar uma feature grande
- Após corrigir um bug complexo
- Quando pedir `/review`

## Passo 0 — Nota sobre branch base

Este review compara a branch atual contra `main` por padrão.
Se o projeto usar outra branch de integração (ex: `develop`, `release/*`), ajuste os comandos abaixo.

## Passo 1 — Coleta automática

```bash
# Status e diff contra main
git status --porcelain=v1 -b
git fetch origin main 2>/dev/null

# Estatísticas
git diff --stat origin/main...HEAD

# Lista de arquivos alterados
git diff --name-only origin/main...HEAD

# Diff completo
git diff origin/main...HEAD
```

Se não houver remote, comparar contra o último commit estável.

### Arquivos de config alterados

Se algum destes arquivos estiver na lista de alterados, imprima o conteúdo completo atual e revise o diff:

- `tsconfig.json` / `tsconfig.*.json`
- `package.json` (e lockfile se alterado)
- `.eslintrc.*` / `eslint.config.*`
- `prettier.config.*` / `.prettierrc*`
- `vite.config.*`

## Passo 2 — Validação de build e qualidade

```bash
# Backend compila?
npx tsc --noEmit -p packages/backend/tsconfig.json

# Frontend compila?
npx tsc --noEmit -p packages/frontend/tsconfig.json
```

Se disponíveis, executar também e incluir resultados:

```bash
npm run lint        # se existir
npm test            # se existir
```

Se algum falhar, reportar como blocker com o output do erro e causa provável.

## Passo 3 — Checklist de review

### A) Corretude & casos de borda
- Tratamento de erros em rotas Express (try/catch, status codes corretos)
- Null/undefined checks no frontend (dados da API, arrays vazios)
- Estados de loading, erro e vazio no frontend
- Respostas inesperadas da API (Edamam, etc.)
- Validar compatibilidade retroativa — mudanças que podem quebrar funcionalidade existente
- **Identificar ao menos 8 casos de borda concretos** relevantes à mudança

### B) TypeScript
- Props e retornos tipados (sem `any` desnecessário)
- Interfaces consistentes entre backend e frontend (Nutrient, NutritionResult)
- Imports com extensão `.js` no backend (NodeNext)
- Preferir padrões seguros de tipagem: generics, unions, `unknown` + narrowing — evitar casts inseguros (`as`)
- Corrigir tipagens fracas que violem as convenções do workspace

### C) React & styled-components
- Transient props com prefixo `$` (ex: `$active`, `$bold`)
- Sem memory leaks (event listeners, timers não limpos)
- Estados derivados quando possível (evitar useState redundante)
- Keys únicas em listas
- `useEffect`: dependências corretas, evitar loops e efeitos/re-renders desnecessários
- Gestão de estado simples, a menos que justificado

### D) Design de componentes & manutenibilidade
- Componentes complexos devem ser divididos em subcomponentes menores
- Preferir composição; evitar acoplamento forte
- Seguir padrões já estabelecidos no projeto

### E) Express & MongoDB
- Validação de input nas rotas (campos obrigatórios)
- Queries eficientes (uso de índices, projeções quando necessário)
- Graceful handling quando MongoDB não está conectado
- Body size limits adequados para base64 images

### F) Segurança & PII
- Sem credenciais/secrets hardcoded
- Input sanitizado antes de queries
- CORS configurado corretamente
- Sem exposição de stack traces ao cliente
- Validação de input, limites de authz/authn, redirects inseguros, vetores de injeção
- **Sem secrets/PII em logs** (tokens, emails, telefones, endereços)
- Não vazar detalhes internos em erros visíveis ao cliente

### G) Consistência de UI
- Idioma PT-BR em toda interface
- Padrões visuais consistentes (gradientes, border-radius, shadows)
- Responsividade (mobile-first, breakpoints em 600-700px)
- Feedback visual para ações (loading, disabled states)
- HTML semântico e estrutura acessível

### H) Performance
- Chamadas de API desnecessárias evitadas
- Base64 images não excessivamente grandes
- Re-renders desnecessários no React
- Usar `dynamic import` para componentes pesados/raramente usados quando aplicável

### I) Config & consistência de regras
Se arquivos de config foram alterados, verificar:
- Regras de ESLint compatíveis com os padrões reais e sem contradizer as instruções do workspace
- Configurações de Prettier alinhadas com formatação do repo
- `tsconfig` strictness/path aliases alinhados com imports e build
- Scripts do `package.json` refletem checks esperados (lint/typecheck/tests)
- Recomendar onde uma regra deveria ser aplicada via config (ESLint/TS/Prettier) em vez de depender de convenção

## Passo 4 — Output

Retornar no formato (estrutura obrigatória):

```
✅ Resumo
O que a mudança faz + avaliação geral de prontidão.

❌ Blockers (deve corrigir antes do PR)
- **arquivo:função/componente** — Razão + correção concreta

⚠️ Melhorias importantes (deveria corrigir)
- **arquivo:linha** — Descrição + sugestão

🧹 Nitpicks (opcional)
- Observações menores

🧪 Sugestões de teste
- Tipo de teste, cenário, setup/mocks, assertivas, prioridade (P0–P2)

🔐 Notas de segurança/PII (apenas se relevante)
- Achados de segurança ou exposição de dados sensíveis

🧰 Notas de config & defaults
- Inconsistências, falta de enforcement, riscos em mudanças de config

📝 Resumo para PR
- 3-6 bullet points para descrição do PR

❓ Perguntas de esclarecimento (até 3)
- Apenas se realmente necessário; caso contrário, assuma e explicite
```

## Restrições
- Não sugerir instalação de novas dependências sem perguntar
- Feedback concreto e acionável (arquivo + linha/função + correção)
- Se precisar de mais contexto, assumir e explicitar a suposição
- Foco no que mudou, não reescrever código que já funciona
